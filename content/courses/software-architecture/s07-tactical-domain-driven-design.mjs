/**
 * software-architecture — Chapter 7 — Tactical domain-driven design / Chương 7 — Domain-Driven Design chiến thuật
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-software-architecture/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-07T04:46. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 7 — Tactical domain-driven design|||Chương 7 — Domain-Driven Design chiến thuật",
  description: "Các khối xây dựng mô hình miền bên trong một bounded context.",
  lessons: [
    {
      title: "7.1 — Entities and value objects|||7.1 — Entity và value object",
      slug: "swarch-7-1-entity-vo",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt tận gốc Entity (định danh theo vòng đời) với Value Object (bất biến, tự kiểm tra, so sánh theo giá trị), xây dựng Tiền, Khoảng thời gian và Mã phòng lab chạy thật bằng TypeScript/Node.js và Java 21 record, lưu nhúng trong SQL và chốt ADR-0042 cho LabFlow AI.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · Tactical Domain-Driven Design</span>
<h2>Entities and Value Objects: stop letting raw strings and floats corrupt your domain</h2>
<p class="lead">In Chapter 6 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lessons 6.1</a> through <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-6-lab">6.6</a>), you drew the big map: Ubiquitous Language, Subdomains, Bounded Contexts, Context Maps, and EventStorming. Now Chapter 7 zooms <em>inside</em> a single Bounded Context with <strong>Tactical Domain-Driven Design (DDD)</strong>. The very first building decision — separating <strong>Entities</strong> (things tracked by identity over time) from <strong>Value Objects</strong> (immutable, self-validating measurements and codes) — eliminates whole families of swapped-ID, negative-money, mixed-currency, and overlapping-slot bugs before a single row hits PostgreSQL.</p>

<div class="callout ok"><p>↪ <strong>Already covered on this platform</strong> (quick foundation recap — we will not re-teach syntax basics here):</p>
<ul>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 · Lesson 7.2 — Modern Architecture</a>: gave a brief introduction to DDD concepts and warned against over-engineering small student projects.</li>
  <li><a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot · Lesson 1.1 — Record, var &amp; Immutability</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-moc-2">Milestone 2 — Modern Java Domain</a>: introduced basic Java <code>record</code> syntax.</li>
  <li><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">Java Core In Depth · Lesson 2.3 — Object Contracts</a>: covered the JVM <code>equals</code>/<code>hashCode</code> contract and mutable map keys.</li>
  <li><a href="/courses/postgresql/learn?lessonSlug=postgresql-2-1-so">PostgreSQL · Lesson 2.1 — Numbers &amp; Money Traps</a> and <a href="/courses/api-design/learn?lessonSlug=api-1-4-dat-ten">API Design · Lesson 1.4 — Naming, Timestamps, Currency &amp; IDs</a>: explained database numeric precision and JSON formatting conventions.</li>
</ul>
<p>In this lesson we go deep into <strong>tactical DDD modeling</strong>: deciding when a concept is an Entity vs. a Value Object (and why the same concept flips roles across Bounded Contexts), defeating <em>Primitive Obsession</em> with immutable, self-validating Value Objects (<code>Money</code>, <code>TimeSlot</code>, <code>LabRoomCode</code>) in TypeScript/Node.js and Java 21 <code>record</code>s, embedding Value Objects cleanly in relational tables without pointless join tables, automating Value Object hygiene in CI, and locking the standard in <strong>ADR-0042</strong>.</p></div>

<h3>1. Identity vs. Value: the root difference between an Entity and a Value Object</h3>
<p>A common habit in backend projects is treating almost every class as a "database table row with an <code>id</code> and getters/setters." That habit causes two opposite failures: small measurements and codes (money, date ranges, room codes) get stripped into raw primitives or inflated into awkward tables, while real business lifecycles get buried under generic setters. In <em>Domain-Driven Design</em> (2003), Eric Evans formalized the distinction between <strong>Entity</strong> and <strong>Value Object</strong> to break that habit.</p>

<p><strong>Everyday analogy — A 50,000 VND banknote vs. your FPTU student ID card:</strong> Suppose you hand a friend a crisp 50,000 VND bill to buy lab fuses, and they hand you back a <em>different</em> 50,000 VND bill as change. Do you complain because the serial number changed? Of course not — you only care about its <strong>value</strong> (50,000 + VND). Any two 50,000 VND bills are completely interchangeable. That is a <strong>Value Object</strong>. Now suppose you lend your FPTU student ID card (<code>SE180412</code>) or check in with a lab booking confirmation (<code>BKG-20261210-0001</code>). Even if your photo changes, your major changes, or your lab booking moves from room <code>AL-B204</code> at 08:00 to <code>BE-L301</code> at 14:00, it is still <em>the same booking</em> tracked through time by its <strong>identity</strong>. That is an <strong>Entity</strong>.</p>

<p>Compare the two tactical building blocks side by side:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Entity</th>
      <th>Value Object (VO)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>What defines equality?</strong></td>
      <td><strong>Identity equality:</strong> same <code>id</code> means the same Entity, even after attributes change.</td>
      <td><strong>Structural equality:</strong> all attributes equal means equal values (<code>Money(50000, 'VND')</code> equals any other <code>Money(50000, 'VND')</code>).</td>
    </tr>
    <tr>
      <td><strong>Lifecycle &amp; mutability</strong></td>
      <td>Has a tracked lifecycle (<code>PENDING_DEPOSIT</code> → <code>CONFIRMED</code> → <code>CANCELLED</code>); state changes through controlled domain methods.</td>
      <td><strong>Immutable:</strong> never modified in place. To change a value, you create a new instance (<code>slot.shiftByMinutes(120)</code>).</td>
    </tr>
    <tr>
      <td><strong>Interchangeability</strong></td>
      <td>Not interchangeable — swapping booking <code>#0001</code> with <code>#0002</code> corrupts history and ownership.</td>
      <td>Freely interchangeable and shareable safely across objects without aliasing bugs.</td>
    </tr>
    <tr>
      <td><strong>Database storage</strong></td>
      <td>Usually has its own primary key / table row (<code>lab_bookings</code>).</td>
      <td>Usually <strong>embedded as columns</strong> on the owning Entity table (<code>room_code</code>, <code>slot_start_ms</code>, <code>slot_end_ms</code>) — no separate table.</td>
    </tr>
    <tr>
      <td><strong>Examples in LabFlow AI</strong></td>
      <td><code>LabBooking</code>, <code>LoanableAsset</code>, <code>FacilityRoom</code>.</td>
      <td><code>Money</code>, <code>TimeSlot</code>, <code>LabRoomCode</code>, <code>BookingId</code>.</td>
    </tr>
  </tbody>
</table>

<p><strong>Crucial insight — Entity vs. Value Object depends on the Bounded Context:</strong> A concept is not permanently stamped "Entity" or "Value Object" by nature; it depends on what <em>this</em> Bounded Context tracks! Look at a lab room in LabFlow AI (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a>):</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">VO</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Inside <code>LabScheduling</code> Context → <code>LabRoomCode</code> (Value Object)</div>
      <div class="lz-nsub">Scheduling only needs a validated room identifier (<code>AL-B204</code>) to check time-slot clashes and print booking slips. If a booking moves from <code>AL-B204</code> to <code>BE-L301</code>, it simply replaces one immutable <code>LabRoomCode</code> with another.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">EN</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Inside <code>FacilityManagement</code> Context → <code>FacilityRoom</code> (Entity)</div>
      <div class="lz-nsub">Campus operations tracks room <code>FAC-ROOM-007</code> over years: repainting, bench capacity changes (24 → 12 seats), electrical inspections, and even renaming its door plaque from <code>AL-B204</code> to <code>AL-B299</code>. Same physical room, mutable history → Entity.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">VO</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Inside <code>LabScheduling</code> Context → <code>Money</code> (Value Object)</div>
      <div class="lz-nsub">A deposit of <code>100,000 VND</code> has no serial number or history of its own. Adding <code>50,000 VND</code> + <code>50,000 VND</code> produces a fresh <code>Money(100000, 'VND')</code>.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">EN</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Inside <code>LabScheduling</code> Context → <code>LabBooking</code> (Entity)</div>
      <div class="lz-nsub">Identified forever by <code>BookingId</code> (<code>BKG-20261210-0001</code>). Even after deposit payments, room swaps, and time rescheduling, <code>bookingBefore.sameIdentityAs(bookingAfter)</code> stays <code>true</code>.</div>
    </div>
  </div>
</div>

<p><strong>Quick 4-step decision test</strong> whenever you design a new domain type in a sprint:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Check 1</span>
    <span class="lz-t">Do we track history?</span>
    <span class="lz-d">If the business asks "what happened to this exact item over time?" (audit trail, status transitions), lean toward <strong>Entity</strong>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Check 2</span>
    <span class="lz-t">Can we swap identical copies?</span>
    <span class="lz-d">If replacing instance A with a fresh copy having the exact same fields changes nothing for the business, it is a <strong>Value Object</strong>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Check 3</span>
    <span class="lz-t">Does it measure or describe?</span>
    <span class="lz-d">Amounts, ranges, codes, coordinates, emails, percentages, and IDs themselves (<code>BookingId</code>) are almost always <strong>Value Objects</strong>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Check 4</span>
    <span class="lz-t">Default to Value Object</span>
    <span class="lz-d">Vaughn Vernon (<em>Implementing DDD</em>, 2013) advises: prefer Value Objects whenever identity is not genuinely required — they are simpler, safer, and easier to test.</span>
  </div>
</div>

<p><strong>Choosing how Entity IDs are generated — and why it affects <code>equals</code>/<code>hashCode</code>:</strong> A frequent backend interview question is whether an Entity’s identity should be generated by the <strong>application</strong> (<code>UUIDv7</code>, <code>ULID</code>, or a formatted domain ID like <code>BookingId</code>) or by the <strong>database</strong> (<code>BIGSERIAL</code> / <code>IDENTITY</code> auto-increment):</p>
<ul>
  <li><strong>Application-generated IDs (<code>UUIDv7</code> / <code>ULID</code> / domain IDs):</strong> The Entity receives a non-null, immutable ID <em>at construction time</em>, before <code>save()</code> ever touches PostgreSQL. As a result, identity-based <code>equals()</code>/<code>hashCode()</code> behaves identically before and after persistence, and placing unsaved Entities into a <code>Set</code> or <code>Map</code> is completely safe. Prefer time-ordered <code>UUIDv7</code> or <code>ULID</code> over random <code>UUIDv4</code> on PostgreSQL primary keys to avoid B-tree index page fragmentation.</li>
  <li><strong>Database-generated IDs (auto-increment):</strong> Compact 8-byte integers that are easy to read in support logs, <em>but</em> the Entity’s <code>id</code> stays <code>null</code> (or unset) until <code>INSERT</code> commits. Two newly constructed, unsaved Entities both have <code>id === null</code>, so comparing them by ID breaks — and in Java/JPA, putting an unsaved Entity into a <code>HashSet</code> and then calling <code>save()</code> mutates its <code>hashCode()</code> once the DB assigns the ID, causing the Entity to "vanish" from the <code>Set</code> (a JPA pitfall we revisit in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Lesson 7.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing a DDD Entity with a database ORM <code>@Entity</code> / Prisma <code>model</code>.</strong> Beginners hear "Entity" and immediately turn every Value Object into its own SQL table (<code>money_amounts</code>, <code>time_slots</code>) with an auto-increment <code>id</code> and foreign key! Now reading bookings adds extra SQL <code>JOIN</code>s for every Value Object, and updating a booking’s time slot risks mutating a shared row referenced by another booking. <strong>Fix:</strong> Reserve SQL tables for real Entities/Aggregates; flatten single-valued Value Objects into prefixed columns on the owning Entity’s table (we prove this on <code>node:sqlite</code> in Demo 2).</p></div>

<h3>2. Immutable, self-validating Value Objects: curing Primitive Obsession</h3>
<p><strong>Primitive Obsession</strong> is the habit of representing rich domain concepts with bare language primitives: <code>roomCode: string</code>, <code>studentId: string</code>, <code>depositAmount: number</code>, <code>startIso: string</code>, <code>endIso: string</code>. On Day 1 it looks fast. By Week 4, four nasty bugs sneak in:</p>
<ol>
  <li><strong>Silent argument swaps:</strong> TypeScript happily compiles <code>createBooking(studentId, roomCode)</code> when the signature asked for <code>(roomCode, studentId)</code> because both are <code>string</code>.</li>
  <li><strong>Scattered validation:</strong> You validate room code format in Express route A, forget to validate it in cron job B, and forget again in WebSocket handler C. Bad data slips into the database.</li>
  <li><strong>Mixed units &amp; float drift:</strong> Adding <code>150000</code> (VND) and <code>10</code> (USD) silently produces <code>150010</code>; summing floating-point prices triggers IEEE-754 drift (<code>0.1 + 0.2 === 0.30000000000000004</code>).</li>
  <li><strong>Aliasing mutations:</strong> Two bookings accidentally share a reference to the same mutable plain object <code>{ startIso, endIso }</code>; rescheduling Booking B silently corrupts Booking A in memory!</li>
</ol>

<p><strong>Everyday analogy — A factory-sealed bottle of lab reagent vs. an open plastic cup:</strong> When a chemistry lab orders a sealed 500 mL bottle of 0.1M HCl, its purity and volume were checked once at bottling and the cap is sealed. Nobody down the hallway has to re-test whether it is actually water or accidentally poured into a coffee mug. A <strong>Self-Validating, Immutable Value Object</strong> follows the <strong>Always-Valid Domain Model</strong> discipline: constructors and factories enforce every invariant upfront and freeze the object, so invalid domain objects simply cannot exist in memory. (A closely related idea from typed functional programming is <em>"parse, don’t validate"</em>, coined by Alexis King in 2019: instead of checking raw strings repeatedly, parse them once at the boundary into a stricter type whose very existence proves validity.)</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Pillar 1</span>
    <span class="lz-t">Self-Validating</span>
    <span class="lz-d">Private constructor + static factory (<code>LabRoomCode.of(raw)</code>) normalizes and enforces every rule. Invalid VOs simply cannot exist in RAM.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Pillar 2</span>
    <span class="lz-t">Immutable</span>
    <span class="lz-d"><code>readonly</code> fields + <code>Object.freeze(this)</code> in JS/TS (or Java <code>record</code> + defensive copies). No setters; operations return a brand-new VO.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Pillar 3</span>
    <span class="lz-t">Structural Equality</span>
    <span class="lz-d">Two VOs are equal when their values match (<code>m1.equals(m2) === true</code>), even when JS reference equality <code>m1 === m2</code> is <code>false</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Pillar 4</span>
    <span class="lz-t">Rich Behavior</span>
    <span class="lz-d">Domain logic lives <em>on</em> the VO (<code>money.allocate(3)</code>, <code>slot.overlaps(other)</code>), not scattered across <code>DateUtils</code> or <code>MoneyHelper</code>.</span>
  </div>
</div>

<p><strong>Three common ways to implement Value Objects across Node.js/TypeScript and Java 21:</strong> Before writing code, clarify three terms beginners often bump into:</p>
<ul>
  <li><strong>Branded Type (TypeScript):</strong> A compile-time trick that attaches a phantom tag to a primitive — e.g. <code>type RoomCode = string &amp; { readonly __brand: 'RoomCode' }</code> — so TypeScript stops you from swapping two <code>string</code> arguments without allocating a wrapper object at runtime.</li>
  <li><strong>Type-stripping:</strong> The step where Node.js or the TypeScript compiler removes all TypeScript type annotations (like <code>readonly</code> and <code>__brand</code>) to run plain JavaScript — meaning compile-time-only checks vanish at runtime.</li>
  <li><strong>Compact canonical constructor (Java 21 <code>record</code>):</strong> A shorthand constructor inside a Java <code>record</code> written without repeating the parameter list (<code>LabRoomCode { ... }</code>) that runs automatically to normalize and validate inputs before the <code>final</code> fields are assigned.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Option</th>
      <th>Runtime validation</th>
      <th>Runtime immutability</th>
      <th>Multi-field invariants &amp; methods</th>
      <th>Best fit</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Full VO Class (TS/JS)</strong></td>
      <td>Yes, in <code>private constructor</code> + <code>of()</code> factory.</td>
      <td>Yes, via <code>Object.freeze(this)</code> + defensive copies.</td>
      <td>Full support (<code>Money.allocate</code>, <code>TimeSlot.overlaps</code>).</td>
      <td>Core concepts with rules or behavior (<code>Money</code>, <code>TimeSlot</code>, <code>LabRoomCode</code>).</td>
    </tr>
    <tr>
      <td><strong>Branded Type (TS)</strong></td>
      <td>Only if constructed solely via one parser function (brand erases on type-stripping).</td>
      <td>Primitives (<code>string</code>/<code>number</code>) are inherently immutable.</td>
      <td>None — cannot attach methods directly to a plain string.</td>
      <td>Simple opaque single-string tags with zero behavior (e.g., correlation IDs).</td>
    </tr>
    <tr>
      <td><strong>Java 21 <code>record</code></strong></td>
      <td>Yes, inside the compact canonical constructor.</td>
      <td>Shallowly immutable (<code>private final</code>); copy collections with <code>List.copyOf()</code>.</td>
      <td>Full support + auto structural <code>equals</code>/<code>hashCode</code> for <code>Set</code>/<code>Map</code>.</td>
      <td>Default choice for Value Objects in Spring Boot / Java 21.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming TypeScript <code>readonly</code> or Java <code>record</code> gives deep runtime immutability.</strong> In TypeScript, <code>readonly</code> disappears completely after type-stripping (removing TS types to run plain JS) — plain JavaScript callers or casts can still overwrite fields unless you call <code>Object.freeze(this)</code>. Worse, both <code>Object.freeze(obj)</code> and Java <code>record</code> are <strong>shallow</strong>: if your VO holds an array or <code>List&lt;String&gt;</code>, mutating the caller’s original array mutates the inside of your "immutable" VO! <strong>Fix:</strong> Always clone arrays/collections defensively on construction (<code>Object.freeze([...items])</code> in JS/TS, <code>List.copyOf(items)</code> in Java) and return frozen/unmodifiable copies from getters.</p></div>

<h3>3. Three backbone Value Objects in LabFlow AI — plus the <code>LabBooking</code> Entity</h3>
<p>Let us design the three concrete Value Objects required by LabFlow AI’s <code>LabScheduling</code> context — <strong>Money</strong>, <strong>TimeSlot</strong>, and <strong>LabRoomCode</strong> — and watch how they compose cleanly inside the <strong><code>LabBooking</code></strong> Entity.</p>

<p><strong>1) <code>Money</code> (Tiền đặt cọc / phí thiết bị):</strong></p>
<ul>
  <li><strong>Integer minor units only:</strong> Store <code>amountMinor</code> as a safe integer (1 VND for <code>VND</code>, 1 cent for <code>USD</code>) checked with <code>Number.isSafeInteger()</code> (or <code>BigInt</code> / <code>long</code> in Java). Reject floats like <code>12500.5</code> and reject negative values for deposit amounts.</li>
  <li><strong>Currency paired with amount:</strong> Money without a currency is meaningless. Calling <code>Money.vnd(150_000).add(Money.usdCents(1000))</code> throws <code>CURRENCY_MISMATCH</code> immediately.</li>
  <li><strong>Lossless allocation (Martin Fowler’s Money pattern):</strong> Splitting <code>100,000 VND</code> among 3 students using float division gives <code>33,333.33 × 3 = 99,999.99</code> — 1 đồng vanishes into thin air! <code>Money.allocate(3)</code> distributes the remainder 1 minor unit at a time: <code>[33,334 VND, 33,333 VND, 33,333 VND]</code>, summing to <em>exact</em> <code>100,000 VND</code>.</li>
</ul>

<p><strong>2) <code>TimeSlot</code> (Khoảng thời gian đặt phòng lab):</strong></p>
<ul>
  <li><strong>Half-open interval <code>[start, end)</code>:</strong> Represents every instant <code>t</code> where <code>start &lt;= t &lt; end</code>. Why? Because morning slot <code>08:00–10:00</code> and mid-morning slot <code>10:00–12:00</code> meet cleanly at <code>10:00</code> — they are <em>adjacent</em>, NOT overlapping! With half-open intervals, overlap is one clean, bug-free expression: <code>this.startMs &lt; other.endMs &amp;&amp; other.startMs &lt; this.endMs</code>.</li>
  <li><strong>Structural invariant vs. creation policy:</strong> <code>TimeSlot</code> always enforces its permanent structural invariant (<code>end &gt; start</code> with finite timestamps) in both <code>TimeSlot.of()</code> and <code>TimeSlot.reconstitute()</code>. LabFlow’s current scheduling policy — session duration <code>30–240</code> minutes and campus opening hours <code>07:00–21:00 UTC+7</code> on a single day (computed with explicit UTC+7 offset math so results match on macOS in Vietnam and Docker containers set to <code>TZ=UTC</code>) — is enforced on creation and rescheduling (<code>of()</code> / <code>fromEpochMs()</code>), NOT when loading historical database rows via <code>reconstitute()</code>.</li>
  <li><strong>Side-effect-free operations:</strong> <code>slot.shiftByMinutes(360)</code> returns a brand-new, re-validated, frozen <code>TimeSlot</code> without touching the original.</li>
</ul>

<p><strong>3) <code>LabRoomCode</code> (Mã phòng lab):</strong></p>
<ul>
  <li><strong>Structured normalization &amp; parsing:</strong> Normalizes <code>" al-b204 "</code> → <code>"AL-B204"</code>, validates <code>^[A-Z]{2}-[A-Z][0-9]{3}$</code> (two-letter campus building code + wing letter + three digits), and exposes derived getters <code>buildingCode</code> (<code>"AL"</code>) and <code>roomNumber</code> (<code>"B204"</code>). Passing a student ID <code>"SE180412"</code> or an injection string <code>"AL-B204'; DROP TABLE--"</code> fails instantly.</li>
</ul>

<p><strong>4) <code>LabBooking</code> (Entity composing those Value Objects) &amp; embedded storage:</strong> Inside <code>LabBooking</code>, <code>id: BookingId</code> never changes; <code>roomCode</code>, <code>slot</code>, <code>paidDeposit</code>, and <code>status</code> evolve strictly through intention-revealing methods (<code>recordDepositPayment</code>, <code>reschedule</code>, <code>cancel</code>) — zero raw setters. Notice how those Value Objects map cleanly across your hexagonal layers down to PostgreSQL/Prisma/SQLite without creating extra tables:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">HTTP / Queue Input</span><span class="lz-v">Raw JSON arrives: <code>{ "roomCode": " al-b204 ", "depositVnd": 100000, "startIso": "...", "endIso": "..." }</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Value Object Gate</span><span class="lz-v"><code>LabRoomCode.of()</code>, <code>Money.vnd()</code>, and <code>TimeSlot.of()</code> parse, normalize, and freeze — rejecting invalid input before touching the Entity.</span></div>
  <div class="lz-layer"><span class="lz-k">Entity Core</span><span class="lz-v"><code>LabBooking</code> holds validated VOs, enforces lifecycle transitions (<code>PENDING_DEPOSIT</code> → <code>CONFIRMED</code>), and defines equality solely by <code>BookingId</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Embedded SQL Row</span><span class="lz-v">One table <code>lab_bookings</code> stores VOs as flat columns (<code>room_code</code>, <code>slot_start_ms</code>, <code>slot_end_ms</code>, <code>paid_deposit_minor</code>, <code>deposit_currency</code>) — 0 extra VO tables, 0 extra JOINs.</span></div>
</div>

<p><strong>Value Objects at the JSON/API boundary (DTO ↔ VO serialization &amp; deserialization):</strong> Do not expose domain Value Object classes directly as HTTP request/response JSON — doing so couples your public API contract to internal field names (like <code>amountMinor</code> or <code>startMs</code>). Instead, keep flat <strong>DTOs</strong> at the HTTP edge: on inbound requests, parse JSON with Zod or Bean Validation into a Request DTO, then call <code>LabRoomCode.of()</code>, <code>Money.vnd()</code>, and <code>TimeSlot.of()</code> in the application layer; a central error handler catches <code>DomainValidationError</code> (or <code>IllegalArgumentException</code>) and maps it to <strong>HTTP 400 Bad Request</strong> (malformed syntax) or <strong>HTTP 422 Unprocessable Entity</strong> (well-formed JSON violating domain rules). On outbound responses, map VOs explicitly back into flat Response DTO fields (<code>roomCode: booking.roomCode.value</code>, <code>paidDepositMinor: booking.paidDeposit.amountMinor</code>, <code>currency: booking.paidDeposit.currency</code>).</p>

<p>Note that in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2</a>, we will take the next step and wrap Entities + Value Objects into an <strong>Aggregate</strong> that protects multi-object invariants (such as preventing double-booking a room across concurrent requests).</p>

<h3>4. "What if…?", real lessons from cuongthai.com, and the Attacker’s Perspective</h3>
<p>Stress-test your understanding against three real questions that show up in capstones and OJT:</p>
<ul>
  <li><strong>What if a booking needs <em>multiple</em> Value Objects (for example, a history of several partial deposit payments)?</strong> A single-valued VO embeds as flat columns on the parent table. A <em>collection</em> of Value Objects can either be stored as a validated JSONB column in PostgreSQL (if you never query individual items with SQL joins) or as a child table whose rows have no business identity of their own (managed exclusively through the parent Entity/Aggregate — covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2</a>).</li>
  <li><strong>What if an Entity already exists in the database and a business rule changes — say LabFlow shortens max booking duration from 4 hours to 3 hours?</strong> Watch out during <code>reconstitute()</code> — the factory method that rebuilds an Entity or Value Object from stored database rows while skipping changeable creation-time business policies. If you load an older 4-hour (or legacy 5-hour) booking from last month through the exact same strict policy factory as new requests, reading historical rows will suddenly throw! The clean solution: enforce <em>permanent structural invariants</em> (<code>start &lt; end</code>, non-negative integer money) in both <code>of()</code> and <code>reconstitute()</code>, while enforcing changeable <em>scheduling policies</em> (such as <code>30–240</code> min duration and campus hours) only when creating or rescheduling bookings. In <code>src/value-objects.ts</code> and <code>src/lab-booking.ts</code>, <code>LabBooking.reconstitute()</code> calls <code>TimeSlot.reconstitute()</code> — and Demo 2 below proves it live on SQLite by loading a historical 300-minute row cleanly while blocking new 300-minute bookings!</li>
  <li><strong>What if two developers both store Value Objects in a JavaScript <code>Set</code> or <code>Map</code>?</strong> Unlike Java (where <code>record</code> automatically gives value-based <code>hashCode</code>/<code>equals</code>), JavaScript’s built-in <code>Set</code> and <code>Map</code> compare objects strictly by <em>memory reference</em>! Putting two separate <code>LabRoomCode.of('AL-B204')</code> instances into a JS <code>Set</code> creates <strong>two entries</strong>. In Node.js/TypeScript, always key a <code>Map</code>/<code>Set</code> by the canonical string representation (<code>roomCode.value</code>) or write a tiny typed wrapper.</li>
</ul>

<div class="note-ct"><strong>Real production lessons from cuongthai.com:</strong>
<ul>
  <li><strong>Mutable reference vs. immutable value (23/09/2026 deploy incident):</strong> On 23/09/2026, the deploy script pushed git’s moving pointer <code>HEAD</code> <em>at push time</em> instead of pinning the exact commit that was built and deployed — leaking 26 undeployed commits onto GitHub. The fix — capturing the immutable commit SHA at the start of the script and pushing only that exact SHA — is a closely related engineering lesson to immutable Value Objects: pin an unchanging value upfront instead of passing a moving reference through later steps.</li>
  <li><strong>Guarding values against environment mix-ups (10/10/2026 incident):</strong> Running local dev/test with production Cloudflare R2 and email credentials dropped 98 test files onto the production bucket and sent real emails to fake addresses. Wrapping storage/email destinations behind an environment-validated sandbox guard ensures invalid non-production targets fail closed before any side effect happens.</li>
  <li><strong>Daily AI cost guard:</strong> cuongthai.com’s AI Gateway enforces a per-user daily token cap (with a safe default even if an environment variable is omitted) and a two-tier daily money cap (a soft cap that cuts background jobs and a hard cap that stops all requests). In your own backend code, keeping money caps and token counts in separate, self-validating Value Objects keeps those thresholds explicit and safe from accidental negative or invalid values.</li>
</ul></div>

<p><strong>Attacker’s Perspective — Parameter Tampering, Negative Deposits &amp; Validation Bypass:</strong> Many junior backends validate input only inside Express route middleware (<code>POST /api/bookings</code>) and pass raw <code>number</code> and <code>string</code> values everywhere else. How do attackers exploit that?</p>
<ul>
  <li><strong>Negative amount / Business Logic Flaw:</strong> An attacker discovers a secondary endpoint, webhook retry, or batch import path that forgot the Express validator and submits <code>depositAmount: -500000</code> or <code>endIso &lt; startIso</code>. Without self-validating Value Objects, a negative payment can invert balance checks or create corrupted bookings that break room-overlap queries.</li>
  <li><strong>Payload smuggling in unvalidated codes:</strong> Submitting <code>roomCode: "AL-B204'; DROP TABLE--"</code> or control characters into an unvalidated string field risks log injection, CSV formula injection on admin exports, or SQL bugs in legacy reports.</li>
  <li><strong>Defense in depth:</strong> Keep HTTP schema validation (Zod / Bean Validation) at the edge for friendly 400 error responses — <em>and</em> enforce invariants inside every Value Object constructor so even an internal queue consumer, cron job, or admin script cannot construct an invalid <code>Money</code>, <code>TimeSlot</code>, or <code>LabRoomCode</code>.</li>
</ul>

<h3>5. Run it step by step on your machine (Node.js 22+ &amp; TypeScript)</h3>
<p>Every snippet below lives in <code>chay/swarch-7-1-entity-vo/</code> and runs directly with zero external packages. <em>Compatibility note:</em> Node runs <code>.ts</code> files natively (type-stripping) by default from <strong>Node 23.6</strong> and <strong>Node 22.18+</strong>; on older Node 22.x releases, pass <code>node --experimental-strip-types file.ts</code>. The built-in <code>node:sqlite</code> module requires no flags from Node 22.13 / 23.4. All outputs below were captured verbatim on the authoring machine (<strong>macOS arm64, Node v26.8.1</strong>) — timings on your machine will differ.</p>

<p><strong>Step 1 — Inspect the self-validating Value Objects (<code>chay/swarch-7-1-entity-vo/src/value-objects.ts</code>):</strong> Notice the private constructors, static factories, <code>Object.freeze(this)</code>, integer minor units, lossless <code>allocate()</code>, and half-open <code>overlaps()</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-7-1-entity-vo/src/value-objects.ts</span>
export class Money {
  readonly amountMinor: number;
  readonly currency: CurrencyCode;

  private constructor(amountMinor: number, currency: CurrencyCode) {
    this.amountMinor = amountMinor;
    this.currency = currency;
    Object.freeze(this);
  }

  static ofMinor(amountMinor: number, currency: CurrencyCode): Money {
    if (!Number.isSafeInteger(amountMinor)) {
      throw new DomainValidationError('NON_INTEGER_MONEY', 'amountMinor', 'Money must use integer minor units');
    }
    if (amountMinor &lt; 0) {
      throw new DomainValidationError('NEGATIVE_MONEY', 'amountMinor', 'Money amount cannot be negative');
    }
    return new Money(amountMinor, currency);
  }

  add(other: Money): Money {
    this.assertSameCurrency(other, 'add');
    return Money.ofMinor(this.amountMinor + other.amountMinor, this.currency);
  }

  allocate(parts: number): readonly Money[] {
    if (!Number.isInteger(parts) || parts &lt;= 0) {
      throw new DomainValidationError('INVALID_PARTS', 'parts', 'Allocation parts must be a positive integer');
    }
    const base = Math.floor(this.amountMinor / parts);
    const remainder = this.amountMinor % parts;
    const result: Money[] = [];
    for (let i = 0; i &lt; parts; i++) {
      result.push(Money.ofMinor(base + (i &lt; remainder ? 1 : 0), this.currency));
    }
    return Object.freeze(result);
  }
}

<span class="tok-comment">// TimeSlot: permanent invariant (start &lt; end) in reconstitute(); 30-240m policy only on new/reschedule</span>
static reconstitute(startMs: number, endMs: number): TimeSlot {
  TimeSlot.assertStructuralInvariants(startMs, endMs);
  return new TimeSlot(startMs, endMs);
}

<span class="tok-comment">// Half-open [start, end): [08:00, 10:00) and [10:00, 12:00) are adjacent, NOT overlapping</span>
overlaps(other: TimeSlot): boolean {
  return this.startMs &lt; other.endMs &amp;&amp; other.startMs &lt; this.endMs;
}</code></pre>

<p><strong>Step 2 — Watch Primitive Obsession fail silently, then watch Value Objects + Entity Identity stop every bug (Demo 1):</strong></p>

<pre><code class="language-bash">node chay/swarch-7-1-entity-vo/01-primitive-obsession-vs-vo.ts</code></pre>

<div class="out">=== PART A: PRIMITIVE OBSESSION &amp; MUTABLE OBJECT BUGS ===
[RAW-BUG-1/3/5] Accepted silently -&gt; roomCode=SE180412 studentId=AL-B204 deposit=-500000 VND slot=2026-12-10T10:00:00+07:00..2026-12-10T08:00:00+07:00
[RAW-BUG-2] Float 0.1 + 0.2 = 0.30000000000000004 | Mixed VND+USD = 150010 (nonsense)
[RAW-BUG-4] Aliasing corruption -&gt; rawA.slot.startIso is now 2026-12-10T14:00:00+07:00 (should stay 08:00!)

=== PART B: IMMUTABLE SELF-VALIDATING VALUE OBJECTS &amp; ENTITY IDENTITY ===
[BLOCKED] Swapped studentId as LabRoomCode -&gt; INVALID_ROOM_CODE: [INVALID_ROOM_CODE] roomCode: Expected format &lt;2-letter building&gt;-&lt;wing+3 digits&gt; (e.g. AL-B204), received "SE180412"
[BLOCKED] Injected payload in LabRoomCode -&gt; INVALID_ROOM_CODE: [INVALID_ROOM_CODE] roomCode: Expected format &lt;2-letter building&gt;-&lt;wing+3 digits&gt; (e.g. AL-B204), received "AL-B204'; DROP TABLE--"
[BLOCKED] Negative deposit (attacker) -&gt; NEGATIVE_MONEY: [NEGATIVE_MONEY] amountMinor: Money amount cannot be negative, received -500000 VND
[BLOCKED] Float amount in Money -&gt; NON_INTEGER_MONEY: [NON_INTEGER_MONEY] amountMinor: Money must use integer minor units (no floats), received 12500.5
[BLOCKED] Mixed currency VND + USD -&gt; CURRENCY_MISMATCH: [CURRENCY_MISMATCH] currency: Cannot add VND and USD
[BLOCKED] Zero parts in Money.allocate(0) -&gt; INVALID_PARTS: [INVALID_PARTS] parts: Allocation parts must be a positive integer, received 0
[BLOCKED] Inverted TimeSlot (end &lt; start) -&gt; END_BEFORE_START: [END_BEFORE_START] timeSlot: End time must be strictly after start time (2026-12-10T03:00:00.000Z &gt;= 2026-12-10T01:00:00.000Z)
[BLOCKED] After-hours TimeSlot (20:00-22:00) -&gt; OUTSIDE_CAMPUS_HOURS: [OUTSIDE_CAMPUS_HOURS] timeSlot: Slot must stay within 07:00-21:00 (UTC+7) on a single day
[VO-EQUALITY] m1 === m2: false | m1.equals(m2): true
[VO-ALLOCATE] 100,000 VND / 3 -&gt; [33,334 VND, 33,333 VND, 33,333 VND] | sum=100,000 VND
[VO-TIMESLOT] adjacent [08-10) vs [10-12): overlaps=false adjacent=true
[VO-TIMESLOT] crossing [08-10) vs [09:30-11): overlaps=true
[VO-IMMUTABLE] after shiftByMinutes(360): original=[2026-12-10 08:00+07 -&gt; 2026-12-10 10:00+07) | shifted=[2026-12-10 14:00+07 -&gt; 2026-12-10 16:00+07) | frozen=true
[BLOCKED] Attempt direct mutation on frozen TimeSlot -&gt; TypeError: Cannot assign to read only property 'startMs' of object '#&lt;TimeSlot&gt;'
[ENTITY-IDENTITY] id=BKG-20261210-0001 | sameIdentityAs(before)=true | roomChanged=true | slotChanged=true | status=CONFIRMED
[ENTITY-AUDIT] events=4 | last=RESCHEDULED room=BE-L301 slot=[2026-12-10 14:00+07 -&gt; 2026-12-10 16:00+07) reason="Oscilloscope bench maintenance in B204"</div>

<p>Read the last two lines carefully: after two deposit payments and a full room + time reschedule, <code>booking.sameIdentityAs(bookingBefore)</code> is still <code>true</code> (Entity identity), while <code>m1 === m2</code> is <code>false</code> yet <code>m1.equals(m2)</code> is <code>true</code> (Value Object structural equality).</p>

<p><strong>Step 3 — Persist embedded Value Objects in SQLite (0 extra VO tables), reconstitute a legacy 300-minute row safely, and see the same room concept shift from VO to Entity across contexts (Demo 2):</strong></p>

<pre><code class="language-bash">node chay/swarch-7-1-entity-vo/02-vo-sqlite-persistence.ts</code></pre>

<div class="out">=== DEMO 2: EMBEDDED VALUE OBJECTS IN SQLITE &amp; SAME CONCEPT ACROSS CONTEXTS ===
[SQLITE-SCHEMA] tables=lab_bookings (VOs embedded as columns, 0 extra VO tables)
[SQLITE-ROUNDTRIP] id=BKG-20261210-0042 room=AL-B206 (building=AL) slot=[2026-12-10 13:00+07 -&gt; 2026-12-10 15:00+07) deposit=120,000 VND status=CONFIRMED
[SQLITE-EQUALITY] sameIdentity=true | roomEquals=true | slotEquals=true | depositEquals=true
[POLICY-VS-RECONSTITUTE] New 300m slot blocked -&gt; [INVALID_SLOT_DURATION] timeSlot: Lab slot duration must be 30-240 min, received 300 min
[POLICY-VS-RECONSTITUTE] Historical DB row loaded via reconstitute() -&gt; id=BKG-20261015-0009 duration=300m slot=[2026-10-15 08:00+07 -&gt; 2026-10-15 13:00+07)
[CONTEXT-SHIFT] Scheduling BC sees LabRoomCode as Value Object; Facility BC tracks FacilityRoom(entityId=FAC-ROOM-007, code=AL-B299, seats=12, maintenance=true)</div>

<p><strong>Step 4 — Run the Entity/VO hygiene check &amp; full <code>node:test</code> suite (Demos 3 &amp; 4):</strong> Just like <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>, we automate the rules in CI so nobody accidentally adds a public setter to a Value Object or uses <code>parseFloat</code> on money:</p>

<pre><code class="language-bash">node chay/swarch-7-1-entity-vo/03-vo-fitness-auditor.ts
node --test chay/swarch-7-1-entity-vo/04-entity-vo.test.ts</code></pre>

<div class="out">=== AUDIT: fixtures/bad-domain (files=1) ===
  [VO_MISSING_FREEZE] bad-models.ts:2 -&gt; Value Object "BadMoneyVo" must call Object.freeze(this) in constructor
  [VO_PUBLIC_MUTABLE_FIELD] bad-models.ts:3 -&gt; Value Object "BadMoneyVo" exposes mutable field: public amount: number;
  [VO_PUBLIC_SETTER] bad-models.ts:12 -&gt; Value Object "BadMoneyVo" must be immutable (found setter: setAmount(next: number): void {)
  [ENTITY_RAW_SETTER] bad-models.ts:26 -&gt; Entity "BadBookingEntity" exposes raw setter "setStatus(nextStatus: string): void {" instead of intention-revealing method
  [MONEY_FLOAT_ARITHMETIC] bad-models.ts:7 -&gt; Avoid parseFloat() in domain models (use integer minor units): this.amount = parseFloat(raw); // VIOLATION: floating-point parsing for money
Verdict: FAIL | violations=5

=== AUDIT: src (clean domain) (files=2) ===
Verdict: PASS | violations=0</div>

<div class="out">✔ 1. LabRoomCode normalizes valid format and blocks swapped studentId or injection (0.735583ms)
✔ 2. Money enforces integer minor units, currency safety, and lossless allocate() (0.54375ms)
✔ 3. TimeSlot uses half-open [start, end) intervals and returns new frozen instances (1.094125ms)
✔ 4. LabBooking Entity keeps identity across deposit payments and rescheduling (11.2235ms)
✔ 5. Fitness auditor fails on fixtures/bad-domain (5 violations) and passes on src/ (0 violations) (1.194541ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 106.184791</div>

<div class="callout warn"><p><strong>Limitation of the regex prototype:</strong> <code>03-vo-fitness-auditor.ts</code> is a zero-dependency teaching script that scans source files with regular expressions on raw text rather than parsing an Abstract Syntax Tree (AST). Because it matches class names and formatting patterns, someone could bypass it by renaming a class (e.g. <code>FeeAmount</code>) or splitting declarations across lines. For production CI, enforce domain rules at the AST or bytecode level: use <strong>ArchUnit</strong> on Java/Spring Boot (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>) and custom <strong>ESLint</strong> rules or <strong><code>ts-morph</code></strong> (TypeScript AST analysis) on Node.js/TypeScript.</p></div>

<h3>6. On the Spring Boot &amp; Java 21 side: Java <code>record</code>, defensive copies, and JPA <code>@Embeddable</code></h3>
<p>If TypeScript makes you write <code>equals()</code> and <code>Object.freeze(this)</code> by hand, <strong>Java 21 <code>record</code></strong> feels custom-built for DDD Value Objects! In one concise declaration, a Java <code>record</code> gives you:</p>
<ul>
  <li><strong>Final class + <code>private final</code> fields</strong> (immutable by default at the bytecode level).</li>
  <li><strong>Automatic structural <code>equals()</code>, <code>hashCode()</code>, and <code>toString()</code></strong> computed across all components — so two <code>new LabRoomCode("AL-B204")</code> instances work seamlessly inside <code>HashSet</code> and <code>HashMap</code>!</li>
  <li><strong>Compact canonical constructor:</strong> A shorthand <code>record</code> constructor written without repeating the parameter list (<code>LabRoomCode { value = value.trim().toUpperCase(); ... }</code>) that runs automatically to normalize and validate inputs <em>before</em> the <code>final</code> fields are assigned.</li>
</ul>

<p><strong>Run Demo 5 on real OpenJDK 21 (<code>chay/swarch-7-1-entity-vo/05-JavaRecordValueObjectDemo.java</code>):</strong> Watch all three LabFlow Value Objects as <code>record</code>s, a defensive <code>List.copyOf()</code> protecting a <code>SafetyChecklist</code> record from caller mutation, AND a <code>LabBooking</code> Entity whose <code>equals</code>/<code>hashCode</code> uses <em>only</em> immutable <code>bookingId</code> so it stays findable in a <code>HashSet</code> even after rescheduling!</p>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/swarch-7-1-entity-vo/05-JavaRecordValueObjectDemo.java</span>
record LabRoomCode(String value) {
    LabRoomCode {
        Objects.requireNonNull(value, "roomCode must not be null");
        value = value.trim().toUpperCase();
        if (!value.matches("^[A-Z]{2}-[A-Z][0-9]{3}$")) {
            throw new IllegalArgumentException("INVALID_ROOM_CODE: " + value);
        }
    }
    String buildingCode() { return value.substring(0, 2); }
}

record SafetyChecklist(List&lt;String&gt; requiredGear) {
    SafetyChecklist {
        Objects.requireNonNull(requiredGear, "requiredGear required");
        if (requiredGear.isEmpty()) throw new IllegalArgumentException("EMPTY_CHECKLIST");
        requiredGear = List.copyOf(requiredGear); <span class="tok-comment">// defensive copy against shallow record immutability</span>
    }
}

<span class="tok-comment">// Entity equals/hashCode compares ONLY immutable bookingId (never mutable roomCode/slot!)</span>
@Override
public boolean equals(Object o) {
    return (o instanceof LabBooking other) &amp;&amp; this.bookingId.equals(other.bookingId);
}
@Override
public int hashCode() { return Objects.hash(bookingId); }</code></pre>

<div class="out">[JAVA21-VO-EQ] r1.equals(r2)=true | hashMatch=true | building=AL
[JAVA21-MONEY] allocate(3)=[Money[amountMinor=33334, currency=VND], Money[amountMinor=33333, currency=VND], Money[amountMinor=33333, currency=VND]]
[JAVA21-GUARD] Blocked -&gt; CURRENCY_MISMATCH: VND vs USD
[JAVA21-SLOT] adjacent overlaps=false | shiftedEqualsNext=true
[JAVA21-DEFENSIVE] callerList.size=3 | checklist.size=2
[JAVA21-ENTITY-SET] containsAfterReschedule=true | state=LabBooking{id=BKG-20261210-0001, room=BE-L301, deposit=100000 VND}</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Generating Lombok <code>@Data</code> (or IDE <code>equals/hashCode</code> on all fields) for a mutable Entity.</strong> If <code>LabBooking.hashCode()</code> includes mutable fields like <code>roomCode</code> or <code>slot</code>, inserting a booking into a <code>HashSet</code> and then calling <code>reschedule()</code> changes its hash bucket — <code>activeBookings.contains(booking)</code> silently returns <code>false</code> and causes ghost duplicates! (See also <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">Java Core 2.3</a>.) <strong>Fix:</strong> Never put <code>@Data</code> on JPA/domain Entities. Compute Entity <code>equals</code>/<code>hashCode</code> strictly from its stable, non-null domain identity (<code>bookingId</code>), and keep Value Objects as <code>record</code>s.</p></div>

<p><strong>Mapping Value Objects in Spring Data JPA / Hibernate ≥ 6.2</strong> (<em>this snippet does not execute in this lesson — it requires a Spring Boot ≥ 3.1 + Hibernate ≥ 6.2 Maven/Gradle project; the equivalent embedded-column storage ran live in Demo 2 on <code>node:sqlite</code></em>): Note an important version boundary — standard JPA does <em>not</em> allow a Java <code>record</code> as <code>@Embeddable</code> (it expects a non-final class with a no-arg constructor). Direct Java <code>record</code> support with <code>@Embeddable</code> + <code>@Embedded</code> + <code>@AttributeOverrides</code> is a Hibernate feature starting in <strong>Hibernate ≥ 6.2 / Spring Boot ≥ 3.1</strong>; on older Hibernate/JPA versions, use a regular <code>@Embeddable</code> class with a <code>protected</code> no-arg constructor instead (or keep the hexagonal domain core free of JPA annotations and map inside the persistence adapter, as practiced in <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-3-spring-hexagonal">Lesson 5.3</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Lesson 7.5</a>). At the REST edge, keep flat Request/Response DTOs in <code>@RestController</code>, build <code>record</code> VOs in the application layer, and map domain validation errors to HTTP 400/422 via <code>@RestControllerAdvice</code>:</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot &gt;= 3.1 / Hibernate &gt;= 6.2 mapping (not executed in sandbox)</span>
<span class="tok-comment">// On older JPA/Hibernate versions, use a regular @Embeddable class with a protected no-arg constructor</span>
import jakarta.persistence.*;

@Embeddable
public record MoneyEmbeddable(long amountMinor, String currency) {}

@Entity
@Table(name = "lab_bookings")
public class LabBookingJpaEntity {
    @Id
    private String bookingId;

    @Embedded
    @AttributeOverrides({
        @AttributeOverride(name = "amountMinor", column = @Column(name = "paid_deposit_minor", nullable = false)),
        @AttributeOverride(name = "currency",    column = @Column(name = "deposit_currency",   nullable = false))
    })
    private MoneyEmbeddable paidDeposit;
    <span class="tok-comment">// Map cleanly between LabBookingJpaEntity and pure domain LabBooking in the persistence adapter</span>
}</code></pre>

<h3>7. Architectural trade-offs &amp; ADR-0042 for LabFlow AI</h3>
<p>Value Objects make domain logic dramatically safer, yet wrapping every field in a class everywhere is a classic over-engineering trap. Weigh the trade-offs consciously:</p>

<table>
  <thead>
    <tr>
      <th>What you gain</th>
      <th>What you pay</th>
      <th>When NOT to use heavy Value Objects</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Always-valid invariants:</strong> Swapped IDs, negative money, mixed currencies, and inverted time slots become impossible across HTTP, queues, and jobs.</td>
      <td><strong>Mapping boilerplate:</strong> Persistence adapters (Prisma / JPA) must flatten VOs to columns on save and call factories on load.</td>
      <td><strong>Thin Tier-B CRUD modules</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Lesson 5.5</a> — <em>ADR-0034 Module Tiers</em>): Tier-B means low-risk, thin CRUD modules with almost no business rules (such as <code>lab-announcements</code> or <code>lab-faq</code>), unlike Tier-A core domain modules (<code>LabScheduling</code>). For Tier-B, Zod/Bean Validation at the boundary is plenty.</td>
    </tr>
    <tr>
      <td><strong>Zero aliasing bugs:</strong> Frozen immutable VOs can be shared freely across services and tests without defensive cloning everywhere.</td>
      <td><strong>Short-lived allocations:</strong> Creating a new VO on every arithmetic step creates tiny objects (negligible for business apps, noticeable only in tight inner numerical loops).</td>
      <td><strong>High-frequency numeric kernels:</strong> Tight 100k-sample/sec IoT signal-processing loops should stay on typed arrays (<code>Float64Array</code>) and convert to VOs at the domain boundary.</td>
    </tr>
    <tr>
      <td><strong>Self-documenting signatures:</strong> <code>reschedule(LabRoomCode, TimeSlot)</code> reads like the business spec and prevents silent parameter swaps.</td>
      <td><strong>Serialization glue:</strong> JSON APIs need explicit serializers/DTOs (<code>vo.value</code>, <code>vo.amountMinor</code>) rather than dumping class instances raw.</td>
      <td><strong>48-hour hackathon prototypes:</strong> When validating product demand in a weekend, raw types + simple validation win on speed.</td>
    </tr>
  </tbody>
</table>

<p><strong>ADR-0042 (full MADR — <em>Markdown Architectural Decision Records</em>, introduced in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a> — saved at <code>chay/swarch-7-1-entity-vo/ADR-0042-labflow-value-objects-and-entity-identity.md</code>):</strong> Continuing directly from <code>ADR-0041</code> in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-6-lab">Lesson 6.6</a> and building on <code>ADR-0034</code> (Module Tiers: Tier-A core domain vs. Tier-B thin CRUD, <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Lesson 5.5</a>), this decision locks the Entity/Value Object standard for LabFlow AI:</p>

<pre><code class="language-text"># ADR-0042: Value Objects, Entity Identity, and Embedded Storage in LabFlow AI
- Status: Accepted (2026-12-06)
- Deciders: LabFlow AI Architecture &amp; Backend Squad
- Related: ADR-0034 (Module Tiers), ADR-0036 (Ubiquitous Language), ADR-0038 (Bounded Contexts)

Context:
  Raw strings/numbers for roomCode, studentId, deposit, and start/end timestamps caused
  swapped arguments, float drift, mixed VND+USD math, off-by-one overlap bugs, and aliasing.

Decision:
  1. Model LabBooking &amp; LoanableAsset as Entities (equality strictly by immutable ID).
  2. Model LabRoomCode, Money (integer minor units + currency), TimeSlot (half-open [start, end),
     policy checks on creation/reschedule, structural invariant on reconstitute()),
     and BookingId as immutable, frozen, self-validating Value Objects.
  3. Persist single-valued VOs as flat embedded columns on the owning Entity table (0 extra VO tables).
  4. Use Java 21 records with compact constructors &amp; List.copyOf() in Spring Boot modules
     (Hibernate &gt;= 6.2 / Spring Boot &gt;= 3.1 for @Embeddable records); enforce domain rules in
     production CI with AST/bytecode checks (ArchUnit for Java; ESLint/ts-morph for TypeScript).
  5. Exempt thin Tier-B CRUD modules (lab-announcements, lab-faq) from heavy VO wrappers.

Consequences:
  + Eliminates primitive-obsession and aliasing bugs across HTTP, queues, and background jobs.
  - Adds small adapter mapping code between Prisma/JPA rows and domain Value Objects.</code></pre>

<h3>8. How companies do this in practice</h3>
<ul>
  <li><strong>Migrating a messy codebase incrementally (OJT at FPT Software / outsourcing teams):</strong> Nobody rewrites 200 existing files into Value Objects in one sprint. Teams pick the <strong>top 2–3 highest-bug concepts first</strong> — almost always <code>Money</code>, <code>DateRange</code>/<code>TimeSlot</code>, and critical business codes (invoice code, room code, tax ID) — introduce immutable VOs at the boundary of new features, and wrap legacy callers step by step.</li>
  <li><strong>Prisma + TypeScript in real Node.js backends:</strong> Prisma generates flat TypeScript types matching SQL columns (<code>paidDepositMinor: number</code>, <code>depositCurrency: string</code>). Keep Prisma types strictly inside your repository adapter (<code>*.prisma-repository.ts</code>), map rows into <code>LabBooking.reconstitute(...)</code> on read, and map <code>booking.toSnapshot()</code> back to Prisma <code>upsert</code> on write. Never leak Prisma models straight into domain logic.</li>
  <li><strong>Code Review smells reviewers flag immediately:</strong> (1) Any method taking 3+ adjacent <code>string</code> parameters (<code>fn(a: string, b: string, c: string)</code>) — prime target for Value Objects; (2) Any <code>double</code>/<code>float</code>/<code>parseFloat</code> near prices, fees, or balances; (3) Any Lombok <code>@Data</code> on a JPA <code>@Entity</code>; (4) Any inclusive overlap check <code>startA &lt;= endB &amp;&amp; startB &lt;= endA</code> that breaks back-to-back bookings.</li>
</ul>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] What is the difference between an Entity and a Value Object in DDD? Give a concrete example.</strong><br>
  <em>Model answer:</em> An Entity is defined by its persistent <strong>identity</strong> and tracked lifecycle (e.g., <code>LabBooking</code> with <code>BKG-20261210-0001</code> stays the same booking even after rescheduling its room or time). A Value Object is defined solely by its <strong>attribute values</strong>, has no identity of its own, is immutable, and self-validates (e.g., <code>Money(100000, 'VND')</code> or <code>TimeSlot</code>).<br>
  <em>Follow-up "why":</em> "Can the same real-world thing be a Value Object in one service and an Entity in another?" → Yes! A lab room is just a <code>LabRoomCode</code> Value Object inside Scheduling, while Facility Management models it as a <code>FacilityRoom</code> Entity with maintenance history and capacity changes.<br>
  <em>Common mistake:</em> Saying "Entities are database tables and Value Objects are DTOs" — DTOs are dumb data transfer shapes at API boundaries, whereas Value Objects carry domain invariants and behavior (<code>overlaps</code>, <code>allocate</code>).</li>

  <li><strong>[Fresher / 1–2 years] Why shouldn’t we store money as a JavaScript <code>number</code> float (or Java <code>double</code>), and how do you split 100,000 VND among 3 people without losing 1 đồng?</strong><br>
  <em>Model answer:</em> Binary IEEE-754 floats cannot represent base-10 fractions accurately (<code>0.1 + 0.2 = 0.30000000000000004</code>), causing rounding drift in ledgers. Store integer minor units paired with a currency code inside an immutable <code>Money</code> VO (or <code>BigDecimal</code> in Java with explicit rounding rules), forbid cross-currency math, and split using remainder allocation (<code>floor(100000 / 3)</code> plus distributing the remainder 1 minor unit at a time → <code>33,334 + 33,333 + 33,333 = 100,000 VND</code>).<br>
  <em>Follow-up "why":</em> "Why not just validate money in the Express controller with Zod?" → Because internal cron jobs, queue consumers, and other services bypass the HTTP controller; self-validating VOs enforce the invariant everywhere in memory.<br>
  <em>Common mistake:</em> Using <code>Math.round(amount / 3)</code> for every share, which turns 100,000 into 99,999 (or turns 100,001 into 33,334 × 3 = 100,002) and breaks accounting reconciliation.</li>

  <li><strong>[Mid / 2–3 years] Why is a Java <code>record</code> great for Value Objects — and what hidden immutability trap can still bite you?</strong><br>
  <em>Model answer:</em> A Java <code>record</code> gives <code>final</code> fields, compact canonical constructors for self-validation, and value-based <code>equals</code>/<code>hashCode</code> out of the box. The hidden trap is <strong>shallow immutability</strong>: if a record holds a mutable <code>List</code> or <code>Date</code>, mutating the caller’s list mutates the record unless you defensively copy with <code>List.copyOf()</code> inside the compact constructor.<br>
  <em>Follow-up "why":</em> "Would you also make a JPA Entity a Java <code>record</code>?" → No — JPA/Hibernate requires mutable proxyable classes with a no-arg constructor, and Entities need identity-only <code>equals</code>/<code>hashCode</code>, not all-field equality.<br>
  <em>Common mistake:</em> Assuming <code>record</code> makes nested collections immutable automatically, or slapping Lombok <code>@Data</code> on JPA Entities.</li>

  <li><strong>[Senior / 3+ years] How do you persist Value Objects in PostgreSQL without creating a table explosion, and when would you consciously skip Value Objects?</strong><br>
  <em>Model answer:</em> Flatten single-valued VOs into prefixed columns on the owning Entity’s table (e.g. <code>slot_start_ms</code>, <code>slot_end_ms</code>, <code>paid_deposit_minor</code>, <code>deposit_currency</code> via Prisma adapter mapping or JPA <code>@Embeddable</code>), and store small VO collections as JSONB or owned child rows without independent identity. Skip heavy VO wrappers in thin Tier-B CRUD modules (like FAQs/announcements) or tight inner numerical loops where overhead outweighs domain risk.<br>
  <em>Follow-up "why":</em> "What happens when a VO validation rule tightens (e.g. max booking duration drops from 4h to 3h) and you load old rows from PostgreSQL?" → Separate timeless structural invariants (<code>start &lt; end</code>) from mutable business policy checks applied only on creation/rescheduling so historical rows still reconstitute cleanly.<br>
  <em>Common mistake:</em> Creating a standalone SQL table with an auto-increment ID for every Value Object, turning simple reads into multi-table joins.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run all four Node.js scripts in <code>chay/swarch-7-1-entity-vo/</code> (<code>01-primitive-obsession-vs-vo.ts</code>, <code>02-vo-sqlite-persistence.ts</code>, <code>03-vo-fitness-auditor.ts</code>, and <code>node --test chay/swarch-7-1-entity-vo/04-entity-vo.test.ts</code>) and confirm all 5 tests pass and the auditor prints <code>Verdict: PASS | violations=0</code> on <code>src/</code>.</li>
  <li>Look at <code>chay/swarch-7-1-entity-vo/src/lab-booking.ts</code>: right now <code>studentId</code> is still a raw <code>string</code> validated inside <code>LabBooking.request()</code>. Extract a dedicated immutable, frozen Value Object <code>StudentId</code> (format <code>^[A-Z]{2}&#92;d{6}$</code>, normalized uppercase, exposing <code>majorCode</code> like <code>"SE"</code> and <code>equals()</code>) in <code>chay/swarch-7-1-entity-vo/src/value-objects.ts</code>.</li>
  <li>Update <code>LabBooking</code> in <code>chay/swarch-7-1-entity-vo/src/lab-booking.ts</code> to accept and store <code>studentId: StudentId</code> (instead of raw <code>string</code>), update <code>01-primitive-obsession-vs-vo.ts</code> and <code>02-vo-sqlite-persistence.ts</code>, and add a <code>StudentId</code> rule check into <code>03-vo-fitness-auditor.ts</code> so <code>StudentId</code> is audited for <code>Object.freeze(this)</code> too.</li>
  <li>Add a 6th test in <code>chay/swarch-7-1-entity-vo/04-entity-vo.test.ts</code> verifying that <code>StudentId.of(' se180412 ')</code> normalizes to <code>SE180412</code> with <code>majorCode === 'SE'</code>, rejects <code>'AL-B204'</code> (room code passed by mistake!), and throws <code>TypeError</code> on direct mutation.</li>
</ol>
<p><strong>Done when:</strong> <code>node chay/swarch-7-1-entity-vo/03-vo-fitness-auditor.ts</code> still prints <code>Verdict: PASS | violations=0</code> for <code>src (clean domain)</code>, and <code>node --test chay/swarch-7-1-entity-vo/04-entity-vo.test.ts</code> prints <code>pass 6</code> / <code>fail 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Entity</span><span class="v">A domain object defined by a stable identity and tracked lifecycle across state transitions; equality depends solely on its ID.</span></div>
  <div class="kv"><span class="k">Value Object (VO)</span><span class="v">An immutable, self-validating domain concept defined purely by its attribute values, with structural equality and no identity of its own.</span></div>
  <div class="kv"><span class="k">Primitive Obsession</span><span class="v">Overusing bare strings and numbers for rich domain concepts, causing argument swaps, scattered validation, and mixed-unit bugs.</span></div>
  <div class="kv"><span class="k">Always-Valid Domain Model</span><span class="v">Design discipline where constructors/factories enforce invariants upfront so invalid domain objects can never exist in memory.</span></div>
  <div class="kv"><span class="k">Structural Equality</span><span class="v">Comparing two objects by their contained values (<code>m1.equals(m2)</code>) rather than memory reference (<code>===</code>) or database ID.</span></div>
  <div class="kv"><span class="k">Half-Open Interval <code>[start, end)</code></span><span class="v">Time range including <code>start</code> and excluding <code>end</code> so adjacent bookings (08:00–10:00 and 10:00–12:00) do not falsely overlap.</span></div>
  <div class="kv"><span class="k">Integer Minor Units</span><span class="v">Storing money as exact integers of the smallest currency unit (1 VND, 1 US cent) to eliminate IEEE-754 floating-point drift.</span></div>
  <div class="kv"><span class="k">Embedded Storage</span><span class="v">Persisting a Value Object as flat columns inside its owning Entity’s table instead of creating an unnecessary standalone SQL table.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Entities</strong> are tracked by stable identity over a mutable lifecycle (<code>LabBooking</code>); <strong>Value Objects</strong> are immutable, self-validating, interchangeable measurements or codes (<code>Money</code>, <code>TimeSlot</code>, <code>LabRoomCode</code>) compared by structure.</li>
  <li>Whether a concept is an Entity or Value Object depends on the Bounded Context — <code>LabRoomCode</code> is a Value Object in Scheduling, whereas <code>FacilityRoom</code> is an Entity in Facility Management.</li>
  <li>Self-validating Value Objects defeat Primitive Obsession across every entry point (HTTP, queues, cron jobs), preventing swapped IDs, negative deposits, mixed currencies, aliasing mutations, and off-by-one overlap bugs.</li>
  <li>In Node.js/TypeScript, enforce runtime immutability with <code>Object.freeze(this)</code> and defensive copies; in Java 21, use <code>record</code> with compact constructors and <code>List.copyOf()</code> — and never include mutable fields in an Entity’s <code>equals</code>/<code>hashCode</code>.</li>
  <li>Store single-valued Value Objects as embedded columns on the owning Entity table (0 extra SQL joins), and exempt thin Tier-B CRUD modules from heavy VO wrappers (<code>ADR-0042</code>).</li>
  <li>Next, in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2 — Aggregates and invariants</a>, you will group Entities and Value Objects behind an Aggregate Root to protect multi-object invariants, followed by Repositories in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">Lesson 7.3</a> and ORM pitfalls in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Lesson 7.5</a>. Track your full path at <a href="/roadmap/software-architect">/roadmap/software-architect</a> and <a href="/roadmap/backend">/roadmap/backend</a>.</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Official MADR templates and tooling used to record ADR-0042 for LabFlow’s Entity and Value Object conventions.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for native TypeScript type-stripping, <code>node:sqlite</code> (Demo 2), and <code>node:test</code> (Demo 4) with zero external packages.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for integer/numeric types, range types, and column constraints when embedding Value Objects in relational tables.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Architecture Testing for Java</span><span class="lc-sub">Automate domain-layer rules in Spring Boot CI so Value Objects stay immutable and Entities avoid raw setters.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Design Patterns</span><span class="lc-sub">Reference catalog of cloud and domain design patterns illustrating clean boundaries, immutable models, and trade-offs.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · Domain-Driven Design chiến thuật</span>
<h2>Entity và Value Object: chặn đứng chuỗi thô và số thực làm hỏng lõi nghiệp vụ</h2>
<p class="lead">Ở Chương 6 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1</a> tới <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-6-lab">6.6</a>), bạn đã vẽ xong tấm bản đồ lớn: Ngôn ngữ chung, Miền con, Bounded Context, Context Map và EventStorming. Bây giờ Chương 7 phóng to vào <em>bên trong</em> một Bounded Context với <strong>Tactical Domain-Driven Design (DDD chiến thuật)</strong>. Quyết định xây gạch đầu tiên — tách bạch <strong>Entity (Thực thể có định danh theo thời gian)</strong> khỏi <strong>Value Object (Đối tượng giá trị bất biến, tự kiểm tra)</strong> — chặn đứng cả một loạt bug kinh điển: truyền nhầm thứ tự ID, tiền đặt cọc âm, cộng lẫn VND với USD và lệch biên khung giờ trước khi một dòng dữ liệu nào kịp chạm vào PostgreSQL.</p>

<div class="callout ok"><p>↪ <strong>Đã học trên nền tảng ở</strong> (nhắc nhanh nền tảng — bài này KHÔNG giảng lại cú pháp cơ bản):</p>
<ul>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 · Bài 7.2 — Kiến trúc hiện đại</a>: giới thiệu lướt các khái niệm DDD và cảnh báo không làm phức tạp quá mức cho đồ án nhỏ.</li>
  <li><a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot · Bài 1.1 — Record, var và tính bất biến</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-moc-2">Mốc dự án 2 — Domain bằng Java hiện đại</a>: đã dạy cú pháp cơ bản của Java <code>record</code>.</li>
  <li><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">Java Core chuyên sâu · Bài 2.3 — Hợp đồng đối tượng nâng cao</a>: đã dạy hợp đồng <code>equals</code>/<code>hashCode</code> của JVM và bẫy khoá thay đổi được.</li>
  <li><a href="/courses/postgresql/learn?lessonSlug=postgresql-2-1-so">PostgreSQL · Bài 2.1 — Số và cạm bẫy tiền bạc</a> cùng <a href="/courses/api-design/learn?lessonSlug=api-1-4-dat-ten">API Design · Bài 1.4 — Đặt tên, ngày giờ, tiền và id</a>: đã dạy độ chính xác số trong CSDL và quy ước định dạng JSON.</li>
</ul>
<p>Bài này đi sâu hẳn vào <strong>mô hình hoá DDD chiến thuật</strong>: cách phân định rạch ròi lúc nào một khái niệm là Entity hay Value Object (và vì sao cùng một phòng lab lại đổi vai khi sang Bounded Context khác), diệt bệnh <em>Ám ảnh kiểu nguyên thuỷ (Primitive Obsession)</em> bằng ba Value Object bất biến tự kiểm tra (<code>Money</code>, <code>TimeSlot</code>, <code>LabRoomCode</code>) trên TypeScript/Node.js và Java 21 <code>record</code>, lưu nhúng Value Object vào bảng SQL mà không đẻ bảng thừa, tự động kiểm vệ sinh Value Object trong CI, và chốt chuẩn trong <strong>ADR-0042</strong>.</p></div>

<h3>1. Định danh vs giá trị: gốc rễ phân biệt Entity và Value Object</h3>
<p>Một thói quen rất phổ biến trong các dự án backend là biến gần như mọi lớp thành "một dòng bảng CSDL có cột <code>id</code> kèm getter/setter". Thói quen đó kéo theo hai thái cực đều hại: những khái niệm đo đếm và mã chuẩn như tiền bạc, khung giờ, mã phòng bị lột trần thành <code>string</code>/<code>number</code> (hoặc bị đẻ thành bảng CSDL vô nghĩa), trong khi vòng đời nghiệp vụ thật lại bị vùi dưới các hàm setter rời rạc. Trong cuốn <em>Domain-Driven Design</em> (2003), Eric Evans đã chính thức đặt tên và phân tách hai khái niệm <strong>Entity</strong> và <strong>Value Object</strong> để phá vỡ thói quen này.</p>

<p><strong>Liên tưởng đời thường — Tờ tiền 50.000₫ vs. Thẻ sinh viên FPTU:</strong> Giả sử bạn đưa bạn cùng nhóm một tờ 50.000₫ để mua cầu chì cho mạch lab, rồi bạn ấy thối lại cho bạn một tờ 50.000₫ <em>khác</em>. Bạn có giận vì số sê-ri trên tờ tiền đã đổi không? Chắc chắn là không — thứ duy nhất bạn quan tâm là <strong>giá trị (value)</strong>: 50.000 và đơn vị VND. Hai tờ 50.000₫ hoàn toàn thay thế được cho nhau. Đó chính là <strong>Value Object (Đối tượng giá trị)</strong>. Ngược lại, hãy nhìn vào thẻ sinh viên FPTU của bạn (<code>SE180412</code>) hoặc phiếu đặt phòng lab (<code>BKG-20261210-0001</code>). Dù ảnh thẻ có chụp lại, hay phiếu đặt phòng được dời từ phòng <code>AL-B204</code> lúc 08:00 sang phòng <code>BE-L301</code> lúc 14:00, đó vẫn là <em>đúng phiếu đặt phòng ấy</em> được theo dõi xuyên suốt theo <strong>định danh (identity)</strong>. Đó chính là <strong>Entity (Thực thể)</strong>.</p>

<p>Đặt hai khối xây dựng chiến thuật này cạnh nhau để nhìn rõ bản chất:</p>

<table>
  <thead>
    <tr>
      <th>Chiều so sánh</th>
      <th>Entity (Thực thể)</th>
      <th>Value Object (Đối tượng giá trị — VO)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Thứ quyết định bằng nhau</strong></td>
      <td><strong>Bình đẳng theo định danh (Identity equality):</strong> cùng <code>id</code> là cùng một Entity, kể cả khi các thuộc tính bên trong đã thay đổi.</td>
      <td><strong>Bình đẳng theo cấu trúc (Structural equality):</strong> mọi thuộc tính giống nhau là bằng nhau (<code>Money(50000, 'VND')</code> bằng mọi <code>Money(50000, 'VND')</code> khác).</td>
    </tr>
    <tr>
      <td><strong>Vòng đời &amp; tính thay đổi</strong></td>
      <td>Có vòng đời theo dõi được (<code>PENDING_DEPOSIT</code> → <code>CONFIRMED</code> → <code>CANCELLED</code>); trạng thái đổi qua các phương thức nghiệp vụ có kiểm soát.</td>
      <td><strong>Bất biến (Immutable):</strong> không bao giờ sửa tại chỗ. Muốn đổi giá trị thì tạo đối tượng mới (<code>slot.shiftByMinutes(120)</code>).</td>
    </tr>
    <tr>
      <td><strong>Khả năng thay thế</strong></td>
      <td>Không thể tráo đổi — tráo phiếu <code>#0001</code> với <code>#0002</code> sẽ làm sai lịch sử và chủ sở hữu.</td>
      <td>Thay thế và dùng chung thoải mái giữa nhiều đối tượng mà không sợ lỗi sửa lây (aliasing).</td>
    </tr>
    <tr>
      <td><strong>Cách lưu trong CSDL</strong></td>
      <td>Thường có khoá chính và bảng riêng (<code>lab_bookings</code>).</td>
      <td>Thường <strong>lưu nhúng thành các cột</strong> ngay trong bảng của Entity sở hữu (<code>room_code</code>, <code>slot_start_ms</code>, <code>slot_end_ms</code>) — không tạo bảng riêng.</td>
    </tr>
    <tr>
      <td><strong>Ví dụ trong LabFlow AI</strong></td>
      <td><code>LabBooking</code>, <code>LoanableAsset</code>, <code>FacilityRoom</code>.</td>
      <td><code>Money</code>, <code>TimeSlot</code>, <code>LabRoomCode</code>, <code>BookingId</code>.</td>
    </tr>
  </tbody>
</table>

<p><strong>Điểm mấu chốt — Entity hay Value Object phụ thuộc vào Bounded Context:</strong> Một khái niệm không bị đóng dấu vĩnh viễn là Entity hay Value Object; nó phụ thuộc vào việc <em>Bounded Context này</em> cần theo dõi thứ gì! Hãy nhìn chính căn phòng lab trong LabFlow AI (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a>):</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">VO</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trong ngữ cảnh <code>LabScheduling</code> → <code>LabRoomCode</code> (Value Object)</div>
      <div class="lz-nsub">Bên đặt lịch chỉ cần một mã phòng hợp lệ (<code>AL-B204</code>) để kiểm tra trùng giờ và in phiếu đặt. Khi dời phiếu từ <code>AL-B204</code> sang <code>BE-L301</code>, nó chỉ thay một <code>LabRoomCode</code> bất biến này bằng một cái khác.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">EN</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trong ngữ cảnh <code>FacilityManagement</code> → <code>FacilityRoom</code> (Entity)</div>
      <div class="lz-nsub">Ban Quản trị Cơ sở vật chất theo dõi phòng <code>FAC-ROOM-007</code> suốt nhiều năm: sơn sửa, đổi sức chứa bàn thực hành (24 → 12 chỗ), bảo trì điện, thậm chí đổi biển phòng từ <code>AL-B204</code> sang <code>AL-B299</code>. Cùng một căn phòng vật lý, có lịch sử biến đổi → Entity.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">VO</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trong ngữ cảnh <code>LabScheduling</code> → <code>Money</code> (Value Object)</div>
      <div class="lz-nsub">Khoản đặt cọc <code>100.000 VND</code> không có số sê-ri hay lịch sử riêng. Cộng <code>50.000 VND</code> + <code>50.000 VND</code> chỉ sinh ra một <code>Money(100000, 'VND')</code> mới tinh.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">EN</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trong ngữ cảnh <code>LabScheduling</code> → <code>LabBooking</code> (Entity)</div>
      <div class="lz-nsub">Được định danh suốt đời bằng <code>BookingId</code> (<code>BKG-20261210-0001</code>). Kể cả sau khi đóng tiền cọc, đổi phòng và dời khung giờ, <code>bookingBefore.sameIdentityAs(bookingAfter)</code> vẫn trả về <code>true</code>.</div>
    </div>
  </div>
</div>

<p><strong>Bài kiểm nhanh 4 bước</strong> mỗi khi bạn thiết kế một kiểu dữ liệu miền mới trong sprint:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bước 1</span>
    <span class="lz-t">Có theo dõi lịch sử không?</span>
    <span class="lz-d">Nếu nghiệp vụ hỏi "chuyện gì đã xảy ra với đúng đối tượng này theo thời gian?" (nhật ký, chuyển trạng thái), nghiêng về <strong>Entity</strong>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 2</span>
    <span class="lz-t">Tráo bản sao giống hệt được không?</span>
    <span class="lz-d">Nếu thay đối tượng A bằng một bản sao mới có cùng giá trị các trường mà nghiệp vụ không mảy may khác biệt, nó là <strong>Value Object</strong>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 3</span>
    <span class="lz-t">Nó đo đếm hay mô tả?</span>
    <span class="lz-d">Số tiền, khoảng thời gian, mã chuẩn, toạ độ, email, tỉ lệ phần trăm và ngay cả bản thân mã định danh (<code>BookingId</code>) gần như luôn là <strong>Value Object</strong>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 4</span>
    <span class="lz-t">Mặc định ưu tiên Value Object</span>
    <span class="lz-d">Vaughn Vernon (<em>Implementing DDD</em>, 2013) khuyên: hãy chọn Value Object bất cứ khi nào không thật sự cần định danh riêng — chúng gọn, an toàn và dễ viết test hơn hẳn.</span>
  </div>
</div>

<p><strong>Chọn cách sinh mã định danh cho Entity — và hệ quả trực tiếp lên <code>equals</code>/<code>hashCode</code>:</strong> Một câu hỏi phỏng vấn backend cực hay gặp là nên để <strong>ứng dụng</strong> tự sinh ID (<code>UUIDv7</code>, <code>ULID</code> hoặc mã nghiệp vụ như <code>BookingId</code>) hay để <strong>CSDL</strong> tự tăng (<code>BIGSERIAL</code> / <code>IDENTITY</code> auto-increment):</p>
<ul>
  <li><strong>ID do ứng dụng sinh (<code>UUIDv7</code> / <code>ULID</code> / mã miền):</strong> Entity có ngay một định danh bất biến, khác <code>null</code> <em>từ lúc khởi tạo</em>, trước khi gọi <code>save()</code> xuống PostgreSQL. Nhờ vậy, <code>equals()</code>/<code>hashCode()</code> theo ID hoạt động nhất quán cả trước lẫn sau khi lưu, và bỏ Entity chưa lưu vào <code>Set</code> hay <code>Map</code> hoàn toàn an toàn. Nên ưu tiên <code>UUIDv7</code> hoặc <code>ULID</code> (có thứ tự theo thời gian) thay cho <code>UUIDv4</code> ngẫu nhiên làm khoá chính PostgreSQL để tránh phân mảnh trang chỉ mục B-tree.</li>
  <li><strong>ID do CSDL sinh (auto-increment):</strong> Gọn 8 byte, dễ đọc khi tra cứu sự cố, <em>nhưng</em> trường <code>id</code> của Entity bị <code>null</code> (hoặc chưa có) cho tới khi lệnh <code>INSERT</code> chạy xong. Hệ quả: hai Entity mới tạo chưa lưu đều có <code>id === null</code> nên không thể so sánh theo ID, và bên Java/JPA nếu bạn đưa một Entity chưa lưu vào <code>HashSet</code> rồi mới gọi <code>save()</code>, giá trị <code>hashCode()</code> sẽ đổi ngay khi CSDL cấp ID khiến Entity "bốc hơi" khỏi <code>Set</code> (cái bẫy JPA kinh điển sẽ mổ xẻ tiếp ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Bài 7.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm DDD Entity với <code>@Entity</code> của ORM / <code>model</code> trong Prisma.</strong> Người mới nghe chữ "Entity" là lập tức biến mọi Value Object thành một bảng SQL riêng (<code>money_amounts</code>, <code>time_slots</code>) có <code>id</code> tự tăng và khoá ngoại! Thế là mỗi lần đọc phiếu đặt phòng lại phát sinh thêm nhiều lệnh <code>JOIN</code> (mỗi Value Object kéo thêm một bảng), còn lúc sửa khung giờ của phiếu B lại dễ sửa nhầm dòng dùng chung với phiếu A. <strong>Cách tránh:</strong> Chỉ tạo bảng SQL riêng cho Entity/Aggregate thật sự; các Value Object đơn trị hãy trải phẳng thành các cột có tiền tố ngay trong bảng của Entity sở hữu (bạn sẽ chạy thật trên <code>node:sqlite</code> ở Demo 2).</p></div>

<h3>2. Value Object bất biến, tự kiểm tra — diệt tận gốc bệnh Ám ảnh kiểu nguyên thuỷ</h3>
<p><strong>Primitive Obsession (Ám ảnh kiểu nguyên thuỷ)</strong> là thói quen dùng các kiểu trần của ngôn ngữ cho mọi khái niệm nghiệp vụ: <code>roomCode: string</code>, <code>studentId: string</code>, <code>depositAmount: number</code>, <code>startIso: string</code>, <code>endIso: string</code>. Ngày đầu code rất nhanh. Tới tuần thứ tư, bốn lỗi dai dẳng bắt đầu nở rộ:</p>
<ol>
  <li><strong>Truyền ngược thứ tự tham số âm thầm:</strong> TypeScript biên dịch xanh mướt cho <code>createBooking(studentId, roomCode)</code> dù hàm đòi <code>(roomCode, studentId)</code> vì cả hai đều là <code>string</code>.</li>
  <li><strong>Kiểm tra dữ liệu rơi vãi khắp nơi:</strong> Bạn kiểm tra định dạng mã phòng ở route Express A, quên kiểm ở cron job B, rồi quên tiếp ở consumer hàng đợi C. Dữ liệu bẩn lọt thẳng vào CSDL.</li>
  <li><strong>Cộng lẫn đơn vị và sai số dấu phẩy động:</strong> Cộng <code>150000</code> (VND) với <code>10</code> (USD) cho ra con số vô nghĩa <code>150010</code>; cộng số thực IEEE-754 gây trôi đuôi (<code>0.1 + 0.2 === 0.30000000000000004</code>).</li>
  <li><strong>Lỗi sửa lây do dùng chung tham chiếu (Aliasing mutation):</strong> Hai phiếu đặt phòng vô tình trỏ chung vào một object JavaScript thường <code>{ startIso, endIso }</code>; dời lịch phiếu B làm hỏng luôn khung giờ của phiếu A trong RAM!</li>
</ol>

<p><strong>Liên tưởng đời thường — Chai hoá chất niêm phong xuất xưởng vs. Ly nhựa mở nắp:</strong> Khi phòng lab nhập chai HCl 0,1M 500 mL niêm phong từ hãng, nồng độ và thể tích đã được kiểm chuẩn một lần lúc đóng chai rồi hàn kín nắp. Không ai dọc hành lang phải nếm lại xem trong đó có phải nước lọc hay bị ai đổ nhầm sang cốc cà phê không. Một <strong>Value Object bất biến, tự kiểm tra</strong> vận hành theo kỷ luật <strong>Always-Valid Domain Model (Mô hình miền luôn hợp lệ)</strong>: constructor và factory kiểm tra mọi bất biến ngay lúc tạo rồi đóng băng đối tượng, để một đối tượng miền sai luật không bao giờ tồn tại nổi trong RAM. (Một tư tưởng gần giống xuất phát từ lập trình hàm định kiểu tĩnh là <em>"parse, don’t validate"</em> của Alexis King năm 2019: thay vì kiểm tra chuỗi thô lặp đi lặp lại khắp nơi, hãy phân tích dữ liệu thô ở biên thành một kiểu chặt hơn mà bản thân sự tồn tại của nó đã chứng minh tính hợp lệ.)</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Trụ cột 1</span>
    <span class="lz-t">Tự kiểm tra</span>
    <span class="lz-d">Constructor <code>private</code> + hàm factory tĩnh (<code>LabRoomCode.of(raw)</code>) chuẩn hoá và chặn mọi đầu vào sai. VO sai không thể tồn tại trong RAM.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trụ cột 2</span>
    <span class="lz-t">Bất biến</span>
    <span class="lz-d">Trường <code>readonly</code> + <code>Object.freeze(this)</code> trong JS/TS (hoặc Java <code>record</code> + sao chép phòng vệ). Không có setter; phép toán luôn trả về VO mới.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trụ cột 3</span>
    <span class="lz-t">So sánh theo giá trị</span>
    <span class="lz-d">Hai VO bằng nhau khi giá trị bên trong khớp (<code>m1.equals(m2) === true</code>), kể cả khi so tham chiếu JS <code>m1 === m2</code> là <code>false</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trụ cột 4</span>
    <span class="lz-t">Gắn hành vi miền</span>
    <span class="lz-d">Luật tính toán nằm ngay <em>trên</em> VO (<code>money.allocate(3)</code>, <code>slot.overlaps(other)</code>), không vứt vãi sang <code>DateUtils</code> hay <code>MoneyHelper</code>.</span>
  </div>
</div>

<p><strong>Ba cách cài đặt Value Object phổ biến giữa Node.js/TypeScript và Java 21:</strong> Trước khi viết mã, làm rõ một dòng cho ba thuật ngữ người mới dễ vấp:</p>
<ul>
  <li><strong>Branded Type (Kiểu gắn nhãn trong TypeScript):</strong> Mẹo lúc biên dịch gắn một nhãn ảo vào kiểu nguyên thuỷ — ví dụ <code>type RoomCode = string &amp; { readonly __brand: 'RoomCode' }</code> — để trình biên dịch chặn tráo hai tham số <code>string</code> mà không tốn tạo object bọc lúc chạy.</li>
  <li><strong>Type-stripping (Gỡ bỏ chú thích kiểu):</strong> Bước Node.js hoặc trình biên dịch TypeScript xoá toàn bộ chú thích kiểu của TypeScript (như <code>readonly</code> và <code>__brand</code>) để chạy thành JavaScript thuần — nghĩa là mọi ràng buộc chỉ nằm ở kiểu sẽ biến mất lúc chạy.</li>
  <li><strong>Compact canonical constructor (Hàm tạo rút gọn của Java 21 <code>record</code>):</strong> Cách viết constructor trong Java <code>record</code> không cần lặp lại danh sách tham số (<code>LabRoomCode { ... }</code>), tự chạy để chuẩn hoá và kiểm tra dữ liệu trước khi gán vào các trường <code>final</code>.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Lựa chọn</th>
      <th>Kiểm tra lúc chạy</th>
      <th>Bất biến lúc chạy</th>
      <th>Bất biến nhiều trường &amp; hành vi</th>
      <th>Hợp nhất cho</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Lớp VO đầy đủ (TS/JS)</strong></td>
      <td>Có, trong <code>private constructor</code> + factory <code>of()</code>.</td>
      <td>Có, nhờ <code>Object.freeze(this)</code> + sao chép phòng vệ.</td>
      <td>Đầy đủ (<code>Money.allocate</code>, <code>TimeSlot.overlaps</code>).</td>
      <td>Khái niệm lõi có luật hoặc phép tính (<code>Money</code>, <code>TimeSlot</code>, <code>LabRoomCode</code>).</td>
    </tr>
    <tr>
      <td><strong>Branded Type (TS)</strong></td>
      <td>Chỉ có nếu ép tạo qua đúng một hàm parser (nhãn bị xoá khi type-stripping).</td>
      <td>Kiểu nguyên thuỷ (<code>string</code>/<code>number</code>) vốn đã bất biến.</td>
      <td>Không — không gắn được phương thức trực tiếp lên chuỗi trần.</td>
      <td>Mã chuỗi đơn mờ đục không có hành vi (ví dụ correlation ID).</td>
    </tr>
    <tr>
      <td><strong>Java 21 <code>record</code></strong></td>
      <td>Có, ngay trong compact canonical constructor.</td>
      <td>Bất biến nông (<code>private final</code>); cần <code>List.copyOf()</code> cho collection.</td>
      <td>Đầy đủ + tự sinh <code>equals</code>/<code>hashCode</code> theo giá trị cho <code>Set</code>/<code>Map</code>.</td>
      <td>Lựa chọn mặc định cho Value Object trong Spring Boot / Java 21.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng <code>readonly</code> trong TypeScript hay <code>record</code> trong Java là bất biến sâu lúc chạy.</strong> Trong TypeScript, <code>readonly</code> bị xoá sạch sau bước type-stripping (gỡ bỏ kiểu TS để chạy JS thuần) — code ngoài hoặc ép kiểu vẫn ghi đè trường được nếu bạn không gọi <code>Object.freeze(this)</code>. Nguy hiểm hơn, cả <code>Object.freeze(obj)</code> lẫn Java <code>record</code> đều chỉ <strong>bất biến nông (shallow immutability)</strong>: nếu VO chứa một mảng hay <code>List&lt;String&gt;</code>, bên gọi sửa mảng gốc là ruột VO "bất biến" của bạn đổi theo! <strong>Cách tránh:</strong> Luôn sao chép phòng vệ mảng/collection ngay trong constructor (<code>Object.freeze([...items])</code> bên JS/TS, <code>List.copyOf(items)</code> bên Java) và chỉ trả ra bản sao không sửa được.</p></div>

<h3>3. Ba Value Object xương sống của LabFlow AI: Tiền, Khoảng thời gian, Mã phòng lab — và Entity <code>LabBooking</code></h3>
<p>Hãy thiết kế trọn bộ ba Value Object trọng tâm của ngữ cảnh <code>LabScheduling</code> trong LabFlow AI — <strong>Tiền (<code>Money</code>)</strong>, <strong>Khoảng thời gian (<code>TimeSlot</code>)</strong> và <strong>Mã phòng lab (<code>LabRoomCode</code>)</strong> — rồi ghép chúng vào Entity <strong><code>LabBooking</code></strong>.</p>

<p><strong>1) <code>Money</code> (Tiền đặt cọc / phí thiết bị):</strong></p>
<ul>
  <li><strong>Chỉ dùng số nguyên theo đơn vị nhỏ nhất (integer minor units):</strong> Lưu <code>amountMinor</code> bằng số nguyên an toàn (1 đồng cho <code>VND</code>, 1 xu cho <code>USD</code>), kiểm bằng <code>Number.isSafeInteger()</code> (hoặc <code>BigInt</code> / <code>long</code> bên Java). Từ chối thẳng số thập phân như <code>12500.5</code> và số âm cho tiền cọc.</li>
  <li><strong>Tiền luôn đi kèm đơn vị tiền tệ:</strong> Con số không có tiền tệ là vô nghĩa. Gọi <code>Money.vnd(150_000).add(Money.usdCents(1000))</code> sẽ ném ngay lỗi <code>CURRENCY_MISMATCH</code>.</li>
  <li><strong>Chia tiền không thất thoát (mẫu Money của Martin Fowler):</strong> Chia <code>100.000 VND</code> cho 3 sinh viên bằng phép chia số thực ra <code>33.333,33 × 3 = 99.999,99</code> — bốc hơi mất 1 đồng! Hàm <code>Money.allocate(3)</code> chia phần dư từng 1 đơn vị nhỏ nhất cho các phần đầu: <code>[33.334 VND, 33.333 VND, 33.333 VND]</code>, cộng lại tròn đúng <code>100.000 VND</code>.</li>
</ul>

<p><strong>2) <code>TimeSlot</code> (Khoảng thời gian đặt phòng lab):</strong></p>
<ul>
  <li><strong>Khoảng nửa mở <code>[start, end)</code> (half-open interval):</strong> Bao gồm thời điểm <code>start</code> nhưng không bao gồm đúng điểm <code>end</code>. Vì sao? Vì ca sáng <code>08:00–10:00</code> và ca tiếp theo <code>10:00–12:00</code> nối đuôi nhau tại đúng mốc <code>10:00</code> — chúng <em>kề nhau (adjacent)</em> chứ KHÔNG chồng lấn! Với khoảng nửa mở, phép kiểm trùng giờ chỉ còn đúng một dòng không lệch biên: <code>this.startMs &lt; other.endMs &amp;&amp; other.startMs &lt; this.endMs</code>.</li>
  <li><strong>Tách bạch bất biến cấu trúc và chính sách đặt phòng:</strong> <code>TimeSlot</code> luôn ép bất biến cấu trúc vĩnh viễn (<code>end &gt; start</code> với mốc thời gian hữu hạn) ở cả <code>TimeSlot.of()</code> lẫn <code>TimeSlot.reconstitute()</code>. Riêng chính sách lịch hiện hành của LabFlow — thời lượng <code>30–240</code> phút và giờ mở cửa campus <code>07:00–21:00 UTC+7</code> trong cùng một ngày (tính cố định theo độ lệch <code>+7</code> giờ nên chạy giống hệt nhau trên máy Mac ở Việt Nam lẫn container Docker đặt <code>TZ=UTC</code>) — chỉ áp dụng khi tạo mới hoặc dời lịch (<code>of()</code> / <code>fromEpochMs()</code>), KHÔNG chặn lúc nạp dữ liệu cũ qua <code>reconstitute()</code>.</li>
  <li><strong>Phép toán không tác dụng phụ:</strong> <code>slot.shiftByMinutes(360)</code> trả về một <code>TimeSlot</code> mới đã kiểm lại luật và đóng băng, không đụng vào bản cũ.</li>
</ul>

<p><strong>3) <code>LabRoomCode</code> (Mã phòng lab):</strong></p>
<ul>
  <li><strong>Chuẩn hoá và bóc cấu trúc:</strong> Tự cắt khoảng trắng và viết hoa <code>" al-b204 "</code> → <code>"AL-B204"</code>, kiểm khớp <code>^[A-Z]{2}-[A-Z][0-9]{3}$</code> (2 chữ mã toà nhà + 1 chữ cánh + 3 chữ số phòng), và cung cấp sẵn thuộc tính suy dẫn <code>buildingCode</code> (<code>"AL"</code>) và <code>roomNumber</code> (<code>"B204"</code>). Truyền nhầm mã sinh viên <code>"SE180412"</code> hay chuỗi tiêm lệnh <code>"AL-B204'; DROP TABLE--"</code> bị chặn ngay lập tức.</li>
</ul>

<p><strong>4) Entity <code>LabBooking</code> ghép các Value Object trên &amp; cách lưu nhúng vào SQL:</strong> Bên trong <code>LabBooking</code>, <code>id: BookingId</code> cố định suốt đời; <code>roomCode</code>, <code>slot</code>, <code>paidDeposit</code> và <code>status</code> chỉ đổi qua các hàm bộc lộ ý định (<code>recordDepositPayment</code>, <code>reschedule</code>, <code>cancel</code>) — tuyệt đối không có setter thô. Hãy nhìn dòng chảy 4 tầng từ request tới bảng SQL mà không đẻ thêm bất kỳ bảng VO nào:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Đầu vào HTTP / Queue</span><span class="lz-v">JSON thô đi tới: <code>{ "roomCode": " al-b204 ", "depositVnd": 100000, "startIso": "...", "endIso": "..." }</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Cửa kiểm Value Object</span><span class="lz-v"><code>LabRoomCode.of()</code>, <code>Money.vnd()</code> và <code>TimeSlot.of()</code> chuẩn hoá, kiểm luật và đóng băng — chặn dữ liệu bẩn trước khi chạm vào Entity.</span></div>
  <div class="lz-layer"><span class="lz-k">Lõi Entity</span><span class="lz-v"><code>LabBooking</code> nắm các VO đã hợp lệ, giữ luật chuyển trạng thái (<code>PENDING_DEPOSIT</code> → <code>CONFIRMED</code>) và chỉ so định danh theo <code>BookingId</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Dòng SQL lưu nhúng</span><span class="lz-v">Một bảng <code>lab_bookings</code> duy nhất trải phẳng các VO thành cột (<code>room_code</code>, <code>slot_start_ms</code>, <code>slot_end_ms</code>, <code>paid_deposit_minor</code>, <code>deposit_currency</code>) — 0 bảng VO thừa, 0 lệnh JOIN thừa.</span></div>
</div>

<p><strong>Value Object ở biên JSON/API (serialization &amp; deserialization DTO ↔ VO):</strong> Đừng xuất thẳng lớp Value Object trong domain ra JSON ở HTTP controller — làm vậy sẽ lộ tên trường nội bộ (như <code>amountMinor</code> hay <code>startMs</code>) và buộc hợp đồng API vỡ theo mỗi lần refactor lõi miền. Thay vào đó, hãy giữ các <strong>DTO phẳng</strong> ở rìa HTTP: ở chiều vào (deserialization), kiểm tra hình dạng JSON bằng Zod hoặc Bean Validation thành Request DTO rồi gọi <code>LabRoomCode.of()</code>, <code>Money.vnd()</code>, <code>TimeSlot.of()</code> ở lớp ứng dụng; một bộ xử lý lỗi tập trung sẽ bắt <code>DomainValidationError</code> (hoặc <code>IllegalArgumentException</code>) và ánh xạ sang <strong>HTTP 400 Bad Request</strong> (sai cú pháp/định dạng) hoặc <strong>HTTP 422 Unprocessable Entity</strong> (JSON hợp lệ cú pháp nhưng vi phạm luật nghiệp vụ). Ở chiều ra (serialization), chuyển tường minh VO về các trường phẳng của Response DTO (<code>roomCode: booking.roomCode.value</code>, <code>paidDepositMinor: booking.paidDeposit.amountMinor</code>, <code>currency: booking.paidDeposit.currency</code>).</p>

<p>Lưu ý: sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2</a>, bạn sẽ gom Entity và Value Object vào trong ranh giới <strong>Aggregate</strong> để bảo vệ bất biến giữa nhiều đối tượng (ví dụ chống đặt trùng cùng một phòng khi có hai request đồng thời).</p>

<h3>4. "Nếu… thì sao?", bài học thật trên cuongthai.com và Góc kẻ xấu</h3>
<p>Kiểm thử mô hình tư duy của bạn qua ba tình huống "nếu… thì sao?" cực hay gặp khi làm đồ án SWP391 và đi OJT:</p>
<ul>
  <li><strong>Nếu một Entity cần giữ <em>danh sách nhiều</em> Value Object (ví dụ lịch sử nhiều đợt đóng tiền cọc nhỏ)?</strong> Value Object đơn trị thì trải thành cột trên bảng cha. Với <em>tập hợp</em> Value Object, bạn có hai lựa chọn sạch: lưu thành cột <code>JSONB</code> trong PostgreSQL (nếu không cần JOIN SQL vào từng phần tử con) hoặc lưu sang bảng con mà các dòng con không có định danh nghiệp vụ độc lập (chỉ được sửa thông qua Entity/Aggregate cha — xem kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2</a>).</li>
  <li><strong>Nếu dữ liệu cũ đã nằm trong CSDL rồi nghiệp vụ đổi luật — ví dụ LabFlow rút trần đặt phòng từ 4 tiếng xuống 3 tiếng?</strong> Coi chừng hàm <code>reconstitute()</code> — phương thức factory dùng để dựng lại Entity/Value Object từ dữ liệu đã lưu trong CSDL, bỏ qua các luật chính sách chỉ áp dụng khi tạo mới. Nếu bạn nạp một phiếu đặt 4 tiếng (hoặc 5 tiếng cũ) từ tháng trước qua đúng bộ kiểm chính sách khắt khe của đơn tạo mới, toàn bộ trang lịch sử sẽ nổ lỗi! Cách làm chuẩn: giữ <em>bất biến cấu trúc vĩnh viễn</em> (<code>start &lt; end</code>, tiền nguyên không âm) cho cả <code>of()</code> lẫn <code>reconstitute()</code>, còn <em>ngưỡng chính sách có thể đổi</em> (như thời lượng <code>30–240</code> phút và giờ mở cửa) chỉ kiểm ở thao tác tạo mới / dời lịch. Trong <code>src/value-objects.ts</code> và <code>src/lab-booking.ts</code>, <code>LabBooking.reconstitute()</code> gọi <code>TimeSlot.reconstitute()</code> — và Demo 2 bên dưới chạy thật trên SQLite để chứng minh: nạp mượt phiếu cũ 300 phút trong khi vẫn chặn đơn mới 300 phút!</li>
  <li><strong>Nếu hai lập trình viên bỏ Value Object vào <code>Set</code> hoặc <code>Map</code> của JavaScript?</strong> Khác với Java (nơi <code>record</code> tự sinh <code>hashCode</code>/<code>equals</code> theo giá trị), <code>Set</code> và <code>Map</code> chuẩn của JavaScript chỉ so sánh object theo <em>địa chỉ tham chiếu trong RAM</em>! Đưa hai bản <code>LabRoomCode.of('AL-B204')</code> vào một <code>Set</code> JS sẽ tạo ra <strong>hai phần tử trùng nhau</strong>. Ở Node.js/TypeScript, luôn lấy khoá bằng chuỗi chuẩn hoá (<code>roomCode.value</code>) hoặc bọc lớp tập hợp nhỏ có chuẩn hoá khoá.</li>
</ul>

<div class="note-ct"><strong>Bài học vận hành thật từ chính cuongthai.com:</strong>
<ul>
  <li><strong>Con trỏ đang di chuyển vs. giá trị bất biến (sự cố deploy ngày 23/09/2026):</strong> Ngày 23/09/2026, script deploy đã đẩy <code>HEAD</code> <em>tại thời điểm đẩy</em> thay vì đúng commit đã build và triển khai — làm lọt 26 commit chưa deploy lên GitHub. Cách sửa — chốt mã commit (SHA) ngay lúc bắt đầu script và chỉ đẩy đúng SHA đó — mang lại một bài học tương tự như nguyên lý chốt giá trị bất biến: khoá cố định một giá trị không đổi từ đầu thay vì truyền một con trỏ thay đổi xuyên qua các bước sau.</li>
  <li><strong>Lá chắn giá trị tránh nhầm môi trường (sự cố ngày 10/10/2026):</strong> Chạy dev/test trên máy cá nhân với khoá Cloudflare R2 và cấu hình email thật đã xả 98 tệp rác lên bucket production và bắn email thật tới địa chỉ giả. Bọc cấu hình đích lưu trữ/email sau lớp kiểm tra hộp cát (sandbox guard) đảm bảo mọi đích không hợp lệ ở môi trường ngoài production bị chặn ngay từ cửa vào.</li>
  <li><strong>Chốt chi phí hai mức ở Cổng AI:</strong> Cổng AI của cuongthai.com đặt trần token theo người/ngày (có trần mặc định an toàn ngay cả khi quên đặt biến môi trường) và trần tiền theo ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả). Khi tự cài đặt chốt chi phí tương tự trong backend của bạn, việc bọc ngưỡng tiền và số lượng token vào các Value Object tự kiểm tra giúp giữ các ngưỡng này tường minh và chặn giá trị âm hoặc sai luật.</li>
</ul></div>

<p><strong>Góc kẻ xấu — Sửa tham số (Parameter Tampering), tiền đặt cọc âm và vòng qua lớp kiểm HTTP:</strong> Nhiều backend mới viết chỉ kiểm dữ liệu ở middleware Express (<code>POST /api/bookings</code>) rồi truyền <code>number</code> và <code>string</code> trần đi khắp nơi. Kẻ xấu khai thác kẽ hở này thế nào?</p>
<ul>
  <li><strong>Tiền âm / Lỗi logic nghiệp vụ (Business Logic Flaw):</strong> Kẻ xấu tìm được một route phụ, webhook thử lại hoặc luồng nhập hàng loạt quên gắn validator Express, rồi gửi <code>depositAmount: -500000</code> hoặc <code>endIso &lt; startIso</code>. Nếu không có Value Object tự kiểm tra, khoản thanh toán âm có thể làm sai phép cộng số dư hoặc tạo phiếu đặt có thời lượng âm phá hỏng thuật toán kiểm trùng phòng.</li>
  <li><strong>Nhồi chuỗi độc vào mã chưa kiểm:</strong> Gửi <code>roomCode: "AL-B204'; DROP TABLE--"</code> hoặc ký tự điều khiển vào trường chuỗi thô dễ gây tiêm log (log injection), tiêm công thức CSV khi thủ kho xuất báo cáo Excel, hoặc vỡ truy vấn báo cáo cũ.</li>
  <li><strong>Phòng thủ nhiều lớp:</strong> Vẫn giữ kiểm tra schema HTTP (Zod / Bean Validation) ở lớp ngoài để trả lỗi 400 thân thiện — <em>đồng thời</em> khoá chặt bất biến bên trong constructor của từng Value Object để ngay cả hàng đợi nội bộ, cron job hay script quản trị cũng không bao giờ tạo nổi một <code>Money</code>, <code>TimeSlot</code> hay <code>LabRoomCode</code> sai luật.</li>
</ul>

<h3>5. Chạy thử từng bước trên máy bạn (Node.js 22+ &amp; TypeScript)</h3>
<p>Toàn bộ mã dưới đây nằm trong <code>chay/swarch-7-1-entity-vo/</code> và chạy thẳng không cần cài thêm bất kỳ gói npm nào. <em>Lưu ý tương thích Node.js:</em> Node chạy thẳng tệp <code>.ts</code> mặc định từ <strong>Node 23.6</strong> và <strong>Node 22.18+</strong>; nếu máy bạn đang ở bản Node 22 cũ hơn, hãy thêm cờ <code>node --experimental-strip-types &lt;file.ts&gt;</code>. Mô-đun tích hợp <code>node:sqlite</code> chạy không cần cờ từ Node 22.13 / 23.4. Mọi output bên dưới được đo và chép nguyên văn từ máy soạn (<strong>macOS arm64, Node v26.8.1</strong>) — thời gian chạy trên máy bạn sẽ khác.</p>

<p><strong>Bước 1 — Xem cấu trúc Value Object tự kiểm tra (<code>chay/swarch-7-1-entity-vo/src/value-objects.ts</code>):</strong> Để ý constructor <code>private</code>, hàm factory tĩnh, <code>Object.freeze(this)</code>, đơn vị nguyên <code>amountMinor</code>, hàm chia tiền không thất thoát <code>allocate()</code> và phép kiểm trùng khoảng nửa mở <code>overlaps()</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-7-1-entity-vo/src/value-objects.ts</span>
export class Money {
  readonly amountMinor: number;
  readonly currency: CurrencyCode;

  private constructor(amountMinor: number, currency: CurrencyCode) {
    this.amountMinor = amountMinor;
    this.currency = currency;
    Object.freeze(this);
  }

  static ofMinor(amountMinor: number, currency: CurrencyCode): Money {
    if (!Number.isSafeInteger(amountMinor)) {
      throw new DomainValidationError('NON_INTEGER_MONEY', 'amountMinor', 'Money must use integer minor units');
    }
    if (amountMinor &lt; 0) {
      throw new DomainValidationError('NEGATIVE_MONEY', 'amountMinor', 'Money amount cannot be negative');
    }
    return new Money(amountMinor, currency);
  }

  add(other: Money): Money {
    this.assertSameCurrency(other, 'add');
    return Money.ofMinor(this.amountMinor + other.amountMinor, this.currency);
  }

  allocate(parts: number): readonly Money[] {
    if (!Number.isInteger(parts) || parts &lt;= 0) {
      throw new DomainValidationError('INVALID_PARTS', 'parts', 'Allocation parts must be a positive integer');
    }
    const base = Math.floor(this.amountMinor / parts);
    const remainder = this.amountMinor % parts;
    const result: Money[] = [];
    for (let i = 0; i &lt; parts; i++) {
      result.push(Money.ofMinor(base + (i &lt; remainder ? 1 : 0), this.currency));
    }
    return Object.freeze(result);
  }
}

<span class="tok-comment">// TimeSlot: bất biến cấu trúc (start &lt; end) ở reconstitute(); chính sách 30-240p chỉ kiểm lúc tạo/dời lịch</span>
static reconstitute(startMs: number, endMs: number): TimeSlot {
  TimeSlot.assertStructuralInvariants(startMs, endMs);
  return new TimeSlot(startMs, endMs);
}

<span class="tok-comment">// Khoảng nửa mở [start, end): [08:00, 10:00) và [10:00, 12:00) kề nhau chứ KHÔNG chồng lấn</span>
overlaps(other: TimeSlot): boolean {
  return this.startMs &lt; other.endMs &amp;&amp; other.startMs &lt; this.endMs;
}</code></pre>

<p><strong>Bước 2 — Nhìn tận mắt kiểu nguyên thuỷ lọt lỗi âm thầm, rồi xem Value Object + định danh Entity chặn sạch (Demo 1):</strong></p>

<pre><code class="language-bash">node chay/swarch-7-1-entity-vo/01-primitive-obsession-vs-vo.ts</code></pre>

<div class="out">=== PART A: PRIMITIVE OBSESSION &amp; MUTABLE OBJECT BUGS ===
[RAW-BUG-1/3/5] Accepted silently -&gt; roomCode=SE180412 studentId=AL-B204 deposit=-500000 VND slot=2026-12-10T10:00:00+07:00..2026-12-10T08:00:00+07:00
[RAW-BUG-2] Float 0.1 + 0.2 = 0.30000000000000004 | Mixed VND+USD = 150010 (nonsense)
[RAW-BUG-4] Aliasing corruption -&gt; rawA.slot.startIso is now 2026-12-10T14:00:00+07:00 (should stay 08:00!)

=== PART B: IMMUTABLE SELF-VALIDATING VALUE OBJECTS &amp; ENTITY IDENTITY ===
[BLOCKED] Swapped studentId as LabRoomCode -&gt; INVALID_ROOM_CODE: [INVALID_ROOM_CODE] roomCode: Expected format &lt;2-letter building&gt;-&lt;wing+3 digits&gt; (e.g. AL-B204), received "SE180412"
[BLOCKED] Injected payload in LabRoomCode -&gt; INVALID_ROOM_CODE: [INVALID_ROOM_CODE] roomCode: Expected format &lt;2-letter building&gt;-&lt;wing+3 digits&gt; (e.g. AL-B204), received "AL-B204'; DROP TABLE--"
[BLOCKED] Negative deposit (attacker) -&gt; NEGATIVE_MONEY: [NEGATIVE_MONEY] amountMinor: Money amount cannot be negative, received -500000 VND
[BLOCKED] Float amount in Money -&gt; NON_INTEGER_MONEY: [NON_INTEGER_MONEY] amountMinor: Money must use integer minor units (no floats), received 12500.5
[BLOCKED] Mixed currency VND + USD -&gt; CURRENCY_MISMATCH: [CURRENCY_MISMATCH] currency: Cannot add VND and USD
[BLOCKED] Zero parts in Money.allocate(0) -&gt; INVALID_PARTS: [INVALID_PARTS] parts: Allocation parts must be a positive integer, received 0
[BLOCKED] Inverted TimeSlot (end &lt; start) -&gt; END_BEFORE_START: [END_BEFORE_START] timeSlot: End time must be strictly after start time (2026-12-10T03:00:00.000Z &gt;= 2026-12-10T01:00:00.000Z)
[BLOCKED] After-hours TimeSlot (20:00-22:00) -&gt; OUTSIDE_CAMPUS_HOURS: [OUTSIDE_CAMPUS_HOURS] timeSlot: Slot must stay within 07:00-21:00 (UTC+7) on a single day
[VO-EQUALITY] m1 === m2: false | m1.equals(m2): true
[VO-ALLOCATE] 100,000 VND / 3 -&gt; [33,334 VND, 33,333 VND, 33,333 VND] | sum=100,000 VND
[VO-TIMESLOT] adjacent [08-10) vs [10-12): overlaps=false adjacent=true
[VO-TIMESLOT] crossing [08-10) vs [09:30-11): overlaps=true
[VO-IMMUTABLE] after shiftByMinutes(360): original=[2026-12-10 08:00+07 -&gt; 2026-12-10 10:00+07) | shifted=[2026-12-10 14:00+07 -&gt; 2026-12-10 16:00+07) | frozen=true
[BLOCKED] Attempt direct mutation on frozen TimeSlot -&gt; TypeError: Cannot assign to read only property 'startMs' of object '#&lt;TimeSlot&gt;'
[ENTITY-IDENTITY] id=BKG-20261210-0001 | sameIdentityAs(before)=true | roomChanged=true | slotChanged=true | status=CONFIRMED
[ENTITY-AUDIT] events=4 | last=RESCHEDULED room=BE-L301 slot=[2026-12-10 14:00+07 -&gt; 2026-12-10 16:00+07) reason="Oscilloscope bench maintenance in B204"</div>

<p>Đọc kỹ hai dòng cuối: sau hai lần nộp tiền cọc và đổi trọn phòng + khung giờ, <code>booking.sameIdentityAs(bookingBefore)</code> vẫn trả về <code>true</code> (định danh Entity), còn <code>m1 === m2</code> là <code>false</code> nhưng <code>m1.equals(m2)</code> là <code>true</code> (bình đẳng cấu trúc của Value Object).</p>

<p><strong>Bước 3 — Lưu nhúng Value Object trong SQLite (0 bảng VO thừa), dựng lại an toàn phiếu cũ 300 phút qua <code>reconstitute()</code>, và thấy cùng khái niệm phòng lab đổi vai từ VO sang Entity khi đổi ngữ cảnh (Demo 2):</strong></p>

<pre><code class="language-bash">node chay/swarch-7-1-entity-vo/02-vo-sqlite-persistence.ts</code></pre>

<div class="out">=== DEMO 2: EMBEDDED VALUE OBJECTS IN SQLITE &amp; SAME CONCEPT ACROSS CONTEXTS ===
[SQLITE-SCHEMA] tables=lab_bookings (VOs embedded as columns, 0 extra VO tables)
[SQLITE-ROUNDTRIP] id=BKG-20261210-0042 room=AL-B206 (building=AL) slot=[2026-12-10 13:00+07 -&gt; 2026-12-10 15:00+07) deposit=120,000 VND status=CONFIRMED
[SQLITE-EQUALITY] sameIdentity=true | roomEquals=true | slotEquals=true | depositEquals=true
[POLICY-VS-RECONSTITUTE] New 300m slot blocked -&gt; [INVALID_SLOT_DURATION] timeSlot: Lab slot duration must be 30-240 min, received 300 min
[POLICY-VS-RECONSTITUTE] Historical DB row loaded via reconstitute() -&gt; id=BKG-20261015-0009 duration=300m slot=[2026-10-15 08:00+07 -&gt; 2026-10-15 13:00+07)
[CONTEXT-SHIFT] Scheduling BC sees LabRoomCode as Value Object; Facility BC tracks FacilityRoom(entityId=FAC-ROOM-007, code=AL-B299, seats=12, maintenance=true)</div>

<p><strong>Bước 4 — Chạy bộ kiểm vệ sinh Entity/VO và trọn bộ bài kiểm <code>node:test</code> (Demo 3 &amp; 4):</strong> Nối tiếp tư duy <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>, ta tự động hoá luật kiểm ngay trong CI để không ai vô tình gắn setter lên Value Object hoặc dùng <code>parseFloat</code> cho tiền:</p>

<pre><code class="language-bash">node chay/swarch-7-1-entity-vo/03-vo-fitness-auditor.ts
node --test chay/swarch-7-1-entity-vo/04-entity-vo.test.ts</code></pre>

<div class="out">=== AUDIT: fixtures/bad-domain (files=1) ===
  [VO_MISSING_FREEZE] bad-models.ts:2 -&gt; Value Object "BadMoneyVo" must call Object.freeze(this) in constructor
  [VO_PUBLIC_MUTABLE_FIELD] bad-models.ts:3 -&gt; Value Object "BadMoneyVo" exposes mutable field: public amount: number;
  [VO_PUBLIC_SETTER] bad-models.ts:12 -&gt; Value Object "BadMoneyVo" must be immutable (found setter: setAmount(next: number): void {)
  [ENTITY_RAW_SETTER] bad-models.ts:26 -&gt; Entity "BadBookingEntity" exposes raw setter "setStatus(nextStatus: string): void {" instead of intention-revealing method
  [MONEY_FLOAT_ARITHMETIC] bad-models.ts:7 -&gt; Avoid parseFloat() in domain models (use integer minor units): this.amount = parseFloat(raw); // VIOLATION: floating-point parsing for money
Verdict: FAIL | violations=5

=== AUDIT: src (clean domain) (files=2) ===
Verdict: PASS | violations=0</div>

<div class="out">✔ 1. LabRoomCode normalizes valid format and blocks swapped studentId or injection (0.735583ms)
✔ 2. Money enforces integer minor units, currency safety, and lossless allocate() (0.54375ms)
✔ 3. TimeSlot uses half-open [start, end) intervals and returns new frozen instances (1.094125ms)
✔ 4. LabBooking Entity keeps identity across deposit payments and rescheduling (11.2235ms)
✔ 5. Fitness auditor fails on fixtures/bad-domain (5 violations) and passes on src/ (0 violations) (1.194541ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 106.184791</div>

<div class="callout warn"><p><strong>Giới hạn của bản thử nghiệm dùng regex:</strong> <code>03-vo-fitness-auditor.ts</code> là script học tập không cần cài gói ngoài, quét mã nguồn bằng biểu thức chính quy (regex) trên văn bản thô chứ không phân tích cây cú pháp trừu tượng (AST). Vì bám theo quy ước đặt tên lớp và cách xuống dòng, nó có thể bị qua mặt nếu ai đó đổi tên lớp (ví dụ <code>FeeAmount</code>) hoặc định dạng mã khác đi. Trong CI sản xuất thật, hãy kiểm ở cấp AST hoặc bytecode: dùng <strong>ArchUnit</strong> cho Java/Spring Boot (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>), và viết luật <strong>ESLint</strong> tuỳ chỉnh hoặc dùng <strong><code>ts-morph</code></strong> (phân tích AST TypeScript) cho Node.js/TypeScript.</p></div>

<h3>6. Bên Spring Boot &amp; Java 21: Java <code>record</code>, sao chép phòng vệ và JPA <code>@Embeddable</code></h3>
<p>Nếu ở TypeScript bạn phải tự viết <code>equals()</code> và gọi <code>Object.freeze(this)</code>, thì <strong>Java 21 <code>record</code></strong> gần như sinh ra dành riêng cho DDD Value Object! Chỉ với một khai báo gọn gàng, Java <code>record</code> trao sẵn cho bạn:</p>
<ul>
  <li><strong>Lớp <code>final</code> và mọi trường <code>private final</code></strong> (bất biến ngay ở cấp bytecode JVM).</li>
  <li><strong>Tự sinh <code>equals()</code>, <code>hashCode()</code> và <code>toString()</code> theo cấu trúc giá trị</strong> trên toàn bộ thành phần — hai đối tượng <code>new LabRoomCode("AL-B204")</code> hoạt động trơn tru trong <code>HashSet</code> và <code>HashMap</code>!</li>
  <li><strong>Compact canonical constructor (hàm tạo rút gọn):</strong> Cách viết constructor của <code>record</code> không cần lặp lại danh sách tham số (<code>LabRoomCode { value = value.trim().toUpperCase(); ... }</code>), tự chạy để chuẩn hoá và kiểm tra dữ liệu <em>trước khi</em> gán vào các trường <code>final</code>.</li>
</ul>

<p><strong>Chạy Demo 5 thật trên OpenJDK 21 (<code>chay/swarch-7-1-entity-vo/05-JavaRecordValueObjectDemo.java</code>):</strong> Xem đủ ba Value Object LabFlow bằng <code>record</code>, lệnh sao chép phòng vệ <code>List.copyOf()</code> bảo vệ <code>SafetyChecklist</code> khỏi việc bên gọi sửa <code>ArrayList</code>, VÀ Entity <code>LabBooking</code> chỉ tính <code>equals</code>/<code>hashCode</code> theo <code>bookingId</code> bất biến để vẫn tìm thấy trong <code>HashSet</code> sau khi đổi phòng và dời giờ!</p>

<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/swarch-7-1-entity-vo/05-JavaRecordValueObjectDemo.java</span>
record LabRoomCode(String value) {
    LabRoomCode {
        Objects.requireNonNull(value, "roomCode must not be null");
        value = value.trim().toUpperCase();
        if (!value.matches("^[A-Z]{2}-[A-Z][0-9]{3}$")) {
            throw new IllegalArgumentException("INVALID_ROOM_CODE: " + value);
        }
    }
    String buildingCode() { return value.substring(0, 2); }
}

record SafetyChecklist(List&lt;String&gt; requiredGear) {
    SafetyChecklist {
        Objects.requireNonNull(requiredGear, "requiredGear required");
        if (requiredGear.isEmpty()) throw new IllegalArgumentException("EMPTY_CHECKLIST");
        requiredGear = List.copyOf(requiredGear); <span class="tok-comment">// sao chép phòng vệ chống bất biến nông của record</span>
    }
}

<span class="tok-comment">// equals/hashCode của Entity CHỈ so theo bookingId bất biến (không bao giờ gồm roomCode/slot thay đổi được!)</span>
@Override
public boolean equals(Object o) {
    return (o instanceof LabBooking other) &amp;&amp; this.bookingId.equals(other.bookingId);
}
@Override
public int hashCode() { return Objects.hash(bookingId); }</code></pre>

<div class="out">[JAVA21-VO-EQ] r1.equals(r2)=true | hashMatch=true | building=AL
[JAVA21-MONEY] allocate(3)=[Money[amountMinor=33334, currency=VND], Money[amountMinor=33333, currency=VND], Money[amountMinor=33333, currency=VND]]
[JAVA21-GUARD] Blocked -&gt; CURRENCY_MISMATCH: VND vs USD
[JAVA21-SLOT] adjacent overlaps=false | shiftedEqualsNext=true
[JAVA21-DEFENSIVE] callerList.size=3 | checklist.size=2
[JAVA21-ENTITY-SET] containsAfterReschedule=true | state=LabBooking{id=BKG-20261210-0001, room=BE-L301, deposit=100000 VND}</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dán Lombok <code>@Data</code> (hoặc sinh <code>equals/hashCode</code> theo mọi trường) lên một Entity thay đổi được.</strong> Nếu <code>LabBooking.hashCode()</code> dính các trường thay đổi như <code>roomCode</code> hay <code>slot</code>, lúc bạn bỏ phiếu đặt vào <code>HashSet</code> rồi gọi <code>reschedule()</code>, mã băm đổi ngăn — <code>activeBookings.contains(booking)</code> âm thầm trả về <code>false</code> và sinh bản ghi ma trùng lặp! (Xem lại <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">Java Core 2.3</a>.) <strong>Cách tránh:</strong> Đừng bao giờ gắn <code>@Data</code> lên JPA/domain Entity. Chỉ tính <code>equals</code>/<code>hashCode</code> của Entity từ mã định danh bất biến (<code>bookingId</code>), và dùng <code>record</code> cho Value Object.</p></div>

<p><strong>Ánh xạ Value Object trong Spring Data JPA / Hibernate ≥ 6.2</strong> (<em>đoạn này không chạy trong bài — cần dự án Spring Boot ≥ 3.1 + Hibernate ≥ 6.2 Maven/Gradle; hành vi lưu nhúng thành cột tương đương đã chạy thật ở Demo 2 trên <code>node:sqlite</code></em>): Lưu ý một mốc phiên bản rất hay bị nhầm — JPA chuẩn <em>không</em> cho phép dùng Java <code>record</code> làm <code>@Embeddable</code> (vì chuẩn JPA đòi lớp không <code>final</code> và có constructor rỗng). Hỗ trợ trực tiếp Java <code>record</code> với <code>@Embeddable</code> + <code>@Embedded</code> + <code>@AttributeOverrides</code> chỉ có từ <strong>Hibernate ≥ 6.2 / Spring Boot ≥ 3.1</strong>; với các bản Hibernate/JPA cũ hơn, hãy dùng <code>class</code> thường gắn <code>@Embeddable</code> kèm constructor rỗng <code>protected</code> (hoặc giữ lõi domain hexagonal sạch hoàn toàn không chú thích JPA rồi ánh xạ ở persistence adapter như <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-3-spring-hexagonal">Bài 5.3</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Bài 7.5</a>). Ở biên REST, giữ Request/Response DTO phẳng tại <code>@RestController</code>, dựng <code>record</code> VO ở lớp ứng dụng và ánh xạ lỗi domain sang HTTP 400/422 qua <code>@RestControllerAdvice</code>:</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ ánh xạ Spring Boot &gt;= 3.1 / Hibernate &gt;= 6.2 (không chạy trong sandbox)</span>
<span class="tok-comment">// Với bản JPA/Hibernate cũ hơn, dùng class @Embeddable thường có constructor rỗng protected</span>
import jakarta.persistence.*;

@Embeddable
public record MoneyEmbeddable(long amountMinor, String currency) {}

@Entity
@Table(name = "lab_bookings")
public class LabBookingJpaEntity {
    @Id
    private String bookingId;

    @Embedded
    @AttributeOverrides({
        @AttributeOverride(name = "amountMinor", column = @Column(name = "paid_deposit_minor", nullable = false)),
        @AttributeOverride(name = "currency",    column = @Column(name = "deposit_currency",   nullable = false))
    })
    private MoneyEmbeddable paidDeposit;
    <span class="tok-comment">// Ánh xạ sạch giữa LabBookingJpaEntity và domain LabBooking thuần trong persistence adapter</span>
}</code></pre>

<h3>7. Đánh đổi kiến trúc &amp; ADR-0042 cho LabFlow AI</h3>
<p>Value Object làm lõi nghiệp vụ chắc chắn hơn hẳn, nhưng bọc từng chuỗi nhỏ vào một lớp ở mọi nơi lại là bẫy làm phức tạp thừa (over-engineering). Hãy cân rõ đánh đổi:</p>

<table>
  <thead>
    <tr>
      <th>Được gì</th>
      <th>Trả giá gì</th>
      <th>Khi nào KHÔNG nên dùng Value Object nặng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bất biến luôn đúng:</strong> Truyền nhầm ID, tiền âm, cộng lẫn tiền tệ và khung giờ ngược bị chặn ở mọi cửa vào (HTTP, hàng đợi, cron job).</td>
      <td><strong>Tốn code ánh xạ ở rìa:</strong> Persistence adapter (Prisma / JPA) phải trải phẳng VO thành cột lúc lưu và gọi factory dựng lại lúc đọc.</td>
      <td><strong>Module CRUD mỏng Hạng B (Tier-B)</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Bài 5.5</a> — <em>ADR-0034 Phân hạng module / Module Tiers</em>): Hạng B là các module CRUD mỏng, rủi ro thấp, gần như không có luật nghiệp vụ phức tạp (như <code>lab-announcements</code> hay <code>lab-faq</code>), đối lập với module lõi Hạng A (<code>LabScheduling</code>). Với Hạng B, chỉ cần Zod/Bean Validation ở rìa là đủ.</td>
    </tr>
    <tr>
      <td><strong>Triệt tiêu lỗi sửa lây:</strong> VO bất biến đóng băng có thể chia sẻ thoải mái giữa nhiều hàm và bài test mà không sợ bị sửa ngầm.</td>
      <td><strong>Cấp phát đối tượng ngắn hạn:</strong> Mỗi phép tính tạo một object nhỏ mới (không đáng kể với app nghiệp vụ, chỉ đáng lo trong vòng lặp tính toán siêu dày).</td>
      <td><strong>Lõi tính số tần suất cực cao:</strong> Vòng lặp xử lý tín hiệu cảm biến IoT hàng trăm nghìn mẫu/giây nên giữ mảng kiểu nguyên thuỷ (<code>Float64Array</code>) rồi mới đổi sang VO ở biên miền.</td>
    </tr>
    <tr>
      <td><strong>Chữ ký hàm tự giải thích:</strong> <code>reschedule(LabRoomCode, TimeSlot)</code> đọc như đặc tả nghiệp vụ và chặn tráo tham số ngay lúc gõ code.</td>
      <td><strong>Cần lớp đổi JSON:</strong> API cần chuyển tường minh qua DTO (<code>vo.value</code>, <code>vo.amountMinor</code>) thay vì quăng thẳng đối tượng lớp ra JSON.</td>
      <td><strong>Bản dựng thử hackathon 48 giờ:</strong> Khi cần kiểm chứng ý tưởng trong một cuối tuần, kiểu đơn giản + kiểm tra đầu vào nhanh hơn.</td>
    </tr>
  </tbody>
</table>

<p><strong>ADR-0042 (bản MADR — <em>Markdown Architectural Decision Records</em>, mẫu ghi chép quyết định kiến trúc bằng Markdown đã học ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a> — lưu đầy đủ tại <code>chay/swarch-7-1-entity-vo/ADR-0042-labflow-value-objects-and-entity-identity.md</code>):</strong> Nối tiếp <code>ADR-0041</code> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-6-lab">Bài 6.6</a> và dựa trên <code>ADR-0034</code> (Module Tiers: phân hạng module Hạng A lõi miền vs. Hạng B CRUD mỏng, <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Bài 5.5</a>), quyết định này chốt chuẩn Entity và Value Object cho LabFlow AI:</p>

<pre><code class="language-text"># ADR-0042: Value Objects, Entity Identity, and Embedded Storage in LabFlow AI
- Status: Accepted (2026-12-06)
- Deciders: LabFlow AI Architecture &amp; Backend Squad
- Related: ADR-0034 (Module Tiers), ADR-0036 (Ubiquitous Language), ADR-0038 (Bounded Contexts)

Context:
  Raw strings/numbers for roomCode, studentId, deposit, and start/end timestamps caused
  swapped arguments, float drift, mixed VND+USD math, off-by-one overlap bugs, and aliasing.

Decision:
  1. Model LabBooking &amp; LoanableAsset as Entities (equality strictly by immutable ID).
  2. Model LabRoomCode, Money (integer minor units + currency), TimeSlot (half-open [start, end),
     policy checks on creation/reschedule, structural invariant on reconstitute()),
     and BookingId as immutable, frozen, self-validating Value Objects.
  3. Persist single-valued VOs as flat embedded columns on the owning Entity table (0 extra VO tables).
  4. Use Java 21 records with compact constructors &amp; List.copyOf() in Spring Boot modules
     (Hibernate &gt;= 6.2 / Spring Boot &gt;= 3.1 for @Embeddable records); enforce domain rules in
     production CI with AST/bytecode checks (ArchUnit for Java; ESLint/ts-morph for TypeScript).
  5. Exempt thin Tier-B CRUD modules (lab-announcements, lab-faq) from heavy VO wrappers.

Consequences:
  + Eliminates primitive-obsession and aliasing bugs across HTTP, queues, and background jobs.
  - Adds small adapter mapping code between Prisma/JPA rows and domain Value Objects.</code></pre>

<h3>8. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cải tạo dần dự án có sẵn (thực tế OJT FPT Software / dự án outsourcing):</strong> Không ai đập đi viết lại 200 tệp thành Value Object trong một sprint. Các đội chọn <strong>2–3 khái niệm hay sinh bug đắt nhất trước</strong> — gần như luôn là <code>Money</code>, <code>DateRange</code>/<code>TimeSlot</code> và các mã nghiệp vụ nhạy cảm (mã hoá đơn, mã phòng, mã số thuế) — đưa VO bất biến vào tính năng mới rồi bọc dần mã cũ ở biên.</li>
  <li><strong>Dùng Prisma + TypeScript trong backend Node.js thực tế:</strong> Prisma sinh ra kiểu TypeScript phẳng bám sát cột SQL (<code>paidDepositMinor: number</code>, <code>depositCurrency: string</code>). Hãy giữ kiểu Prisma nằm gọn trong repository adapter (<code>*.prisma-repository.ts</code>), ánh xạ dòng SQL sang <code>LabBooking.reconstitute(...)</code> khi đọc và đổi <code>booking.toSnapshot()</code> ngược về Prisma <code>upsert</code> khi ghi — đừng để kiểu Prisma tràn vào lõi nghiệp vụ.</li>
  <li><strong>Mùi code reviewer sẽ bắt ngay khi duyệt PR:</strong> (1) Hàm nhận từ 3 tham số <code>string</code> liên tiếp trở lên (<code>fn(a: string, b: string, c: string)</code>) — ứng viên số 1 cho Value Object; (2) Bất kỳ <code>double</code>/<code>float</code>/<code>parseFloat</code> nào đứng cạnh giá tiền, phí hay số dư; (3) Lombok <code>@Data</code> gắn lên JPA <code>@Entity</code>; (4) Phép kiểm trùng giờ dùng dấu bằng <code>startA &lt;= endB &amp;&amp; startB &lt;= endA</code> làm hỏng hai ca đặt kề nhau.</li>
</ul>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] Entity và Value Object trong DDD khác nhau chỗ nào? Cho một ví dụ cụ thể.</strong><br>
  <em>Trả lời mẫu:</em> Entity được xác định bởi <strong>định danh bền vững</strong> và vòng đời biến đổi theo thời gian (ví dụ <code>LabBooking</code> mang mã <code>BKG-20261210-0001</code> vẫn là đúng phiếu đó dù đổi phòng hay dời giờ). Value Object chỉ được xác định bởi <strong>giá trị các thuộc tính</strong>, không có ID riêng, bất biến và tự kiểm tra lúc tạo (ví dụ <code>Money(100000, 'VND')</code> hay <code>TimeSlot</code>).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Cùng một thứ ngoài đời có thể vừa là Value Object ở dịch vụ này, vừa là Entity ở dịch vụ khác không?" → Có! Một phòng lab chỉ là Value Object <code>LabRoomCode</code> bên Đặt lịch, nhưng là Entity <code>FacilityRoom</code> có lịch sử bảo trì và đổi sức chứa bên Quản lý cơ sở vật chất.<br>
  <em>Lỗi hay gặp:</em> Trả lời "Entity là bảng CSDL còn Value Object là DTO" — DTO chỉ là vỏ truyền dữ liệu rỗng ở rìa API, còn Value Object chứa bất biến và hành vi nghiệp vụ (<code>overlaps</code>, <code>allocate</code>).</li>

  <li><strong>[Fresher / 1–2 năm] Vì sao không nên lưu tiền bằng số thực <code>number</code> trong JS (hay <code>double</code> trong Java), và chia 100.000 VND cho 3 người thế nào để không mất 1 đồng?</strong><br>
  <em>Trả lời mẫu:</em> Số thực nhị phân IEEE-754 không biểu diễn chính xác phân số thập phân (<code>0.1 + 0.2 = 0.30000000000000004</code>), gây lệch sổ kế toán. Hãy lưu số nguyên theo đơn vị nhỏ nhất đi kèm mã tiền tệ trong Value Object <code>Money</code> bất biến (hoặc <code>BigDecimal</code> bên Java kèm quy tắc làm tròn rõ ràng), cấm cộng hai tiền tệ khác nhau, và chia bằng phân bổ phần dư (<code>floor(100000 / 3)</code> rồi rải phần dư từng 1 đơn vị cho các phần đầu → <code>33.334 + 33.333 + 33.333 = 100.000 VND</code>).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Sao không kiểm tra tiền ở Express controller bằng Zod cho gọn?" → Vì cron job nội bộ, hàng đợi và dịch vụ khác không đi qua Express controller; Value Object tự kiểm tra bảo vệ bất biến ở mọi chỗ trong bộ nhớ.<br>
  <em>Lỗi hay gặp:</em> Dùng <code>Math.round(amount / 3)</code> cho từng phần khiến 100.000 tụt còn 99.999 (hoặc với 100.001 thì 33.334 × 3 vọt lên 100.002), làm lệch đối soát.</li>

  <li><strong>[Mid / 2–3 năm] Vì sao Java <code>record</code> rất hợp làm Value Object — và có cái bẫy bất biến ngầm nào vẫn có thể cắn bạn?</strong><br>
  <em>Trả lời mẫu:</em> Java <code>record</code> cho sẵn trường <code>final</code>, compact canonical constructor để tự kiểm tra lúc khởi tạo, và tự sinh <code>equals</code>/<code>hashCode</code> theo cấu trúc giá trị. Bẫy ngầm nằm ở <strong>bất biến nông (shallow immutability)</strong>: nếu <code>record</code> chứa một <code>List</code> hoặc <code>Date</code> thay đổi được, bên gọi sửa danh sách gốc là dữ liệu trong <code>record</code> đổi theo, trừ khi bạn sao chép phòng vệ bằng <code>List.copyOf()</code> trong compact constructor.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vậy có dùng luôn Java <code>record</code> cho JPA Entity không?" → Không — JPA/Hibernate cần lớp thay đổi được có constructor rỗng để tạo proxy, và Entity cần <code>equals</code>/<code>hashCode</code> chỉ theo <code>id</code> chứ không theo toàn bộ trường.<br>
  <em>Lỗi hay gặp:</em> Tưởng <code>record</code> tự làm bất biến cả danh sách bên trong, hoặc dán Lombok <code>@Data</code> lên JPA Entity.</li>

  <li><strong>[Senior / 3+ năm] Lưu Value Object vào PostgreSQL thế nào để không nổ số lượng bảng, và khi nào bạn chủ động KHÔNG dùng Value Object?</strong><br>
  <em>Trả lời mẫu:</em> Trải phẳng Value Object đơn trị thành các cột có tiền tố ngay trên bảng Entity sở hữu (ví dụ <code>slot_start_ms</code>, <code>slot_end_ms</code>, <code>paid_deposit_minor</code>, <code>deposit_currency</code> qua adapter Prisma hoặc JPA <code>@Embeddable</code>), còn tập hợp VO nhỏ thì dùng <code>JSONB</code> hoặc bảng con thuộc sở hữu độc quyền của Entity cha. Chủ động bỏ qua lớp bọc VO nặng ở các module CRUD mỏng Hạng B (thông báo, FAQ) hoặc vòng lặp tính số hiệu năng cực cao.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Nếu luật nghiệp vụ siết lại (ví dụ rút trần đặt phòng từ 4 tiếng xuống 3 tiếng) thì lúc đọc các phiếu 4 tiếng cũ từ PostgreSQL xử lý sao?" → Tách bất biến cấu trúc vĩnh viễn (<code>start &lt; end</code>) khỏi ngưỡng chính sách thay đổi được vốn chỉ kiểm lúc tạo mới/dời lịch để dữ liệu lịch sử vẫn dựng lại được sạch sẽ.<br>
  <em>Lỗi hay gặp:</em> Đẻ hẳn một bảng SQL có khoá chính tự tăng cho từng Value Object khiến truy vấn đọc bình thường biến thành chuỗi <code>JOIN</code> rối rắm.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy lần lượt bốn lệnh Node.js trong <code>chay/swarch-7-1-entity-vo/</code> (<code>01-primitive-obsession-vs-vo.ts</code>, <code>02-vo-sqlite-persistence.ts</code>, <code>03-vo-fitness-auditor.ts</code> và <code>node --test chay/swarch-7-1-entity-vo/04-entity-vo.test.ts</code>) để kiểm chứng đủ 5 bài test xanh và bộ kiểm kiến trúc in <code>Verdict: PASS | violations=0</code> trên <code>src/</code>.</li>
  <li>Mở <code>chay/swarch-7-1-entity-vo/src/lab-booking.ts</code>: hiện tại <code>studentId</code> vẫn đang là <code>string</code> trần được kiểm trong <code>LabBooking.request()</code>. Hãy tách ra một Value Object bất biến, đóng băng riêng tên là <code>StudentId</code> (định dạng <code>^[A-Z]{2}&#92;d{6}$</code>, tự viết hoa, có thuộc tính <code>majorCode</code> như <code>"SE"</code> và hàm <code>equals()</code>) ngay trong <code>chay/swarch-7-1-entity-vo/src/value-objects.ts</code>.</li>
  <li>Cập nhật <code>LabBooking</code> trong <code>chay/swarch-7-1-entity-vo/src/lab-booking.ts</code> để nhận và lưu <code>studentId: StudentId</code> (thay cho <code>string</code> trần), cập nhật <code>01-primitive-obsession-vs-vo.ts</code> cùng <code>02-vo-sqlite-persistence.ts</code>, và bổ sung <code>StudentId</code> vào bộ nhận diện VO của <code>03-vo-fitness-auditor.ts</code> để kiểm luôn <code>Object.freeze(this)</code>.</li>
  <li>Thêm bài test thứ 6 trong <code>chay/swarch-7-1-entity-vo/04-entity-vo.test.ts</code> kiểm chứng <code>StudentId.of(' se180412 ')</code> chuẩn hoá thành <code>SE180412</code> với <code>majorCode === 'SE'</code>, từ chối mã phòng <code>'AL-B204'</code> khi truyền nhầm, và ném <code>TypeError</code> khi cố sửa trực tiếp.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>node chay/swarch-7-1-entity-vo/03-vo-fitness-auditor.ts</code> vẫn in <code>Verdict: PASS | violations=0</code> cho <code>src (clean domain)</code>, và <code>node --test chay/swarch-7-1-entity-vo/04-entity-vo.test.ts</code> in ra <code>pass 6</code> / <code>fail 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Entity (Thực thể)</span><span class="v">Đối tượng miền được xác định bằng mã định danh bền vững và vòng đời biến đổi qua thời gian; so sánh bằng nhau chỉ dựa vào ID.</span></div>
  <div class="kv"><span class="k">Value Object (Đối tượng giá trị)</span><span class="v">Khái niệm miền bất biến, tự kiểm tra, không có định danh riêng và được so sánh bằng nhau theo giá trị các thuộc tính.</span></div>
  <div class="kv"><span class="k">Primitive Obsession (Ám ảnh kiểu nguyên thuỷ)</span><span class="v">Lạm dụng <code>string</code> và <code>number</code> trần cho khái niệm miền giàu luật, gây tráo tham số, kiểm tra rơi vãi và cộng nhầm đơn vị.</span></div>
  <div class="kv"><span class="k">Always-Valid Domain Model (Mô hình miền luôn hợp lệ)</span><span class="v">Kỷ luật kiểm tra bất biến ngay trong constructor/factory để đối tượng miền sai luật không bao giờ tồn tại được trong RAM.</span></div>
  <div class="kv"><span class="k">Structural Equality (Bình đẳng theo cấu trúc)</span><span class="v">So sánh hai đối tượng dựa trên giá trị bên trong (<code>m1.equals(m2)</code>) thay vì địa chỉ bộ nhớ (<code>===</code>) hay khoá chính CSDL.</span></div>
  <div class="kv"><span class="k">Half-Open Interval <code>[start, end)</code> (Khoảng nửa mở)</span><span class="v">Khoảng thời gian gồm mốc <code>start</code> nhưng loại mốc <code>end</code> giúp hai ca kề nhau (08:00–10:00 và 10:00–12:00) không báo trùng nhầm.</span></div>
  <div class="kv"><span class="k">Integer Minor Units (Đơn vị nguyên nhỏ nhất)</span><span class="v">Lưu tiền bằng số nguyên ở đơn vị nhỏ nhất (1 VND, 1 US cent) để triệt tiêu sai số dấu phẩy động IEEE-754.</span></div>
  <div class="kv"><span class="k">Embedded Storage (Lưu nhúng thành cột)</span><span class="v">Trải phẳng Value Object thành các cột trên bảng của Entity sở hữu thay vì tạo một bảng SQL riêng vô nghĩa.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Entity</strong> được theo dõi bằng định danh cố định qua vòng đời thay đổi (<code>LabBooking</code>); <strong>Value Object</strong> là giá trị đo đếm hoặc mã chuẩn bất biến, tự kiểm tra, thay thế được cho nhau (<code>Money</code>, <code>TimeSlot</code>, <code>LabRoomCode</code>) và so sánh theo cấu trúc.</li>
  <li>Entity hay Value Object phụ thuộc vào Bounded Context — <code>LabRoomCode</code> là Value Object bên Đặt lịch, nhưng <code>FacilityRoom</code> lại là Entity bên Quản lý cơ sở vật chất.</li>
  <li>Value Object tự kiểm tra diệt tận gốc Primitive Obsession ở mọi cửa vào (HTTP, hàng đợi, cron job), chặn tráo ID, tiền âm, cộng lẫn tiền tệ, sửa lây do dùng chung tham chiếu và lỗi lệch biên khung giờ.</li>
  <li>Ở Node.js/TypeScript, ép bất biến lúc chạy bằng <code>Object.freeze(this)</code> và sao chép phòng vệ; ở Java 21, dùng <code>record</code> với compact constructor và <code>List.copyOf()</code> — và không bao giờ đưa trường thay đổi được vào <code>equals</code>/<code>hashCode</code> của Entity.</li>
  <li>Lưu Value Object đơn trị bằng các cột nhúng ngay trên bảng Entity sở hữu (0 lệnh JOIN thừa), và miễn thủ tục VO nặng cho các module CRUD mỏng Hạng B (<code>ADR-0042</code>).</li>
  <li>Tiếp theo, ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2 — Aggregate và bất biến</a>, bạn sẽ gom Entity và Value Object dưới một Aggregate Root để bảo vệ bất biến nhiều đối tượng, nối tiếp sang Repository ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">Bài 7.3</a> và bẫy ORM ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Bài 7.5</a>. Theo dõi lộ trình đầy đủ tại <a href="/roadmap/software-architect">/roadmap/software-architect</a> và <a href="/roadmap/backend">/roadmap/backend</a>.</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Kho mẫu MADR và công cụ chính thức dùng để ghi lại ADR-0042 về quy ước Entity và Value Object của LabFlow AI.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức của Node.js</span><span class="lc-sub">Tra cứu chạy thẳng TypeScript, <code>node:sqlite</code> (Demo 2) và <code>node:test</code> (Demo 4) tích hợp sẵn không cần gói ngoài.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tra cứu kiểu số nguyên/numeric, range type và ràng buộc cột khi lưu nhúng Value Object trong bảng quan hệ.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Kiểm thử kiến trúc cho Java</span><span class="lc-sub">Tự động kiểm luật tầng domain trong CI của Spring Boot để giữ Value Object bất biến và chặn setter thô trên Entity.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Danh mục mẫu thiết kế</span><span class="lc-sub">Tài liệu tham khảo chính thức về các mẫu thiết kế kiến trúc, ranh giới mô hình bất biến và phân tích đánh đổi.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.2 — Aggregates and invariants: Vernon’s rules for aggregate design|||7.2 — Aggregate và bất biến: các quy tắc thiết kế aggregate của Vernon",
      slug: "swarch-7-2-aggregate",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế Aggregate và Aggregate Root bảo vệ bất biến nghiệp vụ theo 4 quy tắc của Vaughn Vernon (bảo vệ bất biến thật trong ranh giới nhất quán, aggregate nhỏ, tham chiếu bằng ID, nhất quán cuối cùng ngoài ranh giới — một giao dịch sửa một aggregate), chạy thật trên TypeScript/Node.js, node:sqlite và Java 21 cùng ADR-0043 cho LabFlow AI.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · Tactical Domain-Driven Design</span>
<h2>Aggregates and invariants: protecting business rules without locking the entire database</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Lesson 7.1</a>, you built immutable, self-validating Value Objects (<code>Money</code>, <code>TimeSlot</code>, <code>LabRoomCode</code>) and identity-tracked Entities (<code>LabBooking</code>). Single-object rules are now safe — but real business rules span <em>multiple</em> objects at once: "total reserved equipment on a booking cannot exceed 5 units," "deposit must cover the room plus every reserved instrument before confirming," and "no edits after confirmation." Grouping objects carelessly into one giant class turns your database into a lock bottleneck; splitting them without a boundary lets concurrent requests break your rules. This lesson teaches <strong>Aggregates</strong> and <strong>Vaughn Vernon’s four rules for aggregate design</strong> so your consistency boundaries stay small, safe, and fast under real concurrency.</p>

<div class="callout ok"><p>↪ <strong>Already covered on this platform</strong> (quick foundation recap — we will not re-teach SQL lock mechanics or ORM transaction syntax here):</p>
<ul>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 · Lesson 7.2 — Modern Architecture</a>: briefly introduced an Aggregate as a cluster of entities (such as <code>Order</code> and <code>OrderItem</code>) guarded by a root.</li>
  <li><a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">PostgreSQL · Lesson 11.1 — Transactions</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">Lesson 11.4 — Row Locks, Lost Updates &amp; Deadlocks</a>: explained ACID atomicity, row-level locking, lost updates, and deadlock cycles.</li>
  <li><a href="/courses/prisma-orm/learn?lessonSlug=pr-7-1-hai-dang">Prisma ORM · Lesson 7.1 — Two Forms of <code>&#36;transaction</code></a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-6-5-transaction">Spring Boot · Lesson 6.5 — <code>@Transactional</code></a>, and <a href="/courses/spring-boot/learn?lessonSlug=sb-7-5-khoa-lac-quan">Lesson 7.5 — Optimistic &amp; Pessimistic Locking</a>: covered transaction mechanics and version-based locking in Node.js and Spring Boot.</li>
</ul>
<p>In this lesson we go deep into <strong>tactical Aggregate design</strong>: separating <em>true transactional invariants</em> from convenience rules, applying all four of Vaughn Vernon’s rules (protect true invariants inside consistency boundaries, design small aggregates, reference other aggregates by ID only, and update other aggregates via eventual consistency — one aggregate per transaction), solving the set-based double-booking puzzle without creating a God Aggregate, proving every rule live in TypeScript/Node.js + <code>node:sqlite</code> + OpenJDK 21, automating boundary checks in CI, and locking the design in <strong>ADR-0043</strong>.</p></div>

<h3>1. Aggregates and true invariants: a sealed box with one door</h3>
<p>In <em>Domain-Driven Design</em> (2003), Eric Evans defined an <strong>Aggregate</strong> as a cluster of associated Entities and Value Objects treated as a <strong>single unit for data changes</strong>. Every Aggregate has exactly one <strong>Aggregate Root</strong> — the only Entity that external code is allowed to hold a reference to or invoke commands on. Any child Entity inside the boundary (such as an equipment reservation line inside a lab booking) can only be created, changed, or removed <em>through</em> the Aggregate Root.</p>

<p><strong>Everyday analogy — A sealed safety box with one gatekeeper:</strong> Picture the electronics storeroom at FPTU. Every student booking kit sits inside a sealed plastic tote box with a single latch controlled by the lab technician. You cannot reach through the side wall to toss three extra oscilloscopes into the box after the technician already checked your deposit slip and locked the lid. Every addition or removal goes through the one latch — the <strong>Aggregate Root</strong> — which re-checks the total item count and deposit slip before closing the box again. If anyone cuts a hole in the side of the box (an endpoint updating child rows directly in SQL), the inventory ledger goes out of sync immediately.</p>

<p><strong>What is a true business invariant — and what is NOT?</strong> An <strong>invariant</strong> is a business rule that <em>must always be true</em> at the end of every transaction — never even transiently broken for a single millisecond. Beginners often confuse two very different kinds of rules:</p>

<table>
  <thead>
    <tr>
      <th>Question</th>
      <th>True Transactional Invariant (inside ONE Aggregate)</th>
      <th>Eventual / Policy Rule (across Aggregates)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Can the business tolerate a 1-second delay?</strong></td>
      <td><strong>No.</strong> If broken for even one moment, money or safety rules are violated immediately.</td>
      <td><strong>Yes.</strong> A brief delay (milliseconds to seconds) is acceptable, and rare conflicts can be handled by a follow-up action.</td>
    </tr>
    <tr>
      <td><strong>Example in LabFlow AI</strong></td>
      <td><code>LabBooking</code>: total equipment units &lt;= 5; calibrated units per asset &lt;= 2; <code>paidDeposit &gt;= requiredDeposit()</code> before <code>CONFIRMED</code>; no line edits after <code>CONFIRMED</code>.</td>
      <td>Updating <code>EquipmentStock</code> available count in the inventory dashboard, emailing the lab tutor, or incrementing the student’s semester usage stats.</td>
    </tr>
    <tr>
      <td><strong>Consistency mechanism</strong></td>
      <td>Enforced synchronously inside the Aggregate Root and committed atomically in <strong>one local DB transaction</strong> with an optimistic version check.</td>
      <td>Propagated asynchronously via <strong>Domain Events</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Lesson 7.4</a>) or <strong>Outbox / Saga</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Lesson 9.2</a>).</td>
    </tr>
  </tbody>
</table>

<p>Look at the exact anatomy of LabFlow AI’s <code>LabBooking</code> Aggregate boundary:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Gatekeeper (Root)</span><span class="lz-v"><strong><code>LabBooking</code></strong> — holds immutable <code>BookingId</code>, lifecycle <code>status</code>, optimistic concurrency <code>version</code>, and command methods (<code>addEquipmentLine</code>, <code>recordDeposit</code>, <code>confirm</code>, <code>cancel</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Owned Children</span><span class="lz-v">Private <strong><code>EquipmentReservationLine[]</code></strong> — exist only inside <code>LabBooking</code>, deleted when the booking is deleted, returned outward solely as frozen read-only views (freezing both the outer array and each individual view object in TS; <code>List.copyOf</code> over immutable records in Java 21).</span></div>
  <div class="lz-layer"><span class="lz-k">Embedded VOs</span><span class="lz-v"><code>TimeSlot</code>, <code>Money</code> (<code>roomBaseDeposit</code>, <code>paidDeposit</code>) — immutable Value Objects from <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Lesson 7.1</a> stored as flat columns on <code>lab_bookings</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">External ID Refs</span><span class="lz-v"><code>studentId: StudentId</code>, <code>roomCode: LabRoomCode</code>, and each line’s <code>assetId: EquipmentAssetId</code> — strictly <strong>ID Value Objects</strong>, never live object references to <code>Student</code>, <code>FacilityRoom</code>, or <code>EquipmentStock</code>.</span></div>
</div>

<div class="note-ct"><strong>Real incident on cuongthai.com (19–20/08/2026 — an analogy for single-gatekeeper checks):</strong> During desktop app releases, multiple working sessions clicked release concurrently. The real root cause was a release process lacking a duplicate-run guard (GitHub Actions <code>concurrency:</code> only <em>queued</em> runs instead of <em>blocking</em> duplicates), not a DDD domain-model flaw — yet it is a direct analogy showing the <strong>same failure pattern</strong>: multiple actors writing to shared state without one gatekeeper checking invariants atomically. As a result, the repo racked up <strong>11 version bumps in 4.5 hours</strong>: some bumped versions were never published, while one version was built twice overlapping on the same release. The fix applied the same single-gatekeeper principle: funnel releases through one release script that checks "no build currently running" and "version never published before," backed by a second guard inside the workflow to block overwriting a published release.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Designing an Aggregate to match a UI screen instead of write invariants.</strong> A frontend screen shows the lab room name, its 50 upcoming bookings, each student’s full name and avatar, and live oscilloscope stock. Developers then stuff <code>FacilityRoom</code>, <code>LabBooking[]</code>, <code>Student</code>, and <code>EquipmentStock</code> into one giant object graph so "one query loads the page." That confuses <em>read composition</em> with <em>write consistency</em>. <strong>Fix:</strong> Aggregates exist strictly to protect <strong>write invariants</strong>. For read screens, run a flat SQL <code>JOIN</code> query or dedicated read model (we deepen read/write separation with CQRS in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Lesson 9.4</a>).</p></div>

<h3>2. Vaughn Vernon’s four rules for aggregate design (2011 / 2013)</h3>
<p>In his influential 2011 three-part essay series <em>"Effective Aggregate Design"</em> and his 2013 book <em>Implementing Domain-Driven Design</em>, Vaughn Vernon noticed that teams kept failing with DDD for the exact same reason: they drew huge object-graph aggregates straight from UML class diagrams. He distilled aggregate design into <strong>four practical rules</strong> that remain the industry benchmark today:</p>

<ol>
  <li><strong>Rule 1 — Protect true invariants inside consistency boundaries:</strong> Include inside an Aggregate <em>only</em> the Entities and Value Objects that must change together immediately to keep a true business invariant valid. Every write must pass through the Aggregate Root so invariants are impossible to bypass.</li>
  <li><strong>Rule 2 — Design small aggregates:</strong> Keep each Aggregate as small as possible — ideally just the Root Entity plus its embedded Value Objects, and only tightly owned child collections with a small, bounded size (like <code>LabBooking</code> with at most 5 equipment lines). Never put an unbounded list (like all bookings of a room, or all orders of a customer) inside an Aggregate!</li>
  <li><strong>Rule 3 — Reference other aggregates by identity only:</strong> Do not hold direct in-memory object references (or ORM <code>@ManyToOne</code> / nested Prisma relations traversed for writes) to other Aggregate Roots. Store a strongly-typed ID Value Object (<code>StudentId</code>, <code>LabRoomCode</code>, <code>EquipmentAssetId</code>) instead.</li>
  <li><strong>Rule 4 — Update other aggregates using eventual consistency (one aggregate per transaction):</strong> A single database transaction should modify <strong>at most one Aggregate instance</strong>. If confirming a <code>LabBooking</code> requires reserving units in <code>EquipmentStock</code>, commit <code>LabBooking</code> plus a domain event/handoff record in Transaction 1, then update <code>EquipmentStock</code> asynchronously in Transaction 2.</li>
</ol>

<p><strong>Mapping Vernon’s four rules onto LabFlow AI:</strong></p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">R1+R2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Aggregate 1: <code>LabBooking</code> (Small Root + Owned Lines)</div>
      <div class="lz-nsub">Owns &lt;= 5 <code>EquipmentReservationLine</code> rows. Protects unit cap, calibrated cap, deposit coverage, and closed lifecycle after <code>CONFIRMED</code>. Carries its own <code>version</code>.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">R2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Aggregate 2: <code>RoomDaySchedule</code> (Time-Windowed Root)</div>
      <div class="lz-nsub">Keyed by <code>(roomCode, YYYY-MM-DD)</code> — holds only ~5–8 slots for ONE room on ONE day. Protects the no-overlap room invariant without a 4,000-booking <code>LabRoom</code> God Aggregate!</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">R3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">ID-Only Links Across Boundaries</div>
      <div class="lz-nsub"><code>LabBooking</code> stores <code>studentId</code>, <code>roomCode</code>, and <code>assetId</code> — never live <code>Student</code> or <code>EquipmentStock</code> objects. Zero lazy-loading cascades; easy to move into separate services later.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">R4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Aggregate 3: <code>EquipmentStock</code> (Updated in Tx 2)</div>
      <div class="lz-nsub">Listens to <code>BookingConfirmed</code> handoff in its own transaction, checks <code>appliedBookingIds</code> for idempotency, and increments <code>reservedUnits</code> with its own <code>version</code> guard.</div>
    </div>
  </div>
</div>

<p><strong>Why the "God Aggregate" (<code>FatLabRoom</code>) collapses in production:</strong> Compare putting 500–4,000 bookings inside a single <code>LabRoom</code> Aggregate against splitting into small Vernon Aggregates:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>God Aggregate (<code>FatLabRoom</code> holding all bookings)</th>
      <th>Vernon Small Aggregates (<code>LabBooking</code> + <code>RoomDaySchedule</code> + <code>EquipmentStock</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Memory loaded per write</strong></td>
      <td>Loads every historical &amp; upcoming booking of <code>AL-B204</code> just to confirm 1 booking.</td>
      <td>Loads 1 <code>LabBooking</code> + at most 5 lines (tiny payload, constant size).</td>
    </tr>
    <tr>
      <td><strong>Write lock contention</strong></td>
      <td><strong>Severe:</strong> Student A confirming Monday’s booking collides with Student B cancelling Friday’s booking on the same <code>LabRoom.version</code>!</td>
      <td><strong>Minimal:</strong> Separate <code>LabBooking</code> IDs never collide; even <code>RoomDaySchedule</code> only shares a lock within the exact same room + same day.</td>
    </tr>
    <tr>
      <td><strong>Deadlock surface</strong></td>
      <td>High — long transactions touching dozens of child tables in arbitrary order.</td>
      <td>Near zero — each transaction locks 1 small aggregate root briefly.</td>
    </tr>
    <tr>
      <td><strong>Future service split</strong></td>
      <td>Painful — direct object pointers glue Scheduling, Facilities, and Inventory together.</td>
      <td>Clean — ID references + events work identically inside a modular monolith or across microservices.</td>
    </tr>
  </tbody>
</table>

<p><strong>Solving the classic set-based invariant ("no double-booking of room AL-B204"):</strong> A sharp learner immediately asks: <em>"Wait! If <code>LabBooking</code> is its own small Aggregate and does NOT contain all other bookings of <code>AL-B204</code>, how do we stop two students from booking <code>AL-B204</code> for Monday 08:00–10:00 at the same time?"</em> This is called a <strong>set-based invariant</strong>, and experienced architects choose between two clean patterns rather than falling back to a giant <code>LabRoom</code> God Aggregate:</p>
<ul>
  <li><strong>Pattern A — Time-windowed small Aggregate (<code>RoomDaySchedule</code>):</strong> Instead of one <code>LabRoom</code> aggregate for all history, slice the consistency boundary to <code>(roomCode, dayKey)</code> (e.g. <code>AL-B204::2026-12-16</code>). One room on one day has only a handful of 2-hour slots (~5–8 rows), so loading it is instant, Monday writes never block Friday writes, and <code>RoomDaySchedule.reserveSlot()</code> enforces <code>slot.overlaps()</code> cleanly in pure domain code (tested in Demo 4!).</li>
  <li><strong>Pattern B — Database exclusion constraint as safety net:</strong> Keep <code>LabBooking</code> tiny and add a PostgreSQL exclusion constraint. Because GiST has no built-in equality operator class for <code>text</code>/<code>varchar</code> columns like <code>room_code</code>, you must first run <code>CREATE EXTENSION IF NOT EXISTS btree_gist;</code>, then declare <code>EXCLUDE USING gist (room_code WITH =, tstzrange(slot_start, slot_end, '[)') WITH &amp;&amp;) WHERE (status = 'CONFIRMED')</code>. Note that the partial predicate <code>WHERE (status = 'CONFIRMED')</code> means the constraint applies <em>only</em> to rows with <code>status = 'CONFIRMED'</code> (<code>DRAFT</code> or <code>CANCELLED</code> rows do not block each other). PostgreSQL then guarantees zero overlaps among confirmed bookings at the storage-engine level without loading peer bookings into Node.js RAM!</li>
</ul>

<p><strong>When is the rare exception to Rule 4 justified?</strong> In <em>Implementing Domain-Driven Design</em> (2013), Vernon discusses practical reasons teams sometimes break the single-aggregate-per-transaction rule — including <strong>user interface convenience</strong>, <strong>lack of technical mechanisms</strong> (such as no messaging/async worker infrastructure), <strong>global transaction / strict business constraints</strong>, and <strong>query performance</strong> — yet he still recommends following Rule 4 by default. When a team does consider breaking it, apply these <strong>four engineering criteria from this course</strong> and record them explicitly in an <strong>ADR</strong> (never treat multi-aggregate writes as the default habit): (1) low write concurrency on those aggregates, (2) both live inside the <strong>same Bounded Context and same database</strong> owned by the same squad, (3) business stakeholders strictly forbid eventual delay, and (4) lock acquisition order is deterministic (e.g., always lock by sorted aggregate ID) to avoid deadlocks.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Updating multiple aggregates in one big <code>&#36;transaction</code> / <code>@Transactional</code> "just to be safe."</strong> Suppose Transaction 1 updates <code>LabBooking #1</code> then <code>EquipmentStock EQ-OSC-01</code>, while Transaction 2 updates <code>EquipmentStock EQ-OSC-01</code> then <code>LabBooking #1</code> (or updates 2 different assets in opposite order). Under load, PostgreSQL hits a classic <strong>deadlock</strong> and aborts one transaction, and any slow external call inside that giant transaction holds locks across both domains. <strong>Fix:</strong> Follow Rule 4 by default — mutate one Aggregate per transaction, persist a domain event/handoff in the same local transaction, and update the second Aggregate asynchronously with an idempotent handler.</p></div>

<h3>3. "What if…?" and the attacker’s view: bypassing invariants via races and backdoors</h3>
<p>Invariants in TypeScript or Java only protect you if <em>every</em> write path goes through the Aggregate Root AND concurrent writes cannot overwrite each other silently. Walk through three real-world failure and abuse scenarios:</p>

<ul>
  <li><strong>Scenario 1 — The Double-Tab / Parallel Request Attack (Race Condition):</strong> Booking <code>BKG-20261215-0001</code> already holds 2 oscilloscopes (cap is 5 total units). A clever student opens two tabs — or fires two parallel <code>curl</code> requests — each adding 3 multimeters. Both requests load <code>LabBooking</code> at <code>version = 1</code>, both compute <code>2 + 3 = 5 &lt;= 5</code>, and both pass the in-memory check! Without an optimistic concurrency guard on the Aggregate Root (<code>UPDATE lab_bookings SET ... version = 2 WHERE id = ? AND version = 1</code>), both writes commit and the booking silently ends up with <strong>8 units</strong>. With the version guard, Tab 1 commits (<code>version 1 → 2</code>) and Tab 2 hits <code>0 rows updated</code> → <strong><code>OPTIMISTIC_LOCK_CONFLICT</code></strong> (HTTP 409 Conflict)!</li>
  <li><strong>Scenario 2 — The Direct Child-Endpoint Backdoor (Invariant Bypass / Missing Business-Logic Authorization):</strong> A rushed developer exposes <code>PATCH /api/booking-lines/:lineId</code> that calls <code>prisma.bookingEquipmentLine.update({ where: { lineId }, data: { quantity: req.body.quantity } })</code> directly. An attacker creates a booking with 1 oscilloscope, pays 150,000 VND, confirms it (<code>CONFIRMED</code>), and then sends <code>PATCH /api/booking-lines/L1</code> with <code>{"quantity": 10}</code>. Because the endpoint bypassed the <code>LabBooking</code> Aggregate Root, neither the 5-unit cap, nor the 2-calibrated-unit cap, nor the deposit check, nor the <code>CONFIRMED</code> lifecycle lock ever ran! Notice the distinction: bypassing the root on your own booking is an <strong>invariant bypass / business-logic authorization flaw</strong>, not IDOR by itself; if the endpoint also forgets ownership checks and lets a caller swap <code>:lineId</code> to mutate <em>another student’s</em> line, that adds an <strong>IDOR</strong> vulnerability on top. <strong>Defense:</strong> Never create write endpoints or repository write methods for child entities. Every child mutation loads the Aggregate Root, checks ownership, invokes a domain method on the Root, and saves the Root with version verification.</li>
  <li><strong>Scenario 3 — What if the async worker crashes mid-handoff (Duplicate Delivery or Stock Exhausted)?</strong> Suppose Tx 1 confirms <code>LabBooking</code> and writes a <code>BookingConfirmed</code> handoff row. The worker runs Tx 2 to reserve 2 oscilloscopes in <code>EquipmentStock</code>, commits Tx 2, and crashes <em>before</em> marking the handoff row <code>PROCESSED</code>. On restart, the worker delivers <code>BookingConfirmed</code> a second time. Because <code>EquipmentStock</code> records <code>appliedBookingIds</code> inside its own boundary, the second call returns <code>ALREADY_APPLIED</code> instead of double-deducting stock! And what if another booking took the last oscilloscope right before Tx 2 ran? <code>EquipmentStock</code> throws <code>INSUFFICIENT_STOCK</code>, triggering a compensating event to notify the student and refund/re-assign (a pattern we build fully as a Saga in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Lesson 9.2</a>).</li>
</ul>

<p>Trace how the Aggregate Root + Version Guard defeats the Double-Tab attack step by step:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Step 1</span>
    <span class="lz-t">Both tabs read v1</span>
    <span class="lz-d">Tab 1 and Tab 2 both load <code>LabBooking</code> at <code>version=1</code> (currently 2 oscilloscopes).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Step 2</span>
    <span class="lz-t">Both pass RAM check</span>
    <span class="lz-d">Each tab adds 3 multimeters in memory (<code>2 + 3 = 5 &lt;= 5</code>). Neither knows about the other yet.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Step 3</span>
    <span class="lz-t">Tab 1 commits v1 → v2</span>
    <span class="lz-d"><code>UPDATE lab_bookings SET version=2 WHERE id=? AND version=1</code> updates 1 row; lines saved atomically.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Step 4</span>
    <span class="lz-t">Tab 2 blocked (409)</span>
    <span class="lz-d">Tab 2 runs <code>WHERE version=1</code> → <code>changes=0</code> → rollback + <code>OPTIMISTIC_LOCK_CONFLICT</code>. Cap of 5 holds!</span>
  </div>
</div>

<div class="note-ct"><strong>Real production design on cuongthai.com (CT Work agent lease):</strong> In CT Work (the project-management tool inside cuongthai.com), AI agents participate as team members. Instead of locking an entire project board while an agent works, each task uses a small time-limited <strong>lease</strong> (the agent sends periodic heartbeats to renew it), and an asynchronous sweeper runs every 60 seconds: if a lease expires, the sweeper flags the task <code>Blocked</code> and notifies the human owner. Although lease/heartbeat is an operational concurrency pattern rather than a DDD Aggregate rule from Vernon, it shares the <strong>same spirit</strong>: narrow lock scope per task + asynchronous reconciliation instead of one giant lock.</div>

<h3>4. Step-by-step hands-on in TypeScript/Node.js and <code>node:sqlite</code> (zero external packages)</h3>
<p>Every snippet below lives in <code>chay/swarch-7-2-aggregate/</code> and runs directly with native Node.js — zero <code>npm install</code> required. <strong>Node version note:</strong> Node 22.18+ and 23.6+ run <code>.ts</code> files natively with type-stripping (older Node 22.x needs <code>node --experimental-strip-types file.ts</code>); <code>node:sqlite</code> requires no flag from Node 22.13+ / 23.4+. All outputs below were captured verbatim on the authoring machine (macOS arm64, Node 26.8.1) — timings on your machine will differ.</p>

<p><strong>Core Aggregate Root (<code>chay/swarch-7-2-aggregate/src/lab-booking-aggregate.ts</code>):</strong> Notice how <code>EquipmentReservationLine</code> is unexported and private, external aggregates are referenced strictly by ID Value Objects, <code>getLines()</code> freezes <em>both</em> the outer array and each individual view object, and every invariant is enforced before state mutates. (Note: JavaScript’s <code>Object.freeze()</code> is <em>shallow</em> — calling <code>Object.freeze(...)</code> on the array only locks array mutations like <code>push</code>/<code>pop</code>; each element is frozen separately inside <code>line.toFrozenView()</code>, which is why mutating <code>lines[0].quantity</code> also throws <code>TypeError</code>.)</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-7-2-aggregate/src/lab-booking-aggregate.ts</span>
export class LabBooking {
  static readonly MAX_TOTAL_EQUIPMENT_UNITS = 5;
  static readonly MAX_CALIBRATED_UNITS_PER_ASSET = 2;

  readonly id: BookingId;
  readonly studentId: StudentId;       <span class="tok-comment">// Rule 3: Reference by ID only</span>
  readonly roomCode: LabRoomCode;      <span class="tok-comment">// Rule 3: Reference by ID/VO only</span>
  readonly slot: TimeSlot;
  readonly roomBaseDeposit: Money;

  private status: BookingStatus;
  private paidDeposit: Money;
  private version: number;             <span class="tok-comment">// Optimistic concurrency guard</span>
  private readonly lines: EquipmentReservationLine[];
  private readonly pendingEvents: BookingConfirmedEvent[];

  getLines(): ReadonlyArray&lt;EquipmentLineView&gt; {
    return Object.freeze(this.lines.map((line) =&gt; line.toFrozenView()));
  }

  addEquipmentLine(params: {
    lineId: string; assetId: EquipmentAssetId; calibrated: boolean; quantity: number; unitDeposit: Money;
  }): void {
    this.assertDraft('add equipment');
    const nextTotal = this.totalEquipmentUnits() + params.quantity;
    if (nextTotal &gt; LabBooking.MAX_TOTAL_EQUIPMENT_UNITS) {
      throw new DomainError('EQUIPMENT_LIMIT_EXCEEDED', 'Booking cannot exceed 5 total units');
    }
    const existing = this.lines.find((l) =&gt; l.assetId.equals(params.assetId));
    const nextAssetQty = (existing ? existing.getQuantity() : 0) + params.quantity;
    if (params.calibrated &amp;&amp; nextAssetQty &gt; LabBooking.MAX_CALIBRATED_UNITS_PER_ASSET) {
      throw new DomainError('CALIBRATED_ASSET_CAP_EXCEEDED', 'Calibrated asset capped at 2 units');
    }
    if (existing) existing.increaseQuantity(params.quantity);
    else this.lines.push(new EquipmentReservationLine(
      params.lineId, params.assetId, params.calibrated, params.quantity, params.unitDeposit
    ));
  }

  confirm(): void {
    this.assertDraft('confirm booking');
    const required = this.requiredDeposit();
    if (!this.paidDeposit.isGreaterThanOrEqual(required)) {
      throw new DomainError('INSUFFICIENT_DEPOSIT', 'Deposit does not cover room + equipment');
    }
    this.status = 'CONFIRMED';
    this.pendingEvents.push(Object.freeze({
      eventType: 'BookingConfirmed',
      bookingId: this.id.value,
      roomCode: this.roomCode.value,
      items: Object.freeze(this.lines.map((l) =&gt; Object.freeze({ assetId: l.assetId.value, quantity: l.getQuantity() }))),
    }));
  }
}</code></pre>

<p><strong>Demo 1 — Watch the God Aggregate collide vs. the Small Aggregate enforce every invariant:</strong></p>
<pre><code class="language-bash">node chay/swarch-7-2-aggregate/01-god-aggregate-vs-small-aggregate.ts</code></pre>
<div class="out">=== PART A: GOD AGGREGATE (FatLabRoom holding 500 bookings) ===
Loaded per request: bookings=500 (touching only 1 booking!)
Req A (confirm MON #0001): COMMITTED | FatLabRoom version=11
Req B (cancel FRI #0002): VERSION_CONFLICT (expected=10, actual=11) -- unrelated write blocked!
Backdoor child mutation on CONFIRMED #0001: totalUnits=10 (cap 5 broken!), paid=150000 &lt; required=1050000

=== PART B: VERNON SMALL AGGREGATE (LabBooking Aggregate Root) ===
Concurrent unrelated writes: A=BKG-20261214-0001(DRAFT, units=2) | B=BKG-20261218-0002(CANCELLED) -&gt; 0 conflicts
Blocked [CALIBRATED_ASSET_CAP_EXCEEDED]: Calibrated asset EQ-OSC-01 capped at 2 units per booking (attempted 3)
Blocked [EQUIPMENT_LIMIT_EXCEEDED]: Booking BKG-20261214-0001 cannot exceed 5 total units (attempted 6)
Blocked [INSUFFICIENT_DEPOSIT]: Cannot confirm BKG-20261214-0001: paid 100,000 VND &lt; required 250,000 VND
Confirmed BKG-20261214-0001: status=CONFIRMED | paid=250,000 VND | required=250,000 VND
Blocked [BOOKING_NOT_MODIFIABLE]: Cannot add equipment on booking BKG-20261214-0001 in status CONFIRMED
Blocked direct child mutation [TypeError]: Cannot assign to read only property 'quantity' of object '#&lt;Object&gt;'</div>

<p>Look closely at Part A vs. Part B: in Part A, cancelling Friday’s booking failed purely because someone else confirmed Monday’s booking on the same room — and mutating the exposed array silently smashed the 5-unit cap and deposit rule. In Part B, unrelated bookings have zero contention and all five invariant/encapsulation violations are blocked before touching any database.</p>

<p><strong>Demo 2 — Atomic single-aggregate save, Double-Tab race defeat, and Rule 4 eventual consistency on <code>node:sqlite</code>:</strong> Notice how <code>saveBookingWithVersionCheck()</code> saves <em>only</em> <code>LabBooking</code> + its owned lines + the pending handoff event in one local transaction, and rejects stale versions atomically:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-7-2-aggregate/02-one-tx-per-aggregate-sqlite.ts</span>
function saveBookingWithVersionCheck(db: DatabaseSync, booking: LabBooking): number {
  const expectedVersion = booking.getVersion();
  const nextVersion = expectedVersion + 1;
  db.exec('BEGIN IMMEDIATE');
  try {
    if (expectedVersion &gt; 0) {
      const res = db.prepare(
        'UPDATE lab_bookings SET paid_deposit_minor = ?, status = ?, version = ? WHERE id = ? AND version = ?'
      ).run(booking.getPaidDeposit().amountMinor, booking.getStatus(), nextVersion, booking.id.value, expectedVersion);
      if (res.changes !== 1) {
        throw new DomainError('OPTIMISTIC_LOCK_CONFLICT', 'Booking modified concurrently');
      }
    }
    <span class="tok-comment">// Replace owned child rows atomically with the root</span>
    db.prepare('DELETE FROM booking_equipment_lines WHERE booking_id = ?').run(booking.id.value);
    for (const line of booking.getLines()) {
      insLine.run(line.lineId, booking.id.value, line.assetId, line.calibrated ? 1 : 0, line.quantity, line.unitDepositMinor);
    }
    <span class="tok-comment">// Rule 4: Record event for EquipmentStock in this SAME local tx (do NOT mutate EquipmentStock here!)</span>
    for (const evt of booking.pullPendingEvents()) {
      insHandoff.run(evt.eventType, JSON.stringify(evt));
    }
    db.exec('COMMIT');
    return nextVersion;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}</code></pre>

<pre><code class="language-bash">node chay/swarch-7-2-aggregate/02-one-tx-per-aggregate-sqlite.ts</code></pre>
<div class="out">Seeded BKG-20261215-0001: version=1 | totalUnits=2

=== SCENARIO 1: CONCURRENT DOUBLE-TAB ATTACK (cap = 5 units) ===
Tab 1 commit: OK | new version=2 | totalUnits=5
Tab 2 commit: REJECTED [OPTIMISTIC_LOCK_CONFLICT] -- Booking BKG-20261215-0001 was modified concurrently (expected version=1)
Persisted state after race: version=2 | totalUnits=5 (cap 5 preserved!)

=== SCENARIO 2: RULE 4 -- TX 1 (LabBooking) -&gt; TX 2 (EquipmentStock eventual consistency) ===
Tx 1 committed (LabBooking ONLY): bookingVersion=3 | status=CONFIRMED | EQ-OSC-01 reservedUnits=0 (not yet updated)
Tx 2 committed (EquipmentStock ONLY): asset=EQ-OSC-01 | outcome=RESERVED | reserved=2/5 | version=2
Tx 2 committed (EquipmentStock ONLY): asset=EQ-MUL-02 | outcome=RESERVED | reserved=3/10 | version=2
Duplicate event replay check: asset=EQ-OSC-01 | outcome=ALREADY_APPLIED | reserved=2/5</div>

<p><em>Reading the <code>version</code> numbers above:</em> <code>LabBooking</code> starts at <code>version=1</code> on seed → increments to <code>version=2</code> when Tab 1 commits 3 multimeters (Tab 2 is rejected so the persisted version stays at 2) → increments to <code>bookingVersion=3</code> in Tx 1 after loading v2, calling <code>recordDeposit()</code> + <code>confirm()</code> in memory, and saving once. Meanwhile, each <code>EquipmentStock</code> row (<code>EQ-OSC-01</code>, <code>EQ-MUL-02</code>) was seeded at <code>version=1</code> and increments to <code>version=2</code> after Tx 2 commits its reservation.</p>

<p><strong>Demo 3 — Automated Aggregate Fitness Auditor in CI:</strong> Catching Vernon-rule violations in code review is great; failing the CI build automatically is even better. This lightweight script scans <code>*-aggregate.ts</code> files for direct aggregate references, public mutable child arrays, missing <code>version</code> fields, and multi-repository saves. (<em>Honest engineering note:</em> this teaching demo uses regular expressions on source text, so formatting variations could slip past it; in production TypeScript CI use an AST parser like <code>ts-morph</code> or custom ESLint rules, and in Spring Boot use <strong>ArchUnit</strong> from <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>.)</p>

<pre><code class="language-bash">node chay/swarch-7-2-aggregate/03-aggregate-fitness-auditor.ts</code></pre>
<div class="out">Target: fixtures/bad-aggregates (broken domain)
Verdict: FAIL | violations=4
  - [AGG_DIRECT_OBJECT_REFERENCE] bad-booking-aggregate.ts: Direct reference to another Aggregate instead of ID: "student: StudentAggregate"
  - [AGG_PUBLIC_MUTABLE_CHILD_COLLECTION] bad-booking-aggregate.ts: Public mutable child collection bypasses Aggregate Root: "public lines: Array&lt;"
  - [AGG_MISSING_VERSION_FIELD] bad-booking-aggregate.ts: Aggregate Root is missing private version: number for optimistic concurrency control
  - [AGG_MULTI_REPO_SAVE_IN_ONE_METHOD] bad-booking-aggregate.ts: Detected 2 repository saves (bookingRepo.save(, stockRepo.save() in one aggregate file — violates 1-aggregate-per-tx
Target: src (clean LabFlow aggregates)
Verdict: PASS | violations=0</div>

<p><strong>Demo 4 — Automated <code>node:test</code> suite verifying all 3 Aggregates (<code>LabBooking</code>, <code>EquipmentStock</code>, <code>RoomDaySchedule</code>):</strong></p>
<pre><code class="language-bash">node --test chay/swarch-7-2-aggregate/04-aggregate.test.ts</code></pre>
<div class="out">✔ LabBooking enforces total unit cap (5) and calibrated asset cap (2) (0.925541ms)
✔ LabBooking blocks confirm until deposit covers room + equipment lines, then locks lifecycle (12.129166ms)
✔ LabBooking protects internal child entities with frozen snapshots (0.14975ms)
✔ EquipmentStock applies BookingConfirmed idempotently and enforces stock boundary (0.179125ms)
✔ RoomDaySchedule enforces no-overlap invariant within a single room-day boundary (1.062292ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 119.784084</div>

<h3>5. On the Spring Boot &amp; Java 21 side: Aggregate Root, <code>List.copyOf()</code>, and ID-only JPA mapping</h3>
<p>The exact same Vernon rules translate cleanly to Java 21 and Spring Boot. First, run the pure JDK 21 Aggregate Root demo (<code>chay/swarch-7-2-aggregate/05-JavaAggregateRootDemo.java</code>) using Java 21 <code>record</code> Value Objects (<code>BookingId</code>, <code>StudentId</code>, <code>EquipmentAssetId</code>, <code>Money</code>) and defensive <code>List.copyOf(lines)</code> encapsulation:</p>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/swarch-7-2-aggregate/05-JavaAggregateRootDemo.java (executed on OpenJDK 21.0.9)</span>
static final class LabBooking {
    static final int MAX_TOTAL_UNITS = 5;
    static final int MAX_CALIBRATED_PER_ASSET = 2;

    private final BookingId id;
    private final StudentId studentId; <span class="tok-comment">// Rule 3: Reference by ID only</span>
    private final Money roomBaseDeposit;
    private String status = "DRAFT";
    private Money paidDeposit;
    private final List&lt;EquipmentLineView&gt; lines = new ArrayList&lt;&gt;();
    private final List&lt;BookingConfirmed&gt; pendingEvents = new ArrayList&lt;&gt;();

    void confirm() {
        if (!"DRAFT".equals(status)) throw new IllegalStateException("BOOKING_NOT_MODIFIABLE");
        Money required = requiredDeposit();
        if (paidDeposit.amountMinor() &lt; required.amountMinor()) {
            throw new IllegalStateException(
                "INSUFFICIENT_DEPOSIT: paid=" + paidDeposit.amountMinor() + " &lt; required=" + required.amountMinor());
        }
        this.status = "CONFIRMED";
        this.pendingEvents.add(new BookingConfirmed(id, List.copyOf(lines)));
    }

    List&lt;EquipmentLineView&gt; getLines() {
        return List.copyOf(lines); <span class="tok-comment">// Unmodifiable copy blocks external mutation</span>
    }
}</code></pre>

<div class="out">Blocked: CALIBRATED_ASSET_CAP_EXCEEDED: EQ-OSC-01
Blocked: INSUFFICIENT_DEPOSIT: paid=0 &lt; required=250000
Confirmed: status=CONFIRMED | studentId=SE180412 | totalUnits=2 | eventsEmitted=1
Blocked external list mutation: UnsupportedOperationException</div>

<p><strong>Mapping an Aggregate cleanly in Spring Data JPA</strong> <em>(illustrative snippet — not executed in this lesson because Spring Boot/Hibernate are not installed in this sandbox; equivalent behavior ran live in Demo 2 and Demo 5 above)</em>. Notice the stark difference between an <strong>owned child entity</strong> (<code>@OneToMany</code> with <code>cascade = CascadeType.ALL, orphanRemoval = true</code>) and an <strong>external Aggregate</strong> (plain ID column <code>studentId</code> / <code>assetId</code> — NO <code>@ManyToOne</code>!):</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot / JPA persistence adapter entity (NOT executed here)</span>
@Entity
@Table(name = "lab_bookings")
public class LabBookingJpaEntity {
    @Id
    private String id;

    @Column(name = "student_id", nullable = false)
    private String studentId; <span class="tok-comment">// Rule 3: ID only -- NEVER @ManyToOne StudentJpaEntity!</span>

    @Column(name = "room_code", nullable = false)
    private String roomCode;  <span class="tok-comment">// Rule 3: ID/VO only -- NEVER @ManyToOne FacilityRoomJpaEntity!</span>

    @Version
    private long version;     <span class="tok-comment">// Optimistic concurrency check handled by JPA/Hibernate</span>

    <span class="tok-comment">// Owned children live and die strictly with this Aggregate Root</span>
    @OneToMany(mappedBy = "booking", cascade = CascadeType.ALL, orphanRemoval = true)
    private List&lt;BookingEquipmentLineJpaEntity&gt; lines = new ArrayList&lt;&gt;();
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Putting <code>@ManyToOne</code> or Prisma relation navigation across Aggregate boundaries.</strong> When you wire <code>@ManyToOne private EquipmentStockJpaEntity stock;</code> inside <code>BookingEquipmentLineJpaEntity</code> (or navigate <code>include: { student: { include: { bookings: true } } }</code> inside a Prisma write flow), developers inevitably mutate two Aggregates inside one <code>@Transactional</code> method, trigger N+1 lazy-loading storms, and make it impossible to ever split Bounded Contexts. <strong>Fix:</strong> Use ORM parent–child relations <em>only</em> inside a single Aggregate boundary; store plain IDs (or Spring Data JDBC’s <code>AggregateReference&lt;EquipmentStock, String&gt;</code>) for links to other Aggregates. We examine JPA lazy-loading traps and <code>@Version</code> details deeply in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Lesson 7.5</a>.</p></div>

<h3>6. Architectural trade-offs &amp; ADR-0043 for LabFlow AI</h3>
<p>Vernon’s four rules protect high-risk core domains, yet forcing strict aggregates and eventual consistency onto every table in an application wastes engineering time. Weigh the trade-offs consciously:</p>

<table>
  <thead>
    <tr>
      <th>What you gain</th>
      <th>What you pay</th>
      <th>When NOT to use strict DDD Aggregates</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bulletproof invariants:</strong> Zero backdoor child edits, zero race-condition cap bypasses, crystal-clear ownership.</td>
      <td><strong>Cross-aggregate queries need extra work:</strong> You cannot just walk <code>booking.student.department.dean</code> in RAM; you write explicit read queries or projections.</td>
      <td><strong>Thin Tier-B CRUD modules</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Lesson 5.5</a> — <em>ADR-0034</em>): modules like <code>lab-announcements</code> or <code>lab-faq</code> have no multi-object invariants; plain Prisma/JPA CRUD is faster and cleaner.</td>
    </tr>
    <tr>
      <td><strong>High concurrency &amp; low lock contention:</strong> Small roots keep DB locks tiny and isolate Monday bookings from Friday bookings.</td>
      <td><strong>Eventual consistency UX &amp; intermediate states:</strong> Between Tx 1 and Tx 2, the booking has not locked warehouse stock yet — UI/API should expose an intermediate state (e.g., <code>PENDING_STOCK</code> → <code>CONFIRMED</code> once Tx 2 succeeds, or compensating <code>CANCELLED_OUT_OF_STOCK</code> / waitlist if Tx 2 loses the race; full Saga flow in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Lesson 9.2</a>).</td>
      <td><strong>Pure analytics / reporting pipelines:</strong> Read-only dashboards aggregating millions of rows should query SQL views or read stores directly, never load Aggregates.</td>
    </tr>
    <tr>
      <td><strong>Natural modularity:</strong> ID-only references let you extract a Bounded Context into its own service later with minimal refactoring.</td>
      <td><strong>More upfront domain modeling:</strong> Identifying true invariants requires real workshops with domain experts (EventStorming, <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Lesson 6.5</a>).</td>
      <td><strong>Throwaway prototypes / hackathons:</strong> When validating whether users want the feature at all, ship fast first and tighten boundaries once the rules stabilize.</td>
    </tr>
  </tbody>
</table>

<p><strong>4-question boundary checklist: "Should Entity B live INSIDE Aggregate A, or be its OWN Aggregate?"</strong></p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Q1</span>
    <span class="lz-t">True immediate invariant?</span>
    <span class="lz-d">Must A and B change together in the same millisecond to stay valid? If NO → separate Aggregates!</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Q2</span>
    <span class="lz-t">Independent lifecycle?</span>
    <span class="lz-d">Can B exist, be searched, or be updated without A (e.g., <code>EquipmentStock</code> without a booking)? If YES → separate Aggregate!</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Q3</span>
    <span class="lz-t">Bounded size?</span>
    <span class="lz-d">Could A accumulate hundreds or thousands of B’s over time (e.g., <code>LabRoom → Bookings</code>)? If YES → split or time-window!</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Q4</span>
    <span class="lz-t">Write contention?</span>
    <span class="lz-d">Will different users edit different B’s under the same A concurrently? If YES → make B its own Aggregate Root!</span>
  </div>
</div>

<p><strong>ADR-0043 (saved at <code>chay/swarch-7-2-aggregate/ADR-0043-labflow-aggregate-boundaries-and-vernon-rules.md</code>):</strong> Continuing directly from <code>ADR-0042</code> in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Lesson 7.1</a>, this decision maps Vernon’s four rules in exact order and separates LabFlow AI’s own engineering guardrails:</p>

<pre><code class="language-text"># ADR-0043: Aggregate Boundaries and Vernon's Four Rules in LabFlow AI
- Status: Accepted (2026-12-06)
- Deciders: LabFlow AI Architecture &amp; Backend Squad
- Related: ADR-0034 (Module Tiers), ADR-0038 (Bounded Contexts), ADR-0042 (Value Objects)

Context:
  An initial FatLabRoom aggregate holding all room bookings and equipment caused large payloads,
  optimistic lock collisions between unrelated weekday bookings, and blurred transaction boundaries.

Decision -- Vernon's Four Rules:
  1. Protect True Invariants Inside Consistency Boundaries:
     - LabBooking enforces total unit cap &lt;= 5, calibrated cap &lt;= 2, deposit coverage before
       confirm(), and closed lifecycle after CONFIRMED/CANCELLED.
     - Room non-overlap uses RoomDaySchedule(roomCode, dayKey) or PostgreSQL:
       CREATE EXTENSION IF NOT EXISTS btree_gist;
       EXCLUDE USING gist (room_code WITH =, tstzrange(slot_start, slot_end, '[)') WITH &amp;&amp;)
         WHERE (status = 'CONFIRMED') -- applies only to CONFIRMED rows.
  2. Design Small Aggregates: Split into LabBooking (owns &lt;= 5 EquipmentReservationLines),
     RoomDaySchedule (one room, one day), and EquipmentStock (totalUnits, reservedUnits,
     appliedBookingIds).
  3. Reference by Identity Only: Store StudentId, LabRoomCode, EquipmentAssetId, BookingId --
     forbid cross-aggregate object references (@ManyToOne to another Aggregate Root).
  4. Eventual Consistency Outside the Boundary (One Aggregate per Transaction):
     Every write checks optimistic version (WHERE id=? AND version=? or JPA @Version).
     Cross-aggregate updates (LabBooking -&gt; EquipmentStock) run via async domain event handoffs
     with idempotent consumers (appliedBookingIds).

Decision -- LabFlow AI Additions:
  - Root-Only Encapsulation: No direct write endpoints or repositories for child lines; getters
    return frozen outer array + individually frozen view objects (toFrozenView() in TS;
    List.copyOf over immutable records in Java 21).
  - Multi-Aggregate Exception Policy (Course / Squad Criteria): Updating 2+ aggregates in one
    local tx requires a dedicated ADR verifying low contention, same Bounded Context &amp; DB,
    strict business ban on delay, and deterministic lock ordering.

Consequences:
  + Constant tiny memory per write, near-zero unrelated lock collisions, zero invariant backdoors.
  - UI/API must expose intermediate states (e.g., PENDING_STOCK -&gt; CONFIRMED or compensation
    CANCELLED_OUT_OF_STOCK) while Tx 2 completes asynchronously.</code></pre>

<h3>7. How companies do this in practice</h3>
<ul>
  <li><strong>Prisma + PostgreSQL in Node.js backends (Express / NestJS):</strong> You can still keep PostgreSQL foreign keys (<code>lab_bookings.student_id REFERENCES students(id)</code>) inside a modular monolith for data hygiene if both tables live in the same database — the Aggregate boundary rule applies to <strong>write ownership in code</strong>. Only <code>LabBookingRepository</code> writes to <code>lab_bookings</code> and <code>booking_equipment_lines</code>; no Express controller is allowed to call <code>prisma.bookingEquipmentLine.update()</code> directly.</li>
  <li><strong>Handling <code>OPTIMISTIC_LOCK_CONFLICT</code> in the application layer (bounded retry + API <code>Idempotency-Key</code>):</strong> Rejecting stale writes in SQL is only half the workflow. In your application service, catch <code>OPTIMISTIC_LOCK_CONFLICT</code> and apply a <strong>bounded retry</strong> (e.g., max 2–3 attempts with short jittered backoff) when the command is safe to re-evaluate automatically: reload the latest Aggregate Root, re-run the domain method so invariants are checked against fresh state, and try saving again. If retries run out — or if the user’s decision depends on stale screen totals (such as confirming a booking whose lines or deposit just changed) — return HTTP <strong><code>409 Conflict</code></strong> with the latest state so the client refreshes instead of committing blindly. Pair this with an HTTP <code>Idempotency-Key</code> header on mutating API endpoints so network timeouts and mobile retries return the original result rather than executing <code>addEquipmentLine</code> or <code>recordDeposit</code> twice.</li>
  <li><strong>Most real aggregates are 1 Entity + Value Objects:</strong> Vaughn Vernon observes that in mature DDD systems, the vast majority of Aggregates end up containing just the Root Entity and embedded Value Objects — with no child Entities at all. Never invent child collections just to "look like DDD."</li>
  <li><strong>Negotiating eventual consistency &amp; intermediate states (<code>PENDING_STOCK</code>) with PMs / clients (OJT &amp; outsourcing teams):</strong> When a client insists "stock MUST be deducted synchronously in the exact same transaction as booking confirmation," ask one grounded question: <em>"In the physical lab, what happens if two students walk up for the last oscilloscope at the same second?"</em> Usually the business already has a real-world resolution ("notify the second student and offer a backup unit or waitlist"). Reflect that honestly in the state machine: instead of showing <code>CONFIRMED</code> before Tx 2 finishes, commit Tx 1 in an explicit intermediate state such as <strong><code>PENDING_STOCK</code></strong> (UI shows <em>"Booking received — reserving equipment..."</em>). If Tx 2 is delivered twice, idempotency (<code>appliedBookingIds</code>) safely returns <code>ALREADY_APPLIED</code> and moves the booking to <code>CONFIRMED</code>; if Tx 2 loses the race with <code>INSUFFICIENT_STOCK</code>, a compensating event moves the booking to <code>CANCELLED_OUT_OF_STOCK</code> (or <code>WAITLISTED</code>) and triggers deposit refund/notification — the full Saga choreography we build in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Lesson 9.2</a>.</li>
  <li><strong>PR Review red flags senior reviewers spot in 10 seconds:</strong> (1) <code>prisma.&#36;transaction</code> or <code>@Transactional</code> calling <code>.save()</code> on two different aggregate repositories without an ADR; (2) REST endpoints like <code>PATCH /order-items/:id</code> bypassing the root; (3) unbounded arrays (<code>User.orders[]</code>, <code>LabRoom.bookings[]</code>) on an entity; (4) an Aggregate Root table missing a <code>version</code> column.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] What is an Aggregate and an Aggregate Root in DDD? Why can’t external code modify a child entity directly?</strong><br>
  <em>Model answer:</em> An Aggregate is a cluster of Entities and Value Objects treated as a single consistency boundary for writes, and the Aggregate Root is its sole entry point. External code must never modify a child entity directly (e.g., changing <code>EquipmentReservationLine.quantity</code>) because only the Root sees the full aggregate state needed to verify multi-child invariants like total unit caps, deposit coverage, and lifecycle status.<br>
  <em>Follow-up "why":</em> "Why not just validate those rules in the Express controller before calling Prisma?" → Because background jobs, message consumers, and other endpoints would bypass the controller, and two concurrent requests could still slip past separate checks without root-level version locking.<br>
  <em>Common mistake:</em> Describing an Aggregate as "any parent class with a <code>List</code> of children" without mentioning transactional invariants or root-only encapsulation.</li>

  <li><strong>[Fresher / 1–2 years] Why does Vaughn Vernon recommend referencing other Aggregates by ID instead of direct object references?</strong><br>
  <em>Model answer:</em> ID references make Aggregates smaller (no giant object graph loaded into RAM), prevent ORM lazy-loading N+1 storms, make it obvious where one transactional boundary ends and another begins so developers don’t accidentally mutate two Aggregates in one transaction, and allow splitting Aggregates across microservices later without rewriting the domain model.<br>
  <em>Follow-up "why":</em> "Then how do I display the student’s name and equipment title on the booking detail page?" → Use a dedicated read query (a SQL <code>JOIN</code> or a denormalized read model/projection) for queries; keep ID-only Aggregates strictly for write commands.<br>
  <em>Common mistake:</em> Thinking ID-only references mean you must make 5 separate sequential database queries in a loop to render a read screen.</li>

  <li><strong>[Mid / 2–3 years] Explain Vernon’s rule "modify one aggregate per transaction." How do you handle confirming a <code>LabBooking</code> and reserving <code>EquipmentStock</code>?</strong><br>
  <em>Model answer:</em> Modifying one aggregate per transaction keeps database locks small, prevents cross-aggregate deadlock cycles, and scales cleanly. In Transaction 1, confirm <code>LabBooking</code> and persist a <code>BookingConfirmed</code> domain event/outbox record atomically; in Transaction 2, an asynchronous handler loads <code>EquipmentStock</code>, checks idempotency (<code>appliedBookingIds</code>), reserves the units, and commits. If stock ran out in the meantime, emit a compensating event to cancel/refund or waitlist the booking.<br>
  <em>Follow-up "why":</em> "Is there EVER a valid case to update two aggregates in one transaction?" → Rarely, yes. In <em>Implementing Domain-Driven Design</em>, Vernon notes practical reasons teams sometimes break Rule 4 — UI convenience, lack of messaging/async infrastructure, strict global/business transaction requirements, or query performance — while still recommending single-aggregate transactions as the default. When making an exception, verify this course’s four ADR guardrails: same Bounded Context and database, very low write contention, strict business prohibition against eventual delay, and deterministic lock order.<br>
  <em>Common mistake:</em> Updating <code>LabBooking</code> in DB, committing, and then publishing a Kafka/Redis event without an outbox — which risks losing the event if the process crashes right between commit and publish (covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a>).</li>

  <li><strong>[Senior / 3+ years] If <code>LabRoom</code> shouldn’t hold all its bookings as one giant Aggregate, how do you enforce "no two bookings overlap in room AL-B204"?</strong><br>
  <em>Model answer:</em> That is a set-based invariant. Instead of a giant <code>LabRoom</code> God Aggregate, either (1) slice the Aggregate by time window into <code>RoomDaySchedule(roomCode, dayKey)</code> which holds only ~5–8 slots for one room on one day so contention stays tiny and overlap checks run cleanly in domain code, or (2) keep <code>LabBooking</code> independent and enforce non-overlap in PostgreSQL via <code>CREATE EXTENSION btree_gist;</code> plus an <code>EXCLUDE USING gist (room_code WITH =, tstzrange(slot_start, slot_end, '[)') WITH &amp;&amp;) WHERE (status = 'CONFIRMED')</code> constraint.<br>
  <em>Follow-up "why":</em> "What trade-off differs between <code>RoomDaySchedule</code> and a PostgreSQL exclusion constraint?" → <code>RoomDaySchedule</code> keeps the rule database-independent and unit-testable in milliseconds, but <strong>struggles with cross-midnight slots</strong> (keying by <code>(roomCode, dayKey)</code> puts an overnight slot across two keys, so overlaps can slip through unless you split or lock both days). By contrast, <code>EXCLUDE USING gist</code> over <code>tstzrange</code> <strong>handles cross-midnight slots naturally</strong> and pushes overlap checks straight to PostgreSQL’s index engine with zero aggregate-loading overhead.<br>
  <em>Common mistake:</em> Checking overlap with a plain <code>SELECT COUNT(*)</code> in Node.js without a root lock or DB constraint — which fails immediately under two concurrent requests!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run all four Node.js demos in <code>chay/swarch-7-2-aggregate/</code> (<code>01-god-aggregate-vs-small-aggregate.ts</code>, <code>02-one-tx-per-aggregate-sqlite.ts</code>, <code>03-aggregate-fitness-auditor.ts</code>, and <code>node --test chay/swarch-7-2-aggregate/04-aggregate.test.ts</code>) and confirm all 5 tests pass and the auditor prints <code>Verdict: PASS | violations=0</code> on <code>src/</code>.</li>
  <li>Open <code>chay/swarch-7-2-aggregate/src/lab-booking-aggregate.ts</code> and add a root-guarded method <code>removeEquipmentLine(lineId: string): void</code>. It must call <code>this.assertDraft('remove equipment')</code>, throw <code>new DomainError('LINE_NOT_FOUND', ...)</code> if <code>lineId</code> does not exist, and remove the line otherwise (updating <code>totalEquipmentUnits()</code> and <code>requiredDeposit()</code> automatically).</li>
  <li>Open <code>chay/swarch-7-2-aggregate/src/room-day-schedule-aggregate.ts</code> and add <code>releaseSlot(bookingId: BookingId): void</code> so cancelling a booking frees its slot on that day (throwing <code>DomainError('SLOT_NOT_FOUND', ...)</code> if missing).</li>
  <li>Add a 6th test in <code>chay/swarch-7-2-aggregate/04-aggregate.test.ts</code> proving that: (a) <code>removeEquipmentLine()</code> succeeds in <code>DRAFT</code> and lowers <code>requiredDeposit()</code>, (b) <code>removeEquipmentLine()</code> throws <code>BOOKING_NOT_MODIFIABLE</code> after <code>confirm()</code>, and (c) after <code>RoomDaySchedule.releaseSlot()</code>, a second booking can reserve the freed time slot cleanly.</li>
</ol>
<p><strong>Done when:</strong> <code>node chay/swarch-7-2-aggregate/03-aggregate-fitness-auditor.ts</code> still prints <code>Verdict: PASS | violations=0</code> for <code>src (clean LabFlow aggregates)</code>, and <code>node --test chay/swarch-7-2-aggregate/04-aggregate.test.ts</code> prints <code>pass 6</code> / <code>fail 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Aggregate</span><span class="v">A cluster of Entities and Value Objects treated as one atomic consistency boundary for data changes.</span></div>
  <div class="kv"><span class="k">Aggregate Root</span><span class="v">The single Entity acting as the sole gatekeeper through which external code may mutate anything inside the Aggregate.</span></div>
  <div class="kv"><span class="k">True Business Invariant</span><span class="v">A domain rule that must hold immediately at the end of every transaction without even a brief violation.</span></div>
  <div class="kv"><span class="k">God Aggregate</span><span class="v">An anti-pattern where an Aggregate absorbs unbounded child collections (e.g., all bookings of a room), causing memory bloat and lock collisions.</span></div>
  <div class="kv"><span class="k">Reference by Identity</span><span class="v">Linking to external Aggregates strictly via typed ID Value Objects (<code>StudentId</code>, <code>EquipmentAssetId</code>) instead of live object references.</span></div>
  <div class="kv"><span class="k">Optimistic Concurrency (<code>version</code>)</span><span class="v">Checking <code>WHERE id = ? AND version = ?</code> on save so concurrent modifications cannot silently overwrite each other or bypass invariants.</span></div>
  <div class="kv"><span class="k">Eventual Consistency</span><span class="v">Propagating changes across different Aggregate boundaries asynchronously via events/handoffs so each transaction touches only one Aggregate.</span></div>
  <div class="kv"><span class="k">Set-Based Invariant</span><span class="v">A rule spanning multiple peer records (e.g., no overlapping bookings in one room), solved via time-windowed Aggregates or DB exclusion constraints.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>An <strong>Aggregate</strong> is a write-consistency boundary — not a UI data container — and its <strong>Aggregate Root</strong> is the sole door for mutating owned child entities and protecting true business invariants.</li>
  <li>Follow <strong>Vaughn Vernon’s four rules</strong> (2011 / 2013): protect true invariants inside consistency boundaries, design small aggregates, reference external aggregates by ID only, and update one aggregate per transaction using eventual consistency outside.</li>
  <li>Pair root-level invariants with an <strong>optimistic concurrency <code>version</code> guard</strong> so parallel requests (double-tab attacks) cannot slip past in-memory checks, and never expose direct write endpoints on child tables.</li>
  <li>Handle set-based invariants like room non-overlap without God Aggregates by slicing into a tiny time-windowed root (<code>RoomDaySchedule</code>) or enforcing a PostgreSQL <code>EXCLUDE USING gist</code> constraint.</li>
  <li>Keep ORM relations (<code>@OneToMany</code> / Prisma nested writes) strictly <em>inside</em> an Aggregate boundary; use plain ID Value Objects across boundaries and lock the standard in <code>ADR-0043</code>.</li>
  <li>Next, in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">Lesson 7.3 — Repositories, Domain Services &amp; Application Services</a>, you will see why Repositories exist <em>per Aggregate Root</em> (never per table), followed by <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Lesson 7.4 — Domain Events</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Lesson 7.5 — Anemic Model &amp; JPA Pitfalls</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Lesson 9.2 — Designing Sagas</a>. Track your progress at <a href="/roadmap/software-architect">/roadmap/software-architect</a> and <a href="/roadmap/backend">/roadmap/backend</a>.</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Official MADR templates used to document ADR-0043 and any deliberate multi-aggregate transaction exception.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for native TypeScript execution, <code>node:sqlite</code> (Demo 2), and <code>node:test</code> (Demo 4) used throughout this lesson.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for transactions, concurrency control, and <code>EXCLUDE USING gist</code> range constraints for set-based invariants.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Architecture Testing for Java</span><span class="lc-sub">Automate aggregate boundary checks in Spring Boot CI so external code cannot bypass Aggregate Roots.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📬</span>
  <span class="lc-body"><span class="lc-title">Transactional Outbox Pattern (microservices.io)</span><span class="lc-sub">Chris Richardson’s reference on pairing single-aggregate commits with reliable asynchronous event handoffs (Vernon’s Rule 4).</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Design Patterns</span><span class="lc-sub">Official catalog covering eventual consistency, compensating transactions, and clean domain boundaries.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · Domain-Driven Design chiến thuật</span>
<h2>Aggregate và bất biến: bảo vệ luật nghiệp vụ mà không khoá cứng cả cơ sở dữ liệu</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Bài 7.1</a>, bạn đã dựng các Value Object bất biến tự kiểm tra (<code>Money</code>, <code>TimeSlot</code>, <code>LabRoomCode</code>) và Entity theo dõi định danh (<code>LabBooking</code>). Luật trên từng đối tượng riêng lẻ giờ đã an toàn — nhưng luật nghiệp vụ thật thường trải rộng trên <em>nhiều</em> đối tượng cùng lúc: "tổng số thiết bị mượn trong một phiếu không quá 5 món", "tiền cọc phải phủ đủ tiền phòng cộng tất cả thiết bị đã chọn trước khi xác nhận", và "đã xác nhận rồi thì cấm thêm bớt". Gom bừa mọi thứ vào một lớp khổng lồ sẽ biến cơ sở dữ liệu thành nút cổ chai tranh chấp khoá; tách rời không ranh giới thì request song song sẽ xé nát luật nghiệp vụ. Bài này dạy <strong>Aggregate (Cụm nhất quán)</strong> và <strong>bốn quy tắc thiết kế Aggregate của Vaughn Vernon</strong> để ranh giới nhất quán của bạn vừa nhỏ, vừa chắc, vừa nhanh dưới tải đồng thời thật.</p>

<div class="callout ok"><p>↪ <strong>Đã học trên nền tảng ở</strong> (nhắc nhanh nền tảng — bài này KHÔNG giảng lại cơ chế khoá SQL hay cú pháp transaction của ORM):</p>
<ul>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 · Bài 7.2 — Kiến trúc hiện đại</a>: giới thiệu ngắn gọn Aggregate là cụm entity (như <code>Order</code> và <code>OrderItem</code>) đặt dưới một root.</li>
  <li><a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">PostgreSQL · Bài 11.1 — Giao dịch</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">Bài 11.4 — Khoá dòng, lost update và deadlock</a>: đã dạy tính nguyên tử ACID, khoá dòng, mất cập nhật và vòng lặp khoá chết (deadlock).</li>
  <li><a href="/courses/prisma-orm/learn?lessonSlug=pr-7-1-hai-dang">Prisma ORM · Bài 7.1 — Hai dạng <code>&#36;transaction</code></a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-6-5-transaction">Spring Boot · Bài 6.5 — Giao dịch với <code>@Transactional</code></a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-7-5-khoa-lac-quan">Bài 7.5 — Khoá lạc quan và bi quan</a>: đã dạy cơ chế giao dịch và khoá theo phiên bản trong Node.js và Spring Boot.</li>
</ul>
<p>Bài này đi sâu trọn vẹn vào <strong>thiết kế Aggregate chiến thuật</strong>: tách bạch <em>bất biến nhất quán tức thời (true invariant)</em> với quy tắc tiện lợi, áp dụng đủ bốn quy tắc của Vaughn Vernon (bảo vệ bất biến thật trong ranh giới nhất quán, thiết kế aggregate nhỏ, tham chiếu aggregate khác chỉ bằng ID, và cập nhật aggregate khác bằng nhất quán cuối cùng — một giao dịch sửa một aggregate), giải bài toán đặt trùng phòng theo tập hợp mà không đẻ ra "Aggregate Chúa Trời" (God Aggregate), chạy chứng minh thật trên TypeScript/Node.js + <code>node:sqlite</code> + OpenJDK 21, tự động kiểm ranh giới trong CI, và chốt thiết kế trong <strong>ADR-0043</strong>.</p></div>

<h3>1. Aggregate và bất biến thật: hộp niêm phong chỉ mở qua một cửa</h3>
<p>Trong cuốn <em>Domain-Driven Design</em> (2003), Eric Evans định nghĩa <strong>Aggregate (Cụm nhất quán)</strong> là một nhóm các Entity và Value Object liên kết chặt với nhau, được xem như <strong>một đơn vị duy nhất khi thay đổi dữ liệu</strong>. Mỗi Aggregate có đúng một <strong>Aggregate Root (Gốc cụm)</strong> — là Entity duy nhất mà code bên ngoài được phép giữ tham chiếu hoặc gọi lệnh lên nó. Mọi Entity con bên trong ranh giới (chẳng hạn từng dòng thiết bị mượn trong một phiếu đặt phòng lab) chỉ được tạo, sửa hay xoá <em>đi qua</em> Aggregate Root.</p>

<p><strong>Liên tưởng đời thường — Hộp niêm phong phòng lab chỉ mở qua một cửa:</strong> Hãy hình dung kho thiết bị điện tử ở FPTU. Bộ thiết bị của mỗi phiếu đặt phòng được đựng trong một thùng nhựa niêm phong có đúng một chốt khoá do kỹ thuật viên phòng lab giữ chìa. Bạn không thể khoét vách hông thùng để nhét thêm 3 máy hiện sóng sau khi kỹ thuật viên đã kiểm phiếu cọc và bấm khoá nắp. Mọi thao tác thêm hay bớt thiết bị đều bắt buộc đi qua đúng một cửa — chính là <strong>Aggregate Root</strong> — để kiểm tra lại tổng số món và số tiền cọc trước khi chốt nắp. Nếu ai đó khoét một lỗ bên hông thùng (tức viết một API sửa thẳng bảng con trong SQL), sổ kho và tiền cọc lập tức lệch nhau.</p>

<p><strong>Thế nào là bất biến thật (true business invariant) — và thế nào KHÔNG phải?</strong> <strong>Invariant (Bất biến nghiệp vụ)</strong> là luật nghiệp vụ <em>phải luôn luôn đúng</em> tại thời điểm kết thúc mọi giao dịch — không được phép sai lệch dù chỉ một mili-giây. Người mới học rất hay trộn lẫn hai loại quy tắc hoàn toàn khác nhau:</p>

<table>
  <thead>
    <tr>
      <th>Câu hỏi kiểm tra</th>
      <th>Bất biến tức thời thật (nằm TRONG 1 Aggregate)</th>
      <th>Quy tắc nhất quán cuối cùng / tiện lợi (GIỮA các Aggregate)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Nghiệp vụ có chấp nhận trễ 1 giây không?</strong></td>
      <td><strong>Không.</strong> Sai lệch dù chỉ thoáng qua là lập tức vỡ quy tắc tiền bạc hoặc an toàn phòng lab.</td>
      <td><strong>Có.</strong> Trễ vài mili-giây tới vài giây vẫn chấp nhận được, và va chạm hiếm gặp có hướng xử lý bù sau.</td>
    </tr>
    <tr>
      <td><strong>Ví dụ trong LabFlow AI</strong></td>
      <td><code>LabBooking</code>: tổng thiết bị mượn &lt;= 5 món; thiết bị chuẩn đo (hiệu chuẩn) tối đa &lt;= 2 chiếc/loại; <code>paidDeposit &gt;= requiredDeposit()</code> trước khi <code>CONFIRMED</code>; đã <code>CONFIRMED</code> thì cấm thêm bớt dòng.</td>
      <td>Cập nhật số tồn khả dụng của <code>EquipmentStock</code> trên bảng điều khiển kho, gửi email cho giảng viên hướng dẫn, hoặc cộng điểm thống kê lượt dùng học kỳ của sinh viên.</td>
    </tr>
    <tr>
      <td><strong>Cơ chế bảo đảm</strong></td>
      <td>Ép kiểm đồng bộ ngay trong Aggregate Root và commit nguyên tử trong <strong>một giao dịch CSDL cục bộ</strong> kèm kiểm tra phiên bản (optimistic version).</td>
      <td>Lan truyền bất đồng bộ qua <strong>Domain Event (Sự kiện miền)</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Bài 7.4</a>) hoặc <strong>Outbox / Saga</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Bài 9.2</a>).</td>
    </tr>
  </tbody>
</table>

<p>Nhìn vào giải phẫu đầy đủ của ranh giới Aggregate <code>LabBooking</code> trong LabFlow AI:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Người gác cửa (Root)</span><span class="lz-v"><strong><code>LabBooking</code></strong> — giữ <code>BookingId</code> bất biến, trạng thái vòng đời <code>status</code>, bộ đếm <code>version</code> chống ghi đè đồng thời, và các phương thức ra lệnh (<code>addEquipmentLine</code>, <code>recordDeposit</code>, <code>confirm</code>, <code>cancel</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Thực thể con sở hữu</span><span class="lz-v">Mảng riêng tư <strong><code>EquipmentReservationLine[]</code></strong> — chỉ tồn tại bên trong <code>LabBooking</code>, bị xoá theo khi phiếu bị xoá, và chỉ lộ ra ngoài dưới dạng bản chụp đóng băng chỉ đọc (trong TS đóng băng cả mảng ngoài lẫn từng đối tượng view bên trong; trong Java 21 dùng <code>List.copyOf</code> trên các <code>record</code> bất biến).</span></div>
  <div class="lz-layer"><span class="lz-k">VO lưu nhúng</span><span class="lz-v"><code>TimeSlot</code>, <code>Money</code> (<code>roomBaseDeposit</code>, <code>paidDeposit</code>) — các Value Object bất biến từ <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Bài 7.1</a> được trải phẳng thành cột ngay trên bảng <code>lab_bookings</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tham chiếu ID ngoài</span><span class="lz-v"><code>studentId: StudentId</code>, <code>roomCode: LabRoomCode</code>, và <code>assetId: EquipmentAssetId</code> trên từng dòng — tuyệt đối chỉ là <strong>Value Object mã định danh</strong>, KHÔNG bao giờ trỏ thẳng tới đối tượng <code>Student</code>, <code>FacilityRoom</code> hay <code>EquipmentStock</code>.</span></div>
</div>

<div class="note-ct"><strong>Sự cố thật trên cuongthai.com (19–20/08/2026 — phép so sánh về một cửa kiểm bất biến):</strong> Trong đợt phát hành app desktop, nhiều phiên làm việc cùng bấm phát hành đồng thời. Nguyên nhân thật nằm ở quy trình phát hành thiếu chốt chống chạy trùng (cấu hình <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn</em> lượt trùng), không phải lỗi mô hình miền DDD — nhưng đây là phép so sánh trực quan cho <strong>cùng kiểu lỗi</strong>: nhiều bên cùng ghi vào một trạng thái chung mà không có một cửa duy nhất kiểm bất biến nguyên tử. Hậu quả là kho mã tăng số phiên bản tới <strong>11 lần trong 4,5 giờ</strong>: có phiên bản tăng rồi không bao giờ được công bố, lại có phiên bản bị dựng hai lượt chồng lên cùng một bản phát hành. Cách sửa đi theo cùng nguyên tắc một cửa kiểm: gom phát hành về một script duy nhất kiểm "không có lượt dựng nào đang chạy" và "số phiên bản chưa từng công bố", cộng thêm một chốt chặn thứ hai ngay trong workflow để cấm dựng đè bản đã công bố.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thiết kế Aggregate theo màn hình giao diện thay vì theo bất biến ghi.</strong> Màn hình web hiển thị tên phòng lab, 50 phiếu đặt sắp tới, họ tên và ảnh đại diện từng sinh viên, kèm số máy hiện sóng còn lại trong kho. Lập trình viên liền nhét cả <code>FacilityRoom</code>, <code>LabBooking[]</code>, <code>Student</code> và <code>EquipmentStock</code> vào chung một cụm đối tượng khổng lồ cho "1 câu query nạp xong cả trang". Đó là nhầm lẫn giữa <em>gom dữ liệu để đọc</em> với <em>ranh giới nhất quán để ghi</em>. <strong>Cách tránh:</strong> Aggregate chỉ sinh ra để bảo vệ <strong>bất biến lúc ghi</strong>. Còn màn hình đọc thì cứ viết câu SQL <code>JOIN</code> phẳng hoặc mô hình đọc riêng (ta đi sâu tách đọc/ghi với CQRS ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Bài 9.4</a>).</p></div>

<h3>2. Bốn quy tắc thiết kế Aggregate của Vaughn Vernon (2011 / 2013)</h3>
<p>Trong loạt bài kinh điển gồm 3 phần <em>"Effective Aggregate Design"</em> (2011) và cuốn sách <em>Implementing Domain-Driven Design</em> (2013), Vaughn Vernon chỉ ra rằng lý do phổ biến nhất khiến các đội áp dụng DDD thất bại là bê nguyên biểu đồ lớp UML vẽ thành những Aggregate khổng lồ. Ông cô đọng kinh nghiệm thực chiến thành <strong>bốn quy tắc thiết kế Aggregate</strong> đến nay vẫn là chuẩn mực của ngành:</p>

<ol>
  <li><strong>Quy tắc 1 — Bảo vệ bất biến thật trong ranh giới nhất quán (Protect true invariants inside consistency boundaries):</strong> Chỉ đưa vào trong một Aggregate <em>đúng những</em> Entity và Value Object bắt buộc phải đổi cùng lúc ngay lập tức để giữ bất biến nghiệp vụ. Mọi thao tác ghi phải đi qua Aggregate Root để không đường nào lách luật được.</li>
  <li><strong>Quy tắc 2 — Thiết kế Aggregate nhỏ (Design small aggregates):</strong> Giữ mỗi Aggregate nhỏ nhất có thể — lý tưởng nhất là chỉ gồm Root Entity cộng các Value Object nhúng, và chỉ kèm danh sách con có kích thước nhỏ, có trần rõ ràng (như <code>LabBooking</code> tối đa 5 dòng thiết bị). Tuyệt đối không nhét danh sách phình vô hạn (như toàn bộ phiếu đặt của một phòng lab, hay toàn bộ đơn hàng của một khách hàng) vào bên trong Aggregate!</li>
  <li><strong>Quy tắc 3 — Tham chiếu Aggregate khác chỉ bằng ID (Reference other aggregates by identity):</strong> Không giữ con trỏ đối tượng trực tiếp trong RAM (hoặc quan hệ <code>@ManyToOne</code> / Prisma relation để xuyên qua khi ghi) tới Aggregate Root khác. Thay vào đó, chỉ lưu Value Object định danh có kiểu chặt (<code>StudentId</code>, <code>LabRoomCode</code>, <code>EquipmentAssetId</code>).</li>
  <li><strong>Quy tắc 4 — Cập nhật Aggregate khác bằng nhất quán cuối cùng: một giao dịch chỉ sửa một Aggregate (Update other aggregates using eventual consistency):</strong> Mỗi giao dịch CSDL chỉ nên sửa đổi <strong>tối đa một thực thể Aggregate</strong>. Nếu xác nhận <code>LabBooking</code> cần trừ tồn kho trong <code>EquipmentStock</code>, hãy commit <code>LabBooking</code> cùng bản ghi sự kiện/bàn giao trong Giao dịch 1, rồi cập nhật <code>EquipmentStock</code> bất đồng bộ ở Giao dịch 2.</li>
</ol>

<p><strong>Ánh xạ bốn quy tắc của Vernon lên hệ thống LabFlow AI:</strong></p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">Q1+Q2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Aggregate 1: <code>LabBooking</code> (Root nhỏ + Dòng con sở hữu)</div>
      <div class="lz-nsub">Sở hữu &lt;= 5 dòng <code>EquipmentReservationLine</code>. Giữ trần tổng món, trần thiết bị chuẩn đo, đủ cọc trước khi xác nhận và khoá vòng đời sau <code>CONFIRMED</code>. Có <code>version</code> riêng.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">Q2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Aggregate 2: <code>RoomDaySchedule</code> (Root cắt theo khung ngày)</div>
      <div class="lz-nsub">Khoá theo <code>(roomCode, YYYY-MM-DD)</code> — chỉ giữ khoảng 5–8 ca của MỘT phòng trong MỘT ngày. Bảo vệ bất biến không trùng giờ mà KHÔNG cần "Aggregate Chúa Trời" <code>LabRoom</code> chứa 4.000 phiếu!</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">Q3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Liên kết xuyên ranh giới chỉ bằng ID</div>
      <div class="lz-nsub"><code>LabBooking</code> chỉ giữ <code>studentId</code>, <code>roomCode</code> và <code>assetId</code> — không giữ đối tượng <code>Student</code> hay <code>EquipmentStock</code> sống. Không dính bão lazy-loading; sau này tách dịch vụ rất gọn.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">Q4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Aggregate 3: <code>EquipmentStock</code> (Cập nhật ở Giao dịch 2)</div>
      <div class="lz-nsub">Xử lý sự kiện <code>BookingConfirmed</code> trong giao dịch riêng, kiểm <code>appliedBookingIds</code> chống trừ trùng (idempotent), rồi tăng <code>reservedUnits</code> với chốt <code>version</code> riêng.</div>
    </div>
  </div>
</div>

<p><strong>Vì sao "God Aggregate" (Aggregate Chúa Trời kiểu <code>FatLabRoom</code>) gãy đổ ngoài thực tế:</strong> Hãy đặt mô hình nhét 500–4.000 phiếu đặt vào chung một Aggregate <code>LabRoom</code> cạnh mô hình tách nhỏ theo Vernon:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>God Aggregate (<code>FatLabRoom</code> ôm toàn bộ phiếu đặt)</th>
      <th>Aggregate nhỏ kiểu Vernon (<code>LabBooking</code> + <code>RoomDaySchedule</code> + <code>EquipmentStock</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>RAM nạp mỗi lần ghi</strong></td>
      <td>Phải nạp hàng trăm tới hàng nghìn phiếu cũ lẫn mới của <code>AL-B204</code> chỉ để xác nhận 1 phiếu.</td>
      <td>Chỉ nạp đúng 1 <code>LabBooking</code> + tối đa 5 dòng thiết bị (kích thước nhỏ, cố định).</td>
    </tr>
    <tr>
      <td><strong>Tranh chấp khoá ghi (Contention)</strong></td>
      <td><strong>Nghiêm trọng:</strong> Sinh viên A xác nhận lịch Thứ Hai lại đụng khoá <code>LabRoom.version</code> làm hỏng lệnh huỷ lịch Thứ Sáu của Sinh viên B!</td>
      <td><strong>Tối thiểu:</strong> Hai <code>LabBooking</code> khác ID không bao giờ đụng nhau; ngay cả <code>RoomDaySchedule</code> cũng chỉ dùng chung khoá trong đúng cùng 1 phòng + cùng 1 ngày.</td>
    </tr>
    <tr>
      <td><strong>Nguy cơ Deadlock</strong></td>
      <td>Cao — giao dịch dài đụng hàng loạt bảng con theo thứ tự khó đoán.</td>
      <td>Gần bằng không — mỗi giao dịch chỉ khoá ngắn trên đúng 1 gốc cụm nhỏ.</td>
    </tr>
    <tr>
      <td><strong>Khả năng tách dịch vụ sau này</strong></td>
      <td>Rất đau — con trỏ đối tượng dán chặt Lịch phòng, Cơ sở vật chất và Kho thiết bị thành một cục.</td>
      <td>Sạch sẽ — tham chiếu ID + sự kiện chạy giống hệt nhau trong modular monolith lẫn microservices.</td>
    </tr>
  </tbody>
</table>

<p><strong>Giải bài toán kinh điển về bất biến trên tập hợp (set-based invariant — "cấm đặt trùng giờ cùng phòng AL-B204"):</strong> Một bạn học kỹ sẽ hỏi ngay: <em>"Khoan đã! Nếu <code>LabBooking</code> là một Aggregate nhỏ riêng lẻ và KHÔNG chứa các phiếu khác của phòng <code>AL-B204</code>, thì làm sao chặn hai sinh viên đặt trùng phòng <code>AL-B204</code> lúc 08:00–10:00 Thứ Hai cùng lúc?"</em> Đây là bài toán <strong>bất biến tập hợp (set-based invariant)</strong>, và kỹ sư kinh nghiệm chọn một trong hai cách sạch sau thay vì quay lại làm God Aggregate <code>LabRoom</code>:</p>
<ul>
  <li><strong>Cách A — Aggregate nhỏ cắt theo cửa sổ thời gian (<code>RoomDaySchedule</code>):</strong> Thay vì một Aggregate <code>LabRoom</code> ôm cả lịch sử nhiều năm, ta cắt ranh giới nhất quán xuống đúng cặp <code>(roomCode, dayKey)</code> (ví dụ <code>AL-B204::2026-12-16</code>). Một phòng trong một ngày chỉ có khoảng 5–8 ca 2 tiếng, nên nạp cực nhanh, lịch Thứ Hai không bao giờ chặn lịch Thứ Sáu, và <code>RoomDaySchedule.reserveSlot()</code> tự kiểm tra <code>slot.overlaps()</code> thuần trong code miền (được kiểm thử chạy thật ở Demo 4!).</li>
  <li><strong>Cách B — Ràng buộc loại trừ ở tầng CSDL (Database Exclusion Constraint):</strong> Giữ <code>LabBooking</code> độc lập nhỏ gọn, và đặt ràng buộc loại trừ trong PostgreSQL. Vì GiST mặc định không có lớp toán tử so sánh bằng (<code>WITH =</code>) cho cột <code>text</code>/<code>varchar</code> như <code>room_code</code>, bạn bắt buộc bật extension trước bằng <code>CREATE EXTENSION IF NOT EXISTS btree_gist;</code>, rồi mới khai báo <code>EXCLUDE USING gist (room_code WITH =, tstzrange(slot_start, slot_end, '[)') WITH &amp;&amp;) WHERE (status = 'CONFIRMED')</code>. Lưu ý rằng điều kiện lọc <code>WHERE (status = 'CONFIRMED')</code> khiến ràng buộc loại trừ chỉ có hiệu lực trên các dòng thoả <code>status = 'CONFIRMED'</code> (phiếu <code>DRAFT</code> hoặc <code>CANCELLED</code> không chặn nhau). Khi đó chính động cơ chỉ mục PostgreSQL chặn tuyệt đối trùng giờ mà không phải nạp phiếu nào khác lên RAM của Node.js!</li>
</ul>

<p><strong>Khi nào ngoại lệ hiếm hoi của Quy tắc 4 được chấp nhận?</strong> Trong cuốn <em>Implementing Domain-Driven Design</em> (2013), Vernon nêu các lý do thực tế khiến một số đội phải phá quy tắc một giao dịch một Aggregate — trong đó có <strong>tiện cho giao diện người dùng (UI)</strong>, <strong>thiếu cơ chế kỹ thuật</strong> (chưa có hệ thống messaging/worker bất đồng bộ), <strong>ràng buộc giao dịch toàn cục / yêu cầu nghiệp vụ cứng</strong>, và <strong>hiệu năng truy vấn</strong> — tuy nhiên ông vẫn khuyên tuân theo Quy tắc 4 làm mặc định. Khi đội buộc phải cân nhắc ngoại lệ, hãy kiểm đủ bốn <strong>tiêu chí kỹ thuật của khoá học</strong> sau và ghi rõ vào một <strong>ADR</strong> (tuyệt đối không biến thành thói quen mặc định): (1) mức tranh chấp ghi đồng thời trên hai Aggregate đó rất thấp, (2) cả hai nằm chung <strong>một Bounded Context và chung một CSDL</strong> do cùng một đội quản lý, (3) bên nghiệp vụ cấm tuyệt đối độ trễ nhất quán cuối cùng, và (4) thứ tự lấy khoá luôn cố định (ví dụ sắp tăng dần theo ID) để không tạo deadlock.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa nhiều Aggregate trong cùng một khối <code>&#36;transaction</code> / <code>@Transactional</code> "cho chắc ăn".</strong> Giả sử Giao dịch 1 cập nhật <code>LabBooking #1</code> rồi tới <code>EquipmentStock EQ-OSC-01</code>, còn Giao dịch 2 cập nhật <code>EquipmentStock EQ-OSC-01</code> rồi quay lại <code>LabBooking #1</code> (hoặc khoá 2 thiết bị theo thứ tự ngược nhau). Khi có tải, PostgreSQL dính ngay <strong>deadlock (khoá chết)</strong> và huỷ bỏ một giao dịch; chưa kể bất kỳ tác vụ chậm nào chen vào trong giao dịch lớn đó đều giữ khoá cả hai miền cùng lúc. <strong>Cách tránh:</strong> Mặc định tuân thủ Quy tắc 4 — mỗi giao dịch chỉ sửa đúng một Aggregate, lưu bản ghi sự kiện/bàn giao ngay trong giao dịch cục bộ đó, rồi cập nhật Aggregate thứ hai bất đồng bộ với bộ xử lý idempotent (chống xử lý trùng).</p></div>

<h3>3. "Nếu… thì sao?" và Góc kẻ xấu: vượt bất biến bằng race condition và cửa hậu</h3>
<p>Bất biến viết bằng TypeScript hay Java chỉ bảo vệ được hệ thống khi <em>mọi</em> đường ghi đều đi qua Aggregate Root VÀ các request song song không thể âm thầm ghi đè lẫn nhau. Hãy đi qua ba tình huống sự cố và lợi dụng lỗ hổng cực kỳ thực tế:</p>

<ul>
  <li><strong>Tình huống 1 — Tấn công mở 2 tab / bắn request song song (Race Condition):</strong> Phiếu <code>BKG-20261215-0001</code> đang có 2 máy hiện sóng (trần tối đa là 5 thiết bị). Một sinh viên láu cá mở 2 tab trình duyệt — hoặc bắn 2 lệnh <code>curl</code> song song — mỗi lệnh thêm 3 đồng hồ vạn năng. Cả hai request cùng đọc <code>LabBooking</code> ở <code>version = 1</code>, cả hai cùng tính trong RAM thấy <code>2 + 3 = 5 &lt;= 5</code>, nên cả hai đều vượt qua chốt kiểm trong bộ nhớ! Nếu không có chốt kiểm phiên bản lạc quan (optimistic concurrency) trên Aggregate Root (<code>UPDATE lab_bookings SET ... version = 2 WHERE id = ? AND version = 1</code>), cả hai đều commit thành công và phiếu âm thầm chứa tới <strong>8 thiết bị</strong>. Có chốt <code>version</code>, Tab 1 commit (<code>version 1 → 2</code>), còn Tab 2 cập nhật được <code>0 dòng</code> → bị đá văng bằng <strong><code>OPTIMISTIC_LOCK_CONFLICT</code></strong> (HTTP 409 Conflict)!</li>
  <li><strong>Tình huống 2 — Cửa hậu API sửa thẳng bảng con (Vượt bất biến / Thiếu kiểm quyền nghiệp vụ):</strong> Một lập trình viên làm gấp mở thêm endpoint <code>PATCH /api/booking-lines/:lineId</code> gọi thẳng <code>prisma.bookingEquipmentLine.update({ where: { lineId }, data: { quantity: req.body.quantity } })</code>. Kẻ xấu tạo phiếu mượn 1 máy hiện sóng, đóng cọc 150.000 VND, xác nhận phiếu (<code>CONFIRMED</code>), rồi gửi thẳng <code>PATCH /api/booking-lines/L1</code> với <code>{"quantity": 10}</code>. Vì endpoint này đi vòng qua Aggregate Root <code>LabBooking</code>, cả luật trần 5 món, luật trần 2 máy chuẩn đo, luật đủ tiền cọc lẫn khoá trạng thái <code>CONFIRMED</code> đều bị vô hiệu hoá hoàn toàn! Lưu ý phân biệt rõ: tự sửa dòng con trên phiếu của mình bằng cách đi vòng qua Root là lỗi <strong>vượt bất biến / thiếu kiểm quyền nghiệp vụ</strong>, không phải IDOR; chỉ khi endpoint đó quên kiểm quyền sở hữu để kẻ xấu đổi <code>:lineId</code> sang sửa dòng thuộc phiếu của sinh viên khác thì mới phát sinh thêm lỗi <strong>IDOR</strong> cộng thêm. <strong>Cách phòng:</strong> Tuyệt đối không tạo endpoint ghi hoặc phương thức repository ghi trực tiếp cho bảng con. Mọi sửa đổi lên dòng con bắt buộc nạp Aggregate Root, kiểm quyền sở hữu, gọi phương thức nghiệp vụ trên Root, rồi lưu Root kèm kiểm tra <code>version</code>.</li>
  <li><strong>Tình huống 3 — Nếu worker bất đồng bộ sập giữa chừng (Giao trùng sự kiện hoặc kho vừa hết hàng)?</strong> Giả sử Giao dịch 1 xác nhận <code>LabBooking</code> và ghi dòng bàn giao <code>BookingConfirmed</code>. Worker chạy Giao dịch 2 trừ 2 máy hiện sóng trong <code>EquipmentStock</code>, commit xong Giao dịch 2 thì tiến trình bị sập <em>trước khi</em> kịp đánh dấu dòng bàn giao là <code>PROCESSED</code>. Khi khởi động lại, worker giao lại <code>BookingConfirmed</code> lần hai. Nhờ <code>EquipmentStock</code> lưu tập <code>appliedBookingIds</code> ngay trong ranh giới của mình, lần chạy lại trả về <code>ALREADY_APPLIED</code> chứ không trừ kho hai lần! Còn nếu ngay trước khi Giao dịch 2 chạy, phiếu khác đã lấy mất chiếc máy cuối cùng thì sao? <code>EquipmentStock</code> ném lỗi <code>INSUFFICIENT_STOCK</code>, kích hoạt sự kiện bù trừ để báo sinh viên và hoàn cọc/xếp hàng chờ (mẫu Saga ta sẽ thiết kế đầy đủ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Bài 9.2</a>).</li>
</ul>

<p>Theo dõi từng bước cách Aggregate Root + Chốt <code>version</code> chặn đứng đòn mở 2 tab song song:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bước 1</span>
    <span class="lz-t">Hai tab cùng đọc v1</span>
    <span class="lz-d">Tab 1 và Tab 2 cùng nạp <code>LabBooking</code> ở <code>version=1</code> (đang có 2 máy hiện sóng).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 2</span>
    <span class="lz-t">Cả hai qua cửa RAM</span>
    <span class="lz-d">Mỗi tab thêm 3 đồng hồ vạn năng trong RAM (<code>2 + 3 = 5 &lt;= 5</code>). Chưa tab nào biết tab kia tồn tại.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 3</span>
    <span class="lz-t">Tab 1 chốt v1 → v2</span>
    <span class="lz-d"><code>UPDATE lab_bookings SET version=2 WHERE id=? AND version=1</code> sửa được 1 dòng; các dòng con được lưu nguyên tử.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 4</span>
    <span class="lz-t">Tab 2 bị chặn (409)</span>
    <span class="lz-d">Tab 2 chạy <code>WHERE version=1</code> → <code>changes=0</code> → rollback + <code>OPTIMISTIC_LOCK_CONFLICT</code>. Trần 5 món giữ vững!</span>
  </div>
</div>

<div class="note-ct"><strong>Thiết kế thực tế trên cuongthai.com (Cơ chế lease của agent trong CT Work):</strong> Trong CT Work (công cụ quản lý dự án của cuongthai.com), các agent AI tham gia làm việc như thành viên. Thay vì khoá cứng toàn bộ bảng dự án khi một agent nhận việc, mỗi đầu việc dùng một <strong>lease (quyền thuê việc có hạn)</strong> riêng mà agent phải gửi heartbeat gia hạn định kỳ, và một bộ quét bất đồng bộ chạy mỗi 60 giây: hễ lease hết hạn thì tự gắn cờ <code>Blocked</code> và báo người phụ trách. Dù lease/heartbeat là cơ chế điều phối vận hành chứ không phải quy tắc Aggregate của Vernon, cách thiết kế này <strong>cùng tinh thần</strong>: thu hẹp phạm vi khoá theo từng đầu việc + đồng bộ lại bất đồng bộ thay vì một ổ khoá khổng lồ.</div>

<h3>4. Chạy thử từng bước bằng TypeScript/Node.js và <code>node:sqlite</code> (chạy thật, không cần gói ngoài)</h3>
<p>Toàn bộ mã nguồn nằm sẵn trong <code>chay/swarch-7-2-aggregate/</code> và chạy trực tiếp bằng Node.js — không cần <code>npm install</code>. <strong>Lưu ý phiên bản Node:</strong> Node 22.18+ và 23.6+ chạy thẳng tệp <code>.ts</code> nhờ type-stripping (bản Node 22 cũ hơn chạy với <code>node --experimental-strip-types file.ts</code>); <code>node:sqlite</code> chạy không cần cờ từ Node 22.13+ / 23.4+. Mọi output bên dưới được ghi nguyên bản từ máy soạn (macOS arm64, Node 26.8.1) — thời gian thực thi trên máy bạn sẽ khác.</p>

<p><strong>Lõi Aggregate Root (<code>chay/swarch-7-2-aggregate/src/lab-booking-aggregate.ts</code>):</strong> Chú ý cách <code>EquipmentReservationLine</code> không được export ra ngoài, mọi Aggregate ngoài chỉ lưu bằng ID Value Object, <code>getLines()</code> đóng băng <em>cả mảng ngoài lẫn từng đối tượng view bên trong</em>, và mọi bất biến đều được kiểm trước khi đổi trạng thái. (Lưu ý quan trọng: <code>Object.freeze()</code> trong JavaScript chỉ đóng băng <em>nông</em> — <code>Object.freeze(...)</code> bên ngoài chỉ khoá chính mảng để chặn <code>push</code>/<code>pop</code>, còn từng phần tử con được đóng băng riêng bằng <code>Object.freeze(...)</code> bên trong <code>line.toFrozenView()</code>, nhờ vậy việc gán <code>lines[0].quantity = 99</code> mới ném <code>TypeError</code>.)</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-7-2-aggregate/src/lab-booking-aggregate.ts</span>
export class LabBooking {
  static readonly MAX_TOTAL_EQUIPMENT_UNITS = 5;
  static readonly MAX_CALIBRATED_UNITS_PER_ASSET = 2;

  readonly id: BookingId;
  readonly studentId: StudentId;       <span class="tok-comment">// Quy tắc 3: Chỉ tham chiếu bằng ID</span>
  readonly roomCode: LabRoomCode;      <span class="tok-comment">// Quy tắc 3: Chỉ tham chiếu bằng ID/VO</span>
  readonly slot: TimeSlot;
  readonly roomBaseDeposit: Money;

  private status: BookingStatus;
  private paidDeposit: Money;
  private version: number;             <span class="tok-comment">// Chốt khoá lạc quan chống ghi đè đồng thời</span>
  private readonly lines: EquipmentReservationLine[];
  private readonly pendingEvents: BookingConfirmedEvent[];

  getLines(): ReadonlyArray&lt;EquipmentLineView&gt; {
    return Object.freeze(this.lines.map((line) =&gt; line.toFrozenView()));
  }

  addEquipmentLine(params: {
    lineId: string; assetId: EquipmentAssetId; calibrated: boolean; quantity: number; unitDeposit: Money;
  }): void {
    this.assertDraft('add equipment');
    const nextTotal = this.totalEquipmentUnits() + params.quantity;
    if (nextTotal &gt; LabBooking.MAX_TOTAL_EQUIPMENT_UNITS) {
      throw new DomainError('EQUIPMENT_LIMIT_EXCEEDED', 'Booking cannot exceed 5 total units');
    }
    const existing = this.lines.find((l) =&gt; l.assetId.equals(params.assetId));
    const nextAssetQty = (existing ? existing.getQuantity() : 0) + params.quantity;
    if (params.calibrated &amp;&amp; nextAssetQty &gt; LabBooking.MAX_CALIBRATED_UNITS_PER_ASSET) {
      throw new DomainError('CALIBRATED_ASSET_CAP_EXCEEDED', 'Calibrated asset capped at 2 units');
    }
    if (existing) existing.increaseQuantity(params.quantity);
    else this.lines.push(new EquipmentReservationLine(
      params.lineId, params.assetId, params.calibrated, params.quantity, params.unitDeposit
    ));
  }

  confirm(): void {
    this.assertDraft('confirm booking');
    const required = this.requiredDeposit();
    if (!this.paidDeposit.isGreaterThanOrEqual(required)) {
      throw new DomainError('INSUFFICIENT_DEPOSIT', 'Deposit does not cover room + equipment');
    }
    this.status = 'CONFIRMED';
    this.pendingEvents.push(Object.freeze({
      eventType: 'BookingConfirmed',
      bookingId: this.id.value,
      roomCode: this.roomCode.value,
      items: Object.freeze(this.lines.map((l) =&gt; Object.freeze({ assetId: l.assetId.value, quantity: l.getQuantity() }))),
    }));
  }
}</code></pre>

<p><strong>Demo 1 — Tận mắt thấy God Aggregate đụng khoá vs. Aggregate nhỏ chặn sạch mọi vi phạm bất biến:</strong></p>
<pre><code class="language-bash">node chay/swarch-7-2-aggregate/01-god-aggregate-vs-small-aggregate.ts</code></pre>
<div class="out">=== PART A: GOD AGGREGATE (FatLabRoom holding 500 bookings) ===
Loaded per request: bookings=500 (touching only 1 booking!)
Req A (confirm MON #0001): COMMITTED | FatLabRoom version=11
Req B (cancel FRI #0002): VERSION_CONFLICT (expected=10, actual=11) -- unrelated write blocked!
Backdoor child mutation on CONFIRMED #0001: totalUnits=10 (cap 5 broken!), paid=150000 &lt; required=1050000

=== PART B: VERNON SMALL AGGREGATE (LabBooking Aggregate Root) ===
Concurrent unrelated writes: A=BKG-20261214-0001(DRAFT, units=2) | B=BKG-20261218-0002(CANCELLED) -&gt; 0 conflicts
Blocked [CALIBRATED_ASSET_CAP_EXCEEDED]: Calibrated asset EQ-OSC-01 capped at 2 units per booking (attempted 3)
Blocked [EQUIPMENT_LIMIT_EXCEEDED]: Booking BKG-20261214-0001 cannot exceed 5 total units (attempted 6)
Blocked [INSUFFICIENT_DEPOSIT]: Cannot confirm BKG-20261214-0001: paid 100,000 VND &lt; required 250,000 VND
Confirmed BKG-20261214-0001: status=CONFIRMED | paid=250,000 VND | required=250,000 VND
Blocked [BOOKING_NOT_MODIFIABLE]: Cannot add equipment on booking BKG-20261214-0001 in status CONFIRMED
Blocked direct child mutation [TypeError]: Cannot assign to read only property 'quantity' of object '#&lt;Object&gt;'</div>

<p>Đọc kỹ Phần A đối chiếu Phần B: ở Phần A, lệnh huỷ phiếu Thứ Sáu bị lỗi vô cớ chỉ vì người khác vừa xác nhận phiếu Thứ Hai trong cùng phòng — và chỉ cần sửa trực tiếp mảng con lộ ra ngoài là trần 5 món lẫn luật cọc lập tức vỡ tan. Sang Phần B, hai phiếu khác nhau không hề tranh khoá và cả 5 pha vi phạm bất biến/đóng gói đều bị chặn sạch ngay trong RAM trước khi chạm CSDL.</p>

<p><strong>Demo 2 — Lưu nguyên tử 1 Aggregate, bẻ gãy đòn mở 2 tab song song và chạy Quy tắc 4 trên <code>node:sqlite</code>:</strong> Để ý cách <code>saveBookingWithVersionCheck()</code> chỉ lưu <code>LabBooking</code> + các dòng con sở hữu + dòng sự kiện bàn giao trong đúng một giao dịch cục bộ, và từ chối ngay nếu <code>version</code> đã cũ:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-7-2-aggregate/02-one-tx-per-aggregate-sqlite.ts</span>
function saveBookingWithVersionCheck(db: DatabaseSync, booking: LabBooking): number {
  const expectedVersion = booking.getVersion();
  const nextVersion = expectedVersion + 1;
  db.exec('BEGIN IMMEDIATE');
  try {
    if (expectedVersion &gt; 0) {
      const res = db.prepare(
        'UPDATE lab_bookings SET paid_deposit_minor = ?, status = ?, version = ? WHERE id = ? AND version = ?'
      ).run(booking.getPaidDeposit().amountMinor, booking.getStatus(), nextVersion, booking.id.value, expectedVersion);
      if (res.changes !== 1) {
        throw new DomainError('OPTIMISTIC_LOCK_CONFLICT', 'Booking modified concurrently');
      }
    }
    <span class="tok-comment">// Thay thế toàn bộ dòng con sở hữu một cách nguyên tử cùng với gốc cụm</span>
    db.prepare('DELETE FROM booking_equipment_lines WHERE booking_id = ?').run(booking.id.value);
    for (const line of booking.getLines()) {
      insLine.run(line.lineId, booking.id.value, line.assetId, line.calibrated ? 1 : 0, line.quantity, line.unitDepositMinor);
    }
    <span class="tok-comment">// Quy tắc 4: Ghi sự kiện cho EquipmentStock ngay trong giao dịch cục bộ này (KHÔNG sửa EquipmentStock ở đây!)</span>
    for (const evt of booking.pullPendingEvents()) {
      insHandoff.run(evt.eventType, JSON.stringify(evt));
    }
    db.exec('COMMIT');
    return nextVersion;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}</code></pre>

<pre><code class="language-bash">node chay/swarch-7-2-aggregate/02-one-tx-per-aggregate-sqlite.ts</code></pre>
<div class="out">Seeded BKG-20261215-0001: version=1 | totalUnits=2

=== SCENARIO 1: CONCURRENT DOUBLE-TAB ATTACK (cap = 5 units) ===
Tab 1 commit: OK | new version=2 | totalUnits=5
Tab 2 commit: REJECTED [OPTIMISTIC_LOCK_CONFLICT] -- Booking BKG-20261215-0001 was modified concurrently (expected version=1)
Persisted state after race: version=2 | totalUnits=5 (cap 5 preserved!)

=== SCENARIO 2: RULE 4 -- TX 1 (LabBooking) -&gt; TX 2 (EquipmentStock eventual consistency) ===
Tx 1 committed (LabBooking ONLY): bookingVersion=3 | status=CONFIRMED | EQ-OSC-01 reservedUnits=0 (not yet updated)
Tx 2 committed (EquipmentStock ONLY): asset=EQ-OSC-01 | outcome=RESERVED | reserved=2/5 | version=2
Tx 2 committed (EquipmentStock ONLY): asset=EQ-MUL-02 | outcome=RESERVED | reserved=3/10 | version=2
Duplicate event replay check: asset=EQ-OSC-01 | outcome=ALREADY_APPLIED | reserved=2/5</div>

<p><em>Giải thích số <code>version</code> trong output:</em> <code>LabBooking</code> bắt đầu từ <code>version=1</code> lúc tạo dữ liệu mẫu (seed) → lên <code>version=2</code> khi Tab 1 lưu thêm 3 đồng hồ (Tab 2 bị chặn nên version lưu trong CSDL vẫn là 2) → lên <code>bookingVersion=3</code> ở Tx 1 sau khi nạp bản v2, gọi <code>recordDeposit()</code> + <code>confirm()</code> trong RAM rồi lưu 1 lần. Còn mỗi dòng <code>EquipmentStock</code> (<code>EQ-OSC-01</code>, <code>EQ-MUL-02</code>) được seed ở <code>version=1</code> nên sau khi Tx 2 giữ chỗ xong thì tăng lên <code>version=2</code>.</p>

<p><strong>Demo 3 — Hàm kiểm tra kiến trúc (Fitness Function) tự động quét quy tắc Vernon trong CI:</strong> Bắt lỗi vi phạm ranh giới khi review code là tốt; cho CI báo đỏ tự động còn chắc hơn. Script gọn nhẹ này quét các tệp <code>*-aggregate.ts</code> để bắt tham chiếu trực tiếp sang Aggregate khác, mảng con <code>public</code> sửa được, thiếu trường <code>version</code>, và lưu hai repository cùng một chỗ. (<em>Ghi chú trung thực kỹ thuật:</em> demo dạy học này dùng biểu thức chính quy trên văn bản nguồn nên cách xuống dòng khác lạ có thể lọt qua; trong CI dự án TypeScript thật hãy dùng bộ phân tích cây cú pháp AST như <code>ts-morph</code> hoặc luật ESLint tuỳ chỉnh, còn bên Spring Boot dùng <strong>ArchUnit</strong> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>.)</p>

<pre><code class="language-bash">node chay/swarch-7-2-aggregate/03-aggregate-fitness-auditor.ts</code></pre>
<div class="out">Target: fixtures/bad-aggregates (broken domain)
Verdict: FAIL | violations=4
  - [AGG_DIRECT_OBJECT_REFERENCE] bad-booking-aggregate.ts: Direct reference to another Aggregate instead of ID: "student: StudentAggregate"
  - [AGG_PUBLIC_MUTABLE_CHILD_COLLECTION] bad-booking-aggregate.ts: Public mutable child collection bypasses Aggregate Root: "public lines: Array&lt;"
  - [AGG_MISSING_VERSION_FIELD] bad-booking-aggregate.ts: Aggregate Root is missing private version: number for optimistic concurrency control
  - [AGG_MULTI_REPO_SAVE_IN_ONE_METHOD] bad-booking-aggregate.ts: Detected 2 repository saves (bookingRepo.save(, stockRepo.save() in one aggregate file — violates 1-aggregate-per-tx
Target: src (clean LabFlow aggregates)
Verdict: PASS | violations=0</div>

<p><strong>Demo 4 — Bộ test tự động <code>node:test</code> kiểm chứng cả 3 Aggregate (<code>LabBooking</code>, <code>EquipmentStock</code>, <code>RoomDaySchedule</code>):</strong></p>
<pre><code class="language-bash">node --test chay/swarch-7-2-aggregate/04-aggregate.test.ts</code></pre>
<div class="out">✔ LabBooking enforces total unit cap (5) and calibrated asset cap (2) (0.925541ms)
✔ LabBooking blocks confirm until deposit covers room + equipment lines, then locks lifecycle (12.129166ms)
✔ LabBooking protects internal child entities with frozen snapshots (0.14975ms)
✔ EquipmentStock applies BookingConfirmed idempotently and enforces stock boundary (0.179125ms)
✔ RoomDaySchedule enforces no-overlap invariant within a single room-day boundary (1.062292ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 119.784084</div>

<h3>5. Bên Spring Boot &amp; Java 21: Aggregate Root, <code>List.copyOf()</code> và JPA ánh xạ bằng ID</h3>
<p>Bốn quy tắc của Vernon chuyển sang Java 21 và Spring Boot mượt mà y hệt. Trước hết, hãy chạy demo Aggregate Root thuần JDK 21 (<code>chay/swarch-7-2-aggregate/05-JavaAggregateRootDemo.java</code>) dùng Java 21 <code>record</code> cho các Value Object (<code>BookingId</code>, <code>StudentId</code>, <code>EquipmentAssetId</code>, <code>Money</code>) và đóng gói danh sách con bằng <code>List.copyOf(lines)</code>:</p>

<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/swarch-7-2-aggregate/05-JavaAggregateRootDemo.java (chạy thật trên OpenJDK 21.0.9)</span>
static final class LabBooking {
    static final int MAX_TOTAL_UNITS = 5;
    static final int MAX_CALIBRATED_PER_ASSET = 2;

    private final BookingId id;
    private final StudentId studentId; <span class="tok-comment">// Quy tắc 3: Chỉ tham chiếu bằng ID</span>
    private final Money roomBaseDeposit;
    private String status = "DRAFT";
    private Money paidDeposit;
    private final List&lt;EquipmentLineView&gt; lines = new ArrayList&lt;&gt;();
    private final List&lt;BookingConfirmed&gt; pendingEvents = new ArrayList&lt;&gt;();

    void confirm() {
        if (!"DRAFT".equals(status)) throw new IllegalStateException("BOOKING_NOT_MODIFIABLE");
        Money required = requiredDeposit();
        if (paidDeposit.amountMinor() &lt; required.amountMinor()) {
            throw new IllegalStateException(
                "INSUFFICIENT_DEPOSIT: paid=" + paidDeposit.amountMinor() + " &lt; required=" + required.amountMinor());
        }
        this.status = "CONFIRMED";
        this.pendingEvents.add(new BookingConfirmed(id, List.copyOf(lines)));
    }

    List&lt;EquipmentLineView&gt; getLines() {
        return List.copyOf(lines); <span class="tok-comment">// Bản sao bất biến chặn sửa danh sách từ bên ngoài</span>
    }
}</code></pre>

<div class="out">Blocked: CALIBRATED_ASSET_CAP_EXCEEDED: EQ-OSC-01
Blocked: INSUFFICIENT_DEPOSIT: paid=0 &lt; required=250000
Confirmed: status=CONFIRMED | studentId=SE180412 | totalUnits=2 | eventsEmitted=1
Blocked external list mutation: UnsupportedOperationException</div>

<p><strong>Ánh xạ Aggregate gọn sạch trong Spring Data JPA</strong> <em>(đoạn này không chạy trong bài — cần dự án Spring Boot / Spring Data JPA; hành vi tương đương đã chạy thật ở Demo 2 và Demo 5 phía trên)</em>. Hãy để ý ranh giới rõ rệt giữa <strong>thực thể con sở hữu bên trong</strong> (<code>@OneToMany</code> với <code>cascade = CascadeType.ALL, orphanRemoval = true</code>) và <strong>Aggregate bên ngoài</strong> (chỉ là cột ID phẳng <code>studentId</code> / <code>roomCode</code> — TUYỆT ĐỐI KHÔNG gắn <code>@ManyToOne</code>!):</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ JPA Entity ở tầng adapter lưu trữ Spring Boot (KHÔNG chạy trong sandbox)</span>
@Entity
@Table(name = "lab_bookings")
public class LabBookingJpaEntity {
    @Id
    private String id;

    @Column(name = "student_id", nullable = false)
    private String studentId; <span class="tok-comment">// Quy tắc 3: Chỉ ID -- CẤM @ManyToOne StudentJpaEntity!</span>

    @Column(name = "room_code", nullable = false)
    private String roomCode;  <span class="tok-comment">// Quy tắc 3: Chỉ ID/VO -- CẤM @ManyToOne FacilityRoomJpaEntity!</span>

    @Version
    private long version;     <span class="tok-comment">// Chốt khoá lạc quan do JPA/Hibernate tự kiểm</span>

    <span class="tok-comment">// Thực thể con sống chết hoàn toàn theo Aggregate Root này</span>
    @OneToMany(mappedBy = "booking", cascade = CascadeType.ALL, orphanRemoval = true)
    private List&lt;BookingEquipmentLineJpaEntity&gt; lines = new ArrayList&lt;&gt;();
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt <code>@ManyToOne</code> hoặc nối quan hệ Prisma xuyên qua ranh giới hai Aggregate.</strong> Một khi bạn viết <code>@ManyToOne private EquipmentStockJpaEntity stock;</code> bên trong <code>BookingEquipmentLineJpaEntity</code> (hoặc gọi <code>include: { student: { include: { bookings: true } } }</code> trong luồng ghi Prisma), lập trình viên sớm muộn sẽ sửa hai Aggregate trong cùng một hàm <code>@Transactional</code>, dính bão truy vấn N+1 do lazy loading, và khoá cứng khả năng tách Bounded Context về sau. <strong>Cách tránh:</strong> Chỉ dùng quan hệ cha–con của ORM <em>bên trong</em> đúng một Aggregate; còn nối sang Aggregate khác thì lưu cột ID phẳng (hoặc dùng <code>AggregateReference&lt;EquipmentStock, String&gt;</code> trong Spring Data JDBC). Ta sẽ mổ xẻ sâu bẫy lazy loading của JPA và <code>@Version</code> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Bài 7.5</a>.</p></div>

<h3>6. Đánh đổi kiến trúc &amp; ADR-0043 cho LabFlow AI</h3>
<p>Bốn quy tắc của Vernon bảo vệ vững chắc cho các miền cốt lõi nhiều rủi ro, nhưng ép đặt Aggregate chặt và nhất quán cuối cùng lên mọi bảng dữ liệu lại là lãng phí công sức. Hãy cân nhắc đánh đổi một cách tỉnh táo:</p>

<table>
  <thead>
    <tr>
      <th>Được gì</th>
      <th>Mất gì</th>
      <th>Khi nào KHÔNG nên dùng Aggregate DDD chặt</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bất biến bọc thép:</strong> Hết sạch đường lách sửa bảng con, chặn đứng race condition vượt trần, phân quyền sở hữu dữ liệu rõ ràng.</td>
      <td><strong>Truy vấn đọc xuyên Aggregate cần viết riêng:</strong> Không thể chấm dây chuyền <code>booking.student.department.dean</code> trong RAM; phải viết query đọc hoặc projection riêng.</td>
      <td><strong>Module CRUD mỏng hạng Tier-B</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Bài 5.5</a> — <em>ADR-0034</em>): những mục như <code>lab-announcements</code> (thông báo) hay <code>lab-faq</code> không có bất biến đa đối tượng; dùng CRUD Prisma/JPA thẳng nhanh và gọn hơn.</td>
    </tr>
    <tr>
      <td><strong>Độ đồng thời cao, ít đụng khoá:</strong> Root nhỏ giữ khoá CSDL cực ngắn và cô lập hoàn toàn phiếu Thứ Hai với phiếu Thứ Sáu.</td>
      <td><strong>Trải nghiệm UI với nhất quán cuối cùng &amp; trạng thái trung gian:</strong> Giữa Giao dịch 1 và Giao dịch 2, kho chưa giữ thiết bị xong — UI/API cần thể hiện rõ trạng thái trung gian (ví dụ <code>PENDING_STOCK</code> → chuyển sang <code>CONFIRMED</code> khi Tx 2 thành công, hoặc bù trừ sang <code>CANCELLED_OUT_OF_STOCK</code> / danh sách chờ nếu Tx 2 thua tranh chấp; xem trọn bộ Saga ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Bài 9.2</a>).</td>
      <td><strong>Luồng báo cáo / phân tích dữ liệu:</strong> Bảng điều khiển thống kê hàng triệu dòng nên đọc thẳng từ SQL view hoặc kho đọc chuyên dụng, không bao giờ nạp Aggregate.</td>
    </tr>
    <tr>
      <td><strong>Tính mô-đun tự nhiên:</strong> Tham chiếu chỉ bằng ID cho phép tách một Bounded Context thành dịch vụ riêng sau này với lượng sửa mã tối thiểu.</td>
      <td><strong>Tốn công mô hình hoá ban đầu:</strong> Tìm ra đúng bất biến thật đòi hỏi trao đổi kỹ với chuyên gia nghiệp vụ (EventStorming, <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Bài 6.5</a>).</td>
      <td><strong>Bản dựng nháp hackathon 48 giờ:</strong> Khi còn đang kiểm chứng xem người dùng có thật sự cần tính năng đó không, hãy giao hàng nhanh trước rồi siết ranh giới khi luật đã rõ.</td>
    </tr>
  </tbody>
</table>

<p><strong>Bảng kiểm 4 câu hỏi ranh giới: "Entity B nên nằm TRONG Aggregate A, hay tách thành Aggregate RIÊNG?"</strong></p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Câu 1</span>
    <span class="lz-t">Có bất biến tức thời?</span>
    <span class="lz-d">A và B có bắt buộc phải đổi cùng một mili-giây để không sai luật không? Nếu KHÔNG → tách riêng Aggregate!</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Câu 2</span>
    <span class="lz-t">Vòng đời độc lập?</span>
    <span class="lz-d">B có tồn tại, được tìm kiếm hoặc sửa riêng khi không có A (như <code>EquipmentStock</code> không cần phiếu đặt)? Nếu CÓ → tách riêng!</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Câu 3</span>
    <span class="lz-t">Kích thước có trần?</span>
    <span class="lz-d">A có phình lên hàng trăm hay hàng nghìn B theo thời gian (như <code>LabRoom → Bookings</code>)? Nếu CÓ → tách hoặc cắt theo khung ngày!</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Câu 4</span>
    <span class="lz-t">Tranh chấp ghi?</span>
    <span class="lz-d">Nhiều người có sửa đồng thời các B khác nhau dưới cùng một A không? Nếu CÓ → đưa B lên làm Aggregate Root riêng!</span>
  </div>
</div>

<p><strong>ADR-0043 (lưu tại <code>chay/swarch-7-2-aggregate/ADR-0043-labflow-aggregate-boundaries-and-vernon-rules.md</code>):</strong> Nối tiếp trực tiếp từ <code>ADR-0042</code> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Bài 7.1</a>, quyết định này đánh số khớp đúng 4 quy tắc Vernon ở Mục 2 và tách riêng phần <strong>Bổ sung của LabFlow</strong> (đóng gói qua Root và chính sách ngoại lệ):</p>

<pre><code class="language-text"># ADR-0043: Aggregate Boundaries and Vernon's Four Rules in LabFlow AI
- Status: Accepted (2026-12-06)
- Deciders: LabFlow AI Architecture &amp; Backend Squad
- Related: ADR-0034 (Module Tiers), ADR-0038 (Bounded Contexts), ADR-0042 (Value Objects)

Context:
  An initial FatLabRoom aggregate holding all room bookings and equipment caused large payloads,
  optimistic lock collisions between unrelated weekday bookings, and blurred transaction boundaries.

Decision -- Vernon's Four Rules (4 quy tắc của Vernon):
  1. Protect True Invariants Inside Consistency Boundaries:
     - LabBooking enforces total unit cap &lt;= 5, calibrated cap &lt;= 2, deposit coverage before
       confirm(), and closed lifecycle after CONFIRMED/CANCELLED.
     - Room non-overlap uses RoomDaySchedule(roomCode, dayKey) or PostgreSQL:
       CREATE EXTENSION IF NOT EXISTS btree_gist;
       EXCLUDE USING gist (room_code WITH =, tstzrange(slot_start, slot_end, '[)') WITH &amp;&amp;)
         WHERE (status = 'CONFIRMED') -- chỉ hiệu lực trên các dòng status = 'CONFIRMED'.
  2. Design Small Aggregates: Split into LabBooking (owns &lt;= 5 EquipmentReservationLines),
     RoomDaySchedule (one room, one day), and EquipmentStock (totalUnits, reservedUnits,
     appliedBookingIds).
  3. Reference by Identity Only: Store StudentId, LabRoomCode, EquipmentAssetId, BookingId --
     forbid cross-aggregate object references (@ManyToOne to another Aggregate Root).
  4. Eventual Consistency Outside the Boundary (One Aggregate per Transaction):
     Every write checks optimistic version (WHERE id=? AND version=? or JPA @Version).
     Cross-aggregate updates (LabBooking -&gt; EquipmentStock) run via async domain event handoffs
     with idempotent consumers (appliedBookingIds).

Decision -- Bổ sung của LabFlow (LabFlow AI Additions):
  - Root-Only Encapsulation: No direct write endpoints or repositories for child lines; getters
    return frozen outer array + individually frozen view objects (toFrozenView() in TS;
    List.copyOf over immutable records in Java 21).
  - Multi-Aggregate Exception Policy (Tiêu chí khoá học / đội): Updating 2+ aggregates in one
    local tx requires a dedicated ADR verifying low contention, same Bounded Context &amp; DB,
    strict business ban on delay, and deterministic lock ordering.

Consequences:
  + Constant tiny memory per write, near-zero unrelated lock collisions, zero invariant backdoors.
  - UI/API must expose intermediate states (e.g., PENDING_STOCK -&gt; CONFIRMED or compensation
    CANCELLED_OUT_OF_STOCK) while Tx 2 completes asynchronously.</code></pre>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Prisma + PostgreSQL trong backend Node.js (Express / NestJS):</strong> Nếu các bảng vẫn nằm chung một CSDL trong modular monolith, bạn hoàn toàn có thể giữ khoá ngoại PostgreSQL (<code>lab_bookings.student_id REFERENCES students(id)</code>) để giữ sạch dữ liệu — quy tắc ranh giới Aggregate áp vào <strong>quyền sở hữu thao tác ghi trong code</strong>. Chỉ duy nhất <code>LabBookingRepository</code> được ghi vào <code>lab_bookings</code> và <code>booking_equipment_lines</code>; không controller Express nào được phép gọi thẳng <code>prisma.bookingEquipmentLine.update()</code>.</li>
  <li><strong>Xử lý <code>OPTIMISTIC_LOCK_CONFLICT</code> ở lớp ứng dụng (retry có giới hạn + <code>Idempotency-Key</code> ở API):</strong> Đá văng lệnh ghi cũ ở SQL mới chỉ là nửa đầu. Ở tầng Application Service, khi bắt được <code>OPTIMISTIC_LOCK_CONFLICT</code>, đội kỹ thuật chia làm hai hướng: với các lệnh có thể tính lại an toàn tự động, dùng <strong>retry có giới hạn</strong> (ví dụ tối đa 2–3 lần kèm thời gian chờ ngẫu nhiên ngắn — jittered backoff): nạp lại Aggregate Root mới nhất từ repository, chạy lại phương thức miền để kiểm lại toàn bộ bất biến trên trạng thái mới, rồi thử lưu lại. Nếu hết lượt retry — hoặc lệnh phụ thuộc vào con số người dùng vừa nhìn thấy trên màn hình (ví dụ bấm xác nhận trong khi danh sách thiết bị hay tiền cọc vừa bị sửa ở tab khác) — hãy trả HTTP <strong><code>409 Conflict</code></strong> kèm dữ liệu mới nhất để giao diện nạp lại thay vì tự ý chốt mù. Song song đó, gắn thêm header <code>Idempotency-Key</code> trên các endpoint ghi để khi mạng chập chờn khiến client gửi lại request, API trả đúng kết quả lần đầu thay vì chạy <code>addEquipmentLine</code> hay <code>recordDeposit</code> hai lần.</li>
  <li><strong>Phần lớn Aggregate thật chỉ có 1 Entity + các Value Object:</strong> Vaughn Vernon nhận xét rằng trong các hệ thống DDD trưởng thành, đa số Aggregate rốt cuộc chỉ gồm một Root Entity kèm các Value Object nhúng, thậm chí không có Entity con nào. Đừng cố bịa ra danh sách con chỉ để "trông cho giống DDD".</li>
  <li><strong>Thương lượng về nhất quán cuối cùng &amp; trạng thái trung gian (<code>PENDING_STOCK</code>) với PM / khách hàng (khi đi OJT hay làm outsourcing):</strong> Khi khách hàng khăng khăng "xác nhận phiếu là PHẢI trừ kho đồng bộ ngay trong cùng 1 transaction", hãy đặt đúng một câu hỏi sát thực tế: <em>"Ngoài phòng lab thật, nếu hai sinh viên cùng bước tới mượn chiếc máy hiện sóng cuối cùng trong cùng 1 giây thì xử lý thế nào?"</em> Thường nghiệp vụ đã có sẵn cách giải quyết ngoài đời ("báo cho bạn thứ hai và cấp máy dự phòng hoặc xếp danh sách chờ"). Hãy phản ánh trung thực chính sách đó vào máy trạng thái: thay vì hiển thị ngay <code>CONFIRMED</code> khi Tx 2 chưa xong, Tx 1 lưu phiếu ở trạng thái trung gian như <strong><code>PENDING_STOCK</code></strong> (UI/API hiển thị <em>"Đã ghi nhận phiếu — đang giữ thiết bị trong kho..."</em>). Khi Tx 2 bị giao lặp do worker khởi động lại, chốt idempotency (<code>appliedBookingIds</code>) trả <code>ALREADY_APPLIED</code> không trừ kho hai lần rồi đưa phiếu sang <code>CONFIRMED</code>; còn nếu Tx 2 thua tranh chấp (<code>INSUFFICIENT_STOCK</code>), sự kiện bù trừ chuyển phiếu từ <code>PENDING_STOCK</code> sang <code>CANCELLED_OUT_OF_STOCK</code> (hoặc <code>WAITLISTED</code>) kèm hoàn cọc và báo sinh viên — luồng Saga hoàn chỉnh ta sẽ thiết kế ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Bài 9.2</a>.</li>
  <li><strong>Bốn "cờ đỏ" khi review PR mà senior nhìn ra trong 10 giây:</strong> (1) <code>prisma.&#36;transaction</code> hoặc <code>@Transactional</code> gọi <code>.save()</code> lên hai repository của hai Aggregate khác nhau mà không có ADR; (2) endpoint kiểu <code>PATCH /order-items/:id</code> sửa thẳng bảng con bỏ qua gốc cụm; (3) mảng phình vô hạn (<code>User.orders[]</code>, <code>LabRoom.bookings[]</code>) gắn lên một entity; (4) bảng của Aggregate Root thiếu cột <code>version</code>.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] Aggregate và Aggregate Root trong DDD là gì? Vì sao code bên ngoài không được sửa trực tiếp Entity con?</strong><br>
  <em>Câu trả lời mẫu:</em> Aggregate là cụm các Entity và Value Object đóng vai trò một ranh giới nhất quán duy nhất cho thao tác ghi, còn Aggregate Root là cánh cửa duy nhất vào cụm đó. Code bên ngoài không được sửa thẳng Entity con (như đổi <code>EquipmentReservationLine.quantity</code>) vì chỉ Root mới nhìn thấy toàn bộ trạng thái cụm để kiểm tra các bất biến nhiều dòng như trần tổng thiết bị, đủ tiền cọc và trạng thái vòng đời.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Sao không kiểm mấy luật đó ở Express controller rồi gọi Prisma thẳng cho gọn?" → Vì cron job, queue consumer và các endpoint khác sẽ đi vòng qua controller, đồng thời hai request song song vẫn có thể lọt khe nếu thiếu chốt khoá <code>version</code> trên Root.<br>
  <em>Lỗi hay gặp:</em> Trả lời "Aggregate là lớp cha nào có danh sách <code>List</code> lớp con" mà quên mất từ khoá sống còn là <strong>bất biến giao dịch</strong> và <strong>đóng gói chỉ qua Root</strong>.</li>

  <li><strong>[Fresher / 1–2 năm] Vì sao Vaughn Vernon khuyên chỉ tham chiếu Aggregate khác bằng ID thay vì con trỏ đối tượng trực tiếp?</strong><br>
  <em>Câu trả lời mẫu:</em> Tham chiếu bằng ID giúp Aggregate gọn nhỏ (không kéo cả đồ thị đối tượng khổng lồ vào RAM), chặn bão truy vấn N+1 do lazy loading của ORM, vạch rõ ranh giới giao dịch để lập trình viên không vô tình sửa 2 Aggregate trong cùng 1 transaction, và giúp sau này tách Bounded Context sang microservice khác mà không phải viết lại mô hình miền.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Thế trang chi tiết phiếu đặt cần hiện tên sinh viên và tên thiết bị thì làm sao?" → Dùng truy vấn đọc riêng (câu SQL <code>JOIN</code> phẳng hoặc mô hình đọc/projection) cho luồng đọc; chỉ giữ Aggregate tham chiếu bằng ID cho luồng lệnh ghi.<br>
  <em>Lỗi hay gặp:</em> Tưởng tham chiếu bằng ID nghĩa là phải chạy vòng lặp bắn 5 câu query CSDL tuần tự chỉ để vẽ một trang hiển thị.</li>

  <li><strong>[Mid / 2–3 năm] Hãy giải thích quy tắc "một giao dịch chỉ sửa một Aggregate" của Vernon. Vậy xử lý sao khi xác nhận <code>LabBooking</code> phải trừ tồn kho <code>EquipmentStock</code>?</strong><br>
  <em>Câu trả lời mẫu:</em> Sửa một Aggregate mỗi giao dịch giúp khoá CSDL cực nhỏ, tránh vòng lặp deadlock xuyên Aggregate và dễ mở rộng. Ở Giao dịch 1, ta xác nhận <code>LabBooking</code> và ghi kèm bản ghi sự kiện/outbox <code>BookingConfirmed</code> nguyên tử; sang Giao dịch 2, một handler bất đồng bộ nạp <code>EquipmentStock</code>, kiểm idempotency (<code>appliedBookingIds</code>), giữ chỗ thiết bị rồi commit. Nếu lúc đó kho vừa hết hàng, phát sự kiện bù trừ để huỷ/hoàn cọc hoặc xếp hàng chờ.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Có bao giờ ĐƯỢC PHÉP sửa 2 Aggregate trong cùng 1 giao dịch không?" → Hiếm nhưng có. Trong <em>Implementing Domain-Driven Design</em>, Vernon nêu các lý do thực tế để phá quy tắc — trong đó có tiện cho UI, thiếu cơ chế kỹ thuật (messaging/worker), ràng buộc giao dịch toàn cục/nghiệp vụ, hoặc hiệu năng truy vấn — nhưng vẫn khuyên theo Quy tắc 4 làm mặc định. Khi xin ngoại lệ, đội nên đối chiếu 4 tiêu chí của khoá học để ghi vào ADR: cùng Bounded Context và CSDL, tranh chấp ghi rất thấp, nghiệp vụ cấm độ trễ, và thứ tự lấy khoá cố định.<br>
  <em>Lỗi hay gặp:</em> Lưu <code>LabBooking</code> xong commit rồi mới bắn sự kiện Kafka/Redis mà không qua bảng outbox — nếu tiến trình sập đúng khe giữa commit và publish thì sự kiện mất vĩnh viễn (ta xử lý trọn vẹn ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a>).</li>

  <li><strong>[Senior / 3+ năm] Nếu <code>LabRoom</code> không được ôm toàn bộ phiếu đặt thành một Aggregate khổng lồ, bạn bảo vệ bất biến "cấm đặt trùng giờ phòng AL-B204" bằng cách nào?</strong><br>
  <em>Câu trả lời mẫu:</em> Đây là bất biến trên tập hợp (set-based invariant). Thay vì đẻ God Aggregate <code>LabRoom</code>, có hai hướng sạch: (1) cắt nhỏ Aggregate theo cửa sổ thời gian thành <code>RoomDaySchedule(roomCode, dayKey)</code> chỉ giữ khoảng 5–8 ca của 1 phòng trong 1 ngày để độ tranh chấp cực nhỏ và kiểm trùng ngay trong code miền, hoặc (2) giữ <code>LabBooking</code> độc lập và đặt ràng buộc PostgreSQL (bật <code>CREATE EXTENSION btree_gist;</code> trước) <code>EXCLUDE USING gist (room_code WITH =, tstzrange(slot_start, slot_end, '[)') WITH &amp;&amp;) WHERE (status = 'CONFIRMED')</code>.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Đánh đổi giữa <code>RoomDaySchedule</code> và ràng buộc <code>EXCLUDE USING gist</code> của PostgreSQL là gì?" → <code>RoomDaySchedule</code> giữ luật hoàn toàn độc lập CSDL và unit-test thuần trong vài mili-giây, nhưng <strong>gặp khó với ca vắt qua nửa đêm</strong> (vì khoá theo <code>(roomCode, dayKey)</code> khiến một ca vắt hai ngày rơi vào hai khoá khác nhau, dễ lọt trùng giờ nếu không tách ca hoặc khoá cả hai ngày). Ngược lại, <code>EXCLUDE USING gist</code> dùng <code>tstzrange</code> nên <strong>xử lý ca vắt qua nửa đêm tự nhiên</strong> và đẩy kiểm tra trùng xuống thẳng tầng chỉ mục PostgreSQL mà không cần nạp Aggregate lịch ngày.<br>
  <em>Lỗi hay gặp:</em> Chỉ chạy <code>SELECT COUNT(*)</code> trong Node.js để kiểm trùng mà không khoá Root hay đặt ràng buộc CSDL — gặp hai request tới cùng lúc là đặt trùng ngay lập tức!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy đủ cả bốn kịch bản Node.js trong <code>chay/swarch-7-2-aggregate/</code> (<code>01-god-aggregate-vs-small-aggregate.ts</code>, <code>02-one-tx-per-aggregate-sqlite.ts</code>, <code>03-aggregate-fitness-auditor.ts</code>, và <code>node --test chay/swarch-7-2-aggregate/04-aggregate.test.ts</code>) và xác nhận cả 5 bài test xanh cùng bộ kiểm kiến trúc in <code>Verdict: PASS | violations=0</code> cho <code>src/</code>.</li>
  <li>Mở <code>chay/swarch-7-2-aggregate/src/lab-booking-aggregate.ts</code> và thêm phương thức qua cửa Root <code>removeEquipmentLine(lineId: string): void</code>. Phương thức phải gọi <code>this.assertDraft('remove equipment')</code>, ném <code>new DomainError('LINE_NOT_FOUND', ...)</code> nếu không tìm thấy <code>lineId</code>, ngược lại xoá dòng đó khỏi <code>this.lines</code> (giúp <code>totalEquipmentUnits()</code> và <code>requiredDeposit()</code> tự giảm theo).</li>
  <li>Mở <code>chay/swarch-7-2-aggregate/src/room-day-schedule-aggregate.ts</code> và thêm phương thức <code>releaseSlot(bookingId: BookingId): void</code> để khi huỷ phiếu thì trả lại ca trống trong ngày (ném <code>DomainError('SLOT_NOT_FOUND', ...)</code> nếu không tồn tại).</li>
  <li>Thêm bài test thứ 6 vào <code>chay/swarch-7-2-aggregate/04-aggregate.test.ts</code> chứng minh: (a) <code>removeEquipmentLine()</code> chạy đúng ở trạng thái <code>DRAFT</code> và làm giảm <code>requiredDeposit()</code>, (b) <code>removeEquipmentLine()</code> ném <code>BOOKING_NOT_MODIFIABLE</code> sau khi <code>confirm()</code>, và (c) sau khi gọi <code>RoomDaySchedule.releaseSlot()</code>, một phiếu đặt khác có thể đặt lại đúng khung giờ vừa giải phóng.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>node chay/swarch-7-2-aggregate/03-aggregate-fitness-auditor.ts</code> vẫn in <code>Verdict: PASS | violations=0</code> cho <code>src (clean LabFlow aggregates)</code>, và <code>node --test chay/swarch-7-2-aggregate/04-aggregate.test.ts</code> in <code>pass 6</code> / <code>fail 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Aggregate (Cụm nhất quán)</span><span class="v">Nhóm các Entity và Value Object được coi là một ranh giới nhất quán nguyên tử duy nhất cho thao tác thay đổi dữ liệu.</span></div>
  <div class="kv"><span class="k">Aggregate Root (Gốc cụm)</span><span class="v">Entity duy nhất đóng vai người gác cửa để mọi mã bên ngoài đi qua khi muốn sửa bất cứ thứ gì trong Aggregate.</span></div>
  <div class="kv"><span class="k">True Business Invariant (Bất biến nghiệp vụ thật)</span><span class="v">Luật nghiệp vụ bắt buộc phải đúng ngay tại cuối mọi giao dịch, không được phép vi phạm dù thoáng qua.</span></div>
  <div class="kv"><span class="k">God Aggregate (Aggregate Chúa Trời)</span><span class="v">Anti-pattern ôm các danh sách con phình vô hạn (như mọi phiếu đặt của một phòng), gây ngốn RAM và va chạm khoá ghi.</span></div>
  <div class="kv"><span class="k">Reference by Identity (Tham chiếu bằng ID)</span><span class="v">Liên kết tới Aggregate ngoài chỉ bằng Value Object mã định danh (<code>StudentId</code>, <code>EquipmentAssetId</code>) thay vì trỏ đối tượng sống.</span></div>
  <div class="kv"><span class="k">Optimistic Concurrency (Khoá lạc quan theo <code>version</code>)</span><span class="v">Kiểm <code>WHERE id = ? AND version = ?</code> khi lưu để các ghi đồng thời không âm thầm đè nhau hay vượt bất biến.</span></div>
  <div class="kv"><span class="k">Eventual Consistency (Nhất quán cuối cùng)</span><span class="v">Lan truyền thay đổi giữa các Aggregate khác nhau một cách bất đồng bộ qua sự kiện để mỗi giao dịch chỉ sửa đúng một Aggregate.</span></div>
  <div class="kv"><span class="k">Set-Based Invariant (Bất biến tập hợp)</span><span class="v">Luật áp trên nhiều bản ghi ngang hàng (như cấm trùng giờ trong cùng phòng), giải bằng Aggregate cắt khung ngày hoặc ràng buộc loại trừ của CSDL.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Aggregate</strong> là ranh giới nhất quán cho thao tác ghi — không phải cái giỏ gom dữ liệu cho màn hình UI — và <strong>Aggregate Root</strong> là cánh cửa duy nhất để sửa Entity con và giữ bất biến nghiệp vụ thật.</li>
  <li>Áp dụng <strong>bốn quy tắc của Vaughn Vernon</strong> (2011 / 2013): bảo vệ bất biến thật trong ranh giới nhất quán, thiết kế Aggregate nhỏ, tham chiếu Aggregate ngoài chỉ bằng ID, và một giao dịch chỉ sửa một Aggregate (dùng nhất quán cuối cùng ra bên ngoài).</li>
  <li>Ghép bất biến ở gốc cụm với chốt <strong>khoá lạc quan <code>version</code></strong> để chặn đứng request song song (đòn mở 2 tab), và tuyệt đối không mở API sửa thẳng bảng con đi vòng qua Root.</li>
  <li>Xử lý bất biến tập hợp như cấm đặt trùng phòng mà không tạo God Aggregate bằng cách cắt nhỏ theo cửa sổ thời gian (<code>RoomDaySchedule</code>) hoặc đặt ràng buộc PostgreSQL <code>EXCLUDE USING gist</code>.</li>
  <li>Chỉ dùng quan hệ ORM (<code>@OneToMany</code> / ghi lồng Prisma) <em>bên trong</em> một Aggregate; xuyên ranh giới thì lưu mã ID phẳng và chốt chuẩn trong <code>ADR-0043</code>.</li>
  <li>Tiếp theo, ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">Bài 7.3 — Repository, Domain Service, Application Service và Factory</a>, bạn sẽ thấy vì sao Repository chỉ tạo <em>theo từng Aggregate Root</em> (không tạo theo bảng), tiếp nối với <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Bài 7.4 — Domain Event</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Bài 7.5 — Mô hình miền thiếu máu &amp; bẫy JPA</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Bài 9.2 — Thiết kế Saga</a>. Theo dõi lộ trình đầy đủ tại <a href="/roadmap/software-architect">/roadmap/software-architect</a> và <a href="/roadmap/backend">/roadmap/backend</a>.</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Mẫu MADR chính thức dùng để ghi ADR-0043 và mọi ngoại lệ có chủ đích khi cần sửa nhiều Aggregate.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức API Node.js</span><span class="lc-sub">Tra cứu chạy thẳng TypeScript, <code>node:sqlite</code> (Demo 2) và <code>node:test</code> (Demo 4) không cần cài gói ngoài.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tra cứu giao dịch, kiểm soát đồng thời và ràng buộc <code>EXCLUDE USING gist</code> cho bất biến tập hợp không trùng khung giờ.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Kiểm thử kiến trúc cho Java</span><span class="lc-sub">Tự động hoá kiểm tra ranh giới Aggregate trong CI của Spring Boot để cấm code ngoài đi vòng qua Root.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📬</span>
  <span class="lc-body"><span class="lc-title">Mẫu Transactional Outbox (microservices.io)</span><span class="lc-sub">Tài liệu của Chris Richardson về cách ghép commit một Aggregate với bàn giao sự kiện tin cậy (Quy tắc 4 của Vernon).</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Danh mục mẫu thiết kế</span><span class="lc-sub">Tài liệu chính thức về nhất quán cuối cùng, giao dịch bù trừ và ranh giới miền sạch.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.3 — Repositories, domain services, application services and factories|||7.3 — Repository, domain service, application service và factory",
      slug: "swarch-7-3-repository-service",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân định rạch ròi 4 khối DDD chiến thuật: Repository theo Aggregate Root (không theo bảng SQL), Domain Service không trạng thái cho luật liên Aggregate, Domain Factory lắp ráp an toàn bất biến và Thin Application Service làm chủ ranh giới giao dịch, chạy thật trên TypeScript/Node.js, node:sqlite và OpenJDK 21 cùng ADR-0044 cho LabFlow AI.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · Tactical Domain-Driven Design</span>
<h2>Repositories, domain services, application services and factories: putting every line of logic in its rightful home</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Lesson 7.1</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2</a>, you built self-validating Value Objects and tight Aggregate Roots (<code>LabBooking</code>, <code>RoomDaySchedule</code>, <code>EquipmentStock</code>) that guard true invariants. Now the hardest day-to-day tactical question arrives: <em>where does the rest of the code go?</em> If you create one CRUD Repository per SQL table, a second endpoint can mutate child rows behind the Aggregate Root’s back. If you dump multi-aggregate pricing and safety rules into a 1,200-line Express or Spring <code>BookingService</code>, Web and CLI channels quietly drift out of sync. This lesson gives you a crisp, enforceable blueprint for four tactical DDD building blocks — <strong>Repositories</strong> (per Aggregate, never per table), <strong>Domain Services</strong>, <strong>Factories</strong>, and <strong>Thin Application Services</strong> — backed by runnable TypeScript/Node.js + <code>node:sqlite</code> + OpenJDK 21 demos and <strong>ADR-0044</strong> for LabFlow AI.</p>

<div class="callout ok"><p>↪ <strong>Already covered on this platform</strong> (quick recap — this lesson does NOT re-teach ORM syntax or basic GoF diagrams):</p>
<ul>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-4-1-creational">SWD392 · Lesson 4.1 — Creational Design Patterns</a>: introduced GoF Factory Method, Builder, and Singleton at the class-design level.</li>
  <li><a href="/courses/spring-boot/learn?lessonSlug=sb-6-1-entity-repository">Spring Boot · Lesson 6.1 — Entity and Repository</a> and <a href="/courses/nestjs/learn?lessonSlug=nst-6-1-prisma">NestJS · Lesson 6.1 — PrismaService and the Repository Layer</a>: covered <code>JpaRepository</code> and Prisma query syntax in web backends.</li>
  <li><a href="/courses/typescript/learn?lessonSlug=typescript-6-6-lab-repository-generic">TypeScript · Lab 6 — Generic Repository</a>: covered TypeScript generics mechanics when writing a typed <code>Repository&lt;T&gt;</code>.</li>
</ul>
<p>This lesson goes deeper into <strong>tactical DDD architecture</strong>: why a DDD Repository belongs strictly to an <em>Aggregate Root</em> (and why table-per-repository or generic <code>Partial&lt;T&gt;</code> CRUD leaks break invariants), how a <em>DDD Factory</em> differs from GoF Factory Method, a 5-step decision tree separating <em>Value Object / Aggregate Root / Factory / Domain Service / Application Service</em>, why <em>Application Services must stay thin</em> while owning the transaction boundary, and an automated CI fitness check catching tactical boundary leaks before merge.</p></div>

<h3>1. Repository per Aggregate, never per database table</h3>
<p>In <em>Domain-Driven Design</em> (Eric Evans, 2003), a <strong>Repository</strong> provides the illusion of an <strong>in-memory collection of Aggregate Roots</strong>. You hand it a domain identity (<code>BookingId</code>) and receive a fully assembled, valid <code>LabBooking</code> Aggregate; you hand back the modified <code>LabBooking</code> and the Repository persists the entire cluster — parent row plus every child row — as one indivisible unit. Crucially, the Repository <em>interface</em> (Port, from <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Lesson 5.1</a>) lives inside <code>domain/</code> and speaks exclusively in domain types; its SQLite, Prisma, or JPA implementation (Adapter) lives in <code>infrastructure/</code>.</p>

<p><strong>Everyday analogy — The sealed-box archivist vs. the loose-paper clerk:</strong> Imagine FPTU’s lab archive room. A <strong>DDD Repository</strong> is an archivist who only checks out and checks in <em>whole sealed equipment dossiers</em> (<code>LabBooking</code> + all its equipment lines together). When you ask for booking <code>BKG-20261215-0001</code>, the archivist hands you the intact sealed box; when you return it, the archivist locks the whole box back on the shelf. A <strong>table-based DAO / CRUD repository</strong> (<code>BookingLineRepository</code>) is a clerk who lets anyone pull out a single loose sheet from inside the sealed box, scribble "4 extra oscilloscopes" on it, and shove it back without the box owner ever checking the 5-item limit or deposit balance.</p>

<p>Because relational databases normalize one-to-many relationships into separate tables (<code>lab_bookings</code> and <code>lab_booking_lines</code>), beginners instinctively mirror every SQL table with a repository class. In tactical DDD, <strong>the rule is 1 Aggregate Root = 1 Repository — NEVER 1 Table = 1 Repository</strong>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>LabBookingRepository</code> (ALLOWED — Aggregate Root)</div><div class="lz-nsub">Lives as an interface in <code>domain/</code>. Exposes <code>nextIdentity()</code>, <code>findById(BookingId)</code>, <code>countActiveForStudent(StudentId)</code>, and <code>save(LabBooking)</code>. Its SQLite/Postgres adapter atomically writes both <code>lab_bookings</code> and <code>lab_booking_lines</code> tables behind the scenes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>EquipmentReservationLineRepository</code> (FORBIDDEN — Child Entity)</div><div class="lz-nsub">Child entities have NO independent lifecycle or repository. Allowing direct <code>lineRepo.save()</code> bypasses <code>LabBooking</code>’s 5-unit cap, calibrated-asset limit, deposit requirement, and <code>CONFIRMED</code> lock.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>BookingReadQuery</code> (SEPARATE — Flat UI Read Side in <code>application/</code>)</div><div class="lz-nsub">Read-only screens (e.g. room schedule table showing booking ID, student ID, line count, and total units) do NOT hydrate full Aggregates through <code>LabBookingRepository</code>. Their port (<code>BookingReadQuery</code>) and <code>UpcomingRoomBookingDto</code> live in <code>application/</code> (never polluting <code>domain/</code>) and run a dedicated flat SQL <code>JOIN</code> (stepping stone toward CQRS in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Lesson 9.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>RoomDayScheduleRepository</code> &amp; <code>EquipmentStockRepository</code> (SEPARATE ROOTS)</div><div class="lz-nsub">Each independent Aggregate Root from <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2</a> owns its own narrow Repository interface tailored strictly to the queries its use cases actually need.</div></div></div>
</div>

<p><strong>DDD Repository vs. Generic CRUD / DAO Repository:</strong> Notice how a true DDD Repository deliberately rejects the "Swiss-army knife" <code>IBaseRepository&lt;T&gt;</code> pattern common in tutorial repos:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>DDD Aggregate Repository (<code>LabBookingRepository</code>)</th>
      <th>Generic Table CRUD / DAO (<code>BaseRepository&lt;T&gt;</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Unit of persistence</strong></td>
      <td>One whole <strong>Aggregate Root</strong> (may span 1–3 SQL tables atomically).</td>
      <td>One database table row (invites child-table repositories).</td>
    </tr>
    <tr>
      <td><strong>Method signatures</strong></td>
      <td>Domain language: <code>findById(BookingId)</code>, <code>save(LabBooking)</code>, <code>countActiveForStudent(StudentId)</code>.</td>
      <td>Storage language: <code>updateRaw(id, Partial&lt;Row&gt;)</code>, <code>findWhere(sqlFilter)</code>, <code>deleteMany()</code>.</td>
    </tr>
    <tr>
      <td><strong>Where the interface lives</strong></td>
      <td>Inside <code>domain/</code> — zero imports from Prisma, <code>node:sqlite</code>, or JPA.</td>
      <td>Often coupled to ORM types (<code>Prisma.BookingWhereInput</code>, <code>JpaSpecificationExecutor</code>).</td>
    </tr>
    <tr>
      <td><strong>Transaction ownership</strong></td>
      <td><strong>Does NOT open/commit transactions itself</strong>; participates in the Application Service’s <code>UnitOfWork</code> / <code>@Transactional</code>.</td>
      <td>Frequently commits per call or leaks ORM sessions into controllers.</td>
    </tr>
    <tr>
      <td><strong>Collection vs. Persistence style</strong></td>
      <td>In Java/JPA, <em>collection-oriented</em> (<code>add</code> without calling <code>save</code> on edits) works naturally <em>only</em> when the Aggregate itself is a managed JPA <code>@Entity</code> dirty-tracked by Hibernate; when you decouple a pure domain class from a separate <code>JpaEntity</code> (Hexagonal, <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-3-spring-hexagonal">Lesson 5.3</a>) — or work in Node.js/SQLite/Prisma without dirty tracking — <em>persistence-oriented</em> (explicit <code>save(aggregate)</code>) is required and clearer (Vaughn Vernon, <em>Implementing DDD</em>, 2013).</td>
      <td>Always CRUD row-oriented; no aggregate boundary awareness.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Exposing <code>update(id, Partial&lt;BookingRow&gt;)</code> on a Repository interface.</strong> It feels convenient for a <code>PATCH /api/bookings/:id</code> endpoint: just pass <code>req.body</code> straight to <code>repo.update(id, patch)</code>. The moment you do that, your Aggregate Root is dead — any caller can send <code>{"status": "CONFIRMED", "paidDepositMinor": 0}</code> and skip every domain rule. <strong>How to avoid:</strong> A DDD Repository NEVER accepts partial column patches. Every state change loads the Aggregate Root (<code>findById</code>), invokes an intention-revealing method (<code>booking.confirm()</code>), and saves the whole Aggregate (<code>save(booking)</code>).</p></div>

<h3>2. Where does each piece of logic live? The 5-way decision guide</h3>
<p>Once teams adopt Entities, Value Objects, and Aggregates, they hit a second wall: <em>"Where should I put the rule that students on academic probation pay a 150% deposit, lab assistants get a 50% discount ONLY on non-calibrated kits, students with 3 active bookings cannot create a 4th, and HIGH_VOLTAGE templates require HIGH_VOLTAGE safety clearance?"</em></p>

<p>Think carefully about why this rule fits poorly inside <code>LabBooking</code> alone:</p>
<ul>
  <li><code>LabBooking</code> does not own a student’s academic standing (<code>PROBATION</code> vs. <code>GOOD</code>), safety certification tier, or how many <em>other</em> active bookings the student currently holds.</li>
  <li>If you force <code>LabBooking</code> to call <code>LabBookingRepository</code> to count active bookings, your Aggregate Root suddenly depends on persistence I/O — violating clean/hexagonal purity (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-2-onion-clean">Lesson 5.2</a>).</li>
  <li>Conversely, if you dump those rules into <code>BookLabFromTemplateService</code> (an Application Service), then the moment LabFlow adds a Lecturer batch-booking CLI or an Admin override flow, someone copy-pastes the discount calculation and forgets the <code>!hasCalibratedEquipment()</code> guard — silently leaking money!</li>
</ul>

<p>That exact gap is why tactical DDD distinguishes <strong>Domain Services</strong>, <strong>Factories</strong>, and <strong>Application Services</strong>:</p>

<ul>
  <li><strong>Domain Service (stateless domain referee):</strong> <em>Everyday analogy — an independent referee or lab safety inspector standing between two departments.</em> A Domain Service holds <strong>pure domain logic</strong> that involves multiple Aggregates or domain concepts (for example, <code>BookingDepositPolicyService</code> evaluating a <code>LabBooking</code> together with a <code>StudentPolicySnapshot</code>). It is <strong>stateless</strong>, lives in <code>domain/</code>, uses ubiquitous language in its name and methods (<code>assertEligibleToBook</code>, <code>quoteRequiredDeposit</code>), and performs <strong>zero SQL/HTTP/SMTP calls</strong>.</li>
  <li><strong>Factory (invariant-safe assembly line):</strong> <em>Everyday analogy — a factory quality-control assembly line.</em> Creating a <code>LabBooking</code> from a standardized Course Lab Template (<code>IOT-HV-101</code>) requires four coordinated steps: checking student eligibility &amp; safety clearance, constructing the draft Root, attaching every bundled equipment item through the Root’s caps, and applying the deposit quote. Putting all of that inside a huge constructor makes object creation tangled and hard to distinguish from reloading existing rows from SQLite. A <strong>Domain Factory</strong> (<code>LabBookingFactory</code>) encapsulates complex creation so <em>nothing invalid can ever leave the factory floor</em> — while a dedicated <code>LabBooking.reconstitute(snapshot)</code> factory serves exclusively for Repository hydration from storage.</li>
  <li><strong>Application Service (thin stage director):</strong> <em>Everyday analogy — the front-desk coordinator / stage director.</em> An Application Service (<code>BookLabFromTemplateService</code>, <code>ConfirmLabBookingService</code>) represents <strong>one user use case</strong>. It checks who is calling (authorization), parses raw input into Value Objects, starts a transaction (<code>UnitOfWork</code> / <code>@Transactional</code>), fetches Aggregates and trusted read facts via Ports, delegates 100% of business decisions to the Factory / Domain Service / Aggregate Root, calls <code>repo.save()</code>, and dispatches outbound Port calls (e.g. <code>notifier.notifyBookingConfirmed(...)</code>) <em>after</em> commit. It contains <strong>zero business rules</strong> and <strong>zero raw SDK/I/O code</strong>.</li>
  <li><strong>Infrastructure Service / Driven Adapter (the third service in Evans’s triad):</strong> Do not confuse calling an outbound Port from an Application Service with implementing technical I/O. All concrete technical I/O — sending SMTP emails, uploading files to Cloudflare R2, calling payment gateway HTTP SDKs, or hashing passwords — lives in an <strong>Infrastructure Service / Driven Adapter</strong> inside <code>infrastructure/</code>, implementing an interface (Port) defined by the inner layers.</li>
</ul>

<p>Follow this <strong>5-step decision tree</strong> whenever you are unsure where a new rule belongs:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Value Object</span><span class="lz-t">Does it validate or compute a single immutable concept?</span><span class="lz-d">E.g. rejecting negative VND, forbidding mixing VND + USD, or validating <code>BE-L302</code> format → put it in a <strong>Value Object</strong> (<code>Money</code>, <code>TimeSlot</code>, <code>LabRoomCode</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Aggregate Root</span><span class="lz-t">Does it guard an invariant inside ONE Aggregate’s state?</span><span class="lz-d">E.g. max 5 equipment units, max 2 calibrated units per asset, paid deposit &gt;= required before <code>CONFIRMED</code>, no edits after <code>CONFIRMED</code> → put it on the <strong>Aggregate Root</strong> (<code>LabBooking</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Factory</span><span class="lz-t">Is it complex multi-step construction of a brand-new Aggregate?</span><span class="lz-d">E.g. assembling a <code>LabBooking</code> from a Course Lab Template with bundled gear, eligibility checks, and initial deposit quote → put it in a <strong>Factory</strong> (<code>LabBookingFactory</code>, or a static method like <code>LabBooking.createDraft</code> when simple).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Domain Service</span><span class="lz-t">Is it a pure business rule spanning MULTIPLE Aggregates / policies?</span><span class="lz-d">E.g. comparing student standing, active booking quota, safety tier, and calibrated equipment to quote a deposit → put it in a stateless <strong>Domain Service</strong> (<code>BookingDepositPolicyService</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · App Service (+ Infra)</span><span class="lz-t">Is it use-case orchestration, authz, transaction control, or calling outbound Ports?</span><span class="lz-d">E.g. checking <code>actorId === targetId</code>, opening <code>BEGIN IMMEDIATE ... COMMIT</code>, loading/saving via Repository, and invoking <code>NotificationPort</code> post-commit → put it in a <strong>Thin Application Service</strong> (<code>application/</code>). Put the actual SMTP, R2, payment SDK, or hashing code inside an <strong>Infrastructure Service / Driven Adapter</strong> (<code>infrastructure/</code>).</span></div>
</div>

<p><strong>Side-by-side comparison of all five tactical building blocks:</strong></p>

<table>
  <thead>
    <tr>
      <th>Building block</th>
      <th>Layer</th>
      <th>Holds state?</th>
      <th>Owns TX / I/O?</th>
      <th>Knows HTTP / SQL?</th>
      <th>LabFlow AI example</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Aggregate Root</strong></td>
      <td><code>domain/</code></td>
      <td>Yes (own state + child entities)</td>
      <td>No</td>
      <td>No</td>
      <td><code>LabBooking.addEquipmentLine()</code>, <code>confirm()</code></td>
    </tr>
    <tr>
      <td><strong>Domain Factory</strong></td>
      <td><code>domain/</code></td>
      <td>No (may hold pure Domain Service ref)</td>
      <td>No</td>
      <td>No</td>
      <td><code>LabBookingFactory.createFromCourseTemplate()</code></td>
    </tr>
    <tr>
      <td><strong>Domain Service</strong></td>
      <td><code>domain/</code></td>
      <td>No (strictly stateless)</td>
      <td>No (pure functions / methods)</td>
      <td>No</td>
      <td><code>BookingDepositPolicyService.quoteRequiredDeposit()</code></td>
    </tr>
    <tr>
      <td><strong>Repository</strong></td>
      <td>Interface in <code>domain/</code>, adapter in <code>infrastructure/</code></td>
      <td>No (wraps DB handle)</td>
      <td>DB I/O only (NO TX commit!)</td>
      <td>Adapter only</td>
      <td><code>LabBookingRepository</code> → <code>SqliteLabBookingRepository</code></td>
    </tr>
    <tr>
      <td><strong>Application Service</strong></td>
      <td><code>application/</code></td>
      <td>No (injected ports only)</td>
      <td><strong>Yes — owns TX boundary &amp; port calls</strong></td>
      <td>No HTTP/SQL directly; calls Ports</td>
      <td><code>BookLabFromTemplateService.execute()</code></td>
    </tr>
  </tbody>
</table>

<p><strong>Four forms of DDD Factory — and how they differ from GoF Factory Method:</strong> In <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-4-1-creational">SWD392 Lesson 4.1</a>, GoF Factory Method focuses on decoupling which concrete subclass (<code>PdfReport</code> vs. <code>ExcelReport</code>) gets instantiated. A <strong>DDD Factory</strong> focuses on <em>protecting domain invariants during complex Aggregate assembly</em>. Choose the lightest form that fits:</p>

<table>
  <thead>
    <tr>
      <th>DDD Factory form</th>
      <th>When to use</th>
      <th>LabFlow AI example</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Static Factory Method on the Aggregate Root</strong></td>
      <td>Simple creation needing only arguments already passed in; keeps constructor <code>private</code>.</td>
      <td><code>LabBooking.createDraft(&#123; id, studentId, roomCode, slot, roomBaseDeposit &#125;)</code></td>
    </tr>
    <tr>
      <td><strong>2. Factory Method on another Aggregate</strong></td>
      <td>One Aggregate naturally spawns another (e.g. a <code>CourseTemplate</code> entity spawns a draft <code>LabBooking</code>) without extra cross-aggregate policies.</td>
      <td><code>courseTemplate.spawnDraftBooking(bookingId, studentId, slot)</code> (when no student standing check is required)</td>
    </tr>
    <tr>
      <td><strong>3. Standalone Domain Factory class</strong></td>
      <td>Assembly combines multiple inputs + a Domain Service policy (template specs + student standing + safety clearance + deposit quote).</td>
      <td><code>LabBookingFactory.createFromCourseTemplate(...)</code> using <code>BookingDepositPolicyService</code></td>
    </tr>
    <tr>
      <td><strong>4. Persistence Hydration Factory (<code>reconstitute</code>)</strong></td>
      <td>Reloading an existing Aggregate from SQL without re-running "new booking" creation policies (e.g. old historical bookings).</td>
      <td><code>LabBooking.reconstitute(snapshot)</code> called strictly by <code>SqliteLabBookingRepository</code></td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Turning every noun into a Domain Service (the "Service-itis" trap).</strong> After learning Domain Services, beginners strip all behavior out of <code>LabBooking</code> and write <code>LabBookingDomainService.confirmBooking(booking)</code>, <code>LabBookingDomainService.addLine(booking, line)</code> — turning <code>LabBooking</code> into a dumb data bag of getters and setters! That creates an <strong>Anemic Domain Model</strong> (which we dissect in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Lesson 7.5</a>). <strong>Rule of thumb:</strong> Reach for a Domain Service ONLY as a <em>second choice</em> when a genuine domain concept clearly spans multiple Aggregates or policies and feels unnatural on any single Aggregate.</p></div>

<h3>3. The Thin Application Service — and how all 4 layers collaborate</h3>
<p>A <strong>Thin Application Service</strong> typically sits at 25–50 lines per use case. Look at how a single request travels down through LabFlow AI’s four layers without a single business rule leaking into HTTP, SQL, or orchestration:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Driving Adapter (HTTP / CLI)</span><span class="lz-v">Express route or Spring <code>@RestController</code> extracts authenticated <code>actorStudentId</code> from JWT/session, validates JSON syntax, builds a plain <code>BookFromTemplateCommand</code>, calls the Application Service, and maps <code>DomainError.code</code> to HTTP <code>400/403/409/422</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Thin Application Service</span><span class="lz-v"><code>BookLabFromTemplateService</code> checks authorization (<code>actorId.equals(targetId)</code>), opens <code>uow.runInTransaction()</code>, loads trusted template &amp; student standing via Ports, delegates assembly to <code>LabBookingFactory</code>, calls <code>bookingRepo.save()</code>, and triggers <code>notifier</code> ONLY after commit succeeds.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Pure Domain Core</span><span class="lz-v"><code>LabBookingFactory</code> + <code>BookingDepositPolicyService</code> (Domain Service) + <code>LabBooking</code> (Aggregate Root) + Value Objects execute 100% of business rules in RAM with zero I/O, zero SQL, and sub-millisecond unit tests.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Driven Adapters (Infra)</span><span class="lz-v"><code>SqliteLabBookingRepository</code> persists ONE <code>LabBooking</code> Aggregate into TWO SQL tables (<code>lab_bookings</code> + <code>lab_booking_lines</code>) with optimistic version check (<code>WHERE id=? AND version=?</code>); <code>NotificationPort</code> adapter sends email/webhook in production or records in-memory in sandbox/tests.</span></div>
</div>

<p><strong>Why the transaction boundary belongs to the Application Service (NOT the Repository):</strong> Suppose <code>ConfirmLabBookingService</code> must load a booking, verify ownership, record deposit payment, transition to <code>CONFIRMED</code>, and save both the parent row and child lines (and later in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a>, write a row to an outbox table in the <em>same</em> local transaction). If <code>repo.save()</code> committed its own hidden transaction, you could never roll back cleanly if a second step failed — or hold a consistent read-check-write transaction. Wrapping the use case in <code>UnitOfWork.runInTransaction()</code> (Node.js) or <code>@Transactional</code> (Spring Boot) keeps atomicity right at the use-case boundary, while keeping external side effects (emails, webhooks, R2 uploads) strictly <em>outside</em> the DB transaction so you never hold database locks across slow network calls — or email a student about a booking that later rolled back!</p>

<div class="note-ct"><strong>Real incident on cuongthai.com (10/10/2026) — why isolating external side effects behind Application Service Ports matters:</strong> Running dev/tests locally on a developer machine with real Cloudflare R2 and email credentials left <strong>98 test garbage files</strong> on the production R2 bucket (requiring manual cleanup) and caused an automated run to send real report emails outward, triggering dozens of bounced messages to fake addresses. The fix was enforcing a storage + email sandbox whenever the environment is not production (mandatory and auto-enabled in tests). Look at how Thin Application Services + pure Domain layers prevent this structurally: <strong>100% of domain rules</strong> (<code>LabBooking</code>, <code>BookingDepositPolicyService</code>, <code>LabBookingFactory</code>) run in pure memory with zero ports; even Application Service tests inject an in-memory <code>NotificationPort</code> stub — so running your test suite can NEVER accidentally touch production R2 buckets or real SMTP servers! (Similarly, cuongthai.com’s AI gateway routes all LLM calls through one centralized gateway mapped by task rather than letting modules call provider SDKs directly — the same Port/Adapter discipline at service scale.)</div>

<h3>4. "What if…?" and the attacker’s view: table-CRUD backdoors, BOLA, and client-forged pricing</h3>
<p>Before writing code, ask three "What if…?" questions — and look at how a malicious user exploits sloppy Repository/Service boundaries:</p>

<ul>
  <li><strong>What if we create <code>EquipmentLineRepository</code> so the frontend can add one equipment item at a time via <code>POST /api/booking-lines</code>?</strong> Every invariant on <code>LabBooking</code> collapses. An attacker (or even an innocent secondary feature) sends <code>POST /api/booking-lines</code> with <code>quantity: 4</code> against an already <code>CONFIRMED</code> booking. The DB inserts the row with zero error, breaking the 5-unit limit and leaving <code>paidDeposit</code> lower than the actual equipment borrowed!</li>
  <li><strong>What if a junior developer copies the deposit discount logic into a second Application Service (e.g., an admin CLI script)?</strong> Within two sprints, the business updates the rule ("no 50% lab-assistant discount on calibrated oscilloscopes"). Web gets updated, CLI does not. Two entry points now produce two different prices for the exact same booking.</li>
  <li><strong>What if the client sends <code>unitDepositMinor: 0</code> or another student’s <code>targetStudentId</code> in the HTTP request?</strong> If the Application Service blindly trusts prices from <code>req.body</code> instead of loading trusted specs from <code>CourseTemplateCatalogPort</code>, or forgets ownership authorization (<strong>BOLA — Broken Object Level Authorization</strong>), an attacker books expensive lab gear for 0 VND or cancels a classmate’s lab reservation.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Attack Vector</span><span class="lz-t">Exploiting Table CRUD + Fat Service</span><span class="lz-d">Attacker sends <code>POST /api/booking-lines</code> directly to child table, or sends <code>PATCH /api/bookings/:id</code> with <code>&#123;"status":"CONFIRMED","paidDepositMinor":0&#125;</code>, or swaps <code>targetStudentId</code> to another student’s ID.</span></div>
  <div class="lz-step"><span class="lz-k">Defense Layer 1</span><span class="lz-t">Thin App Service Authz &amp; Trusted Lookup</span><span class="lz-d">Checks <code>actorId.equals(targetId)</code> (blocks BOLA) and loads official prices &amp; safety tiers from <code>CourseTemplateCatalogPort</code> / <code>StudentPolicyDirectoryPort</code> — NEVER trusting client-supplied fees or tiers.</span></div>
  <div class="lz-step"><span class="lz-k">Defense Layer 2</span><span class="lz-t">Factory + Domain Service Guard</span><span class="lz-d"><code>LabBookingFactory</code> invokes <code>BookingDepositPolicyService</code> to verify <code>HIGH_VOLTAGE</code> clearance, active quota (&lt;= 3), and single-source-of-truth pricing across Web, CLI, and jobs.</span></div>
  <div class="lz-step"><span class="lz-k">Defense Layer 3</span><span class="lz-t">Aggregate-Only Repository + CI Gate</span><span class="lz-d">No <code>EquipmentLineRepository</code> exists; no <code>updateRaw(Partial&lt;T&gt;)</code> exists; SQLite adapter enforces optimistic locking; CI fitness function fails build if any dev tries to re-introduce a child repository.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Sending emails or webhooks INSIDE the database transaction.</strong> Calling <code>await emailClient.send(...)</code> before <code>COMMIT</code> causes two severe failures: (1) if the SMTP server hangs for 8 seconds, your PostgreSQL row locks stay held for 8 seconds, stalling concurrent bookings; (2) if <code>COMMIT</code> later fails with an optimistic lock conflict or constraint error, the student already received a "Booking Confirmed!" email for a reservation that does not exist! <strong>How to avoid:</strong> Always trigger notifications <em>after</em> <code>uow.runInTransaction()</code> commits — or for guaranteed delivery even if the Node process crashes right after commit, use the <strong>Transactional Outbox</strong> pattern (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a>).</p></div>

<h3>5. Step-by-step hands-on in TypeScript/Node.js and <code>node:sqlite</code> (zero external packages)</h3>
<p>Every script below runs directly on Node 22.18+ / Node 26+ with built-in type stripping and built-in <code>node:sqlite</code> (on older Node 22.x before 22.18, pass <code>--experimental-strip-types</code>). All source files live in <code>chay/swarch-7-3-repository-service/</code> with clean hexagonal directories: <code>src/domain/</code>, <code>src/application/</code>, and <code>src/infrastructure/</code>. Measurements shown below were recorded on the authoring machine (<code>macOS arm64</code>, <code>Node v26.8.1</code>) — timings on your machine will differ slightly.</p>

<h4>Demo 1: Table-based Repository &amp; Fat Service drift vs. Clean Tactical DDD</h4>
<p>First inspect the stateless <strong>Domain Service</strong> (<code>src/domain/booking-pricing-domain-service.ts</code>) and <strong>Domain Factory</strong> (<code>src/domain/booking-factory.ts</code>) — zero database or HTTP imports anywhere:</p>

<pre><code class="language-typescript"><span class="tok-comment">// src/domain/booking-pricing-domain-service.ts (excerpt — pure Domain Service)</span>
<span class="tok-keyword">export class</span> BookingDepositPolicyService {
  <span class="tok-keyword">static readonly</span> MAX_ACTIVE_BOOKINGS_PER_STUDENT = 3;
  <span class="tok-keyword">static readonly</span> PROBATION_SURCHARGE_PCT = 150;
  <span class="tok-keyword">static readonly</span> LAB_ASSISTANT_DISCOUNT_PCT = 50;

  assertEligibleToBook(profile: StudentPolicySnapshot, requiresHighVoltage: <span class="tok-keyword">boolean</span>): <span class="tok-keyword">void</span> {
    <span class="tok-keyword">if</span> (profile.standing === <span class="tok-string">'SUSPENDED'</span>) {
      <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'STUDENT_SUSPENDED'</span>, <span class="tok-string">&#96;Student &#36;{profile.studentId} is suspended from lab reservations&#96;</span>);
    }
    <span class="tok-keyword">if</span> (profile.activeBookingCount &gt;= BookingDepositPolicyService.MAX_ACTIVE_BOOKINGS_PER_STUDENT) {
      <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'ACTIVE_BOOKING_QUOTA_EXCEEDED'</span>, <span class="tok-string">&#96;Student &#36;{profile.studentId} already has &#36;{profile.activeBookingCount} active bookings (max &#36;{BookingDepositPolicyService.MAX_ACTIVE_BOOKINGS_PER_STUDENT})&#96;</span>);
    }
    <span class="tok-keyword">if</span> (requiresHighVoltage &amp;&amp; profile.safetyTier !== <span class="tok-string">'HIGH_VOLTAGE'</span>) {
      <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'SAFETY_CLEARANCE_REQUIRED'</span>, <span class="tok-string">&#96;Student &#36;{profile.studentId} has &#36;{profile.safetyTier} tier; HIGH_VOLTAGE clearance required&#96;</span>);
    }
  }

  quoteRequiredDeposit(booking: LabBooking, profile: StudentPolicySnapshot): DepositQuote {
    <span class="tok-keyword">const</span> baseTotal = booking.roomBaseDeposit.add(booking.rawEquipmentSubtotal());
    <span class="tok-keyword">if</span> (profile.standing === <span class="tok-string">'PROBATION'</span>) {
      <span class="tok-keyword">return</span> Object.freeze({ baseTotal, ratePct: 150, finalRequired: baseTotal.percent(150), adjustmentReason: <span class="tok-string">'PROBATION_SURCHARGE_150_PCT'</span> });
    }
    <span class="tok-keyword">if</span> (profile.labAssistantWaiver &amp;&amp; !booking.hasCalibratedEquipment()) {
      <span class="tok-keyword">return</span> Object.freeze({ baseTotal, ratePct: 50, finalRequired: baseTotal.percent(50), adjustmentReason: <span class="tok-string">'LAB_ASSISTANT_DISCOUNT_50_PCT'</span> });
    }
    <span class="tok-keyword">return</span> Object.freeze({ baseTotal, ratePct: 100, finalRequired: baseTotal, adjustmentReason: <span class="tok-string">'STANDARD_RATE'</span> });
  }
}</code></pre>

<p>Next, inspect the <strong>Domain Factory</strong> (<code>src/domain/booking-factory.ts</code>) that assembles a 100% invariant-compliant <code>LabBooking</code> from a Course Lab Template. Notice how passing the full <code>quote</code> into <code>applyQuotedRequiredDeposit(quote)</code> lets <code>LabBooking</code> validate <code>quote.baseTotal &gt;= roomBaseDeposit + rawEquipmentSubtotal</code> and <code>quote.baseTotal.percent(quote.ratePct) === quote.finalRequired</code>, then persist both <code>depositRatePct</code> and any flat <code>policyFlatSurcharge</code> (the difference between <code>quote.baseTotal</code> and the raw room+equipment subtotal, e.g., an extended-session fee) on the Aggregate and its SQLite snapshot. Any subsequent <code>addEquipmentLine()</code> on a <code>DRAFT</code> booking computes <code>(roomBaseDeposit + rawEquipmentSubtotal + policyFlatSurcharge).percent(depositRatePct)</code> — preserving both flat surcharges and a 150% probation multiplier (while revoking a 50% waiver if calibrated gear is added), and <code>recordDepositPayment()</code> enforces <code>assertDraft()</code> so <code>CONFIRMED</code> bookings stay immutable:</p>

<pre><code class="language-typescript"><span class="tok-comment">// src/domain/booking-factory.ts (excerpt — Domain Factory assembling an Aggregate from a template)</span>
<span class="tok-keyword">export class</span> LabBookingFactory {
  <span class="tok-keyword">private readonly</span> policyService: BookingDepositPolicyService;
  <span class="tok-keyword">constructor</span>(policyService: BookingDepositPolicyService) { <span class="tok-keyword">this</span>.policyService = policyService; }

  createFromCourseTemplate(params: {
    bookingId: BookingId; studentId: StudentId; slot: TimeSlot;
    template: LabCourseTemplateSpec; studentProfile: StudentPolicySnapshot;
  }): { <span class="tok-keyword">readonly</span> booking: LabBooking; <span class="tok-keyword">readonly</span> adjustmentReason: <span class="tok-keyword">string</span> } {
    <span class="tok-comment">// 1. Cross-aggregate eligibility check via Domain Service</span>
    <span class="tok-keyword">this</span>.policyService.assertEligibleToBook(params.studentProfile, params.template.requiresHighVoltage);
    <span class="tok-comment">// 2. Construct Aggregate Root shell via static factory method</span>
    <span class="tok-keyword">const</span> booking = LabBooking.createDraft({
      id: params.bookingId, studentId: params.studentId, roomCode: LabRoomCode.of(params.template.roomCode),
      slot: params.slot, roomBaseDeposit: Money.of(params.template.roomBaseDepositMinor, <span class="tok-string">'VND'</span>),
      templateCode: params.template.templateCode,
    });
    <span class="tok-comment">// 3. Attach bundled items through Root invariants (5-unit cap, calibrated cap)</span>
    <span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> item <span class="tok-keyword">of</span> params.template.items) {
      booking.addEquipmentLine(EquipmentAssetId.of(item.assetId), item.calibrated, item.quantity, Money.of(item.unitDepositMinor, <span class="tok-string">'VND'</span>));
    }
    <span class="tok-comment">// 4. Apply DepositQuote (preserving ratePct &amp; any flat policy surcharge on later DRAFT edits)</span>
    <span class="tok-keyword">const</span> quote = <span class="tok-keyword">this</span>.policyService.quoteRequiredDeposit(booking, params.studentProfile);
    booking.applyQuotedRequiredDeposit(quote);
    <span class="tok-keyword">return</span> Object.freeze({ booking, adjustmentReason: quote.adjustmentReason });
  }
}</code></pre>

<p>Now inspect how the <strong>Thin Application Service</strong> (<code>src/application/book-lab-from-template-use-case.ts</code>) orchestrates without embedding a single pricing percentage or equipment cap:</p>

<pre><code class="language-typescript"><span class="tok-comment">// src/application/book-lab-from-template-use-case.ts (excerpt — Thin Application Service)</span>
execute(cmd: BookFromTemplateCommand): BookFromTemplateResult {
  <span class="tok-comment">// 1. Authorization (prevent BOLA)</span>
  <span class="tok-keyword">const</span> actorId = StudentId.of(cmd.actorStudentId);
  <span class="tok-keyword">const</span> targetId = StudentId.of(cmd.targetStudentId);
  <span class="tok-keyword">if</span> (!actorId.equals(targetId)) {
    <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'FORBIDDEN_ACTOR'</span>, <span class="tok-string">&#96;Actor &#36;{actorId.value} is not allowed to book for &#36;{targetId.value}&#96;</span>);
  }
  <span class="tok-keyword">const</span> slot = TimeSlot.fromIso(cmd.startIso, cmd.endIso);

  <span class="tok-comment">// 2. Transaction boundary owns load -&gt; factory/domain -&gt; save</span>
  <span class="tok-keyword">const</span> result = <span class="tok-keyword">this</span>.uow.runInTransaction(() =&gt; {
    <span class="tok-keyword">const</span> template = <span class="tok-keyword">this</span>.templateCatalog.findByCode(cmd.templateCode);
    <span class="tok-keyword">if</span> (!template) <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'TEMPLATE_NOT_FOUND'</span>, <span class="tok-string">&#96;Unknown lab template: &#36;{cmd.templateCode}&#96;</span>);
    <span class="tok-keyword">const</span> standing = <span class="tok-keyword">this</span>.studentDirectory.findStanding(targetId);
    <span class="tok-keyword">if</span> (!standing) <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'STUDENT_NOT_FOUND'</span>, <span class="tok-string">&#96;Student not found: &#36;{targetId.value}&#96;</span>);

    <span class="tok-keyword">const</span> activeBookingCount = <span class="tok-keyword">this</span>.bookingRepo.countActiveForStudent(targetId);
    <span class="tok-keyword">const</span> bookingId = <span class="tok-keyword">this</span>.bookingRepo.nextIdentity(cmd.yyyymmdd);

    <span class="tok-comment">// 3. Delegate ALL assembly &amp; domain policy to Factory + Domain Service</span>
    <span class="tok-keyword">const</span> { booking, adjustmentReason } = <span class="tok-keyword">this</span>.factory.createFromCourseTemplate({
      bookingId, studentId: targetId, slot, template,
      studentProfile: { ...standing, activeBookingCount },
    });
    <span class="tok-keyword">this</span>.bookingRepo.save(booking);
    <span class="tok-keyword">return</span> {
      bookingId: booking.id.value, status: booking.getStatus(),
      totalUnits: booking.totalEquipmentUnits(),
      requiredDepositMinor: booking.getRequiredDeposit().amountMinor,
      adjustmentReason, version: booking.getVersion(),
    };
  });

  <span class="tok-comment">// 4. External side effect strictly AFTER transaction commit</span>
  <span class="tok-keyword">this</span>.notifier.notifyBookingCreated(result.bookingId, targetId.value, result.requiredDepositMinor);
  <span class="tok-keyword">return</span> result;
}</code></pre>

<div class="callout warn"><p><strong>Concurrency check (connecting back to <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2</a>):</strong> Look closely at <code>countActiveForStudent(targetId)</code> right above. In Lesson 7.2, you saw that checking a set-based cap with <code>SELECT COUNT(*)</code> races when two requests execute simultaneously. In Demo 2 below, SQLite avoids this race because <code>SqliteUnitOfWork</code> starts transactions with <code>BEGIN IMMEDIATE</code>, acquiring a database-wide write lock upfront so two transactions never read <code>count = 2</code> concurrently. On <strong>PostgreSQL / Spring Boot</strong> with default <code>@Transactional</code> (<code>READ COMMITTED</code>), <code>countByStudentIdAndStatusIn</code> alone WILL race if a student clicks "Book" in two browser tabs at the same instant (both read <code>2</code>, both insert → <code>4</code> active bookings). Under PostgreSQL/Spring Boot, serialize per student by locking the student row (<code>SELECT ... FOR UPDATE</code> / JPA <code>@Lock(LockModeType.PESSIMISTIC_WRITE)</code>), acquiring a transaction-scoped advisory lock (<code>pg_advisory_xact_lock</code>), or introducing a dedicated <code>StudentBookingQuota</code> Aggregate with <code>@Version</code> optimistic locking.</p></div>

<p>Run Demo 1 to watch both the anti-pattern failures (backdoor child insert + Web/CLI pricing drift) and the clean DDD stack blocking every violation:</p>

<pre><code class="language-bash">node chay/swarch-7-3-repository-service/01-table-repo-fat-service-vs-ddd.ts</code></pre>
<div class="out">=== PART A: ANTI-PATTERN (Table-based BookingLineRepository + Fat Services) ===
[BACKDOOR_INSERT_SUCCEEDED] booking=BKG-20261206-0001 | status=CONFIRMED | totalUnits=6 (cap=5 BROKEN!) | paid=500000 VND (deposit NOT recalculated!)
[RULE_DRIFT] Web FatService quoted=600000 VND | CLI FatService quoted=300000 VND (silent 300,000 VND leak!)

=== PART B: CLEAN TACTICAL DDD (Factory + Domain Service + Thin App Service + Aggregate Repo) ===
[OK_CALIBRATED_KIT] id=BKG-20261210-0001 | units=4 | required=600000 VND | reason=STANDARD_RATE
[OK_ASSISTANT_WAIVER] id=BKG-20261211-0002 | units=3 | required=110000 VND | reason=LAB_ASSISTANT_DISCOUNT_50_PCT
[OK_PROBATION_SURCHARGE] id=BKG-20261212-0003 | units=4 | required=900000 VND | reason=PROBATION_SURCHARGE_150_PCT
[BLOCKED_BY_DOMAIN_SERVICE] SAFETY_CLEARANCE_REQUIRED: Student SE180101 has BASIC tier; HIGH_VOLTAGE clearance required
[BLOCKED_BY_APP_SERVICE_AUTHZ] FORBIDDEN_ACTOR: Actor SE180101 is not allowed to book for SE180412
[NOTIFICATIONS_DISPATCHED_POST_COMMIT] count=3 | items=CREATED:BKG-20261210-0001:SE180412:600000, CREATED:BKG-20261211-0002:SE180412:110000, CREATED:BKG-20261212-0003:SE180999:900000</div>

<p>Look at those 6 lines in Part B: the lab assistant (<code>SE180412</code>) paid full <code>600,000 VND</code> for the calibrated high-voltage kit, automatically received the 50% discount (<code>110,000 VND</code>) on the basic Arduino kit, the probation student (<code>SE180999</code>) paid 150% (<code>900,000 VND</code>), the uncertified student (<code>SE180101</code>) was stopped by the Domain Service inside the Factory, the BOLA attempt was stopped at the Thin Application Service, and notifications fired <strong>only for the 3 committed bookings</strong>.</p>

<h4>Demo 2: Real <code>node:sqlite</code> — ONE Aggregate Repository mapping atomically to TWO SQL tables</h4>
<p>In <code>src/infrastructure/sqlite-booking-repository.ts</code>, <code>SqliteLabBookingRepository</code> implements the <code>LabBookingRepository</code> Port. Notice three key architectural details: (1) <code>findById()</code> reads both <code>lab_bookings</code> and <code>lab_booking_lines</code> and rebuilds the Aggregate strictly through <code>LabBooking.reconstitute(...)</code> without re-running creation policies; (2) <code>save()</code> writes both tables inside the caller’s <code>SqliteUnitOfWork</code> transaction with optimistic version check (<code>WHERE id = ? AND version = ?</code>); (3) UI listing queries go through a separate <code>BookingReadQuery</code> port in <code>src/application/booking-read-query.ts</code> (implemented by <code>SqliteBookingReadQuery</code>) so flat read DTOs never pollute <code>domain/</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// src/infrastructure/sqlite-booking-repository.ts (excerpt — 1 Aggregate Root &lt;-&gt; 2 SQL tables)</span>
findById(id: BookingId): LabBooking | <span class="tok-keyword">null</span> {
  <span class="tok-keyword">const</span> row = <span class="tok-keyword">this</span>.db.prepare(<span class="tok-string">'SELECT * FROM lab_bookings WHERE id = ?'</span>).get(id.value) <span class="tok-keyword">as</span> Record&lt;<span class="tok-keyword">string</span>, <span class="tok-keyword">unknown</span>&gt; | <span class="tok-keyword">undefined</span>;
  <span class="tok-keyword">if</span> (!row) <span class="tok-keyword">return null</span>;
  <span class="tok-keyword">const</span> lineRows = <span class="tok-keyword">this</span>.db.prepare(
    <span class="tok-string">'SELECT line_id, asset_id, calibrated, quantity, unit_deposit_minor FROM lab_booking_lines WHERE booking_id = ? ORDER BY line_id'</span>
  ).all(id.value) <span class="tok-keyword">as</span> Array&lt;Record&lt;<span class="tok-keyword">string</span>, <span class="tok-keyword">unknown</span>&gt;&gt;;

  <span class="tok-keyword">return</span> LabBooking.reconstitute({
    id: String(row.id), studentId: String(row.student_id), roomCode: String(row.room_code),
    templateCode: row.template_code === <span class="tok-keyword">null</span> ? <span class="tok-keyword">null</span> : String(row.template_code),
    startMs: Number(row.start_ms), endMs: Number(row.end_ms),
    roomBaseDepositMinor: Number(row.room_base_deposit_minor), depositRatePct: Number(row.deposit_rate_pct),
    policyFlatSurchargeMinor: Number(row.policy_flat_surcharge_minor),
    requiredDepositMinor: Number(row.required_deposit_minor), paidDepositMinor: Number(row.paid_deposit_minor),
    status: String(row.status) <span class="tok-keyword">as</span> BookingStatus, version: Number(row.version),
    lines: lineRows.map((l) =&gt; ({
      lineId: String(l.line_id), assetId: String(l.asset_id), calibrated: Number(l.calibrated) === 1,
      quantity: Number(l.quantity), unitDepositMinor: Number(l.unit_deposit_minor),
    })),
  });
}

save(booking: LabBooking): <span class="tok-keyword">void</span> {
  <span class="tok-keyword">const</span> snap = booking.toPersistenceSnapshot();
  <span class="tok-keyword">const</span> nextVersion = snap.version + 1;

  <span class="tok-keyword">if</span> (snap.version === 0) {
    <span class="tok-keyword">this</span>.db.prepare(<span class="tok-string">'INSERT INTO lab_bookings (...) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'</span>)
      .run(snap.id, snap.studentId, snap.roomCode, snap.templateCode, snap.startMs, snap.endMs,
           snap.roomBaseDepositMinor, snap.depositRatePct, snap.policyFlatSurchargeMinor, snap.requiredDepositMinor, snap.paidDepositMinor, snap.status, nextVersion);
  } <span class="tok-keyword">else</span> {
    <span class="tok-keyword">const</span> info = <span class="tok-keyword">this</span>.db.prepare(
      <span class="tok-string">'UPDATE lab_bookings SET deposit_rate_pct = ?, policy_flat_surcharge_minor = ?, required_deposit_minor = ?, paid_deposit_minor = ?, status = ?, version = ? WHERE id = ? AND version = ?'</span>
    ).run(snap.depositRatePct, snap.policyFlatSurchargeMinor, snap.requiredDepositMinor, snap.paidDepositMinor, snap.status, nextVersion, snap.id, snap.version);
    <span class="tok-keyword">if</span> (info.changes === 0) {
      <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'OPTIMISTIC_LOCK_CONFLICT'</span>, <span class="tok-string">&#96;Concurrent update detected on &#36;{snap.id} (expected version=&#36;{snap.version})&#96;</span>);
    }
    <span class="tok-keyword">this</span>.db.prepare(<span class="tok-string">'DELETE FROM lab_booking_lines WHERE booking_id = ?'</span>).run(snap.id);
  }
  <span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> line <span class="tok-keyword">of</span> snap.lines) {
    <span class="tok-keyword">this</span>.db.prepare(<span class="tok-string">'INSERT INTO lab_booking_lines (...) VALUES (?, ?, ?, ?, ?, ?)'</span>)
      .run(snap.id, line.lineId, line.assetId, line.calibrated ? 1 : 0, line.quantity, line.unitDepositMinor);
  }
  booking.markPersistedVersion(nextVersion);
}</code></pre>

<p>Run Demo 2 and watch atomic two-table persistence, full reconstitution, optimistic lock rejection, rollback safety, and the flat SQL Read Query DTO:</p>

<pre><code class="language-bash">node chay/swarch-7-3-repository-service/02-aggregate-repo-sqlite.ts</code></pre>
<div class="out">=== STEP 1: Save ONE Aggregate -&gt; writes TWO SQL tables atomically ===
[SAVED_AGGREGATE] id=BKG-20261215-0001 | version=1 | required=550000 VND | sql_tables: lab_bookings=1, lab_booking_lines=2

=== STEP 2: Reconstitute full Aggregate from 2 SQL tables &amp; confirm ===
[RECONSTITUTED] id=BKG-20261215-0001 | status=DRAFT | lines=2 | totalUnits=3 | version=1
[CONFIRMED_VIA_USE_CASE] id=BKG-20261215-0001 | status=CONFIRMED | version=2

=== STEP 3: Stale Aggregate copy rejected by optimistic lock (no silent overwrite) ===
[STALE_WRITE_BLOCKED] OPTIMISTIC_LOCK_CONFLICT: Concurrent update detected on BKG-20261215-0001 (expected version=1)

=== STEP 4: Transaction rollback undoes an executed SQL UPDATE when a second step fails ===
[MID_TX_SQLITE_WRITE] SQL UPDATE executed inside tx -&gt; status=CANCELLED | version=3
[TX_ROLLED_BACK] OUTBOX_WRITE_FAILED | sqliteRestored: status=CONFIRMED | version=2 | paidDeposit=550000 VND

=== STEP 5: Flat SQL Read Query bypasses Aggregate hydration for UI table ===
[READ_DTO] bookingId=BKG-20261215-0001 | room=BE-L302 | status=CONFIRMED | lineCount=2 | totalUnits=3 | required=550000 VND
[POST_COMMIT_NOTIFICATIONS] NOTIFY_CREATED(BKG-20261215-0001, SE180412, 550000) -&gt; NOTIFY_CONFIRMED(BKG-20261215-0001, SE180412)</div>

<p>Pay close attention to <strong>Step 4</strong>: inside <code>uow.runInTransaction()</code>, write #1 (<code>live.cancel()</code> followed by <code>repo.save(live)</code>) <strong>actually executed SQL <code>UPDATE lab_bookings</code></strong> plus <code>DELETE/INSERT lab_booking_lines</code> — proven by the mid-transaction query reading <code>status=CANCELLED | version=3</code> straight from SQLite! Then write #2 inside the same <code>UnitOfWork</code> failed with <code>OUTBOX_WRITE_FAILED</code>. Because <code>SqliteUnitOfWork</code> owns the transaction boundary (<code>BEGIN IMMEDIATE ... ROLLBACK</code>) instead of letting <code>repo.save()</code> auto-commit, SQLite rolled back the executed <code>UPDATE</code> completely and restored <code>status=CONFIRMED | version=2 | paidDeposit=550000 VND</code>.</p>

<h4>Demo 3: Automated CI fitness function enforcing Tactical DDD boundaries</h4>
<p>Code reviews alone cannot stop a rushed developer on Friday night from adding <code>EquipmentLineRepository</code> or pasting <code>* 0.5</code> into an Application Service. Just like in <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>, we codify our tactical rules as an executable fitness function (<code>03-tactical-ddd-fitness-auditor.ts</code>) and run it against both an intentionally bad fixture and our clean <code>src/</code> tree (note: this lightweight script uses regex for zero-dependency clarity; in production TypeScript repos, pair it with ESLint custom rules or <code>ts-morph</code> AST checks, and ArchUnit in Spring Boot):</p>

<pre><code class="language-bash">node chay/swarch-7-3-repository-service/03-tactical-ddd-fitness-auditor.ts</code></pre>
<div class="out">=== FITNESS AUDIT: fixtures/bad-architecture ===
Verdict: FAIL | violations=4
  - [REPO_FOR_CHILD_ENTITY] fat-service-and-table-repo.ts: Found child-table repository "EquipmentLineRepository" — Repositories must exist ONLY per Aggregate Root
  - [DOMAIN_IMPORTS_INFRA] fat-service-and-table-repo.ts: Domain/model file imports persistence or HTTP infrastructure directly
  - [APP_SERVICE_EMBEDDED_DOMAIN_RULE] fat-service-and-table-repo.ts: Application Service embeds domain cap constants or pricing percentages instead of delegating to Domain
  - [GENERIC_CRUD_REPO_LEAK] fat-service-and-table-repo.ts: Repository interface exposes generic Partial&lt;T&gt; / updateRaw() bypass instead of whole-Aggregate save()

=== FITNESS AUDIT: src (clean LabFlow DDD) ===
Verdict: PASS | violations=0</div>

<h4>Demo 4: Sub-millisecond Domain tests &amp; SQLite Repository tests with <code>node --test</code></h4>
<p>Run the built-in <code>node:test</code> suite to measure how fast Domain Service and Factory unit tests run when decoupled from SQLite, HTTP, and external APIs:</p>

<pre><code class="language-bash">node --test chay/swarch-7-3-repository-service/04-repository-service-factory.test.ts</code></pre>
<div class="out">✔ Domain Service computes probation surcharge and assistant waiver with zero DB or mocks (0.871541ms)
✔ Factory rejects student without HIGH_VOLTAGE safety clearance before constructing Aggregate (0.338875ms)
✔ Factory enforces active booking quota across aggregates via Domain Service (0.091458ms)
✔ SQLite Repository persists 1 Aggregate into 2 SQL tables, reconstitutes cleanly, and supports Read Query DTOs (1.635625ms)
✔ Thin Application Service blocks BOLA when actor attempts to confirm another student booking (0.400166ms)
✔ Aggregate preserves probation 150% surcharge on subsequent addEquipmentLine() and blocks payment after CONFIRMED (0.146334ms)
✔ SqliteUnitOfWork rolls back executed SQL UPDATE when a second step in the same transaction fails (0.479333ms)
✔ Aggregate accepts flat policy surcharge in DepositQuote, persists it via SQLite, and rejects forged quotes (12.269458ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 134.77475</div>

<p>Measured on the authoring machine (<code>macOS arm64</code>, <code>Node v26.8.1</code>): every pure Domain Service, Factory, and Aggregate unit test finished in <strong>around 1 millisecond or less</strong> with zero Docker containers, zero database setup, and zero risk of touching production storage or email servers.</p>

<h3>6. On the Spring Boot &amp; Java 21 side: Domain Port vs. package-private <code>JpaRepository</code></h3>
<p>If your team works in Java 21 + Spring Boot (like many outsourcing projects at FPT Software), the exact same four tactical roles map cleanly to Java types. First, here is our pure OpenJDK 21 program (<code>05-JavaTacticalDddDemo.java</code>) running <code>DepositPolicyService</code> (Domain Service), <code>LabBookingFactory</code> (Factory), <code>LabBookingRepository</code> (Aggregate Port), and <code>ConfirmBookingUseCase</code> (Thin Application Service):</p>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/swarch-7-3-repository-service/05-JavaTacticalDddDemo.java (runnable on JDK 21)</span>
<span class="tok-keyword">static final class</span> DepositPolicyService {
    DepositQuote quoteRequiredDeposit(LabBooking booking, StudentPolicy student) {
        Money base = booking.rawTotal();
        <span class="tok-keyword">if</span> (<span class="tok-string">"PROBATION"</span>.equals(student.standing())) <span class="tok-keyword">return new</span> DepositQuote(base.percent(150), 150);
        <span class="tok-keyword">if</span> (student.assistantWaiver() &amp;&amp; !booking.hasCalibrated()) <span class="tok-keyword">return new</span> DepositQuote(base.percent(50), 50);
        <span class="tok-keyword">return new</span> DepositQuote(base, 100);
    }
}

<span class="tok-keyword">interface</span> LabBookingRepository {
    Optional&lt;LabBooking&gt; findById(String bookingId);
    LabBooking save(LabBooking booking);
}

<span class="tok-keyword">static final class</span> ConfirmBookingUseCase {
    <span class="tok-keyword">private final</span> LabBookingRepository repo;
    ConfirmBookingUseCase(LabBookingRepository repo) { <span class="tok-keyword">this</span>.repo = repo; }

    LabBooking execute(String actorStudentId, String bookingId, <span class="tok-keyword">long</span> paymentMinor) {
        LabBooking booking = repo.findById(bookingId)
            .orElseThrow(() -&gt; <span class="tok-keyword">new</span> IllegalStateException(<span class="tok-string">"BOOKING_NOT_FOUND"</span>));
        <span class="tok-keyword">if</span> (!booking.studentId().equals(actorStudentId)) <span class="tok-keyword">throw new</span> IllegalStateException(<span class="tok-string">"FORBIDDEN_ACTOR"</span>);
        booking.confirmWithPayment(<span class="tok-keyword">new</span> Money(paymentMinor, <span class="tok-string">"VND"</span>));
        <span class="tok-keyword">return</span> repo.save(booking);
    }
}</code></pre>

<pre><code class="language-bash">/opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home/bin/java chay/swarch-7-3-repository-service/05-JavaTacticalDddDemo.java</code></pre>
<div class="out">[JAVA_FACTORY_SAVED] id=BKG-20261215-0001 | units=3 | required=825000 VND | version=1
[JAVA_BLOCKED] SAFETY_CLEARANCE_REQUIRED
[JAVA_CONFIRMED] id=BKG-20261215-0001 | status=CONFIRMED | version=2 | lines=2</div>

<p><strong>How to wire this cleanly in Spring Boot — and why we still call <code>save(booking)</code> explicitly:</strong> Notice the single biggest Spring Boot mistake — injecting Spring Data’s <code>JpaRepository&lt;BookingJpaEntity, String&gt;</code> straight into Controllers or Application Services, and generating a second <code>BookingLineJpaRepository</code> for the child table! Instead, keep <code>LabBookingRepository</code> in <code>domain/</code>, make <code>SpringDataBookingJpaRepository</code> <strong>package-private</strong> inside <code>infrastructure/persistence/</code>, and bridge the two with a small <code>@Repository</code> Adapter class (<code>JpaLabBookingRepositoryAdapter implements LabBookingRepository</code>). Why do we still call <code>LabBooking saved = bookingRepo.save(booking)</code> here even though Hibernate supports automatic dirty tracking? Because under Hexagonal Architecture (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-3-spring-hexagonal">Lesson 5.3</a>), the pure domain object <code>LabBooking</code> is decoupled from <code>LabBookingJpaEntity</code> — Hibernate tracks the JPA entity, NOT the pure domain object! Calling <code>jpaRepo.saveAndFlush(...)</code> inside the Adapter maps the domain state to the JPA entity, forces Hibernate to increment <code>@Version</code> immediately, and returns the reconstituted <code>LabBooking</code> carrying the new <code>version</code> (this snippet is illustrative and not executed here — Maven/Spring Boot is not installed in the authoring sandbox; the equivalent runtime behavior ran in Demo 2 and Demo 5 above):</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot wiring (not executed here — requires Spring Boot + Spring Data JPA)</span>
<span class="tok-comment">// 1. Thin Application Service owns @Transactional (NOT Repository, NOT Domain Service)</span>
@Service
<span class="tok-keyword">public class</span> ConfirmLabBookingApplicationService {
    <span class="tok-keyword">private final</span> LabBookingRepository bookingRepo; <span class="tok-comment">// Domain Port interface</span>

    <span class="tok-keyword">public</span> ConfirmLabBookingApplicationService(LabBookingRepository bookingRepo) {
        <span class="tok-keyword">this</span>.bookingRepo = bookingRepo;
    }

    @Transactional
    <span class="tok-keyword">public</span> ConfirmBookingResult execute(ConfirmBookingCommand cmd) {
        StudentId actorId = StudentId.of(cmd.actorStudentId()); <span class="tok-comment">// normalize VO per ADR-0044</span>
        LabBooking booking = bookingRepo.findById(BookingId.of(cmd.bookingId()))
            .orElseThrow(() -&gt; <span class="tok-keyword">new</span> DomainException(<span class="tok-string">"BOOKING_NOT_FOUND"</span>));
        <span class="tok-keyword">if</span> (!booking.studentId().equals(actorId)) {
            <span class="tok-keyword">throw new</span> DomainException(<span class="tok-string">"FORBIDDEN_ACTOR"</span>);
        }
        booking.confirmWithPayment(Money.of(cmd.paymentMinor(), <span class="tok-string">"VND"</span>));
        LabBooking saved = bookingRepo.save(booking); <span class="tok-comment">// returns domain copy with bumped @Version</span>
        <span class="tok-keyword">return</span> <span class="tok-keyword">new</span> ConfirmBookingResult(saved.id().value(), saved.status(), saved.version());
    }
}

<span class="tok-comment">// 2. Driven Adapter bridging Domain Port &lt;-&gt; package-private Spring Data JpaRepository</span>
@Repository
<span class="tok-keyword">class</span> JpaLabBookingRepositoryAdapter <span class="tok-keyword">implements</span> LabBookingRepository {
    <span class="tok-keyword">private final</span> SpringDataBookingJpaRepository jpaRepo;
    JpaLabBookingRepositoryAdapter(SpringDataBookingJpaRepository jpaRepo) { <span class="tok-keyword">this</span>.jpaRepo = jpaRepo; }

    @Override <span class="tok-keyword">public</span> Optional&lt;LabBooking&gt; findById(BookingId id) {
        <span class="tok-keyword">return</span> jpaRepo.findById(id.value()).map(LabBookingJpaEntity::toDomain); <span class="tok-comment">// calls LabBooking.reconstitute(...)</span>
    }

    @Override <span class="tok-keyword">public</span> LabBooking save(LabBooking booking) {
        LabBookingJpaEntity saved = jpaRepo.saveAndFlush(LabBookingJpaEntity.fromDomain(booking));
        <span class="tok-keyword">return</span> saved.toDomain(); <span class="tok-comment">// carries incremented @Version after flush</span>
    }
}

<span class="tok-comment">// 3. Package-private Spring Data interface inside infrastructure.persistence — hidden from domain &amp; app!</span>
<span class="tok-comment">//    NEVER create a BookingLineJpaRepository! Under PostgreSQL READ COMMITTED, lock the student row</span>
<span class="tok-comment">//    (SELECT ... FOR UPDATE / pg_advisory_xact_lock) before counting to prevent concurrent quota races.</span>
<span class="tok-keyword">interface</span> SpringDataBookingJpaRepository <span class="tok-keyword">extends</span> JpaRepository&lt;LabBookingJpaEntity, String&gt; {
    <span class="tok-keyword">long</span> countByStudentIdAndStatusIn(String studentId, Collection&lt;String&gt; statuses);
}</code></pre>

<p>In <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Lesson 7.4</a>, you will connect post-commit notifications cleanly using Domain Events and Spring’s <code>@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)</code>; and in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Lesson 7.5</a>, we will tackle JPA lazy-loading traps and optimistic locking with <code>@Version</code>.</p>

<h3>7. Architectural trade-offs &amp; ADR-0044 for LabFlow AI</h3>
<p>Tactical DDD is NOT free. Separating Repositories, Domain Services, Factories, and Thin Application Services buys strong invariant protection and sub-millisecond testing — at the cost of extra files, explicit snapshot mapping, and upfront discipline. Always weigh the trade-off honestly before applying it to every module:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Transaction Script / Fat Service + Direct Prisma/JPA</th>
      <th>Tactical DDD (Aggregate Repo + Factory + Domain Service + Thin App Service)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>What you gain</strong></td>
      <td>Very fast initial CRUD delivery; few files; zero mapping boilerplate; trivial for any junior dev to read in 5 minutes.</td>
      <td>Single source of truth for complex business rules across Web/CLI/jobs; zero backdoor child-table mutations; sub-millisecond unit tests without DB/R2/SMTP; safe schema refactoring behind Repository adapters.</td>
    </tr>
    <tr>
      <td><strong>What you pay</strong></td>
      <td>Duplicated rules across endpoints; "God Service" files of 1,000+ lines; slow integration-heavy tests; easy to corrupt child tables via raw CRUD.</td>
      <td>More classes/interfaces; explicit <code>toPersistenceSnapshot()</code> / <code>reconstitute()</code> mapping; developers must separate write Aggregates from flat read DTO queries.</td>
    </tr>
    <tr>
      <td><strong>When to choose in LabFlow AI</strong></td>
      <td>Simple supporting CRUD (Building/Room directory, static lab announcements, FAQ pages) with no multi-entity invariants (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Lesson 5.5</a>).</td>
      <td>Core domain workflows with money, safety clearances, quotas, and concurrent writes (<code>LabBooking</code>, <code>RoomDaySchedule</code>, <code>EquipmentStock</code>).</td>
    </tr>
  </tbody>
</table>

<p>Here is the complete <strong>ADR-0044</strong> (saved in <code>chay/swarch-7-3-repository-service/ADR-0044-labflow-repositories-services-factories.md</code>) recording this decision for LabFlow AI:</p>

<pre><code class="language-text">ADR-0044: Aggregate-Only Repositories, Stateless Domain Services, Factories &amp; Thin Application Services
Status: Accepted (2026-12-06) · Builds on ADR-0042 (Entity/VO) &amp; ADR-0043 (Aggregate Boundaries)

Context:
LabFlow AI exposes lab reservations across Web REST, Lecturer batch CLI, and cleanup jobs.
Without clear tactical boundaries, teams drift toward per-table CRUD repositories (breaking
LabBooking invariants) and Fat Application Services (duplicating deposit/safety rules).

Decision:
1. One Repository Port per Aggregate Root in domain/ (LabBookingRepository); ZERO child-table
   repositories (EquipmentReservationLineRepository is forbidden) and ZERO Partial&lt;T&gt; patch methods.
2. Read-only UI tables use dedicated flat SQL Read Queries in application/ (BookingReadQuery -&gt; DTOs), not domain write Repos.
3. Cross-aggregate pure rules (standing, safety clearance, active quota, deposit pricing) live in
   stateless Domain Services (BookingDepositPolicyService) with zero I/O imports.
4. Complex template-based booking assembly lives in LabBookingFactory; simple drafts use
   LabBooking.createDraft(); DB hydration uses LabBooking.reconstitute() exclusively.
5. Application Services (BookLabFromTemplateService, ConfirmLabBookingService) stay thin:
   authz + DTO-&gt;VO + UnitOfWork/@Transactional + delegate to Domain + post-commit notifications.
6. CI runs automated tactical fitness checks (03-tactical-ddd-fitness-auditor.ts / ArchUnit).

Consequences:
(+) Consistent rules across all channels, &lt;1ms domain tests, no accidental prod R2/SMTP calls.
(-) Explicit snapshot mapping overhead; therefore NOT applied to pure CRUD supporting tables.</code></pre>

<h3>8. How companies do this in practice</h3>
<ul>
  <li><strong>PR review checklist for Service &amp; Repository boundaries:</strong> Senior engineers reviewing a PR in Node/NestJS or Spring Boot check four things in 60 seconds: (1) Did this PR introduce a Repository for a child table? (2) Does any <code>application/</code> use case contain business <code>if</code> conditions like discount math or equipment caps instead of calling a Domain method? (3) Does any <code>domain/</code> file import Prisma, TypeORM, SQL, or Spring Web? (4) Are emails/webhooks/HTTP calls sitting <em>outside</em> <code>@Transactional</code> / <code>$transaction</code>?</li>
  <li><strong>One use-case class vs. grouped Application Service:</strong> Large codebases often split Application Services into one class per command (<code>BookLabFromTemplateUseCase</code>, <code>ConfirmLabBookingUseCase</code>) rather than one 20-method <code>BookingApplicationService</code>. That keeps constructor dependencies small (3–5 ports each) and makes Git merge conflicts far rarer when 4 developers work on the same module.</li>
  <li><strong>Hybrid pragmatism (not DDD dogma):</strong> Real engineering teams — including outsourcing teams at FPT Software and product teams like Shopify — apply Aggregate Repositories + Domain Services + Factories strictly in the <strong>Core Subdomain</strong> where invariants hurt financially if broken, while letting simple admin screens query PostgreSQL/Prisma directly via thin read services.</li>
</ul>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why shouldn’t we create a <code>BookingLineRepository</code> if <code>lab_booking_lines</code> is already its own SQL table?"</strong>
    <br><em>Short model answer:</em> Because a DDD Repository operates per Aggregate Root, not per table. <code>EquipmentReservationLine</code> is a child entity whose invariants (5-unit cap, calibrated cap, deposit coverage, <code>CONFIRMED</code> lock) are owned by <code>LabBooking</code>. Exposing a child repository creates a backdoor to mutate rows without running the Root’s checks.
    <br><em>Likely follow-up ("Why?"):</em> "Then how do I show a dashboard table counting total equipment lines per room without loading 1,000 <code>LabBooking</code> objects?" → Answer: Use a separate flat SQL read query (<code>BookingReadQuery</code> returning DTOs) — Repositories are for consistent <em>writes</em>, not reporting joins.
    <br><em>Common mistake:</em> Saying "because JPA/Prisma doesn’t support child repositories" (they happily let you create one — it’s an <em>architectural boundary</em> decision, not an ORM limitation!).</li>
  <li><strong>[1–2 years] "What is the exact difference between a Domain Service and an Application Service? Give a concrete example."</strong>
    <br><em>Short model answer:</em> A <strong>Domain Service</strong> holds stateless <em>pure business rules</em> spanning multiple Aggregates or policies (e.g., <code>BookingDepositPolicyService</code> combining student standing, safety tier, active quota, and calibrated equipment to quote a deposit) with zero DB or HTTP calls. An <strong>Application Service</strong> holds <em>zero business rules</em> — it orchestrates one use case: authorization, transaction boundary (<code>@Transactional</code>/<code>UnitOfWork</code>), loading/saving via Repositories, invoking Domain objects, and dispatching post-commit notifications.
    <br><em>Likely follow-up ("Why?"):</em> "What breaks if I put deposit calculation in the Application Service?" → Answer: As soon as a second entry point (CLI, batch job, admin API) is added, the rule gets duplicated and drifts, and testing the pricing rule now requires mocking repositories and transactions.
    <br><em>Common mistake:</em> Describing Domain Services as "services that talk to the database" and Application Services as "controllers" — that flips the layers completely.</li>
  <li><strong>[1–2 years] "Where should the database transaction boundary live — inside the Repository, the Domain Service, or the Application Service?"</strong>
    <br><em>Short model answer:</em> Inside the <strong>Application Service</strong> (via <code>UnitOfWork</code> or Spring <code>@Transactional</code>), wrapping the read → domain execution → save cycle of a single use case. Putting transactions inside <code>repo.save()</code> fragments multi-step writes (such as saving an Aggregate plus an outbox row); putting them in Domain Services couples pure business logic to database infrastructure.
    <br><em>Likely follow-up ("Why?"):</em> "Should we also send confirmation emails inside that transaction?" → Answer: No — slow network I/O holds DB locks and cannot be rolled back if <code>COMMIT</code> fails. Send post-commit or via Transactional Outbox.
    <br><em>Common mistake:</em> Annotating every Repository method with <code>@Transactional(REQUIRES_NEW)</code> without realizing each call commits independently.</li>
  <li><strong>[3+ years / Senior] "When is a standalone DDD Factory actually justified over a constructor or static factory method, and how does it interact with reloading from a database?"</strong>
    <br><em>Short model answer:</em> Use a static factory method on the Aggregate Root (<code>LabBooking.createDraft</code>) for simple creation. Introduce a standalone <strong>Domain Factory</strong> (<code>LabBookingFactory</code>) only when creating a valid Aggregate requires multi-step assembly plus cross-aggregate policies (such as validating safety clearance, unpacking a Course Template’s equipment bundle, and quoting a deposit via a Domain Service). Critically, keep persistence hydration separate via a dedicated <code>reconstitute(snapshot)</code> factory called only by the Repository so historical records do not fail newly tightened creation policies.
    <br><em>Likely follow-up ("Why?"):</em> "Should a Factory call a Repository to check uniqueness?" → Answer: Prefer passing pre-fetched facts (like <code>activeBookingCount</code> or a <code>StudentPolicySnapshot</code>) from the Application Service into the Factory so the Factory stays 100% pure, deterministic, and testable without DB mocks.
    <br><em>Common mistake:</em> Injecting Prisma/JPA repositories inside Constructors or Factories, turning object instantiation into hidden database I/O.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run all five demos in <code>chay/swarch-7-3-repository-service/</code> on your machine (<code>01-table-repo-fat-service-vs-ddd.ts</code> through <code>05-JavaTacticalDddDemo.java</code>) and verify that every script passes cleanly.</li>
  <li>Extend <code>BookingDepositPolicyService</code> in <code>chay/swarch-7-3-repository-service/src/domain/booking-pricing-domain-service.ts</code> with one new pure domain rule: if <code>booking.slot.durationMinutes() &gt; 180</code> (sessions longer than 3 hours), add a <code>50,000 VND</code> extended-session surcharge directly into <code>baseTotal</code> before multiplying by <code>ratePct</code> (so <code>LabBookingFactory.createFromCourseTemplate()</code> and <code>LabBooking.applyQuotedRequiredDeposit(quote)</code> record it as <code>policyFlatSurcharge</code> and apply any probation/waiver <code>ratePct</code> consistently).</li>
  <li>Add a new <code>test(...)</code> case in <code>chay/swarch-7-3-repository-service/04-repository-service-factory.test.ts</code> verifying both a 2-hour booking (no surcharge) and a 4-hour booking (<code>+50,000 VND</code> in <code>baseTotal</code> before multiplying by <code>ratePct</code>, e.g. through <code>LabBookingFactory.createFromCourseTemplate()</code>) with zero database calls.</li>
  <li>Deliberately add a dummy <code>export interface BadLineRepository &#123;&#125;</code> inside <code>src/domain/booking-repository.ts</code>, run <code>node chay/swarch-7-3-repository-service/03-tactical-ddd-fitness-auditor.ts</code> to watch the CI gate turn <code>Verdict: FAIL</code>, then remove it and confirm <code>Verdict: PASS</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>node --test chay/swarch-7-3-repository-service/04-repository-service-factory.test.ts</code> reports <code>pass 9, fail 0</code> (with your new extended-session test green in under 2 ms) AND <code>03-tactical-ddd-fitness-auditor.ts</code> prints <code>Verdict: PASS | violations=0</code> on <code>src</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Repository</span><span class="v">A domain-layer Port presenting an in-memory collection abstraction strictly for ONE Aggregate Root (never per SQL table).</span></div>
  <div class="kv"><span class="k">Domain Service</span><span class="v">A stateless domain object encapsulating pure business rules that span multiple Aggregates or policies, with zero I/O or DB imports.</span></div>
  <div class="kv"><span class="k">Application Service</span><span class="v">A thin use-case orchestrator handling authorization, DTO-to-VO parsing, transaction boundaries, Repository loading/saving, and post-commit side effects — zero business rules.</span></div>
  <div class="kv"><span class="k">Domain Factory</span><span class="v">A static method or dedicated domain class that encapsulates complex multi-step Aggregate creation so every constructed object obeys all invariants.</span></div>
  <div class="kv"><span class="k">Reconstitution (Hydration)</span><span class="v">Rebuilding an existing Aggregate Root from stored database rows via a dedicated <code>reconstitute()</code> factory called strictly by a Repository Adapter.</span></div>
  <div class="kv"><span class="k">Unit of Work</span><span class="v">An explicit transaction boundary (<code>runInTransaction</code> / <code>@Transactional</code>) owned by the Application Service so Repository writes commit or roll back atomically.</span></div>
  <div class="kv"><span class="k">Read Query Port (DTO Query)</span><span class="v">A flat SQL read interface bypassing Aggregate hydration to serve UI lists and dashboards efficiently without polluting write Repositories.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>One Repository per Aggregate Root, never per table:</strong> <code>LabBookingRepository</code> persists both <code>lab_bookings</code> and <code>lab_booking_lines</code> atomically; child entities NEVER get their own Repository or <code>Partial&lt;T&gt;</code> patch endpoint.</li>
  <li><strong>Separate reads from write Aggregates:</strong> Use lightweight flat SQL read queries (<code>BookingReadQuery</code>) returning frozen DTOs for UI tables instead of bloating write Repositories.</li>
  <li><strong>Place logic deliberately using the 5-step rule:</strong> single-concept rules → Value Object; single-Aggregate invariants → Aggregate Root; complex creation → Factory; cross-Aggregate pure rules → stateless Domain Service; orchestration/authz/transactions/Port dispatch → Thin Application Service (while technical I/O such as SMTP, R2, and payment SDKs lives in Infrastructure Services / Driven Adapters).</li>
  <li><strong>Keep Application Services thin and transaction-owning:</strong> Never open/commit transactions inside Repositories, and never send external emails/webhooks inside an open database transaction.</li>
  <li><strong>Automate boundary enforcement and avoid dogma:</strong> Run CI fitness checks (or ArchUnit) to block child-table repositories and fat services in your Core Domain, while keeping simple admin CRUD screens straightforward.</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Official hub for ADR templates and lifecycle guidance used to write ADR-0044 for LabFlow AI.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:sqlite &amp; node:test)</span><span class="lc-sub">Reference for built-in SQLite (<code>DatabaseSync</code>), native TypeScript type stripping, and the <code>node:test</code> runner used in this lesson’s demos.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Architecture Testing for Java</span><span class="lc-sub">Enforce package boundaries automatically in Spring Boot CI so <code>domain</code> never imports Spring Data JPA and child entities never expose repositories.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith Official Documentation</span><span class="lc-sub">Verifies module boundaries and application-event publication boundaries around Spring Boot Application Services.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Cloud Design &amp; Architecture Patterns</span><span class="lc-sub">Practical guidance on CQRS read/write separation, compensating transactions, and clean service boundaries.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · Domain-Driven Design chiến thuật</span>
<h2>Repository, domain service, application service và factory: đặt đúng từng dòng logic về đúng nhà của nó</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Bài 7.1</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2</a>, bạn đã dựng các Value Object tự kiểm tra và các Aggregate Root gọn chặt (<code>LabBooking</code>, <code>RoomDaySchedule</code>, <code>EquipmentStock</code>) để giữ bất biến nghiệp vụ. Giờ tới câu hỏi thực chiến đau đầu nhất hằng ngày: <em>phần code còn lại đặt vào đâu?</em> Nếu bạn tạo mỗi bảng SQL một Repository CRUD, một endpoint thứ hai sẽ dễ dàng sửa thẳng bảng con sau lưng Aggregate Root. Nếu bạn dồn cả luật tính tiền cọc lẫn kiểm tra an toàn vào một lớp <code>BookingService</code> 1.200 dòng, kênh Web và kênh CLI sẽ âm thầm chạy lệch nhau. Bài này chốt ranh giới rõ ràng, kiểm được bằng máy cho bốn khối xây dựng DDD chiến thuật — <strong>Repository (Kho lưu trữ theo Aggregate)</strong>, <strong>Domain Service (Dịch vụ miền)</strong>, <strong>Factory (Nhà máy khởi tạo)</strong> và <strong>Thin Application Service (Dịch vụ ứng dụng mỏng)</strong> — kèm chuỗi demo chạy thật bằng TypeScript/Node.js + <code>node:sqlite</code> + OpenJDK 21 và <strong>ADR-0044</strong> cho LabFlow AI.</p>

<div class="callout ok"><p>↪ <strong>Đã học trên nền tảng ở</strong> (nhắc nhanh nền tảng — bài này KHÔNG giảng lại cú pháp ORM hay sơ đồ GoF cơ bản):</p>
<ul>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-4-1-creational">SWD392 · Bài 4.1 — Pattern là gì? Nhóm creational</a>: đã giới thiệu GoF Factory Method, Builder và Singleton ở tầm thiết kế lớp.</li>
  <li><a href="/courses/spring-boot/learn?lessonSlug=sb-6-1-entity-repository">Spring Boot · Bài 6.1 — Entity và repository</a> và <a href="/courses/nestjs/learn?lessonSlug=nst-6-1-prisma">NestJS · Bài 6.1 — Prisma trong Nest: PrismaService, vòng đời và tầng repository</a>: đã dạy cú pháp <code>JpaRepository</code> và truy vấn Prisma.</li>
  <li><a href="/courses/typescript/learn?lessonSlug=typescript-6-6-lab-repository-generic">TypeScript · Lab 6 — Repository generic</a>: đã thực hành cơ chế generic của TypeScript khi viết <code>Repository&lt;T&gt;</code>.</li>
</ul>
<p>Bài này đi sâu trọn vẹn vào <strong>kiến trúc DDD chiến thuật</strong>: vì sao Repository trong DDD chỉ tồn tại cho <em>Aggregate Root</em> (và vì sao tạo Repository theo từng bảng hay để lọt <code>Partial&lt;T&gt;</code> CRUD phá nát bất biến), điểm khác nhau giữa <em>DDD Factory</em> và GoF Factory Method, cây quyết định 5 bước phân rạch ròi <em>Value Object / Aggregate Root / Factory / Domain Service / Application Service</em>, cách giữ <em>Application Service thật mỏng</em> nhưng nắm đúng ranh giới giao dịch, và viết fitness function tự động chặn rò rỉ kiến trúc ngay trong CI.</p></div>

<h3>1. Repository theo Aggregate, KHÔNG theo bảng cơ sở dữ liệu</h3>
<p>Trong cuốn <em>Domain-Driven Design</em> (Eric Evans, 2003), <strong>Repository (Kho lưu trữ miền)</strong> tạo ra cảm giác như một <strong>tập hợp các Aggregate Root nằm sẵn trong bộ nhớ</strong>. Bạn đưa vào một mã định danh miền (<code>BookingId</code>) và nhận về cả cụm <code>LabBooking</code> đầy đủ, hợp lệ; sau khi gọi lệnh đổi trạng thái, bạn trả <code>LabBooking</code> lại để Repository lưu toàn bộ cụm — dòng cha lẫn mọi dòng con — như một đơn vị không thể tách rời. Điểm cốt lõi theo kiến trúc Hexagonal (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Bài 5.1</a>): <em>interface</em> của Repository (Cổng ra — Port) nằm trong thư mục <code>domain/</code> và chỉ nói bằng kiểu dữ liệu miền; còn bản cài đặt bằng SQLite, Prisma hay JPA (Adapter) nằm ngoài ở <code>infrastructure/</code>.</p>

<p><strong>Liên tưởng đời thường — Thủ thư quản lý hộp hồ sơ niêm phong vs. nhân viên phát tờ giấy rời:</strong> Hãy hình dung phòng lưu trữ thiết bị ở FPTU. Một <strong>DDD Repository</strong> giống anh thủ thư chỉ cho mượn và nhận trả <em>nguyên cả hộp hồ sơ niêm phong</em> (<code>LabBooking</code> kèm toàn bộ danh sách thiết bị bên trong). Bạn đưa mã <code>BKG-20261215-0001</code>, thủ thư trao nguyên hộp còn nguyên niêm phong; khi trả lại, thủ thư cất cả hộp lên kệ. Ngược lại, một <strong>DAO / Repository CRUD theo bảng</strong> (<code>BookingLineRepository</code>) giống nhân viên cho phép bất kỳ ai thò tay rút lẻ một tờ phụ lục trong hộp, tự viết thêm "mượn 4 máy hiện sóng" rồi nhét ngược vào mà chủ hộp không hề biết để kiểm tra trần 5 món hay tính lại tiền cọc.</p>

<p>Vì CSDL quan hệ chuẩn hoá quan hệ 1-nhiều thành nhiều bảng riêng (<code>lab_bookings</code> và <code>lab_booking_lines</code>), sinh viên mới làm dự án rất hay đẻ ra mỗi bảng SQL một lớp Repository. Trong DDD chiến thuật, luật sắt là <strong>1 Aggregate Root = 1 Repository — TUYỆT ĐỐI KHÔNG 1 Bảng = 1 Repository</strong>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>LabBookingRepository</code> (ĐƯỢC PHÉP — Aggregate Root)</div><div class="lz-nsub">Nằm dạng interface trong <code>domain/</code>. Chỉ mở các phương thức mang ngôn ngữ nghiệp vụ: <code>nextIdentity()</code>, <code>findById(BookingId)</code>, <code>countActiveForStudent(StudentId)</code> và <code>save(LabBooking)</code>. Adapter SQLite/PostgreSQL phía sau tự ghi nguyên tử vào cả hai bảng <code>lab_bookings</code> và <code>lab_booking_lines</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>EquipmentReservationLineRepository</code> (CẤM TUYỆT ĐỐI — Thực thể con)</div><div class="lz-nsub">Thực thể con không có vòng đời độc lập và KHÔNG được có Repository riêng. Cho phép gọi thẳng <code>lineRepo.save()</code> là mở cửa hậu phá vỡ trần 5 thiết bị, trần 2 máy hiệu chuẩn, kiểm tiền cọc và khoá trạng thái <code>CONFIRMED</code> của <code>LabBooking</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>BookingReadQuery</code> (TÁCH RIÊNG — Phía đọc phẳng nằm ở <code>application/</code>)</div><div class="lz-nsub">Màn hình hiển thị bảng lịch phòng (cần mã phiếu, mã sinh viên, số dòng, tổng số món) KHÔNG nạp nguyên Aggregate qua <code>LabBookingRepository</code>. Cổng truy vấn đọc (<code>BookingReadQuery</code>) và <code>UpcomingRoomBookingDto</code> được đặt trong <code>application/</code> (không làm ô nhiễm tầng <code>domain/</code>) rồi chạy SQL <code>JOIN</code> phẳng (bước đệm sang CQRS ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Bài 9.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>RoomDayScheduleRepository</code> &amp; <code>EquipmentStockRepository</code> (CÁC ROOT ĐỘC LẬP KHÁC)</div><div class="lz-nsub">Mỗi Aggregate Root độc lập đã chốt ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2</a> có một Repository hẹp riêng, chỉ khai báo đúng các truy vấn mà use case của nó thật sự cần.</div></div></div>
</div>

<p><strong>So sánh DDD Aggregate Repository vs. Generic CRUD / DAO Repository:</strong> Rất nhiều bài hướng dẫn trên mạng dạy viết một interface <code>IBaseRepository&lt;T&gt;</code> chung cho mọi bảng. Hãy xem sự khác biệt cốt lõi:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>DDD Aggregate Repository (<code>LabBookingRepository</code>)</th>
      <th>Generic Table CRUD / DAO (<code>BaseRepository&lt;T&gt;</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Đơn vị lưu trữ</strong></td>
      <td>Nguyên một <strong>Aggregate Root</strong> (phía dưới có thể trải trên 1–3 bảng SQL nguyên tử).</td>
      <td>Một dòng của một bảng CSDL (dễ dẫn tới tạo thêm repository cho bảng con).</td>
    </tr>
    <tr>
      <td><strong>Chữ ký phương thức</strong></td>
      <td>Ngôn ngữ miền: <code>findById(BookingId)</code>, <code>save(LabBooking)</code>, <code>countActiveForStudent(StudentId)</code>.</td>
      <td>Ngôn ngữ CSDL: <code>updateRaw(id, Partial&lt;Row&gt;)</code>, <code>findWhere(filter)</code>, <code>deleteMany()</code>.</td>
    </tr>
    <tr>
      <td><strong>Nơi đặt interface</strong></td>
      <td>Trong <code>domain/</code> — không import Prisma, <code>node:sqlite</code> hay JPA.</td>
      <td>Thường dính kiểu của ORM (<code>Prisma.BookingWhereInput</code>, <code>JpaSpecificationExecutor</code>).</td>
    </tr>
    <tr>
      <td><strong>Quyền mở/chốt giao dịch</strong></td>
      <td><strong>KHÔNG tự mở/commit transaction</strong>; chạy bên trong <code>UnitOfWork</code> / <code>@Transactional</code> của Application Service.</td>
      <td>Hay tự commit từng lệnh lẻ hoặc làm rò rỉ phiên ORM lên tận controller.</td>
    </tr>
    <tr>
      <td><strong>Kiểu Collection vs. Persistence</strong></td>
      <td>Ở Java/JPA, kiểu <em>collection-oriented</em> (chỉ <code>add</code>, không cần gọi <code>save</code> khi sửa) chạy tự nhiên <em>chỉ khi</em> bản thân Aggregate là một JPA <code>@Entity</code> được Hibernate tự theo dõi thay đổi; còn khi bạn tách lớp miền thuần khỏi <code>JpaEntity</code> theo Hexagonal (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-3-spring-hexagonal">Bài 5.3</a>) — hoặc làm trên Node.js/SQLite/Prisma không có dirty-tracking — thì vẫn phải dùng kiểu <em>persistence-oriented</em> (gọi tường minh <code>save(aggregate)</code>) (Vaughn Vernon, <em>Implementing DDD</em>, 2013).</td>
      <td>Luôn thao tác kiểu dòng bảng CRUD, không nhận thức ranh giới Aggregate.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Mở hàm <code>update(id, Partial&lt;BookingRow&gt;)</code> ngay trên Repository.</strong> Mới nhìn thì rất tiện cho endpoint <code>PATCH /api/bookings/:id</code>: cứ truyền thẳng <code>req.body</code> vào <code>repo.update(id, patch)</code> là xong. Nhưng ngay giây phút đó, Aggregate Root của bạn coi như vô hiệu — bất kỳ nơi gọi nào cũng có thể gửi <code>{"status": "CONFIRMED", "paidDepositMinor": 0}</code> để bỏ qua toàn bộ luật nghiệp vụ. <strong>Cách tránh:</strong> Repository DDD TUYỆT ĐỐI không nhận bản vá cột rời (<code>Partial</code>). Mọi thay đổi trạng thái đều phải nạp Aggregate Root (<code>findById</code>), gọi phương thức mang ý định nghiệp vụ (<code>booking.confirm()</code>), rồi lưu cả Aggregate (<code>save(booking)</code>).</p></div>

<h3>2. Logic nào vào đâu? Cây quyết định 5 bước cho DDD chiến thuật</h3>
<p>Sau khi dựng xong Entity, Value Object và Aggregate, gần như đội nào cũng vấp câu hỏi thứ hai: <em>"Luật 'sinh viên đang bị cảnh cáo học vụ (<code>PROBATION</code>) phải cọc 150%', 'trợ giảng phòng lab được giảm 50% CHỈ KHI không mượn thiết bị hiệu chuẩn', 'sinh viên đã có 3 phiếu đang hoạt động thì không được đặt phiếu thứ 4', và 'bài lab điện cao áp <code>HIGH_VOLTAGE</code> đòi hỏi chứng chỉ an toàn tương ứng' — đặt hết đống luật này vào đâu?"</em></p>

<p>Hãy thử đặt chúng vào <code>LabBooking</code> xem chuyện gì xảy ra:</p>
<ul>
  <li><code>LabBooking</code> không sở hữu trạng thái học vụ của sinh viên (<code>PROBATION</code> hay <code>GOOD</code>), không sở hữu cấp chứng chỉ an toàn, và cũng không biết sinh viên đó đang có bao nhiêu phiếu đặt <em>khác</em> trên hệ thống.</li>
  <li>Nếu ép <code>LabBooking</code> tự gọi <code>LabBookingRepository</code> để đếm số phiếu, Aggregate Root lập tức phụ thuộc vào I/O CSDL — phá vỡ nguyên tắc lõi thuần của Clean/Hexagonal (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-2-onion-clean">Bài 5.2</a>).</li>
  <li>Ngược lại, nếu đổ hết đống <code>if/else</code> đó vào <code>BookLabFromTemplateService</code> (Application Service), thì ngay khi LabFlow thêm một kênh thứ hai (như CLI đặt lịch hàng loạt cho giảng viên hoặc công cụ quản trị), ai đó copy-paste công thức giảm giá rồi quên điều kiện <code>!hasCalibratedEquipment()</code> — tiền cọc lập tức bị tính sai một cách âm thầm!</li>
</ul>

<p>Chính khoảng trống đó là lý do DDD chiến thuật phân tách rạch ròi ba vai trò: <strong>Domain Service</strong>, <strong>Factory</strong> và <strong>Application Service</strong>:</p>

<ul>
  <li><strong>Domain Service (Dịch vụ miền — Trọng tài độc lập không giữ trạng thái):</strong> <em>Liên tưởng đời thường — trọng tài hoặc ban kiểm định an toàn đứng giữa hai phòng ban.</em> Domain Service chứa <strong>luật nghiệp vụ thuần</strong> cần kết hợp nhiều Aggregate hoặc nhiều khái niệm miền cùng lúc (như <code>BookingDepositPolicyService</code> đối chiếu <code>LabBooking</code> với <code>StudentPolicySnapshot</code>). Nó <strong>không giữ trạng thái (stateless)</strong>, nằm trong <code>domain/</code>, đặt tên hoàn toàn theo ngôn ngữ nghiệp vụ (<code>assertEligibleToBook</code>, <code>quoteRequiredDeposit</code>), và <strong>không chứa một dòng SQL/HTTP/SMTP nào</strong>.</li>
  <li><strong>Factory (Nhà máy khởi tạo — Dây chuyền lắp ráp kiểm định xuất xưởng):</strong> <em>Liên tưởng đời thường — dây chuyền lắp ráp + kiểm định xuất xưởng.</em> Tạo một <code>LabBooking</code> từ mẫu bài thực hành cố định (<code>IOT-HV-101</code>) đòi hỏi 4 bước nối tiếp: kiểm tra điều kiện &amp; chứng chỉ an toàn của sinh viên, tạo vỏ phiếu nháp, gắn từng thiết bị theo gói qua đúng luật trần của Root, rồi áp báo giá cọc. Nhồi cả 4 bước vào constructor sẽ làm constructor phình to và dễ lẫn với thao tác nạp phiếu cũ từ CSDL. Một <strong>Domain Factory</strong> (<code>LabBookingFactory</code>) đóng gói toàn bộ quy trình lắp ráp để <em>mọi Aggregate bước ra khỏi Factory đều hợp lệ 100%</em> — trong khi phương thức riêng <code>LabBooking.reconstitute(snapshot)</code> chỉ dành cho Repository dựng lại đối tượng từ CSDL.</li>
  <li><strong>Application Service (Dịch vụ ứng dụng — Người điều phối quầy lễ tân / Đạo diễn sân khấu):</strong> <em>Liên tưởng đời thường — đạo diễn đứng sau cánh gà.</em> Application Service (<code>BookLabFromTemplateService</code>, <code>ConfirmLabBookingService</code>) đại diện cho <strong>đúng một ca sử dụng (use case)</strong> của người dùng. Nó làm 5 việc điều phối: kiểm quyền người gọi (authorization), chuyển DTO đầu vào thành Value Object, mở ranh giới giao dịch (<code>UnitOfWork</code> / <code>@Transactional</code>), gọi Port/Repository để nạp dữ liệu tin cậy rồi <strong>uỷ thác 100% quyết định nghiệp vụ</strong> cho Factory / Domain Service / Aggregate Root, gọi <code>repo.save()</code>, và gọi Port phát thông báo ra ngoài (<code>notifier.notifyBookingConfirmed(...)</code>) <em>sau khi</em> giao dịch đã commit. Đạo diễn KHÔNG tự nhảy lên sân khấu diễn thay diễn viên (0 dòng luật nghiệp vụ và 0 dòng SDK/I/O kỹ thuật!).</li>
  <li><strong>Infrastructure Service / Driven Adapter (Dịch vụ hạ tầng — mảnh thứ ba trong bộ ba Service của Evans):</strong> Đừng nhầm việc Application Service <em>gọi</em> một Port đầu ra với việc tự cài đặt I/O kỹ thuật. Toàn bộ mã giao tiếp kỹ thuật — gửi thư SMTP, tải tệp lên Cloudflare R2, gọi HTTP SDK cổng thanh toán hay băm mật khẩu — đều nằm trong <strong>Infrastructure Service / Driven Adapter</strong> ở thư mục <code>infrastructure/</code>, cài đặt interface (Port) do các tầng trong định nghĩa.</li>
</ul>

<p>Mỗi khi phân vân không biết đặt một đoạn code mới vào đâu, hãy đi lần lượt qua <strong>cây quyết định 5 bước</strong> này:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Value Object</span><span class="lz-t">Luật kiểm tra hay tính toán trên MỘT giá trị bất biến?</span><span class="lz-d">Ví dụ: cấm tiền âm, cấm cộng VND với USD, chuẩn hoá mã phòng <code>BE-L302</code> → đặt trong <strong>Value Object</strong> (<code>Money</code>, <code>TimeSlot</code>, <code>LabRoomCode</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Aggregate Root</span><span class="lz-t">Bất biến nằm trọn bên trong trạng thái của MỘT Aggregate?</span><span class="lz-d">Ví dụ: tối đa 5 thiết bị, tối đa 2 máy hiệu chuẩn/loại, tiền cọc đủ mới <code>CONFIRMED</code>, đã <code>CONFIRMED</code> cấm sửa → đặt ngay trên <strong>Aggregate Root</strong> (<code>LabBooking</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Factory</span><span class="lz-t">Quy trình lắp ráp phức tạp nhiều bước khi tạo MỚI một Aggregate?</span><span class="lz-d">Ví dụ: dựng <code>LabBooking</code> từ mẫu bài lab kèm gói thiết bị, kiểm chứng chỉ an toàn và chốt mức cọc ban đầu → đặt trong <strong>Factory</strong> (<code>LabBookingFactory</code>; nếu đơn giản thì dùng static method <code>LabBooking.createDraft</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Domain Service</span><span class="lz-t">Luật nghiệp vụ thuần trải rộng trên NHIỀU Aggregate / chính sách?</span><span class="lz-d">Ví dụ: đối chiếu tình trạng học vụ, hạn mức 3 phiếu đang mở, cấp an toàn và thiết bị hiệu chuẩn để báo giá cọc → đặt trong <strong>Domain Service</strong> không trạng thái (<code>BookingDepositPolicyService</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · App Service (+ Infra)</span><span class="lz-t">Điều phối use case, kiểm quyền, mở giao dịch hay gọi Port ra ngoài?</span><span class="lz-d">Ví dụ: kiểm <code>actorId === targetId</code>, bọc <code>BEGIN IMMEDIATE ... COMMIT</code>, nạp/lưu qua Repository và gọi <code>NotificationPort</code> sau commit → đặt trong <strong>Thin Application Service</strong> (<code>application/</code>). Còn phần mã I/O kỹ thuật (SMTP, Cloudflare R2, SDK thanh toán, băm mật khẩu) đặt trong <strong>Infrastructure Service / Driven Adapter</strong> (<code>infrastructure/</code>).</span></div>
</div>

<p><strong>Bảng so sánh ranh giới của cả 5 thành phần chiến thuật:</strong></p>

<table>
  <thead>
    <tr>
      <th>Thành phần</th>
      <th>Tầng thư mục</th>
      <th>Giữ trạng thái?</th>
      <th>Giữ TX / I/O?</th>
      <th>Biết HTTP / SQL?</th>
      <th>Ví dụ trong LabFlow AI</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Aggregate Root</strong></td>
      <td><code>domain/</code></td>
      <td>Có (trạng thái riêng + thực thể con)</td>
      <td>Không</td>
      <td>Không</td>
      <td><code>LabBooking.addEquipmentLine()</code>, <code>confirm()</code></td>
    </tr>
    <tr>
      <td><strong>Domain Factory</strong></td>
      <td><code>domain/</code></td>
      <td>Không (chỉ giữ tham chiếu Domain Service thuần)</td>
      <td>Không</td>
      <td>Không</td>
      <td><code>LabBookingFactory.createFromCourseTemplate()</code></td>
    </tr>
    <tr>
      <td><strong>Domain Service</strong></td>
      <td><code>domain/</code></td>
      <td>Không (tuyệt đối stateless)</td>
      <td>Không (hàm/phương thức thuần)</td>
      <td>Không</td>
      <td><code>BookingDepositPolicyService.quoteRequiredDeposit()</code></td>
    </tr>
    <tr>
      <td><strong>Repository</strong></td>
      <td>Interface ở <code>domain/</code>, adapter ở <code>infrastructure/</code></td>
      <td>Không (chỉ bọc kết nối CSDL)</td>
      <td>Chỉ I/O CSDL (KHÔNG tự commit TX!)</td>
      <td>Chỉ phần Adapter</td>
      <td><code>LabBookingRepository</code> → <code>SqliteLabBookingRepository</code></td>
    </tr>
    <tr>
      <td><strong>Application Service</strong></td>
      <td><code>application/</code></td>
      <td>Không (chỉ tiêm các Port)</td>
      <td><strong>Có — giữ ranh giới TX &amp; gọi Port</strong></td>
      <td>Không viết thẳng HTTP/SQL; gọi qua Port</td>
      <td><code>BookLabFromTemplateService.execute()</code></td>
    </tr>
  </tbody>
</table>

<p><strong>Bốn dạng DDD Factory — và điểm khác với GoF Factory Method:</strong> Ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-4-1-creational">SWD392 Bài 4.1</a>, mẫu GoF Factory Method nhằm tách rời việc chọn lớp con cụ thể (<code>PdfReport</code> vs. <code>ExcelReport</code>). Còn <strong>DDD Factory</strong> tập trung vào việc <em>bảo vệ toàn vẹn bất biến miền khi lắp ráp một Aggregate phức tạp</em>. Hãy chọn dạng gọn nhất đủ dùng:</p>

<table>
  <thead>
    <tr>
      <th>Dạng DDD Factory</th>
      <th>Khi nào nên dùng</th>
      <th>Ví dụ trong LabFlow AI</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Static Factory Method trên Aggregate Root</strong></td>
      <td>Khởi tạo đơn giản chỉ từ các tham số có sẵn; giữ constructor ở chế độ <code>private</code>.</td>
      <td><code>LabBooking.createDraft(&#123; id, studentId, roomCode, slot, roomBaseDeposit &#125;)</code></td>
    </tr>
    <tr>
      <td><strong>2. Factory Method trên một Aggregate khác</strong></td>
      <td>Một Aggregate tự nhiên sinh ra Aggregate khác (vd <code>CourseTemplate</code> sinh phiếu nháp) mà không cần kiểm chéo chính sách bên ngoài.</td>
      <td><code>courseTemplate.spawnDraftBooking(bookingId, studentId, slot)</code> (khi không phải kiểm học vụ sinh viên)</td>
    </tr>
    <tr>
      <td><strong>3. Lớp Domain Factory độc lập</strong></td>
      <td>Lắp ráp cần phối hợp nhiều nguồn đầu vào + một Domain Service (mẫu bài lab + hồ sơ học vụ + cấp an toàn + báo giá cọc).</td>
      <td><code>LabBookingFactory.createFromCourseTemplate(...)</code> gọi <code>BookingDepositPolicyService</code></td>
    </tr>
    <tr>
      <td><strong>4. Factory nạp lại từ CSDL (<code>reconstitute</code>)</strong></td>
      <td>Dựng lại Aggregate cũ đã lưu trong SQL mà KHÔNG chạy lại chính sách tạo mới hiện hành (giúp đọc sạch dữ liệu lịch sử).</td>
      <td><code>LabBooking.reconstitute(snapshot)</code> chỉ được gọi bởi <code>SqliteLabBookingRepository</code></td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bệnh "cái gì cũng cho vào Domain Service" (Service-itis).</strong> Nhiều bạn vừa học xong Domain Service liền rút hết hành vi ra khỏi <code>LabBooking</code> để viết <code>LabBookingDomainService.confirmBooking(booking)</code>, <code>LabBookingDomainService.addLine(booking, line)</code> — biến <code>LabBooking</code> thành cái túi đựng dữ liệu chỉ có getter/setter! Đó chính là anti-pattern <strong>Mô hình miền thiếu máu (Anemic Domain Model)</strong> mà ta sẽ mổ xẻ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Bài 7.5</a>. <strong>Nguyên tắc vàng:</strong> Chỉ dùng Domain Service như <em>lựa chọn thứ hai</em> khi một luật nghiệp vụ rõ ràng nằm giữa nhiều Aggregate và nhét vào một Aggregate đơn lẻ sẽ thấy gượng ép.</p></div>

<h3>3. Application Service mỏng — và nhịp phối hợp giữa 4 tầng</h3>
<p>Một <strong>Thin Application Service (Dịch vụ ứng dụng mỏng)</strong> chuẩn mực thường chỉ dài khoảng 25–50 dòng cho mỗi use case. Hãy nhìn đường đi của một yêu cầu đặt phòng xuyên qua 4 tầng trong LabFlow AI mà không một dòng luật nghiệp vụ nào bị rò rỉ ra HTTP hay SQL:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Driving Adapter (HTTP / CLI)</span><span class="lz-v">Route Express hoặc Spring <code>@RestController</code> lấy <code>actorStudentId</code> đã xác thực từ JWT/session, kiểm cú pháp JSON, đóng thành <code>BookFromTemplateCommand</code>, gọi Application Service, rồi ánh xạ <code>DomainError.code</code> sang HTTP <code>400/403/409/422</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Thin Application Service</span><span class="lz-v"><code>BookLabFromTemplateService</code> kiểm quyền (<code>actorId.equals(targetId)</code>), mở <code>uow.runInTransaction()</code>, nạp mẫu bài lab &amp; hồ sơ sinh viên tin cậy qua Port, uỷ thác lắp ráp cho <code>LabBookingFactory</code>, gọi <code>bookingRepo.save()</code>, và gọi <code>notifier</code> CHỈ SAU KHI commit xong.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Lõi miền thuần (Pure Domain)</span><span class="lz-v"><code>LabBookingFactory</code> + <code>BookingDepositPolicyService</code> (Domain Service) + <code>LabBooking</code> (Aggregate Root) + Value Object thực thi 100% luật nghiệp vụ trong RAM — không I/O, không SQL, unit test chạy dưới 1 mili-giây.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Driven Adapters (Hạ tầng)</span><span class="lz-v"><code>SqliteLabBookingRepository</code> lưu MỘT Aggregate <code>LabBooking</code> xuống HAI bảng SQL (<code>lab_bookings</code> + <code>lab_booking_lines</code>) kèm khoá lạc quan (<code>WHERE id=? AND version=?</code>); adapter <code>NotificationPort</code> gửi email/webhook trên production hoặc ghi mảng RAM trong test/sandbox.</span></div>
</div>

<p><strong>Vì sao ranh giới giao dịch (Transaction Boundary) nằm ở Application Service chứ KHÔNG nằm trong Repository?</strong> Giả sử <code>ConfirmLabBookingService</code> cần nạp phiếu, kiểm chủ sở hữu, ghi nhận khoản thanh toán cọc, chuyển trạng thái sang <code>CONFIRMED</code>, lưu cả bảng cha lẫn bảng con (và sau này ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a> còn ghi thêm một dòng vào bảng outbox trong <em>cùng</em> giao dịch cục bộ). Nếu <code>repo.save()</code> tự mở và tự commit giao dịch riêng, bạn không thể rollback trọn vẹn khi một bước lỗi giữa chừng. Đặt <code>UnitOfWork.runInTransaction()</code> (Node.js) hay <code>@Transactional</code> (Spring Boot) ngay ở lớp Application Service giúp giao dịch khớp đúng ranh giới use case, đồng thời đẩy các tác vụ mạng ngoài (email, webhook, đẩy tệp R2) ra <em>ngoài</em> giao dịch để không giữ khoá CSDL chờ mạng chậm — và không bao giờ gửi email xác nhận cho một phiếu cuối cùng bị rollback!</p>

<div class="note-ct"><strong>Sự cố thật trên cuongthai.com (10/10/2026) — vì sao tách tác vụ ngoài qua Port ở Application Service là lá chắn sống còn:</strong> Khi chạy dev/test trên máy cá nhân với khoá Cloudflare R2 và cấu hình email thật, hệ thống đã đẩy nhầm <strong>98 tệp rác test</strong> lên bucket R2 production (phải dọn tay) và một lượt chạy tự động đã gửi email báo cáo THẬT ra ngoài khiến hàng chục thư bị trả về tới địa chỉ giả. Cách khắc phục là dựng hộp cát (sandbox) lưu trữ + email bắt buộc tự bật ở môi trường không phải production. Hãy nhìn kiến trúc của bài này giải quyết gốc rễ lỗi đó ra sao: <strong>100% luật miền</strong> (<code>LabBooking</code>, <code>BookingDepositPolicyService</code>, <code>LabBookingFactory</code>) chạy thuần trong RAM không đụng bất kỳ Port nào; ngay cả khi test Application Service, ta tiêm <code>NotificationPort</code> giả lập vào — bộ test của bạn KHÔNG BAO GIỜ có thể chạm vào khoá R2 hay SMTP thật! (Tương tự, cổng AI của cuongthai.com dồn mọi lời gọi LLM qua một cổng trung tâm phân model theo việc thay vì để từng module gọi thẳng SDK — cùng một kỷ luật Port/Adapter ở quy mô dịch vụ.)</div>

<h3>4. "Nếu… thì sao?" và Góc kẻ xấu: cửa hậu CRUD theo bảng, BOLA và giả mạo giá từ client</h3>
<p>Trước khi gõ code, hãy tự hỏi ba câu "Nếu… thì sao?" và đặt mình vào góc nhìn kẻ tấn công khai thác một thiết kế Repository/Service cẩu thả:</p>

<ul>
  <li><strong>Nếu ta tạo <code>EquipmentLineRepository</code> để frontend bấm nút thêm lẻ từng thiết bị qua <code>POST /api/booking-lines</code> thì sao?</strong> Toàn bộ bất biến của <code>LabBooking</code> sụp đổ. Kẻ xấu (hoặc một tính năng phụ viết vội) gửi <code>POST /api/booking-lines</code> với <code>quantity: 4</code> vào một phiếu đã <code>CONFIRMED</code>. Bảng SQL ngoan ngoãn chèn thêm dòng mà không báo lỗi — phá trần 5 thiết bị và khiến tiền cọc đã đóng hụt mất hàng trăm nghìn đồng!</li>
  <li><strong>Nếu một bạn junior copy công thức giảm giá tiền cọc sang một Application Service thứ hai (ví dụ script CLI quản trị) thì sao?</strong> Hai sprint sau, phòng đào tạo sửa luật ("trợ giảng vẫn phải đóng đủ 100% cọc khi mượn máy hiệu chuẩn"). Bản Web được sửa, bản CLI bị quên. Hai kênh của cùng một hệ thống báo hai mức giá chênh nhau 300.000₫ cho cùng một phiếu!</li>
  <li><strong>Nếu client tự gửi <code>unitDepositMinor: 0</code> hoặc thay <code>targetStudentId</code> bằng mã số sinh viên của bạn khác thì sao?</strong> Nếu Application Service tin mù quáng giá từ <code>req.body</code> thay vì tra từ danh mục tin cậy (<code>CourseTemplateCatalogPort</code>), hoặc quên kiểm quyền sở hữu (<strong>BOLA — Broken Object Level Authorization</strong>, lỗ hổng vượt quyền mức đối tượng), kẻ xấu có thể mượn máy hiện sóng đắt tiền với giá 0₫ hoặc huỷ lịch đặt phòng của người khác.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hướng tấn công</span><span class="lz-t">Lợi dụng CRUD bảng con &amp; Service béo</span><span class="lz-d">Kẻ xấu gọi thẳng <code>POST /api/booking-lines</code> chèn vào bảng con, hoặc gửi <code>PATCH /api/bookings/:id</code> kèm <code>&#123;"status":"CONFIRMED","paidDepositMinor":0&#125;</code>, hoặc đổi <code>targetStudentId</code> sang mã sinh viên khác.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp chắn 1</span><span class="lz-t">Application Service kiểm quyền &amp; tra nguồn tin cậy</span><span class="lz-d">Kiểm <code>actorId.equals(targetId)</code> (chặn BOLA) và nạp đơn giá / cấp an toàn từ <code>CourseTemplateCatalogPort</code> và <code>StudentPolicyDirectoryPort</code> — tuyệt đối không lấy giá từ <code>req.body</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp chắn 2</span><span class="lz-t">Factory + Domain Service giữ một nguồn chân lý</span><span class="lz-d"><code>LabBookingFactory</code> gọi <code>BookingDepositPolicyService</code> kiểm chứng chỉ <code>HIGH_VOLTAGE</code>, trần 3 phiếu đang mở và tính đúng một mức cọc duy nhất cho cả Web, CLI lẫn job nền.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp chắn 3</span><span class="lz-t">Repository chỉ nhận Aggregate + chốt kiểm CI</span><span class="lz-d">Không tồn tại <code>EquipmentLineRepository</code>; không tồn tại <code>updateRaw(Partial&lt;T&gt;)</code>; adapter SQLite ép khoá lạc quan theo <code>version</code>; fitness function làm đỏ CI ngay nếu ai mở lại repository bảng con.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gửi email hoặc gọi webhook NGAY BÊN TRONG giao dịch CSDL.</strong> Đặt <code>await emailClient.send(...)</code> trước lệnh <code>COMMIT</code> gây hai thảm hoạ: (1) máy chủ SMTP chậm 8 giây nghĩa là khoá dòng PostgreSQL bị giữ kẹt suốt 8 giây, làm nghẽn các request đặt phòng khác; (2) nếu bước <code>COMMIT</code> sau đó thất bại vì xung đột phiên bản hoặc lỗi ràng buộc, sinh viên đã nhận email "Đặt phòng thành công!" cho một phiếu không hề tồn tại trong CSDL! <strong>Cách tránh:</strong> Luôn phát thông báo <em>sau khi</em> <code>uow.runInTransaction()</code> đã commit xong — hoặc khi cần bảo đảm không mất tin ngay cả lúc tiến trình Node sập ngay sau commit, hãy dùng mẫu <strong>Transactional Outbox</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a>).</p></div>

<h3>5. Chạy thử từng bước bằng TypeScript/Node.js và <code>node:sqlite</code> (chạy thật, không cần gói ngoài)</h3>
<p>Toàn bộ các script dưới đây chạy trực tiếp trên Node 22.18+ / Node 26+ nhờ khả năng chạy thẳng tệp <code>.ts</code> (chỉ cú pháp kiểu xoá được) và mô-đun có sẵn <code>node:sqlite</code> (nếu máy bạn dùng Node 22 bản cũ hơn 22.18, thêm cờ <code>--experimental-strip-types</code>). Cấu trúc mã trong <code>chay/swarch-7-3-repository-service/</code> tách rõ 3 tầng: <code>src/domain/</code>, <code>src/application/</code> và <code>src/infrastructure/</code>. Các số đo thời gian bên dưới được đo trên máy soạn (<code>macOS arm64</code>, <code>Node v26.8.1</code>) — máy bạn sẽ có con số hơi khác.</p>

<h4>Demo 1: Anti-pattern Repository theo bảng &amp; Service béo vs. DDD chiến thuật sạch</h4>
<p>Xem trước <strong>Domain Service</strong> không trạng thái (<code>src/domain/booking-pricing-domain-service.ts</code>) và <strong>Domain Factory</strong> (<code>src/domain/booking-factory.ts</code>) — hoàn toàn không import CSDL hay HTTP:</p>

<pre><code class="language-typescript"><span class="tok-comment">// src/domain/booking-pricing-domain-service.ts (trích gọn — Domain Service thuần)</span>
<span class="tok-keyword">export class</span> BookingDepositPolicyService {
  <span class="tok-keyword">static readonly</span> MAX_ACTIVE_BOOKINGS_PER_STUDENT = 3;
  <span class="tok-keyword">static readonly</span> PROBATION_SURCHARGE_PCT = 150;
  <span class="tok-keyword">static readonly</span> LAB_ASSISTANT_DISCOUNT_PCT = 50;

  assertEligibleToBook(profile: StudentPolicySnapshot, requiresHighVoltage: <span class="tok-keyword">boolean</span>): <span class="tok-keyword">void</span> {
    <span class="tok-keyword">if</span> (profile.standing === <span class="tok-string">'SUSPENDED'</span>) {
      <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'STUDENT_SUSPENDED'</span>, <span class="tok-string">&#96;Student &#36;{profile.studentId} is suspended from lab reservations&#96;</span>);
    }
    <span class="tok-keyword">if</span> (profile.activeBookingCount &gt;= BookingDepositPolicyService.MAX_ACTIVE_BOOKINGS_PER_STUDENT) {
      <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'ACTIVE_BOOKING_QUOTA_EXCEEDED'</span>, <span class="tok-string">&#96;Student &#36;{profile.studentId} already has &#36;{profile.activeBookingCount} active bookings (max &#36;{BookingDepositPolicyService.MAX_ACTIVE_BOOKINGS_PER_STUDENT})&#96;</span>);
    }
    <span class="tok-keyword">if</span> (requiresHighVoltage &amp;&amp; profile.safetyTier !== <span class="tok-string">'HIGH_VOLTAGE'</span>) {
      <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'SAFETY_CLEARANCE_REQUIRED'</span>, <span class="tok-string">&#96;Student &#36;{profile.studentId} has &#36;{profile.safetyTier} tier; HIGH_VOLTAGE clearance required&#96;</span>);
    }
  }

  quoteRequiredDeposit(booking: LabBooking, profile: StudentPolicySnapshot): DepositQuote {
    <span class="tok-keyword">const</span> baseTotal = booking.roomBaseDeposit.add(booking.rawEquipmentSubtotal());
    <span class="tok-keyword">if</span> (profile.standing === <span class="tok-string">'PROBATION'</span>) {
      <span class="tok-keyword">return</span> Object.freeze({ baseTotal, ratePct: 150, finalRequired: baseTotal.percent(150), adjustmentReason: <span class="tok-string">'PROBATION_SURCHARGE_150_PCT'</span> });
    }
    <span class="tok-keyword">if</span> (profile.labAssistantWaiver &amp;&amp; !booking.hasCalibratedEquipment()) {
      <span class="tok-keyword">return</span> Object.freeze({ baseTotal, ratePct: 50, finalRequired: baseTotal.percent(50), adjustmentReason: <span class="tok-string">'LAB_ASSISTANT_DISCOUNT_50_PCT'</span> });
    }
    <span class="tok-keyword">return</span> Object.freeze({ baseTotal, ratePct: 100, finalRequired: baseTotal, adjustmentReason: <span class="tok-string">'STANDARD_RATE'</span> });
  }
}</code></pre>

<p>Kế tiếp là <strong>Domain Factory</strong> (<code>src/domain/booking-factory.ts</code>) lắp ráp một <code>LabBooking</code> hợp lệ 100% từ mẫu bài thực hành. Chú ý cách truyền nguyên đối tượng <code>quote</code> vào <code>applyQuotedRequiredDeposit(quote)</code> để <code>LabBooking</code> kiểm chứng <code>quote.baseTotal &gt;= roomBaseDeposit + rawEquipmentSubtotal</code> và <code>quote.baseTotal.percent(quote.ratePct) === quote.finalRequired</code>, rồi lưu cả <code>depositRatePct</code> lẫn khoản phụ thu cố định <code>policyFlatSurcharge</code> (phần chênh giữa <code>quote.baseTotal</code> với tổng gốc phòng + thiết bị, ví dụ phụ thu ca dài) ngay trên Aggregate và snapshot SQLite. Nhờ đó mọi lần gọi <code>addEquipmentLine()</code> về sau trên phiếu <code>DRAFT</code> đều tính <code>(roomBaseDeposit + rawEquipmentSubtotal + policyFlatSurcharge).percent(depositRatePct)</code> — bảo toàn trọn vẹn cả phụ thu cố định lẫn hệ số 150% cho sinh viên <code>PROBATION</code> (và tự thu hồi mức giảm 50% nếu thêm máy hiệu chuẩn), đồng thời <code>recordDepositPayment()</code> gọi <code>assertDraft()</code> để phiếu đã <code>CONFIRMED</code> bất biến tuyệt đối:</p>

<pre><code class="language-typescript"><span class="tok-comment">// src/domain/booking-factory.ts (trích gọn — Domain Factory lắp ráp Aggregate từ mẫu bài lab)</span>
<span class="tok-keyword">export class</span> LabBookingFactory {
  <span class="tok-keyword">private readonly</span> policyService: BookingDepositPolicyService;
  <span class="tok-keyword">constructor</span>(policyService: BookingDepositPolicyService) { <span class="tok-keyword">this</span>.policyService = policyService; }

  createFromCourseTemplate(params: {
    bookingId: BookingId; studentId: StudentId; slot: TimeSlot;
    template: LabCourseTemplateSpec; studentProfile: StudentPolicySnapshot;
  }): { <span class="tok-keyword">readonly</span> booking: LabBooking; <span class="tok-keyword">readonly</span> adjustmentReason: <span class="tok-keyword">string</span> } {
    <span class="tok-comment">// 1. Kiểm điều kiện liên Aggregate qua Domain Service</span>
    <span class="tok-keyword">this</span>.policyService.assertEligibleToBook(params.studentProfile, params.template.requiresHighVoltage);
    <span class="tok-comment">// 2. Tạo vỏ Aggregate Root qua static factory method</span>
    <span class="tok-keyword">const</span> booking = LabBooking.createDraft({
      id: params.bookingId, studentId: params.studentId, roomCode: LabRoomCode.of(params.template.roomCode),
      slot: params.slot, roomBaseDeposit: Money.of(params.template.roomBaseDepositMinor, <span class="tok-string">'VND'</span>),
      templateCode: params.template.templateCode,
    });
    <span class="tok-comment">// 3. Gắn từng thiết bị theo gói qua luật bất biến của Root (trần 5 món, trần 2 máy hiệu chuẩn)</span>
    <span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> item <span class="tok-keyword">of</span> params.template.items) {
      booking.addEquipmentLine(EquipmentAssetId.of(item.assetId), item.calibrated, item.quantity, Money.of(item.unitDepositMinor, <span class="tok-string">'VND'</span>));
    }
    <span class="tok-comment">// 4. Áp DepositQuote (bảo toàn ratePct &amp; mọi phụ thu cố định khi sửa phiếu DRAFT về sau)</span>
    <span class="tok-keyword">const</span> quote = <span class="tok-keyword">this</span>.policyService.quoteRequiredDeposit(booking, params.studentProfile);
    booking.applyQuotedRequiredDeposit(quote);
    <span class="tok-keyword">return</span> Object.freeze({ booking, adjustmentReason: quote.adjustmentReason });
  }
}</code></pre>

<p>Giờ nhìn cách <strong>Thin Application Service</strong> (<code>src/application/book-lab-from-template-use-case.ts</code>) điều phối trọn luồng mà KHÔNG chứa một con số phần trăm hay hằng số giới hạn nghiệp vụ nào:</p>

<pre><code class="language-typescript"><span class="tok-comment">// src/application/book-lab-from-template-use-case.ts (trích gọn — Application Service mỏng)</span>
execute(cmd: BookFromTemplateCommand): BookFromTemplateResult {
  <span class="tok-comment">// 1. Kiểm quyền (chặn BOLA)</span>
  <span class="tok-keyword">const</span> actorId = StudentId.of(cmd.actorStudentId);
  <span class="tok-keyword">const</span> targetId = StudentId.of(cmd.targetStudentId);
  <span class="tok-keyword">if</span> (!actorId.equals(targetId)) {
    <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'FORBIDDEN_ACTOR'</span>, <span class="tok-string">&#96;Actor &#36;{actorId.value} is not allowed to book for &#36;{targetId.value}&#96;</span>);
  }
  <span class="tok-keyword">const</span> slot = TimeSlot.fromIso(cmd.startIso, cmd.endIso);

  <span class="tok-comment">// 2. Ranh giới giao dịch bọc trọn nạp -&gt; gọi factory/miền -&gt; lưu</span>
  <span class="tok-keyword">const</span> result = <span class="tok-keyword">this</span>.uow.runInTransaction(() =&gt; {
    <span class="tok-keyword">const</span> template = <span class="tok-keyword">this</span>.templateCatalog.findByCode(cmd.templateCode);
    <span class="tok-keyword">if</span> (!template) <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'TEMPLATE_NOT_FOUND'</span>, <span class="tok-string">&#96;Unknown lab template: &#36;{cmd.templateCode}&#96;</span>);
    <span class="tok-keyword">const</span> standing = <span class="tok-keyword">this</span>.studentDirectory.findStanding(targetId);
    <span class="tok-keyword">if</span> (!standing) <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'STUDENT_NOT_FOUND'</span>, <span class="tok-string">&#96;Student not found: &#36;{targetId.value}&#96;</span>);

    <span class="tok-keyword">const</span> activeBookingCount = <span class="tok-keyword">this</span>.bookingRepo.countActiveForStudent(targetId);
    <span class="tok-keyword">const</span> bookingId = <span class="tok-keyword">this</span>.bookingRepo.nextIdentity(cmd.yyyymmdd);

    <span class="tok-comment">// 3. Uỷ thác toàn bộ lắp ráp &amp; luật miền cho Factory + Domain Service</span>
    <span class="tok-keyword">const</span> { booking, adjustmentReason } = <span class="tok-keyword">this</span>.factory.createFromCourseTemplate({
      bookingId, studentId: targetId, slot, template,
      studentProfile: { ...standing, activeBookingCount },
    });
    <span class="tok-keyword">this</span>.bookingRepo.save(booking);
    <span class="tok-keyword">return</span> {
      bookingId: booking.id.value, status: booking.getStatus(),
      totalUnits: booking.totalEquipmentUnits(),
      requiredDepositMinor: booking.getRequiredDeposit().amountMinor,
      adjustmentReason, version: booking.getVersion(),
    };
  });

  <span class="tok-comment">// 4. Gửi thông báo ra ngoài CHỈ SAU KHI giao dịch đã commit</span>
  <span class="tok-keyword">this</span>.notifier.notifyBookingCreated(result.bookingId, targetId.value, result.requiredDepositMinor);
  <span class="tok-keyword">return</span> result;
}</code></pre>

<div class="callout warn"><p><strong>Lưu ý tải đồng thời (nối tiếp <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2</a>):</strong> Hãy nhìn kỹ dòng <code>countActiveForStudent(targetId)</code> ở trên. Ở Bài 7.2, bạn đã thấy kiểm bất biến tập hợp bằng <code>SELECT COUNT(*)</code> sẽ dính race condition khi 2 request chạy song song. Trong Demo 2 dưới đây, SQLite không bị đua là nhờ <code>SqliteUnitOfWork</code> mở giao dịch bằng <code>BEGIN IMMEDIATE</code>, khoá ghi toàn CSDL ngay từ đầu nên hai giao dịch không thể cùng đọc <code>count = 2</code>. Nhưng trên <strong>PostgreSQL / Spring Boot</strong> với mức cô lập mặc định của <code>@Transactional</code> (<code>READ COMMITTED</code>), chỉ gọi <code>countByStudentIdAndStatusIn</code> SẼ bị lọt nếu sinh viên mở 2 tab bấm "Đặt" cùng lúc (cả hai đều đếm ra <code>2</code> rồi cùng chèn → vượt thành <code>4</code> phiếu). Khi chạy trên PostgreSQL/Spring Boot, bạn phải tuần tự hoá theo từng sinh viên bằng cách khoá dòng sinh viên (<code>SELECT ... FOR UPDATE</code> / JPA <code>@Lock(LockModeType.PESSIMISTIC_WRITE)</code>), lấy khoá tư vấn theo giao dịch (<code>pg_advisory_xact_lock</code>), hoặc tách riêng một Aggregate hạn mức <code>StudentBookingQuota</code> có <code>@Version</code>.</p></div>

<p>Chạy Demo 1 để chứng kiến tận mắt hai lỗi chí mạng ở phần Anti-pattern (chèn cửa hậu vào bảng con + lệch giá giữa Web và CLI) và toàn bộ hệ DDD sạch chặn đứng mọi vi phạm:</p>

<pre><code class="language-bash">node chay/swarch-7-3-repository-service/01-table-repo-fat-service-vs-ddd.ts</code></pre>
<div class="out">=== PART A: ANTI-PATTERN (Table-based BookingLineRepository + Fat Services) ===
[BACKDOOR_INSERT_SUCCEEDED] booking=BKG-20261206-0001 | status=CONFIRMED | totalUnits=6 (cap=5 BROKEN!) | paid=500000 VND (deposit NOT recalculated!)
[RULE_DRIFT] Web FatService quoted=600000 VND | CLI FatService quoted=300000 VND (silent 300,000 VND leak!)

=== PART B: CLEAN TACTICAL DDD (Factory + Domain Service + Thin App Service + Aggregate Repo) ===
[OK_CALIBRATED_KIT] id=BKG-20261210-0001 | units=4 | required=600000 VND | reason=STANDARD_RATE
[OK_ASSISTANT_WAIVER] id=BKG-20261211-0002 | units=3 | required=110000 VND | reason=LAB_ASSISTANT_DISCOUNT_50_PCT
[OK_PROBATION_SURCHARGE] id=BKG-20261212-0003 | units=4 | required=900000 VND | reason=PROBATION_SURCHARGE_150_PCT
[BLOCKED_BY_DOMAIN_SERVICE] SAFETY_CLEARANCE_REQUIRED: Student SE180101 has BASIC tier; HIGH_VOLTAGE clearance required
[BLOCKED_BY_APP_SERVICE_AUTHZ] FORBIDDEN_ACTOR: Actor SE180101 is not allowed to book for SE180412
[NOTIFICATIONS_DISPATCHED_POST_COMMIT] count=3 | items=CREATED:BKG-20261210-0001:SE180412:600000, CREATED:BKG-20261211-0002:SE180412:110000, CREATED:BKG-20261212-0003:SE180999:900000</div>

<p>Đọc kỹ 6 dòng ở Part B: sinh viên trợ giảng (<code>SE180412</code>) vẫn đóng đủ <code>600.000 VND</code> với bộ thiết bị có máy hiệu chuẩn, được giảm 50% (<code>110.000 VND</code>) với bộ Arduino thường; sinh viên diện cảnh cáo (<code>SE180999</code>) bị áp cọc 150% (<code>900.000 VND</code>); sinh viên chỉ có chứng chỉ <code>BASIC</code> (<code>SE180101</code>) bị chặn bởi Domain Service ngay trong Factory; đòn BOLA đặt hộ trái phép bị chặn ở tầng Application Service; và thông báo chỉ bắn ra cho <strong>đúng 3 phiếu đã commit thành công</strong>.</p>

<h4>Demo 2: Chạy thật <code>node:sqlite</code> — MỘT Aggregate Repository ghi nguyên tử xuống HAI bảng SQL</h4>
<p>Trong <code>src/infrastructure/sqlite-booking-repository.ts</code>, lớp <code>SqliteLabBookingRepository</code> cài đặt Port <code>LabBookingRepository</code>. Chú ý ba chi tiết kiến trúc đắt giá: (1) <code>findById()</code> đọc cả hai bảng <code>lab_bookings</code> và <code>lab_booking_lines</code> rồi dựng lại Aggregate qua <code>LabBooking.reconstitute(...)</code> mà không chạy lại chính sách tạo mới; (2) <code>save()</code> ghi đồng bộ xuống cả hai bảng trong cùng giao dịch <code>SqliteUnitOfWork</code> kèm kiểm khoá lạc quan (<code>WHERE id = ? AND version = ?</code>); (3) màn hình danh sách phòng đi qua cổng đọc riêng <code>BookingReadQuery</code> đặt tại <code>src/application/booking-read-query.ts</code> (cài đặt bởi <code>SqliteBookingReadQuery</code>) để DTO hiển thị không bao giờ làm ô nhiễm <code>domain/</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// src/infrastructure/sqlite-booking-repository.ts (trích gọn — 1 Aggregate Root &lt;-&gt; 2 bảng SQL)</span>
findById(id: BookingId): LabBooking | <span class="tok-keyword">null</span> {
  <span class="tok-keyword">const</span> row = <span class="tok-keyword">this</span>.db.prepare(<span class="tok-string">'SELECT * FROM lab_bookings WHERE id = ?'</span>).get(id.value) <span class="tok-keyword">as</span> Record&lt;<span class="tok-keyword">string</span>, <span class="tok-keyword">unknown</span>&gt; | <span class="tok-keyword">undefined</span>;
  <span class="tok-keyword">if</span> (!row) <span class="tok-keyword">return null</span>;
  <span class="tok-keyword">const</span> lineRows = <span class="tok-keyword">this</span>.db.prepare(
    <span class="tok-string">'SELECT line_id, asset_id, calibrated, quantity, unit_deposit_minor FROM lab_booking_lines WHERE booking_id = ? ORDER BY line_id'</span>
  ).all(id.value) <span class="tok-keyword">as</span> Array&lt;Record&lt;<span class="tok-keyword">string</span>, <span class="tok-keyword">unknown</span>&gt;&gt;;

  <span class="tok-keyword">return</span> LabBooking.reconstitute({
    id: String(row.id), studentId: String(row.student_id), roomCode: String(row.room_code),
    templateCode: row.template_code === <span class="tok-keyword">null</span> ? <span class="tok-keyword">null</span> : String(row.template_code),
    startMs: Number(row.start_ms), endMs: Number(row.end_ms),
    roomBaseDepositMinor: Number(row.room_base_deposit_minor), depositRatePct: Number(row.deposit_rate_pct),
    policyFlatSurchargeMinor: Number(row.policy_flat_surcharge_minor),
    requiredDepositMinor: Number(row.required_deposit_minor), paidDepositMinor: Number(row.paid_deposit_minor),
    status: String(row.status) <span class="tok-keyword">as</span> BookingStatus, version: Number(row.version),
    lines: lineRows.map((l) =&gt; ({
      lineId: String(l.line_id), assetId: String(l.asset_id), calibrated: Number(l.calibrated) === 1,
      quantity: Number(l.quantity), unitDepositMinor: Number(l.unit_deposit_minor),
    })),
  });
}

save(booking: LabBooking): <span class="tok-keyword">void</span> {
  <span class="tok-keyword">const</span> snap = booking.toPersistenceSnapshot();
  <span class="tok-keyword">const</span> nextVersion = snap.version + 1;

  <span class="tok-keyword">if</span> (snap.version === 0) {
    <span class="tok-keyword">this</span>.db.prepare(<span class="tok-string">'INSERT INTO lab_bookings (...) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'</span>)
      .run(snap.id, snap.studentId, snap.roomCode, snap.templateCode, snap.startMs, snap.endMs,
           snap.roomBaseDepositMinor, snap.depositRatePct, snap.policyFlatSurchargeMinor, snap.requiredDepositMinor, snap.paidDepositMinor, snap.status, nextVersion);
  } <span class="tok-keyword">else</span> {
    <span class="tok-keyword">const</span> info = <span class="tok-keyword">this</span>.db.prepare(
      <span class="tok-string">'UPDATE lab_bookings SET deposit_rate_pct = ?, policy_flat_surcharge_minor = ?, required_deposit_minor = ?, paid_deposit_minor = ?, status = ?, version = ? WHERE id = ? AND version = ?'</span>
    ).run(snap.depositRatePct, snap.policyFlatSurchargeMinor, snap.requiredDepositMinor, snap.paidDepositMinor, snap.status, nextVersion, snap.id, snap.version);
    <span class="tok-keyword">if</span> (info.changes === 0) {
      <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'OPTIMISTIC_LOCK_CONFLICT'</span>, <span class="tok-string">&#96;Concurrent update detected on &#36;{snap.id} (expected version=&#36;{snap.version})&#96;</span>);
    }
    <span class="tok-keyword">this</span>.db.prepare(<span class="tok-string">'DELETE FROM lab_booking_lines WHERE booking_id = ?'</span>).run(snap.id);
  }
  <span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> line <span class="tok-keyword">of</span> snap.lines) {
    <span class="tok-keyword">this</span>.db.prepare(<span class="tok-string">'INSERT INTO lab_booking_lines (...) VALUES (?, ?, ?, ?, ?, ?)'</span>)
      .run(snap.id, line.lineId, line.assetId, line.calibrated ? 1 : 0, line.quantity, line.unitDepositMinor);
  }
  booking.markPersistedVersion(nextVersion);
}</code></pre>

<p>Chạy Demo 2 để xem ghi 2 bảng nguyên tử, nạp lại toàn cụm qua <code>reconstitute()</code>, chặn ghi đè bằng khoá lạc quan, rollback sạch khi lỗi giữa chừng và truy vấn đọc DTO phẳng:</p>

<pre><code class="language-bash">node chay/swarch-7-3-repository-service/02-aggregate-repo-sqlite.ts</code></pre>
<div class="out">=== STEP 1: Save ONE Aggregate -&gt; writes TWO SQL tables atomically ===
[SAVED_AGGREGATE] id=BKG-20261215-0001 | version=1 | required=550000 VND | sql_tables: lab_bookings=1, lab_booking_lines=2

=== STEP 2: Reconstitute full Aggregate from 2 SQL tables &amp; confirm ===
[RECONSTITUTED] id=BKG-20261215-0001 | status=DRAFT | lines=2 | totalUnits=3 | version=1
[CONFIRMED_VIA_USE_CASE] id=BKG-20261215-0001 | status=CONFIRMED | version=2

=== STEP 3: Stale Aggregate copy rejected by optimistic lock (no silent overwrite) ===
[STALE_WRITE_BLOCKED] OPTIMISTIC_LOCK_CONFLICT: Concurrent update detected on BKG-20261215-0001 (expected version=1)

=== STEP 4: Transaction rollback undoes an executed SQL UPDATE when a second step fails ===
[MID_TX_SQLITE_WRITE] SQL UPDATE executed inside tx -&gt; status=CANCELLED | version=3
[TX_ROLLED_BACK] OUTBOX_WRITE_FAILED | sqliteRestored: status=CONFIRMED | version=2 | paidDeposit=550000 VND

=== STEP 5: Flat SQL Read Query bypasses Aggregate hydration for UI table ===
[READ_DTO] bookingId=BKG-20261215-0001 | room=BE-L302 | status=CONFIRMED | lineCount=2 | totalUnits=3 | required=550000 VND
[POST_COMMIT_NOTIFICATIONS] NOTIFY_CREATED(BKG-20261215-0001, SE180412, 550000) -&gt; NOTIFY_CONFIRMED(BKG-20261215-0001, SE180412)</div>

<p>Để ý kỹ <strong>Step 4</strong>: bên trong <code>uow.runInTransaction()</code>, bước ghi thứ nhất (<code>live.cancel()</code> rồi <code>repo.save(live)</code>) <strong>đã thật sự chạy lệnh SQL <code>UPDATE lab_bookings</code></strong> cùng <code>DELETE/INSERT lab_booking_lines</code> — bằng chứng là câu truy vấn đọc giữa giao dịch in ra <code>status=CANCELLED | version=3</code> ngay từ SQLite! Sau đó bước ghi thứ hai trong cùng <code>UnitOfWork</code> ném lỗi <code>OUTBOX_WRITE_FAILED</code>. Nhờ <code>SqliteUnitOfWork</code> nắm ranh giới giao dịch (<code>BEGIN IMMEDIATE ... ROLLBACK</code>) thay vì để <code>repo.save()</code> tự commit lẻ, SQLite đã hoàn tác sạch lệnh <code>UPDATE</code> vừa chạy và khôi phục nguyên trạng <code>status=CONFIRMED | version=2 | paidDeposit=550000 VND</code>.</p>

<h4>Demo 3: Fitness function tự động canh giữ ranh giới DDD chiến thuật trong CI</h4>
<p>Review code bằng mắt không thể chặn mãi một PR vội tối thứ Sáu lỡ thêm <code>EquipmentLineRepository</code> hay dán công thức <code>* 0.5</code> vào Application Service. Nối tiếp <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>, ta viết ngay một bộ kiểm kiến trúc chạy được (<code>03-tactical-ddd-fitness-auditor.ts</code>) quét cả thư mục mẫu lỗi <code>fixtures/bad-architecture</code> lẫn <code>src/</code> sạch (lưu ý: bản gọn trong bài dùng regex để không cần cài gói ngoài; trong dự án TypeScript thật hãy dùng rule ESLint tuỳ chỉnh hoặc AST bằng <code>ts-morph</code>, còn bên Java dùng ArchUnit):</p>

<pre><code class="language-bash">node chay/swarch-7-3-repository-service/03-tactical-ddd-fitness-auditor.ts</code></pre>
<div class="out">=== FITNESS AUDIT: fixtures/bad-architecture ===
Verdict: FAIL | violations=4
  - [REPO_FOR_CHILD_ENTITY] fat-service-and-table-repo.ts: Found child-table repository "EquipmentLineRepository" — Repositories must exist ONLY per Aggregate Root
  - [DOMAIN_IMPORTS_INFRA] fat-service-and-table-repo.ts: Domain/model file imports persistence or HTTP infrastructure directly
  - [APP_SERVICE_EMBEDDED_DOMAIN_RULE] fat-service-and-table-repo.ts: Application Service embeds domain cap constants or pricing percentages instead of delegating to Domain
  - [GENERIC_CRUD_REPO_LEAK] fat-service-and-table-repo.ts: Repository interface exposes generic Partial&lt;T&gt; / updateRaw() bypass instead of whole-Aggregate save()

=== FITNESS AUDIT: src (clean LabFlow DDD) ===
Verdict: PASS | violations=0</div>

<h4>Demo 4: Chạy bộ kiểm thử <code>node --test</code> — test Domain dưới 1 mili-giây không cần CSDL</h4>
<p>Chạy bộ test có sẵn <code>node:test</code> để đo tốc độ kiểm thử khi Domain Service và Factory được tách sạch khỏi SQLite, HTTP và dịch vụ ngoài:</p>

<pre><code class="language-bash">node --test chay/swarch-7-3-repository-service/04-repository-service-factory.test.ts</code></pre>
<div class="out">✔ Domain Service computes probation surcharge and assistant waiver with zero DB or mocks (0.871541ms)
✔ Factory rejects student without HIGH_VOLTAGE safety clearance before constructing Aggregate (0.338875ms)
✔ Factory enforces active booking quota across aggregates via Domain Service (0.091458ms)
✔ SQLite Repository persists 1 Aggregate into 2 SQL tables, reconstitutes cleanly, and supports Read Query DTOs (1.635625ms)
✔ Thin Application Service blocks BOLA when actor attempts to confirm another student booking (0.400166ms)
✔ Aggregate preserves probation 150% surcharge on subsequent addEquipmentLine() and blocks payment after CONFIRMED (0.146334ms)
✔ SqliteUnitOfWork rolls back executed SQL UPDATE when a second step in the same transaction fails (0.479333ms)
✔ Aggregate accepts flat policy surcharge in DepositQuote, persists it via SQLite, and rejects forged quotes (12.269458ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 134.77475</div>

<p>Đo thật trên máy soạn (<code>macOS arm64</code>, <code>Node v26.8.1</code>): toàn bộ unit test cho Domain Service, Factory và Aggregate chạy xong trong <strong>xấp xỉ 1 mili-giây trở xuống</strong>, không cần dựng Docker, không cần khởi tạo CSDL và không bao giờ có nguy cơ đụng vào bucket R2 hay máy chủ email production.</p>

<h3>6. Bên Spring Boot &amp; Java 21: Cổng miền vs. <code>JpaRepository</code> ẩn trong package hạ tầng</h3>
<p>Nếu dự án OJT hay đồ án của bạn dùng Java 21 + Spring Boot (rất phổ biến tại FPT Software), đúng 4 vai trò chiến thuật đó ánh xạ gọn gàng sang Java. Trước hết, chạy thật chương trình thuần OpenJDK 21 (<code>05-JavaTacticalDddDemo.java</code>) gồm <code>DepositPolicyService</code> (Domain Service), <code>LabBookingFactory</code> (Factory), <code>LabBookingRepository</code> (Repository Port) và <code>ConfirmBookingUseCase</code> (Thin Application Service):</p>

<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/swarch-7-3-repository-service/05-JavaTacticalDddDemo.java (chạy thật trên JDK 21)</span>
<span class="tok-keyword">static final class</span> DepositPolicyService {
    DepositQuote quoteRequiredDeposit(LabBooking booking, StudentPolicy student) {
        Money base = booking.rawTotal();
        <span class="tok-keyword">if</span> (<span class="tok-string">"PROBATION"</span>.equals(student.standing())) <span class="tok-keyword">return new</span> DepositQuote(base.percent(150), 150);
        <span class="tok-keyword">if</span> (student.assistantWaiver() &amp;&amp; !booking.hasCalibrated()) <span class="tok-keyword">return new</span> DepositQuote(base.percent(50), 50);
        <span class="tok-keyword">return new</span> DepositQuote(base, 100);
    }
}

<span class="tok-keyword">interface</span> LabBookingRepository {
    Optional&lt;LabBooking&gt; findById(String bookingId);
    LabBooking save(LabBooking booking);
}

<span class="tok-keyword">static final class</span> ConfirmBookingUseCase {
    <span class="tok-keyword">private final</span> LabBookingRepository repo;
    ConfirmBookingUseCase(LabBookingRepository repo) { <span class="tok-keyword">this</span>.repo = repo; }

    LabBooking execute(String actorStudentId, String bookingId, <span class="tok-keyword">long</span> paymentMinor) {
        LabBooking booking = repo.findById(bookingId)
            .orElseThrow(() -&gt; <span class="tok-keyword">new</span> IllegalStateException(<span class="tok-string">"BOOKING_NOT_FOUND"</span>));
        <span class="tok-keyword">if</span> (!booking.studentId().equals(actorStudentId)) <span class="tok-keyword">throw new</span> IllegalStateException(<span class="tok-string">"FORBIDDEN_ACTOR"</span>);
        booking.confirmWithPayment(<span class="tok-keyword">new</span> Money(paymentMinor, <span class="tok-string">"VND"</span>));
        <span class="tok-keyword">return</span> repo.save(booking);
    }
}</code></pre>

<pre><code class="language-bash">/opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home/bin/java chay/swarch-7-3-repository-service/05-JavaTacticalDddDemo.java</code></pre>
<div class="out">[JAVA_FACTORY_SAVED] id=BKG-20261215-0001 | units=3 | required=825000 VND | version=1
[JAVA_BLOCKED] SAFETY_CLEARANCE_REQUIRED
[JAVA_CONFIRMED] id=BKG-20261215-0001 | status=CONFIRMED | version=2 | lines=2</div>

<p><strong>Cách lắp ráp sạch trong Spring Boot — và vì sao vẫn phải gọi <code>save(booking)</code> tường minh:</strong> Lỗi kinh điển nhất trong các dự án Spring Boot là tiêm thẳng <code>JpaRepository&lt;BookingJpaEntity, String&gt;</code> vào Controller/Service và tạo thêm một <code>BookingLineJpaRepository</code> cho bảng con! Thay vào đó, hãy giữ <code>LabBookingRepository</code> trong <code>domain/</code>, đặt <code>SpringDataBookingJpaRepository</code> ở mức <strong>package-private</strong> (không ghi <code>public</code>) bên trong <code>infrastructure/persistence/</code>, rồi nối hai interface đó bằng một lớp <code>@Repository</code> Adapter gọn nhẹ (<code>JpaLabBookingRepositoryAdapter implements LabBookingRepository</code>). Tại sao ở đây vẫn gọi <code>LabBooking saved = bookingRepo.save(booking)</code> dù Hibernate có cơ chế dirty-tracking tự động? Vì theo kiến trúc Hexagonal (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-3-spring-hexagonal">Bài 5.3</a>), đối tượng miền thuần <code>LabBooking</code> được tách khỏi <code>LabBookingJpaEntity</code> — Hibernate chỉ theo dõi JPA entity chứ KHÔNG theo dõi đối tượng miền thuần! Bên trong Adapter, lời gọi <code>jpaRepo.saveAndFlush(...)</code> ánh xạ trạng thái miền sang JPA entity, ép Hibernate tăng <code>@Version</code> ngay lúc flush rồi trả lại bản miền đã tái tạo mang <code>version</code> mới (đoạn mã sau chỉ minh hoạ cú pháp Spring Boot, không chạy trong bài vì máy soạn không cài dự án Maven/Spring Data JPA; hành vi tương đương đã chạy thật ở Demo 2 và Demo 5 phía trên):</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ đấu nối Spring Boot (không chạy trong bài — cần Spring Boot + Spring Data JPA)</span>
<span class="tok-comment">// 1. Application Service mỏng giữ @Transactional (KHÔNG đặt ở Repository hay Domain Service)</span>
@Service
<span class="tok-keyword">public class</span> ConfirmLabBookingApplicationService {
    <span class="tok-keyword">private final</span> LabBookingRepository bookingRepo; <span class="tok-comment">// Cổng Repository trong domain/</span>

    <span class="tok-keyword">public</span> ConfirmLabBookingApplicationService(LabBookingRepository bookingRepo) {
        <span class="tok-keyword">this</span>.bookingRepo = bookingRepo;
    }

    @Transactional
    <span class="tok-keyword">public</span> ConfirmBookingResult execute(ConfirmBookingCommand cmd) {
        StudentId actorId = StudentId.of(cmd.actorStudentId()); <span class="tok-comment">// chuẩn hoá VO theo ADR-0044</span>
        LabBooking booking = bookingRepo.findById(BookingId.of(cmd.bookingId()))
            .orElseThrow(() -&gt; <span class="tok-keyword">new</span> DomainException(<span class="tok-string">"BOOKING_NOT_FOUND"</span>));
        <span class="tok-keyword">if</span> (!booking.studentId().equals(actorId)) {
            <span class="tok-keyword">throw new</span> DomainException(<span class="tok-string">"FORBIDDEN_ACTOR"</span>);
        }
        booking.confirmWithPayment(Money.of(cmd.paymentMinor(), <span class="tok-string">"VND"</span>));
        LabBooking saved = bookingRepo.save(booking); <span class="tok-comment">// nhận lại bản miền mang @Version mới</span>
        <span class="tok-keyword">return</span> <span class="tok-keyword">new</span> ConfirmBookingResult(saved.id().value(), saved.status(), saved.version());
    }
}

<span class="tok-comment">// 2. Driven Adapter nối Domain Port &lt;-&gt; Spring Data JpaRepository package-private</span>
@Repository
<span class="tok-keyword">class</span> JpaLabBookingRepositoryAdapter <span class="tok-keyword">implements</span> LabBookingRepository {
    <span class="tok-keyword">private final</span> SpringDataBookingJpaRepository jpaRepo;
    JpaLabBookingRepositoryAdapter(SpringDataBookingJpaRepository jpaRepo) { <span class="tok-keyword">this</span>.jpaRepo = jpaRepo; }

    @Override <span class="tok-keyword">public</span> Optional&lt;LabBooking&gt; findById(BookingId id) {
        <span class="tok-keyword">return</span> jpaRepo.findById(id.value()).map(LabBookingJpaEntity::toDomain); <span class="tok-comment">// gọi LabBooking.reconstitute(...)</span>
    }

    @Override <span class="tok-keyword">public</span> LabBooking save(LabBooking booking) {
        LabBookingJpaEntity saved = jpaRepo.saveAndFlush(LabBookingJpaEntity.fromDomain(booking));
        <span class="tok-keyword">return</span> saved.toDomain(); <span class="tok-comment">// mang @Version mới ngay sau khi flush</span>
    }
}

<span class="tok-comment">// 3. Spring Data interface để package-private trong infrastructure.persistence — ẩn khỏi domain &amp; app!</span>
<span class="tok-comment">//    TUYỆT ĐỐI KHÔNG tạo BookingLineJpaRepository! Trên PostgreSQL READ COMMITTED, cần khoá dòng</span>
<span class="tok-comment">//    sinh viên (SELECT ... FOR UPDATE / pg_advisory_xact_lock) trước khi đếm để chặn race condition.</span>
<span class="tok-keyword">interface</span> SpringDataBookingJpaRepository <span class="tok-keyword">extends</span> JpaRepository&lt;LabBookingJpaEntity, String&gt; {
    <span class="tok-keyword">long</span> countByStudentIdAndStatusIn(String studentId, Collection&lt;String&gt; statuses);
}</code></pre>

<p>Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Bài 7.4</a> kế tiếp, bạn sẽ học cách phát thông báo sau commit thật gọn bằng Domain Event và <code>@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)</code>; rồi sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Bài 7.5</a> ta mổ xẻ mô hình thiếu máu, bẫy lazy loading của JPA và khoá lạc quan <code>@Version</code>.</p>

<h3>7. Đánh đổi kiến trúc &amp; ADR-0044 cho LabFlow AI</h3>
<p>DDD chiến thuật KHÔNG miễn phí. Tách rạch ròi Repository theo Aggregate, Domain Service, Factory và Thin Application Service mang lại lá chắn bất biến vững chắc và unit test dưới 1 ms — nhưng đổi lại là thêm tệp mã, thêm ánh xạ snapshot và đòi hỏi kỷ luật cả đội. Hãy luôn cân nhắc đánh đổi thay vì áp rập khuôn cho mọi bảng:</p>

<table>
  <thead>
    <tr>
      <th>Chiều so sánh</th>
      <th>Transaction Script / Service béo + gọi thẳng Prisma/JPA</th>
      <th>DDD chiến thuật (Aggregate Repo + Factory + Domain Service + Thin App Service)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Được gì</strong></td>
      <td>Ra tính năng CRUD cực nhanh; ít tệp; không tốn công viết mapper; sinh viên mới đọc 5 phút là hiểu.</td>
      <td>Một nguồn chân lý duy nhất cho mọi kênh Web/CLI/job; triệt tiêu cửa hậu sửa bảng con; unit test dưới 1 ms không cần DB/R2/SMTP; đổi schema SQL thoải mái sau lớp Adapter.</td>
    </tr>
    <tr>
      <td><strong>Mất gì</strong></td>
      <td>Luật nghiệp vụ bị copy-paste lệch nhau giữa các kênh; file <code>Service</code> phình 1.000+ dòng; test chậm vì phụ thuộc CSDL; dễ làm hỏng bảng con.</td>
      <td>Nhiều lớp/interface hơn; phải viết <code>toPersistenceSnapshot()</code> / <code>reconstitute()</code>; lập trình viên phải quen tách Repository ghi khỏi Read Query đọc DTO.</td>
    </tr>
    <tr>
      <td><strong>Khi nào dùng trong LabFlow AI</strong></td>
      <td>Các màn hình danh mục CRUD đơn giản (danh sách toà nhà, thông báo tĩnh, trang FAQ) không có bất biến nhiều thực thể (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Bài 5.5</a>).</td>
      <td>Miền cốt lõi dính tới tiền cọc, chứng chỉ an toàn, hạn mức và ghi đồng thời (<code>LabBooking</code>, <code>RoomDaySchedule</code>, <code>EquipmentStock</code>).</td>
    </tr>
  </tbody>
</table>

<p>Dưới đây là <strong>ADR-0044</strong> hoàn chỉnh (lưu tại <code>chay/swarch-7-3-repository-service/ADR-0044-labflow-repositories-services-factories.md</code>) chốt quyết định này cho LabFlow AI:</p>

<pre><code class="language-text">ADR-0044: Repository theo Aggregate, Domain Service không trạng thái, Factory &amp; Application Service mỏng
Trạng thái: Đã chấp nhận (06/12/2026) · Nối tiếp ADR-0042 (Entity/VO) &amp; ADR-0043 (Ranh giới Aggregate)

Bối cảnh:
LabFlow AI phục vụ đặt phòng lab qua Web REST, CLI đặt theo lớp cho giảng viên và job dọn lịch.
Nếu thiếu ranh giới chiến thuật rõ ràng, đội rất dễ đẻ Repository cho từng bảng (vỡ bất biến
LabBooking) và nhét luật tính cọc/an toàn vào Fat Application Service (lệch luật giữa các kênh).

Quyết định:
1. Đúng 1 Repository Port cho mỗi Aggregate Root trong domain/ (LabBookingRepository); CẤM tạo
   repository cho bảng con (EquipmentReservationLineRepository) và CẤM hàm vá Partial&lt;T&gt;.
2. Màn hình chỉ đọc dùng Read Query SQL phẳng đặt trong application/ (BookingReadQuery -&gt; DTO), không phình write Repo ở domain/.
3. Luật nghiệp vụ thuần trải rộng nhiều Aggregate (học vụ, chứng chỉ an toàn, hạn mức, báo giá cọc)
   đặt trong Domain Service không trạng thái (BookingDepositPolicyService), 0 import I/O.
4. Lắp ráp phức tạp theo mẫu bài lab đặt trong LabBookingFactory; tạo nháp đơn giản dùng
   LabBooking.createDraft(); nạp từ CSDL dùng riêng LabBooking.reconstitute().
5. Application Service (BookLabFromTemplateService, ConfirmLabBookingService) giữ thật mỏng:
   kiểm quyền + parse DTO-&gt;VO + UnitOfWork/@Transactional + uỷ thác Domain + thông báo sau commit.
6. CI chạy fitness function tự động (03-tactical-ddd-fitness-auditor.ts / ArchUnit).

Hệ quả:
(+) Một nguồn chân lý cho mọi kênh, test miền &lt;1ms, triệt tiêu rủi ro đụng R2/SMTP production.
(-) Tốn chi phí ánh xạ snapshot; do đó KHÔNG áp cho các bảng danh mục CRUD hỗ trợ đơn giản.</code></pre>

<h3>8. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Checklist 60 giây khi review PR cho Service &amp; Repository:</strong> Senior khi duyệt PR ở dự án Node/NestJS hay Spring Boot thường soi đúng 4 điểm: (1) PR này có vô tình đẻ thêm Repository cho bảng con không? (2) Trong <code>application/</code> có lẫn câu lệnh <code>if</code> tính chiết khấu, kiểm trần số lượng thay vì gọi hàm Domain không? (3) Có tệp nào trong <code>domain/</code> import Prisma, TypeORM, SQL hay Spring Web không? (4) Lời gọi gửi email/webhook/HTTP bên ngoài đã đẩy ra <em>ngoài</em> khối <code>@Transactional</code> / <code>$transaction</code> chưa?</li>
  <li><strong>Mỗi use case một lớp vs. gom một Application Service lớn:</strong> Các codebase thực tế hiện nay thường tách mỗi hành động thành một lớp Application Service riêng (<code>BookLabFromTemplateUseCase</code>, <code>ConfirmLabBookingUseCase</code>) thay vì một lớp <code>BookingService</code> có 20 phương thức. Cách này giữ constructor gọn (chỉ tiêm 3–5 Port cần dùng) và giảm hẳn xung đột Git khi 4 thành viên cùng làm một module.</li>
  <li><strong>Thực dụng, không giáo điều DDD:</strong> Ở công ty outsourcing (như FPT Software) hay công ty sản phẩm lớn, đội kỹ sư chỉ áp đủ bộ Aggregate Repository + Factory + Domain Service cho <strong>Miền cốt lõi (Core Subdomain)</strong> — nơi sai một luật là mất tiền hoặc sai quy trình — còn các màn hình quản trị CRUD đơn giản vẫn đọc/ghi thẳng qua Prisma/Spring Data cho nhanh.</li>
</ul>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Bảng <code>lab_booking_lines</code> đã là một bảng SQL riêng, sao không tạo luôn <code>BookingLineRepository</code> cho gọn?"</strong>
    <br><em>Trả lời mẫu ngắn:</em> Vì Repository trong DDD đi theo Aggregate Root chứ không theo bảng SQL. <code>EquipmentReservationLine</code> là thực thể con chịu mọi bất biến của <code>LabBooking</code> (trần 5 thiết bị, trần 2 máy hiệu chuẩn, đủ tiền cọc, khoá khi <code>CONFIRMED</code>). Tạo Repository riêng cho bảng con sẽ mở cửa hậu chèn/sửa dòng bỏ qua toàn bộ luật kiểm tra của Root.
    <br><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Thế lúc cần hiện bảng dashboard đếm tổng thiết bị mượn theo từng phòng thì phải nạp 1.000 đối tượng <code>LabBooking</code> lên RAM à?" → Trả lời: Không, ta tách riêng một Read Query (<code>BookingReadQuery</code>) chạy SQL <code>JOIN</code> phẳng trả về DTO nhẹ — Repository chỉ phục vụ đường <em>ghi</em> bảo vệ bất biến.
    <br><em>Lỗi hay gặp:</em> Trả lời "vì JPA/Prisma không cho tạo repository bảng con" (ORM vẫn cho tạo bình thường — đây là kỷ luật <em>ranh giới kiến trúc</em>, không phải giới hạn công cụ!).</li>
  <li><strong>[1–2 năm] "Phân biệt chính xác Domain Service và Application Service? Cho ví dụ thực tế."</strong>
    <br><em>Trả lời mẫu ngắn:</em> <strong>Domain Service</strong> chứa <em>luật nghiệp vụ thuần không trạng thái</em> trải rộng nhiều Aggregate hoặc chính sách (ví dụ <code>BookingDepositPolicyService</code> kết hợp tình trạng học vụ, cấp an toàn, hạn mức phiếu và thiết bị hiệu chuẩn để báo giá cọc) và không chạm CSDL/HTTP. <strong>Application Service</strong> không chứa luật nghiệp vụ — nó điều phối trọn một use case: kiểm quyền, mở giao dịch (<code>@Transactional</code>/<code>UnitOfWork</code>), gọi Repository nạp/lưu, uỷ thác xử lý cho Domain và phát thông báo sau commit.
    <br><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Nhét luôn công thức tính cọc vào Application Service thì hỏng ở đâu?" → Trả lời: Hễ có thêm kênh thứ hai (CLI, batch job, admin API), luật bị copy-paste lệch nhau, và mỗi lần unit test công thức giá lại phải mock cả Repository lẫn transaction.
    <br><em>Lỗi hay gặp:</em> Nhầm ngược rằng Domain Service là "lớp nói chuyện với database" còn Application Service là "controller".</li>
  <li><strong>[1–2 năm] "Ranh giới giao dịch (<code>@Transactional</code> / <code>UnitOfWork</code>) nên đặt ở Repository, Domain Service hay Application Service?"</strong>
    <br><em>Trả lời mẫu ngắn:</em> Đặt ở <strong>Application Service</strong>, bọc trọn chu trình nạp → gọi Domain → lưu của một use case. Đặt trong <code>repo.save()</code> sẽ xé vụn các thao tác cần nguyên tử cùng nhau (như lưu Aggregate kèm ghi dòng Outbox); còn đặt trong Domain Service sẽ buộc lõi nghiệp vụ phụ thuộc hạ tầng CSDL.
    <br><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Vậy có nên gọi API gửi email xác nhận ngay trong khối transaction đó không?" → Trả lời: Không — gọi mạng chậm sẽ giữ khoá CSDL làm nghẽn request khác, và nếu <code>COMMIT</code> thất bại sau đó thì email đã gửi ra không rút lại được. Phải đẩy ra sau commit hoặc dùng Transactional Outbox.
    <br><em>Lỗi hay gặp:</em> Gắn <code>@Transactional(REQUIRES_NEW)</code> lên từng hàm Repository mà không để ý mỗi lệnh tự commit tách rời nhau.</li>
  <li><strong>[3+ năm / Senior] "Khi nào mới thật sự cần tách một lớp DDD Factory riêng thay vì dùng constructor hay static factory method, và nó khác gì lúc nạp dữ liệu từ CSDL?"</strong>
    <br><em>Trả lời mẫu ngắn:</em> Tạo đối tượng đơn giản thì dùng static factory method ngay trên Aggregate Root (<code>LabBooking.createDraft</code>). Chỉ tách lớp <strong>Domain Factory</strong> riêng (<code>LabBookingFactory</code>) khi khởi tạo cần lắp ráp nhiều bước kết hợp chính sách liên Aggregate (kiểm chứng chỉ an toàn, bung gói thiết bị từ mẫu bài lab, tính báo giá cọc qua Domain Service). Quan trọng nhất là tách riêng phương thức nạp từ CSDL (<code>reconstitute(snapshot)</code>) chỉ cho Repository gọi, để bản ghi lịch sử cũ không bị vỡ khi chính sách tạo mới thay đổi.
    <br><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Có nên tiêm Repository vào trong Factory để tự truy vấn kiểm tra trùng không?" → Trả lời: Nên tránh; tốt hơn là để Application Service nạp sẵn dữ kiện (như <code>activeBookingCount</code> hay <code>StudentPolicySnapshot</code>) rồi truyền vào Factory để Factory giữ thuần khiết, xác định và test được không cần mock CSDL.
    <br><em>Lỗi hay gặp:</em> Tiêm thẳng Prisma/JPA vào Constructor hoặc Factory, biến thao tác tạo đối tượng thành một lệnh gọi I/O ẩn khó lường.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy cả 5 demo trong <code>chay/swarch-7-3-repository-service/</code> trên máy bạn (từ <code>01-table-repo-fat-service-vs-ddd.ts</code> đến <code>05-JavaTacticalDddDemo.java</code>) và đối chiếu toàn bộ output in ra.</li>
  <li>Mở rộng <code>BookingDepositPolicyService</code> trong <code>chay/swarch-7-3-repository-service/src/domain/booking-pricing-domain-service.ts</code> thêm một luật miền thuần mới: nếu <code>booking.slot.durationMinutes() &gt; 180</code> (ca thực hành dài quá 3 tiếng), cộng thẳng khoản phụ thu kéo dài ca <code>50.000 VND</code> vào <code>baseTotal</code> trước khi nhân với <code>ratePct</code> (nhờ đó cả <code>LabBookingFactory.createFromCourseTemplate()</code> lẫn <code>LabBooking.applyQuotedRequiredDeposit(quote)</code> đều ghi nhận <code>policyFlatSurcharge</code> và nhân nhất quán hệ số <code>ratePct</code> của cảnh cáo/trợ giảng).</li>
  <li>Viết thêm một ca kiểm thử <code>test(...)</code> trong <code>chay/swarch-7-3-repository-service/04-repository-service-factory.test.ts</code> kiểm chứng ca 2 tiếng (không phụ thu) và ca 4 tiếng (cộng <code>50.000 VND</code> vào <code>baseTotal</code> trước khi nhân <code>ratePct</code>, ví dụ gọi qua <code>LabBookingFactory.createFromCourseTemplate()</code>) chạy thuần bộ nhớ không gọi SQLite.</li>
  <li>Cố tình thêm một dòng giả <code>export interface BadLineRepository &#123;&#125;</code> vào <code>src/domain/booking-repository.ts</code>, chạy <code>node chay/swarch-7-3-repository-service/03-tactical-ddd-fitness-auditor.ts</code> để tận mắt thấy chốt CI báo <code>Verdict: FAIL</code>, sau đó xoá đi và chạy lại để thấy <code>Verdict: PASS</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Lệnh <code>node --test chay/swarch-7-3-repository-service/04-repository-service-factory.test.ts</code> báo <code>pass 9, fail 0</code> (ca test phụ thu ca dài mới của bạn xanh dưới 2 ms) VÀ <code>03-tactical-ddd-fitness-auditor.ts</code> in <code>Verdict: PASS | violations=0</code> cho <code>src</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Repository (Kho lưu trữ miền)</span><span class="v">Cổng ở tầng domain tạo cảm giác như tập hợp trong bộ nhớ dành riêng cho MỘT Aggregate Root (không bao giờ theo từng bảng SQL).</span></div>
  <div class="kv"><span class="k">Domain Service (Dịch vụ miền)</span><span class="v">Đối tượng không trạng thái ở tầng domain chứa luật nghiệp vụ thuần trải rộng nhiều Aggregate/chính sách, không có I/O hay CSDL.</span></div>
  <div class="kv"><span class="k">Application Service (Dịch vụ ứng dụng)</span><span class="v">Bộ điều phối mỏng cho từng use case: kiểm quyền, chuyển DTO→VO, giữ ranh giới giao dịch, gọi Repository/Domain và phát thông báo sau commit — không chứa luật nghiệp vụ.</span></div>
  <div class="kv"><span class="k">Domain Factory (Nhà máy khởi tạo miền)</span><span class="v">Static method hoặc lớp domain đóng gói quy trình lắp ráp Aggregate phức tạp, bảo đảm đối tượng ra khỏi nhà máy luôn thoả mọi bất biến.</span></div>
  <div class="kv"><span class="k">Reconstitution (Tái tạo / nạp lại từ lưu trữ)</span><span class="v">Dựng lại Aggregate Root cũ từ các dòng CSDL qua hàm <code>reconstitute()</code> riêng, chỉ do Repository Adapter gọi.</span></div>
  <div class="kv"><span class="k">Unit of Work (Đơn vị giao dịch)</span><span class="v">Ranh giới giao dịch tường minh (<code>runInTransaction</code> / <code>@Transactional</code>) do Application Service làm chủ để các thao tác ghi của Repository cùng thành công hoặc cùng rollback.</span></div>
  <div class="kv"><span class="k">Read Query Port (Cổng truy vấn đọc DTO)</span><span class="v">Cổng đọc SQL phẳng bỏ qua bước dựng Aggregate để phục vụ màn hình danh sách/báo cáo nhanh gọn mà không làm phình write Repository.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Một Repository cho mỗi Aggregate Root, không theo bảng SQL:</strong> <code>LabBookingRepository</code> lưu nguyên tử cả <code>lab_bookings</code> lẫn <code>lab_booking_lines</code>; thực thể con không bao giờ có Repository hay endpoint vá <code>Partial&lt;T&gt;</code> riêng.</li>
  <li><strong>Tách đường đọc ra khỏi Aggregate ghi:</strong> Màn hình bảng danh sách dùng Read Query SQL phẳng trả DTO (<code>BookingReadQuery</code>) thay vì nạp nguyên Aggregate.</li>
  <li><strong>Phân bổ logic theo cây quyết định 5 bước:</strong> luật một giá trị → Value Object; bất biến một cụm → Aggregate Root; lắp ráp phức tạp → Factory; luật thuần liên Aggregate → Domain Service không trạng thái; điều phối/quyền/giao dịch/gọi Port → Thin Application Service (còn I/O kỹ thuật như SMTP, R2, SDK thanh toán nằm ở Infrastructure Service / Driven Adapter).</li>
  <li><strong>Giữ Application Service mỏng và làm chủ giao dịch:</strong> Không tự commit giao dịch bên trong Repository, và không gửi email/webhook khi giao dịch CSDL đang mở.</li>
  <li><strong>Chốt ranh giới bằng CI và tránh giáo điều:</strong> Dùng fitness function (hoặc ArchUnit) canh giữ ranh giới ở Miền cốt lõi, còn bảng danh mục CRUD đơn giản cứ làm gọn gàng.</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Trang chính thức về mẫu và vòng đời ADR — cơ sở viết ADR-0044 cho LabFlow AI.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (node:sqlite &amp; node:test)</span><span class="lc-sub">Tra cứu <code>DatabaseSync</code> tích hợp sẵn, chạy trực tiếp TypeScript và bộ chạy kiểm thử <code>node:test</code> dùng trong 4 demo bài này.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Kiểm thử kiến trúc tự động cho Java</span><span class="lc-sub">Tự động chặn <code>domain</code> import Spring Data JPA và cấm tạo Repository cho thực thể con trong dự án Spring Boot.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Spring Modulith</span><span class="lc-sub">Kiểm tra ranh giới module và cơ chế phát sự kiện quanh tầng Application Service trong Spring Boot.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Cloud Design &amp; Architecture Patterns</span><span class="lc-sub">Tham khảo thực chiến về tách đường đọc/ghi CQRS, giao dịch bù trừ và thiết kế ranh giới dịch vụ sạch.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — Domain events inside a bounded context|||7.4 — Domain event bên trong một bounded context",
      slug: "swarch-7-4-domain-event",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế Domain Event bất biến đặt tên ở thì quá khứ, mẫu gom trong Aggregate rồi phát sau khi lưu (BEFORE_COMMIT vs AFTER_COMMIT), bẫy @TransactionalEventListener và REQUIRES_NEW trong Spring Boot, chạy thật trên TypeScript/Node.js, node:sqlite và OpenJDK 21 kèm ADR-0045 cho LabFlow AI.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · Tactical Domain-Driven Design</span>
<h2>Domain events inside a bounded context: past-tense facts, post-commit dispatch, and transactional listeners</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2</a> you locked down Vernon’s rule — <em>one transaction modifies one Aggregate</em> — and in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">Lesson 7.3</a> you kept your Application Service thin. Now comes the glue that makes those small Aggregates collaborate without turning <code>ConfirmLabBookingUseCase</code> into a 500-line spiderweb of seven injected services: <strong>Domain Events</strong>. When <code>LabBooking.confirm()</code> succeeds, how do the audit log, the outbox table, the separate <code>EquipmentStock</code> Aggregate, and the student’s QR email all react cleanly — <em>without</em> ever sending a ghost email when the database rolls back? This lesson builds the complete pattern from first principles: past-tense immutable event modeling, the Aggregate <code>pullDomainEvents()</code> pattern, <code>BEFORE_COMMIT</code> vs. <code>AFTER_COMMIT</code> dispatch, Spring Boot’s <code>ApplicationEvent</code> &amp; <code>@TransactionalEventListener</code> (including its notorious <code>REQUIRES_NEW</code> trap), runnable TypeScript/Node.js + <code>node:sqlite</code> + OpenJDK 21 demos, and <strong>ADR-0045</strong> for LabFlow AI.</p>

<div class="callout ok"><p>↪ <strong>Already covered on this platform</strong> (quick recap — this lesson does NOT re-teach basic event emitter syntax or Spring annotation setup):</p>
<ul>
  <li><a href="/courses/nodejs/learn?lessonSlug=nodejs-3-4-eventemitter">Node.js · Lesson 3.4 — EventEmitter</a> and <a href="/courses/nestjs/learn?lessonSlug=nst-9-3-events">NestJS · Lesson 9.3 — Events with @nestjs/event-emitter</a>: covered in-process event registration and module decoupling mechanics in Node.js/NestJS.</li>
  <li><a href="/courses/spring-boot/learn?lessonSlug=sb-14-3-application-event">Spring Boot · Lesson 14.3 — Application Events and @TransactionalEventListener</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Lesson 3.5 — Proxy and AOP</a>: covered Spring’s <code>ApplicationEventPublisher</code>, listener annotations, and how Spring transaction proxies intercept calls.</li>
</ul>
<p>This lesson goes deeper into <strong>tactical DDD architecture</strong>: how to name and design immutable past-tense Domain Events inside a Bounded Context, why Aggregates <em>record</em> events instead of emitting them eagerly, how to choose strictly between <code>BEFORE_COMMIT</code> and <code>AFTER_COMMIT</code> (and why <code>AFTER_COMMIT</code> alone still loses events on crash before you graduate to Transactional Outbox in Chapter 9), why internal Domain Events MUST NOT be broadcast raw to other Bounded Contexts, and how to enforce every rule automatically in CI.</p></div>

<h3>1. What is a Domain Event? Immutable past-tense facts inside a Bounded Context</h3>
<p>A <strong>Domain Event</strong> is a record of something meaningful that <em>already happened</em> in the business domain that domain experts care about (described by Martin Fowler in 2005, formally added by Eric Evans after his 2003 book in <em>Domain-Driven Design Reference</em>, 2015, and taught in depth in Vaughn Vernon’s <em>Implementing Domain-Driven Design</em>, 2013 — and the exact orange sticky notes you placed on the board during EventStorming in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Lesson 6.5</a>). Notice the sharp difference between a <strong>Command</strong> and a <strong>Domain Event</strong>:</p>

<p><strong>Everyday analogy — A lab request form vs. a notarized red-stamped certificate at FPTU’s Academic Office:</strong> A <strong>Command</strong> (<code>ConfirmLabBooking</code>) is a paper request form you hand to the clerk: <em>"Please confirm my lab booking."</em> The clerk can <strong>reject</strong> it if your deposit is short or the room is under maintenance. A <strong>Domain Event</strong> (<code>LabBookingConfirmed</code>) is the official stamped certificate entered into the registry: <em>"Booking BKG-20261216-0001 was confirmed at 09:15:00 UTC."</em> You can reject a request; you <strong>cannot reject or edit history</strong>. If a student later cancels, you never erase <code>LabBookingConfirmed</code> — you append a brand-new historical fact, <code>LabBookingCancelled</code>.</p>

<p><strong>Rule 1 — Always name Domain Events in past tense using Ubiquitous Language (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lesson 6.1</a>):</strong> If an event name starts with an imperative verb (<code>Send…</code>, <code>Update…</code>, <code>Reserve…</code>) or describes a generic database column mutation (<code>BookingRowUpdated</code>), it is NOT a Domain Event — it is either a disguised command or a CRUD leak.</p>

<table>
  <thead>
    <tr>
      <th>Poor name (Anti-pattern)</th>
      <th>Why it hurts architecture</th>
      <th>Clean DDD Domain Event (Past tense)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>ConfirmLabBooking</code> / <code>ReserveEquipment</code></td>
      <td>Imperative tense — looks like a <strong>Command</strong> ordering a listener what to do, coupling producer to consumer’s action.</td>
      <td><code>LabBookingConfirmed</code> / <code>EquipmentReservedForBooking</code></td>
    </tr>
    <tr>
      <td><code>SendBookingQrEmailEvent</code></td>
      <td>Leaks a technical side effect (SMTP/email) straight into the domain model! What if tomorrow Slack or Push Notifications also subscribe?</td>
      <td><code>LabBookingConfirmed</code> (the domain states <em>what happened</em>; email, audit, and stock independently decide how to react)</td>
    </tr>
    <tr>
      <td><code>BookingUpdated</code> / <code>StatusChanged</code></td>
      <td>Vague CRUD noise — listeners cannot tell whether the booking was confirmed, cancelled by the student, or expired unpaid without inspecting diffs.</td>
      <td><code>LabBookingConfirmed</code>, <code>LabBookingCancelled</code>, <code>LabBookingExpiredUnpaid</code></td>
    </tr>
  </tbody>
</table>

<p><strong>Rule 2 — Anatomy of a rock-solid Domain Event payload:</strong> Every Domain Event inside LabFlow AI is an <strong>immutable</strong>, deeply frozen snapshot carrying two groups of fields:</p>
<ul>
  <li><strong>Standard metadata envelope:</strong> <code>eventId</code> (unique ID — essential for consumer idempotency!), <code>eventName</code> (past-tense literal), <code>aggregateId</code> (e.g. <code>BKG-20261216-0001</code>), <code>aggregateVersion</code> (lets consumers detect stale/out-of-order events), <code>occurredAt</code> (UTC ISO string from an injected <code>Clock</code> — never hidden <code>Date.now()</code> so tests stay deterministic), <code>correlationId</code> (links every event in one original HTTP request), and <code>causationId</code> (points to the exact command or parent <code>eventId</code> that caused this event).</li>
  <li><strong>Slim business-fact payload:</strong> Plain primitives or immutable Value-Object snapshots (<code>studentId</code>, <code>roomCode</code>, <code>paidDepositMinor</code>, frozen <code>items[]</code>). <strong>NEVER pass a live mutable <code>LabBooking</code> Aggregate instance</strong> inside an event — if a listener calls a method on that live object later, it mutates uncommitted state outside any transaction!</li>
</ul>

<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-7-4-domain-event/src/domain/domain-event.ts</span>
<span class="tok-keyword">export interface</span> DomainEventBase {
  <span class="tok-keyword">readonly</span> eventId: string;
  <span class="tok-keyword">readonly</span> eventName: string;
  <span class="tok-keyword">readonly</span> aggregateId: string;
  <span class="tok-keyword">readonly</span> aggregateVersion: number;
  <span class="tok-keyword">readonly</span> occurredAt: string;
  <span class="tok-keyword">readonly</span> correlationId: string;
  <span class="tok-keyword">readonly</span> causationId: string;
}

<span class="tok-keyword">export interface</span> LabBookingConfirmed <span class="tok-keyword">extends</span> DomainEventBase {
  <span class="tok-keyword">readonly</span> eventName: <span class="tok-string">'LabBookingConfirmed'</span>;
  <span class="tok-keyword">readonly</span> studentId: string;
  <span class="tok-keyword">readonly</span> roomCode: string;
  <span class="tok-keyword">readonly</span> slotStartIso: string;
  <span class="tok-keyword">readonly</span> slotEndIso: string;
  <span class="tok-keyword">readonly</span> paidDepositMinor: number;
  <span class="tok-keyword">readonly</span> items: ReadonlyArray&lt;{ <span class="tok-keyword">readonly</span> assetId: string; <span class="tok-keyword">readonly</span> quantity: number }&gt;;
}</code></pre>

<p><strong>Rule 3 — Why this lesson says <em>"inside a Bounded Context"</em> (Internal Domain Event vs. External Integration Event):</strong> One of the costliest mistakes in DDD systems is confusing events meant for <em>your own Bounded Context</em> with public contracts meant for <em>other teams / services</em> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4</a>):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Internal Domain Event (Inside the <code>LabBooking</code> Bounded Context)</div><div class="lz-nsub">Stays strictly inside one module / Bounded Context (e.g. <code>LabBookingConfirmed</code> triggering same-context <code>domain_audit_log</code>, <code>EquipmentStock</code> reservation, or QR email). Uses rich internal Ubiquitous Language and can be refactored freely by the single owning team.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Translation Boundary (Outbox / Published Language Mapper)</div><div class="lz-nsub">A dedicated listener inside <code>LabBooking</code> subscribes to internal <code>LabBookingConfirmed</code>, strips private internal details, maps it into a slim, versioned public contract (e.g. <code>booking.confirmed.v1</code>), and writes it to <code>outbox_events</code> in <code>BEFORE_COMMIT</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">External Integration Event (Across Bounded Contexts — Chapters 8 &amp; 9)</div><div class="lz-nsub">Crosses network/team boundaries via Kafka or RabbitMQ to <code>BillingContext</code> or <code>IoTGatewayContext</code>. It is a <strong>public API</strong> that must obey backward-compatibility and AsyncAPI schema versioning (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-3-hop-dong-su-kien">Lesson 8.3</a>).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Broadcasting raw internal Domain Events directly onto Kafka or stuffing live Entities / PII into payloads.</strong> If you publish your internal <code>LabBookingConfirmed</code> object straight to a shared broker, renaming one internal field like <code>roomBaseDepositMinor</code> silently breaks the Billing team’s consumer in production! Even inside a single monolith, stuffing live Aggregate references or sensitive PII (student national ID, phone number, JWT) into an event leaks secrets into every audit log and analytics sink that subscribes to <code>*</code>. <strong>How to avoid:</strong> Keep internal Domain Events slim, frozen, and private to their Bounded Context; translate explicitly to versioned Published Language Integration Events at the boundary.</p></div>

<h3>2. Record inside the Aggregate, publish AFTER saving: the 6-step lifecycle &amp; 3 dispatch timings</h3>
<p>Beginners who adopt Domain Events almost always ask: <em>"Where do I call <code>eventBus.emit()</code>?"</em> If you inject Node’s <code>EventEmitter</code> or Spring’s <code>ApplicationEventPublisher</code> directly into <code>LabBooking</code> and emit inside <code>booking.confirm()</code>, two disasters happen immediately:</p>
<ol>
  <li><strong>Ghost events on rollback:</strong> <code>booking.confirm()</code> emits <code>LabBookingConfirmed</code>, the Email listener fires a QR code to the student’s inbox, and 5 milliseconds later PostgreSQL rejects the <code>COMMIT</code> because of an optimistic lock conflict or unique constraint. The booking is still <code>DRAFT</code> in the database, yet the student already holds a confirmation QR email!</li>
  <li><strong>External outage rolls back valid business state:</strong> If the synchronous email listener throws <code>SMTP_TIMEOUT_504</code> while the database transaction is still open, the exception unwinds the transaction and rolls back a completely valid booking (you will watch both bugs happen live in Demo 1!).</li>
</ol>

<p>The clean tactical DDD solution is the <strong>Collect-then-Dispatch pattern</strong>: the Aggregate Root keeps a private <code>pendingEvents[]</code> array and <strong>only records</strong> events during state changes (zero I/O, zero EventEmitter imports!). After the Application Service calls <code>bookingRepo.save(booking)</code>, it drains the buffer once via <code>booking.pullDomainEvents()</code> and hands the events to the transactional <code>UnitOfWork</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Open TX</span><span class="lz-t">Application Service begins transaction</span><span class="lz-d"><code>ConfirmLabBookingUseCase</code> verifies actor ownership, opens <code>BEGIN IMMEDIATE</code> (or Spring <code>@Transactional</code>), and loads <code>LabBooking</code> via Repository.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Record</span><span class="lz-t">Aggregate mutates &amp; buffers frozen event</span><span class="lz-d"><code>booking.confirm(clock, ids, trace)</code> enforces deposit/status invariants, flips status to <code>CONFIRMED</code>, and pushes frozen <code>LabBookingConfirmed</code> into private <code>pendingEvents</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Save</span><span class="lz-t">Repository persists Aggregate first</span><span class="lz-d"><code>bookingRepo.save(booking)</code> runs SQL <code>UPDATE ... WHERE id=? AND version=?</code>. Still uncommitted — if optimistic lock fails here, zero events ever leave memory!</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Pull</span><span class="lz-t">Drain-once via <code>pullDomainEvents()</code></span><span class="lz-d">Application Service calls <code>booking.pullDomainEvents()</code> (draining the array so a retry can never double-emit) and calls <code>tx.stageEvents(events)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · BEFORE_COMMIT</span><span class="lz-t">Same-DB atomic listeners run inside TX</span><span class="lz-d">Fast local-DB listeners (<code>domain_audit_log</code>, <code>outbox_events</code>) write inside the <strong>same open SQL transaction</strong>. If any throws here, SQL <code>ROLLBACK</code> undoes Aggregate + Audit + Outbox together and skips Step 6!</span></div>
  <div class="lz-step"><span class="lz-k">Step 6 · AFTER_COMMIT</span><span class="lz-t">Post-commit reactions run after SQL COMMIT</span><span class="lz-d">Strictly <em>after</em> SQL <code>COMMIT</code> succeeds and DB locks release, <code>AFTER_COMMIT</code> listeners run with fault isolation: <code>EquipmentStock</code> reserves in its own new TX, QR email sends, metrics increment.</span></div>
</div>

<p><strong>Watch the consistency cost at Step 6:</strong> Updating a separate Aggregate (<code>EquipmentStock</code>) in <code>AFTER_COMMIT</code> gives you <strong>eventual consistency</strong> between <code>LabBooking</code> and <code>EquipmentStock</code>, not single-transaction atomicity. If that listener fails, merely logging and isolating the error leaves the booking <code>CONFIRMED</code> while zero equipment is reserved — a half-consistent state that is acceptable for best-effort metrics, but NOT for mandatory inventory. Whenever stock reservation is mandatory, persist the event to <code>outbox_events</code> in <code>BEFORE_COMMIT</code> and retry via an idempotent consumer (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a>); if reservation still cannot succeed (e.g., stock ran out), trigger a <strong>compensating action</strong> to cancel the booking and refund the deposit (Saga pattern, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Lesson 9.2</a>) instead of isolating and ignoring the failure.</p>

<p>Look how clean <code>LabBooking.confirm()</code> and <code>pullDomainEvents()</code> stay inside <code>src/domain/lab-booking-aggregate.ts</code> — zero database imports, zero <code>node:events</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-7-4-domain-event/src/domain/lab-booking-aggregate.ts (excerpt)</span>
confirm(clock: Clock, ids: IdGenerator, trace: EventTraceContext): void {
  <span class="tok-keyword">if</span> (<span class="tok-keyword">this</span>.status !== <span class="tok-string">'DRAFT'</span>) {
    <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'INVALID_TRANSITION'</span>, <span class="tok-string">&#96;Only DRAFT bookings can be confirmed, got &#36;{this.status}&#96;</span>);
  }
  <span class="tok-keyword">if</span> (<span class="tok-keyword">this</span>.paidDeposit.isLessThan(<span class="tok-keyword">this</span>.requiredDeposit)) {
    <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'INSUFFICIENT_DEPOSIT'</span>, <span class="tok-string">'Deposit shortfall'</span>);
  }

  <span class="tok-keyword">this</span>.status = <span class="tok-string">'CONFIRMED'</span>;
  <span class="tok-keyword">const</span> nextVersion = <span class="tok-keyword">this</span>.version + 1;

  <span class="tok-comment">// Record only — NEVER emit I/O inside an Aggregate Root!</span>
  <span class="tok-keyword">this</span>.pendingEvents.push(
    createLabBookingConfirmed({
      eventId: ids.nextEventId(),
      aggregateId: <span class="tok-keyword">this</span>.id.value,
      aggregateVersion: nextVersion,
      occurredAt: clock.nowIso(),
      trace,
      studentId: <span class="tok-keyword">this</span>.studentId.value,
      roomCode: <span class="tok-keyword">this</span>.roomCode.value,
      slotStartIso: <span class="tok-keyword">new</span> Date(<span class="tok-keyword">this</span>.slot.startMs).toISOString(),
      slotEndIso: <span class="tok-keyword">new</span> Date(<span class="tok-keyword">this</span>.slot.endMs).toISOString(),
      paidDepositMinor: <span class="tok-keyword">this</span>.paidDeposit.amountMinor,
      items: <span class="tok-keyword">this</span>.lines.map((l) =&gt; ({ assetId: l.assetId.value, quantity: l.getQuantity() })),
    })
  );
}

pullDomainEvents(): ReadonlyArray&lt;LabDomainEvent&gt; {
  <span class="tok-keyword">const</span> drained = Object.freeze([...<span class="tok-keyword">this</span>.pendingEvents]);
  <span class="tok-keyword">this</span>.pendingEvents.length = 0; <span class="tok-comment">// drain-once prevents duplicate publishing</span>
  <span class="tok-keyword">return</span> drained;
}</code></pre>

<p><strong>Choosing between the 3 publishing timings — every option has an exact architectural boundary:</strong></p>

<p><em>Clarification for Node.js developers:</em> Node.js itself has <strong>no built-in <code>TransactionPhase</code> API</strong>. The <code>BEFORE_COMMIT</code> / <code>AFTER_COMMIT</code> / <code>AFTER_ROLLBACK</code> phases in this lesson’s <code>InProcessTransactionalEventBus</code> recreate Spring’s concept manually for teaching — in real Node.js apps you wire the same lifecycle inside your <code>UnitOfWork</code> or ORM transaction wrapper.</p>

<table>
  <thead>
    <tr>
      <th>Dispatch timing</th>
      <th>Runs in same DB TX?</th>
      <th>Ghost event on rollback?</th>
      <th>Survives process crash right after COMMIT?</th>
      <th>Exact legitimate use cases in LabFlow AI</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Eager emit before save/commit</strong></td>
      <td>Yes (uncommitted)</td>
      <td><strong>YES (Fatal bug!)</strong></td>
      <td>No</td>
      <td><strong>NEVER use</strong> for side effects or cross-aggregate reactions.</td>
    </tr>
    <tr>
      <td><strong><code>BEFORE_COMMIT</code> (Same TX)</strong></td>
      <td><strong>Yes (Atomic)</strong></td>
      <td><strong>No</strong> (rolls back together)</td>
      <td><strong>Yes</strong> (committed on disk in same TX!)</td>
      <td>Writing <code>domain_audit_log</code>, writing <code>outbox_events</code> (bridge to <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a>), or updating a tiny same-DB synchronous projection. <strong>FORBIDDEN</strong> for SMTP/HTTP/Redis!</td>
    </tr>
    <tr>
      <td><strong><code>AFTER_COMMIT</code> (In-process)</strong></td>
      <td>No (locks released)</td>
      <td><strong>No</strong> (never fires on rollback)</td>
      <td><strong>NO!</strong> (Lost if Node/JVM gets <code>SIGKILL</code> in the 1–5 ms post-commit window)</td>
      <td>Best-effort cache invalidation, metrics, non-critical UI notifications, or dev/MVP in-context listeners where occasional loss is acceptable — or paired with <code>BEFORE_COMMIT</code> Outbox when zero loss is required!</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>The honest cliff of in-process <code>AFTER_COMMIT</code>:</strong> Notice row 3 of that table! Publishing <em>after</em> commit solves ghost emails on rollback and keeps SMTP outages from aborting bookings — <strong>but it does NOT solve a process crash (<code>Exit 137</code> / OOM kill / sudden VPS reboot) happening 2 milliseconds after SQL <code>COMMIT</code> and before the <code>AFTER_COMMIT</code> listener finishes</strong>. If losing an event is merely annoying (a dashboard counter lags until next refresh), in-process <code>AFTER_COMMIT</code> is simple and ideal. If losing an event corrupts equipment stock, loses a payment receipt, or fails to notify another Bounded Context, you MUST write the event to an <strong>Outbox table in <code>BEFORE_COMMIT</code></strong> so a background relay recovers it after restart (<a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Infinite Event Loops (<code>A → B → A</code>) and hidden ripple chains.</strong> Suppose Listener 1 reacts to <code>LabBookingConfirmed</code> by updating <code>EquipmentStock</code>, which emits <code>EquipmentReservedForBooking</code>. Six months later, another developer adds Listener 2 on <code>EquipmentReservedForBooking</code> that reloads <code>LabBooking</code> and triggers a re-confirmation event — instantly crashing the Node process with <code>Maximum call stack size exceeded</code>! <strong>How to avoid:</strong> Always propagate <code>correlationId</code> and <code>causationId</code>, enforce a hard <code>MAX_DISPATCH_DEPTH</code> guard on your in-process bus (proven in Demo 2 Step 4), and draw the policy chain on an EventStorming board before wiring listeners.</p></div>

<h3>3. On the Spring Boot &amp; Java 21 side: <code>ApplicationEvent</code>, <code>@TransactionalEventListener</code>, and the <code>REQUIRES_NEW</code> trap</h3>
<p>In Java 21 and Spring Boot, the exact same tactical DDD architecture maps cleanly onto Spring’s built-in event infrastructure — <em>without</em> polluting your pure Hexagonal domain layer (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-3-spring-hexagonal">Lesson 5.3</a>):</p>
<ul>
  <li><strong>No need to extend <code>ApplicationEvent</code>:</strong> Since Spring Framework 4.2, <code>ApplicationEventPublisher.publishEvent(Object)</code> accepts any plain Java object. Define your Domain Events in <code>domain/</code> as a <strong>Java 21 <code>sealed interface</code> + immutable <code>record</code></strong> — zero Spring imports!</li>
  <li><strong><code>pullDomainEvents()</code> vs. Spring Data’s <code>AbstractAggregateRoot</code>:</strong> Spring Data JPA ships <code>AbstractAggregateRoot&lt;T&gt;</code> (<code>registerEvent()</code> + <code>@DomainEvents</code> + <code>@AfterDomainEventPublication</code>), which automatically publishes registered events when <code>jpaRepository.save(entity)</code> runs. That is convenient in simple JPA-coupled CRUD services, <em>but</em> extending <code>AbstractAggregateRoot</code> couples your domain class to <code>org.springframework.data.domain</code>. In Hexagonal LabFlow (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">ADR-0044</a>), our pure <code>LabBooking</code> uses <code>pullDomainEvents()</code>, and the Application Service (or Repository Adapter) passes each event to a domain-neutral <code>DomainEventPublisher</code> port backed by Spring’s <code>ApplicationEventPublisher</code>.</li>
  <li><strong>Default behavior of <code>publishEvent()</code> and plain <code>@EventListener</code>:</strong> By default, Spring dispatches events <strong>synchronously on the exact same thread and inside the caller’s active transaction</strong>. If a plain <code>@EventListener</code> throws an unhandled exception, the error bubbles straight back to the caller and rolls back the entire outer transaction — which is why you need <code>@TransactionalEventListener</code> to wait until <code>AFTER_COMMIT</code>, and <code>@Async</code> when you want slow side effects (such as SMTP) off the HTTP thread.</li>
  <li><strong>The four phases of <code>@TransactionalEventListener</code>:</strong> Spring’s <code>TransactionPhase</code> enum gives you exact control over transaction synchronization:</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">BEFORE_COMMIT</span><span class="lz-v">Runs <strong>inside</strong> the active transaction just before SQL <code>COMMIT</code>. Best for writing <code>domain_audit_log</code> or <code>outbox_events</code> atomically. Any runtime exception rolls back the entire transaction.</span></div>
  <div class="lz-layer"><span class="lz-k">AFTER_COMMIT (default)</span><span class="lz-v">Runs <strong>only after</strong> SQL <code>COMMIT</code> succeeds. Zero ghost events on rollback. <strong>CRITICAL:</strong> the original transaction is ALREADY committed — any DB write here requires <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code>!</span></div>
  <div class="lz-layer"><span class="lz-k">AFTER_ROLLBACK</span><span class="lz-v">Runs <strong>only if</strong> the transaction rolled back. Ideal for failure telemetry, alerting, or cleaning up temporary staging files.</span></div>
  <div class="lz-layer"><span class="lz-k">AFTER_COMPLETION</span><span class="lz-v">Runs after either commit OR rollback (like a <code>finally</code> block). Rarely used for business logic; mostly for resource cleanup.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Writing to the database inside <code>@TransactionalEventListener(phase = AFTER_COMMIT)</code> without <code>REQUIRES_NEW</code> (silent write loss vs. Spring 6.1+ startup error)!</strong> When <code>AFTER_COMMIT</code> fires, the outer transaction has <em>already committed</em>, yet its transaction synchronization context is still bound to the current thread. <strong>Before Spring Framework 6.1 (Spring Boot &lt; 3.2)</strong> with plain <code>@Transactional</code> (default <code>Propagation.REQUIRED</code>), <strong>or on any Spring version when the listener has no <code>@Transactional</code> annotation and calls <code>repository.save()</code></strong> (because Spring Data JPA’s <code>save()</code> uses default <code>REQUIRED</code>), the write joins the already-committed transaction context and is <strong>silently dropped without throwing an exception</strong>. <strong>From Spring Framework 6.1 (Spring Boot 3.2+) onward</strong>, combining <code>@TransactionalEventListener(AFTER_COMMIT)</code> with <code>@Transactional</code> whose propagation is NOT <code>REQUIRES_NEW</code> or <code>NOT_SUPPORTED</code> is rejected immediately at startup as a configuration error (no longer silent — though calling <code>repository.save()</code> from a non-<code>@Transactional</code> listener still silently drops writes!). <strong>How to avoid:</strong> Always pair DB-writing <code>AFTER_COMMIT</code> listeners with <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> (or run on a fresh thread via <code>@Async</code> + <code>@Transactional</code>, or use <strong>Spring Modulith’s <code>@ApplicationModuleListener</code></strong>, which combines <code>@Async</code> + <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> + <code>@TransactionalEventListener</code> and pairs with Spring Modulith’s persistent Event Publication Registry). Also remember: if no active transaction exists when <code>publishEvent()</code> is called, <code>@TransactionalEventListener</code> silently skips execution unless <code>fallbackExecution = true</code>!</p></div>

<p>Below is the idiomatic Spring Boot wiring for LabFlow AI (<em>illustrative code — not executed in this sandbox because Maven/Spring Boot is not installed here; Demo 5 below runs a standalone pure-Java simulation on OpenJDK 21 without Spring Framework to model <code>BEFORE_COMMIT</code>, <code>AFTER_COMMIT + REQUIRES_NEW</code> vs. the pre-6.1 / unannotated <code>repository.save()</code> dropped-write behavior, and <code>AFTER_ROLLBACK</code>, alongside real <code>node:sqlite</code> transactions in Demo 2</em>):</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot wiring (requires Spring Framework + Spring Data JPA — NOT run in sandbox)</span>
<span class="tok-comment">// 1. Pure domain/ event record: ZERO Spring imports!</span>
<span class="tok-keyword">public sealed interface</span> LabDomainEvent <span class="tok-keyword">permits</span> LabBookingConfirmed, LabBookingCancelled {}

<span class="tok-keyword">public record</span> LabBookingConfirmed(
    String eventId, String bookingId, String studentId, String roomCode,
    <span class="tok-keyword">long</span> paidDepositMinor, Instant occurredAt, String correlationId, String causationId
) <span class="tok-keyword">implements</span> LabDomainEvent {}

<span class="tok-comment">// 2. Application Service: save Aggregate first, then pull &amp; publish via ApplicationEventPublisher</span>
@Service
<span class="tok-keyword">public class</span> ConfirmLabBookingUseCase {
    <span class="tok-keyword">private final</span> LabBookingRepository bookingRepo;
    <span class="tok-keyword">private final</span> ApplicationEventPublisher publisher;
    <span class="tok-keyword">private final</span> IdGenerator idGenerator;

    @Transactional
    <span class="tok-keyword">public void</span> execute(BookingId id, StudentId actor, Clock clock, EventTraceContext trace) {
        LabBooking booking = bookingRepo.findById(id).orElseThrow();
        booking.confirm(clock, idGenerator, trace);
        bookingRepo.save(booking);
        booking.pullDomainEvents().forEach(publisher::publishEvent); <span class="tok-comment">// staged for TX phases</span>
    }
}

<span class="tok-comment">// 3. Listeners with explicit TransactionPhase &amp; REQUIRES_NEW</span>
@Component
<span class="tok-keyword">public class</span> BookingConfirmedListeners {
    <span class="tok-comment">// Atomic with LabBooking TX: writes outbox/audit BEFORE SQL COMMIT</span>
    @TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT)
    <span class="tok-keyword">public void</span> writeOutboxAndAudit(LabBookingConfirmed event) {
        outboxRepo.enqueue(event);
    }

    <span class="tok-comment">// MUST use REQUIRES_NEW so EquipmentStock writes commit in a FRESH transaction!</span>
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    <span class="tok-keyword">public void</span> reserveEquipmentStock(LabBookingConfirmed event) {
        <span class="tok-keyword">if</span> (!processedEvents.tryMark(event.eventId(), <span class="tok-string">"equipment-stock-reserver"</span>)) <span class="tok-keyword">return</span>;
        stockService.reserveFor(event);
    }

    <span class="tok-comment">// Runs only after commit; @Async keeps slow SMTP off the HTTP thread</span>
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    <span class="tok-keyword">public void</span> sendQrEmail(LabBookingConfirmed event) {
        emailPort.sendBookingConfirmedQr(event);
    }
}</code></pre>

<h3>4. "What if…?" and the attacker’s view: ghost emails, crash windows, replay attacks, and PII leaks</h3>
<p>Before running the real code, stress-test your design against real production failures and hostile inputs:</p>

<div class="note-ct"><p><strong>Real incidents from <code>cuongthai.com</code> that connect directly to Domain Events:</strong></p>
<ul>
  <li><strong>10/10/2026 (un-sandboxed side effects in dev/test):</strong> Running automated dev/test flows against real R2 and SMTP credentials polluted the production R2 bucket with 98 test files and fired real automated report emails to fake addresses, triggering dozens of bounces. The fix was an automatic storage + email sandbox outside production. Notice how Domain Events make that clean: in <code>NODE_ENV !== 'production'</code>, your composition root simply wires <code>SandboxEmailListener</code> instead of <code>SmtpEmailListener</code> while keeping the entire domain flow untouched!</li>
  <li><strong>Cloudflare ~100–125s request cutoff (HTTP 524):</strong> On <code>cuongthai.com</code>, Cloudflare drops any HTTP request running past ~100–125 seconds. If you attach a slow synchronous <code>AFTER_COMMIT</code> listener (e.g. generating a PDF lab safety report or calling an LLM summary) directly to the HTTP request thread, the student sees HTTP 524 even though the booking committed! Keep synchronous in-process listeners fast (milliseconds); push slow work to an async worker queue via Outbox.</li>
</ul></div>

<p><strong>Five "What if…?" scenarios every backend developer must answer cleanly:</strong></p>
<ol>
  <li><strong>What if SQL <code>COMMIT</code> fails after <code>booking.confirm()</code>?</strong> Because events are buffered inside <code>LabBooking</code> and dispatched in <code>AFTER_COMMIT</code>, zero post-commit listeners run. <code>BEFORE_COMMIT</code> writes (Audit + Outbox) roll back with SQLite/PostgreSQL, and <code>AFTER_ROLLBACK</code> increments rollback metrics.</li>
  <li><strong>What if an <code>AFTER_COMMIT</code> email listener throws an exception (SMTP down)?</strong> Never let one post-commit listener’s exception escape and crash sibling listeners or return HTTP 500 for a booking that is already <code>CONFIRMED</code> in the database! Wrap each listener invocation in isolated <code>try/catch</code> + structured error logging (proven in Demo 1 Case B2 &amp; Demo 4 Test 5).</li>
  <li><strong>What if the <code>AFTER_COMMIT</code> listener updating <code>EquipmentStock</code> fails?</strong> Catching and isolating the error stops a crash, <em>but</em> leaves the booking <code>CONFIRMED</code> with no equipment reserved — a half-consistent state caused by <strong>eventual consistency</strong> across two separate Aggregates. Never simply log and ignore when stock reservation is mandatory: route the event through the <code>BEFORE_COMMIT</code> Outbox table so an idempotent consumer retries automatically (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a>), and if stock is genuinely unavailable, trigger a <strong>compensating action</strong> to cancel the booking and refund the deposit (Saga pattern, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Lesson 9.2</a>).</li>
  <li><strong>What if the process is killed (<code>SIGKILL</code> / <code>Exit 137</code>) 2 ms after <code>COMMIT</code>?</strong> Any purely in-memory <code>AFTER_COMMIT</code> listener is lost forever. That is why LabFlow’s <code>BEFORE_COMMIT</code> listener also persists critical events into <code>outbox_events</code> — ready for the relay in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a>.</li>
  <li><strong>What if Listener A mutates the event object before Listener B reads it?</strong> Deep-freezing events with <code>Object.freeze</code> (or Java <code>record</code> + <code>List.copyOf</code>) guarantees any attempted mutation throws <code>TypeError</code> / <code>UnsupportedOperationException</code> immediately.</li>
</ol>

<p><strong>The attacker’s view — Event Replay, PII Leakage, and Spoofed Event Injection:</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Attack 1 · Replay</span><span class="lz-t">Duplicate delivery drains lab stock</span><span class="lz-d">An attacker (or flaky retry / compromised internal queue) replays the same <code>LabBookingConfirmed</code> event (2 oscilloscopes) 5 times. Without idempotency, <code>EquipmentStock</code> keeps reserving duplicate units for that single booking, rapidly hitting and breaching the 5-unit lab cap — a Denial-of-Service that locks out other FPTU students! <strong>Defense:</strong> Unique <code>PRIMARY KEY (event_id, consumer_name)</code> in <code>processed_events</code> checked inside the consumer’s transaction (Demo 2 Step 3).</span></div>
  <div class="lz-step"><span class="lz-k">Attack 2 · PII Leak</span><span class="lz-t">Secrets dumped into centralized logs</span><span class="lz-d">A careless dev copies the full <code>User</code> object (phone, national ID, hashed password, auth token) into a Domain Event. The wildcard <code>*</code> Audit listener serializes it as JSON into Elasticsearch/log files readable by support staff. <strong>Defense:</strong> Slim, least-privilege event contracts carrying IDs and domain facts only — never credentials or unnecessary PII.</span></div>
  <div class="lz-step"><span class="lz-k">Attack 3 · Spoofing</span><span class="lz-t">Client forges internal Domain Events</span><span class="lz-d">A generic webhook or internal debug endpoint accepts raw JSON <code>{"eventName":"LabBookingConfirmed"}</code> from outside and pushes it onto the in-process bus, bypassing deposit validation. <strong>Defense:</strong> Domain Events are ONLY constructed by Aggregate Roots inside <code>domain/</code>; external HTTP/webhook inputs always enter as validated <strong>Commands</strong> through an Application Service.</span></div>
</div>

<h3>5. Step-by-step hands-on in TypeScript/Node.js, <code>node:sqlite</code>, and OpenJDK 21 (real runnable code)</h3>
<p>Every snippet below lives in <code>chay/swarch-7-4-domain-event/</code> and runs directly with zero <code>npm install</code>. All outputs below were captured live on the authoring machine (<strong>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</strong> — timings on your machine will differ). Note for Node 22 LTS users: Node runs <code>.ts</code> files directly by default from Node 22.18 / 23.6 (older Node 22.x needs <code>node --experimental-strip-types …</code>); built-in <code>node:sqlite</code> requires no flag from Node 22.13 / 23.4.</p>

<p><strong>Look at the LabFlow AI event topology inside our <code>LabBooking</code> Bounded Context:</strong></p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>src/domain/</code> (Pure Core — 0 infra imports)</div><div class="lz-nsub"><code>LabBooking</code> &amp; <code>EquipmentStock</code> record frozen past-tense events (<code>LabBookingConfirmed</code>, <code>LabBookingCancelled</code>, <code>EquipmentReservedForBooking</code>) and expose drain-once <code>pullDomainEvents()</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>src/application/</code> (Thin Use Case + Transactional Bus)</div><div class="lz-nsub"><code>ConfirmLabBookingUseCase</code> persists <code>LabBooking</code> and stages pulled events on <code>UnitOfWork</code>. <code>InProcessTransactionalEventBus</code> handles <code>BEFORE_COMMIT</code>, isolated <code>AFTER_COMMIT</code>, <code>AFTER_ROLLBACK</code>, and <code>MAX_DISPATCH_DEPTH = 5</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>src/infrastructure/sqlite-persistence.ts</code> (<code>node:sqlite</code>)</div><div class="lz-nsub"><code>SqliteUnitOfWork</code> runs real <code>BEGIN IMMEDIATE</code> / <code>COMMIT</code> / <code>ROLLBACK</code> across 6 tables: <code>lab_bookings</code>, <code>lab_booking_lines</code>, <code>equipment_stocks</code>, <code>domain_audit_log</code>, <code>outbox_events</code>, and <code>processed_events</code>.</div></div></div>
</div>

<h4>Demo 1 — Watch the ghost email bug happen live, then fix it with <code>AFTER_COMMIT</code></h4>
<p>Run Demo 1 to compare a naive eager <code>EventEmitter</code> (Part A) against Collect-then-Dispatch <code>AFTER_COMMIT</code> with listener fault isolation (Part B):</p>
<pre><code class="language-bash">node chay/swarch-7-4-domain-event/01-eager-emit-bug-vs-after-commit.ts</code></pre>
<div class="out">=== PART A: NAIVE EAGER EventEmitter (EMIT BEFORE DB COMMIT) ===
[A1] TX failed: DB_UNIQUE_CONSTRAINT_FAILED -&gt; ROLLBACK
[A1] DB status=DRAFT | sentEmails=1 (QR_EMAIL:BKG-20261216-0001-&gt;SE180412) -&gt; GHOST EMAIL BUG!
[A2] SMTP crashed TX: SMTP_TIMEOUT_504 -&gt; DB rolled back to DRAFT

=== PART B: AGGREGATE COLLECT + AFTER_COMMIT DISPATCH ===
[B1] TX failed: DB_UNIQUE_CONSTRAINT_FAILED -&gt; ROLLBACK
[B1] DB status=DRAFT | sentEmails=0 | stockReservations=0 | rollbackLogs=ROLLBACK_METRIC:BKG-20261216-0001:LabBookingConfirmed
[B2] DB status=CONFIRMED | stockReservations=RESERVE:BKG-20261216-0002:items=1 | sentEmails=0 | isolatedFailures=1 (EmailQrListener: SMTP_TIMEOUT_504)</div>

<p>Read those four cases side by side:</p>
<ul>
  <li><strong>[A1] vs. [B1]:</strong> Under the exact same database rollback, naive <code>EventEmitter</code> already sent 1 ghost QR email for a <code>DRAFT</code> booking; Collect-then-Dispatch sent <strong>0 emails</strong>, reserved <strong>0 stock</strong>, and cleanly fired <code>AFTER_ROLLBACK</code> telemetry.</li>
  <li><strong>[A2] vs. [B2]:</strong> When SMTP timed out (<code>SMTP_TIMEOUT_504</code>), naive <code>EventEmitter</code> rolled back a valid booking back to <code>DRAFT</code>; Collect-then-Dispatch kept the booking <code>CONFIRMED</code>, still ran the sibling <code>StockReserveListener</code>, and isolated the SMTP failure into <code>isolatedFailures=1</code>.</li>
</ul>

<h4>Demo 2 — Real <code>node:sqlite</code> transaction phases, causation chain, replay defense &amp; infinite-loop guard</h4>
<p>Look at how <code>SqliteUnitOfWork</code> orchestrates the real SQLite transaction lifecycle in <code>src/infrastructure/sqlite-persistence.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-7-4-domain-event/src/infrastructure/sqlite-persistence.ts (excerpt)</span>
runInTransaction&lt;T&gt;(work: (tx: TransactionContext) =&gt; T): T {
  <span class="tok-keyword">const</span> staged: LabDomainEvent[] = [];
  <span class="tok-keyword">const</span> tx: TransactionContext = {
    stageEvents(events) { staged.push(...events); },
  };

  <span class="tok-keyword">this</span>.db.exec(<span class="tok-string">'BEGIN IMMEDIATE'</span>);
  <span class="tok-keyword">let</span> result: T;
  <span class="tok-keyword">try</span> {
    result = work(tx);
    <span class="tok-keyword">if</span> (staged.length &gt; 0) {
      <span class="tok-keyword">this</span>.eventBus.dispatchBeforeCommit(staged); <span class="tok-comment">// same TX: Audit + Outbox</span>
    }
    <span class="tok-keyword">this</span>.db.exec(<span class="tok-string">'COMMIT'</span>);
  } <span class="tok-keyword">catch</span> (err) {
    <span class="tok-keyword">this</span>.db.exec(<span class="tok-string">'ROLLBACK'</span>);
    <span class="tok-keyword">if</span> (staged.length &gt; 0) <span class="tok-keyword">this</span>.eventBus.dispatchAfterRollback(staged);
    <span class="tok-keyword">throw</span> err;
  }

  <span class="tok-keyword">if</span> (staged.length &gt; 0) {
    <span class="tok-keyword">this</span>.eventBus.dispatchAfterCommit(staged); <span class="tok-comment">// strictly post-commit!</span>
  }
  <span class="tok-keyword">return</span> result;
}</code></pre>

<p>Now run Demo 2 and watch all four scenarios execute against real SQLite tables:</p>
<pre><code class="language-bash">node chay/swarch-7-4-domain-event/02-sqlite-tx-phases-and-idempotency.ts</code></pre>
<div class="out">=== STEP 1: HAPPY PATH (BEFORE_COMMIT AUDIT+OUTBOX -&gt; COMMIT -&gt; AFTER_COMMIT STOCK+EMAIL) ===
Confirmed BKG-20261216-0001 v=2 | auditRows=2 | outboxRows=1 | stockReserved=2/5 | emailsSent=1
  audit -&gt; EVT-SQL-0001 LabBookingConfirmed (corr=req-001, cause=cmd-confirm-001)
  audit -&gt; EVT-SQL-0002 EquipmentReservedForBooking (corr=req-001, cause=EVT-SQL-0001)

=== STEP 2: BEFORE_COMMIT FAILURE -&gt; FULL SQLITE ROLLBACK (0 GHOST EFFECTS) ===
Caught rollback error: [AUDIT_QUOTA_EXCEEDED] Simulated BEFORE_COMMIT failure for BKG-20261216-0002
BKG-0002 status=DRAFT v=1 | auditRows=2 | outboxRows=1 | stockReserved=2/5 | emailsSent=1 | rollbackTelemetry=ABORTED:LabBookingConfirmed:BKG-20261216-0002

=== STEP 3: EVENT REPLAY ATTACK (DUPLICATE eventId BLOCKED BY processed_events) ===
Replay #1=DUPLICATE_EVENT_IGNORED | Replay #2=DUPLICATE_EVENT_IGNORED | stockReserved=2/5 (unchanged!) | processedRows=1

=== STEP 4: INFINITE EVENT LOOP GUARD (MAX_DISPATCH_DEPTH=5) ===
Loop stopped cleanly after 5 nested dispatches: [EVENT_DISPATCH_DEPTH_EXCEEDED] Event dispatch depth exceeded limit (5) — possible infinite event loop</div>

<p>Pause and appreciate two details in Step 1’s output! First, notice why <code>auditRows=2</code>: Tx 1 wrote <code>EVT-SQL-0001 LabBookingConfirmed</code> (caused by <code>cmd-confirm-001</code>), and then in <code>AFTER_COMMIT</code>, <code>ReserveStockOnBookingConfirmedHandler</code> opened its own Tx 2, reserved 2 units of <code>EQ-OSC-01</code>, and emitted <code>EVT-SQL-0002 EquipmentReservedForBooking</code> with <code>corr=req-001, cause=EVT-SQL-0001</code> — giving you a crystal-clear causation chain across two independent transactions! Second, in Step 2, failing inside <code>BEFORE_COMMIT</code> rolled back <code>BKG-20261216-0002</code> cleanly to <code>DRAFT v=1</code> with zero added audit rows, zero added outbox rows, zero stock changes, and zero extra emails.</p>

<h4>Demo 3 — Automated CI Fitness Auditor catching 4 Domain Event anti-patterns</h4>
<p>Just like we enforced Aggregate rules in Lesson 7.2 and Repository rules in Lesson 7.3, we add an automated fitness check in CI so no PR can slip imperative event names, mutable fields, <code>node:events</code> inside <code>domain/</code>, or eager <code>.emit()</code> calls into the repo (note: this script uses lightweight regex for fast demonstration; in production CI, upgrade to AST-based ESLint / <code>ts-morph</code> rules or ArchUnit in Java):</p>
<pre><code class="language-bash">node chay/swarch-7-4-domain-event/03-domain-event-fitness-auditor.ts</code></pre>
<div class="out">=== AUDIT TARGET: fixtures/bad-events ===
Verdict: FAIL | violations=4
  - [EVENT_NOT_PAST_TENSE] bad-booking-events.ts: Imperative eventName "SendBookingEmail" — Domain Events must describe past-tense facts (e.g., LabBookingConfirmed)
  - [DOMAIN_IMPORTS_EVENT_BUS] bad-booking-events.ts: Domain file imports EventEmitter/broker SDK directly — record events in Aggregate and pull from Application Service
  - [EVENT_MUTABLE_PAYLOAD] bad-booking-events.ts: Interface SendBookingEmailEvent has mutable property "bookingEntity: Record&lt;string, unknown&gt;;" — all Domain Event fields must be readonly
  - [EAGER_EMIT_IN_AGGREGATE] bad-booking-events.ts: Direct .emit() detected in domain model — risks ghost events before DB COMMIT
=== AUDIT TARGET: src ===
Verdict: PASS | violations=0</div>

<h4>Demo 4 — Automated <code>node:test</code> suite verifying all 8 Domain Event guarantees</h4>
<p>Notice how fast pure Aggregate event tests run — zero Docker, zero Redis, zero SMTP mocks needed:</p>
<pre><code class="language-bash">node --test chay/swarch-7-4-domain-event/04-domain-events.test.ts</code></pre>
<div class="out">✔ 1. LabBooking.confirm() records a deeply frozen past-tense event with trace metadata (3.488584ms)
✔ 2. pullDomainEvents() drains buffer once so repeated pulls never double-publish (0.537334ms)
✔ 3. Failed invariant check emits zero Domain Events (0.288375ms)
✔ 4. SQLite BEFORE_COMMIT failure rolls back Aggregate, Audit, and Outbox together and skips AFTER_COMMIT (1.911042ms)
✔ 5. AFTER_COMMIT listener exception is isolated and never rolls back committed booking or sibling listeners (0.792292ms)
✔ 6. processed_events table makes EquipmentStock reservation idempotent under replay attacks (2.128583ms)
✔ 7. Infinite event loop is aborted cleanly by MAX_DISPATCH_DEPTH guard (0.162916ms)
✔ 8. LabBooking.cancel() preserves causation trace and flags wasConfirmed accurately (0.20775ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 147.796833</div>

<h4>Demo 5 — Pure OpenJDK 21 simulation of <code>sealed interface</code> + <code>record</code> + post-commit TX propagation</h4>
<p>Note: this standalone Java 21 program does <strong>not</strong> load Spring Framework — its <code>MiniTxDispatcher</code> simulates Spring’s transaction phases and contrasts how an <code>AFTER_COMMIT</code> write without a fresh transaction (pre-Spring 6.1 <code>REQUIRED</code> or calling <code>repository.save()</code> without <code>@Transactional</code>) is silently dropped versus opening a fresh transaction (<code>REQUIRES_NEW</code>):</p>
<pre><code class="language-bash">java chay/swarch-7-4-domain-event/05-JavaDomainEventDemo.java</code></pre>
<div class="out">RUN1_COMMITTED_WRITES=[BOOKING_CONFIRMED:CONFIRMED, AUDIT:EVT-JAVA-001, STOCK_REQUIRES_NEW:BKG-20261216-0001]
RUN1_DROPPED_REQUIRED_WRITES=[STOCK_BUGGY_REQUIRED:BKG-20261216-0001]
RUN2_CAUGHT=SQL_COMMIT_FAILED
RUN2_COMMITTED_WRITES_UNCHANGED=[BOOKING_CONFIRMED:CONFIRMED, AUDIT:EVT-JAVA-001, STOCK_REQUIRES_NEW:BKG-20261216-0001]
RUN2_ROLLBACK_NOTICES=[ROLLED_BACK:BKG-20261216-0002]</div>

<h3>6. Architectural trade-offs &amp; ADR-0045 for LabFlow AI</h3>
<p>Never sprinkle Domain Events blindly on every method call. Every event bus adds indirection — when you press <em>Go to Definition</em> (<code>Cmd/Ctrl+Click</code>) on <code>tx.stageEvents(events)</code>, your IDE cannot immediately jump to the four downstream listeners. Weigh the trade-offs honestly:</p>

<table>
  <thead>
    <tr>
      <th>What you gain</th>
      <th>What you pay (Trade-offs)</th>
      <th>When NOT to use Domain Events</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Decoupled reactions inside a Bounded Context:</strong> Adding QR email, analytics, or outbox listeners requires ZERO edits to <code>LabBooking</code> or <code>ConfirmLabBookingUseCase</code>.</td>
      <td><strong>Indirect control flow:</strong> Harder for juniors to trace side effects statically without IDE listener search and <code>correlationId</code>/<code>causationId</code> logs.</td>
      <td>Simple 1-to-1 CRUD actions with a single obvious caller (e.g., updating a user’s avatar URL or toggling a static FAQ visibility flag) — a direct method call is simpler and clearer.</td>
    </tr>
    <tr>
      <td><strong>Clean Aggregate boundaries (Vernon’s rules):</strong> <code>LabBooking</code> stays small and never touches <code>EquipmentStock</code> or SMTP inside its own transaction.</td>
      <td><strong>Crash-window risk on pure in-memory <code>AFTER_COMMIT</code>:</strong> Process death right after <code>COMMIT</code> loses in-memory listeners unless backed by a <code>BEFORE_COMMIT</code> Outbox table.</td>
      <td>Strict immediate invariants that MUST hold inside the same transaction (e.g., checking the 5-unit equipment cap or deposit sufficiency) — those belong inside the Aggregate Root itself, NOT in an event listener!</td>
    </tr>
    <tr>
      <td><strong>Zero-mock domain testing:</strong> Unit tests simply call <code>booking.confirm()</code> and assert on <code>booking.pullDomainEvents()</code> in under 1 ms.</td>
      <td><strong>Listener ordering &amp; idempotency discipline:</strong> Every state-mutating listener must handle duplicate deliveries safely (<code>processed_events</code>).</td>
      <td>Purely technical cross-cutting concerns (HTTP request logging, CORS headers, rate limiting) — use middleware/interceptors, not Domain Events.</td>
    </tr>
  </tbody>
</table>

<p><strong>Formal decision record saved in <code>chay/swarch-7-4-domain-event/ADR-0045-labflow-domain-events-within-bounded-context.md</code>:</strong></p>
<pre><code class="language-text"># ADR-0045: Domain Events Inside a Bounded Context in LabFlow AI
Status: Accepted | Date: 2026-12-06 | Supersedes: None (Extends ADR-0043 &amp; ADR-0044)

Decision:
1. Past-tense Ubiquitous Language naming (LabBookingConfirmed, LabBookingCancelled)
   with deeply frozen immutable payloads + eventId, aggregateVersion, correlationId, causationId.
   NEVER embed live Aggregate entities, secrets, or unnecessary PII.
2. Aggregate Roots record events in private pendingEvents[] with ZERO event-bus imports;
   Application Services persist first, then drain once via pullDomainEvents().
3. Strict transactional phase split:
   - BEFORE_COMMIT (same DB TX): fast local-DB writes ONLY (domain_audit_log, outbox_events).
   - AFTER_COMMIT: non-transactional side effects (sandboxed email, metrics) with fault isolation,
     and separate-Aggregate updates (EquipmentStock) in a NEW TX (Spring: REQUIRES_NEW); mandatory
     stock updates route via Outbox + idempotent retry (Lesson 9.3) and Saga compensation (Lesson 9.2).
4. All state-mutating listeners enforce idempotency via processed_events(event_id, consumer_name);
   in-process bus enforces MAX_DISPATCH_DEPTH = 5.
5. Internal Domain Events stay private to their Bounded Context; cross-context events are
   translated to slim versioned Published Language Integration Events via Outbox (Lesson 9.3).
6. CI runs automated fitness checks failing builds on imperative names, mutable payloads,
   domain-layer EventEmitter imports, or eager .emit() calls.</code></pre>

<h3>7. How companies do this in practice</h3>
<ul>
  <li><strong>PR naming review &amp; Ubiquitous Language checklist:</strong> Across many real Node.js/NestJS and Spring Boot backend teams (including enterprise outsourcing teams), a common review practice is for tech leads to immediately flag PRs with event names like <code>UpdateOrderEvent</code> or <code>TriggerEmailEvent</code>. The rule of thumb is simple: <em>"Can a Business Analyst read this event name and tell me what business milestone just happened?"</em></li>
  <li><strong>Never mock transactions when testing <code>@TransactionalEventListener</code>:</strong> A unit test that mocks <code>ApplicationEventPublisher</code> will pass 100% green even when an <code>AFTER_COMMIT</code> listener omits <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> and calls <code>repository.save()</code> directly (silently dropping writes on any Spring version, or using default <code>REQUIRED</code> on Spring &lt; 6.1) — and mocks also bypass Spring 6.1+ startup validation! Teams run at least one real-DB integration test (PostgreSQL Testcontainers in Spring Boot, or real SQLite/Postgres in Node) to verify that listeners truly commit after the outer transaction commits AND stay silent on rollback.</li>
  <li><strong>Tracing event chains with <code>correlationId</code> &amp; <code>causationId</code>:</strong> When a student says <em>"My booking confirmed but my oscilloscope was never reserved,"</em> engineers grep production logs by <code>correlationId</code> and follow the <code>causationId</code> tree (<code>cmd-confirm-001 → EVT-SQL-0001 → EVT-SQL-0002</code>) in seconds instead of guessing which listener ran.</li>
  <li><strong>The graduation rule — In-process Events vs. Outbox + Broker:</strong> Teams start a modular monolith (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>) with in-process Domain Events for speed. The moment a listener handles money, inventory, or external notifications where losing 1 event during a rolling deploy restart is unacceptable, they move that listener onto the <code>BEFORE_COMMIT</code> Outbox table (or Spring Modulith’s Event Publication Registry) without changing a single line of Aggregate domain code!</li>
  <li><strong>Environment-sandboxed listeners:</strong> Just like <code>cuongthai.com</code>’s lesson from 10/10/2026, staging and test environments swap out email/SMS/push listeners for sandbox/capture adapters at the dependency-injection composition root.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why should Domain Events be named in the past tense like <code>LabBookingConfirmed</code> instead of <code>ConfirmLabBooking</code> or <code>SendConfirmationEmail</code>?"</strong>
    <br /><em>Model answer:</em> A Command (<code>ConfirmLabBooking</code>) is an imperative request that can be rejected; a Domain Event (<code>LabBookingConfirmed</code>) is an immutable historical fact that already succeeded inside the domain. Naming it <code>SendConfirmationEmail</code> couples the domain to one technical side effect — if tomorrow Audit and Stock also need to react, the name lies.
    <br /><em>Follow-up "why":</em> "Can a listener cancel or reject a Domain Event?" → No — history cannot be rejected; if a downstream problem occurs (e.g. out of stock), the system emits a new compensating command/event (covered in Sagas, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Lesson 9.2</a>).
    <br /><em>Common mistake:</em> Treating Domain Events as generic CRUD notifications (<code>BookingUpdated</code>) where listeners have to diff old vs. new columns.</li>
  <li><strong>[1–2 years] "Why shouldn’t you emit events directly inside a database transaction before <code>COMMIT</code>? And in Spring Boot, what bug happens when you write to the database inside <code>@TransactionalEventListener(AFTER_COMMIT)</code>?"</strong>
    <br /><em>Model answer:</em> Emitting before <code>COMMIT</code> causes ghost events if the transaction later rolls back, lets downstream listeners read uncommitted/missing data, and lets external failures (like SMTP timeout) abort valid bookings. In Spring Boot, <code>AFTER_COMMIT</code> fires after the outer transaction has already committed while its synchronization context is still bound to the thread: before Spring Framework 6.1 (Boot &lt; 3.2) with default <code>@Transactional</code> (<code>REQUIRED</code>), or on any Spring version when the listener has no <code>@Transactional</code> and calls <code>repository.save()</code>, the DB write joins the already-committed transaction context and is silently dropped; from Spring Framework 6.1 (Boot 3.2+) onward, putting <code>@Transactional</code> without <code>REQUIRES_NEW</code> or <code>NOT_SUPPORTED</code> on an <code>AFTER_COMMIT</code> listener is rejected at startup as a configuration error. Either way, to persist reliably you must declare <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> (or <code>@Async</code> + <code>@Transactional</code>).
    <br /><em>Follow-up "why":</em> "What if someone calls <code>publishEvent()</code> outside any <code>@Transactional</code> method?" → By default <code>@TransactionalEventListener</code> silently does NOT run unless <code>fallbackExecution = true</code>.
    <br /><em>Common mistake:</em> Assuming <code>@TransactionalEventListener</code> automatically opens a fresh transaction for the listener.</li>
  <li><strong>[2–3 years] "If <code>AFTER_COMMIT</code> prevents ghost emails on rollback, why do teams still need the Transactional Outbox pattern?"</strong>
    <br /><em>Model answer:</em> <code>AFTER_COMMIT</code> solves the rollback problem, NOT the crash window. If the Node/JVM container gets killed (<code>SIGKILL</code> / OOM / deploy restart) in the milliseconds between SQL <code>COMMIT</code> and the in-memory <code>AFTER_COMMIT</code> listener completing, the event vanishes forever. Writing the event to an <code>outbox_events</code> table in <code>BEFORE_COMMIT</code> (same DB transaction) guarantees durability on disk; a relay publishes it at-least-once and idempotent consumers deduplicate by <code>eventId</code>.
    <br /><em>Follow-up "why":</em> "How do you guarantee a consumer doesn’t double-reserve stock under at-least-once delivery?" → Record <code>(event_id, consumer_name)</code> with a unique primary key inside the consumer’s own database transaction.
    <br /><em>Common mistake:</em> Claiming <code>@TransactionalEventListener(AFTER_COMMIT)</code> provides guaranteed delivery.</li>
  <li><strong>[3+ years / Senior] "Should you publish your internal DDD Domain Events directly to Kafka for other microservices to consume? How do you prevent infinite event loops?"</strong>
    <br /><em>Model answer:</em> No — internal Domain Events belong to one Bounded Context’s internal model and evolve rapidly. Publishing them raw leaks internal structure and turns routine refactors into breaking schema changes for other teams. Instead, translate internal Domain Events at the boundary into slim, versioned Integration Events (Published Language). To prevent infinite loops and trace chains, propagate <code>correlationId</code> + <code>causationId</code>, enforce a dispatch-depth circuit breaker on in-process buses, and review event-policy graphs during EventStorming.
    <br /><em>Follow-up "why":</em> "What happens if an internal listener mutates the event object?" → Events must be immutable (<code>Object.freeze</code> / Java <code>record</code>) and never carry live Aggregate references.
    <br /><em>Common mistake:</em> Putting the entire JPA/Prisma entity JSON into Kafka as a "domain event."</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run all 5 baseline demos on your machine</strong> from the repo root: <code>01-eager-emit-bug-vs-after-commit.ts</code>, <code>02-sqlite-tx-phases-and-idempotency.ts</code>, <code>03-domain-event-fitness-auditor.ts</code>, <code>node --test chay/swarch-7-4-domain-event/04-domain-events.test.ts</code>, and <code>05-JavaDomainEventDemo.java</code> (if JDK 21 is installed).</li>
  <li><strong>Add a cancellation stock-release handler:</strong> In <code>chay/swarch-7-4-domain-event/src/domain/equipment-stock-aggregate.ts</code>, add a method <code>releaseForBooking(bookingId, quantity)</code> (guarding that <code>reservedUnits</code> never drops below 0), then wire an <code>AFTER_COMMIT</code> listener on <code>LabBookingCancelled</code> (only when <code>event.wasConfirmed === true</code>!) guarded by <code>SqliteProcessedEventStore</code> so replaying <code>LabBookingCancelled</code> twice never double-releases stock.</li>
  <li><strong>Trigger the CI fitness auditor on purpose:</strong> Temporarily add a mutable field <code>note: string;</code> (without <code>readonly</code>) to <code>LabBookingConfirmed</code> in <code>src/domain/domain-event.ts</code>, run <code>03-domain-event-fitness-auditor.ts</code> to verify <code>src</code> flips to <code>FAIL</code>, then fix it back to <code>readonly</code>.</li>
  <li><strong>Write Test #9 in <code>04-domain-events.test.ts</code>:</strong> Verify that cancelling a <code>CONFIRMED</code> booking releases stock back to <code>0/5</code>, whereas cancelling a <code>DRAFT</code> booking (<code>wasConfirmed === false</code>) leaves stock untouched, and replaying the cancel event is ignored.</li>
</ol>
<p><strong>Done when:</strong> <code>03-domain-event-fitness-auditor.ts</code> reports <code>src: Verdict: PASS | violations=0</code> AND <code>node --test chay/swarch-7-4-domain-event/04-domain-events.test.ts</code> finishes with <code>tests 9, pass 9, fail 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Domain Event</span><span class="v">An immutable, past-tense record of a meaningful business fact that already happened inside a Bounded Context (e.g. <code>LabBookingConfirmed</code>).</span></div>
  <div class="kv"><span class="k">Collect-then-Dispatch (<code>pullDomainEvents</code>)</span><span class="v">Pattern where an Aggregate Root buffers recorded events privately in memory and the Application Service drains and dispatches them only after persisting the Aggregate.</span></div>
  <div class="kv"><span class="k"><code>BEFORE_COMMIT</code> phase</span><span class="v">Listener phase running inside the active DB transaction right before SQL <code>COMMIT</code>; ideal for atomic local-DB Audit and Outbox writes, forbidden for external I/O.</span></div>
  <div class="kv"><span class="k"><code>AFTER_COMMIT</code> phase</span><span class="v">Listener phase running strictly after SQL <code>COMMIT</code> succeeds; prevents ghost events on rollback, but requires <code>REQUIRES_NEW</code> for DB writes in Spring and cannot survive a post-commit process crash alone.</span></div>
  <div class="kv"><span class="k"><code>Propagation.REQUIRES_NEW</code></span><span class="v">Spring transaction setting that opens a brand-new database transaction inside an <code>AFTER_COMMIT</code> listener — avoiding silent write loss (before Spring 6.1 or when calling <code>repository.save()</code> without <code>@Transactional</code>) and Spring 6.1+ startup configuration rejection.</span></div>
  <div class="kv"><span class="k">Integration Event</span><span class="v">A slim, versioned Published Language event translated from internal Domain Events for cross-Bounded-Context messaging over brokers like Kafka or RabbitMQ.</span></div>
  <div class="kv"><span class="k">Correlation ID &amp; Causation ID</span><span class="v">Tracing metadata linking an entire chain of events back to one originating request (<code>correlationId</code>) and the immediate parent command/event (<code>causationId</code>).</span></div>
  <div class="kv"><span class="k">Idempotent Consumer (<code>processed_events</code>)</span><span class="v">A listener that records <code>(event_id, consumer_name)</code> in its own transaction so duplicate or replayed deliveries produce zero duplicate side effects.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Name Domain Events strictly in <strong>past tense using Ubiquitous Language</strong> (<code>LabBookingConfirmed</code>), never as imperative commands (<code>ConfirmBooking</code>) or technical side effects (<code>SendEmailEvent</code>).</li>
  <li>Keep events <strong>deeply immutable and slim</strong> — carry IDs, primitives, and tracing metadata (<code>eventId</code>, <code>aggregateVersion</code>, <code>correlationId</code>, <code>causationId</code>), never live Aggregate references or sensitive PII.</li>
  <li><strong>Record inside the Aggregate, dispatch after saving:</strong> Aggregate Roots never import <code>EventEmitter</code> or brokers; Application Services call <code>repo.save()</code> first, then drain once via <code>pullDomainEvents()</code>.</li>
  <li>Split listeners cleanly by transaction phase: use <code>BEFORE_COMMIT</code> strictly for atomic local-DB writes (Audit, Outbox) and <code>AFTER_COMMIT</code> (with fault isolation) for side effects and separate-Aggregate updates — and in Spring Boot, ALWAYS add <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> to DB-writing <code>AFTER_COMMIT</code> listeners.</li>
  <li>Protect against replay attacks with <code>processed_events</code> idempotency, protect against infinite loops with a dispatch-depth guard, and graduate mission-critical listeners to <strong>Transactional Outbox</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a>) so a crash after <code>COMMIT</code> never loses an event.</li>
  <li>Keep internal Domain Events private to their Bounded Context; next in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Lesson 7.5</a> you will tackle the Anemic Domain Model, JPA lazy-loading traps, and optimistic locking, before expanding to cross-service Event-Driven Architecture in <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Chapter 8</a>.</li>
</ul>

<a class="link-card" href="https://martinfowler.com/articles/201701-event-driven.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler — What do you mean by "Event-Driven"? (2017)</span><span class="lc-sub">Essential architectural taxonomy separating Event Notification, Event-Carried State Transfer, Event Sourcing, and CQRS — previewing Chapter 8.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith — Event Publication Registry &amp; @ApplicationModuleListener</span><span class="lc-sub">Official documentation on pairing Spring ApplicationEvents with a persistent transactional event registry and automatic REQUIRES_NEW listeners.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Pattern: Transactional Outbox</span><span class="lc-sub">How BEFORE_COMMIT outbox persistence bridges the post-commit crash window when in-memory AFTER_COMMIT listeners are not durable enough.</span></span>
</a>
<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🟠</span>
  <span class="lc-body"><span class="lc-title">EventStorming — Discovering Past-Tense Domain Events</span><span class="lc-sub">Alberto Brandolini’s official hub explaining how orange past-tense Domain Event stickies drive tactical DDD models and policy chains.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation (node:sqlite, node:test, node:events)</span><span class="lc-sub">Official reference for built-in DatabaseSync transactions, test runner, and EventEmitter used in this lesson’s zero-dependency demos.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · Domain-Driven Design chiến thuật</span>
<h2>Domain event bên trong một bounded context: sự thật ở thì quá khứ, phát sau khi lưu và listener theo giao dịch</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2</a> bạn đã chốt quy tắc của Vernon — <em>một giao dịch chỉ sửa một Aggregate</em> — và ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">Bài 7.3</a> bạn đã giữ Application Service thật mỏng. Giờ là chất keo giúp các Aggregate nhỏ phối hợp với nhau mà không biến <code>ConfirmLabBookingUseCase</code> thành mạng nhện 500 dòng tiêm bảy dịch vụ cùng lúc: <strong>Domain Event (Sự kiện miền)</strong>. Khi <code>LabBooking.confirm()</code> thành công, làm sao nhật ký kiểm toán (audit log), bảng outbox, Aggregate <code>EquipmentStock</code> độc lập và email mã QR cho sinh viên cùng phản ứng gọn gàng — mà <em>không bao giờ</em> gửi ra email ma khi CSDL rollback? Bài này dựng trọn mẫu từ gốc: đặt tên sự kiện bất biến ở thì quá khứ, mẫu gom trong Aggregate rồi rút bằng <code>pullDomainEvents()</code>, so sánh <code>BEFORE_COMMIT</code> vs. <code>AFTER_COMMIT</code>, <code>ApplicationEvent</code> &amp; <code>@TransactionalEventListener</code> của Spring Boot (kèm cái bẫy <code>REQUIRES_NEW</code> kinh điển), chuỗi demo chạy thật bằng TypeScript/Node.js + <code>node:sqlite</code> + OpenJDK 21 và <strong>ADR-0045</strong> cho LabFlow AI.</p>

<div class="callout ok"><p>↪ <strong>Đã học trên nền tảng ở</strong> (nhắc nhanh nền tảng — bài này KHÔNG giảng lại cú pháp event emitter cơ bản hay cách khai báo annotation Spring):</p>
<ul>
  <li><a href="/courses/nodejs/learn?lessonSlug=nodejs-3-4-eventemitter">Node.js · Bài 3.4 — EventEmitter</a> và <a href="/courses/nestjs/learn?lessonSlug=nst-9-3-events">NestJS · Bài 9.3 — Sự kiện với @nestjs/event-emitter</a>: đã dạy cơ chế đăng ký sự kiện trong cùng tiến trình và tách module trên Node.js/NestJS.</li>
  <li><a href="/courses/spring-boot/learn?lessonSlug=sb-14-3-application-event">Spring Boot · Bài 14.3 — Sự kiện ứng dụng và @TransactionalEventListener</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Bài 3.5 — Proxy và AOP</a>: đã dạy <code>ApplicationEventPublisher</code>, annotation listener và cách proxy giao dịch của Spring chặn lời gọi.</li>
</ul>
<p>Bài này đi sâu trọn vẹn vào <strong>kiến trúc DDD chiến thuật</strong>: cách đặt tên và thiết kế Domain Event bất biến ở thì quá khứ bên trong một Bounded Context, vì sao Aggregate chỉ <em>ghi nhận</em> sự kiện chứ không phát ngay, cách chọn rạch ròi giữa <code>BEFORE_COMMIT</code> và <code>AFTER_COMMIT</code> (và vì sao chỉ <code>AFTER_COMMIT</code> vẫn mất sự kiện khi tiến trình chết trước khi bạn nâng lên Transactional Outbox ở Chương 9), vì sao TUYỆT ĐỐI KHÔNG phát thô Domain Event nội bộ sang Bounded Context khác, và cách tự động hoá kiểm tra luật trong CI.</p></div>

<h3>1. Domain Event là gì? Sự thật bất biến ở thì quá khứ bên trong một Bounded Context</h3>
<p><strong>Domain Event (Sự kiện miền)</strong> là bản ghi về một sự việc có ý nghĩa <em>đã xảy ra</em> trong miền nghiệp vụ mà chuyên gia miền thật sự quan tâm (được Martin Fowler mô tả năm 2005, Eric Evans bổ sung chính thức sau cuốn sách năm 2003 trong <em>Domain-Driven Design Reference</em> năm 2015, và Vaughn Vernon trình bày đầy đủ trong <em>Implementing Domain-Driven Design</em> năm 2013 — cũng chính là những tờ giấy nhớ màu cam bạn dán trên bảng ở buổi EventStorming <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Bài 6.5</a>). Hãy phân biệt dứt khoát giữa <strong>Command (Lệnh)</strong> và <strong>Domain Event (Sự kiện miền)</strong>:</p>

<p><strong>Liên tưởng đời thường — Đơn xin đặt phòng vs. giấy xác nhận đã đóng dấu đỏ của phòng Đào tạo FPTU:</strong> Một <strong>Command</strong> (<code>ConfirmLabBooking</code>) giống tờ đơn giấy bạn nộp ở quầy: <em>"Cho tôi xác nhận phiếu đặt phòng lab này."</em> Nhân viên có quyền <strong>từ chối</strong> nếu bạn chưa đóng đủ tiền cọc hoặc phòng đang bảo trì. Còn một <strong>Domain Event</strong> (<code>LabBookingConfirmed</code>) giống tờ giấy xác nhận đã đóng dấu đỏ và ghi vào sổ gốc: <em>"Phiếu BKG-20261216-0001 đã được xác nhận lúc 09:15:00 UTC."</em> Bạn có thể từ chối một yêu cầu, nhưng bạn <strong>không thể từ chối hay sửa lại lịch sử</strong>. Nếu lát sau sinh viên huỷ lịch, hệ thống không bao giờ xoá <code>LabBookingConfirmed</code> — nó ghi thêm một sự thật lịch sử mới: <code>LabBookingCancelled</code>.</p>

<p><strong>Quy tắc 1 — Luôn đặt tên Domain Event ở thì quá khứ bằng Ngôn ngữ chung (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1</a>):</strong> Hễ tên sự kiện mở đầu bằng động từ mệnh lệnh (<code>Send…</code>, <code>Update…</code>, <code>Reserve…</code>) hoặc mô tả việc sửa cột bảng CSDL chung chung (<code>BookingRowUpdated</code>), thì đó KHÔNG phải Domain Event — mà là một Command đội lốt hoặc một rò rỉ CRUD.</p>

<table>
  <thead>
    <tr>
      <th>Tên dở (Anti-pattern)</th>
      <th>Vì sao làm hỏng kiến trúc</th>
      <th>Domain Event chuẩn DDD (Thì quá khứ)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>ConfirmLabBooking</code> / <code>ReserveEquipment</code></td>
      <td>Thể mệnh lệnh — trông như một <strong>Command</strong> ra lệnh cho bên nghe phải làm gì, buộc bên phát bị dính chặt vào hành động của bên nghe.</td>
      <td><code>LabBookingConfirmed</code> / <code>EquipmentReservedForBooking</code></td>
    </tr>
    <tr>
      <td><code>SendBookingQrEmailEvent</code></td>
      <td>Đưa thẳng tác vụ phụ kỹ thuật (SMTP/email) vào mô hình miền! Ngày mai cần bắn thêm thông báo Slack hay Push Notification thì tên sự kiện nói dối.</td>
      <td><code>LabBookingConfirmed</code> (miền chỉ nói <em>chuyện gì đã xảy ra</em>; email, audit và kho tự quyết định cách phản ứng)</td>
    </tr>
    <tr>
      <td><code>BookingUpdated</code> / <code>StatusChanged</code></td>
      <td>Nhiễu CRUD mơ hồ — các listener không biết phiếu vừa được xác nhận, bị sinh viên huỷ hay hết hạn chưa thanh toán nếu không ngồi so sánh từng cột.</td>
      <td><code>LabBookingConfirmed</code>, <code>LabBookingCancelled</code>, <code>LabBookingExpiredUnpaid</code></td>
    </tr>
  </tbody>
</table>

<p><strong>Quy tắc 2 — Giải phẫu một payload (tải trọng dữ liệu) Domain Event chắc tay:</strong> Mọi Domain Event trong LabFlow AI là một bản chụp <strong>bất biến (immutable)</strong> được đóng băng sâu, mang hai nhóm trường:</p>
<ul>
  <li><strong>Phong bì siêu dữ liệu chuẩn (metadata envelope):</strong> <code>eventId</code> (mã duy nhất — bắt buộc để chống xử lý trùng / idempotency!), <code>eventName</code> (tên cố định ở thì quá khứ), <code>aggregateId</code> (vd <code>BKG-20261216-0001</code>), <code>aggregateVersion</code> (giúp bên nhận phát hiện sự kiện cũ hoặc đến lệch thứ tự), <code>occurredAt</code> (chuỗi giờ UTC ISO lấy từ <code>Clock</code> được tiêm vào — không gọi ngầm <code>Date.now()</code> để test chạy quyết định 100%), <code>correlationId</code> (mã tương quan nối mọi sự kiện xuất phát từ cùng một HTTP request gốc), và <code>causationId</code> (mã nhân quả trỏ đúng lệnh hoặc <code>eventId</code> cha trực tiếp sinh ra sự kiện này).</li>
  <li><strong>Payload sự thật nghiệp vụ gọn nhẹ:</strong> Chỉ chứa kiểu nguyên thuỷ hoặc bản chụp Value Object bất biến (<code>studentId</code>, <code>roomCode</code>, <code>paidDepositMinor</code>, mảng <code>items[]</code> đã đóng băng). <strong>TUYỆT ĐỐI KHÔNG nhét thực thể Aggregate <code>LabBooking</code> sống có thể sửa được</strong> vào sự kiện — nếu một listener gọi phương thức trên đối tượng sống đó sau khi giao dịch đóng, nó sẽ làm biến đổi trạng thái trong RAM ngoài mọi giao dịch!</li>
</ul>

<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-7-4-domain-event/src/domain/domain-event.ts</span>
<span class="tok-keyword">export interface</span> DomainEventBase {
  <span class="tok-keyword">readonly</span> eventId: string;
  <span class="tok-keyword">readonly</span> eventName: string;
  <span class="tok-keyword">readonly</span> aggregateId: string;
  <span class="tok-keyword">readonly</span> aggregateVersion: number;
  <span class="tok-keyword">readonly</span> occurredAt: string;
  <span class="tok-keyword">readonly</span> correlationId: string;
  <span class="tok-keyword">readonly</span> causationId: string;
}

<span class="tok-keyword">export interface</span> LabBookingConfirmed <span class="tok-keyword">extends</span> DomainEventBase {
  <span class="tok-keyword">readonly</span> eventName: <span class="tok-string">'LabBookingConfirmed'</span>;
  <span class="tok-keyword">readonly</span> studentId: string;
  <span class="tok-keyword">readonly</span> roomCode: string;
  <span class="tok-keyword">readonly</span> slotStartIso: string;
  <span class="tok-keyword">readonly</span> slotEndIso: string;
  <span class="tok-keyword">readonly</span> paidDepositMinor: number;
  <span class="tok-keyword">readonly</span> items: ReadonlyArray&lt;{ <span class="tok-keyword">readonly</span> assetId: string; <span class="tok-keyword">readonly</span> quantity: number }&gt;;
}</code></pre>

<p><strong>Quy tắc 3 — Vì sao bài này ghi rõ <em>"bên trong một Bounded Context"</em> (Domain Event nội bộ vs. Integration Event xuyên ranh giới):</strong> Một trong những sai lầm đắt giá nhất khi làm DDD là đánh đồng sự kiện dành cho <em>chính Bounded Context của mình</em> với hợp đồng công khai gửi cho <em>đội / dịch vụ khác</em> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4</a>):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Internal Domain Event — Sự kiện miền nội bộ (bên trong Bounded Context <code>LabBooking</code>)</div><div class="lz-nsub">Chỉ lưu hành trong một module / Bounded Context duy nhất (vd <code>LabBookingConfirmed</code> kích hoạt ghi <code>domain_audit_log</code>, giữ kho <code>EquipmentStock</code> hoặc gửi email QR trong cùng context). Dùng trọn Ngôn ngữ chung nội bộ và đội sở hữu có thể refactor tự do.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Translation Boundary — Cửa biên dịch (Outbox / Bộ ánh xạ Published Language)</div><div class="lz-nsub">Một listener chuyên trách bên trong <code>LabBooking</code> đăng ký nghe <code>LabBookingConfirmed</code> nội bộ, gọt bỏ chi tiết riêng tư, chuyển thành hợp đồng công khai gọn nhẹ có đánh phiên bản (vd <code>booking.confirmed.v1</code>) rồi ghi vào <code>outbox_events</code> ở pha <code>BEFORE_COMMIT</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">External Integration Event — Sự kiện tích hợp (xuyên Bounded Context — Chương 8 &amp; 9)</div><div class="lz-nsub">Đi qua mạng / ranh giới đội thông qua Kafka hoặc RabbitMQ sang <code>BillingContext</code> hay <code>IoTGatewayContext</code>. Đây là một <strong>API công khai</strong>, bắt buộc tuân thủ tương thích ngược và quản lý phiên bản schema AsyncAPI (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-3-hop-dong-su-kien">Bài 8.3</a>).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bắn thẳng Domain Event nội bộ lên Kafka hoặc nhét thực thể sống / dữ liệu cá nhân nhạy cảm (PII) vào payload.</strong> Nếu bạn phát nguyên si đối tượng <code>LabBookingConfirmed</code> nội bộ ra broker dùng chung, chỉ cần đổi tên một trường nội bộ như <code>roomBaseDepositMinor</code> là consumer của đội Billing trên production gãy ngay trong im lặng! Ngay cả trong một monolith, việc nhét tham chiếu Aggregate sống hay PII nhạy cảm (số CCCD, số điện thoại, JWT) vào sự kiện sẽ làm rò rỉ bí mật vào mọi bảng audit log và hệ thống phân tích đăng ký nghe dấu sao <code>*</code>. <strong>Cách tránh:</strong> Giữ Domain Event nội bộ gọn, đóng băng và riêng tư trong Bounded Context; dịch tường minh sang Integration Event có phiên bản theo Ngôn ngữ công bố (Published Language) ở ngay rìa biên giới.</p></div>

<h3>2. Ghi nhận trong Aggregate, phát SAU khi lưu: vòng đời 6 bước &amp; 3 thời điểm phát</h3>
<p>Người mới áp dụng Domain Event gần như ai cũng hỏi câu đầu tiên: <em>"Mình gọi <code>eventBus.emit()</code> ở đâu?"</em> Nếu bạn tiêm thẳng <code>EventEmitter</code> của Node hay <code>ApplicationEventPublisher</code> của Spring vào <code>LabBooking</code> rồi phát ngay trong <code>booking.confirm()</code>, hai thảm hoạ xảy ra lập tức:</p>
<ol>
  <li><strong>Sự kiện ma (ghost event) khi rollback:</strong> <code>booking.confirm()</code> bắn <code>LabBookingConfirmed</code>, listener Email gửi ngay mã QR vào hộp thư sinh viên, rồi 5 mili-giây sau PostgreSQL từ chối <code>COMMIT</code> vì xung đột khoá lạc quan hoặc ràng buộc duy nhất. Trong CSDL phiếu vẫn là <code>DRAFT</code>, còn sinh viên đã cầm email xác nhận mã QR trên tay!</li>
  <li><strong>Dịch vụ ngoài sập kéo rollback luôn dữ liệu nghiệp vụ hợp lệ:</strong> Nếu listener gửi email đồng bộ ném lỗi <code>SMTP_TIMEOUT_504</code> khi giao dịch CSDL đang mở, ngoại lệ đó cuốn ngược toàn bộ giao dịch và huỷ luôn một phiếu đặt phòng hoàn toàn hợp lệ (bạn sẽ tận mắt thấy cả hai lỗi này chạy ở Demo 1!).</li>
</ol>

<p>Lời giải sạch trong DDD chiến thuật là mẫu <strong>Collect-then-Dispatch (Gom trước — Phát sau)</strong>: Aggregate Root giữ một mảng riêng tư <code>pendingEvents[]</code> và <strong>chỉ ghi nhận</strong> sự kiện lúc đổi trạng thái (0 dòng I/O, 0 import <code>EventEmitter</code>!). Sau khi Application Service gọi <code>bookingRepo.save(booking)</code>, nó rút cạn bộ đệm đúng một lần qua <code>booking.pullDomainEvents()</code> rồi giao cho <code>UnitOfWork</code> theo giao dịch:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Mở TX</span><span class="lz-t">Application Service mở giao dịch</span><span class="lz-d"><code>ConfirmLabBookingUseCase</code> kiểm quyền chủ sở hữu, mở <code>BEGIN IMMEDIATE</code> (hoặc <code>@Transactional</code> bên Spring) và nạp <code>LabBooking</code> qua Repository.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Ghi nhận</span><span class="lz-t">Aggregate đổi trạng thái &amp; giữ sự kiện đóng băng</span><span class="lz-d"><code>booking.confirm(clock, ids, trace)</code> kiểm bất biến tiền cọc/trạng thái, chuyển sang <code>CONFIRMED</code> và đẩy bản chụp đóng băng <code>LabBookingConfirmed</code> vào mảng riêng tư <code>pendingEvents</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Lưu</span><span class="lz-t">Repository lưu Aggregate trước</span><span class="lz-d"><code>bookingRepo.save(booking)</code> chạy SQL <code>UPDATE ... WHERE id=? AND version=?</code>. Vẫn chưa commit — nếu đụng khoá lạc quan ở đây, 0 sự kiện nào rời khỏi RAM!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Rút sự kiện</span><span class="lz-t">Rút một lần qua <code>pullDomainEvents()</code></span><span class="lz-d">Application Service gọi <code>booking.pullDomainEvents()</code> (xoá sạch mảng đệm để lần thử lại không bao giờ phát đúp) và chuyển sang <code>tx.stageEvents(events)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · BEFORE_COMMIT</span><span class="lz-t">Listener cùng CSDL chạy trong TX đang mở</span><span class="lz-d">Các listener ghi CSDL cục bộ nhanh (<code>domain_audit_log</code>, <code>outbox_events</code>) chạy ngay trong <strong>cùng giao dịch SQL đang mở</strong>. Nếu một listener ném lỗi, SQL <code>ROLLBACK</code> hoàn tác cả Aggregate + Audit + Outbox và bỏ qua Bước 6!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6 · AFTER_COMMIT</span><span class="lz-t">Phản ứng hậu-commit chạy sau SQL COMMIT</span><span class="lz-d">Chỉ chạy <em>sau khi</em> SQL <code>COMMIT</code> thành công và nhả khoá CSDL, có cô lập lỗi từng listener: <code>EquipmentStock</code> giữ kho trong TX mới riêng, gửi email QR, tăng bộ đếm metric.</span></div>
</div>

<p><strong>Nhìn thẳng vào cái giá nhất quán ở Bước 6:</strong> Cập nhật một Aggregate độc lập (<code>EquipmentStock</code>) ở pha <code>AFTER_COMMIT</code> mang lại <strong>nhất quán sau cùng (eventual consistency)</strong> giữa <code>LabBooking</code> và <code>EquipmentStock</code>, chứ không phải tính nguyên tử trong một giao dịch. Nếu listener đó bị lỗi mà bạn chỉ ghi log và cô lập lỗi rồi bỏ qua, phiếu vẫn ở trạng thái <code>CONFIRMED</code> trong khi kho chưa hề được giữ — tức trạng thái nhất quán dở dang (chỉ ổn cho metric hay thông báo phụ, không chấp nhận được cho tồn kho bắt buộc). Khi giữ kho là bắt buộc, bạn phải ghi sự kiện vào bảng <code>outbox_events</code> ở pha <code>BEFORE_COMMIT</code> rồi cho consumer idempotent thử lại (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a>); nếu vẫn không thành (vd kho đã hết máy), hệ thống phải bù trừ bằng cách huỷ phiếu đặt phòng và hoàn cọc theo mẫu Saga (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Bài 9.2</a>) thay vì chỉ cô lập lỗi rồi bỏ qua.</p>

<p>Nhìn <code>LabBooking.confirm()</code> và <code>pullDomainEvents()</code> trong <code>src/domain/lab-booking-aggregate.ts</code> sạch đến mức nào — không một dòng import CSDL hay <code>node:events</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-7-4-domain-event/src/domain/lab-booking-aggregate.ts (trích đoạn)</span>
confirm(clock: Clock, ids: IdGenerator, trace: EventTraceContext): void {
  <span class="tok-keyword">if</span> (<span class="tok-keyword">this</span>.status !== <span class="tok-string">'DRAFT'</span>) {
    <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'INVALID_TRANSITION'</span>, <span class="tok-string">&#96;Only DRAFT bookings can be confirmed, got &#36;{this.status}&#96;</span>);
  }
  <span class="tok-keyword">if</span> (<span class="tok-keyword">this</span>.paidDeposit.isLessThan(<span class="tok-keyword">this</span>.requiredDeposit)) {
    <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'INSUFFICIENT_DEPOSIT'</span>, <span class="tok-string">'Deposit shortfall'</span>);
  }

  <span class="tok-keyword">this</span>.status = <span class="tok-string">'CONFIRMED'</span>;
  <span class="tok-keyword">const</span> nextVersion = <span class="tok-keyword">this</span>.version + 1;

  <span class="tok-comment">// Chỉ ghi nhận vào bộ đệm — TUYỆT ĐỐI KHÔNG phát I/O bên trong Aggregate Root!</span>
  <span class="tok-keyword">this</span>.pendingEvents.push(
    createLabBookingConfirmed({
      eventId: ids.nextEventId(),
      aggregateId: <span class="tok-keyword">this</span>.id.value,
      aggregateVersion: nextVersion,
      occurredAt: clock.nowIso(),
      trace,
      studentId: <span class="tok-keyword">this</span>.studentId.value,
      roomCode: <span class="tok-keyword">this</span>.roomCode.value,
      slotStartIso: <span class="tok-keyword">new</span> Date(<span class="tok-keyword">this</span>.slot.startMs).toISOString(),
      slotEndIso: <span class="tok-keyword">new</span> Date(<span class="tok-keyword">this</span>.slot.endMs).toISOString(),
      paidDepositMinor: <span class="tok-keyword">this</span>.paidDeposit.amountMinor,
      items: <span class="tok-keyword">this</span>.lines.map((l) =&gt; ({ assetId: l.assetId.value, quantity: l.getQuantity() })),
    })
  );
}

pullDomainEvents(): ReadonlyArray&lt;LabDomainEvent&gt; {
  <span class="tok-keyword">const</span> drained = Object.freeze([...<span class="tok-keyword">this</span>.pendingEvents]);
  <span class="tok-keyword">this</span>.pendingEvents.length = 0; <span class="tok-comment">// rút một lần để chống phát trùng</span>
  <span class="tok-keyword">return</span> drained;
}</code></pre>

<p><strong>Chọn giữa 3 thời điểm phát — mỗi lựa chọn có một ranh giới kiến trúc rạch ròi:</strong></p>

<p><em>Lưu ý cho người dùng Node.js:</em> Bản thân Node.js <strong>không có sẵn API <code>TransactionPhase</code></strong>. Lớp <code>InProcessTransactionalEventBus</code> trong bài tự dựng lại khái niệm <code>BEFORE_COMMIT</code> / <code>AFTER_COMMIT</code> / <code>AFTER_ROLLBACK</code> của Spring để dạy — trong ứng dụng Node.js thực tế bạn tự đấu nối đúng vòng đời này bên trong <code>UnitOfWork</code> hoặc lớp bọc giao dịch của ORM.</p>

<table>
  <thead>
    <tr>
      <th>Thời điểm phát</th>
      <th>Chạy cùng TX CSDL?</th>
      <th>Bị sự kiện ma khi rollback?</th>
      <th>Sống sót khi tiến trình chết ngay sau COMMIT?</th>
      <th>Trường hợp dùng hợp lệ trong LabFlow AI</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Phát sớm trước khi lưu/commit (Eager emit)</strong></td>
      <td>Có (chưa commit)</td>
      <td><strong>CÓ (Lỗi nghiêm trọng!)</strong></td>
      <td>Không</td>
      <td><strong>TUYỆT ĐỐI KHÔNG dùng</strong> cho tác vụ phụ hay phản ứng sang Aggregate khác.</td>
    </tr>
    <tr>
      <td><strong><code>BEFORE_COMMIT</code> (Cùng TX)</strong></td>
      <td><strong>Có (Nguyên tử)</strong></td>
      <td><strong>Không</strong> (rollback cùng nhau)</td>
      <td><strong>Có</strong> (đã ghi xuống đĩa trong cùng TX!)</td>
      <td>Ghi <code>domain_audit_log</code>, ghi <code>outbox_events</code> (cầu nối sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a>), hoặc cập nhật projection nhỏ cùng CSDL. <strong>CẤM</strong> gọi SMTP/HTTP/Redis!</td>
    </tr>
    <tr>
      <td><strong><code>AFTER_COMMIT</code> (Trong tiến trình)</strong></td>
      <td>Không (đã nhả khoá)</td>
      <td><strong>Không</strong> (không chạy khi rollback)</td>
      <td><strong>KHÔNG!</strong> (Mất sạch nếu Node/JVM bị <code>SIGKILL</code> trong khoảng 1–5 ms sau commit)</td>
      <td>Xoá cache kiểu nỗ lực tối đa (best-effort), ghi metric, thông báo UI không trọng yếu, hoặc listener trong-context ở bản MVP chấp nhận xác suất mất nhỏ — hoặc đi kèm Outbox ở <code>BEFORE_COMMIT</code> khi không được phép mất!</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Vách đá thật sự của <code>AFTER_COMMIT</code> trong bộ nhớ:</strong> Hãy nhìn kỹ dòng 3 trong bảng trên! Phát <em>sau</em> khi commit giải quyết trọn vẹn lỗi email ma khi rollback và ngăn SMTP chết làm hỏng phiếu đặt phòng — <strong>nhưng nó KHÔNG giải quyết trường hợp tiến trình bị giết đột ngột (<code>Exit 137</code> / OOM kill / VPS khởi động lại) đúng 2 mili-giây sau SQL <code>COMMIT</code> trước khi listener <code>AFTER_COMMIT</code> kịp chạy xong</strong>. Nếu mất một sự kiện chỉ hơi khó chịu (bộ đếm dashboard lệch cho tới lần tải sau), <code>AFTER_COMMIT</code> trong tiến trình rất gọn và hợp lý. Còn nếu mất sự kiện làm lệch tồn kho thiết bị, mất biên lai tiền cọc hoặc quên báo cho Bounded Context khác, bạn BẮT BUỘC phải ghi sự kiện vào bảng <strong>Outbox ở pha <code>BEFORE_COMMIT</code></strong> để bộ relay nền kéo gửi lại sau khi khởi động lại (<a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vòng lặp sự kiện vô tận (<code>A → B → A</code>) và chuỗi dây chuyền ẩn.</strong> Giả sử Listener 1 phản ứng với <code>LabBookingConfirmed</code> bằng cách cập nhật <code>EquipmentStock</code>, sinh ra <code>EquipmentReservedForBooking</code>. Sáu tháng sau, đồng nghiệp khác thêm Listener 2 nghe <code>EquipmentReservedForBooking</code> rồi nạp lại <code>LabBooking</code> và vô tình kích hoạt lại sự kiện xác nhận — lập tức đánh sập tiến trình Node bằng <code>Maximum call stack size exceeded</code>! <strong>Cách tránh:</strong> Luôn truyền tiếp <code>correlationId</code> và <code>causationId</code>, áp trần cứng <code>MAX_DISPATCH_DEPTH</code> trên bus trong tiến trình (đã chứng minh ở Demo 2 Bước 4), và vẽ chuỗi chính sách (policy chain) trên bảng EventStorming trước khi nối dây listener.</p></div>

<h3>3. Bên Spring Boot &amp; Java 21: <code>ApplicationEvent</code>, <code>@TransactionalEventListener</code> và cái bẫy <code>REQUIRES_NEW</code></h3>
<p>Sang hệ sinh thái Java 21 và Spring Boot, toàn bộ kiến trúc DDD chiến thuật vừa học khớp gọn vào hạ tầng sự kiện có sẵn của Spring — mà <em>không</em> làm bẩn tầng miền Hexagonal thuần (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-3-spring-hexagonal">Bài 5.3</a>):</p>
<ul>
  <li><strong>Không cần kế thừa <code>ApplicationEvent</code>:</strong> Từ Spring Framework 4.2, <code>ApplicationEventPublisher.publishEvent(Object)</code> nhận bất kỳ đối tượng Java thuần (POJO) nào. Bạn định nghĩa Domain Event trong <code>domain/</code> bằng <strong>Java 21 <code>sealed interface</code> + <code>record</code> bất biến</strong> — không một dòng import Spring!</li>
  <li><strong><code>pullDomainEvents()</code> vs. <code>AbstractAggregateRoot</code> của Spring Data:</strong> Spring Data JPA có lớp tiện ích <code>AbstractAggregateRoot&lt;T&gt;</code> (<code>registerEvent()</code> + <code>@DomainEvents</code> + <code>@AfterDomainEventPublication</code>) tự động phát sự kiện khi gọi <code>jpaRepository.save(entity)</code>. Cách này tiện trong dịch vụ CRUD dính JPA đơn giản, <em>nhưng</em> kế thừa <code>AbstractAggregateRoot</code> buộc lớp miền phụ thuộc vào <code>org.springframework.data.domain</code>. Với kiến trúc Hexagonal của LabFlow (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">ADR-0044</a>), <code>LabBooking</code> thuần dùng <code>pullDomainEvents()</code>, còn Application Service (hoặc Repository Adapter) đẩy từng sự kiện qua cổng <code>DomainEventPublisher</code> không dính framework được nối với <code>ApplicationEventPublisher</code> của Spring.</li>
  <li><strong>Hành vi mặc định của <code>publishEvent()</code> và <code>@EventListener</code> thường:</strong> Mặc định, Spring phát sự kiện <strong>đồng bộ, chạy trên cùng luồng (thread) và bên trong cùng giao dịch đang mở của bên gọi</strong>. Nếu một <code>@EventListener</code> thường ném lỗi không được bắt, ngoại lệ sẽ nổi thẳng ngược lên cho bên gọi và làm rollback chung toàn bộ giao dịch — đó chính là lý do bạn cần <code>@TransactionalEventListener</code> để hoãn tới pha <code>AFTER_COMMIT</code>, hoặc <code>@Async</code> để tách các tác vụ chậm (như SMTP) khỏi luồng HTTP.</li>
  <li><strong>Bốn pha của <code>@TransactionalEventListener</code>:</strong> Enum <code>TransactionPhase</code> của Spring cho bạn kiểm soát chính xác mốc đồng bộ hoá giao dịch:</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">BEFORE_COMMIT</span><span class="lz-v">Chạy <strong>bên trong</strong> giao dịch đang mở ngay trước SQL <code>COMMIT</code>. Tối ưu để ghi <code>domain_audit_log</code> hoặc <code>outbox_events</code> nguyên tử. Mọi runtime exception ném ra sẽ rollback toàn bộ giao dịch.</span></div>
  <div class="lz-layer"><span class="lz-k">AFTER_COMMIT (mặc định)</span><span class="lz-v">Chỉ chạy <strong>sau khi</strong> SQL <code>COMMIT</code> thành công. Không có sự kiện ma khi rollback. <strong>CỰC KỲ QUAN TRỌNG:</strong> giao dịch gốc ĐÃ commit rồi — mọi lệnh ghi CSDL trong pha này BẮT BUỘC phải có <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code>!</span></div>
  <div class="lz-layer"><span class="lz-k">AFTER_ROLLBACK</span><span class="lz-v">Chỉ chạy <strong>khi</strong> giao dịch bị rollback. Rất hợp cho metric đếm lỗi, cảnh báo hoặc dọn tệp tạm.</span></div>
  <div class="lz-layer"><span class="lz-k">AFTER_COMPLETION</span><span class="lz-v">Chạy sau cả commit LẪN rollback (giống khối <code>finally</code>). Ít dùng cho nghiệp vụ, chủ yếu để giải phóng tài nguyên.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ghi CSDL trong <code>@TransactionalEventListener(phase = AFTER_COMMIT)</code> mà thiếu <code>REQUIRES_NEW</code> (mất ghi âm thầm vs. lỗi khởi động từ Spring 6.1+)!</strong> Khi <code>AFTER_COMMIT</code> kích hoạt, giao dịch ngoài đã <em>commit xong</em>, nhưng ngữ cảnh đồng bộ hoá giao dịch của nó vẫn còn gắn trên luồng hiện tại. <strong>Trước Spring Framework 6.1 (Spring Boot &lt; 3.2)</strong> khi gắn <code>@Transactional</code> mặc định (<code>Propagation.REQUIRED</code>), <strong>hoặc ở mọi phiên bản Spring khi listener không có <code>@Transactional</code> mà gọi <code>repository.save()</code></strong> (vì <code>save()</code> của Spring Data JPA dùng mặc định <code>REQUIRED</code>), lệnh ghi sẽ ghép vào ngữ cảnh giao dịch đã chốt đó và <strong>âm thầm bị mất mà không ném ngoại lệ nào</strong>. <strong>Từ Spring Framework 6.1 (Spring Boot 3.2+) trở đi</strong>, gắn <code>@TransactionalEventListener(AFTER_COMMIT)</code> kèm <code>@Transactional</code> mà không phải <code>REQUIRES_NEW</code> hoặc <code>NOT_SUPPORTED</code> sẽ bị từ chối ngay lúc khởi động như một lỗi cấu hình (không còn là lỗi âm thầm — nhưng listener không có <code>@Transactional</code> gọi <code>repository.save()</code> vẫn mất ghi âm thầm!). <strong>Cách tránh:</strong> Luôn ghép listener <code>AFTER_COMMIT</code> có ghi CSDL với <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> (hoặc chạy sang luồng mới bằng <code>@Async</code> + <code>@Transactional</code>, hay dùng <strong><code>@ApplicationModuleListener</code> của Spring Modulith</strong> — annotation gộp sẵn <code>@Async</code> + <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> + <code>@TransactionalEventListener</code> và đi kèm Event Publication Registry lưu bền vững). Ngoài ra hãy nhớ: nếu gọi <code>publishEvent()</code> khi KHÔNG có giao dịch nào đang mở, <code>@TransactionalEventListener</code> sẽ âm thầm bỏ qua trừ khi bạn đặt <code>fallbackExecution = true</code>!</p></div>

<p>Dưới đây là cách đấu nối chuẩn bên Spring Boot cho LabFlow AI (<em>đoạn này không chạy trong bài — cần Maven/Gradle kèm Spring Boot &amp; Spring Data JPA; Demo 5 bên dưới là một chương trình Java 21 thuần tự mô phỏng — không dùng Spring Framework thật — để minh hoạ pha <code>BEFORE_COMMIT</code>, <code>AFTER_COMMIT + REQUIRES_NEW</code> so với hành vi mất ghi trước Spring 6.1 / khi gọi <code>repository.save()</code> không có <code>@Transactional</code>, và <code>AFTER_ROLLBACK</code>, song song với giao dịch <code>node:sqlite</code> thật ở Demo 2</em>):</p>

<pre><code class="language-java"><span class="tok-comment">// Mã đấu nối Spring Boot minh hoạ (cần Spring Framework + Spring Data JPA — KHÔNG chạy trong sandbox)</span>
<span class="tok-comment">// 1. Record sự kiện thuần trong domain/: KHÔNG có import Spring!</span>
<span class="tok-keyword">public sealed interface</span> LabDomainEvent <span class="tok-keyword">permits</span> LabBookingConfirmed, LabBookingCancelled {}

<span class="tok-keyword">public record</span> LabBookingConfirmed(
    String eventId, String bookingId, String studentId, String roomCode,
    <span class="tok-keyword">long</span> paidDepositMinor, Instant occurredAt, String correlationId, String causationId
) <span class="tok-keyword">implements</span> LabDomainEvent {}

<span class="tok-comment">// 2. Application Service: lưu Aggregate trước, rồi rút &amp; phát qua ApplicationEventPublisher</span>
@Service
<span class="tok-keyword">public class</span> ConfirmLabBookingUseCase {
    <span class="tok-keyword">private final</span> LabBookingRepository bookingRepo;
    <span class="tok-keyword">private final</span> ApplicationEventPublisher publisher;
    <span class="tok-keyword">private final</span> IdGenerator idGenerator;

    @Transactional
    <span class="tok-keyword">public void</span> execute(BookingId id, StudentId actor, Clock clock, EventTraceContext trace) {
        LabBooking booking = bookingRepo.findById(id).orElseThrow();
        booking.confirm(clock, idGenerator, trace);
        bookingRepo.save(booking);
        booking.pullDomainEvents().forEach(publisher::publishEvent); <span class="tok-comment">// xếp hàng theo pha TX</span>
    }
}

<span class="tok-comment">// 3. Listener khai báo tường minh TransactionPhase &amp; REQUIRES_NEW</span>
@Component
<span class="tok-keyword">public class</span> BookingConfirmedListeners {
    <span class="tok-comment">// Nguyên tử cùng TX của LabBooking: ghi outbox/audit TRƯỚC SQL COMMIT</span>
    @TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT)
    <span class="tok-keyword">public void</span> writeOutboxAndAudit(LabBookingConfirmed event) {
        outboxRepo.enqueue(event);
    }

    <span class="tok-comment">// BẮT BUỘC dùng REQUIRES_NEW để lệnh ghi EquipmentStock commit trong một TX MỚI!</span>
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    <span class="tok-keyword">public void</span> reserveEquipmentStock(LabBookingConfirmed event) {
        <span class="tok-keyword">if</span> (!processedEvents.tryMark(event.eventId(), <span class="tok-string">"equipment-stock-reserver"</span>)) <span class="tok-keyword">return</span>;
        stockService.reserveFor(event);
    }

    <span class="tok-comment">// Chỉ chạy sau commit; @Async giữ SMTP chậm ra khỏi luồng HTTP</span>
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    <span class="tok-keyword">public void</span> sendQrEmail(LabBookingConfirmed event) {
        emailPort.sendBookingConfirmedQr(event);
    }
}</code></pre>

<h3>4. "Nếu… thì sao?" và Góc kẻ xấu: email ma, khoảng trống khi sập máy, phát lại sự kiện và rò rỉ PII</h3>
<p>Trước khi chạy mã thật, hãy ép thiết kế của bạn qua những sự cố production có thật và các kịch bản tấn công:</p>

<div class="note-ct"><p><strong>Tình huống thật từ <code>cuongthai.com</code> nối thẳng với Domain Event:</strong></p>
<ul>
  <li><strong>Sự cố 10/10/2026 (tác vụ phụ không bọc hộp cát ở dev/test):</strong> Chạy test/dev trên máy cá nhân với khoá R2 và SMTP thật đã để lại 98 tệp rác trên bucket production (phải dọn tay) và một lượt chạy tự động đã bắn email báo cáo thật ra ngoài, gây hàng chục thư bị trả về tới địa chỉ giả. Cách sửa là dựng hộp cát (sandbox) tự bật cho lưu trữ + email ngoài production. Hãy thấy Domain Event làm việc này gọn cỡ nào: khi <code>NODE_ENV !== 'production'</code>, điểm ghép phụ thuộc (composition root) chỉ cần gắn <code>SandboxEmailListener</code> thay cho <code>SmtpEmailListener</code> mà không sửa một dòng nào trong luồng miền!</li>
  <li><strong>Cloudflare cắt request quá ~100–125 giây (lỗi 524):</strong> Trên <code>cuongthai.com</code>, Cloudflare ngắt mọi HTTP request treo quá ~100–125 giây. Nếu bạn gắn một listener <code>AFTER_COMMIT</code> đồng bộ chạy nặng (vd xuất PDF biên bản an toàn lab hoặc gọi LLM tóm tắt) ngay trên luồng HTTP, sinh viên sẽ ăn lỗi HTTP 524 dù phiếu đặt phòng đã commit xong! Giữ listener đồng bộ trong tiến trình thật nhanh (vài mili-giây); việc chạy lâu đẩy sang worker nền qua Outbox.</li>
</ul></div>

<p><strong>Năm kịch bản "Nếu… thì sao?" mọi lập trình viên backend phải trả lời rành mạch:</strong></p>
<ol>
  <li><strong>Nếu SQL <code>COMMIT</code> thất bại sau khi <code>booking.confirm()</code> đã chạy?</strong> Vì sự kiện được gom trong <code>LabBooking</code> và chỉ phát ở <code>AFTER_COMMIT</code>, không có listener hậu-commit nào chạy. Lệnh ghi ở <code>BEFORE_COMMIT</code> (Audit + Outbox) rollback cùng SQLite/PostgreSQL, còn <code>AFTER_ROLLBACK</code> tăng bộ đếm metric rollback.</li>
  <li><strong>Nếu listener gửi email ở <code>AFTER_COMMIT</code> ném ngoại lệ (SMTP chết)?</strong> Không bao giờ để lỗi của một listener hậu-commit văng ra làm gãy các listener anh em hoặc trả HTTP 500 cho một phiếu đã <code>CONFIRMED</code> trong CSDL! Bọc từng lời gọi listener bằng <code>try/catch</code> cô lập + ghi log lỗi có cấu trúc (chứng minh ở Demo 1 Ca B2 &amp; Demo 4 Test 5).</li>
  <li><strong>Nếu listener <code>AFTER_COMMIT</code> cập nhật <code>EquipmentStock</code> bị lỗi?</strong> Cô lập và ghi log giúp không làm sập luồng, <em>nhưng</em> để lại phiếu <code>LabBooking</code> ở trạng thái <code>CONFIRMED</code> mà kho chưa hề được giữ — tức nhất quán đang dở dang do cập nhật hai Aggregate độc lập chỉ cho <strong>nhất quán sau cùng (eventual consistency)</strong>. Khi giữ kho là bắt buộc, tuyệt đối không chỉ cô lập lỗi rồi bỏ qua: hãy đưa sự kiện vào bảng <code>outbox_events</code> ở <code>BEFORE_COMMIT</code> để consumer idempotent thử lại (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a>), và nếu kho thật sự hết máy thì chạy <strong>hành động bù trừ (compensating action)</strong> huỷ phiếu đặt phòng và hoàn cọc (mẫu Saga, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Bài 9.2</a>).</li>
  <li><strong>Nếu tiến trình bị giết (<code>SIGKILL</code> / <code>Exit 137</code>) đúng 2 ms sau <code>COMMIT</code>?</strong> Mọi listener <code>AFTER_COMMIT</code> chỉ nằm trong RAM đều biến mất vĩnh viễn. Đó là lý do listener <code>BEFORE_COMMIT</code> của LabFlow đồng thời lưu các sự kiện trọng yếu vào bảng <code>outbox_events</code> — sẵn sàng cho bộ relay ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a>.</li>
  <li><strong>Nếu Listener A sửa ngầm đối tượng sự kiện trước khi Listener B kịp đọc?</strong> Đóng băng sâu sự kiện bằng <code>Object.freeze</code> (hoặc <code>record</code> + <code>List.copyOf</code> bên Java) bảo đảm mọi hành vi sửa trộm đều ném <code>TypeError</code> / <code>UnsupportedOperationException</code> ngay lập tức.</li>
</ol>

<p><strong>Góc kẻ xấu — Phát lại sự kiện (Event Replay), Rò rỉ PII và Giả mạo sự kiện:</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đòn 1 · Replay</span><span class="lz-t">Giao trùng sự kiện hút cạn kho thiết bị</span><span class="lz-d">Kẻ tấn công (hoặc cơ chế retry lỗi / hàng đợi nội bộ bị chiếm quyền) phát lại đúng sự kiện <code>LabBookingConfirmed</code> (đặt 2 máy hiện sóng) 5 lần liên tiếp. Không có chống trùng (idempotency), <code>EquipmentStock</code> giữ kho trùng lặp cho cùng một phiếu, nhanh chóng chạm và vượt trần 5 đơn vị của phòng lab — tấn công từ chối dịch vụ khiến các sinh viên FPTU khác không thể đặt máy! <strong>Cách phòng:</strong> Khoá chính duy nhất <code>PRIMARY KEY (event_id, consumer_name)</code> trong bảng <code>processed_events</code> kiểm ngay trong giao dịch của consumer (Demo 2 Bước 3).</span></div>
  <div class="lz-step"><span class="lz-k">Đòn 2 · Rò rỉ PII</span><span class="lz-t">Bí mật đổ tràn vào kho log tập trung</span><span class="lz-d">Dev cẩu thả chép cả đối tượng <code>User</code> (số điện thoại, CCCD, mật khẩu băm, token xác thực) vào Domain Event. Listener Audit nghe dấu sao <code>*</code> chuyển nó thành JSON đẩy lên Elasticsearch/tệp log nơi nhân viên hỗ trợ đọc được. <strong>Cách phòng:</strong> Hợp đồng sự kiện tối giản theo nguyên tắc đặc quyền tối thiểu — chỉ mang ID và sự thật miền, tuyệt đối không mang thông tin đăng nhập hay PII thừa.</span></div>
  <div class="lz-step"><span class="lz-k">Đòn 3 · Giả mạo</span><span class="lz-t">Client tự chế Domain Event nội bộ</span><span class="lz-d">Một webhook chung hoặc endpoint debug nhận JSON thô <code>{"eventName":"LabBookingConfirmed"}</code> từ bên ngoài rồi đẩy thẳng vào bus nội bộ, đi vòng qua bước kiểm tiền cọc. <strong>Cách phòng:</strong> Chỉ Aggregate Root trong <code>domain/</code> mới được khởi tạo Domain Event; mọi đầu vào HTTP/webhook bên ngoài luôn phải đi vào như một <strong>Command</strong> đã kiểm hợp lệ qua Application Service.</span></div>
</div>

<h3>5. Chạy thử từng bước bằng TypeScript/Node.js, <code>node:sqlite</code> và OpenJDK 21 (mã chạy thật)</h3>
<p>Toàn bộ mã bên dưới nằm trong <code>chay/swarch-7-4-domain-event/</code> và chạy trực tiếp không cần <code>npm install</code>. Mọi output bên dưới được đo và chụp thật trên máy soạn (<strong>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</strong> — thời gian chạy trên máy bạn sẽ khác). Lưu ý cho bạn dùng Node 22 LTS: Node chạy thẳng tệp <code>.ts</code> mặc định từ bản 22.18 / 23.6 (bản 22 cũ hơn thêm cờ <code>node --experimental-strip-types …</code>); mô-đun có sẵn <code>node:sqlite</code> không cần cờ từ Node 22.13 / 23.4.</p>

<p><strong>Nhìn cấu trúc dòng sự kiện của LabFlow AI bên trong Bounded Context <code>LabBooking</code>:</strong></p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>src/domain/</code> (Lõi thuần — 0 import hạ tầng)</div><div class="lz-nsub"><code>LabBooking</code> &amp; <code>EquipmentStock</code> ghi nhận các sự kiện quá khứ đã đóng băng (<code>LabBookingConfirmed</code>, <code>LabBookingCancelled</code>, <code>EquipmentReservedForBooking</code>) và mở hàm rút một lần <code>pullDomainEvents()</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>src/application/</code> (Use Case mỏng + Bus theo giao dịch)</div><div class="lz-nsub"><code>ConfirmLabBookingUseCase</code> lưu <code>LabBooking</code> rồi xếp hàng sự kiện đã rút lên <code>UnitOfWork</code>. <code>InProcessTransactionalEventBus</code> điều phối <code>BEFORE_COMMIT</code>, <code>AFTER_COMMIT</code> có cô lập lỗi, <code>AFTER_ROLLBACK</code> và chốt <code>MAX_DISPATCH_DEPTH = 5</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>src/infrastructure/sqlite-persistence.ts</code> (<code>node:sqlite</code>)</div><div class="lz-nsub"><code>SqliteUnitOfWork</code> chạy thật <code>BEGIN IMMEDIATE</code> / <code>COMMIT</code> / <code>ROLLBACK</code> trên 6 bảng: <code>lab_bookings</code>, <code>lab_booking_lines</code>, <code>equipment_stocks</code>, <code>domain_audit_log</code>, <code>outbox_events</code> và <code>processed_events</code>.</div></div></div>
</div>

<h4>Demo 1 — Tận mắt thấy lỗi email ma xảy ra, rồi sửa triệt để bằng <code>AFTER_COMMIT</code></h4>
<p>Chạy Demo 1 để so trực tiếp <code>EventEmitter</code> phát sớm ngây thơ (Phần A) với mẫu Collect-then-Dispatch <code>AFTER_COMMIT</code> có cô lập lỗi listener (Phần B):</p>
<pre><code class="language-bash">node chay/swarch-7-4-domain-event/01-eager-emit-bug-vs-after-commit.ts</code></pre>
<div class="out">=== PART A: NAIVE EAGER EventEmitter (EMIT BEFORE DB COMMIT) ===
[A1] TX failed: DB_UNIQUE_CONSTRAINT_FAILED -&gt; ROLLBACK
[A1] DB status=DRAFT | sentEmails=1 (QR_EMAIL:BKG-20261216-0001-&gt;SE180412) -&gt; GHOST EMAIL BUG!
[A2] SMTP crashed TX: SMTP_TIMEOUT_504 -&gt; DB rolled back to DRAFT

=== PART B: AGGREGATE COLLECT + AFTER_COMMIT DISPATCH ===
[B1] TX failed: DB_UNIQUE_CONSTRAINT_FAILED -&gt; ROLLBACK
[B1] DB status=DRAFT | sentEmails=0 | stockReservations=0 | rollbackLogs=ROLLBACK_METRIC:BKG-20261216-0001:LabBookingConfirmed
[B2] DB status=CONFIRMED | stockReservations=RESERVE:BKG-20261216-0002:items=1 | sentEmails=0 | isolatedFailures=1 (EmailQrListener: SMTP_TIMEOUT_504)</div>

<p>Đặt bốn ca này cạnh nhau mà đọc:</p>
<ul>
  <li><strong>[A1] vs. [B1]:</strong> Cùng một lỗi rollback CSDL, <code>EventEmitter</code> ngây thơ đã kịp bắn ra 1 email mã QR ma cho phiếu đang <code>DRAFT</code>; còn Collect-then-Dispatch gửi <strong>0 email</strong>, giữ <strong>0 kho</strong> và kích hoạt sạch sẽ metric <code>AFTER_ROLLBACK</code>.</li>
  <li><strong>[A2] vs. [B2]:</strong> Khi SMTP hết giờ (<code>SMTP_TIMEOUT_504</code>), <code>EventEmitter</code> ngây thơ kéo luôn phiếu đặt phòng hợp lệ rollback về <code>DRAFT</code>; còn Collect-then-Dispatch vẫn giữ phiếu <code>CONFIRMED</code>, vẫn chạy trọn listener anh em <code>StockReserveListener</code> và cô lập lỗi SMTP vào <code>isolatedFailures=1</code>.</li>
</ul>

<h4>Demo 2 — Các pha giao dịch thật trên <code>node:sqlite</code>, chuỗi nhân quả, chống replay &amp; chặn vòng lặp vô tận</h4>
<p>Xem cách <code>SqliteUnitOfWork</code> điều phối vòng đời giao dịch SQLite thật trong <code>src/infrastructure/sqlite-persistence.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-7-4-domain-event/src/infrastructure/sqlite-persistence.ts (trích đoạn)</span>
runInTransaction&lt;T&gt;(work: (tx: TransactionContext) =&gt; T): T {
  <span class="tok-keyword">const</span> staged: LabDomainEvent[] = [];
  <span class="tok-keyword">const</span> tx: TransactionContext = {
    stageEvents(events) { staged.push(...events); },
  };

  <span class="tok-keyword">this</span>.db.exec(<span class="tok-string">'BEGIN IMMEDIATE'</span>);
  <span class="tok-keyword">let</span> result: T;
  <span class="tok-keyword">try</span> {
    result = work(tx);
    <span class="tok-keyword">if</span> (staged.length &gt; 0) {
      <span class="tok-keyword">this</span>.eventBus.dispatchBeforeCommit(staged); <span class="tok-comment">// cùng TX: Audit + Outbox</span>
    }
    <span class="tok-keyword">this</span>.db.exec(<span class="tok-string">'COMMIT'</span>);
  } <span class="tok-keyword">catch</span> (err) {
    <span class="tok-keyword">this</span>.db.exec(<span class="tok-string">'ROLLBACK'</span>);
    <span class="tok-keyword">if</span> (staged.length &gt; 0) <span class="tok-keyword">this</span>.eventBus.dispatchAfterRollback(staged);
    <span class="tok-keyword">throw</span> err;
  }

  <span class="tok-keyword">if</span> (staged.length &gt; 0) {
    <span class="tok-keyword">this</span>.eventBus.dispatchAfterCommit(staged); <span class="tok-comment">// chỉ chạy sau COMMIT!</span>
  }
  <span class="tok-keyword">return</span> result;
}</code></pre>

<p>Giờ chạy Demo 2 và quan sát đủ bốn kịch bản thực thi trên các bảng SQLite thật:</p>
<pre><code class="language-bash">node chay/swarch-7-4-domain-event/02-sqlite-tx-phases-and-idempotency.ts</code></pre>
<div class="out">=== STEP 1: HAPPY PATH (BEFORE_COMMIT AUDIT+OUTBOX -&gt; COMMIT -&gt; AFTER_COMMIT STOCK+EMAIL) ===
Confirmed BKG-20261216-0001 v=2 | auditRows=2 | outboxRows=1 | stockReserved=2/5 | emailsSent=1
  audit -&gt; EVT-SQL-0001 LabBookingConfirmed (corr=req-001, cause=cmd-confirm-001)
  audit -&gt; EVT-SQL-0002 EquipmentReservedForBooking (corr=req-001, cause=EVT-SQL-0001)

=== STEP 2: BEFORE_COMMIT FAILURE -&gt; FULL SQLITE ROLLBACK (0 GHOST EFFECTS) ===
Caught rollback error: [AUDIT_QUOTA_EXCEEDED] Simulated BEFORE_COMMIT failure for BKG-20261216-0002
BKG-0002 status=DRAFT v=1 | auditRows=2 | outboxRows=1 | stockReserved=2/5 | emailsSent=1 | rollbackTelemetry=ABORTED:LabBookingConfirmed:BKG-20261216-0002

=== STEP 3: EVENT REPLAY ATTACK (DUPLICATE eventId BLOCKED BY processed_events) ===
Replay #1=DUPLICATE_EVENT_IGNORED | Replay #2=DUPLICATE_EVENT_IGNORED | stockReserved=2/5 (unchanged!) | processedRows=1

=== STEP 4: INFINITE EVENT LOOP GUARD (MAX_DISPATCH_DEPTH=5) ===
Loop stopped cleanly after 5 nested dispatches: [EVENT_DISPATCH_DEPTH_EXCEEDED] Event dispatch depth exceeded limit (5) — possible infinite event loop</div>

<p>Dừng lại ngắm hai chi tiết đắt giá ở output Bước 1! Thứ nhất, vì sao <code>auditRows=2</code>? Vì TX 1 ghi <code>EVT-SQL-0001 LabBookingConfirmed</code> (sinh ra bởi <code>cmd-confirm-001</code>), rồi ở pha <code>AFTER_COMMIT</code>, <code>ReserveStockOnBookingConfirmedHandler</code> mở TX 2 riêng, giữ 2 máy <code>EQ-OSC-01</code> và phát tiếp <code>EVT-SQL-0002 EquipmentReservedForBooking</code> với <code>corr=req-001, cause=EVT-SQL-0001</code> — cho bạn một chuỗi nhân quả trong veo xuyên qua hai giao dịch độc lập! Thứ hai, ở Bước 2, lỗi trong <code>BEFORE_COMMIT</code> đã rollback sạch <code>BKG-20261216-0002</code> về <code>DRAFT v=1</code> với 0 dòng audit thêm, 0 dòng outbox thêm, kho không đổi và 0 email phát sinh.</p>

<h4>Demo 3 — Bộ kiểm kiến trúc CI tự động bắt 4 anti-pattern Domain Event</h4>
<p>Giống như đã khoá luật Aggregate ở Bài 7.2 và luật Repository ở Bài 7.3, ta thêm một fitness function tự động trong CI để không PR nào lọt tên sự kiện mệnh lệnh, trường có thể sửa (mutable), import <code>node:events</code> trong <code>domain/</code> hay lời gọi <code>.emit()</code> sớm (lưu ý: script này dùng regex nhẹ để demo nhanh; lên CI production nên nâng bằng quy tắc AST trên ESLint / <code>ts-morph</code> hoặc ArchUnit bên Java):</p>
<pre><code class="language-bash">node chay/swarch-7-4-domain-event/03-domain-event-fitness-auditor.ts</code></pre>
<div class="out">=== AUDIT TARGET: fixtures/bad-events ===
Verdict: FAIL | violations=4
  - [EVENT_NOT_PAST_TENSE] bad-booking-events.ts: Imperative eventName "SendBookingEmail" — Domain Events must describe past-tense facts (e.g., LabBookingConfirmed)
  - [DOMAIN_IMPORTS_EVENT_BUS] bad-booking-events.ts: Domain file imports EventEmitter/broker SDK directly — record events in Aggregate and pull from Application Service
  - [EVENT_MUTABLE_PAYLOAD] bad-booking-events.ts: Interface SendBookingEmailEvent has mutable property "bookingEntity: Record&lt;string, unknown&gt;;" — all Domain Event fields must be readonly
  - [EAGER_EMIT_IN_AGGREGATE] bad-booking-events.ts: Direct .emit() detected in domain model — risks ghost events before DB COMMIT
=== AUDIT TARGET: src ===
Verdict: PASS | violations=0</div>

<h4>Demo 4 — Bộ test <code>node:test</code> tự động xác minh đủ 8 cam kết của Domain Event</h4>
<p>Hãy xem test sự kiện trên Aggregate thuần chạy nhanh cỡ nào — không cần Docker, không cần Redis, không cần mock SMTP:</p>
<pre><code class="language-bash">node --test chay/swarch-7-4-domain-event/04-domain-events.test.ts</code></pre>
<div class="out">✔ 1. LabBooking.confirm() records a deeply frozen past-tense event with trace metadata (3.488584ms)
✔ 2. pullDomainEvents() drains buffer once so repeated pulls never double-publish (0.537334ms)
✔ 3. Failed invariant check emits zero Domain Events (0.288375ms)
✔ 4. SQLite BEFORE_COMMIT failure rolls back Aggregate, Audit, and Outbox together and skips AFTER_COMMIT (1.911042ms)
✔ 5. AFTER_COMMIT listener exception is isolated and never rolls back committed booking or sibling listeners (0.792292ms)
✔ 6. processed_events table makes EquipmentStock reservation idempotent under replay attacks (2.128583ms)
✔ 7. Infinite event loop is aborted cleanly by MAX_DISPATCH_DEPTH guard (0.162916ms)
✔ 8. LabBooking.cancel() preserves causation trace and flags wasConfirmed accurately (0.20775ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 147.796833</div>

<h4>Demo 5 — Chương trình OpenJDK 21 thuần tự mô phỏng <code>sealed interface</code> + <code>record</code> + lan truyền giao dịch hậu-commit</h4>
<p>Lưu ý: tệp Java 21 độc lập này <strong>không dùng Spring Framework thật</strong> — lớp <code>MiniTxDispatcher</code> chỉ mô phỏng các pha giao dịch của Spring để thấy độ tương phản giữa lệnh ghi trong <code>AFTER_COMMIT</code> không có giao dịch mới (giống <code>REQUIRED</code> trước Spring 6.1 hoặc gọi <code>repository.save()</code> không có <code>@Transactional</code>, làm lệnh ghi bị nuốt mất) với việc mở giao dịch mới (<code>REQUIRES_NEW</code>):</p>
<pre><code class="language-bash">java chay/swarch-7-4-domain-event/05-JavaDomainEventDemo.java</code></pre>
<div class="out">RUN1_COMMITTED_WRITES=[BOOKING_CONFIRMED:CONFIRMED, AUDIT:EVT-JAVA-001, STOCK_REQUIRES_NEW:BKG-20261216-0001]
RUN1_DROPPED_REQUIRED_WRITES=[STOCK_BUGGY_REQUIRED:BKG-20261216-0001]
RUN2_CAUGHT=SQL_COMMIT_FAILED
RUN2_COMMITTED_WRITES_UNCHANGED=[BOOKING_CONFIRMED:CONFIRMED, AUDIT:EVT-JAVA-001, STOCK_REQUIRES_NEW:BKG-20261216-0001]
RUN2_ROLLBACK_NOTICES=[ROLLED_BACK:BKG-20261216-0002]</div>

<h3>6. Đánh đổi kiến trúc &amp; ADR-0045 cho LabFlow AI</h3>
<p>Đừng rắc Domain Event bừa bãi lên mọi lời gọi hàm. Mỗi bus sự kiện đều tăng mức gián tiếp (indirection) — khi bạn bấm <em>Go to Definition</em> (<code>Cmd/Ctrl+Click</code>) vào <code>tx.stageEvents(events)</code>, IDE không thể nhảy thẳng tới bốn listener phía sau. Hãy cân đo đánh đổi thật sòng phẳng:</p>

<table>
  <thead>
    <tr>
      <th>Được gì</th>
      <th>Mất gì (Đánh đổi)</th>
      <th>Khi nào KHÔNG dùng Domain Event</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tách rời các phản ứng bên trong Bounded Context:</strong> Thêm listener gửi email QR, phân tích hay outbox mà KHÔNG phải sửa một dòng nào trong <code>LabBooking</code> hay <code>ConfirmLabBookingUseCase</code>.</td>
      <td><strong>Luồng điều khiển gián tiếp:</strong> Người mới khó lần theo tác vụ phụ bằng đọc mã tĩnh nếu không biết tìm listener trên IDE và đọc log <code>correlationId</code>/<code>causationId</code>.</td>
      <td>Các thao tác CRUD 1-1 đơn giản chỉ có một bên gọi hiển nhiên (vd đổi link ảnh đại diện người dùng hoặc bật/tắt cờ hiển thị câu hỏi FAQ tĩnh) — gọi thẳng hàm đơn giản và dễ đọc hơn nhiều.</td>
    </tr>
    <tr>
      <td><strong>Giữ ranh giới Aggregate gọn (quy tắc Vernon):</strong> <code>LabBooking</code> luôn nhỏ và không bao giờ đụng tới <code>EquipmentStock</code> hay SMTP trong giao dịch của nó.</td>
      <td><strong>Rủi ro cửa sổ sập máy với <code>AFTER_COMMIT</code> thuần trong RAM:</strong> Tiến trình chết ngay sau <code>COMMIT</code> sẽ làm mất các listener trong bộ nhớ nếu không có bảng Outbox ghi ở <code>BEFORE_COMMIT</code>.</td>
      <td>Bất biến tức thời bắt buộc phải đúng ngay trong cùng giao dịch (vd kiểm trần 5 thiết bị hay đủ tiền cọc) — những luật đó phải nằm TRONG chính Aggregate Root, KHÔNG phải trong event listener!</td>
    </tr>
    <tr>
      <td><strong>Test miền không cần mock:</strong> Unit test chỉ cần gọi <code>booking.confirm()</code> rồi kiểm tra mảng trả về từ <code>booking.pullDomainEvents()</code> trong chưa tới 1 ms.</td>
      <td><strong>Kỷ luật thứ tự &amp; chống trùng (idempotency):</strong> Mọi listener có thay đổi dữ liệu đều phải xử lý an toàn khi nhận trùng sự kiện (<code>processed_events</code>).</td>
      <td>Các mối quan tâm cắt ngang thuần kỹ thuật (ghi log HTTP request, gắn header CORS, rate limiting) — hãy dùng middleware/interceptor, đừng dùng Domain Event.</td>
    </tr>
  </tbody>
</table>

<p><strong>Bản ghi quyết định kiến trúc lưu tại <code>chay/swarch-7-4-domain-event/ADR-0045-labflow-domain-events-within-bounded-context.md</code>:</strong></p>
<pre><code class="language-text"># ADR-0045: Domain Events Inside a Bounded Context in LabFlow AI
Status: Accepted | Date: 2026-12-06 | Supersedes: None (Extends ADR-0043 &amp; ADR-0044)

Decision:
1. Past-tense Ubiquitous Language naming (LabBookingConfirmed, LabBookingCancelled)
   with deeply frozen immutable payloads + eventId, aggregateVersion, correlationId, causationId.
   NEVER embed live Aggregate entities, secrets, or unnecessary PII.
2. Aggregate Roots record events in private pendingEvents[] with ZERO event-bus imports;
   Application Services persist first, then drain once via pullDomainEvents().
3. Strict transactional phase split:
   - BEFORE_COMMIT (same DB TX): fast local-DB writes ONLY (domain_audit_log, outbox_events).
   - AFTER_COMMIT: non-transactional side effects (sandboxed email, metrics) with fault isolation,
     and separate-Aggregate updates (EquipmentStock) in a NEW TX (Spring: REQUIRES_NEW); mandatory
     stock updates route via Outbox + idempotent retry (Lesson 9.3) and Saga compensation (Lesson 9.2).
4. All state-mutating listeners enforce idempotency via processed_events(event_id, consumer_name);
   in-process bus enforces MAX_DISPATCH_DEPTH = 5.
5. Internal Domain Events stay private to their Bounded Context; cross-context events are
   translated to slim versioned Published Language Integration Events via Outbox (Lesson 9.3).
6. CI runs automated fitness checks failing builds on imperative names, mutable payloads,
   domain-layer EventEmitter imports, or eager .emit() calls.</code></pre>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Checklist review PR cho tên sự kiện &amp; Ngôn ngữ chung:</strong> Ở nhiều đội backend Node.js/NestJS và Spring Boot (kể cả các công ty outsourcing dự án doanh nghiệp), thông lệ review phổ biến là tech lead chặn ngay các PR đặt tên kiểu <code>UpdateOrderEvent</code> hay <code>TriggerEmailEvent</code>. Thước đo rất đơn giản: <em>"Một Business Analyst đọc tên sự kiện này có nói ngay được cột mốc nghiệp vụ nào vừa xảy ra không?"</em></li>
  <li><strong>Không bao giờ mock giao dịch khi test <code>@TransactionalEventListener</code>:</strong> Một unit test mock <code>ApplicationEventPublisher</code> sẽ chạy xanh 100% ngay cả khi listener <code>AFTER_COMMIT</code> quên <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> rồi gọi <code>repository.save()</code> trực tiếp (âm thầm mất ghi ở mọi bản Spring, hoặc dùng mặc định <code>REQUIRED</code> ở Spring &lt; 6.1) — và mock cũng bỏ qua luôn bước kiểm lỗi cấu hình lúc khởi động của Spring 6.1+! Các đội luôn chạy ít nhất một integration test có CSDL thật (Testcontainers PostgreSQL bên Spring Boot, hoặc SQLite/PostgreSQL thật bên Node) để xác nhận listener thật sự commit sau giao dịch ngoài VÀ im bặt khi rollback.</li>
  <li><strong>Truy vết chuỗi sự kiện bằng <code>correlationId</code> &amp; <code>causationId</code>:</strong> Khi sinh viên báo <em>"Phiếu đã xác nhận mà máy hiện sóng chưa được giữ,"</em> kỹ sư chỉ cần grep log production theo <code>correlationId</code> rồi lần theo cây <code>causationId</code> (<code>cmd-confirm-001 → EVT-SQL-0001 → EVT-SQL-0002</code>) trong vài giây thay vì đoán mò listener nào đã chạy.</li>
  <li><strong>Quy tắc "lên đời" — Sự kiện trong tiến trình vs. Outbox + Broker:</strong> Các đội khởi đầu modular monolith (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>) bằng Domain Event trong tiến trình để đi nhanh. Tới lúc có listener đụng tới tiền bạc, tồn kho hay thông báo ngoài mà mất 1 sự kiện lúc rolling deploy restart là không chấp nhận được, họ chuyển listener đó sang đọc từ bảng Outbox ở pha <code>BEFORE_COMMIT</code> (hoặc Event Publication Registry của Spring Modulith) mà không cần sửa một dòng code nào trong Aggregate!</li>
  <li><strong>Listener bọc hộp cát theo môi trường:</strong> Đúng như bài học 10/10/2026 của <code>cuongthai.com</code>, môi trường staging và test luôn tráo các listener gửi email/SMS/push thật bằng adapter hộp cát/ghi chụp ngay tại composition root của DI.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Vì sao Domain Event nên đặt tên ở thì quá khứ như <code>LabBookingConfirmed</code> thay vì <code>ConfirmLabBooking</code> hay <code>SendConfirmationEmail</code>?"</strong>
    <br /><em>Trả lời mẫu:</em> Một Command (<code>ConfirmLabBooking</code>) là yêu cầu mệnh lệnh có thể bị từ chối; còn Domain Event (<code>LabBookingConfirmed</code>) là sự thật lịch sử bất biến đã thành công trong miền. Đặt tên <code>SendConfirmationEmail</code> làm miền dính chặt vào một tác vụ kỹ thuật — ngày mai Audit và Kho cùng nghe thì tên sự kiện trở nên sai lệch.
    <br /><em>Hỏi đào sâu "vì sao":</em> "Một listener có quyền huỷ hay từ chối Domain Event không?" → Không — lịch sử không thể bị từ chối; nếu bước sau gặp trục trặc (vd hết thiết bị trong kho), hệ thống phải phát một lệnh/sự kiện bù trừ mới (sẽ học kỹ ở phần Saga, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Bài 9.2</a>).
    <br /><em>Lỗi hay gặp:</em> Coi Domain Event như thông báo CRUD chung chung (<code>BookingUpdated</code>) buộc các listener phải tự so sánh cột cũ và cột mới.</li>
  <li><strong>[1–2 năm] "Vì sao không nên phát sự kiện trực tiếp bên trong giao dịch CSDL trước khi <code>COMMIT</code>? Và trong Spring Boot, lỗi gì xảy ra khi bạn ghi CSDL trong <code>@TransactionalEventListener(AFTER_COMMIT)</code>?"</strong>
    <br /><em>Trả lời mẫu:</em> Phát trước khi <code>COMMIT</code> gây ra sự kiện ma nếu giao dịch rollback sau đó, khiến listener đọc phải dữ liệu chưa commit/không tồn tại, và làm lỗi dịch vụ ngoài (như timeout SMTP) kéo rollback luôn phiếu đặt phòng hợp lệ. Ở Spring Boot, <code>AFTER_COMMIT</code> chạy khi giao dịch ngoài đã commit xong nhưng ngữ cảnh đồng bộ hoá vẫn còn gắn trên luồng: trước Spring Framework 6.1 (Boot &lt; 3.2) với <code>@Transactional</code> mặc định (<code>REQUIRED</code>), hoặc ở mọi bản Spring khi listener không có <code>@Transactional</code> mà gọi <code>repository.save()</code>, lệnh ghi ghép vào ngữ cảnh giao dịch đã chốt đó và âm thầm bị mất; còn từ Spring Framework 6.1 (Boot 3.2+) trở đi, gắn <code>@Transactional</code> mà không phải <code>REQUIRES_NEW</code> hoặc <code>NOT_SUPPORTED</code> trên listener <code>AFTER_COMMIT</code> sẽ bị từ chối ngay lúc khởi động như một lỗi cấu hình. Dù ở bản nào, muốn ghi CSDL an toàn bạn phải thêm <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> (hoặc <code>@Async</code> + <code>@Transactional</code>).
    <br /><em>Hỏi đào sâu "vì sao":</em> "Điều gì xảy ra nếu ai đó gọi <code>publishEvent()</code> ngoài mọi hàm <code>@Transactional</code>?" → Mặc định <code>@TransactionalEventListener</code> âm thầm KHÔNG chạy trừ khi đặt <code>fallbackExecution = true</code>.
    <br /><em>Lỗi hay gặp:</em> Tưởng nhầm <code>@TransactionalEventListener</code> tự động mở một giao dịch mới cho listener.</li>
  <li><strong>[2–3 năm] "Nếu <code>AFTER_COMMIT</code> đã chặn được email ma khi rollback, vì sao các đội vẫn cần mẫu Transactional Outbox?"</strong>
    <br /><em>Trả lời mẫu:</em> <code>AFTER_COMMIT</code> giải quyết bài toán rollback, KHÔNG giải quyết cửa sổ sập máy (crash window). Nếu container Node/JVM bị giết (<code>SIGKILL</code> / OOM / restart lúc deploy) đúng vài mili-giây giữa lúc SQL <code>COMMIT</code> xong và lúc listener <code>AFTER_COMMIT</code> trong RAM chạy xong, sự kiện biến mất vĩnh viễn. Ghi sự kiện vào bảng <code>outbox_events</code> ở pha <code>BEFORE_COMMIT</code> (cùng giao dịch CSDL) bảo đảm bền vững trên đĩa; bộ relay phát lại kiểu ít-nhất-một-lần (at-least-once) và consumer idempotent lọc trùng theo <code>eventId</code>.
    <br /><em>Hỏi đào sâu "vì sao":</em> "Làm sao bảo đảm consumer không trừ kho hai lần khi nhận ít-nhất-một-lần?" → Ghi cặp <code>(event_id, consumer_name)</code> có khoá chính duy nhất ngay trong chính giao dịch CSDL của consumer.
    <br /><em>Lỗi hay gặp:</em> Khẳng định <code>@TransactionalEventListener(AFTER_COMMIT)</code> bảo đảm giao tin chắc chắn (guaranteed delivery).</li>
  <li><strong>[3+ năm / Senior] "Có nên bắn thẳng Domain Event nội bộ trong DDD lên Kafka cho các microservice khác tiêu thụ không? Làm sao ngăn vòng lặp sự kiện vô tận?"</strong>
    <br /><em>Trả lời mẫu:</em> Không — Domain Event nội bộ thuộc về mô hình bên trong một Bounded Context và thay đổi nhanh. Bắn thô ra ngoài làm lộ cấu trúc nội bộ và biến mỗi lần refactor thường ngày thành lỗi gãy schema cho đội khác. Thay vào đó, hãy dịch Domain Event nội bộ ngay ở ranh giới thành Integration Event gọn nhẹ có phiên bản (Published Language). Để ngăn vòng lặp vô tận và truy vết chuỗi, luôn truyền <code>correlationId</code> + <code>causationId</code>, áp chốt giới hạn độ sâu phát sự kiện (dispatch-depth guard) trên bus trong tiến trình, và rà sơ đồ chính sách sự kiện khi EventStorming.
    <br /><em>Hỏi đào sâu "vì sao":</em> "Chuyện gì xảy ra nếu một listener nội bộ sửa đối tượng sự kiện?" → Sự kiện phải bất biến (<code>Object.freeze</code> / Java <code>record</code>) và không bao giờ mang tham chiếu Aggregate sống.
    <br /><em>Lỗi hay gặp:</em> Đẩy nguyên JSON của entity JPA/Prisma lên Kafka rồi gọi đó là "domain event".</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy đủ 5 demo nền trên máy bạn</strong> từ thư mục gốc repo: <code>01-eager-emit-bug-vs-after-commit.ts</code>, <code>02-sqlite-tx-phases-and-idempotency.ts</code>, <code>03-domain-event-fitness-auditor.ts</code>, <code>node --test chay/swarch-7-4-domain-event/04-domain-events.test.ts</code>, và <code>05-JavaDomainEventDemo.java</code> (nếu máy có JDK 21).</li>
  <li><strong>Thêm handler hoàn trả kho khi huỷ phiếu:</strong> Trong <code>chay/swarch-7-4-domain-event/src/domain/equipment-stock-aggregate.ts</code>, viết thêm phương thức <code>releaseForBooking(bookingId, quantity)</code> (giữ bất biến <code>reservedUnits</code> không bao giờ tụt dưới 0), sau đó gắn một listener <code>AFTER_COMMIT</code> nghe <code>LabBookingCancelled</code> (chỉ chạy khi <code>event.wasConfirmed === true</code>!) được bảo vệ bởi <code>SqliteProcessedEventStore</code> để phát lại <code>LabBookingCancelled</code> hai lần không hoàn trả kho đúp.</li>
  <li><strong>Cố tình làm bộ kiểm CI báo đỏ:</strong> Tạm thêm một trường mutable <code>note: string;</code> (không có <code>readonly</code>) vào <code>LabBookingConfirmed</code> trong <code>src/domain/domain-event.ts</code>, chạy <code>03-domain-event-fitness-auditor.ts</code> để thấy <code>src</code> lật sang <code>FAIL</code>, rồi sửa lại thành <code>readonly</code>.</li>
  <li><strong>Viết Test #9 trong <code>04-domain-events.test.ts</code>:</strong> Xác minh rằng huỷ một phiếu đã <code>CONFIRMED</code> sẽ trả tồn kho về <code>0/5</code>, trong khi huỷ một phiếu <code>DRAFT</code> (<code>wasConfirmed === false</code>) giữ nguyên kho, và phát lại sự kiện huỷ bị bỏ qua an toàn.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>03-domain-event-fitness-auditor.ts</code> báo <code>src: Verdict: PASS | violations=0</code> VÀ <code>node --test chay/swarch-7-4-domain-event/04-domain-events.test.ts</code> chạy ra <code>tests 9, pass 9, fail 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Domain Event (Sự kiện miền)</span><span class="v">Bản ghi bất biến ở thì quá khứ về một sự thật nghiệp vụ có ý nghĩa đã xảy ra bên trong một Bounded Context (vd <code>LabBookingConfirmed</code>).</span></div>
  <div class="kv"><span class="k">Collect-then-Dispatch (Gom trước — Phát sau / <code>pullDomainEvents</code>)</span><span class="v">Mẫu trong đó Aggregate Root giữ sự kiện trong mảng đệm riêng tư ở RAM, còn Application Service chỉ rút một lần và phát sau khi đã lưu Aggregate.</span></div>
  <div class="kv"><span class="k">Pha <code>BEFORE_COMMIT</code> (Trước khi chốt giao dịch)</span><span class="v">Pha listener chạy trong giao dịch CSDL đang mở ngay trước SQL <code>COMMIT</code>; hợp để ghi Audit và Outbox cục bộ nguyên tử, cấm tuyệt đối I/O mạng ngoài.</span></div>
  <div class="kv"><span class="k">Pha <code>AFTER_COMMIT</code> (Sau khi chốt giao dịch)</span><span class="v">Pha listener chỉ chạy sau khi SQL <code>COMMIT</code> thành công; tránh sự kiện ma khi rollback, nhưng cần <code>REQUIRES_NEW</code> khi ghi CSDL ở Spring và tự nó không sống sót nếu tiến trình chết ngay sau commit.</span></div>
  <div class="kv"><span class="k"><code>Propagation.REQUIRES_NEW</code> (Mở giao dịch mới hoàn toàn)</span><span class="v">Thiết lập giao dịch trong Spring mở một transaction CSDL mới tinh bên trong listener <code>AFTER_COMMIT</code> — tránh mất ghi âm thầm (trước Spring 6.1 hoặc khi gọi <code>repository.save()</code> không có <code>@Transactional</code>) và tránh bị Spring 6.1+ từ chối cấu hình lúc khởi động.</span></div>
  <div class="kv"><span class="k">Integration Event (Sự kiện tích hợp)</span><span class="v">Sự kiện công khai gọn nhẹ có đánh phiên bản (Published Language) được dịch ra từ Domain Event nội bộ để truyền xuyên Bounded Context qua Kafka hoặc RabbitMQ.</span></div>
  <div class="kv"><span class="k">Correlation ID &amp; Causation ID (Mã tương quan &amp; Mã nhân quả)</span><span class="v">Siêu dữ liệu truy vết nối cả chuỗi sự kiện về một request gốc duy nhất (<code>correlationId</code>) và trỏ tới lệnh/sự kiện cha trực tiếp sinh ra nó (<code>causationId</code>).</span></div>
  <div class="kv"><span class="k">Idempotent Consumer (Bên nhận chống trùng / <code>processed_events</code>)</span><span class="v">Listener ghi nhận cặp <code>(event_id, consumer_name)</code> ngay trong giao dịch của nó để dù sự kiện bị giao trùng hay phát lại cũng không tạo tác vụ phụ lần hai.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đặt tên Domain Event nhất quán ở <strong>thì quá khứ theo Ngôn ngữ chung</strong> (<code>LabBookingConfirmed</code>), tuyệt đối không đặt kiểu lệnh mệnh lệnh (<code>ConfirmBooking</code>) hay tác vụ kỹ thuật (<code>SendEmailEvent</code>).</li>
  <li>Giữ sự kiện <strong>bất biến sâu và gọn nhẹ</strong> — chỉ mang ID, kiểu nguyên thuỷ và siêu dữ liệu truy vết (<code>eventId</code>, <code>aggregateVersion</code>, <code>correlationId</code>, <code>causationId</code>), không bao giờ nhét tham chiếu Aggregate sống hay PII nhạy cảm.</li>
  <li><strong>Ghi nhận trong Aggregate, phát sau khi lưu:</strong> Aggregate Root không bao giờ import <code>EventEmitter</code> hay broker; Application Service gọi <code>repo.save()</code> trước rồi rút đúng một lần qua <code>pullDomainEvents()</code>.</li>
  <li>Tách rạch ròi listener theo pha giao dịch: dùng <code>BEFORE_COMMIT</code> chỉ cho lệnh ghi CSDL cục bộ nguyên tử (Audit, Outbox) và <code>AFTER_COMMIT</code> (có cô lập lỗi) cho tác vụ phụ cùng cập nhật Aggregate khác — và ở Spring Boot, LUÔN gắn <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> cho mọi listener <code>AFTER_COMMIT</code> có ghi CSDL.</li>
  <li>Chống đòn phát lại bằng bảng chống trùng <code>processed_events</code>, chặn vòng lặp vô tận bằng giới hạn độ sâu phát sự kiện, và nâng cấp các listener trọng yếu lên <strong>Transactional Outbox</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a>) để sự cố chết tiến trình sau <code>COMMIT</code> không bao giờ làm mất sự kiện.</li>
  <li>Giữ Domain Event nội bộ riêng tư trong Bounded Context của nó; tiếp theo ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Bài 7.5</a> bạn sẽ xử lý mô hình miền thiếu máu, bẫy lazy loading của JPA và khoá lạc quan, trước khi mở rộng sang Kiến trúc hướng sự kiện xuyên dịch vụ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Chương 8</a>.</li>
</ul>

<a class="link-card" href="https://martinfowler.com/articles/201701-event-driven.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler — What do you mean by "Event-Driven"? (2017)</span><span class="lc-sub">Phân loại kiến trúc kinh điển tách bạch Event Notification, Event-Carried State Transfer, Event Sourcing và CQRS — mở đường sang Chương 8.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith — Event Publication Registry &amp; @ApplicationModuleListener</span><span class="lc-sub">Tài liệu chính thức về cách ghép Spring ApplicationEvent với bảng lưu sự kiện bền vững và listener tự bật REQUIRES_NEW.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Pattern: Transactional Outbox</span><span class="lc-sub">Cách ghi bảng Outbox ở pha BEFORE_COMMIT lấp kín cửa sổ mất sự kiện khi tiến trình chết ngay sau commit.</span></span>
</a>
<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🟠</span>
  <span class="lc-body"><span class="lc-title">EventStorming — Khám phá Domain Event ở thì quá khứ</span><span class="lc-sub">Trang chính thức của Alberto Brandolini giải thích cách những thẻ cam sự kiện quá khứ dẫn dắt mô hình DDD chiến thuật và chuỗi chính sách.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API Node.js (node:sqlite, node:test, node:events)</span><span class="lc-sub">Tài liệu chính thức cho giao dịch DatabaseSync, bộ chạy test và EventEmitter có sẵn dùng trong các demo không cần cài gói của bài này.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — The anemic domain model, JPA pitfalls and optimistic locking|||7.5 — Mô hình miền thiếu máu, bẫy JPA và khoá lạc quan",
      slug: "swarch-7-5-anemic-jpa",
      type: "LESSON",
      isFreePreview: true,
      description: "Nhận diện mô hình miền thiếu máu qua dấu hiệu getter/setter khắp nơi, gỡ bẫy lazy loading/OSIV của JPA và ORM phá ranh giới Aggregate, và bảo vệ bất biến xuyên bảng con bằng khoá lạc quan @Version.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · Tactical Domain-Driven Design</span>
<h2>The anemic domain model, JPA/ORM pitfalls, and optimistic locking at the aggregate boundary</h2>
<p class="lead">Across Lessons <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">7.1</a> through <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">7.4</a>, you built a crisp tactical DDD core for LabFlow AI: immutable Value Objects, small Aggregates guarding real business invariants, Aggregate-level Repositories, and past-tense Domain Events. Yet on real projects — whether Spring Boot with JPA/Hibernate or Node.js with Prisma — that clean core quietly erodes within months because of three persistence-driven traps: <strong>the Anemic Domain Model</strong> (getters and setters everywhere), <strong>ORM lazy loading &amp; Open Session In View</strong> shattering Aggregate boundaries, and <strong>misconfigured optimistic locking (<code>@Version</code>)</strong> that misses concurrent child-table writes or collapses under hotspot contention. This lesson exposes every one of those traps with runnable TypeScript/Node.js + <code>node:sqlite</code> + OpenJDK 21 demos, gives you a clean Spring Boot blueprint, and locks down <strong>ADR-0046</strong> before you tackle the Chapter 7 Lab.</p>

<div class="callout ok"><p>↪ <strong>Already covered on this platform</strong> (quick recap — this lesson does NOT re-teach HTTP concurrency headers or basic ORM syntax):</p>
<ul>
  <li><a href="/courses/api-design/learn?lessonSlug=api-5-4-dong-thoi">API Design · Lesson 5.4 — Concurrency: optimistic locking with ETag, If-Match and 412</a>: covered HTTP-layer optimistic concurrency (strong <code>ETag</code>, <code>If-Match</code>, <code>412 Precondition Failed</code>, and <code>304 Not Modified</code>).</li>
  <li><a href="/courses/spring-boot/learn?lessonSlug=sb-7-2-lazy-eager">Spring Boot · Lesson 7.2 — Lazy vs eager, LazyInitializationException and open-in-view</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-7-5-khoa-lac-quan">Lesson 7.5 — Optimistic and pessimistic locking</a>: covered Hibernate fetch types, OSIV mechanics, and JPA <code>@Version</code> annotations.</li>
  <li><a href="/courses/prisma-orm/learn?lessonSlug=pr-7-3-khoa">Prisma ORM · Lesson 7.3 — Locks</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-2-n-cong-1">Lesson 9.2 — N+1</a>, and <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL · Lesson 11.4 — Row locks, lost updates and deadlocks</a>: covered database-level locking and ORM N+1 detection.</li>
</ul>
<p>This lesson goes deeper at the <strong>tactical DDD architecture level</strong>: why getter/setter-heavy ORM entities rot into an Anemic Domain Model (and when simple Transaction Script is actually fine), how lazy object graphs violate Vernon’s Aggregate boundaries in both JPA and Prisma, why putting <code>@Version</code> on an Aggregate Root STILL fails if child-table inserts do not force-increment the Root version, and how to wire <code>expectedVersion</code> end to end from HTTP <code>If-Match</code> down to SQL.</p></div>

<h3>1. The Anemic Domain Model: why getters and setters everywhere are an architectural warning sign</h3>
<p>In 2003, Martin Fowler coined the term <strong>Anemic Domain Model</strong> (<em>"Anemic Domain Model"</em>, martinfowler.com) to describe one of the most common anti-patterns in enterprise Java and TypeScript backends: classes that <em>look</em> like domain objects because they are named <code>LabBooking</code>, <code>Student</code>, or <code>Invoice</code>, yet contain <strong>zero business behavior</strong> — only fields, getters, and setters — while all real rules live inside giant procedural <code>*Service</code> classes.</p>

<p><strong>Everyday analogy — A blank paper form on a public desk vs. a sealed approval box:</strong> An <strong>Anemic Domain Model</strong> is like leaving a lab booking form on a hallway table with a pen beside it: anyone — a student, an admin script, a batch job, or a buggy controller — can walk by, cross out <code>status = DRAFT</code>, write <code>CONFIRMED</code>, and leave <code>paidDeposit = 0</code> without a single check running. A <strong>Rich Domain Model</strong> is a sealed approval box with one slot: you cannot edit fields directly; you call <code>booking.confirm()</code>, and the box itself refuses to stamp <code>CONFIRMED</code> unless the deposit covers the required total and the status is <code>DRAFT</code>.</p>

<p>Why do teams slide into an Anemic Domain Model without noticing? Because ORMs practically invite it! In Spring Boot, developers slap Lombok <code>@Data</code> (which silently generates public getters and public setters for every field) onto a <code>@Entity</code> class because JPA needs a no-argument constructor. In Node.js/TypeScript, developers pass the raw mutable plain object returned by <code>prisma.labBooking.findUnique(...)</code> straight through three Express services and mutate <code>booking.status = 'CONFIRMED'</code> wherever convenient. Six months later, LabFlow has four entry points that mutate a booking (Student Web API, Admin Batch Importer, Cron Expiry Job, and IoT Check-in Webhook): three of them check the 2-calibrated-oscilloscope rule, one forgets, and broken data quietly lands in PostgreSQL.</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Anemic Domain Model (Getters/setters everywhere)</th>
      <th>Rich Domain Model (Behavior + invariants inside)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>State mutation</strong></td>
      <td>Public setters (<code>setStatus()</code>, <code>setLines()</code>) or raw mutable Prisma/DTO fields open to any caller.</td>
      <td>Private fields; mutated only through intention-revealing methods (<code>addEquipmentLine()</code>, <code>recordDepositPayment()</code>, <code>confirm()</code>).</td>
    </tr>
    <tr>
      <td><strong>Where invariants live</strong></td>
      <td>Scattered across <code>BookingService</code>, <code>AdminService</code>, controllers, and batch scripts — easy to drift and duplicate.</td>
      <td>Single source of truth inside the Aggregate Root; impossible to hold an invalid confirmed booking in memory.</td>
    </tr>
    <tr>
      <td><strong>Unit testing</strong></td>
      <td>Requires mocking repositories, entity managers, and 5 service dependencies just to test a deposit rule.</td>
      <td>Zero mocks: instantiate <code>RichLabBooking</code>, call <code>confirm()</code>, assert <code>INSUFFICIENT_DEPOSIT</code> in under 1 ms.</td>
    </tr>
    <tr>
      <td><strong>Security posture</strong></td>
      <td>Wide surface for <strong>Mass Assignment</strong> (<code>Object.assign</code> / Jackson binding directly into setters).</td>
      <td>No setters exist to bind; HTTP DTOs must explicitly map to named domain commands.</td>
    </tr>
  </tbody>
</table>

<p><strong>Crucial architectural honesty — Anemic / Transaction Script is NOT always a sin!</strong> Remember <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Lesson 5.5</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Lesson 6.2</a>: if a screen is a thin Generic or Supporting CRUD table with zero cross-field invariants (for example, LabFlow’s static Campus Building Directory or FAQ items), a simple Prisma/JPA CRUD service (Transaction Script) is cheaper, shorter, and completely fine. The anti-pattern hurts specifically when you put an Anemic Model inside a <strong>Core Domain</strong> rich in state transitions and cross-entity invariants like <code>LabBooking</code>, and pay all the ceremony of OOP/ORM classes while getting none of OOP’s encapsulation benefits.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Putting Lombok <code>@Data</code> / <code>@Setter</code> on JPA entities or calling <code>Object.assign(entity, req.body)</code> in Node.js.</strong> Two lines of convenience destroy every invariant you designed in Chapter 7: any controller, script, or attacker payload can flip <code>status</code> or zero out <code>requiredDepositMinor</code> without going through domain rules. Even worse, Lombok <code>@Data</code> on a JPA <code>@Entity</code> automatically generates <code>equals()</code>, <code>hashCode()</code>, and <code>toString()</code> touching every field — including <code>LAZY</code> relationships! <strong>How to avoid:</strong> Ban public setters and Lombok <code>@Data</code> on Core Domain models; accept explicit immutable command DTOs at the HTTP edge and invoke behavior methods on the Aggregate.</p></div>

<h3>2. JPA and ORM pitfalls that quietly shatter Aggregate boundaries</h3>
<p>Relational databases store flat rows joined by foreign keys; DDD models cohesive object clusters guarded by an Aggregate Root. That friction is famously called the <strong>Object-Relational Impedance Mismatch</strong>. When an ORM like Hibernate/JPA (or Prisma with nested <code>include</code>) tries to hide SQL behind transparent object navigation, four nasty architectural bugs appear.</p>

<h4>2.1 One-model vs. Two-model mapping: should a JPA <code>@Entity</code> also be your Domain Aggregate?</h4>
<p>Before fixing lazy loading, every team faces a concrete design fork (building on <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-3-spring-hexagonal">Lesson 5.3</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">Lesson 7.3</a>): should your JPA <code>@Entity</code> double as your Domain Aggregate (<strong>1-Model</strong>), or should you separate a framework-free Domain Aggregate from a Persistence Entity (<strong>2-Model</strong>)? First, trace how a single write request travels through the <strong>2-Model</strong> flow:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. HTTP → App Service</span><span class="lz-t">Receive command + <code>If-Match</code></span><span class="lz-d">Controller parses the command DTO and client <code>expectedVersion</code>, then calls the transactional Application Service.</span></div>
  <div class="lz-step"><span class="lz-k">2. DB → JPA Entity → Mapper</span><span class="lz-t">Load &amp; <code>reconstitute()</code></span><span class="lz-d">Repository loads <code>LabBookingJpaEntity</code> (including its <code>version</code>) and Mapper builds a pure <code>RichLabBooking</code> Aggregate via <code>reconstitute()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Aggregate (Domain)</span><span class="lz-t">Enforce invariants</span><span class="lz-d">Domain method (e.g., <code>addEquipmentLine()</code> or <code>confirm()</code>) validates business rules in memory with zero ORM imports.</span></div>
  <div class="lz-step"><span class="lz-k">4. Aggregate → Mapper → JPA Entity</span><span class="lz-t"><code>toSnapshot()</code> → <code>toEntity()</code></span><span class="lz-d">Mapper reads the frozen snapshot and copies fields — <strong>including the loaded <code>version</code></strong> — onto <code>LabBookingJpaEntity</code>.</span></div>
  <div class="lz-step"><span class="lz-k">5. JPA Entity → DB</span><span class="lz-t">Save &amp; bump <code>version</code></span><span class="lz-d">Repository saves with optimistic version check (<code>WHERE id = ? AND version = ?</code>), commits, and returns the new <code>ETag</code> to HTTP.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Inner Core (<code>domain/</code>)</span><span class="lz-v"><strong>Pure Rich Domain Aggregate</strong> (<code>RichLabBooking</code>): zero JPA/Prisma imports, no no-arg constructor forced to be public, immutable snapshots via <code>toSnapshot()</code>, reconstituted via <code>RichLabBooking.reconstitute()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Adapter Boundary (<code>persistence/</code>)</span><span class="lz-v"><strong>Explicit Mapper + Aggregate Repository</strong>: translates between <code>RichLabBooking</code> and persistence rows/entities, preserves the loaded <code>version</code>, enforces atomic Root <code>version</code> increment, and owns SQL/JPA fetch strategy.</span></div>
  <div class="lz-layer"><span class="lz-k">Storage Edge (ORM / SQL)</span><span class="lz-v"><strong>Persistence Entity / Tables</strong> (<code>LabBookingJpaEntity</code> with <code>@Entity</code>, <code>@Version</code>, or SQLite/Prisma rows): optimized for relational indexes and schema evolution without leaking ORM proxies into domain logic.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Approach</th>
      <th>What you gain</th>
      <th>What you pay</th>
      <th>When to pick it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1-Model (JPA <code>@Entity</code> IS the Domain Aggregate)</strong></td>
      <td>Zero mapper boilerplate; Hibernate dirty checking (automatically detecting changed fields on managed entities and flushing <code>UPDATE</code>s on commit) tracks mutations automatically.</td>
      <td>Domain class must obey JPA rules (no-arg constructor, non-<code>final</code> classes/fields for proxies, ORM annotations in <code>domain/</code>, risk of accidental dirty writes).</td>
      <td>Small Spring Boot team, tight deadline, schema maps 1:1 to domain model — provided you still ban public setters, ban cross-Aggregate <code>@ManyToOne</code>, and keep <code>OSIV=false</code>.</td>
    </tr>
    <tr>
      <td><strong>2-Model (Pure Domain + Separate Persistence Entity)</strong></td>
      <td>100% framework-free <code>domain/</code>; easy to refactor domain invariants or switch ORM/SQL without touching business rules; natural fit for Node.js/TypeScript + Prisma/SQLite.</td>
      <td>Mapping code (<code>reconstitute()</code> / <code>toEntity()</code> / <code>toRow()</code>) to maintain whenever columns change — and you <strong>must</strong> carry <code>version</code> through the Aggregate and Mapper.</td>
      <td>Core Domain with complex invariants (LabFlow <code>LabBooking</code>), Hexagonal Architecture (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-3-spring-hexagonal">5.3</a>), or multi-year products where ORM upgrades must not break business code.</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Core 2-Model trap with <code>@Version</code>:</strong> When separating Domain Aggregate and JPA Entity, your Domain Aggregate <strong>must carry the <code>version</code> that was loaded from the database</strong>, and your mapper’s <code>toEntity(aggregate)</code> <strong>must copy that exact <code>version</code> onto the JPA entity before <code>save()</code></strong>. If the mapper constructs a fresh entity leaving <code>version = 0</code> (or <code>null</code>), or if the adapter reloads the latest row from DB and overwrites its fields without comparing <code>aggregate.version()</code>, optimistic locking is <strong>silently defeated</strong> (exact mapper code shown in Section 5).</p></div>

<h4>2.2 Lazy loading vs. Aggregate boundaries — and the Open Session In View (OSIV) trap</h4>
<p>In <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2</a> you learned Vaughn Vernon’s rule: <strong>reference other Aggregates by ID only</strong> (<code>studentId</code>, <code>roomCode</code>), never by live object pointers. Watch what happens when a developer ignores that rule in JPA and writes <code>@ManyToOne(fetch = FetchType.LAZY) private Student student;</code> plus <code>@OneToMany(fetch = FetchType.LAZY) private List&lt;BookingLine&gt; lines;</code> on <code>LabBooking</code>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">If you pick <code>FetchType.EAGER</code> across Aggregates</div><div class="lz-nsub">Loading one <code>LabBooking</code> drags in <code>Student</code> → <code>Department</code> → <code>Room</code> → hundreds of unrelated rows on EVERY single lookup, turning simple writes into huge multi-table JOINs and bloating RAM.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">If you pick <code>FetchType.LAZY</code> with <code>OSIV = false</code></div><div class="lz-nsub">The <code>@Transactional</code> service closes the Hibernate Session when it returns. One millisecond later, Jackson tries to serialize <code>booking.getStudent().getFullName()</code> in the Controller and explodes with <strong><code>LazyInitializationException: no Session</code></strong>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The poisoned "quick fix": leaving <code>spring.jpa.open-in-view=true</code> (OSIV)</div><div class="lz-nsub">Spring Boot’s historical default keeps the Hibernate Session — and its scarce PostgreSQL connection from HikariCP (Spring Boot’s default JDBC connection pool) — pinned open throughout the entire HTTP request! Serializing 10 bookings fires <strong>1 + 10 + 10 = 21 SQL queries</strong> (hidden N+1) while holding the DB connection hostage during slow JSON rendering or external calls.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The DDD Aggregate cure (Both JPA &amp; Node.js/Prisma)</div><div class="lz-nsub">Keep <strong>zero object relations across Aggregates</strong> (store <code>studentId</code> &amp; <code>roomCode</code>). Turn <code>open-in-view=false</code>. On the <strong>Write path</strong>, load the full Aggregate (root + internal <code>lines</code>) explicitly inside the short TX (<code>JOIN FETCH</code> or 2 fixed SQL queries). On the <strong>Read/List path</strong>, execute <strong>1 flat SQL Read Query</strong> returning immutable DTOs (bridging cleanly to CQRS in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Lesson 9.4</a>).</div></div></div>
</div>

<p><strong>What is the Node.js / Prisma equivalent of JPA lazy loading?</strong> Prisma does not use silent lazy proxies, which saves you from <code>LazyInitializationException</code> — <em>but</em> teams fall into the twin trap of <strong>"Prisma include sprawl"</strong>: writing a giant shared helper <code>prisma.labBooking.findMany({ include: { student: { include: { department: true } }, room: true, lines: true } })</code> and reusing it for both write commands and list screens, dragging massive nested graphs across Aggregate boundaries and accidentally mutating unrelated tables inside one giant <code>$transaction</code>. The cure is identical: keep write repositories scoped strictly to one Aggregate’s own tables, and give UI list screens dedicated flat read queries with tight <code>select</code> projections.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Keeping <code>spring.jpa.open-in-view=true</code> (OSIV) enabled to "fix" <code>LazyInitializationException</code>.</strong> Turning OSIV on hides architectural boundary leaks during local development with 5 rows, then causes catastrophic connection-pool exhaustion in production when 50 concurrent users open the booking dashboard or when a controller waits on an external HTTP call while still holding a HikariCP database connection. <strong>How to avoid:</strong> Always set <code>spring.jpa.open-in-view: false</code> on day one (Spring Boot even prints a startup warning when it is left enabled!), never return JPA entities from controllers, and fetch exactly what each use case needs inside its transaction or flat read query.</p></div>

<h4>2.3 Three subtle JPA/Hibernate traps that bite DDD engineers</h4>
<ul>
  <li><strong>Silent Dirty Checking:</strong> Inside a Spring <code>@Transactional</code> method, Hibernate keeps a snapshot of every managed <code>@Entity</code>. If a helper method accidentally mutates a field on a managed entity — even if you <em>never</em> call <code>repository.save(entity)</code> — Hibernate silently flushes an <code>UPDATE</code> at commit time! Separating a pure Domain Aggregate (2-model) eliminates accidental dirty writes completely; in a 1-model setup, always mark read-only use cases with <code>@Transactional(readOnly = true)</code>.</li>
  <li><strong><code>equals()</code> / <code>hashCode()</code> on <code>@GeneratedValue</code> IDs:</strong> If an entity derives <code>hashCode()</code> from a database-generated <code>@Id</code>, its hash code is computed from <code>null</code> before <code>persist()</code> and changes to e.g. <code>42L</code> after <code>INSERT</code>. Put that entity into a <code>HashSet</code> before saving, and after saving <code>set.contains(entity)</code> returns <code>false</code> — the entity has vanished inside its own hash bucket! In DDD, assign Aggregate IDs <em>in the application/domain before persistence</em> (UUIDv7 or domain IDs like <code>BKG-20261217-0001</code>) so identity is stable from the instant of construction.</li>
  <li><strong><code>toString()</code> / logging triggering hidden lazy queries:</strong> Calling <code>log.debug("Loaded {}", booking)</code> on an entity with Lombok <code>@ToString</code> walks every lazy collection, firing extra SQL queries only when debug logging is enabled. Always exclude associations from <code>toString()</code> — or better yet, log immutable snapshots/IDs.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Letting auto-generated <code>equals()</code>/<code>hashCode()</code> depend on a mutable DB-generated ID or lazy collection.</strong> Your code passes unit tests when IDs are stubbed, then mysteriously duplicates rows in a <code>Set&lt;BookingLine&gt;</code> or throws <code>LazyInitializationException</code> inside <code>HashMap.get()</code> in production. <strong>How to avoid:</strong> Generate Aggregate IDs upfront in the domain (UUID/ULID/domain code), keep Value Objects compared by all immutable attributes (Java <code>record</code>), and never include lazy collections in <code>equals</code>, <code>hashCode</code>, or <code>toString</code>.</p></div>

<h3>3. Optimistic locking (<code>@Version</code>) at the Aggregate boundary — and the child-table trap</h3>
<p>In <a href="/courses/api-design/learn?lessonSlug=api-5-4-dong-thoi">API Design Lesson 5.4</a>, you learned how HTTP uses a strong <code>ETag</code> and <code>If-Match</code> header to stop two browser tabs from silently overwriting a single resource. At the JPA/database layer, optimistic locking with <code>@Version</code> works through one straightforward SQL mechanism: when saving an updated entity, Hibernate generates <code>UPDATE lab_bookings SET ..., version = version + 1 WHERE id = ? AND version = ?</code>; if <code>0</code> rows are updated (meaning another transaction already incremented <code>version</code>), Hibernate throws <code>OptimisticLockException</code> and Spring translates it into <code>ObjectOptimisticLockingFailureException</code>. Crucially, <code>@Version</code> <strong>only prevents lost updates when every write path goes through the same versioned entity</strong> (or explicitly checks and increments that same <code>version</code> column) — any unversioned SQL query or batch job writing directly to the table bypasses it.</p>
<p>Now zoom <em>downward</em> into a multi-table DDD Aggregate: <strong>an Aggregate is often stored across multiple relational tables</strong> (e.g., <code>lab_bookings</code> as the Root table and <code>lab_booking_lines</code> as the child table). That creates a classic bug that breaks optimistic locking even when <code>@Version</code> is already on your entity!</p>

<h4>3.1 The child-table <code>@Version</code> trap (and why Root Force Increment is mandatory)</h4>
<p>Suppose <code>LabBooking</code> has a business invariant: <strong>maximum 5 total equipment units per booking</strong>. Student Minh opens two browser tabs on the same draft booking <code>BKG-RACE-BUGGY</code> (currently <code>version = 1</code>, <code>0</code> units). Tab A submits <em>+3 multimeters</em>; Tab B submits <em>+3 sensors</em> at the exact same moment:</p>
<ol>
  <li>Both transactions read <code>BKG-RACE-BUGGY (version = 1, totalUnits = 0)</code>.</li>
  <li>Both pass the in-memory Aggregate rule: <code>0 + 3 &lt;= 5</code>.</li>
  <li>Now look at the SQL generated when a child row is inserted into <code>lab_booking_lines</code> without modifying any column on the parent <code>lab_bookings</code> row: <strong>with an inverse <code>@OneToMany(mappedBy = ...)</code> collection (as in our Section 5 mapping) or when child rows are saved via a separate child repository / direct SQL <code>INSERT</code>, Hibernate/SQL does NOT emit an <code>UPDATE</code> on <code>lab_bookings</code> and therefore does NOT check or increment <code>lab_bookings.version</code></strong>! (Note: this trap applies specifically to inverse <code>mappedBy</code> collections and direct child-table writes; with a parent-owned unidirectional <code>@OneToMany</code> + <code>@JoinColumn</code> collection, Hibernate <em>does</em> still bump the parent’s version.)</li>
  <li>Both <code>INSERT INTO lab_booking_lines</code> statements commit cleanly — and the booking in PostgreSQL now holds <strong>6 units (&gt; MAX 5)</strong> while <code>lab_bookings.version</code> is STILL <code>1</code>!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Concurrent Load</span><span class="lz-t">Tab A &amp; Tab B read <code>v=1</code></span><span class="lz-d">Both tabs load <code>BKG-RACE-SAFE</code> at <code>version=1</code> (0 units). Both pass local check <code>0 + 3 &lt;= 5</code>.</span></div>
  <div class="lz-step"><span class="lz-k">2. Root CAS Lock</span><span class="lz-t">Tab A bumps Root <code>v=1 → 2</code></span><span class="lz-d">Repository runs an atomic <strong>CAS (compare-and-set — check current value and write in one atomic step)</strong> SQL <code>UPDATE lab_bookings SET ..., version = version + 1 WHERE id = ? AND version = 1</code> (or JPA <code>OPTIMISTIC_FORCE_INCREMENT</code>) and writes its child lines. Commit succeeds!</span></div>
  <div class="lz-step"><span class="lz-k">3. Conflict Caught</span><span class="lz-t">Tab B fails on <code>version = 1</code></span><span class="lz-d">Tab B executes the same Root update with <code>WHERE id = ? AND version = 1</code>. Zero rows match (<code>changes = 0</code>) because DB is already at <code>v=2</code>! Transaction rolls back cleanly.</span></div>
  <div class="lz-step"><span class="lz-k">4. Clean 409 / 412</span><span class="lz-t">API returns conflict + fresh ETag</span><span class="lz-d">Controller maps <code>OPTIMISTIC_LOCK_CONFLICT</code> to HTTP <code>409 Conflict</code> (or <code>412 Precondition Failed</code> when client sent <code>If-Match</code>). Invariant holds at <code>3/5</code> units!</span></div>
</div>

<p><strong>The universal DDD rule:</strong> Every Aggregate Root table MUST own an integer <code>version</code> column, and <strong>ANY write to ANY internal child table of that Aggregate MUST atomically verify and increment the Root’s <code>version</code></strong> inside the same database transaction. In JPA/Hibernate, lock the Root entity with <code>LockModeType.OPTIMISTIC_FORCE_INCREMENT</code> (so Hibernate emits an explicit <code>UPDATE lab_bookings SET version = version + 1 WHERE id = ? AND version = ?</code> even when only child rows changed). In Node.js/SQL/Prisma, always perform the Root conditional <code>UPDATE ... WHERE id = ? AND version = ?</code> inside your Aggregate Repository’s transaction before writing child lines (proven live in Demo 3!).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting to propagate <code>expectedVersion</code> from the client (the "fresh-reload blind overwrite" bug).</strong> Suppose Tab A loads a booking at <code>v=1</code>, waits 5 minutes while the user edits the form, and clicks Save. Meanwhile Tab B already updated the booking to <code>v=2</code>. If your backend endpoint ignores <code>If-Match</code> / <code>expectedVersion</code>, runs <code>booking = repo.findById(id)</code> (loading <code>v=2</code>!), overwrites fields from Tab A’s form, and calls <code>save(booking)</code>, SQL checks <code>WHERE version = 2</code> and <strong>SUCCEEDS — silently wiping out Tab B’s work despite <code>@Version</code> being enabled!</strong> <strong>How to avoid:</strong> Always connect HTTP <code>ETag</code>/<code>If-Match</code> (<a href="/courses/api-design/learn?lessonSlug=api-5-4-dong-thoi">API Design 5.4</a>) directly to the Aggregate Root’s <code>version</code>, pass <code>expectedVersion</code> into the Application Service, and fail immediately with <code>412 Precondition Failed</code> if <code>expectedVersion !== loaded.getVersion()</code> (proven in Demo 5 Test #6!).</p></div>

<h4>3.2 Optimistic locking vs. Pessimistic locking vs. Atomic Conditional SQL: knowing when <code>@Version</code> is the WRONG tool</h4>
<p>Optimistic locking is <em>not</em> magic — its name tells you its assumption: it is <strong>optimistic</strong> that conflicts are rare. That assumption holds wonderfully for <code>LabBooking</code> (typically only 1 student or 1 lab assistant edits a given booking at a time). Now ask: what happens at 08:00 AM on Monday of capstone week when <strong>20 students simultaneously click "Reserve Oscilloscope <code>EQ-OSC-01</code>" and only 3 units remain in <code>EquipmentStock</code></strong>? Under optimistic locking, all 20 requests start from the same stale snapshot (<code>version = 1</code>): on the first attempt, 1 request wins immediately and the other 19 hit version conflicts; when those 19 reload and retry, 2 more win (filling all 3 units in stock) and the remaining 17 see out-of-stock. That explains the exact math in Demo 3 Scenario 3A: <strong>20 initial attempts + 19 retries = 39 DB attempts</strong> (19 conflicts), whereas Atomic Conditional SQL (Scenario 3B) finishes in <strong>exactly 20 attempts with 0 conflicts</strong>. Note that in Demo 3’s single-process loop, those 19 retries are just one extra round (not yet a multi-round storm) — the immediate advantage is <strong>less wasted DB work and fewer connections held</strong>, and under real multi-connection concurrency where retries also collide with each other, repeated conflict rounds amplify that cost even further. Compare the three concurrency strategies honestly:</p>

<table>
  <thead>
    <tr>
      <th>Strategy</th>
      <th>Mechanism</th>
      <th>Best fit in LabFlow AI</th>
      <th>Main trade-off / when to avoid</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Optimistic Locking (<code>@Version</code> + Root Force Increment)</strong></td>
      <td>No DB lock held during read/think time; Hibernate runs <code>UPDATE ... SET version = version + 1 WHERE id = ? AND version = ?</code> on commit (0 rows ⇒ <code>OptimisticLockException</code>).</td>
      <td><code>LabBooking</code> (low contention per booking, long human think-time across HTTP requests via <code>If-Match</code>).</td>
      <td>Only works when every write goes through the versioned entity; causes wasted retries and extra DB load on high-contention hotspots (e.g., 100 users racing for 1 last stock unit).</td>
    </tr>
    <tr>
      <td><strong>Atomic Conditional SQL (<code>UPDATE ... WHERE guard</code>)</strong></td>
      <td>Single SQL statement acquires a microsecond row lock, checks invariant &amp; updates in one round trip: <code>UPDATE equipment_stocks SET reserved_units = reserved_units + 1, version = version + 1 WHERE asset_id = ? AND reserved_units + 1 &lt;= total_units</code>. Detect failure (out of stock) via <code>changes === 0</code> (SQLite/Node) or <code>rowsAffected == 0</code> (JDBC / Spring Data <code>@Modifying</code>).</td>
      <td>Hotspot counters &amp; inventory reservations (<code>EquipmentStock</code>) where the rule fits cleanly in one row predicate.</td>
      <td>Only works for simple single-row numeric/state guards; <strong>warning:</strong> because this query bypasses the loaded Aggregate in memory, you must duplicate the invariant into the SQL <code>WHERE</code> clause — re-introducing a rule-drift risk (the same risk as an Anemic Model) if domain rules change without updating the SQL!</td>
    </tr>
    <tr>
      <td><strong>Pessimistic Locking (<code>SELECT ... FOR UPDATE</code> / <code>PESSIMISTIC_WRITE</code>)</strong></td>
      <td>Locks the row immediately on read until transaction commits; other writers wait in queue.</td>
      <td>Short-lived, high-contention complex writes where retrying is expensive (e.g., multi-rule seat/slot allocation with strict serial ordering).</td>
      <td>Never hold across user think-time or external HTTP calls; risk of deadlocks if two transactions lock rows in opposite orders (<a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>).</td>
    </tr>
  </tbody>
</table>

<h3>4. "What if...?" &amp; Attacker’s perspective: Mass Assignment, TOCTOU limit overrun, and real lessons from cuongthai.com</h3>
<p><strong>What if two workflows race without an atomic precondition gate?</strong> You do not have to imagine this in theory — a closely related concurrency race already happened in real life on <code>cuongthai.com</code>:</p>

<div class="note-ct"><p><strong>Real incident on cuongthai.com (19–20/08/2026 — desktop app release race):</strong> Multiple working sessions triggered releases concurrently, causing <strong>11 version bumps in 4.5 hours</strong>; some version numbers were incremented and never actually published, while one version was built <strong>twice on top of the same release</strong>. Even GitHub Actions’ <code>concurrency:</code> setting only <em>queued</em> runs instead of rejecting stale duplicates. The fix followed <strong>the same spirit of an atomic precondition check</strong>: a single release gate checking atomically that no build is active and that the target version has never been published, plus a second guard inside the workflow blocking any overwrite of an already-published version. Separately, a real operational constraint on <code>cuongthai.com</code> (which runs Node.js + Express + Prisma on a single 6 GB RAM VPS, <em>not</em> Spring/OSIV) is that <strong>Cloudflare cuts HTTP requests exceeding ~100–125 seconds (<code>524</code> error)</strong>. <em>As an illustrative extrapolation:</em> if a service on a similar 6 GB VPS ran Spring Boot with <code>OSIV = true</code> and pinned database connections open during slow HTTP rendering or long external calls, it would risk starving its connection pool long before Cloudflare cuts the timed-out request at ~100–125 s.</p></div>

<p><strong>Attacker’s perspective — how a malicious student exploits Anemic Models &amp; TOCTOU (Time-of-Check to Time-of-Use — checking a condition, then using it after another request already changed the data in between) races when Root <code>version</code> locking is missing:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Attack 1 · Mass Assignment</span><span class="lz-t">Tampering hidden fields via setters</span><span class="lz-d">Attacker intercepts <code>PATCH /api/bookings/BKG-01</code> and injects <code>{"status":"CONFIRMED","paidDepositMinor":0}</code>. An Anemic Model bound with <code>Object.assign</code> or Spring entity binding confirms the booking for free!</span></div>
  <div class="lz-step"><span class="lz-k">Defense 1 · Rich Domain</span><span class="lz-t">Strict command DTO + zero setters</span><span class="lz-d">Route accepts only explicit whitelisted command fields and calls <code>booking.confirm()</code>; no public <code>setStatus()</code> or <code>setPaidDepositMinor()</code> exists anywhere in the Aggregate.</span></div>
  <div class="lz-step"><span class="lz-k">Attack 2 · TOCTOU Race</span><span class="lz-t">Parallel requests bypassing equipment cap</span><span class="lz-d">Attacker fires two simultaneous <code>POST /api/bookings/BKG-01/lines</code> requests (+3 units each) against a booking at 0 units. Between check (<code>0+3&lt;=5</code>) and insert, the other request changes the data; without Root <code>version</code> force-increment, both insert → 6/5 units stolen!</span></div>
  <div class="lz-step"><span class="lz-k">Defense 2 · Root Version</span><span class="lz-t">Atomic <code>WHERE id=? AND version=?</code></span><span class="lz-d">Repository forces Root <code>version</code> increment on every child-line write. Request #2 sees <code>changes = 0</code>, rolls back cleanly, and receives <code>409 Conflict</code> / <code>412 Precondition Failed</code>.</span></div>
</div>

<h3>5. On the Spring Boot &amp; Java 21 side: clean JPA mapping, <code>OSIV=false</code>, and <code>OPTIMISTIC_FORCE_INCREMENT</code></h3>
<p>When you write Spring Boot (for university courses, FPT Software OJT, or Java backend interviews), here is the exact idiomatic setup that eliminates all four JPA pitfalls while keeping your domain clean (<em>illustrative Spring Boot / JPA code — not executed in this sandbox because Maven/Spring Boot/Hibernate are not installed here; the equivalent behaviors for Anemic bypass, OSIV N+1, Root version force-increment, and Java 21 immutable Aggregates run live in Demos 1, 2, 3, and 6 below</em>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># application.yml — Mandatory baseline for every Spring Boot + DDD service</span>
spring:
  jpa:
    open-in-view: false <span class="tok-comment"># NEVER leave true! Releases HikariCP connection right after @Transactional</span>
    properties:
      hibernate:
        jdbc.batch_size: 25
        default_batch_fetch_size: 20</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot / JPA persistence entity (lives in infrastructure/persistence/, NOT domain/)</span>
<span class="tok-comment">// Notice: ZERO Lombok @Data, ZERO cross-Aggregate @ManyToOne, explicit @Version!</span>
@Entity
@Table(name = <span class="tok-string">"lab_bookings"</span>)
<span class="tok-keyword">class</span> LabBookingJpaEntity {
    @Id
    <span class="tok-keyword">private</span> String id; <span class="tok-comment">// Assigned in domain BEFORE persist() -&gt; stable equals/hashCode!</span>

    @Column(name = <span class="tok-string">"student_id"</span>, nullable = <span class="tok-keyword">false</span>)
    <span class="tok-keyword">private</span> String studentId; <span class="tok-comment">// Flat ID reference — NOT @ManyToOne StudentJpaEntity!</span>

    @Column(name = <span class="tok-string">"room_code"</span>, nullable = <span class="tok-keyword">false</span>)
    <span class="tok-keyword">private</span> String roomCode;

    @Column(nullable = <span class="tok-keyword">false</span>)
    <span class="tok-keyword">private</span> String status;

    @Column(name = <span class="tok-string">"required_deposit_minor"</span>, nullable = <span class="tok-keyword">false</span>)
    <span class="tok-keyword">private long</span> requiredDepositMinor;

    @Column(name = <span class="tok-string">"paid_deposit_minor"</span>, nullable = <span class="tok-keyword">false</span>)
    <span class="tok-keyword">private long</span> paidDepositMinor;

    @Version
    <span class="tok-keyword">private</span> Long version; <span class="tok-comment">// Wrapper Long (null when new) so Spring Data isNew() uses persist() with assigned @Id!</span>

    @OneToMany(mappedBy = <span class="tok-string">"booking"</span>, cascade = CascadeType.ALL, orphanRemoval = <span class="tok-keyword">true</span>, fetch = FetchType.LAZY)
    <span class="tok-keyword">private</span> List&lt;LabBookingLineJpaEntity&gt; lines = <span class="tok-keyword">new</span> ArrayList&lt;&gt;();

    <span class="tok-keyword">protected</span> LabBookingJpaEntity() {} <span class="tok-comment">// JPA spec requires protected/public no-arg ctor</span>

    @Override
    <span class="tok-keyword">public boolean</span> equals(Object o) {
        <span class="tok-keyword">if</span> (<span class="tok-keyword">this</span> == o) <span class="tok-keyword">return true</span>;
        <span class="tok-keyword">if</span> (!(o <span class="tok-keyword">instanceof</span> LabBookingJpaEntity other)) <span class="tok-keyword">return false</span>;
        <span class="tok-keyword">return</span> Objects.equals(<span class="tok-keyword">this</span>.id, other.id); <span class="tok-comment">// Safe because id is assigned before persist()</span>
    }

    @Override
    <span class="tok-keyword">public int</span> hashCode() { <span class="tok-keyword">return</span> Objects.hashCode(<span class="tok-keyword">this</span>.id); }
}

<span class="tok-comment">// 2-Model mapper: MUST copy the loaded version from Aggregate onto the JPA entity before save()!</span>
<span class="tok-keyword">static</span> LabBookingJpaEntity toEntity(RichLabBooking aggregate) {
    LabBookingJpaEntity entity = <span class="tok-keyword">new</span> LabBookingJpaEntity();
    entity.setId(aggregate.id());
    entity.setStatus(aggregate.status());
    entity.setVersion(aggregate.version()); <span class="tok-comment">// null if new; exact loaded version if updating — NEVER hardcode 0!</span>
    <span class="tok-keyword">return</span> entity;
}

<span class="tok-comment">// Package-private Spring Data repository: loads full Aggregate with JOIN FETCH + forces Root version bump</span>
<span class="tok-keyword">interface</span> SpringDataLabBookingRepository <span class="tok-keyword">extends</span> JpaRepository&lt;LabBookingJpaEntity, String&gt; {
    @Lock(LockModeType.OPTIMISTIC_FORCE_INCREMENT) <span class="tok-comment">// Bumps Root @Version even if ONLY child lines change!</span>
    @Query(<span class="tok-string">"select b from LabBookingJpaEntity b left join fetch b.lines where b.id = :id"</span>)
    Optional&lt;LabBookingJpaEntity&gt; findForUpdateWithLines(@Param(<span class="tok-string">"id"</span>) String id);
}

<span class="tok-comment">// Global HTTP translation: If-Match present -&gt; 412 Precondition Failed; otherwise -&gt; 409 Conflict</span>
@RestControllerAdvice
<span class="tok-keyword">class</span> ConcurrencyExceptionHandler {
    @ExceptionHandler(ObjectOptimisticLockingFailureException.<span class="tok-keyword">class</span>)
    ResponseEntity&lt;ProblemDetail&gt; handleOptimisticConflict(
            ObjectOptimisticLockingFailureException ex,
            HttpServletRequest request) {
        <span class="tok-keyword">boolean</span> hasIfMatch = request.getHeader(HttpHeaders.IF_MATCH) != <span class="tok-keyword">null</span>;
        HttpStatus status = hasIfMatch ? HttpStatus.PRECONDITION_FAILED : HttpStatus.CONFLICT;
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(
            status,
            <span class="tok-string">"Booking was modified concurrently; reload the latest version and retry."</span>
        );
        <span class="tok-keyword">return</span> ResponseEntity.status(status).body(pd);
    }
}</code></pre>
<p><strong>Two subtle Spring Data JPA details to notice above:</strong> (1) Because <code>id</code> is assigned in the domain before saving, <code>@Version</code> uses the nullable wrapper <code>Long</code> (<code>null</code> for a brand-new entity) instead of primitive <code>long</code>: Spring Data’s <code>isNew()</code> falls back to checking <code>id == null</code> for primitive versions, which would wrongly route <code>save()</code> through <code>merge()</code> instead of <code>persist()</code> and trigger an extra <code>SELECT</code> or spurious <code>ObjectOptimisticLockingFailureException</code> (alternatively, implement <code>Persistable&lt;String&gt;</code>). (2) In 2-model mapping, <code>toEntity(aggregate)</code> <strong>must copy the Aggregate’s loaded <code>version</code></strong> onto the JPA entity (or compare it before mutating a managed entity) — creating a new entity with version <code>0</code> or reloading the latest DB row without checking <code>aggregate.version()</code> silently breaks optimistic locking.</p>

<h3>6. Step-by-step hands-on demos (Node.js/TypeScript + <code>node:sqlite</code> + OpenJDK 21)</h3>
<p>Every concept above is wired into runnable code under <code>chay/swarch-7-5-anemic-jpa/</code> with <strong>zero external npm packages</strong>. Note for running on your machine: Node.js runs <code>.ts</code> files natively by default from Node 22.18 / 23.6 onward (earlier Node 22 versions need <code>node --experimental-strip-types file.ts</code>), and <code>node:sqlite</code> works without flags from Node 22.13 / 23.4 onward. All outputs below were captured verbatim on the authoring machine (macOS arm64, Node v26.8.1, OpenJDK 21.0.9) — timing on your machine will vary.</p>

<h4>Demo 1 — Anemic Model (Mass Assignment &amp; Rule Drift) vs. Rich Domain Model</h4>
<p>Look at how <code>RichLabBooking</code> in <code>chay/swarch-7-5-anemic-jpa/src/domain/rich-lab-booking.ts</code> hides every field behind <code>private</code>, exposes zero setters, and freezes every snapshot returned to the outside world:</p>
<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-7-5-anemic-jpa/src/domain/rich-lab-booking.ts (excerpt)</span>
confirm(): void {
  <span class="tok-keyword">if</span> (<span class="tok-keyword">this</span>.status !== <span class="tok-string">'DRAFT'</span>) {
    <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'INVALID_TRANSITION'</span>, <span class="tok-string">&#96;Only DRAFT bookings can be confirmed, got &#36;{this.status}&#96;</span>);
  }
  <span class="tok-keyword">if</span> (<span class="tok-keyword">this</span>.paidDepositMinor &lt; <span class="tok-keyword">this</span>.requiredDepositMinor) {
    <span class="tok-keyword">throw new</span> DomainError(
      <span class="tok-string">'INSUFFICIENT_DEPOSIT'</span>,
      <span class="tok-string">&#96;Booking &#36;{this.id} paid &#36;{this.paidDepositMinor} VND &lt; required &#36;{this.requiredDepositMinor} VND&#96;</span>,
    );
  }
  <span class="tok-keyword">this</span>.status = <span class="tok-string">'CONFIRMED'</span>;
}</code></pre>
<p>Run Demo 1 and compare Part A (Anemic) directly against Part B (Rich):</p>
<pre><code class="language-bash">node chay/swarch-7-5-anemic-jpa/01-anemic-vs-rich-domain.ts</code></pre>
<div class="out">=== PART A: ANEMIC DOMAIN MODEL (SETTERS EVERYWHERE) ===
[A1 MASS_ASSIGNMENT] id=BKG-ANEMIC-01 status=CONFIRMED paid=0 required=450000 -&gt; INVARIANT BROKEN (confirmed with 0 deposit!)
[A2 RULE_DRIFT] id=BKG-ANEMIC-02 calibratedUnits=4 (max=2) -&gt; INVARIANT BROKEN (setter bypassed domain rule!)

=== PART B: RICH DOMAIN MODEL (BEHAVIOR + ENCAPSULATED INVARIANTS) ===
[B1 BLOCKED] [CALIBRATED_ASSET_CAP_EXCEEDED] Calibrated asset EQ-OSC-01 would reach 4 units (max 2)
[B2 BLOCKED] [EQUIPMENT_LIMIT_EXCEEDED] Booking BKG-RICH-01 would reach 6 units (max 5)
[B3 BLOCKED] [INSUFFICIENT_DEPOSIT] Booking BKG-RICH-01 paid 0 VND &lt; required 550000 VND
[B4 CONFIRMED] id=BKG-RICH-01 status=CONFIRMED totalUnits=5 paid=550000 required=550000
[B5 IMMUTABLE_SNAPSHOT] Blocked external mutation: TypeError</div>

<h4>Demo 2 — Simulating Lazy Loading, <code>LazyInitializationException</code>, and OSIV N+1 with <code>node:sqlite</code></h4>
<p>Note: <code>src/persistence/lazy-orm-simulator.ts</code> is a <strong>self-written JPA-style lazy proxy simulator executing SQL against <code>node:sqlite</code></strong> (it does <em>not</em> run real Hibernate or Prisma). It seeds 10 bookings, 10 students, and 20 equipment lines into SQLite and simulates three scenarios: (1) cross-Aggregate lazy proxies with <code>OSIV=false</code>, (2) cross-Aggregate lazy proxies with <code>OSIV=true</code>, and (3) a clean DDD Flat Read Query:</p>
<pre><code class="language-bash">node chay/swarch-7-5-anemic-jpa/02-lazy-loading-n-plus-1-sqlite.ts</code></pre>
<div class="out">=== CASE 1: CROSS-AGGREGATE LAZY + OSIV=false (SESSION CLOSED AFTER SERVICE) ===
Caught [LAZY_INITIALIZATION_EXCEPTION]: LazyInitializationException: could not initialize proxy [LabBooking(BKG-20261217-0001).student] — no Session

=== CASE 2: CROSS-AGGREGATE LAZY + OSIV=true (HIDDEN N+1 &amp; HELD POOL CONNECTION) ===
Rendered 10 bookings | totalSQL=21 (bookings=1, students=10, lines=10) | connectionHeldDuringRender=true
Sample DTO #1: BKG-20261217-0001 | Student 01 | LAB-IOT-01 | units=3

=== CASE 3: CLEAN DDD READ QUERY (ID REFERENCES + FLAT SQL DTO, OSIV=false) ===
Rendered 10 bookings | totalSQL=1 (bookings=1, students=0, lines=0) | connectionHeldDuringRender=false
Sample DTO #1: BKG-20261217-0001 | Student 01 | LAB-IOT-01 | units=3
SQL reduction for 10 bookings: 21 queries -&gt; 1 query (20 eliminated)</div>
<p>Look at the simulator’s formula: <code>21 = 1 + 2N</code> for <code>N = 10</code> bookings (<code>1</code> bookings query + <code>10</code> student queries + <code>10</code> line queries), while pinning the DB connection throughout JSON serialization. On a 100-row dashboard page following that same <code>1 + 2N</code> pattern, OSIV explodes to <strong>201 queries per page load</strong> — whereas the flat DDD read query stays fixed at <strong>1 SQL query</strong> with zero connections held during rendering!</p>

<h4>Demo 3 — Reproducing the child-table <code>@Version</code> race &amp; simulating hotspot contention on <code>node:sqlite</code></h4>
<p>Here is the exact atomic Root-version check inside <code>chay/swarch-7-5-anemic-jpa/src/persistence/sqlite-booking-repository.ts</code> that guarantees child-line writes can never bypass the 5-unit cap:</p>
<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-7-5-anemic-jpa/src/persistence/sqlite-booking-repository.ts (excerpt)</span>
<span class="tok-keyword">const</span> updateResult = <span class="tok-keyword">this</span>.db
  .prepare(
    <span class="tok-string">&#96;UPDATE lab_bookings
     SET status = ?, required_deposit_minor = ?, paid_deposit_minor = ?, version = version + 1
     WHERE id = ? AND version = ?&#96;</span>,
  )
  .run(snap.status, snap.requiredDepositMinor, snap.paidDepositMinor, snap.id, versionToCheck);

<span class="tok-keyword">if</span> (updateResult.changes === 0) {
  <span class="tok-keyword">this</span>.db.exec(<span class="tok-string">'ROLLBACK'</span>);
  <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'OPTIMISTIC_LOCK_CONFLICT'</span>, <span class="tok-string">&#96;Optimistic lock failed on &#36;{snap.id}&#96;</span>);
}</code></pre>
<p>Run Demo 3 to watch all three scenarios execute on SQLite (note: Scenario 3 is a single-process deterministic simulation on <code>node:sqlite</code> showing 20 initial attempts + 19 retries = 39 DB attempts vs. 20 with Atomic Conditional SQL; under real multi-connection PostgreSQL concurrency, repeated retry rounds can amplify wasted work even further):</p>
<pre><code class="language-bash">node chay/swarch-7-5-anemic-jpa/03-optimistic-lock-child-pitfall-sqlite.ts</code></pre>
<div class="out">=== SCENARIO 1: @Version PITFALL — INSERTING CHILD LINES WITHOUT BUMPING ROOT VERSION ===
Corrupted Aggregate: id=BKG-RACE-BUGGY version=1 lines=2 totalUnits=6 (MAX=5 -&gt; INVARIANT VIOLATED!)

=== SCENARIO 2: SAFE DDD ROOT VERSION LOCK (OPTIMISTIC_FORCE_INCREMENT + expectedVersion) ===
Tab A committed: id=BKG-RACE-SAFE newVersion=2 totalUnits=3/5
Tab B rejected: [OPTIMISTIC_LOCK_CONFLICT] Optimistic lock failed on BKG-RACE-SAFE: expected version=1, actual version=2
Preserved Aggregate: id=BKG-RACE-SAFE version=2 lines=1 totalUnits=3/5 (INVARIANT INTACT!)

=== SCENARIO 3: HIGH CONTENTION HOTSPOT (20 STUDENTS RACING FOR 3 OSCILLOSCOPES) ===
[3A OPTIMISTIC_LOCK_WITH_RETRY] reserved=3/3 | outOfStock=17 | conflicts=19 | totalDbAttempts=39
[3B ATOMIC_CONDITIONAL_SQL]     reserved=3/3 | outOfStock=17 | conflicts=0 | totalDbAttempts=20</div>

<h4>Demo 4 — Automated CI Fitness Function catching Anemic &amp; ORM leaks</h4>
<p>Just like in Lessons 7.2–7.4, we encode our architecture guardrails as an automated check (lightweight regex for this runnable demo; upgrade to ESLint AST / <code>ts-morph</code> or ArchUnit in production CI):</p>
<pre><code class="language-bash">node chay/swarch-7-5-anemic-jpa/04-anemic-orm-fitness-auditor.ts</code></pre>
<div class="out">=== AUDIT TARGET: fixtures/bad-domain ===
Verdict: FAIL | violations=4
  - [DOMAIN_PUBLIC_SETTER_LEAK] bad-anemic-booking.ts: Public setter "setStatus" found in domain model — replace with intention-revealing domain behavior
  - [DOMAIN_IMPORTS_ORM_OR_DB] bad-anemic-booking.ts: Domain file imports ORM/database driver directly — keep persistence in src/persistence/
  - [AGGREGATE_CROSS_ENTITY_OBJECT_GRAPH] bad-anemic-booking.ts: Aggregate holds nested external object reference instead of flat ID (causes lazy/eager graph bloat)
  - [AGGREGATE_MISSING_VERSION_FIELD] bad-anemic-booking.ts: Aggregate Root class is missing an optimistic locking &#96;version: number&#96; field
=== AUDIT TARGET: src ===
Verdict: PASS | violations=0</div>

<h4>Demo 5 — <code>node:test</code> automated verification suite (8 tests on pure domain + SQLite)</h4>
<pre><code class="language-bash">node --test chay/swarch-7-5-anemic-jpa/05-anemic-jpa-locking.test.ts</code></pre>
<div class="out">✔ 1. RichLabBooking exposes no public setters and rejects confirmation with unpaid deposit (0.609791ms)
✔ 2. RichLabBooking enforces calibrated cap (max 2) and total equipment cap (max 5) (0.164167ms)
✔ 3. Cross-aggregate LAZY loading throws LazyInitializationException when OSIV is disabled (0.799625ms)
✔ 4. OSIV=true triggers 1 + 2N queries and holds DB connection during render, while Flat Read Query runs 1 SQL (0.517417ms)
✔ 5. SafeRootVersionedRepository blocks concurrent child-line race via Root version force increment (0.607292ms)
✔ 6. Client expectedVersion (If-Match) rejects stale read-modify-write immediately (0.370333ms)
✔ 7. Confirmed booking rejects further equipment additions or payments (0.079125ms)
✔ 8. Atomic conditional SQL never oversells hotspot EquipmentStock (0.2985ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 101.31975</div>

<h4>Demo 6 — Standalone pure OpenJDK 21 simulation (Anemic bypass vs. Rich Aggregate + Force Increment)</h4>
<p>Note: this single-file Java 21 program uses <strong>pure OpenJDK 21 without Spring Boot or Hibernate</strong> — its <code>MiniVersionedStore</code> provides a minimal simulation of the version check-and-increment idea behind <code>OPTIMISTIC_FORCE_INCREMENT</code> alongside an immutable Java <code>record</code> and <code>List.copyOf()</code>:</p>
<pre><code class="language-bash">java chay/swarch-7-5-anemic-jpa/06-JavaOptimisticLockDemo.java</code></pre>
<div class="out">ANEMIC_BYPASS=BKG-JAVA-ANEMIC|status=CONFIRMED|paid=0|required=450000
JAVA_TX1_COMMITTED=BKG-JAVA-SAFE|version=2|units=3
JAVA_TX2_BLOCKED=Row BKG-JAVA-SAFE expected version=1, actual=2
JAVA_FINAL_STATE=BKG-JAVA-SAFE|version=2|units=3|immutableLines=1</div>

<h3>7. Architectural trade-offs &amp; ADR-0046 for LabFlow AI</h3>
<p>Every guardrail has a cost. Do not cargo-cult two-model mapping or optimistic locking onto screens where they slow the team down for zero gain:</p>

<table>
  <thead>
    <tr>
      <th>Decision</th>
      <th>What you gain</th>
      <th>What you lose (Trade-off)</th>
      <th>When NOT to use</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Rich Domain Model separated from ORM Entity</strong></td>
      <td>Unbreakable invariants, 1 ms mock-free unit tests, zero Mass Assignment, immune to ORM proxy/dirty-checking surprises.</td>
      <td>Extra mapping code (<code>reconstitute()</code> / <code>toSnapshot()</code>) whenever persistence columns evolve.</td>
      <td>Thin CRUD reference tables (static FAQ, campus building directory) with zero multi-field invariants.</td>
    </tr>
    <tr>
      <td><strong><code>OSIV = false</code> + Flat SQL Read Queries</strong></td>
      <td>Predictable SQL counts (1 query vs. <code>1 + 2N</code>), zero <code>LazyInitializationException</code>, DB connections freed before HTTP I/O.</td>
      <td>Must write explicit read DTO queries instead of lazily calling <code>booking.getStudent().getName()</code> in templates/controllers.</td>
      <td>Almost NEVER turn OSIV back on in production APIs; even tiny Spring Boot APIs benefit from <code>open-in-view: false</code> from day one.</td>
    </tr>
    <tr>
      <td><strong><code>@Version</code> + Root Force Increment</strong></td>
      <td>Lock-free reads across user think-time, integrates seamlessly with HTTP <code>ETag</code>/<code>If-Match</code>, guards child-table invariants.</td>
      <td>Clients must handle <code>409</code>/<code>412</code> retries; degrades into retry storms on hot inventory counters.</td>
      <td>High-contention hotspots like <code>EquipmentStock</code> during registration rush — use Atomic Conditional SQL or short <code>SELECT ... FOR UPDATE</code> instead.</td>
    </tr>
  </tbody>
</table>

<p><strong>Architecture Decision Record saved at <code>chay/swarch-7-5-anemic-jpa/ADR-0046-labflow-rich-domain-orm-boundaries-and-optimistic-locking.md</code>:</strong></p>
<pre><code class="language-text"># ADR-0046: Rich Domain Model, ORM/JPA Boundaries, and Aggregate Optimistic Locking in LabFlow AI
Status: Accepted | Date: 2026-12-07 | Extends: ADR-0043, ADR-0044, ADR-0045

Decision:
1. Core Aggregates (LabBooking, EquipmentStock, RoomDaySchedule) use Pure Rich Domain Models:
   ZERO public setters, ZERO Lombok @Data, ZERO ORM/Prisma/JPA imports inside domain/.
   Thin generic CRUD tables (FAQ, building list) may stay simple Transaction Scripts.
2. Persistence Entities stay in persistence/infrastructure; NEVER declare cross-Aggregate
   @ManyToOne/@OneToMany or deep Prisma include chains (store flat IDs: studentId, roomCode).
   In 2-model mapping, always preserve the Aggregate's loaded version (Long wrapper for assigned @Id).
3. Disable Spring OSIV explicitly (spring.jpa.open-in-view=false). Use explicit JOIN FETCH
   or fixed 2-query loads for write Aggregates, and 1 flat SQL Read Query for UI lists.
4. Every Aggregate Root owns an integer version column and every write path goes through it;
   ANY child-line write MUST check and increment Root version atomically (JPA OPTIMISTIC_FORCE_INCREMENT / SQL WHERE id=? AND version=?).
   Wire HTTP If-Match -&gt; expectedVersion -&gt; 412 (with If-Match) / 409 (without If-Match) end to end.
5. High-contention inventory hotspots (EquipmentStock) use atomic conditional SQL
   (UPDATE ... WHERE reserved_units + ? &lt;= total_units; detect failure via changes=0/rowsAffected=0,
   keeping SQL guards synced with domain rules) or short FOR UPDATE instead of optimistic retries.
6. CI runs automated fitness checks blocking setters, ORM leaks, cross-Aggregate graphs, and missing version.</code></pre>

<h3>8. How companies do it in practice</h3>
<ul>
  <li><strong>Project templates ban OSIV &amp; Lombok <code>@Data</code> on day one:</strong> Mature Spring Boot platform teams bake <code>spring.jpa.open-in-view: false</code> directly into their starter template and configure Checkstyle/ArchUnit/SpotBugs to reject Lombok <code>@Data</code> on any <code>@Entity</code> class, preventing years of silent N+1 and <code>hashCode</code> bugs before the first sprint even begins.</li>
  <li><strong>Query-count assertions in integration tests:</strong> Instead of trusting code review alone to spot N+1 queries, Node.js teams wrap Prisma client extensions (and Java teams use <code>datasource-proxy</code> / Hibernate statistics) to fail CI if <code>GET /api/bookings</code> executes more than a strict budget (e.g., <code>&lt;= 2</code> SQL queries regardless of whether 5 or 50 bookings exist).</li>
  <li><strong>Pragmatic migration on legacy outsourcing codebases (e.g., FPT Software projects):</strong> When you join an existing enterprise system with 100 Hibernate entities generated years ago with full getters and setters, do <em>not</em> propose rewriting every entity into 2-model Hexagonal overnight — no PM will approve that! Instead, apply the Strangler (Strangler Fig — gradually wrapping and replacing legacy modules piece by piece instead of a big-bang rewrite) mindset: keep thin CRUD screens untouched, isolate the 2–3 highest-bug Core Aggregates first, replace their setters with named domain methods, add <code>@Version</code> + <code>OPTIMISTIC_FORCE_INCREMENT</code>, and turn off OSIV module by module as read queries move to flat DTOs.</li>
  <li><strong>Unified 409/412 conflict contract with frontend:</strong> Backend teams standardize one error mapping — Prisma’s <code>P2025</code> (record not found on conditional version update) and Spring’s <code>ObjectOptimisticLockingFailureException</code> both translate into <code>409 Conflict</code> or <code>412 Precondition Failed</code> carrying the latest <code>ETag</code>, so React/Next.js shows a friendly <em>"Someone else updated this booking — reload changes"</em> banner instead of a scary <code>500 Internal Server Error</code>.</li>
</ul>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "What is an Anemic Domain Model, how do you spot it in a pull request, and is it always bad?"</strong>
    <br /><em>Model answer:</em> An Anemic Domain Model is a set of domain classes containing only fields, getters, and setters (e.g., Lombok <code>@Data</code> entities or plain Prisma rows) while all business logic sits in procedural <code>*Service</code> classes. You spot it by public setters like <code>setStatus()</code> or <code>setTotal()</code> and fat services duplicating the same <code>if</code> checks. It is NOT always bad — for simple CRUD tables with no complex invariants, Transaction Script is simpler and faster; it becomes an anti-pattern in a Core Domain with strict state transitions and cross-field invariants.
    <br /><em>Follow-up "why":</em> "Why does hiding setters matter if the controller already validates the request body?" → Because a single Aggregate is often called by multiple entry points (Web API, batch jobs, webhooks, message consumers); putting invariants inside the Aggregate guarantees no entry point can ever bypass them.
    <br /><em>Common mistake:</em> Saying "never use getters or CRUD services anywhere" — architects always weigh complexity against domain value.</li>
  <li><strong>[1–2 years] "Why does Spring Boot’s default <code>open-in-view=true</code> (OSIV) hurt production systems, and how does DDD solve <code>LazyInitializationException</code> cleanly?"</strong>
    <br /><em>Model answer:</em> OSIV keeps the Hibernate Session and database connection open throughout HTTP view/JSON serialization so lazy getters do not crash. Under load, this pins scarce HikariCP connections during slow network/JSON I/O and hides N+1 query storms (<code>1 + N</code> or <code>1 + 2N</code> SQL queries per list request). The clean DDD fix is: set <code>open-in-view=false</code>, remove cross-Aggregate <code>@ManyToOne</code>/<code>@OneToMany</code> pointers (keep flat IDs), eagerly fetch internal Aggregate lines via <code>JOIN FETCH</code> for writes, and serve read screens with dedicated flat SQL DTO queries.
    <br /><em>Follow-up "why":</em> "Why not just change every relationship to <code>FetchType.EAGER</code> instead?" → <code>EAGER</code> pulls giant multi-table graphs into memory on every single lookup even when a write use case only needs two columns, destroying memory and query latency.
    <br /><em>Common mistake:</em> Recommending <code>FetchType.EAGER</code> or calling <code>Hibernate.initialize()</code> randomly across controllers.</li>
  <li><strong>[2–3 years] "You added <code>@Version</code> to <code>LabBooking</code>, yet two concurrent requests still added 3 equipment lines each and broke your 5-unit limit. How did that happen, and how do you fix it?"</strong>
    <br /><em>Model answer:</em> With an inverse <code>@OneToMany(mappedBy = ...)</code> collection or when child rows are persisted through a separate child repository / direct SQL <code>INSERT</code>, both requests only inserted rows into <code>lab_booking_lines</code> without modifying any column on <code>lab_bookings</code> — so Hibernate/SQL never emitted an <code>UPDATE</code> on <code>lab_bookings</code> and never checked or incremented <code>version</code>! (Note: a parent-owned unidirectional <code>@OneToMany</code> + <code>@JoinColumn</code> collection does bump the parent version, whereas inverse <code>mappedBy</code> and separate child writes do not.) To fix it, force a Root version increment whenever any child inside the Aggregate changes: use <code>LockModeType.OPTIMISTIC_FORCE_INCREMENT</code> in JPA, or run an explicit conditional <code>UPDATE lab_bookings SET version = version + 1 WHERE id = ? AND version = ?</code> inside the Repository transaction in Node.js/SQL.
    <br /><em>Follow-up "why":</em> "What if the user opened the edit screen 10 minutes ago and clicks Save after someone else edited the booking?" → You must also pass <code>expectedVersion</code> from the client’s <code>If-Match</code> / <code>ETag</code> header and reject immediately if it differs from the loaded DB version, otherwise reloading the fresh row before saving silently overwrites the other user’s edit.
    <br /><em>Common mistake:</em> Assuming <code>@Version</code> on a parent table automatically detects concurrent inserts into an inverse <code>mappedBy</code> child table or separate child repository.</li>
  <li><strong>[3+ years / Senior] "When should you intentionally NOT use optimistic locking (<code>@Version</code>) on a DDD Aggregate, and what trade-off do you accept?"</strong>
    <br /><em>Model answer:</em> Avoid optimistic locking on high-contention hotspots where dozens or hundreds of concurrent requests race for the exact same row (such as the last 3 oscilloscopes in <code>EquipmentStock</code> or flash-sale inventory). Optimistic locking causes retry storms and wasted database work as almost every transaction collides. For simple numeric/state guards on one row, use an atomic conditional SQL statement (<code>UPDATE ... SET reserved = reserved + ? WHERE reserved + ? &lt;= total</code>); for complex multi-step rules under high contention, use a short pessimistic lock (<code>SELECT ... FOR UPDATE</code>) and keep transactions brief to avoid lock waits and deadlocks.
    <br /><em>Follow-up "why":</em> "What is the biggest danger of switching to pessimistic locking?" → Deadlocks when two transactions acquire locks in different orders, and thread/connection-pool starvation if anyone performs network I/O while holding the lock.
    <br /><em>Common mistake:</em> Treating optimistic locking as a universal silver bullet for every concurrency problem.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run all 6 demos on your machine</strong> from the repo root: <code>01-anemic-vs-rich-domain.ts</code>, <code>02-lazy-loading-n-plus-1-sqlite.ts</code>, <code>03-optimistic-lock-child-pitfall-sqlite.ts</code>, <code>04-anemic-orm-fitness-auditor.ts</code>, <code>node --test chay/swarch-7-5-anemic-jpa/05-anemic-jpa-locking.test.ts</code>, and <code>06-JavaOptimisticLockDemo.java</code> (if JDK 21 is installed).</li>
  <li><strong>Add a <code>removeEquipmentLine(assetId: string)</code> domain method</strong> inside <code>chay/swarch-7-5-anemic-jpa/src/domain/rich-lab-booking.ts</code> that only runs when <code>status === 'DRAFT'</code>, removes the matching line, and subtracts its deposit from <code>requiredDepositMinor</code> without ever dropping below 0.</li>
  <li><strong>Verify the Root version bump on child removal:</strong> Add Test #9 in <code>chay/swarch-7-5-anemic-jpa/05-anemic-jpa-locking.test.ts</code> loading the same booking in two variables (<code>tab1</code>, <code>tab2</code>), removing a line in <code>tab1</code> and saving via <code>saveWithRootVersionLock(tab1, 1)</code>, then proving <code>tab2</code> fails with <code>OPTIMISTIC_LOCK_CONFLICT</code> when trying to add a line against stale <code>version = 1</code>.</li>
  <li><strong>Trip the CI fitness auditor on purpose:</strong> Temporarily add <code>setStatus(s: BookingStatus) { this.status = s; }</code> to <code>src/domain/rich-lab-booking.ts</code>, run <code>04-anemic-orm-fitness-auditor.ts</code> to watch <code>src</code> turn <code>FAIL</code> with <code>DOMAIN_PUBLIC_SETTER_LEAK</code>, then remove the setter and re-verify <code>PASS</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>04-anemic-orm-fitness-auditor.ts</code> reports <code>src: Verdict: PASS | violations=0</code> AND <code>node --test chay/swarch-7-5-anemic-jpa/05-anemic-jpa-locking.test.ts</code> outputs <code>tests 9, pass 9, fail 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Anemic Domain Model</span><span class="v">Anti-pattern where domain classes only hold fields and public getters/setters while all business rules live in procedural services.</span></div>
  <div class="kv"><span class="k">Rich Domain Model</span><span class="v">Domain classes that encapsulate private state and expose intention-revealing methods guarding invariants on every transition.</span></div>
  <div class="kv"><span class="k">Impedance Mismatch</span><span class="v">Structural friction between relational tables/foreign keys and encapsulated object graphs in DDD.</span></div>
  <div class="kv"><span class="k">Lazy Loading &amp; <code>LazyInitializationException</code></span><span class="v">ORM proxy technique fetching associations on demand; crashes when accessed after the DB session/transaction closes.</span></div>
  <div class="kv"><span class="k">Open Session In View (OSIV)</span><span class="v">Spring JPA setting (<code>open-in-view</code>) keeping DB sessions open during HTTP rendering; hides N+1 storms and starves connection pools.</span></div>
  <div class="kv"><span class="k">Optimistic Locking (<code>@Version</code>)</span><span class="v">Concurrency control verifying a version column in <code>WHERE id = ? AND version = ?</code> on save so stale writes fail cleanly with 409/412.</span></div>
  <div class="kv"><span class="k"><code>OPTIMISTIC_FORCE_INCREMENT</code></span><span class="v">JPA lock mode forcing an Aggregate Root’s <code>@Version</code> to increment even when only internal child rows changed.</span></div>
  <div class="kv"><span class="k">Atomic Conditional SQL</span><span class="v">Single-statement update with a guard predicate (<code>WHERE reserved + ? &lt;= total</code>) preventing overselling on high-contention hotspots without retry storms.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Public getters/setters everywhere (Lombok <code>@Data</code>, mutable Prisma objects, <code>Object.assign</code>) signal an <strong>Anemic Domain Model</strong> that invites Mass Assignment and rule drift in Core Domains — keep thin CRUD for simple generic tables, and use Rich Domain Models where invariants matter.</li>
  <li>Never wire <code>@ManyToOne</code>/<code>@OneToMany</code> or deep Prisma <code>include</code> chains across Aggregate boundaries; reference external Aggregates by flat ID only and separate Persistence Entities from Pure Domain Aggregates in Core Domains.</li>
  <li>Always disable Spring’s <code>open-in-view</code> (<code>OSIV = false</code>): load a full write Aggregate explicitly inside a short transaction (<code>JOIN FETCH</code> / fixed 2 queries) and serve UI lists with <strong>1 flat SQL Read Query</strong> to eliminate hidden <code>1 + 2N</code> storms and held DB connections.</li>
  <li>Put <code>@Version</code> on every Aggregate Root, wire HTTP <code>If-Match</code> → <code>expectedVersion</code> end to end (<a href="/courses/api-design/learn?lessonSlug=api-5-4-dong-thoi">API Design 5.4</a>), and <strong>always force-increment the Root version</strong> whenever internal child lines change so parallel inserts cannot break Aggregate invariants.</li>
  <li>Know the limits of optimistic locking: on high-contention hotspots like <code>EquipmentStock</code>, prefer <strong>Atomic Conditional SQL</strong> or short pessimistic row locks over optimistic retry storms.</li>
  <li>Next, you will put all five tactical DDD building blocks together in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-6-lab">Lab 7.6 &amp; Milestone 7</a> before moving to cross-service Event-Driven Architecture in <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Chapter 8</a>.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Concurrency Control</span><span class="lc-sub">Authoritative reference on MVCC, row-level locks (FOR UPDATE), atomic conditional UPDATEs, and isolation levels.</span></span>
</a>
<a class="link-card" href="https://alistair.cockburn.us/hexagonal-architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">⬡</span>
  <span class="lc-body"><span class="lc-title">Alistair Cockburn — Hexagonal Architecture (Ports &amp; Adapters)</span><span class="lc-sub">Why ORM/JPA/Prisma adapters stay strictly outside your pure domain model so persistence traps cannot leak inward.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Automated Architecture Fitness Tests for Java</span><span class="lc-sub">Enforce zero jakarta.persistence annotations, zero Lombok @Data leaks, and clean persistence boundaries in CI.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Azure Architecture Center — Cloud Design Patterns</span><span class="lc-sub">Reference catalog covering CQRS read-query separation, optimistic concurrency, and data consistency trade-offs.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation (node:sqlite &amp; node:test)</span><span class="lc-sub">Official reference for the built-in DatabaseSync transactions and test runner powering all zero-dependency demos in this lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · Domain-Driven Design chiến thuật</span>
<h2>Mô hình miền thiếu máu, bẫy JPA/ORM và khoá lạc quan ở ranh giới aggregate</h2>
<p class="lead">Qua các Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">7.1</a> tới <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">7.4</a>, bạn đã dựng được một lõi DDD chiến thuật rất sạch cho LabFlow AI: Value Object (đối tượng giá trị) bất biến, Aggregate (cụm thực thể nhất quán) nhỏ bảo vệ bất biến thật, Repository theo Aggregate và Domain Event (sự kiện miền) ở thì quá khứ. Thế nhưng ngoài dự án thật — dù bạn dùng Spring Boot với JPA/Hibernate hay Node.js với Prisma — phần lõi sạch đó rất dễ âm thầm mục rỗng chỉ sau vài tháng vì ba cái bẫy gắn với tầng lưu trữ: <strong>Anemic Domain Model (mô hình miền thiếu máu)</strong> với getter/setter khắp nơi, <strong>lazy loading (tải lười) &amp; Open Session In View (OSIV — mở phiên CSDL suốt lúc dựng giao diện)</strong> của ORM phá vỡ ranh giới Aggregate, và <strong>khoá lạc quan (<code>@Version</code>) cấu hình thiếu</strong> nên bỏ lọt tranh chấp khi thêm dòng bảng con hoặc nghẽn nặng ở điểm nóng tồn kho. Bài này bóc trần cả ba cái bẫy bằng chuỗi demo TypeScript/Node.js + <code>node:sqlite</code> + OpenJDK 21 chạy thật, đưa bản mẫu chuẩn bên Spring Boot, và chốt <strong>ADR-0046</strong> trước khi bạn bước vào Lab Chương 7.</p>

<div class="callout ok"><p>↪ <strong>Đã học trên nền tảng ở</strong> (nhắc nhanh — bài này KHÔNG giảng lại header HTTP đồng thời hay cú pháp ORM cơ bản):</p>
<ul>
  <li><a href="/courses/api-design/learn?lessonSlug=api-5-4-dong-thoi">API Design · Bài 5.4 — Đồng thời: khoá lạc quan bằng ETag, If-Match và 412</a>: đã dạy khoá lạc quan ở tầng HTTP (<code>ETag</code> mạnh, <code>If-Match</code>, <code>412 Precondition Failed</code> và <code>304 Not Modified</code>).</li>
  <li><a href="/courses/spring-boot/learn?lessonSlug=sb-7-2-lazy-eager">Spring Boot · Bài 7.2 — Lazy vs eager, LazyInitializationException và open-in-view</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-7-5-khoa-lac-quan">Bài 7.5 — Khoá lạc quan và bi quan</a>: đã dạy cơ chế fetch của Hibernate, OSIV và chú thích <code>@Version</code> trong JPA.</li>
  <li><a href="/courses/prisma-orm/learn?lessonSlug=pr-7-3-khoa">Prisma ORM · Bài 7.3 — Khoá</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-2-n-cong-1">Bài 9.2 — N+1</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL · Bài 11.4 — Khoá dòng, lost update và deadlock</a>: đã dạy khoá ở mức CSDL và cách phát hiện truy vấn N+1 trong ORM.</li>
</ul>
<p>Bài này đi sâu ở <strong>tầm kiến trúc DDD chiến thuật</strong>: vì sao entity ORM đầy getter/setter trượt thành mô hình miền thiếu máu (và khi nào Transaction Script đơn giản lại hoàn toàn ổn), đồ thị đối tượng tải lười phá quy tắc Aggregate của Vernon ra sao ở cả JPA lẫn Prisma, vì sao gắn <code>@Version</code> lên Aggregate Root VẪN hỏng bất biến nếu thao tác thêm dòng bảng con không ép tăng <code>version</code> của Root, và cách nối thông <code>expectedVersion</code> xuyên từ HTTP <code>If-Match</code> xuống tận câu lệnh SQL.</p></div>

<h3>1. Mô hình miền thiếu máu: vì sao getter/setter khắp nơi là dấu hiệu báo động kiến trúc</h3>
<p>Năm 2003, Martin Fowler đặt tên thuật ngữ <strong>Anemic Domain Model (mô hình miền thiếu máu)</strong> (bài <em>"Anemic Domain Model"</em> trên martinfowler.com) để chỉ một anti-pattern (phản mẫu thiết kế) phổ biến nhất trong các hệ thống backend Java và TypeScript: các lớp trông có vẻ là đối tượng nghiệp vụ vì mang tên <code>LabBooking</code>, <code>Student</code> hay <code>Invoice</code>, nhưng bên trong lại <strong>không có bất kỳ hành vi nghiệp vụ nào</strong> — chỉ toàn trường dữ liệu, getter và setter — còn mọi quy tắc thật đều bị đẩy ra các lớp <code>*Service</code> thủ tục phình to hàng nghìn dòng.</p>

<p><strong>Liên tưởng đời thường — Tờ phiếu giấy trắng để trên bàn hành lang vs. hộp phê duyệt có dấu niêm phong:</strong> Một <strong>Anemic Domain Model</strong> giống như đặt tờ phiếu đặt phòng lab trên bàn công cộng kèm cây bút: bất kỳ ai — sinh viên, script quản trị, cron job hay controller bị lỗi — đều có thể tiện tay gạch bỏ <code>status = DRAFT</code>, tự viết <code>CONFIRMED</code> và để nguyên <code>paidDeposit = 0</code> mà chẳng qua một chốt kiểm nào. Ngược lại, <strong>Rich Domain Model (mô hình miền giàu hành vi)</strong> giống một hộp phê duyệt niêm phong chỉ có đúng một khe nhận lệnh: bạn không sửa trực tiếp các ô trên phiếu được; bạn phải gọi <code>booking.confirm()</code>, và chính chiếc hộp tự từ chối đóng dấu <code>CONFIRMED</code> nếu tiền cọc chưa đủ hoặc phiếu không còn ở trạng thái <code>DRAFT</code>.</p>

<p>Vì sao các đội lập trình rất dễ trượt sang mô hình thiếu máu mà không hề hay biết? Vì chính ORM gần như "mời gọi" bạn làm vậy! Bên Spring Boot, lập trình viên tiện tay gắn Lombok <code>@Data</code> (âm thầm sinh public getter và public setter cho mọi trường) lên lớp <code>@Entity</code> vì JPA đòi constructor không tham số. Bên Node.js/TypeScript, lập trình viên truyền thẳng object phẳng có thể sửa (mutable) trả ra từ <code>prisma.labBooking.findUnique(...)</code> qua ba tầng Express service rồi tiện đâu gán thẳng <code>booking.status = 'CONFIRMED'</code> ở đó. Sáu tháng sau, LabFlow có bốn cửa vào cùng đụng tới phiếu đặt phòng (API web sinh viên, công cụ nhập hàng loạt của admin, cron huỷ phiếu quá hạn, webhook check-in IoT): ba chỗ nhớ kiểm trần 2 máy hiệu chuẩn, một chỗ quên — thế là dữ liệu hỏng lặng lẽ chui thẳng vào PostgreSQL.</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Anemic Domain Model (Getter/setter khắp nơi)</th>
      <th>Rich Domain Model (Hành vi + bất biến nằm bên trong)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cách đổi trạng thái</strong></td>
      <td>Public setter (<code>setStatus()</code>, <code>setLines()</code>) hoặc trường phẳng Prisma/DTO mở toang cho mọi nơi gán tuỳ tiện.</td>
      <td>Trường <code>private</code>; chỉ đổi qua phương thức mang ý nghĩa nghiệp vụ (<code>addEquipmentLine()</code>, <code>recordDepositPayment()</code>, <code>confirm()</code>).</td>
    </tr>
    <tr>
      <td><strong>Nơi đặt bất biến (invariants)</strong></td>
      <td>Rải rác ở <code>BookingService</code>, <code>AdminService</code>, controller, batch script — rất dễ lặp code và lệch luật giữa các cửa vào.</td>
      <td>Một nguồn sự thật duy nhất ngay trong Aggregate Root; không thể tồn tại một phiếu <code>CONFIRMED</code> thiếu tiền cọc trong RAM.</td>
    </tr>
    <tr>
      <td><strong>Kiểm thử đơn vị (Unit test)</strong></td>
      <td>Phải mock repository, entity manager và năm service phụ thuộc chỉ để kiểm tra một luật tiền cọc.</td>
      <td>Không cần mock nào: khởi tạo <code>RichLabBooking</code>, gọi <code>confirm()</code>, kiểm tra lỗi <code>INSUFFICIENT_DEPOSIT</code> trong chưa tới 1 ms.</td>
    </tr>
    <tr>
      <td><strong>Mặt bảo mật</strong></td>
      <td>Mở rộng bề mặt cho lỗ hổng <strong>Mass Assignment (gán hàng loạt trái phép)</strong> khi <code>Object.assign</code> / Jackson bind thẳng vào setter.</td>
      <td>Không tồn tại setter để bind; DTO HTTP bắt buộc phải ánh xạ tường minh sang lệnh nghiệp vụ có tên.</td>
    </tr>
  </tbody>
</table>

<p><strong>Sự trung thực kiến trúc quan trọng — Anemic / Transaction Script (kịch bản giao dịch) KHÔNG phải lúc nào cũng là tội lỗi!</strong> Nhớ lại <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Bài 5.5</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Bài 6.2</a>: nếu một màn hình chỉ là bảng CRUD mỏng thuộc Miền chung/Miền hỗ trợ không có bất biến phức tạp giữa nhiều trường (ví dụ danh mục toà nhà khuôn viên FPTU hay danh sách câu hỏi FAQ tĩnh của LabFlow), một service CRUD đơn giản với Prisma/JPA lại rẻ, ngắn và hoàn toàn hợp lý. Phản mẫu này chỉ gây đau đớn thật sự khi bạn đặt Anemic Model vào <strong>Core Domain (miền cốt lõi)</strong> đầy chuyển trạng thái và bất biến liên trường như <code>LabBooking</code> — chịu đủ sự rườm rà của lớp OOP/ORM nhưng lại đánh mất sạch lợi ích đóng gói của OOP.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gắn Lombok <code>@Data</code> / <code>@Setter</code> lên JPA Entity hoặc gọi <code>Object.assign(entity, req.body)</code> bên Node.js.</strong> Hai dòng code cho "nhanh tay" phá sạch mọi bất biến bạn dày công thiết kế cả Chương 7: bất kỳ controller, script hay payload tấn công nào cũng có thể lật <code>status</code> hay xoá về 0 cột <code>requiredDepositMinor</code> mà bỏ qua luật miền. Tệ hơn nữa, Lombok <code>@Data</code> trên JPA <code>@Entity</code> còn tự sinh <code>equals()</code>, <code>hashCode()</code> và <code>toString()</code> chạm vào mọi trường — kể cả các quan hệ <code>LAZY</code>! <strong>Cách tránh:</strong> Cấm public setter và Lombok <code>@Data</code> trên các mô hình Core Domain; chỉ nhận command DTO bất biến tường minh ở rìa HTTP rồi gọi phương thức hành vi trên Aggregate.</p></div>

<h3>2. Bẫy JPA và ORM âm thầm phá vỡ ranh giới Aggregate</h3>
<p>CSDL quan hệ lưu các bảng phẳng nối nhau bằng khoá ngoại; DDD mô hình hoá các cụm đối tượng gắn kết được canh gác bởi một Aggregate Root. Độ vênh cấu trúc đó gọi là <strong>Object-Relational Impedance Mismatch (sự lệch pha đối tượng – quan hệ)</strong>. Khi một ORM như Hibernate/JPA (hoặc Prisma với chuỗi <code>include</code> lồng nhau) cố giấu SQL sau những cú chấm điều hướng đối tượng trong suốt, bốn lỗi kiến trúc khó chịu lập tức xuất hiện.</p>

<h4>2.1 Ánh xạ 1-mô-hình vs. 2-mô-hình: JPA <code>@Entity</code> có nên kiêm luôn Domain Aggregate?</h4>
<p>Trước khi gỡ bẫy lazy loading, đội nào cũng đứng trước ngã rẽ thiết kế rất cụ thể (nối tiếp <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-3-spring-hexagonal">Bài 5.3</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">Bài 7.3</a>): để JPA <code>@Entity</code> kiêm luôn Domain Aggregate (<strong>1-Mô-hình</strong>), hay tách riêng một Domain Aggregate thuần không dính framework với Persistence Entity (<strong>2-Mô-hình</strong>)? Trước tiên, hãy theo dõi đường đi của một lệnh ghi trong luồng <strong>2-Mô-hình</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. HTTP → App Service</span><span class="lz-t">Nhận lệnh + <code>If-Match</code></span><span class="lz-d">Controller đọc command DTO cùng <code>expectedVersion</code> từ client, rồi gọi Application Service chạy trong giao dịch.</span></div>
  <div class="lz-step"><span class="lz-k">2. DB → JPA Entity → Mapper</span><span class="lz-t">Nạp &amp; <code>reconstitute()</code></span><span class="lz-d">Repository nạp <code>LabBookingJpaEntity</code> (kèm cột <code>version</code>) và Mapper dựng lại <code>RichLabBooking</code> thuần bằng <code>reconstitute()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Aggregate (Domain)</span><span class="lz-t">Giữ chặt bất biến</span><span class="lz-d">Phương thức miền (như <code>addEquipmentLine()</code> hay <code>confirm()</code>) kiểm tra luật nghiệp vụ trong RAM mà không import ORM.</span></div>
  <div class="lz-step"><span class="lz-k">4. Aggregate → Mapper → JPA Entity</span><span class="lz-t"><code>toSnapshot()</code> → <code>toEntity()</code></span><span class="lz-d">Mapper đọc bản chụp đóng băng rồi chép các trường — <strong>kèm đúng <code>version</code> đã nạp</strong> — sang <code>LabBookingJpaEntity</code>.</span></div>
  <div class="lz-step"><span class="lz-k">5. JPA Entity → DB</span><span class="lz-t">Lưu &amp; tăng <code>version</code></span><span class="lz-d">Repository lưu với chốt khoá lạc quan (<code>WHERE id = ? AND version = ?</code>), commit rồi trả <code>ETag</code> mới về HTTP.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lõi trong (<code>domain/</code>)</span><span class="lz-v"><strong>Pure Rich Domain Aggregate</strong> (<code>RichLabBooking</code>): 0 import JPA/Prisma, không bị ép để public constructor rỗng, trả bản chụp bất biến qua <code>toSnapshot()</code>, nạp lại từ lưu trữ bằng <code>RichLabBooking.reconstitute()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Ranh giới Adapter (<code>persistence/</code>)</span><span class="lz-v"><strong>Bộ ánh xạ tường minh + Aggregate Repository</strong>: dịch qua lại giữa <code>RichLabBooking</code> và dòng/entity lưu trữ, bảo toàn <code>version</code> đã nạp, ép tăng <code>version</code> nguyên tử của Root và nắm toàn quyền chiến lược truy vấn SQL/JPA.</span></div>
  <div class="lz-layer"><span class="lz-k">Rìa lưu trữ (ORM / SQL)</span><span class="lz-v"><strong>Persistence Entity / Bảng SQL</strong> (<code>LabBookingJpaEntity</code> mang <code>@Entity</code>, <code>@Version</code>, hoặc dòng SQLite/Prisma): tối ưu cho index quan hệ và tiến hoá schema mà không làm rò proxy ORM vào luật nghiệp vụ.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Cách chọn</th>
      <th>Được gì</th>
      <th>Trả giá gì</th>
      <th>Khi nào chọn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1-Mô-hình (JPA <code>@Entity</code> kiêm luôn Domain Aggregate)</strong></td>
      <td>Không phải viết code ánh xạ qua lại; Hibernate dirty checking (tự phát hiện trường bị sửa trên entity đang quản lý để tự bắn <code>UPDATE</code> lúc commit) tự theo dõi thay đổi.</td>
      <td>Lớp miền phải chiều theo luật JPA (constructor không tham số, không được để lớp/trường <code>final</code> cho proxy, dính chú thích ORM trong <code>domain/</code>, dễ dính ghi nhầm do dirty checking).</td>
      <td>Đội Spring Boot nhỏ, gấp tiến độ, bảng khớp 1-1 với mô hình miền — với điều kiện VẪN cấm public setter, cấm <code>@ManyToOne</code> xuyên Aggregate và giữ <code>OSIV=false</code>.</td>
    </tr>
    <tr>
      <td><strong>2-Mô-hình (Pure Domain + Persistence Entity riêng)</strong></td>
      <td>Thư mục <code>domain/</code> sạch bóng framework 100%; đổi cấu trúc bảng hoặc nâng cấp ORM không đụng luật nghiệp vụ; khớp tự nhiên với Node.js/TypeScript + Prisma/SQLite.</td>
      <td>Phải bảo trì hàm ánh xạ (<code>reconstitute()</code> / <code>toEntity()</code> / <code>toRow()</code>) mỗi khi thêm hoặc đổi cột — và <strong>bắt buộc</strong> phải giữ đúng <code>version</code> xuyên qua Aggregate và Mapper.</td>
      <td>Core Domain nhiều bất biến phức tạp (<code>LabBooking</code> của LabFlow), Kiến trúc Hexagonal (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-3-spring-hexagonal">5.3</a>) hoặc sản phẩm chạy nhiều năm cần bảo vệ lõi miền.</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Bẫy cốt lõi của hướng 2-Mô-hình khi có <code>@Version</code>:</strong> Khi tách Domain Aggregate khỏi JPA Entity, Aggregate miền <strong>bắt buộc phải mang theo giá trị <code>version</code> đã nạp từ CSDL</strong>, và hàm <code>toEntity(aggregate)</code> trong mapper <strong>phải gán lại đúng giá trị đó vào JPA Entity trước khi gọi <code>save()</code></strong>. Nếu mapper tạo entity mới với <code>version = 0</code> (hoặc <code>null</code>), hoặc adapter nạp lại bản mới nhất từ DB rồi chép đè trường mà không đối chiếu <code>aggregate.version()</code>, khoá lạc quan sẽ <strong>âm thầm bị vô hiệu hoá</strong> (xem mã mapper chuẩn ở Mục 5).</p></div>

<h4>2.2 Lazy loading vs. ranh giới Aggregate — và cái bẫy Open Session In View (OSIV)</h4>
<p>Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2</a> bạn đã học quy tắc của Vaughn Vernon: <strong>chỉ tham chiếu Aggregate khác bằng ID</strong> (<code>studentId</code>, <code>roomCode</code>), tuyệt đối không giữ con trỏ đối tượng sống. Hãy xem chuyện gì xảy ra khi một dev bỏ qua quy tắc đó trong JPA và khai báo <code>@ManyToOne(fetch = FetchType.LAZY) private Student student;</code> kèm <code>@OneToMany(fetch = FetchType.LAZY) private List&lt;BookingLine&gt; lines;</code> ngay trên <code>LabBooking</code>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu chọn <code>FetchType.EAGER</code> xuyên Aggregate</div><div class="lz-nsub">Nạp một phiếu <code>LabBooking</code> kéo theo cả <code>Student</code> → <code>Department</code> → <code>Room</code> → hàng trăm dòng không liên quan ở MỌI lần tìm, biến lệnh ghi đơn giản thành câu JOIN khổng lồ và ngốn RAM.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu chọn <code>FetchType.LAZY</code> với <code>OSIV = false</code></div><div class="lz-nsub">Hàm service có <code>@Transactional</code> kết thúc là đóng Hibernate Session. Một mili-giây sau, Jackson ở Controller cố chuyển <code>booking.getStudent().getFullName()</code> sang JSON và nổ ngay <strong><code>LazyInitializationException: no Session</code></strong>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">"Thuốc độc chữa cháy": để nguyên <code>spring.jpa.open-in-view=true</code> (OSIV)</div><div class="lz-nsub">Mặc định lịch sử của Spring Boot giữ Hibernate Session — cùng kết nối PostgreSQL quý giá từ HikariCP (bể kết nối CSDL mặc định của Spring Boot) — mở suốt vòng đời HTTP request! Dựng JSON cho 10 phiếu lập tức bắn <strong>1 + 10 + 10 = 21 câu SQL</strong> (bão N+1 ẩn) trong khi ghim chặt kết nối CSDL suốt lúc render JSON hay chờ mạng ngoài.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cách chữa đúng chuẩn DDD Aggregate (Cả JPA lẫn Node.js/Prisma)</div><div class="lz-nsub">Giữ <strong>0 quan hệ đối tượng xuyên Aggregate</strong> (chỉ lưu <code>studentId</code> &amp; <code>roomCode</code>). Tắt <code>open-in-view=false</code>. Trên <strong>đường Ghi (Command)</strong>, nạp trọn 1 Aggregate (Root + dòng <code>lines</code> nội bộ) tường minh trong TX ngắn (<code>JOIN FETCH</code> hoặc 2 câu SQL cố định). Trên <strong>đường Đọc/Danh sách (Query)</strong>, chạy đúng <strong>1 câu SQL phẳng</strong> trả DTO bất biến (mở đường tự nhiên sang CQRS ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Bài 9.4</a>).</div></div></div>
</div>

<p><strong>Bệnh tương đương bên Node.js / Prisma là gì?</strong> Prisma không dùng lazy proxy ngầm nên bạn thoát lỗi <code>LazyInitializationException</code> — <em>nhưng</em> các đội Node.js lại hay dính cái bẫy song sinh là <strong>"Prisma include sprawl" (phình <code>include</code> tràn lan)</strong>: viết một hàm dùng chung <code>prisma.labBooking.findMany({ include: { student: { include: { department: true } }, room: true, lines: true } })</code> rồi gọi cho cả lệnh ghi lẫn màn hình danh sách, kéo cả đồ thị lớn xuyên ranh giới Aggregate và vô tình sửa chéo nhiều bảng trong cùng một <code>$transaction</code> khổng lồ. Cách trị giống hệt bên JPA: Repository đường ghi chỉ chạm đúng các bảng thuộc một Aggregate, còn màn hình danh sách dùng truy vấn đọc phẳng với <code>select</code> chặt chẽ.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bật hoặc để mặc định <code>spring.jpa.open-in-view=true</code> (OSIV) để "dập tắt" <code>LazyInitializationException</code>.</strong> Bật OSIV che giấu lỗi rò rỉ ranh giới kiến trúc khi dev chạy máy cá nhân với 5 dòng dữ liệu, rồi gây cạn sạch connection pool trên production ngay khi 50 sinh viên cùng mở trang lịch phòng lab hoặc khi controller gọi một API ngoài chậm trong lúc vẫn ôm khư khư kết nối HikariCP. <strong>Cách tránh:</strong> Luôn đặt <code>spring.jpa.open-in-view: false</code> ngay ngày đầu dự án (chính Spring Boot cũng in cảnh báo lúc khởi động nếu bạn quên tắt!), tuyệt đối không trả JPA Entity ra khỏi Controller, và nạp đủ dữ liệu cần thiết ngay trong giao dịch hoặc câu truy vấn đọc phẳng.</p></div>

<h4>2.3 Ba cái bẫy tinh vi khác của JPA/Hibernate hay đánh úp kỹ sư DDD</h4>
<ul>
  <li><strong>Dirty Checking (kiểm tra bẩn) âm thầm:</strong> Bên trong hàm Spring <code>@Transactional</code>, Hibernate giữ bản chụp của mọi <code>@Entity</code> đang được quản lý (managed). Nếu một hàm phụ vô tình sửa một trường trên entity đó — dù bạn <em>chưa hề</em> gọi <code>repository.save(entity)</code> — Hibernate vẫn tự động bắn <code>UPDATE</code> lúc commit! Tách Pure Domain Aggregate (2-mô-hình) triệt tiêu hoàn toàn ghi nhầm; còn nếu dùng 1-mô-hình, luôn gắn <code>@Transactional(readOnly = true)</code> cho mọi ca chỉ đọc.</li>
  <li><strong><code>equals()</code> / <code>hashCode()</code> dựa vào <code>@GeneratedValue</code> ID:</strong> Nếu entity tính <code>hashCode()</code> theo <code>@Id</code> do CSDL tự sinh, mã băm ban đầu tính từ <code>null</code> trước <code>persist()</code> rồi đổi sang ví dụ <code>42L</code> sau <code>INSERT</code>. Đưa entity đó vào <code>HashSet</code> trước khi lưu, lưu xong gọi <code>set.contains(entity)</code> sẽ trả <code>false</code> — phần tử "bốc hơi" ngay trong bucket cũ! Trong DDD, hãy cấp ID Aggregate <em>từ trong tầng miền trước khi lưu</em> (UUIDv7 hoặc mã nghiệp vụ như <code>BKG-20261217-0001</code>) để định danh bất biến ngay từ giây khởi tạo.</li>
  <li><strong><code>toString()</code> / ghi log kích nổ truy vấn lười ẩn:</strong> Một dòng <code>log.debug("Loaded {}", booking)</code> trên entity gắn Lombok <code>@ToString</code> sẽ duyệt qua mọi tập hợp lazy, bắn thêm hàng loạt câu SQL chỉ khi bạn bật log debug. Luôn loại trừ quan hệ khỏi <code>toString()</code> — hoặc tốt nhất chỉ log snapshot bất biến / ID.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Để <code>equals()</code>/<code>hashCode()</code> sinh tự động phụ thuộc vào ID sinh ở CSDL hoặc tập hợp <code>LAZY</code>.</strong> Code của bạn chạy unit test xanh mướt khi tự gán ID giả, rồi lên production lại âm thầm nhân đôi dòng trong <code>Set&lt;BookingLine&gt;</code> hoặc ném <code>LazyInitializationException</code> ngay trong <code>HashMap.get()</code>. <strong>Cách tránh:</strong> Tự cấp ID Aggregate trước khi lưu (UUID/ULID/mã miền), so sánh Value Object bằng toàn bộ thuộc tính bất biến (Java <code>record</code>), và không bao giờ đưa quan hệ lazy vào <code>equals</code>, <code>hashCode</code> hay <code>toString</code>.</p></div>

<h3>3. Khoá lạc quan (<code>@Version</code>) ở ranh giới Aggregate — và cái bẫy bảng con</h3>
<p>Ở <a href="/courses/api-design/learn?lessonSlug=api-5-4-dong-thoi">API Design Bài 5.4</a>, bạn đã học cách HTTP dùng <code>ETag</code> mạnh và header <code>If-Match</code> để chặn hai tab trình duyệt ghi đè mất dữ liệu của nhau trên một tài nguyên đơn lẻ. Ở tầng JPA/CSDL, cơ chế tối thiểu của <code>@Version</code> rất gọn: khi lưu một entity đã sửa, Hibernate tự sinh câu <code>UPDATE lab_bookings SET ..., version = version + 1 WHERE id = ? AND version = ?</code>; nếu thấy <code>0</code> dòng bị cập nhật (tức giao dịch khác đã tăng <code>version</code> trước đó), Hibernate ném <code>OptimisticLockException</code> và Spring dịch sang <code>ObjectOptimisticLockingFailureException</code>. Điểm tối quan trọng: <code>@Version</code> <strong>chỉ chặn được ghi đè khi mọi lần ghi đều đi qua cùng entity có cột version</strong> (hoặc tự kiểm và tăng đúng cột <code>version</code> đó) — bất kỳ câu SQL trực tiếp hay batch job nào ghi thẳng vào bảng mà bỏ qua <code>version</code> đều vượt mặt được nó.</p>
<p>Giờ hãy phóng to <em>xuống dưới</em> một Aggregate DDD trải qua nhiều bảng: <strong>một Aggregate thường lưu trên nhiều bảng quan hệ</strong> (ví dụ bảng Root <code>lab_bookings</code> và bảng con <code>lab_booking_lines</code>). Chính điều này sinh ra một cái bẫy kinh điển phá vỡ khoá lạc quan ngay cả khi bạn đã gắn <code>@Version</code>!</p>

<h4>3.1 Bẫy <code>@Version</code> trên bảng con (và vì sao bắt buộc ép tăng version của Root)</h4>
<p>Giả sử <code>LabBooking</code> giữ bất biến nghiệp vụ: <strong>tối đa 5 thiết bị trên mỗi phiếu</strong>. Sinh viên Minh mở hai tab trình duyệt trên cùng phiếu nháp <code>BKG-RACE-BUGGY</code> (đang ở <code>version = 1</code>, <code>0</code> thiết bị). Tab A bấm thêm <em>+3 đồng hồ vạn năng</em>; Tab B bấm thêm <em>+3 cảm biến</em> cùng đúng một thời điểm:</p>
<ol>
  <li>Cả hai giao dịch đều đọc <code>BKG-RACE-BUGGY (version = 1, totalUnits = 0)</code>.</li>
  <li>Cả hai đều vượt qua luật trong RAM của Aggregate: <code>0 + 3 &lt;= 5</code>.</li>
  <li>Bây giờ hãy nhìn câu SQL sinh ra khi một dòng con được chèn vào bảng <code>lab_booking_lines</code> mà KHÔNG sửa bất kỳ cột nào trên bảng cha <code>lab_bookings</code>: <strong>với quan hệ <code>@OneToMany(mappedBy = ...)</code> (phía nghịch đảo — đúng như mã mẫu ở Mục 5) hoặc khi dòng con được lưu qua repository riêng / câu <code>INSERT</code> SQL trực tiếp, Hibernate/SQL không bắn <code>UPDATE</code> lên bảng cha nên không kiểm tra hay tăng <code>lab_bookings.version</code></strong>! (Lưu ý: bẫy này rơi vào collection nghịch đảo <code>mappedBy</code> và thao tác ghi bảng con tách riêng; còn với collection do bên cha sở hữu một chiều <code>@OneToMany</code> + <code>@JoinColumn</code>, Hibernate <em>vẫn</em> tăng <code>version</code> của cha.)</li>
  <li>Cả hai câu <code>INSERT INTO lab_booking_lines</code> đều commit trót lọt — và phiếu trong PostgreSQL giờ chứa <strong>6 thiết bị (&gt; trần 5)</strong> trong khi <code>lab_bookings.version</code> VẪN đứng yên ở <code>1</code>!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Đọc đồng thời</span><span class="lz-t">Tab A &amp; Tab B cùng đọc <code>v=1</code></span><span class="lz-d">Hai tab cùng nạp <code>BKG-RACE-SAFE</code> ở <code>version=1</code> (0 thiết bị). Cả hai qua chốt cục bộ <code>0 + 3 &lt;= 5</code>.</span></div>
  <div class="lz-step"><span class="lz-k">2. Chốt CAS trên Root</span><span class="lz-t">Tab A tăng Root <code>v=1 → 2</code></span><span class="lz-d">Repository chạy câu SQL <strong>CAS (compare-and-set — kiểm rồi ghi nguyên tử)</strong> <code>UPDATE lab_bookings SET ..., version = version + 1 WHERE id = ? AND version = 1</code> (hoặc JPA <code>OPTIMISTIC_FORCE_INCREMENT</code>) rồi ghi các dòng con. Commit thành công!</span></div>
  <div class="lz-step"><span class="lz-k">3. Bắt xung đột</span><span class="lz-t">Tab B trượt trên <code>version = 1</code></span><span class="lz-d">Tab B chạy cùng câu UPDATE Root với <code>WHERE id = ? AND version = 1</code>. Không dòng nào khớp (<code>changes = 0</code>) vì CSDL đã lên <code>v=2</code>! Giao dịch rollback sạch cả dòng con.</span></div>
  <div class="lz-step"><span class="lz-k">4. Trả 409 / 412 sạch</span><span class="lz-t">API báo xung đột + ETag mới</span><span class="lz-d">Controller đổi <code>OPTIMISTIC_LOCK_CONFLICT</code> thành HTTP <code>409 Conflict</code> (hoặc <code>412 Precondition Failed</code> khi client gửi <code>If-Match</code>). Bất biến giữ vững ở <code>3/5</code> thiết bị!</span></div>
</div>

<p><strong>Quy tắc bất di bất dịch trong DDD:</strong> Mọi bảng Aggregate Root phải có cột số nguyên <code>version</code>, và <strong>MỌI thao tác ghi vào BẤT KỲ bảng con nội bộ nào của Aggregate đó BẮT BUỘC phải kiểm tra và tăng nguyên tử cột <code>version</code> của Root</strong> ngay trong cùng giao dịch CSDL. Bên JPA/Hibernate, hãy khoá thực thể Root bằng <code>LockModeType.OPTIMISTIC_FORCE_INCREMENT</code> (để Hibernate luôn bắn tường minh <code>UPDATE lab_bookings SET version = version + 1 WHERE id = ? AND version = ?</code> dù chỉ thêm/xoá dòng con). Bên Node.js/SQL/Prisma, luôn chạy câu điều kiện <code>UPDATE lab_bookings ... WHERE id = ? AND version = ?</code> trong giao dịch của Aggregate Repository trước khi ghi dòng con (chứng minh chạy thật ở Demo 3!).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên truyền <code>expectedVersion</code> từ client xuống (lỗi "nạp lại bản mới rồi ghi đè mù").</strong> Giả sử Tab A mở phiếu lúc <code>v=1</code>, để đó 5 phút rồi bấm Lưu. Trong lúc đó Tab B đã sửa phiếu lên <code>v=2</code>. Nếu API backend bỏ qua <code>If-Match</code> / <code>expectedVersion</code>, gọi <code>booking = repo.findById(id)</code> (nạp ngay bản <code>v=2</code>!), chép đè trường từ form của Tab A rồi gọi <code>save(booking)</code>, SQL kiểm <code>WHERE version = 2</code> và <strong>CHẤP NHẬN LUÔN — xoá sạch công sức của Tab B dù bạn có gắn <code>@Version</code>!</strong> <strong>Cách tránh:</strong> Luôn nối thông <code>ETag</code>/<code>If-Match</code> của HTTP (<a href="/courses/api-design/learn?lessonSlug=api-5-4-dong-thoi">API Design 5.4</a>) trực tiếp với cột <code>version</code> của Aggregate Root, truyền <code>expectedVersion</code> vào Application Service và từ chối ngay với <code>412 Precondition Failed</code> nếu <code>expectedVersion !== loaded.getVersion()</code> (kiểm chứng ở Demo 5 Test #6!).</p></div>

<h4>3.2 Khoá lạc quan (<code>@Version</code>) vs. Khoá bi quan (<code>SELECT ... FOR UPDATE</code>) vs. SQL điều kiện nguyên tử: biết khi nào <code>@Version</code> là SAI công cụ</h4>
<p>Khoá lạc quan không phải phép màu — ngay tên gọi đã nói lên giả định của nó: bạn <strong>lạc quan</strong> rằng xung đột hiếm khi xảy ra. Giả định đó đúng tuyệt đối với <code>LabBooking</code> (thường chỉ 1 sinh viên hoặc 1 trợ giảng sửa một phiếu tại một thời điểm). Nhưng giờ hãy hỏi: điều gì xảy ra lúc 08:00 sáng thứ Hai tuần đồ án khi <strong>20 sinh viên cùng bấm "Giữ máy hiện sóng <code>EQ-OSC-01</code>" mà kho <code>EquipmentStock</code> chỉ còn đúng 3 máy</strong>? Với khoá lạc quan, cả 20 yêu cầu cùng đọc ảnh chụp cũ <code>version = 1</code>: ở lượt đầu, 1 người thắng ngay còn 19 người đụng xung đột version; khi 19 người đó nạp lại và thử lại, thêm 2 người thắng (đủ cả 3 máy trong kho) còn 17 người thấy hết hàng. Đó là lý do ở Demo 3 Kịch bản 3A ra đúng phép tính <strong>20 lượt đầu + 19 lượt thử lại = 39 lượt đụng DB</strong> (19 xung đột), còn SQL điều kiện nguyên tử (Kịch bản 3B) chỉ tốn <strong>đúng 20 lượt và 0 xung đột</strong>. Lưu ý rằng trong mô phỏng một tiến trình này, 19 lượt thử lại mới là một vòng thêm (chưa phải "bão" nhiều vòng) — ưu thế nhìn thấy ngay ở đây là <strong>ít việc thừa và ít kết nối CSDL bị giữ hơn</strong>, còn trên hệ thống nhiều kết nối song song ngoài thực tế khi các vòng thử lại tiếp tục va vào nhau thì chi phí càng đội lên mạnh hơn. Hãy so sánh sòng phẳng cả ba chiến lược đồng thời:</p>

<table>
  <thead>
    <tr>
      <th>Chiến lược</th>
      <th>Cơ chế</th>
      <th>Hợp nhất ở đâu trong LabFlow AI</th>
      <th>Đánh đổi chính / khi nào tránh</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Optimistic Locking (Khoá lạc quan — <code>@Version</code> + Force Increment)</strong></td>
      <td>Không giữ khoá CSDL lúc đọc hay lúc người dùng suy nghĩ; Hibernate bắn <code>UPDATE ... SET version = version + 1 WHERE id = ? AND version = ?</code> lúc commit (0 dòng ⇒ <code>OptimisticLockException</code>).</td>
      <td><code>LabBooking</code> (tranh chấp thấp trên từng phiếu, người dùng giữ form mở lâu qua HTTP <code>If-Match</code>).</td>
      <td>Chỉ chặn được khi mọi lần ghi đi qua cùng entity có <code>version</code>; gây thử lại lãng phí và tốn tải DB trên điểm nóng tranh chấp cao (vd 100 người giành 1 máy cuối cùng).</td>
    </tr>
    <tr>
      <td><strong>Atomic Conditional SQL (SQL cập nhật có điều kiện nguyên tử)</strong></td>
      <td>Một câu SQL duy nhất giữ khoá dòng vài micro-giây, vừa kiểm bất biến vừa cập nhật trong 1 lượt: <code>UPDATE equipment_stocks SET reserved_units = reserved_units + 1, version = version + 1 WHERE asset_id = ? AND reserved_units + 1 &lt;= total_units</code>. Phát hiện thất bại (hết kho) qua số dòng bị ảnh hưởng: <code>changes === 0</code> (SQLite/Node) hoặc <code>rowsAffected == 0</code> (JDBC / Spring Data <code>@Modifying</code>).</td>
      <td>Bộ đếm nóng và giữ chỗ tồn kho (<code>EquipmentStock</code>) khi luật kiểm nằm gọn trong một điều kiện trên một dòng.</td>
      <td>Chỉ dùng được cho điều kiện số/trạng thái đơn giản trên một dòng; <strong>cảnh báo đánh đổi:</strong> cách này đi vòng qua Aggregate trong RAM nên bạn phải sao chép bất biến lên mệnh đề SQL <code>WHERE</code> — mang lại đúng rủi ro lệch luật của mô hình thiếu máu (anemic) nếu sau này luật miền đổi mà quên sửa câu SQL!</td>
    </tr>
    <tr>
      <td><strong>Pessimistic Locking (Khoá bi quan — <code>SELECT ... FOR UPDATE</code> / <code>PESSIMISTIC_WRITE</code>)</strong></td>
      <td>Khoá ngay dòng đó từ lúc đọc cho tới khi commit; các giao dịch ghi khác xếp hàng chờ.</td>
      <td>Thao tác ghi ngắn nhưng tranh chấp cực cao và chi phí thử lại đắt (vd phân bổ chỗ phức tạp nhiều ràng buộc nối tiếp).</td>
      <td>Tuyệt đối không giữ qua thời gian người dùng suy nghĩ hay lời gọi mạng ngoài; dễ dính deadlock nếu hai giao dịch khoá dòng ngược thứ tự (<a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>).</td>
    </tr>
  </tbody>
</table>

<h3>4. "Nếu… thì sao?" &amp; Góc kẻ xấu: Mass Assignment, đòn TOCTOU vượt trần và bài học thật từ cuongthai.com</h3>
<p><strong>Nếu nhiều luồng cùng chạy đua mà không có chốt kiểm điều kiện nguyên tử thì sao?</strong> Bạn không cần tưởng tượng trên lý thuyết — một cuộc đua đồng thời rất gần gũi từng xảy ra thật trên chính <code>cuongthai.com</code>:</p>

<div class="note-ct"><p><strong>Sự cố thật trên cuongthai.com (19–20/08/2026 — cuộc đua phát hành app desktop):</strong> Nhiều phiên làm việc cùng bấm phát hành đồng thời, gây ra <strong>11 lần tăng số phiên bản trong 4,5 giờ</strong>; một số phiên bản tăng rồi không bao giờ được công bố, còn một phiên bản bị dựng <strong>hai lượt chồng lên nhau trên cùng bản phát hành</strong>. Ngay cả cấu hình <code>concurrency:</code> của GitHub Actions cũng chỉ <em>xếp hàng</em> chứ không chặn việc trùng lặp trên bản cũ. Cách sửa đi theo <strong>cùng tinh thần kiểm điều kiện nguyên tử</strong>: một cổng phát hành duy nhất kiểm nguyên tử "không có lượt dựng nào đang chạy" và "số phiên bản chưa từng công bố", kèm một chốt thứ hai trong workflow chặn dựng đè bản đã công bố. Ngoài ra, một ràng buộc vận hành thật trên <code>cuongthai.com</code> (vốn chạy Node.js + Express + Prisma trên một VPS 6 GB RAM, <em>không</em> dùng Spring/OSIV nên chưa từng cạn pool vì OSIV) là <strong>Cloudflare cắt mọi request quá ~100–125 giây (lỗi <code>524</code>)</strong>. <em>Suy luận minh hoạ:</em> nếu một hệ thống tương đương trên VPS 6 GB chạy Spring Boot kèm <code>OSIV = true</code> và ghim kết nối CSDL mở suốt lúc dựng HTTP chậm hoặc chờ API ngoài, pool kết nối rất dễ cạn kiệt trước cả lúc Cloudflare kịp cắt request ở mốc ~100–125 giây.</p></div>

<p><strong>Góc kẻ xấu — sinh viên ác ý khai thác Anemic Model &amp; lỗ hổng đua TOCTOU (Time-of-Check to Time-of-Use — kiểm rồi mới dùng, giữa hai bước dữ liệu đã đổi) khi quên khoá Root <code>version</code> ra sao:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đòn 1 · Mass Assignment</span><span class="lz-t">Sửa trộm trường ẩn qua setter</span><span class="lz-d">Kẻ xấu chặn <code>PATCH /api/bookings/BKG-01</code> và nhét thêm <code>{"status":"CONFIRMED","paidDepositMinor":0}</code>. Mô hình thiếu máu dùng <code>Object.assign</code> hoặc Spring entity binding lập tức chốt phiếu miễn phí!</span></div>
  <div class="lz-step"><span class="lz-k">Chặn 1 · Rich Domain</span><span class="lz-t">DTO lệnh tường minh + 0 setter</span><span class="lz-d">Route chỉ nhận đúng trường trong danh sách cho phép rồi gọi <code>booking.confirm()</code>; hoàn toàn không có public <code>setStatus()</code> hay <code>setPaidDepositMinor()</code> trong Aggregate.</span></div>
  <div class="lz-step"><span class="lz-k">Đòn 2 · Đua TOCTOU</span><span class="lz-t">Bắn song song vượt trần thiết bị</span><span class="lz-d">Kẻ xấu bắn đồng thời hai request <code>POST /api/bookings/BKG-01/lines</code> (+3 máy mỗi request) vào phiếu đang có 0 máy. Giữa bước kiểm (<code>0+3&lt;=5</code>) và bước chèn, request kia đã đổi dữ liệu; thiếu ép tăng Root <code>version</code> nên cả hai cùng chèn → chiếm 6/5 thiết bị!</span></div>
  <div class="lz-step"><span class="lz-k">Chặn 2 · Root Version</span><span class="lz-t"><code>WHERE id=? AND version=?</code> nguyên tử</span><span class="lz-d">Repository luôn ép tăng <code>version</code> của Root ở mọi thao tác sửa bảng con. Request thứ 2 nhận <code>changes = 0</code>, rollback sạch và nhận <code>409 Conflict</code> / <code>412 Precondition Failed</code>.</span></div>
</div>

<h3>5. Bên Spring Boot &amp; Java 21: tách JPA Entity sạch, tắt OSIV và <code>OPTIMISTIC_FORCE_INCREMENT</code></h3>
<p>Khi làm dự án Spring Boot (môn trên trường, thực tập OJT FPT Software hay phỏng vấn Java backend), đây là cấu hình chuẩn giúp chặn sạch cả bốn bẫy JPA mà vẫn giữ lõi miền tinh khiết (<em>đoạn mã minh hoạ đúng API Spring Boot / JPA — không chạy trong sandbox này vì máy soạn không cài Maven/Spring Boot/Hibernate; các hành vi tương đương về vượt qua Anemic, bão N+1 do OSIV, ép tăng version trên Root và Aggregate Java 21 bất biến đã chạy thật ở Demo 1, 2, 3 và 6 phía dưới</em>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># application.yml — Chuẩn bắt buộc cho mọi dịch vụ Spring Boot + DDD</span>
spring:
  jpa:
    open-in-view: false <span class="tok-comment"># TUYỆT ĐỐI không để true! Trả kết nối HikariCP ngay sau @Transactional</span>
    properties:
      hibernate:
        jdbc.batch_size: 25
        default_batch_fetch_size: 20</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Entity lưu trữ JPA minh hoạ (nằm trong infrastructure/persistence/, KHÔNG nằm trong domain/)</span>
<span class="tok-comment">// Chú ý: 0 Lombok @Data, 0 @ManyToOne xuyên Aggregate, có @Version rõ ràng!</span>
@Entity
@Table(name = <span class="tok-string">"lab_bookings"</span>)
<span class="tok-keyword">class</span> LabBookingJpaEntity {
    @Id
    <span class="tok-keyword">private</span> String id; <span class="tok-comment">// Cấp ID trong domain TRƯỚC persist() -&gt; equals/hashCode ổn định!</span>

    @Column(name = <span class="tok-string">"student_id"</span>, nullable = <span class="tok-keyword">false</span>)
    <span class="tok-keyword">private</span> String studentId; <span class="tok-comment">// Tham chiếu ID phẳng — KHÔNG @ManyToOne StudentJpaEntity!</span>

    @Column(name = <span class="tok-string">"room_code"</span>, nullable = <span class="tok-keyword">false</span>)
    <span class="tok-keyword">private</span> String roomCode;

    @Column(nullable = <span class="tok-keyword">false</span>)
    <span class="tok-keyword">private</span> String status;

    @Column(name = <span class="tok-string">"required_deposit_minor"</span>, nullable = <span class="tok-keyword">false</span>)
    <span class="tok-keyword">private long</span> requiredDepositMinor;

    @Column(name = <span class="tok-string">"paid_deposit_minor"</span>, nullable = <span class="tok-keyword">false</span>)
    <span class="tok-keyword">private long</span> paidDepositMinor;

    @Version
    <span class="tok-keyword">private</span> Long version; <span class="tok-comment">// Kiểu wrapper Long (null khi mới) để Spring Data isNew() đi đường persist() với @Id tự gán!</span>

    @OneToMany(mappedBy = <span class="tok-string">"booking"</span>, cascade = CascadeType.ALL, orphanRemoval = <span class="tok-keyword">true</span>, fetch = FetchType.LAZY)
    <span class="tok-keyword">private</span> List&lt;LabBookingLineJpaEntity&gt; lines = <span class="tok-keyword">new</span> ArrayList&lt;&gt;();

    <span class="tok-keyword">protected</span> LabBookingJpaEntity() {} <span class="tok-comment">// Chuẩn JPA đòi constructor không tham số protected/public</span>

    @Override
    <span class="tok-keyword">public boolean</span> equals(Object o) {
        <span class="tok-keyword">if</span> (<span class="tok-keyword">this</span> == o) <span class="tok-keyword">return true</span>;
        <span class="tok-keyword">if</span> (!(o <span class="tok-keyword">instanceof</span> LabBookingJpaEntity other)) <span class="tok-keyword">return false</span>;
        <span class="tok-keyword">return</span> Objects.equals(<span class="tok-keyword">this</span>.id, other.id); <span class="tok-comment">// An toàn vì id đã có trước khi persist()</span>
    }

    @Override
    <span class="tok-keyword">public int</span> hashCode() { <span class="tok-keyword">return</span> Objects.hashCode(<span class="tok-keyword">this</span>.id); }
}

<span class="tok-comment">// Mapper 2-mô-hình: BẮT BUỘC chép đúng version đã nạp từ Aggregate sang JPA entity trước save()!</span>
<span class="tok-keyword">static</span> LabBookingJpaEntity toEntity(RichLabBooking aggregate) {
    LabBookingJpaEntity entity = <span class="tok-keyword">new</span> LabBookingJpaEntity();
    entity.setId(aggregate.id());
    entity.setStatus(aggregate.status());
    entity.setVersion(aggregate.version()); <span class="tok-comment">// null nếu tạo mới; đúng version đã nạp nếu cập nhật — ĐỪNG để 0!</span>
    <span class="tok-keyword">return</span> entity;
}

<span class="tok-comment">// Repository Spring Data mức package-private: nạp trọn Aggregate bằng JOIN FETCH + ép tăng Root version</span>
<span class="tok-keyword">interface</span> SpringDataLabBookingRepository <span class="tok-keyword">extends</span> JpaRepository&lt;LabBookingJpaEntity, String&gt; {
    @Lock(LockModeType.OPTIMISTIC_FORCE_INCREMENT) <span class="tok-comment">// Tăng Root @Version ngay cả khi CHỈ sửa bảng con!</span>
    @Query(<span class="tok-string">"select b from LabBookingJpaEntity b left join fetch b.lines where b.id = :id"</span>)
    Optional&lt;LabBookingJpaEntity&gt; findForUpdateWithLines(@Param(<span class="tok-string">"id"</span>) String id);
}

<span class="tok-comment">// Dịch lỗi đồng thời thống nhất: có header If-Match -&gt; 412 Precondition Failed; ngược lại -&gt; 409 Conflict</span>
@RestControllerAdvice
<span class="tok-keyword">class</span> ConcurrencyExceptionHandler {
    @ExceptionHandler(ObjectOptimisticLockingFailureException.<span class="tok-keyword">class</span>)
    ResponseEntity&lt;ProblemDetail&gt; handleOptimisticConflict(
            ObjectOptimisticLockingFailureException ex,
            HttpServletRequest request) {
        <span class="tok-keyword">boolean</span> hasIfMatch = request.getHeader(HttpHeaders.IF_MATCH) != <span class="tok-keyword">null</span>;
        HttpStatus status = hasIfMatch ? HttpStatus.PRECONDITION_FAILED : HttpStatus.CONFLICT;
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(
            status,
            <span class="tok-string">"Booking was modified concurrently; reload the latest version and retry."</span>
        );
        <span class="tok-keyword">return</span> ResponseEntity.status(status).body(pd);
    }
}</code></pre>
<p><strong>Hai chi tiết tinh tế của Spring Data JPA cần nhớ từ đoạn mã trên:</strong> (1) Vì <code>id</code> được tự gán trong domain trước khi lưu, <code>@Version</code> phải dùng kiểu wrapper <code>Long</code> (giá trị <code>null</code> khi mới tạo) thay vì kiểu nguyên thủy <code>long</code>: với kiểu nguyên thủy, <code>isNew()</code> của Spring Data rơi về kiểm <code>id == null</code> nên sẽ đưa <code>save()</code> sang nhánh <code>merge()</code> thay vì <code>persist()</code>, sinh thêm một câu <code>SELECT</code> thừa hoặc ném sai <code>ObjectOptimisticLockingFailureException</code> (cách khác là cho entity implement <code>Persistable&lt;String&gt;</code>). (2) Khi đi hướng 2-mô-hình, <code>toEntity(aggregate)</code> <strong>bắt buộc phải copy <code>version</code> đã nạp của Aggregate</strong> sang JPA entity (hoặc đối chiếu trước khi sửa entity đang quản lý) — nếu tạo entity mới để <code>version = 0</code> hay nạp lại bản mới từ DB rồi ghi đè thì khoá lạc quan sẽ âm thầm mất tác dụng.</p>

<h3>6. Chạy thử từng bước (Node.js/TypeScript + <code>node:sqlite</code> + OpenJDK 21)</h3>
<p>Toàn bộ các ý trên đều có mã nguồn chạy thật trong <code>chay/swarch-7-5-anemic-jpa/</code> và <strong>không cần cài bất kỳ gói npm ngoài nào</strong>. Lưu ý khi bạn gõ lại trên máy: Node.js chạy thẳng tệp <code>.ts</code> mặc định từ Node 22.18 / 23.6 trở lên (bản Node 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types file.ts</code>), và <code>node:sqlite</code> dùng không cần cờ từ Node 22.13 / 23.4. Mọi output bên dưới đều đo trực tiếp trên máy soạn (macOS arm64, Node v26.8.1, OpenJDK 21.0.9) — thời gian thực thi trên máy bạn sẽ khác.</p>

<h4>Demo 1 — Anemic Model (Mass Assignment &amp; lệch luật) vs. Rich Domain Model</h4>
<p>Xem cách <code>RichLabBooking</code> trong <code>chay/swarch-7-5-anemic-jpa/src/domain/rich-lab-booking.ts</code> giấu mọi trường bằng <code>private</code>, không mở một setter nào, và đóng băng mọi bản chụp trả ra ngoài:</p>
<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-7-5-anemic-jpa/src/domain/rich-lab-booking.ts (trích đoạn)</span>
confirm(): void {
  <span class="tok-keyword">if</span> (<span class="tok-keyword">this</span>.status !== <span class="tok-string">'DRAFT'</span>) {
    <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'INVALID_TRANSITION'</span>, <span class="tok-string">&#96;Only DRAFT bookings can be confirmed, got &#36;{this.status}&#96;</span>);
  }
  <span class="tok-keyword">if</span> (<span class="tok-keyword">this</span>.paidDepositMinor &lt; <span class="tok-keyword">this</span>.requiredDepositMinor) {
    <span class="tok-keyword">throw new</span> DomainError(
      <span class="tok-string">'INSUFFICIENT_DEPOSIT'</span>,
      <span class="tok-string">&#96;Booking &#36;{this.id} paid &#36;{this.paidDepositMinor} VND &lt; required &#36;{this.requiredDepositMinor} VND&#96;</span>,
    );
  }
  <span class="tok-keyword">this</span>.status = <span class="tok-string">'CONFIRMED'</span>;
}</code></pre>
<p>Chạy Demo 1 và so thẳng Phần A (Anemic) với Phần B (Rich):</p>
<pre><code class="language-bash">node chay/swarch-7-5-anemic-jpa/01-anemic-vs-rich-domain.ts</code></pre>
<div class="out">=== PART A: ANEMIC DOMAIN MODEL (SETTERS EVERYWHERE) ===
[A1 MASS_ASSIGNMENT] id=BKG-ANEMIC-01 status=CONFIRMED paid=0 required=450000 -&gt; INVARIANT BROKEN (confirmed with 0 deposit!)
[A2 RULE_DRIFT] id=BKG-ANEMIC-02 calibratedUnits=4 (max=2) -&gt; INVARIANT BROKEN (setter bypassed domain rule!)

=== PART B: RICH DOMAIN MODEL (BEHAVIOR + ENCAPSULATED INVARIANTS) ===
[B1 BLOCKED] [CALIBRATED_ASSET_CAP_EXCEEDED] Calibrated asset EQ-OSC-01 would reach 4 units (max 2)
[B2 BLOCKED] [EQUIPMENT_LIMIT_EXCEEDED] Booking BKG-RICH-01 would reach 6 units (max 5)
[B3 BLOCKED] [INSUFFICIENT_DEPOSIT] Booking BKG-RICH-01 paid 0 VND &lt; required 550000 VND
[B4 CONFIRMED] id=BKG-RICH-01 status=CONFIRMED totalUnits=5 paid=550000 required=550000
[B5 IMMUTABLE_SNAPSHOT] Blocked external mutation: TypeError</div>

<h4>Demo 2 — Mô phỏng Lazy Loading, <code>LazyInitializationException</code> và bão N+1 do OSIV bằng <code>node:sqlite</code></h4>
<p>Lưu ý: <code>src/persistence/lazy-orm-simulator.ts</code> là một <strong>trình mô phỏng proxy lazy kiểu JPA tự viết chạy câu SQL trên <code>node:sqlite</code></strong> (KHÔNG đo Hibernate hay Prisma thật). Nó nạp sẵn 10 phiếu đặt phòng, 10 sinh viên và 20 dòng thiết bị vào SQLite rồi mô phỏng ba tình huống: (1) proxy lazy xuyên Aggregate với <code>OSIV=false</code>, (2) proxy lazy với <code>OSIV=true</code>, và (3) truy vấn đọc phẳng chuẩn DDD:</p>
<pre><code class="language-bash">node chay/swarch-7-5-anemic-jpa/02-lazy-loading-n-plus-1-sqlite.ts</code></pre>
<div class="out">=== CASE 1: CROSS-AGGREGATE LAZY + OSIV=false (SESSION CLOSED AFTER SERVICE) ===
Caught [LAZY_INITIALIZATION_EXCEPTION]: LazyInitializationException: could not initialize proxy [LabBooking(BKG-20261217-0001).student] — no Session

=== CASE 2: CROSS-AGGREGATE LAZY + OSIV=true (HIDDEN N+1 &amp; HELD POOL CONNECTION) ===
Rendered 10 bookings | totalSQL=21 (bookings=1, students=10, lines=10) | connectionHeldDuringRender=true
Sample DTO #1: BKG-20261217-0001 | Student 01 | LAB-IOT-01 | units=3

=== CASE 3: CLEAN DDD READ QUERY (ID REFERENCES + FLAT SQL DTO, OSIV=false) ===
Rendered 10 bookings | totalSQL=1 (bookings=1, students=0, lines=0) | connectionHeldDuringRender=false
Sample DTO #1: BKG-20261217-0001 | Student 01 | LAB-IOT-01 | units=3
SQL reduction for 10 bookings: 21 queries -&gt; 1 query (20 eliminated)</div>
<p>Nhìn công thức của mô phỏng: với <code>N = 10</code> phiếu, <code>21 = 1 + 2N</code> (<code>1</code> câu lấy danh sách phiếu + <code>10</code> câu lấy sinh viên + <code>10</code> câu lấy dòng thiết bị) kèm việc ghim kết nối CSDL suốt lúc dựng JSON. Nếu một màn hình danh sách có 100 phiếu đi theo đúng quy luật <code>1 + 2N</code> đó, OSIV sẽ phình thành <strong>201 câu SQL cho một lượt tải trang</strong> — trong khi truy vấn đọc phẳng DDD vẫn đứng im ở đúng <strong>1 câu SQL</strong> và không giữ bất kỳ kết nối nào ngoài giao dịch!</p>

<h4>Demo 3 — Tái hiện cuộc đua <code>@Version</code> trên bảng con &amp; mô phỏng tranh chấp điểm nóng bằng <code>node:sqlite</code></h4>
<p>Đây là chốt kiểm tra phiên bản Root nguyên tử trong <code>chay/swarch-7-5-anemic-jpa/src/persistence/sqlite-booking-repository.ts</code> bảo đảm mọi thao tác ghi dòng con đều không thể vượt trần 5 thiết bị:</p>
<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-7-5-anemic-jpa/src/persistence/sqlite-booking-repository.ts (trích đoạn)</span>
<span class="tok-keyword">const</span> updateResult = <span class="tok-keyword">this</span>.db
  .prepare(
    <span class="tok-string">&#96;UPDATE lab_bookings
     SET status = ?, required_deposit_minor = ?, paid_deposit_minor = ?, version = version + 1
     WHERE id = ? AND version = ?&#96;</span>,
  )
  .run(snap.status, snap.requiredDepositMinor, snap.paidDepositMinor, snap.id, versionToCheck);

<span class="tok-keyword">if</span> (updateResult.changes === 0) {
  <span class="tok-keyword">this</span>.db.exec(<span class="tok-string">'ROLLBACK'</span>);
  <span class="tok-keyword">throw new</span> DomainError(<span class="tok-string">'OPTIMISTIC_LOCK_CONFLICT'</span>, <span class="tok-string">&#96;Optimistic lock failed on &#36;{snap.id}&#96;</span>);
}</code></pre>
<p>Chạy Demo 3 để nhìn tận mắt đủ ba kịch bản chạy trên SQLite (lưu ý: Kịch bản 3 là mô phỏng tất định một tiến trình trên <code>node:sqlite</code> cho thấy 20 lượt đầu + 19 lượt thử lại = 39 lượt DB so với 20 lượt ở SQL điều kiện nguyên tử; trên PostgreSQL nhiều kết nối song song ngoài thực tế, nhiều vòng thử lại va nhau sẽ còn làm tăng chi phí hơn nữa):</p>
<pre><code class="language-bash">node chay/swarch-7-5-anemic-jpa/03-optimistic-lock-child-pitfall-sqlite.ts</code></pre>
<div class="out">=== SCENARIO 1: @Version PITFALL — INSERTING CHILD LINES WITHOUT BUMPING ROOT VERSION ===
Corrupted Aggregate: id=BKG-RACE-BUGGY version=1 lines=2 totalUnits=6 (MAX=5 -&gt; INVARIANT VIOLATED!)

=== SCENARIO 2: SAFE DDD ROOT VERSION LOCK (OPTIMISTIC_FORCE_INCREMENT + expectedVersion) ===
Tab A committed: id=BKG-RACE-SAFE newVersion=2 totalUnits=3/5
Tab B rejected: [OPTIMISTIC_LOCK_CONFLICT] Optimistic lock failed on BKG-RACE-SAFE: expected version=1, actual version=2
Preserved Aggregate: id=BKG-RACE-SAFE version=2 lines=1 totalUnits=3/5 (INVARIANT INTACT!)

=== SCENARIO 3: HIGH CONTENTION HOTSPOT (20 STUDENTS RACING FOR 3 OSCILLOSCOPES) ===
[3A OPTIMISTIC_LOCK_WITH_RETRY] reserved=3/3 | outOfStock=17 | conflicts=19 | totalDbAttempts=39
[3B ATOMIC_CONDITIONAL_SQL]     reserved=3/3 | outOfStock=17 | conflicts=0 | totalDbAttempts=20</div>

<h4>Demo 4 — Bộ kiểm kiến trúc CI tự động bắt mô hình thiếu máu &amp; rò rỉ ORM</h4>
<p>Giống các Bài 7.2–7.4, ta biến các hàng rào kiến trúc thành bài kiểm tự động trong CI (script dùng regex gọn cho demo dễ chạy; lên CI production nên nâng bằng ESLint AST / <code>ts-morph</code> hoặc ArchUnit bên Java):</p>
<pre><code class="language-bash">node chay/swarch-7-5-anemic-jpa/04-anemic-orm-fitness-auditor.ts</code></pre>
<div class="out">=== AUDIT TARGET: fixtures/bad-domain ===
Verdict: FAIL | violations=4
  - [DOMAIN_PUBLIC_SETTER_LEAK] bad-anemic-booking.ts: Public setter "setStatus" found in domain model — replace with intention-revealing domain behavior
  - [DOMAIN_IMPORTS_ORM_OR_DB] bad-anemic-booking.ts: Domain file imports ORM/database driver directly — keep persistence in src/persistence/
  - [AGGREGATE_CROSS_ENTITY_OBJECT_GRAPH] bad-anemic-booking.ts: Aggregate holds nested external object reference instead of flat ID (causes lazy/eager graph bloat)
  - [AGGREGATE_MISSING_VERSION_FIELD] bad-anemic-booking.ts: Aggregate Root class is missing an optimistic locking &#96;version: number&#96; field
=== AUDIT TARGET: src ===
Verdict: PASS | violations=0</div>

<h4>Demo 5 — Bộ kiểm thử <code>node:test</code> tự động (8 test trên miền thuần + SQLite)</h4>
<pre><code class="language-bash">node --test chay/swarch-7-5-anemic-jpa/05-anemic-jpa-locking.test.ts</code></pre>
<div class="out">✔ 1. RichLabBooking exposes no public setters and rejects confirmation with unpaid deposit (0.609791ms)
✔ 2. RichLabBooking enforces calibrated cap (max 2) and total equipment cap (max 5) (0.164167ms)
✔ 3. Cross-aggregate LAZY loading throws LazyInitializationException when OSIV is disabled (0.799625ms)
✔ 4. OSIV=true triggers 1 + 2N queries and holds DB connection during render, while Flat Read Query runs 1 SQL (0.517417ms)
✔ 5. SafeRootVersionedRepository blocks concurrent child-line race via Root version force increment (0.607292ms)
✔ 6. Client expectedVersion (If-Match) rejects stale read-modify-write immediately (0.370333ms)
✔ 7. Confirmed booking rejects further equipment additions or payments (0.079125ms)
✔ 8. Atomic conditional SQL never oversells hotspot EquipmentStock (0.2985ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 101.31975</div>

<h4>Demo 6 — Chương trình OpenJDK 21 thuần tự mô phỏng (vượt chốt Anemic vs. Rich Aggregate + Force Increment)</h4>
<p>Lưu ý: tệp Java 21 độc lập này chạy bằng <strong>OpenJDK 21 thuần, không nạp Spring Boot hay Hibernate thật</strong> — lớp <code>MiniVersionedStore</code> mô phỏng tối giản ý tưởng kiểm và tăng version của <code>OPTIMISTIC_FORCE_INCREMENT</code> cạnh <code>record</code> bất biến và <code>List.copyOf()</code>:</p>
<pre><code class="language-bash">java chay/swarch-7-5-anemic-jpa/06-JavaOptimisticLockDemo.java</code></pre>
<div class="out">ANEMIC_BYPASS=BKG-JAVA-ANEMIC|status=CONFIRMED|paid=0|required=450000
JAVA_TX1_COMMITTED=BKG-JAVA-SAFE|version=2|units=3
JAVA_TX2_BLOCKED=Row BKG-JAVA-SAFE expected version=1, actual=2
JAVA_FINAL_STATE=BKG-JAVA-SAFE|version=2|units=3|immutableLines=1</div>

<h3>7. Đánh đổi kiến trúc &amp; ADR-0046 cho LabFlow AI</h3>
<p>Mọi rào chắn kỹ thuật đều có giá. Đừng máy móc bê mô hình 2-tầng hay khoá lạc quan áp lên mọi màn hình khi chúng chỉ làm đội chậm đi mà không mang lại lợi ích tương xứng:</p>

<table>
  <thead>
    <tr>
      <th>Quyết định</th>
      <th>Được gì</th>
      <th>Mất gì (Đánh đổi)</th>
      <th>Khi nào KHÔNG dùng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tách Rich Domain Model khỏi ORM Entity</strong></td>
      <td>Bất biến không thể bị vượt qua, unit test chạy trong 1 ms không cần mock, miễn nhiễm Mass Assignment và bẫy dirty checking / proxy của ORM.</td>
      <td>Thêm code ánh xạ (<code>reconstitute()</code> / <code>toSnapshot()</code>) mỗi khi thêm hoặc đổi cột lưu trữ.</td>
      <td>Các bảng danh mục CRUD mỏng (FAQ tĩnh, danh sách toà nhà khuôn viên) không có bất biến liên trường.</td>
    </tr>
    <tr>
      <td><strong>Tắt OSIV (<code>OSIV = false</code>) + Truy vấn đọc phẳng</strong></td>
      <td>Số câu SQL dự đoán được (1 câu thay vì <code>1 + 2N</code>), sạch bóng <code>LazyInitializationException</code>, trả kết nối CSDL trước pha HTTP I/O.</td>
      <td>Phải viết truy vấn đọc DTO tường minh thay vì chấm lười <code>booking.getStudent().getName()</code> ngay trong template/controller.</td>
      <td>Gần như KHÔNG BAO GIỜ nên bật lại OSIV trên API production; ngay cả dịch vụ Spring Boot nhỏ cũng nên tắt <code>open-in-view: false</code> từ ngày đầu.</td>
    </tr>
    <tr>
      <td><strong><code>@Version</code> + Ép tăng version Root</strong></td>
      <td>Đọc không khoá suốt thời gian người dùng mở form, ghép khớp hoàn hảo với HTTP <code>ETag</code>/<code>If-Match</code>, bảo vệ bất biến xuyên bảng con.</td>
      <td>Client phải xử lý tải lại khi nhận <code>409</code>/<code>412</code>; biến thành bão retry ở các điểm nóng tồn kho.</td>
      <td>Điểm nóng tranh chấp cao như <code>EquipmentStock</code> giờ cao điểm — hãy dùng SQL điều kiện nguyên tử hoặc <code>SELECT ... FOR UPDATE</code> ngắn.</td>
    </tr>
  </tbody>
</table>

<p><strong>Bản ghi quyết định kiến trúc lưu tại <code>chay/swarch-7-5-anemic-jpa/ADR-0046-labflow-rich-domain-orm-boundaries-and-optimistic-locking.md</code>:</strong></p>
<pre><code class="language-text"># ADR-0046: Rich Domain Model, ORM/JPA Boundaries, and Aggregate Optimistic Locking in LabFlow AI
Status: Accepted | Date: 2026-12-07 | Extends: ADR-0043, ADR-0044, ADR-0045

Decision:
1. Core Aggregates (LabBooking, EquipmentStock, RoomDaySchedule) use Pure Rich Domain Models:
   ZERO public setters, ZERO Lombok @Data, ZERO ORM/Prisma/JPA imports inside domain/.
   Thin generic CRUD tables (FAQ, building list) may stay simple Transaction Scripts.
2. Persistence Entities stay in persistence/infrastructure; NEVER declare cross-Aggregate
   @ManyToOne/@OneToMany or deep Prisma include chains (store flat IDs: studentId, roomCode).
   In 2-model mapping, always preserve the Aggregate's loaded version (Long wrapper for assigned @Id).
3. Disable Spring OSIV explicitly (spring.jpa.open-in-view=false). Use explicit JOIN FETCH
   or fixed 2-query loads for write Aggregates, and 1 flat SQL Read Query for UI lists.
4. Every Aggregate Root owns an integer version column and every write path goes through it;
   ANY child-line write MUST check and increment Root version atomically (JPA OPTIMISTIC_FORCE_INCREMENT / SQL WHERE id=? AND version=?).
   Wire HTTP If-Match -&gt; expectedVersion -&gt; 412 (with If-Match) / 409 (without If-Match) end to end.
5. High-contention inventory hotspots (EquipmentStock) use atomic conditional SQL
   (UPDATE ... WHERE reserved_units + ? &lt;= total_units; detect failure via changes=0/rowsAffected=0,
   keeping SQL guards synced with domain rules) or short FOR UPDATE instead of optimistic retries.
6. CI runs automated fitness checks blocking setters, ORM leaks, cross-Aggregate graphs, and missing version.</code></pre>

<h3>8. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Khung dự án cấm OSIV &amp; Lombok <code>@Data</code> ngay từ ngày đầu:</strong> Các đội nền tảng Spring Boot lâu năm cấu hình sẵn <code>spring.jpa.open-in-view: false</code> trong repo mẫu và cài luật Checkstyle/ArchUnit/SpotBugs chặn ngay Lombok <code>@Data</code> trên mọi lớp <code>@Entity</code>, triệt tiêu hàng năm trời lỗi N+1 và <code>hashCode</code> âm thầm trước cả khi chạy sprint 1.</li>
  <li><strong>Kiểm tra trần số câu SQL tự động trong integration test:</strong> Thay vì chỉ trông vào mắt người đọc PR để tìm lỗi N+1, đội Node.js bọc Prisma client extension (và đội Java dùng <code>datasource-proxy</code> / Hibernate statistics) để đánh đỏ CI nếu <code>GET /api/bookings</code> bắn quá ngân sách SQL cố định (ví dụ <code>&lt;= 2</code> câu SQL bất kể trong bảng có 5 hay 50 phiếu).</li>
  <li><strong>Lộ trình chuyển đổi thực dụng ở dự án outsourcing (như FPT Software):</strong> Khi bạn nhận bảo trì một hệ thống cũ đã có sẵn 100 entity Hibernate sinh tự động đầy getter/setter, tuyệt đối <em>đừng</em> đề xuất đập bỏ viết lại toàn bộ thành 2-mô-hình Hexagonal trong một sprint — không PM nào duyệt đâu! Thay vào đó, hãy đi từng bước kiểu Strangler (Strangler Fig — bóp nghẹt dần, thay từng mảnh nhỏ thay vì đập bỏ viết lại toàn bộ): giữ nguyên các màn hình CRUD mỏng ít lỗi, chọn 2–3 Core Aggregate nóng nhất hay sinh bug dữ liệu trước, thay setter bằng hành vi miền có tên, thêm <code>@Version</code> + <code>OPTIMISTIC_FORCE_INCREMENT</code>, rồi tắt OSIV dần theo từng module khi các truy vấn đọc chuyển sang DTO phẳng.</li>
  <li><strong>Chuẩn hoá hợp đồng lỗi 409/412 với frontend:</strong> Các đội backend thống nhất một tầng dịch lỗi chung — lỗi <code>P2025</code> của Prisma (không tìm thấy dòng khớp điều kiện version) và <code>ObjectOptimisticLockingFailureException</code> của Spring đều trả <code>409 Conflict</code> hoặc <code>412 Precondition Failed</code> kèm <code>ETag</code> mới nhất, giúp giao diện React/Next.js hiện thông báo thân thiện <em>"Phiếu vừa được cập nhật ở nơi khác — hãy tải lại thay đổi"</em> thay vì nổ màn hình trắng <code>500 Internal Server Error</code>.</li>
</ul>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Mô hình miền thiếu máu (Anemic Domain Model) là gì, nhìn vào PR làm sao nhận ra, và có phải lúc nào nó cũng xấu không?"</strong>
    <br /><em>Trả lời mẫu:</em> Anemic Domain Model là các lớp miền chỉ chứa trường dữ liệu cùng getter/setter công khai (như entity gắn Lombok <code>@Data</code> hay object Prisma trần) còn mọi logic nghiệp vụ nằm trong các lớp <code>*Service</code> thủ tục. Dấu hiệu nhận ra ngay trong PR là hàng loạt <code>setStatus()</code>, <code>setTotal()</code> và nhiều service lặp đi lặp lại cùng các lệnh <code>if</code> kiểm tra. Nó KHÔNG phải lúc nào cũng xấu — với bảng CRUD đơn giản ít bất biến, Transaction Script gọn và nhanh hơn; nó chỉ trở thành anti-pattern trong Core Domain nhiều chuyển trạng thái và bất biến liên trường.
    <br /><em>Hỏi đào sâu "vì sao":</em> "Nếu controller đã validate request body rồi thì giấu setter trong Aggregate có thừa không?" → Không thừa, vì một Aggregate thường có nhiều cửa vào (Web API, batch job, cron, webhook, message consumer); đặt bất biến ngay trong Aggregate bảo đảm không cửa vào nào có thể vô tình bỏ sót luật.
    <br /><em>Lỗi hay gặp:</em> Tuyên bố cực đoan "không bao giờ được dùng getter hay CRUD service ở bất cứ đâu" — kiến trúc sư luôn cân độ phức tạp với giá trị miền.</li>
  <li><strong>[1–2 năm] "Vì sao mặc định <code>open-in-view=true</code> (OSIV) của Spring Boot lại nguy hiểm trên production, và DDD giải quyết <code>LazyInitializationException</code> sạch sẽ bằng cách nào?"</strong>
    <br /><em>Trả lời mẫu:</em> OSIV giữ Hibernate Session và kết nối CSDL mở suốt lúc Controller dựng JSON để các getter lazy không bị nổ lỗi. Khi gặp tải thật, nó ghim chặt kết nối HikariCP quý giá trong lúc chờ mạng/serialize JSON và che giấu bão truy vấn N+1 (<code>1 + N</code> hoặc <code>1 + 2N</code> câu SQL mỗi lượt gọi). Cách chữa sạch theo DDD: tắt <code>open-in-view=false</code>, bỏ hết <code>@ManyToOne</code>/<code>@OneToMany</code> xuyên Aggregate (chỉ giữ ID phẳng), nạp đủ dòng con nội bộ cho đường ghi bằng <code>JOIN FETCH</code>, và phục vụ đường đọc danh sách bằng truy vấn SQL trả DTO phẳng riêng.
    <br /><em>Hỏi đào sâu "vì sao":</em> "Sao không đổi hết quan hệ sang <code>FetchType.EAGER</code> cho khỏi dính <code>LazyInitializationException</code>?" → <code>EAGER</code> kéo đồ thị nhiều bảng khổng lồ vào RAM ở MỌI lần tìm, kể cả khi ca ghi chỉ cần hai cột, phá huỷ bộ nhớ và độ trễ truy vấn.
    <br /><em>Lỗi hay gặp:</em> Khuyên đổi sang <code>FetchType.EAGER</code> hoặc rắc <code>Hibernate.initialize()</code> rải rác khắp nơi.</li>
  <li><strong>[2–3 năm] "Bạn đã gắn <code>@Version</code> lên <code>LabBooking</code> rồi, vậy mà hai request song song thêm mỗi bên 3 thiết bị vẫn phá vỡ trần 5 thiết bị. Chuyện gì đã xảy ra và sửa thế nào?"</strong>
    <br /><em>Trả lời mẫu:</em> Với quan hệ <code>@OneToMany(mappedBy = ...)</code> (phía nghịch đảo) hoặc khi dòng con được lưu qua repository riêng / câu <code>INSERT</code> SQL trực tiếp, cả hai request chỉ chèn dòng mới vào <code>lab_booking_lines</code> mà không đổi cột nào trên <code>lab_bookings</code> — nên Hibernate/SQL không bắn câu <code>UPDATE</code> lên <code>lab_bookings</code> và bỏ qua bước kiểm/tăng <code>version</code>! (Lưu ý: collection do bên cha sở hữu một chiều <code>@OneToMany</code> + <code>@JoinColumn</code> thì Hibernate vẫn tự tăng version cha, còn <code>mappedBy</code> nghịch đảo và ghi bảng con riêng thì không.) Cách sửa là ép tăng <code>version</code> của Aggregate Root mỗi khi bất kỳ dòng con nào thay đổi: dùng <code>LockModeType.OPTIMISTIC_FORCE_INCREMENT</code> trong JPA, hoặc chạy câu điều kiện tường minh <code>UPDATE lab_bookings SET version = version + 1 WHERE id = ? AND version = ?</code> trong giao dịch Repository bên Node.js/SQL.
    <br /><em>Hỏi đào sâu "vì sao":</em> "Nếu người dùng mở form sửa 10 phút trước rồi bấm Lưu sau khi người khác đã sửa phiếu thì sao?" → Phải nối thêm <code>expectedVersion</code> từ header <code>If-Match</code> / <code>ETag</code> của client và từ chối ngay nếu khác bản vừa nạp từ CSDL, nếu không việc nạp lại dòng mới nhất trước khi lưu sẽ âm thầm ghi đè mất sửa đổi trước đó.
    <br /><em>Lỗi hay gặp:</em> Tưởng nhầm gắn <code>@Version</code> lên bảng cha là tự động chặn được tranh chấp chèn dòng vào bảng con ở quan hệ <code>mappedBy</code> nghịch đảo hay khi lưu qua repository con riêng.</li>
  <li><strong>[3+ năm / Senior] "Khi nào bạn chủ động KHÔNG dùng khoá lạc quan (<code>@Version</code>) trên một Aggregate DDD, và bạn chấp nhận đánh đổi gì?"</strong>
    <br /><em>Trả lời mẫu:</em> Tránh khoá lạc quan trên điểm nóng tranh chấp cao nơi hàng chục/hàng trăm request cùng giành đúng một dòng (như 3 máy hiện sóng cuối cùng trong <code>EquipmentStock</code> hay tồn kho flash-sale), vì khoá lạc quan gây bão xung đột và thử lại lãng phí tài nguyên CSDL. Với luật số/trạng thái đơn giản trên một dòng, hãy dùng câu SQL cập nhật có điều kiện nguyên tử (<code>UPDATE ... SET reserved = reserved + ? WHERE reserved + ? &lt;= total</code>); với quy tắc nhiều bước phức tạp dưới tranh chấp cao, dùng khoá bi quan ngắn (<code>SELECT ... FOR UPDATE</code>) và giữ giao dịch cực gọn để tránh chờ khoá kéo dài và deadlock.
    <br /><em>Hỏi đào sâu "vì sao":</em> "Rủi ro lớn nhất khi chuyển sang khoá bi quan là gì?" → Deadlock nếu hai giao dịch khoá nhiều dòng theo thứ tự ngược nhau, và tắc nghẽn connection pool nếu ai đó lỡ gọi API mạng trong lúc đang giữ khoá.
    <br /><em>Lỗi hay gặp:</em> Coi khoá lạc quan là viên đạn bạc giải quyết mọi bài toán đồng thời.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy đủ 6 demo trên máy bạn</strong> từ thư mục gốc repo: <code>01-anemic-vs-rich-domain.ts</code>, <code>02-lazy-loading-n-plus-1-sqlite.ts</code>, <code>03-optimistic-lock-child-pitfall-sqlite.ts</code>, <code>04-anemic-orm-fitness-auditor.ts</code>, <code>node --test chay/swarch-7-5-anemic-jpa/05-anemic-jpa-locking.test.ts</code>, và <code>06-JavaOptimisticLockDemo.java</code> (nếu máy có JDK 21).</li>
  <li><strong>Thêm phương thức miền <code>removeEquipmentLine(assetId: string)</code></strong> trong <code>chay/swarch-7-5-anemic-jpa/src/domain/rich-lab-booking.ts</code>: chỉ cho phép chạy khi <code>status === 'DRAFT'</code>, xoá dòng thiết bị khớp mã, và trừ phần tiền cọc tương ứng khỏi <code>requiredDepositMinor</code> mà không bao giờ tụt dưới 0.</li>
  <li><strong>Kiểm chứng ép tăng version Root khi xoá dòng con:</strong> Viết thêm Test #9 trong <code>chay/swarch-7-5-anemic-jpa/05-anemic-jpa-locking.test.ts</code>: nạp cùng một phiếu vào hai biến (<code>tab1</code>, <code>tab2</code>), gọi <code>removeEquipmentLine</code> ở <code>tab1</code> rồi lưu bằng <code>saveWithRootVersionLock(tab1, 1)</code>, sau đó xác minh <code>tab2</code> bị chặn bởi <code>OPTIMISTIC_LOCK_CONFLICT</code> khi cố thêm thiết bị trên bản cũ <code>version = 1</code>.</li>
  <li><strong>Cố tình làm bộ kiểm kiến trúc CI báo đỏ:</strong> Tạm thêm <code>setStatus(s: BookingStatus) { this.status = s; }</code> vào <code>src/domain/rich-lab-booking.ts</code>, chạy <code>04-anemic-orm-fitness-auditor.ts</code> để thấy <code>src</code> lật sang <code>FAIL</code> với lỗi <code>DOMAIN_PUBLIC_SETTER_LEAK</code>, rồi xoá setter đó và xác minh <code>PASS</code> trở lại.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>04-anemic-orm-fitness-auditor.ts</code> báo <code>src: Verdict: PASS | violations=0</code> VÀ <code>node --test chay/swarch-7-5-anemic-jpa/05-anemic-jpa-locking.test.ts</code> trả ra <code>tests 9, pass 9, fail 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Anemic Domain Model (Mô hình miền thiếu máu)</span><span class="v">Phản mẫu trong đó lớp miền chỉ có trường dữ liệu và getter/setter công khai, còn toàn bộ luật nghiệp vụ nằm rải rác trong các lớp service thủ tục.</span></div>
  <div class="kv"><span class="k">Rich Domain Model (Mô hình miền giàu hành vi)</span><span class="v">Lớp miền đóng gói trạng thái riêng tư và chỉ cho thay đổi qua phương thức mang ý nghĩa nghiệp vụ, tự giữ chặt bất biến ở mọi bước chuyển.</span></div>
  <div class="kv"><span class="k">Impedance Mismatch (Lệch pha đối tượng – quan hệ)</span><span class="v">Độ vênh cấu trúc tự nhiên giữa bảng phẳng/khoá ngoại trong SQL với cụm đối tượng đóng gói trong DDD.</span></div>
  <div class="kv"><span class="k">Lazy Loading (Tải lười) &amp; <code>LazyInitializationException</code></span><span class="v">Kỹ thuật proxy của ORM chỉ truy vấn quan hệ khi có ai gọi tới; nổ lỗi nếu gọi sau khi phiên/giao dịch CSDL đã đóng.</span></div>
  <div class="kv"><span class="k">Open Session In View / OSIV (Mở phiên suốt lúc dựng view)</span><span class="v">Cấu hình <code>open-in-view</code> của Spring JPA giữ kết nối CSDL mở suốt pha render HTTP; che giấu bão N+1 và làm cạn connection pool.</span></div>
  <div class="kv"><span class="k">Optimistic Locking (Khoá lạc quan / <code>@Version</code>)</span><span class="v">Cơ chế đồng thời kiểm tra cột phiên bản trong <code>WHERE id = ? AND version = ?</code> lúc lưu để lệnh ghi trên bản cũ thất bại sạch sẽ với 409/412.</span></div>
  <div class="kv"><span class="k"><code>OPTIMISTIC_FORCE_INCREMENT</code> (Ép tăng phiên bản khoá lạc quan)</span><span class="v">Chế độ khoá của JPA buộc cột <code>@Version</code> trên Aggregate Root luôn tăng ngay cả khi giao dịch chỉ thêm/sửa dòng ở bảng con.</span></div>
  <div class="kv"><span class="k">Atomic Conditional SQL (SQL điều kiện nguyên tử)</span><span class="v">Một câu UPDATE duy nhất kèm điều kiện chốt (<code>WHERE reserved + ? &lt;= total</code>) chống giữ quá tồn kho ở điểm nóng mà không gây bão thử lại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Getter/setter công khai khắp nơi (Lombok <code>@Data</code>, object Prisma trần, <code>Object.assign</code>) là dấu hiệu của <strong>Anemic Domain Model</strong> dễ dẫn tới Mass Assignment và lệch luật trong Core Domain — hãy giữ CRUD mỏng cho bảng danh mục đơn giản, và dùng Rich Domain Model ở nơi bất biến thực sự quan trọng.</li>
  <li>Tuyệt đối không nối <code>@ManyToOne</code>/<code>@OneToMany</code> hay chuỗi <code>include</code> Prisma xuyên ranh giới Aggregate; chỉ tham chiếu Aggregate ngoài bằng ID phẳng và tách Persistence Entity khỏi Pure Domain Aggregate trong Core Domain.</li>
  <li>Luôn tắt <code>open-in-view</code> của Spring (<code>OSIV = false</code>): đường ghi nạp trọn 1 Aggregate tường minh trong giao dịch ngắn (<code>JOIN FETCH</code> / 2 câu SQL cố định), còn đường đọc danh sách chạy đúng <strong>1 câu SQL đọc phẳng</strong> để xoá sạch bão <code>1 + 2N</code> và tình trạng ghim kết nối CSDL.</li>
  <li>Gắn <code>@Version</code> lên mọi Aggregate Root, nối thông HTTP <code>If-Match</code> → <code>expectedVersion</code> từ đầu tới cuối (<a href="/courses/api-design/learn?lessonSlug=api-5-4-dong-thoi">API Design 5.4</a>), và <strong>luôn ép tăng <code>version</code> của Root</strong> mỗi khi bảng con đổi để hai request song song không phá bất biến Aggregate.</li>
  <li>Biết giới hạn của khoá lạc quan: trên các điểm nóng tranh chấp cao như <code>EquipmentStock</code>, hãy ưu tiên <strong>SQL điều kiện nguyên tử</strong> hoặc khoá dòng bi quan ngắn thay vì để khoá lạc quan tạo bão retry.</li>
  <li>Tiếp theo, bạn sẽ ghép trọn bộ năm khối xây dựng DDD chiến thuật vào <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-6-lab">Bài 7.6 — Lab &amp; Mốc dự án 7</a> trước khi bước sang Kiến trúc hướng sự kiện xuyên dịch vụ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Chương 8</a>.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Kiểm soát đồng thời (Concurrency Control)</span><span class="lc-sub">Tài liệu gốc về MVCC, khoá dòng (FOR UPDATE), câu UPDATE có điều kiện nguyên tử và các mức cô lập giao dịch.</span></span>
</a>
<a class="link-card" href="https://alistair.cockburn.us/hexagonal-architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">⬡</span>
  <span class="lc-body"><span class="lc-title">Alistair Cockburn — Kiến trúc Hexagonal (Ports &amp; Adapters)</span><span class="lc-sub">Lý giải vì sao adapter ORM/JPA/Prisma phải nằm hoàn toàn ngoài mô hình miền thuần để bẫy lưu trữ không rò vào lõi.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Kiểm thử kiến trúc tự động cho Java</span><span class="lc-sub">Khoá chặt ranh giới trong CI: cấm chú thích jakarta.persistence, cấm Lombok @Data và cấm phụ thuộc ngược từ domain.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Azure Architecture Center — Các mẫu thiết kế kiến trúc</span><span class="lc-sub">Danh mục chuẩn về tách đường đọc CQRS, kiểm soát đồng thời lạc quan và đánh đổi nhất quán dữ liệu.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API Node.js (node:sqlite &amp; node:test)</span><span class="lc-sub">Tài liệu chính thức cho giao dịch DatabaseSync và bộ chạy test tích hợp sẵn dùng trong mọi demo không cần cài gói của bài này.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.6 — 🧪 Lab 7 & 🛠 Milestone 7: Tactical DDD Core, Child Lock & Domain Events|||7.6 — 🧪 Lab 7 + 🛠 Mốc dự án 7: Lõi DDD chiến thuật, Khoá bảng con & Domain Event",
      slug: "swarch-7-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab tổng hợp Chương 7: vượt 6 cổng DDD chiến thuật (Value Object, Rich Aggregate, Domain Service/Factory, Domain Event theo pha, khoá lạc quan bảng con & 1-SQL Read Query + ADR-0047 trên Node.js/SQLite & OpenJDK 21) và hoàn thành Mốc dự án 7.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.6 · 🧪 Chapter 7 Lab + 🛠 Project Milestone 7</span>
<h2>Tactical DDD Synthesis: Build an Always-Valid Rich Aggregate, Child-Safe Optimistic Locking, and Phase-Aware Domain Events in CI</h2>
<p class="lead">Across lessons 7.1–7.5, you practised each building block of <strong>Tactical Domain-Driven Design (Tactical DDD)</strong> separately. In this capstone chapter lab, you combine all five disciplines inside a brand-new Bounded Context of LabFlow AI — <strong>EquipmentMaintenance (Calibration &amp; Repair Work Orders)</strong> — taking six automated CI gates from <code>0/6 RED</code> to <code>6/6 GREEN</code> on real Node.js (<code>node:sqlite</code>) and OpenJDK 21, then delivering <strong>Project Milestone 7</strong> on your own course project.</p>

<div class="callout ok"><p>↪ Already covered on the platform (not re-taught from scratch here): <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2</a> introduced DDD basics; <a href="/courses/api-design/learn?lessonSlug=api-5-4-dong-thoi">API Design 5.4</a> covered HTTP <code>ETag</code>/<code>If-Match</code>/<code>412</code>; <a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot 1.1</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-6-1-entity-repository">6.1</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-2-lazy-eager">7.2</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-5-khoa-lac-quan">7.5</a>, and <a href="/courses/spring-boot/learn?lessonSlug=sb-14-3-application-event">14.3</a> taught Java <code>record</code>, JPA repositories, lazy loading, <code>@Version</code>, and <code>@TransactionalEventListener</code> syntax; <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-3-khoa">Prisma ORM 7.3</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-2-n-cong-1">9.2</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-4-eventemitter">Node.js 3.4</a>, and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">Java Core 2.3</a> covered locks, N+1, <code>EventEmitter</code>, and object contracts. This lab goes deeper by wiring all five Tactical DDD rules into one executable vertical slice locked by automated CI fitness gates.</p></div>

<h3>1. Real-world brief &amp; the six Chapter 7 gates to clear</h3>

<p><strong>Real-world assignment:</strong> LabFlow AI is launching its <strong>EquipmentMaintenance</strong> Bounded Context so electronics lab technicians can manage <strong>Calibration &amp; Repair Work Orders (<code>CalibrationWorkOrder</code>)</strong> for oscilloscopes, high-voltage power supplies, and precision multimeters. Everyday analogy: think of an <strong>authorised medical-instrument or motorcycle calibration workshop with a stamped maintenance jacket</strong> — every ticket has a unique stamped serial number (Entity identity), factory-sealed calibrated parts and cash receipts (immutable Value Objects), a locked task checklist inside the jacket that only the head inspector can stamp (Aggregate Root + child entities), an independent pricing table (stateless Domain Service), an intake checklist assembly kit (Factory), official stamped completion certificates issued <em>only after</em> the ledger is signed (past-tense Domain Events), and a serial revision counter so two technicians editing the same ticket never silently double-bill or exceed the lab's safety cap (Optimistic Locking).</p>

<p>Four true business invariants must hold at all times inside <code>CalibrationWorkOrder</code>:</p>
<ol>
  <li><strong>Task Line Cap (<code>MAX_TASK_LINES = 4</code>):</strong> A single calibration work order can hold at most 4 <code>MaintenanceTaskLine</code> child items so work orders stay bounded and auditable.</li>
  <li><strong>High-Voltage Bench Safety Cap (<code>MAX_HV_TASKS = 2</code>):</strong> At most 2 tasks marked <code>requiresHighVoltageBench = true</code> are allowed per work order to respect safety bench scheduling.</li>
  <li><strong>Budget Cap in Integer VND (<code>BUDGET_CAP_EXCEEDED</code>):</strong> Sum of all quoted task costs must never exceed the approved <code>budgetCap</code>, calculated deterministically in integer VND (never JavaScript floating-point numbers).</li>
  <li><strong>Strict Lifecycle &amp; Certification Guard (<code>DRAFT -&gt; APPROVED -&gt; COMPLETED</code>):</strong> Tasks may only be added in <code>DRAFT</code>; an order with 0 tasks cannot be approved (<code>EMPTY_WORK_ORDER</code>); an approved order cannot be completed until every task is certified (<code>INCOMPLETE_TASKS</code>).</li>
</ol>

<p><strong>All six Chapter 7 gates at a glance — source lesson, core rule, and the red flag already planted in <code>starter/</code>:</strong></p>
<table>
  <thead>
    <tr><th>Gate</th><th>Source lesson</th><th>Core rule enforced in Lab 7</th><th>Red flag in <code>starter/</code> (if skipped)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>G1 — Value Objects</strong></td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Lesson 7.1</a> (<code>ADR-0042</code>)</td><td>Replace raw primitives with frozen, self-validating VOs (<code>WorkOrderId</code>, <code>AssetTag</code>, <code>TechnicianId</code>, <code>RepairBudget</code> in integer VND + <code>allocate()</code>, <code>CalibrationWindow</code> with <code>of()</code> + <code>reconstitute()</code>).</td><td>Floating-point money drifts (<code>0.1 + 0.2 = 0.30000000000000004</code>) and raw strings let <code>TECH-1001</code> slip into <code>assetTag</code>.</td></tr>
    <tr><td><strong>G2 — Aggregate Boundary</strong></td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2</a> (<code>ADR-0043</code>)</td><td>Protect all 4 invariants inside <code>CalibrationWorkOrder</code>, return deeply frozen child snapshots, reference external aggregates by ID only, encapsulate <code>version</code>, and mutate 1 Aggregate per TX.</td><td>Public <code>tasks[]</code> array, live <code>AssetProfileEntity</code>/<code>TechnicianEntity</code> refs, and one TX updating two aggregate tables together.</td></tr>
    <tr><td><strong>G3 — Tactical Roles</strong></td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">Lesson 7.3</a> (<code>ADR-0044</code>)</td><td>1 Repository per Aggregate Root (delete child repo &amp; <code>Partial&lt;Row&gt;</code> CRUD); extract stateless <code>CalibrationQuoteService</code> &amp; <code>WorkOrderFactory</code>; keep App Service thin + add flat <code>WorkOrderBoardReadQuery</code>.</td><td><code>MaintenanceTaskLineRepository.insertChildLine()</code> sneaks 5 tasks costing <code>2,250,000 VND</code> past a <code>1,500,000 VND</code> cap without hitting the Root.</td></tr>
    <tr><td><strong>G4 — Phased Domain Events</strong></td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Lesson 7.4</a> (<code>ADR-0045</code>)</td><td>Ban <code>node:events</code> in <code>domain/</code>; collect past-tense frozen events via <code>pullDomainEvents()</code>; wire atomic <code>BEFORE_COMMIT</code> audit/outbox, idempotent/isolated <code>AFTER_COMMIT</code> (<code>maint_processed_events</code>), and <code>MAX_DISPATCH_DEPTH = 5</code>.</td><td>Eager <code>EventEmitter.emit('ApproveWorkOrder')</code> fires a live email even after SQLite rolls back the work order to <code>DRAFT</code>.</td></tr>
    <tr><td><strong>G5 — Rich Model &amp; Child Lock</strong></td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Lesson 7.5</a> (<code>ADR-0046</code>)</td><td>Ban public setters, <code>Object.assign</code>, and DB imports in <code>domain/</code>; force parent <code>version = version + 1 WHERE id = ? AND version = ?</code> on every child write; replace lazy loader with 1-SQL Read Query.</td><td><code>applyPatch({ status: 'APPROVED', budgetCap: -999 })</code> approves an empty order; child writes leave parent <code>version = 1</code>; dashboard fires <code>17 SQL (1 + 2N)</code> for 8 orders.</td></tr>
    <tr><td><strong>G6 — ADR-0047 &amp; Live Proof</strong></td><td>Lab 7 capstone (<code>ADR-0047</code>)</td><td>Commit complete <code>ADR-0047</code> (MADR 4.0 + 2 course extensions), pass all 6 CI gates, live SQLite proof, 7 <code>node:test</code> specs, and OpenJDK 21 verification.</td><td>Missing <code>ADR-0047</code>, broken module wiring, or unverified runtime behavior hiding behind static checks.</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · G1</span><span class="lz-t">Freeze Value Objects</span><span class="lz-d">Build immutable IDs, integer VND <code>RepairBudget</code>, and <code>CalibrationWindow</code> inside pure <code>domain/</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · G2</span><span class="lz-t">Lock Aggregate Boundary</span><span class="lz-d">Enforce all 4 invariants in <code>CalibrationWorkOrder</code> with frozen child views and ID-only refs.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · G3</span><span class="lz-t">Split Tactical Roles</span><span class="lz-d">Remove child repo; extract Quote Service, Factory, thin App Service, and flat Read Query.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · G4</span><span class="lz-t">Wire Phased Events</span><span class="lz-d">Collect past-tense events via <code>pullDomainEvents()</code>; split <code>BEFORE_COMMIT</code> vs. idempotent <code>AFTER_COMMIT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · G5</span><span class="lz-t">Force Lock &amp; 1-SQL Read</span><span class="lz-d">Bump parent <code>version</code> on every child save and collapse <code>1 + 2N</code> dashboard queries to <code>1 SQL</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6 · G6</span><span class="lz-t">Commit ADR &amp; Verify</span><span class="lz-d">Write <code>ADR-0047</code> and prove behavior with the audit CLI, SQLite runner, 7 tests, and OpenJDK 21.</span></div>
</div>
<p><em>Build order tip:</em> Work left to right from the pure domain core (G1–G2) outward to services, events, SQLite persistence, and ADR/CI verification (G3–G6) — each layer stays small once the inner layer is airtight.</p>

<div class="note-ct">
  <p><strong>Real incidents from <code>cuongthai.com</code> that explain why these gates exist (verbatim from operational logs):</strong></p>
  <ul>
    <li><strong>Why Gate G2 &amp; G5 enforce atomic single-gate version checks:</strong> On <strong>19–20/08/2026</strong>, multiple sessions triggered desktop app releases concurrently — producing 11 version bumps in 4.5 hours, versions that were bumped but never published, and two overlapping builds overwriting one release because GitHub Actions <code>concurrency:</code> only <em>queues</em> rather than <em>blocks</em> duplicates. The fix was one single release script enforcing preconditions plus a second guard inside the workflow blocking overwrites — the exact same principle behind <code>WHERE id = ? AND version = ?</code> at the Aggregate Root boundary.</li>
    <li><strong>Why Gate G4 pairs a non-production sandbox with <code>AFTER_COMMIT</code> dispatch:</strong> On <strong>10/10/2026</strong>, local dev/test runs on <code>cuongthai.com</code> hit live Cloudflare R2 keys and real SMTP — leaving 98 test files on the production bucket and sending dozens of bounced report emails to fake addresses. Two distinct guards handle two different failure modes: a non-production sandbox adapter (<code>SandboxNotificationAdapter</code>) stops dev/test runs — which still commit — from leaking side effects to live SMTP/storage, whereas <code>AFTER_COMMIT</code> dispatch stops phantom emails when a database transaction rolls back.</li>
    <li><strong>Why Gate G5 kills <code>1 + 2N</code> lazy storms &amp; open connections:</strong> <code>cuongthai.com</code> runs on a single 6 GB RAM VPS behind Cloudflare, which cuts requests exceeding ~100–125 seconds (HTTP 524). Holding database connections open across render loops or firing cascading N+1 queries exhausts the pool quickly under real traffic.</li>
  </ul>
</div>

<p><strong>Six numbered requirements to complete:</strong></p>
<ol>
  <li>Copy <code>chay/swarch-7-6-lab/starter/</code> to your own working folder <code>chay/swarch-7-6-lab/my-fix/</code> (do not modify <code>solution/</code> or weaken <code>lib/tactical-ddd-audit-core.ts</code>).</li>
  <li>Clear <strong>Gate G1</strong>: implement immutable frozen Value Objects (<code>WorkOrderId</code>, <code>AssetTag</code>, <code>TechnicianId</code>, <code>RepairBudget</code> with <code>allocate()</code>, <code>CalibrationWindow</code> with <code>of()</code> + <code>reconstitute()</code>) in <code>src/domain/value-objects.ts</code> and eliminate floating-point money math.</li>
  <li>Clear <strong>Gate G2</strong>: build rich Aggregate Root <code>CalibrationWorkOrder</code> in <code>src/domain/calibration-work-order.ts</code> protecting all 4 invariants, returning deeply frozen task views, holding only ID Value Objects, encapsulating <code>version</code>, and updating only 1 Aggregate per SQLite transaction.</li>
  <li>Clear <strong>Gate G3</strong>: remove <code>MaintenanceTaskLineRepository</code> and generic <code>updatePartial()</code>; create stateless <code>CalibrationQuoteService</code>, <code>WorkOrderFactory</code>, thin <code>WorkOrderApplicationService</code> (with BOLA actor check), and dedicated <code>WorkOrderBoardReadQuery</code>.</li>
  <li>Clear <strong>Gate G4 &amp; G5</strong>: remove <code>node:events</code>, setters, and <code>Object.assign</code> from <code>domain/</code>; implement past-tense frozen Domain Events + <code>pullDomainEvents()</code> + <code>TransactionalEventBus</code> (<code>BEFORE_COMMIT</code>, <code>AFTER_COMMIT</code>, <code>AFTER_ROLLBACK</code>, <code>MAX_DISPATCH_DEPTH = 5</code>) + <code>maint_processed_events</code> idempotency; enforce <code>UPDATE maint_work_orders SET status = ?, version = version + 1 WHERE id = ? AND version = ?</code> on every save (including child-line additions); replace <code>NaiveLazyBoardLoader</code> with 1-SQL <code>SqliteWorkOrderBoardReadQuery</code>.</li>
  <li>Clear <strong>Gate G6</strong>: write <code>docs/adr/20261207-labflow-tactical-ddd-equipment-maintenance.md</code> (<code>ADR-0047</code>), verify <code>01-audit-tactical-ddd-gate.ts my-fix --fail-on-error</code> exits <code>0</code> with <code>6/6 gates passed</code>, and run <code>04-run-tactical-ddd-lab7.ts</code>, <code>02-lab7-verify.test.ts</code>, and <code>03-JavaChapter7TacticalDddGate.java</code>.</li>
</ol>

<h3>2. Starter codebase — run the audit to see all six Chapter 7 gates turn RED</h3>

<p>Map of the 5 file groups inside <code>chay/swarch-7-6-lab/</code>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>lib/tactical-ddd-audit-core.ts</code> &amp; <code>01-audit-tactical-ddd-gate.ts</code></div><div class="lz-nsub">Automated 6-gate Tactical DDD CI fitness auditor checking Value Objects, Aggregate boundaries, Repository/Service/Factory roles, Phased Domain Events, Child-Forced Optimistic Locking + 1-SQL Read Query, and ADR-0047.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>starter/</code> (broken starting point — 34 violations across 6/6 gates)</div><div class="lz-nsub">Contains every classic Tactical DDD defect: raw float money, <code>setStatus</code>/<code>Object.assign</code> mass assignment, live cross-aggregate object refs, child-table repository backdoor, multi-aggregate TX, eager imperative <code>ApproveWorkOrder</code> emit, and <code>1 + 2N</code> lazy dashboard loader.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>solution/</code> (reference target — 0 violations, 6/6 gates green)</div><div class="lz-nsub">Clean Hexagonal + Tactical DDD implementation of <code>EquipmentMaintenance</code> with frozen VOs, Rich <code>CalibrationWorkOrder</code>, stateless <code>CalibrationQuoteService</code>, <code>WorkOrderFactory</code>, phased event bus, SQLite child-forced optimistic locking, 1-SQL flat Read Query, and <code>ADR-0047</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>04-run-tactical-ddd-lab7.ts</code> &amp; <code>02-lab7-verify.test.ts</code></div><div class="lz-nsub">Side-by-side live runtime proof on <code>node:sqlite</code> (triggering every starter bug vs. proving every solution guard) plus 7 automated <code>node:test</code> specs verifying CLI exit code <code>1</code> on starter and <code>0</code> on solution.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>03-JavaChapter7TacticalDddGate.java</code></div><div class="lz-nsub">Real single-file OpenJDK 21 runner auditing <code>starter</code> vs. <code>solution</code> and executing Java 21 <code>record</code> VOs, <code>sealed interface</code> past-tense events, <code>List.copyOf()</code> Aggregate Root with child optimistic lock, and <code>MiniTxDispatcher</code>.</div></div></div>
</div>

<p>Run the Chapter 7 auditor against <code>starter</code> first (measured on authoring machine macOS arm64, Node v26.8.1; on Node 22 older than 22.18 add <code>--experimental-strip-types</code>):</p>

<pre><code class="language-bash">node chay/swarch-7-6-lab/01-audit-tactical-ddd-gate.ts starter</code></pre>

<div class="out">=== Chapter 7 Tactical DDD Gate Audit [starter] ===
[FAIL] G1 — Entity &amp; Value Object Integrity (7.1) (violations=7)
  - [G1-VO] MISSING_VALUE_OBJECT @ src/domain/: Required immutable Value Object "class AssetTag" missing in domain/
  - [G1-VO] VO_MISSING_FREEZE @ src/domain/value-objects.ts: Value Objects must freeze themselves via Object.freeze(this)
  - [G1-VO] MONEY_FLOAT_ARITHMETIC @ src/domain/work-order.ts: Raw floating-point arithmetic found in domain money logic (use integer VND in RepairBudget)
…
[FAIL] G2 — Aggregate Boundary &amp; Vernon's Rules (7.2) (violations=4)
  - [G2-AGG] MISSING_AGGREGATE_ROOT @ src/domain/calibration-work-order.ts: Required Aggregate Root file src/domain/calibration-work-order.ts missing
  - [G2-AGG] AGG_PUBLIC_MUTABLE_CHILD_COLLECTION @ src/domain/work-order.ts: Public mutable child tasks[] array breaks Aggregate Root encapsulation
  - [G2-AGG] AGG_DIRECT_OBJECT_REFERENCE @ src/domain/work-order.ts: Aggregate holds live cross-aggregate object reference (reference by AssetTag / TechnicianId instead)
  - [G2-AGG] MULTI_AGGREGATE_SINGLE_TX @ src/application/work-order-manager.ts: Application method updates two Aggregates (maint_work_orders + maint_asset_registry) in one TX
[FAIL] G3 — Repository, Domain Service, Factory &amp; Thin App Service (7.3) (violations=7)
  - [G3-SVC] REPO_FOR_CHILD_ENTITY @ src/infrastructure/task-line-repository.ts: Dedicated MaintenanceTaskLineRepository bypasses CalibrationWorkOrder Aggregate Root
  - [G3-SVC] GENERIC_PARTIAL_CRUD_LEAK @ src/infrastructure/task-line-repository.ts: Generic Partial&lt;Row&gt; table updater bypasses domain transitions and invariants
  - [G3-SVC] APP_SERVICE_EMBEDDED_DOMAIN_RULE @ src/application/work-order-manager.ts: Application Service embeds business pricing/cap rules instead of delegating to Domain Service &amp; Aggregate
…
[FAIL] G4 — Phase-Aware Domain Events &amp; Idempotency (7.4) (violations=6)
  - [G4-EVT] DOMAIN_IMPORTS_EVENT_BUS @ src/domain/work-order.ts: domain/ imports node:events EventEmitter directly (use pure Collect-then-Dispatch instead)
  - [G4-EVT] EAGER_IMPERATIVE_EVENT_EMIT @ src/domain/work-order.ts: Aggregate emits imperative non-past-tense event "ApproveWorkOrder" eagerly before DB commit
  - [G4-EVT] MISSING_IDEMPOTENT_INBOX_TABLE @ src/infrastructure/sqlite-work-order-persistence.ts: AFTER_COMMIT consumer must persist event_id in maint_processed_events for replay idempotency
…
[FAIL] G5 — Rich Model, Child Optimistic Lock &amp; 1-SQL Read Query (7.5) (violations=3)
  - [G5-ORM] ANEMIC_PUBLIC_SETTER_OR_MASS_ASSIGNMENT @ src/domain/work-order.ts: Domain model exposes public setters or Object.assign(this, patch) mass assignment
  - [G5-ORM] MISSING_CHILD_FORCED_OPTIMISTIC_LOCK @ src/infrastructure/sqlite-work-order-persistence.ts: Repository save() must execute UPDATE maint_work_orders SET ..., version = version + 1 WHERE id = ? AND version = ?
  - [G5-ORM] LAZY_LOADING_N_PLUS_1_STORM @ src/infrastructure/lazy-board-loader.ts: Dashboard loader executes 1 + 2N SQL queries inside loop (replace with 1-SQL flat Read Query)
[FAIL] G6 — Living ADR-0047 &amp; Executable Module Readiness (violations=7)
  - [G6-RUN] MISSING_ADR_0047 @ docs/adr/20261207-labflow-tactical-ddd-equipment-maintenance.md: ADR-0047 (MADR 4.0 + course extensions) is missing
…
Summary: 0/6 gates passed | totalViolations=34</div>

<div class="callout warn"><p><strong>What <code>6/6 GREEN</code> proves — and what it does not:</strong> Passing all 6 gates in <code>01-audit-tactical-ddd-gate.ts</code> is only a <em>necessary</em> condition, because <code>lib/tactical-ddd-audit-core.ts</code> scans source text with regex and substring checks (such as <code>Object.freeze(this)</code>, <code>MAX_DISPATCH_DEPTH</code>, and <code>AND version = ?</code>) rather than executing your code. Real behavioral correctness is proven only by passing the 7 runtime tests in <code>02-lab7-verify.test.ts</code> (and the live SQLite proof <code>04-run-tactical-ddd-lab7.ts</code>); Stretch Challenge C (replacing regex checks with an AST check) shows how teams close this static-scanner limitation in production.</p></div>

<p>Inspect the two starter files responsible for the most severe runtime corruption — <code>starter/src/domain/work-order.ts</code> and <code>starter/src/application/work-order-manager.ts</code> (notice how each annotated line maps directly to a failed Chapter 7 gate):</p>

<pre><code class="language-typescript">// starter/src/domain/work-order.ts (excerpt — intentionally broken)
import { EventEmitter } from 'node:events'; // G4: domain/ coupled to EventEmitter

export class CalibrationWorkOrder {
  public id: string;
  public assetTag: string;                     // G1: raw primitive (accepts TECH-1001!)
  public assetProfile: AssetProfileEntity;     // G2: live cross-aggregate object reference
  public technician: TechnicianEntity;         // G2: live cross-aggregate object reference
  public budgetCap: number;                    // G1: raw float number
  public status: string;
  public tasks: MaintenanceTask[];             // G2: public mutable child array (no encapsulation)

  public setStatus(nextStatus: string): void { this.status = nextStatus; }      // G5: Anemic setter
  public applyPatch(patch: Record&lt;string, unknown&gt;): void { Object.assign(this, patch); } // G5: Mass assignment
  public computeRawFloatDrift(): number { return 0.1 + 0.2; }                   // G1: Float money drift

  public approveEagerly(): void {
    this.status = 'APPROVED';
    // G4: Imperative command name emitted eagerly BEFORE DB commit -&gt; phantom emails on rollback!
    legacyGlobalEventBus.emit('ApproveWorkOrder', { workOrderId: this.id, assetTag: this.assetTag, status: this.status });
  }
}</code></pre>

<pre><code class="language-typescript">// starter/src/application/work-order-manager.ts (excerpt — fat service + child backdoor + 2 aggregates in 1 TX)
export class WorkOrderManager {
  addTaskViaBackdoor(workOrderId: string, taskId: string, title: string, baseCost: number, isEmergency: boolean, requiresHv: boolean): void {
    const quoted = isEmergency ? baseCost * 1.5 : baseCost; // G3: Domain pricing leaked into application layer!
    // G3 &amp; G5: Inserts child row directly via MaintenanceTaskLineRepository without checking cap or bumping parent version!
    this.taskLineRepo.insertChildLine(taskId, workOrderId, title, quoted, requiresHv);
  }

  approveAndMutateTwoAggregates(order: CalibrationWorkOrder, simulateDbCrash: boolean): void {
    if (order.tasks.length &gt; 4) throw new Error('TOO_MANY_TASKS'); // G3: Scattered invariant check
    this.db.exec('BEGIN');
    try {
      order.approveEagerly(); // G4: Fires email BEFORE commit!
      this.db.prepare('UPDATE maint_work_orders SET status = ? WHERE id = ?').run('APPROVED', order.id);
      this.db.prepare('UPDATE maint_asset_registry SET status = ? WHERE asset_tag = ?').run('IN_CALIBRATION', order.assetTag); // G2: 2 Aggregates in 1 TX!
      if (simulateDbCrash) throw new Error('DB_COMMIT_CRASH_AFTER_EAGER_EMIT');
      this.db.exec('COMMIT');
    } catch (err) { this.db.exec('ROLLBACK'); throw err; }
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Silencing the auditor or adding optimistic locking only on parent fields while leaving child-table inserts unlocked.</strong> Two classic mistakes happen under deadline pressure: (1) weakening <code>lib/tactical-ddd-audit-core.ts</code> or hiding imports behind dynamic <code>import()</code> (caught by <code>DYNAMIC_IMPORT_EVASION</code>), and (2) adding a <code>version</code> column to <code>maint_work_orders</code> but forgetting to run <code>UPDATE maint_work_orders SET ..., version = version + 1 WHERE id = ? AND version = ?</code> when inserting a new row into <code>maint_task_lines</code>. Without bumping the parent version on child writes, two concurrent technicians reading <code>version = 1</code> will both insert child tasks and blow past <code>MAX_TASK_LINES = 4</code> or <code>budgetCap</code> silently.</p></div>

<h3>3. Three-tier hints — read one level at a time only when stuck</h3>

<p>Work in <code>my-fix/</code> first. Read Tier 1 only if you are unsure where to start, Tier 2 when you need the exact contracts checked by the auditor, and Tier 3 for subtle runtime and security corner cases.</p>

<div class="callout ok">
  <p><strong>💡 Hint Tier 1 — Direction (where to start):</strong></p>
  <ul>
    <li><strong>Start inside out (G1 → G2 → G3):</strong> Build pure, zero-dependency <code>src/domain/</code> first. Once <code>RepairBudget</code>, <code>AssetTag</code>, <code>CalibrationWindow</code>, <code>CalibrationWorkOrder</code>, <code>CalibrationQuoteService</code>, and <code>WorkOrderFactory</code> exist and enforce every invariant in memory, the Application and Infrastructure layers become thin and obvious.</li>
    <li><strong>Separate writes from reads (G3 + G5):</strong> Write commands go through <code>CalibrationWorkOrderRepository</code> (reconstituting one Aggregate with optimistic locking). The dashboard list screen does NOT need full Aggregates — give it a dedicated 1-SQL <code>WorkOrderBoardReadQuery</code>.</li>
    <li><strong>Treat events as two different worlds (G4):</strong> Things that must succeed or fail <em>with</em> the work order (audit log + outbox row) run in <code>BEFORE_COMMIT</code> inside the same SQLite transaction. Things that cross aggregate/system boundaries (syncing <code>maint_asset_registry</code>, sending alerts) run in <code>AFTER_COMMIT</code> with idempotency and error isolation.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Hint Tier 2 — Static markers checked by <code>tactical-ddd-audit-core.ts</code> (regex/substring checks — pass these plus the 7 runtime tests in <code>02-lab7-verify.test.ts</code>):</strong></p>
  <ul>
    <li><strong>G1:</strong> Define <code>class WorkOrderId</code>, <code>class AssetTag</code>, <code>class TechnicianId</code>, <code>class RepairBudget</code> (safe non-negative integer VND + <code>allocate(parts)</code>), and <code>class CalibrationWindow</code> (<code>of()</code> enforcing 30–480 min + <code>reconstitute()</code> enforcing <code>end &gt; start</code>) in <code>src/domain/value-objects.ts</code>, all calling <code>Object.freeze(this)</code>.</li>
    <li><strong>G2:</strong> Put <code>CalibrationWorkOrder</code> in <code>src/domain/calibration-work-order.ts</code> with <code>private version</code>, <code>getTasks()</code> returning <code>Object.freeze(this.tasks.map(...))</code>, ID-only fields (<code>assetTag</code>, <code>assignedTechnicianId</code>), and remove any multi-aggregate SQL update from <code>application/</code>.</li>
    <li><strong>G3:</strong> Delete <code>task-line-repository.ts</code>; create <code>src/domain/calibration-quote-service.ts</code>, <code>src/domain/work-order-factory.ts</code>, <code>src/application/work-order-board-read-query.ts</code>, and thin <code>src/application/work-order-use-cases.ts</code> (zero <code>baseCost * 1.5</code> or <code>tasks.length &gt; 4</code> in <code>application/</code>).</li>
    <li><strong>G4 &amp; G5:</strong> Create <code>src/domain/domain-events.ts</code> with frozen <code>CalibrationWorkOrderApproved</code> and <code>CalibrationWorkOrderCompleted</code>; add <code>pullDomainEvents()</code>; build <code>src/application/transactional-event-bus.ts</code> with <code>BEFORE_COMMIT</code>, <code>AFTER_COMMIT</code>, <code>AFTER_ROLLBACK</code>, and <code>MAX_DISPATCH_DEPTH = 5</code>; persist <code>maint_processed_events(event_id, consumer_name)</code> and run <code>UPDATE maint_work_orders SET status = ?, version = version + 1 WHERE id = ? AND version = ?</code> in <code>SqliteCalibrationWorkOrderRepository.save()</code>.</li>
    <li><strong>G6:</strong> Add <code>docs/adr/20261207-labflow-tactical-ddd-equipment-maintenance.md</code> with all 7 headings (<code>Context and Problem Statement</code>, <code>Decision Drivers</code>, <code>Considered Options</code>, <code>Decision Outcome</code>, <code>Consequences</code>, <code>Revisit Trigger</code>, <code>When NOT to use</code>).</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>💡 Hint Tier 3 — Runtime, concurrency &amp; security checklist:</strong></p>
  <ul>
    <li><strong>Do not swallow <code>expectedVersion</code> by reloading silently:</strong> Pass the client's <code>expectedVersion</code> (from <code>If-Match</code> / DTO) straight into <code>repo.save(order, cmd.expectedVersion)</code> — NEVER overwrite <code>expectedVersion</code> with the freshly loaded <code>order.getVersion()</code> inside the use case, or you recreate a blind lost update!</li>
    <li><strong>BOLA (Broken Object Level Authorization) check in Application Service:</strong> Before mutating an order, verify <code>actorRole === 'LAB_SUPERVISOR' || order.assignedTechnicianId.equals(actorId)</code>, throwing <code>FORBIDDEN_ACTOR</code> when another technician tries to add tasks or complete someone else's work order.</li>
    <li><strong>Zero-cent loss in <code>RepairBudget.allocate(parts)</code>:</strong> Validate <code>Number.isInteger(parts) &amp;&amp; parts &gt; 0</code>, compute <code>base = Math.floor(amountVnd / parts)</code> and <code>remainder = amountVnd % parts</code>, adding <code>+1</code> VND to the first <code>remainder</code> shares so <code>1,000,000 / 3</code> yields <code>[333334, 333333, 333333]</code> summing back to <code>1,000,000</code>.</li>
  </ul>
</div>

<p><strong>Attacker / failure angle (3 real vulnerability classes closed by the solution):</strong></p>
<ul>
  <li><strong>1. Mass Assignment &amp; Child-Table Invariant Bypass:</strong> Sending <code>{ "status": "APPROVED", "budgetCap": -999 }</code> to an anemic <code>Object.assign</code> endpoint or calling an unprotected child-line endpoint skips <code>EMPTY_WORK_ORDER</code>, <code>MAX_TASK_LINES = 4</code>, and <code>budgetCap</code>. Rich command methods (<code>addTask</code>, <code>approve</code>, <code>complete</code>) plus deleting <code>MaintenanceTaskLineRepository</code> shut both backdoors permanently.</li>
  <li><strong>2. Two-Tab Concurrent Race on Child Lines:</strong> Technician A and Technician B both open work order <code>version = 1</code> (currently 3 tasks) and each submits a 4th task simultaneously. Because <code>SqliteCalibrationWorkOrderRepository.save()</code> runs <code>UPDATE maint_work_orders SET status = ?, version = version + 1 WHERE id = ? AND version = ?</code> inside <code>BEGIN IMMEDIATE</code>, Technician A bumps <code>version</code> to <code>2</code> and Technician B deterministically receives <code>OPTIMISTIC_LOCK_CONFLICT</code> (mapped to HTTP <code>409</code>/<code>412</code>).</li>
  <li><strong>3. Phantom Alerts, Poison Retries &amp; Event Replay Duplication:</strong> Eagerly emitting events inside an Aggregate sends alerts for rolled-back transactions; uncaught <code>AFTER_COMMIT</code> SMTP errors crash responses for already-committed work; replayed outbox events double-mutate downstream tables; and cyclic listeners freeze the process. Collecting events with <code>pullDomainEvents()</code>, isolating <code>AFTER_COMMIT</code> errors, guarding replays with <code>maint_processed_events</code>, and capping <code>MAX_DISPATCH_DEPTH = 5</code> eliminate all four failure modes.</li>
</ul>

<h3>4. Grading rubric (10 points total)</h3>

<table>
  <thead>
    <tr><th>Criterion (CI Gate)</th><th>Max</th><th>Full credit</th><th>Partial credit</th><th>0 points</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Entities &amp; Value Objects (G1)</strong></td><td>1.5</td><td>All 4 VOs frozen &amp; self-validating; <code>allocate(3)</code> exact; <code>reconstitute()</code> hydrates 600-min legacy window while <code>of()</code> blocks new 600-min; 0 float money.</td><td>VOs exist but missing <code>Object.freeze</code> or missing <code>reconstitute()</code> split.</td><td>Raw primitives/float drift remain in <code>domain/</code>.</td></tr>
    <tr><td><strong>2. Aggregate Boundary &amp; Vernon's Rules (G2)</strong></td><td>2.0</td><td>All 4 invariants enforced in <code>CalibrationWorkOrder</code>; frozen <code>getTasks()</code>; ID-only refs; 1 Aggregate per TX; <code>version</code> encapsulated.</td><td>Invariants enforced but mutable child array or live object ref remains.</td><td>2 Aggregates updated in 1 TX or invariants bypassed.</td></tr>
    <tr><td><strong>3. Repo, Domain Service, Factory &amp; Thin App (G3)</strong></td><td>1.5</td><td>Child repo &amp; <code>Partial&lt;Row&gt;</code> deleted; pure <code>CalibrationQuoteService</code> + <code>WorkOrderFactory</code>; thin App Service with BOLA guard + flat Read Query contract.</td><td>Domain service added but business thresholds remain in <code>application/</code>.</td><td><code>MaintenanceTaskLineRepository</code> still active.</td></tr>
    <tr><td><strong>4. Phased Domain Events &amp; Idempotency (G4)</strong></td><td>2.0</td><td>0 <code>node:events</code> in <code>domain/</code>; past-tense frozen events via <code>pullDomainEvents()</code>; atomic <code>BEFORE_COMMIT</code> rollback; isolated/idempotent <code>AFTER_COMMIT</code>; <code>MAX_DISPATCH_DEPTH = 5</code>.</td><td>Past-tense events exist but missing rollback atomicity or replay idempotency.</td><td>Eager <code>EventEmitter.emit</code> fires phantom alerts.</td></tr>
    <tr><td><strong>5. Rich Model, Child Lock &amp; 1-SQL Read (G5)</strong></td><td>1.5</td><td>0 setters/<code>Object.assign</code>/SQL in <code>domain/</code>; child write bumps parent <code>version</code> (blocks stale Tech B); flat Read Query loads 8 orders in <code>1 SQL</code> (vs <code>17 SQL</code>).</td><td>Version check added on approve only, missing on child-line add.</td><td>Setters remain or <code>1 + 2N</code> lazy loader still runs.</td></tr>
    <tr><td><strong>6. ADR-0047 &amp; Live E2E CI Proof (G6)</strong></td><td>1.5</td><td>Complete <code>ADR-0047</code> (7 headings); <code>01-audit</code> <code>6/6</code>; <code>04-run</code> full proof; <code>02-verify</code> <code>7/7</code>; OpenJDK 21 <code>0 violations</code>.</td><td>Audit passes but missing ADR sections or unverified runtime/Java run.</td><td>Tests fail or auditor weakened.</td></tr>
  </tbody>
</table>

<h3>5. Spring Boot &amp; Java 21 counterpart (real OpenJDK 21 run + illustrative Spring Data JPA / ArchUnit)</h3>

<p>Because you specialise in Node.js/TypeScript while also learning Spring Boot/Java, every Chapter 7 Tactical DDD gate maps 1-to-1 onto Java 21 and Spring Boot 3.x:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Value Objects (7.1)</span><span class="lz-v">TypeScript <code>Object.freeze(this)</code> classes ↔ Java 21 <code>record AssetTag</code> / <code>record RepairBudget</code> with self-validating compact canonical constructors and <code>List.copyOf()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Aggregate &amp; Child Lock (7.2 &amp; 7.5)</span><span class="lz-v">Node.js <code>UPDATE maint_work_orders SET ..., version = version + 1 WHERE id = ? AND version = ?</code> ↔ JPA <code>@Version Long version</code> + <code>@Lock(LockModeType.OPTIMISTIC_FORCE_INCREMENT)</code> when inserting child rows.</span></div>
  <div class="lz-layer"><span class="lz-k">Phased Domain Events (7.4)</span><span class="lz-v">Node.js <code>TransactionalEventBus</code> ↔ Spring <code>ApplicationEventPublisher</code> + <code>@TransactionalEventListener(phase = AFTER_COMMIT)</code> paired with <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> (or Spring Modulith <code>@ApplicationModuleListener</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Automated CI Gate (7.1–7.5)</span><span class="lz-v">Node.js <code>01-audit-tactical-ddd-gate.ts</code> ↔ JUnit 5 + ArchUnit rules forbidding JPA annotations, setters, or child repositories from breaching the domain boundary.</span></div>
</div>

<p>Run the real single-file OpenJDK 21 program (tested on macOS arm64, OpenJDK 21.0.9 — audits <code>starter</code> vs. <code>solution</code> and runs real Java 21 <code>record</code> VOs, <code>sealed interface</code> events, <code>List.copyOf()</code> Aggregate Root with child optimistic lock, and <code>MiniTxDispatcher</code> simulating <code>AFTER_COMMIT</code> with vs. without <code>REQUIRES_NEW</code>):</p>

<pre><code class="language-bash">/opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home/bin/java chay/swarch-7-6-lab/03-JavaChapter7TacticalDddGate.java</code></pre>

<div class="out">=== OpenJDK 21 Chapter 7 Tactical DDD Gate &amp; Runtime Counterpart ===
[JAVA-AUDIT] target=starter | verdict=FAIL | violations=6
  - G1:MISSING_FROZEN_VALUE_OBJECTS
  - G2:AGGREGATE_BOUNDARY_BREACH
  - G3:CHILD_REPO_OR_FAT_APP_SERVICE
  - G4:EAGER_EVENT_OR_MISSING_PULL
  - G5:ANEMIC_SETTER_OR_MISSING_OPTIMISTIC_LOCK
  - G6:MISSING_ADR_0047
[JAVA-AUDIT] target=solution | verdict=PASS | violations=0
[JAVA-VO] RepairBudget.allocate(3)=[333334, 333333, 333333]
[JAVA-AGG] version=3 | status=APPROVED | staleChildLock=OPTIMISTIC_LOCK_CONFLICT:expected=1,actual=2 | listCopyOfGuard=UnsupportedOperationException
[JAVA-TX-EVENT] committed=[WORK_ORDER:WO-20261207-9001:APPROVED:v3, ASSET_SYNC_REQUIRES_NEW:APPROVED:HV-PSU-019:750000]
[JAVA-TX-EVENT] droppedWithoutRequiresNew=[ASSET_SYNC_NO_NEW_TX:APPROVED:HV-PSU-019:750000]</div>

<p><strong>Optional Spring Boot 3.x + Spring Data JPA + ArchUnit wiring reference</strong> (illustrative only — not compiled/run in this sandbox because Spring Boot/Hibernate/ArchUnit dependencies are not installed here; the equivalent behaviour ran for real in the Node.js SQLite and OpenJDK 21 demos above):</p>

<pre><code class="language-java">// Illustrative Spring Boot 3.2+ / Spring Data JPA wiring (not executed in sandbox)
// 1) application.yml: disable OSIV so lazy queries never fire during JSON rendering
// spring.jpa.open-in-view: false

// 2) package-private Spring Data repository hidden inside infrastructure.persistence
interface SpringDataWorkOrderJpaRepo extends JpaRepository&lt;WorkOrderJpaEntity, String&gt; {
  @Lock(LockModeType.OPTIMISTIC_FORCE_INCREMENT)
  @Query("select w from WorkOrderJpaEntity w left join fetch w.tasks where w.id = :id")
  Optional&lt;WorkOrderJpaEntity&gt; findByIdForChildMutation(@Param("id") String id);

  // 1-SQL flat dashboard projection (zero N+1 lazy loading)
  @Query("""
      select new com.labflow.maint.application.WorkOrderBoardRowDto(
        w.id, w.assetTag, a.modelName, w.assignedTechnicianId, w.status, w.version,
        count(t.taskId), coalesce(sum(t.costVnd), 0L))
      from WorkOrderJpaEntity w
      left join AssetRegistryJpaEntity a on a.assetTag = w.assetTag
      left join w.tasks t
      group by w.id, w.assetTag, a.modelName, w.assignedTechnicianId, w.status, w.version
      """)
  List&lt;WorkOrderBoardRowDto&gt; listDashboardRows();
}

// 3) AFTER_COMMIT listener opening a fresh TX (Spring 6.1+ rejects @Transactional(REQUIRED) here)
@Component
class AssetRegistrySyncListener {
  @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
  @Transactional(propagation = Propagation.REQUIRES_NEW)
  public void onApproved(CalibrationWorkOrderApproved event) {
    // Check maint_processed_events(event.eventId(), "asset-registry-sync"), then update asset status
  }
}

// 4) ArchUnit CI gate keeping domain/ free of JPA &amp; Spring annotations
@AnalyzeClasses(packages = "com.labflow.maint")
class Chapter7TacticalDddArchTest {
  @ArchTest
  static final ArchRule domainMustStayPersistenceIgnorant =
      noClasses().that().resideInAPackage("..maint.domain..")
          .should().dependOnClassesThat().resideInAnyPackage("jakarta.persistence..", "org.springframework..");
}</code></pre>

<h3>6. 🛠 Milestone 7: Deliver the Tactical DDD Core, Child-Safe Locking &amp; ADR for your Capstone</h3>

<p>Now apply all of Chapter 7 to the <strong>capstone topic you registered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Lesson 0.8</a></strong> (building directly on your Strategic DDD Bounded Contexts from <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-6-lab">Milestone 6</a>). Milestone 7 turns one Core Bounded Context of your capstone into a bullet-proof Tactical DDD slice you can defend in front of an SWP391/SEP490 jury or backend interview panel:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Frozen Value Objects (7.1)</span><span class="lz-v">Build &gt;= 3 self-validating immutable VOs (ID, integer Money/Quantity, Time Window with <code>reconstitute()</code>) in your Core Subdomain.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Rich Aggregate Root (7.2)</span><span class="lz-v">Model 1 small Aggregate Root + 1 child collection enforcing &gt;= 3 true invariants, ID-only external references, frozen snapshots, and 1 Aggregate per transaction.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Tactical Roles (7.3)</span><span class="lz-v">Keep 1 Aggregate-root Repository (0 child repositories), 1 stateless Domain Service or Factory, 1 thin Application Service (with BOLA check), and 1 flat Read Query.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Phased Domain Events (7.4)</span><span class="lz-v">Record &gt;= 2 past-tense frozen events via <code>pullDomainEvents()</code>, persist atomic <code>BEFORE_COMMIT</code> audit/outbox, and run 1 idempotent <code>AFTER_COMMIT</code> consumer.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Child Lock + ADR (7.5)</span><span class="lz-v">Prove child-write optimistic lock conflict in an automated test, verify 1-SQL dashboard read, commit your Tactical DDD ADR (MADR 4.0 + 2 course extensions), and tag <code>milestone-7</code>.</span></div>
</div>

<p><strong>What Milestone 7 looks like for each suggested capstone topic from Lesson 0.8:</strong></p>

<table>
  <thead>
    <tr><th>Registered Capstone</th><th>Core Aggregate Root + Child Entity</th><th>Value Objects + Key Invariants</th><th>Domain Event + Optimistic Lock Hot-Path</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI (Default)</strong></td><td><code>CalibrationWorkOrder</code> + <code>MaintenanceTaskLine</code> (inside <code>EquipmentMaintenance</code>).</td><td><code>AssetTag</code>, <code>RepairBudget</code> (integer VND), <code>CalibrationWindow</code> · max 4 tasks, max 2 HV tasks, sum &lt;= budgetCap.</td><td><code>CalibrationWorkOrderApproved</code> / <code>Completed</code> · bump Root <code>version</code> when two technicians add tasks concurrently.</td></tr>
    <tr><td><strong>2. CT-Ticket (Event Ticketing)</strong></td><td><code>CheckoutOrder</code> + <code>SeatLineItem</code> (inside <code>Checkout</code>).</td><td><code>OrderId</code>, <code>SeatCode</code>, <code>MoneyVnd</code> · max 6 seats/order, total matches price tier, cannot confirm expired hold.</td><td><code>CheckoutOrderPaid</code> / <code>Cancelled</code> · bump Root <code>version</code> on seat-line edit + Atomic SQL on seat inventory.</td></tr>
    <tr><td><strong>3. MediQueue (Clinic Booking)</strong></td><td><code>TriageEncounter</code> + <code>DiagnosticOrderLine</code> (inside <code>ClinicalQueue</code>).</td><td><code>PatientCode</code>, <code>TriagePriority</code>, <code>AppointmentSlot</code> · max 5 labs/visit, emergency escalation locks routine edits.</td><td><code>TriageEncounterEscalated</code> · bump Root <code>version</code> when nurse &amp; doctor append diagnostic orders together.</td></tr>
    <tr><td><strong>4. FreshRoute (Cold-Chain)</strong></td><td><code>ColdDispatchOrder</code> + <code>PalletLine</code> (inside <code>ColdDispatch</code>).</td><td><code>ShipmentId</code>, <code>TempRangeCelsius</code>, <code>WeightKg</code> · total pallet weight &lt;= truck capacity, compatible temp bands only.</td><td><code>ColdDispatchSealed</code> / <code>ThermalExcursionDetected</code> · bump Root <code>version</code> on pallet additions before seal.</td></tr>
    <tr><td><strong>5. FPT-PeerTutor (1-on-1 Tutoring)</strong></td><td><code>TutoringContract</code> + <code>EscrowMilestoneLine</code> (inside <code>EscrowBilling</code>).</td><td><code>ContractId</code>, <code>EscrowAmountVnd</code>, <code>LessonSlot</code> · milestones sum == total contract fee, no release without attendance sign-off.</td><td><code>EscrowMilestoneReleased</code> · bump Root <code>version</code> when student &amp; tutor confirm/dispute simultaneously.</td></tr>
    <tr><td><strong>6. Self-chosen topic</strong></td><td>Pick 1 Core Aggregate Root with a child collection that holds real cross-row business rules.</td><td>Design &gt;= 3 frozen VOs (integer money/quantity, code, time range) and &gt;= 3 invariants.</td><td>Emit &gt;= 2 past-tense events via <code>pullDomainEvents()</code> and test concurrent child writes with optimistic lock.</td></tr>
  </tbody>
</table>

<p><strong>Ready-to-copy <code>ADR-0047</code> template (MADR 4.0 + two course extensions — <code>### Revisit Trigger</code> and <code>### When NOT to use</code> inside <code>## More Information</code>, matching all 7 required headings checked by the auditor — excerpted verbatim from <code>chay/swarch-7-6-lab/solution/docs/adr/20261207-labflow-tactical-ddd-equipment-maintenance.md</code>):</strong></p>

<pre><code class="language-text">---
status: accepted
date: 2026-12-07
decision-makers: EquipmentMaintenance Lead, LabFlow Architect
consulted: Lab Operations Staff, Electronics Lab Technicians, QA Lead
informed: LabFlow Engineering Teams
id: 20261207-labflow-tactical-ddd-equipment-maintenance
related-adrs: ADR-0041, ADR-0042, ADR-0043, ADR-0044, ADR-0045, ADR-0046
---

# ADR-0047: Tactical DDD Aggregate Design, Child-Table Optimistic Locking, and Phase-Aware Domain Events for LabFlow AI EquipmentMaintenance

## Context and Problem Statement
LabFlow AI's **EquipmentMaintenance** Bounded Context manages &#96;CalibrationWorkOrder&#96; tickets for university electronics lab instruments (oscilloscopes, high-voltage power supplies, precision multimeters). Each work order must protect four strict operational and financial invariants: at most &#96;4&#96; maintenance task lines per order, at most &#96;2&#96; high-voltage bench tasks, total quoted cost within &#96;budgetCap&#96; in integer VND, and strict &#96;DRAFT -&gt; APPROVED -&gt; COMPLETED&#96; transitions (zero-task orders cannot be approved; uncertified tasks cannot be completed). In the initial CRUD draft (&#96;starter/&#96;), the team used raw primitives (&#96;number&#96; float drift &#96;0.1 + 0.2&#96;), an Anemic Domain Model with &#96;setStatus()&#96;/&#96;Object.assign()&#96;, live object references to &#96;AssetProfileEntity&#96; and &#96;TechnicianEntity&#96;, a separate &#96;MaintenanceTaskLineRepository&#96; that inserted child rows without bumping parent &#96;version&#96;, multi-aggregate updates in one transaction, eager &#96;EventEmitter.emit('ApproveWorkOrder')&#96; before commit, and a naive &#96;1 + 2N&#96; lazy dashboard loader.

## Decision Drivers
* Eliminate Primitive Obsession and silent floating-point currency drift with self-validating immutable Value Objects (&#96;WorkOrderId&#96;, &#96;AssetTag&#96;, &#96;TechnicianId&#96;, &#96;RepairBudget&#96;, &#96;CalibrationWindow&#96; with &#96;reconstitute()&#96;).
* Enforce Vernon's four Aggregate design rules: keep &#96;CalibrationWorkOrder&#96; small, reference &#96;AssetTag&#96; and &#96;TechnicianId&#96; by ID only, freeze child snapshots (&#96;getTasks()&#96;), and mutate one Aggregate per SQLite/PostgreSQL transaction.
* Keep &#96;WorkOrderApplicationService&#96; thin by moving pricing/surcharge calculation to stateless &#96;CalibrationQuoteService&#96;, template assembly to &#96;WorkOrderFactory&#96;, and persistence strictly behind one Aggregate-root &#96;CalibrationWorkOrderRepository&#96;.
* Prevent phantom alerts and rollback contamination using Collect-then-Dispatch (&#96;pullDomainEvents()&#96;) with past-tense frozen Domain Events (&#96;CalibrationWorkOrderApproved&#96;, &#96;CalibrationWorkOrderCompleted&#96;), atomic &#96;BEFORE_COMMIT&#96; audit/outbox persistence, idempotent &#96;AFTER_COMMIT&#96; asset sync (&#96;maint_processed_events&#96;), and &#96;MAX_DISPATCH_DEPTH = 5&#96;.
* Close the child-table concurrent race by forcing parent &#96;version = version + 1 WHERE id = ? AND version = ?&#96; on every child-line write (JPA &#96;LockModeType.OPTIMISTIC_FORCE_INCREMENT&#96; equivalent), and replace the &#96;1 + 2N&#96; dashboard query storm with a single-SQL flat &#96;WorkOrderBoardReadQuery&#96;.

## Considered Options
* Option A: Keep CRUD-first Anemic Model + &#96;MaintenanceTaskLineRepository&#96; + eager &#96;EventEmitter&#96; + ORM lazy-loading relations
* Option B: Full Tactical DDD inside &#96;EquipmentMaintenance&#96; (immutable VOs, Rich &#96;CalibrationWorkOrder&#96; Aggregate Root, stateless &#96;CalibrationQuoteService&#96; + &#96;WorkOrderFactory&#96;, thin Application Service, phase-aware Domain Events + idempotent inbox, child-forced optimistic locking, and 1-SQL flat Read Query)
* Option C: Full Event Sourcing with EventStoreDB and a separate read-model database for &#96;EquipmentMaintenance&#96;

## Decision Outcome
Chosen option: "Option B: Full Tactical DDD with child-forced optimistic locking and 1-SQL flat Read Query inside &#96;EquipmentMaintenance&#96;", because it closes every observed invariant, concurrency, event, and N+1 defect while keeping standard relational tables (&#96;maint_work_orders&#96;, &#96;maint_task_lines&#96;, &#96;maint_audit_log&#96;, &#96;maint_outbox&#96;, &#96;maint_processed_events&#96;) that a Node.js/TypeScript or Spring Boot student team can operate on a single database without Event Sourcing schema-upcasting overhead.

### Consequences
* Good, because &#96;RepairBudget&#96;, &#96;AssetTag&#96;, and &#96;CalibrationWindow&#96; reject invalid inputs at construction time and eliminate &#96;0.1 + 0.2&#96; currency drift and parameter swaps.
* Good, because concurrent technician task additions cannot exceed &#96;MAX_TASK_LINES = 4&#96; or &#96;budgetCap&#96; — stale writers deterministically fail with &#96;OPTIMISTIC_LOCK_CONFLICT&#96;.
* Good, because &#96;BEFORE_COMMIT&#96; audit/outbox rows roll back atomically on failure, &#96;AFTER_COMMIT&#96; notification failures never roll back committed work orders, and replayed events are ignored via &#96;maint_processed_events&#96;.
* Good, because &#96;WorkOrderBoardReadQuery&#96; reduces dashboard SQL load from &#96;1 + 2N&#96; (&#96;17&#96; queries for &#96;8&#96; orders) down to &#96;1&#96; SQL query with zero open-session-in-view connection holding.
* Bad, because developers must write explicit domain-to-SQL mappers (&#96;reconstitute()&#96;), maintain a separate flat Read Query alongside the Aggregate Repository, and handle &#96;409 Conflict&#96; / &#96;412 Precondition Failed&#96; retries in clients when optimistic locking triggers.

## More Information

### Revisit Trigger
Revisit this architecture if: (1) regulatory accreditation requires full bi-temporal state replay of every calibration draft edit (triggering evaluation of Event Sourcing in Chapter 9), (2) &#96;maint_asset_registry&#96; experiences sustained high-contention concurrent updates causing excessive optimistic-lock retries (triggering Atomic Conditional SQL or &#96;SELECT ... FOR UPDATE&#96;), or (3) &#96;EquipmentMaintenance&#96; outgrows the modular monolith and requires an independent outbox relay / Kafka broker (Chapter 8–9).

### When NOT to use
Do not apply full Tactical DDD (Aggregate Roots, Factories, Domain Services, phase-aware Domain Events, and 2-model ORM mapping) to simple Supporting/Generic CRUD tables without cross-field invariants — such as room lookup tables, static FAQ pages, or admin tag dictionaries — where a thin Transaction Script and direct SQL/Prisma query is faster and easier to maintain.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Applying full Tactical DDD to every single table in your capstone project.</strong> Rich Aggregates, Factories, Domain Services, phased events, and two-model ORM mappers pay off enormously in your <strong>Core Subdomain</strong> where real invariants live, but become pointless ceremony on a 2-column lookup table or FAQ page. Always record <code>When NOT to use</code> in your ADR and keep Supporting/Generic CRUD modules thin.</p></div>

<div class="callout ok">
  <p><strong>🎯 Milestone 7 — Done when &amp; Submission checklist:</strong></p>
  <ul>
    <li>Your capstone repo has a commit or tag named <code>milestone-7</code> containing: (1) &gt;= 3 frozen Value Objects, (2) 1 Rich Aggregate Root + child collection enforcing &gt;= 3 invariants with ID-only external refs, (3) 1 Aggregate-root Repository + stateless Domain Service/Factory + thin Application Service + 1-SQL flat Read Query, (4) past-tense events via <code>pullDomainEvents()</code> with atomic <code>BEFORE_COMMIT</code> + idempotent <code>AFTER_COMMIT</code>, and (5) Tactical DDD ADR (MADR 4.0 + <code>Revisit Trigger</code> &amp; <code>When NOT to use</code>).</li>
    <li>You have run <code>01-audit-tactical-ddd-gate.ts my-fix --fail-on-error</code>, <code>04-run-tactical-ddd-lab7.ts</code>, <code>02-lab7-verify.test.ts</code>, and <code>03-JavaChapter7TacticalDddGate.java</code> with all checks green.</li>
    <li><strong>Submit:</strong> repo URL + tag <code>milestone-7</code> + terminal screenshot showing <code>Summary: 6/6 gates passed | totalViolations=0</code> and <code>pass 7 / fail 0</code>.</li>
  </ul>
</div>

<h3>7. 🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge A — HTTP <code>ETag</code> / <code>If-Match</code> to <code>expectedVersion</code> end-to-end mapping:</strong> Wrap <code>WorkOrderApplicationService.addCalibrationTask()</code> in a thin HTTP handler mapping <code>ETag: "v&lt;version&gt;"</code>, returning <code>412 Precondition Failed</code> when <code>If-Match</code> mismatches and <code>409 Conflict</code> when a race occurs without <code>If-Match</code> (bridging <a href="/courses/api-design/learn?lessonSlug=api-5-4-dong-thoi">API Design 5.4</a> directly into your Aggregate Root).</li>
  <li><strong>Challenge B — Outbox Relay Worker with Crash Recovery:</strong> Add a polling relay that reads unsent rows from <code>maint_outbox</code>, marks <code>published_at</code>, and proves that killing the process right after SQLite <code>COMMIT</code> (before <code>AFTER_COMMIT</code> runs) still delivers <code>CalibrationWorkOrderApproved</code> once the relay restarts (bridging straight into <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3 Transactional Outbox &amp; Inbox</a>).</li>
  <li><strong>Challenge C — AST-Based Fitness Gate:</strong> Replace the regex checks in <code>lib/tactical-ddd-audit-core.ts</code> with an AST check (or ESLint custom rule) so comments containing <code>Object.assign</code> never cause false positives while aliased setters still fail CI (bridging into <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3 Fitness Functions</a>).</li>
</ul>

<h3>8. How teams do this at work &amp; what interviewers ask</h3>

<p><strong>At work (e.g., backend teams at FPT Software or mid-size product companies):</strong> Tactical DDD is applied selectively — never blindly across every CRUD endpoint. On a real sprint, Tech Leads identify the 1–2 Core Aggregates where money, inventory, or safety invariants can break under concurrent clicks (like <code>CalibrationWorkOrder</code> or a payment ledger), ban public setters and child repositories inside that package, turn <code>open-in-view=false</code> in Spring Boot (or ban unbounded <code>include</code> graphs in Prisma), and enforce the boundaries in CI via ArchUnit or a Node fitness test so even an intern's first PR gets exact, automated feedback instead of tribal code-review comments.</p>

<p><strong>Interviewers will ask (3 levels):</strong></p>
<ol>
  <li><strong>Intern / OJT — "Why did you delete <code>MaintenanceTaskLineRepository</code> instead of letting the controller insert child tasks directly?"</strong>
    <br><em>Model answer:</em> Because invariants like <code>MAX_TASK_LINES = 4</code>, <code>MAX_HV_TASKS = 2</code>, and <code>budgetCap</code> span across all child lines of one <code>CalibrationWorkOrder</code>. Inserting a child row directly bypasses the Aggregate Root and skips incrementing the parent's optimistic-lock <code>version</code>, letting concurrent requests corrupt totals silently.
    <br><em>Follow-up "why":</em> "Then how do you display a dashboard listing all work orders and their task counts without loading every full Aggregate?" → Use a dedicated flat Read Query (1 SQL <code>LEFT JOIN + GROUP BY</code> returning read-only DTOs) — Repositories are for transactional writes, not reporting lists.
    <br><em>Common mistake:</em> Saying "DDD forbids SQL JOINs completely" — JOINs are fine on the read side inside the same Bounded Context; what you avoid is mutating child tables around the Aggregate Root.</li>
  <li><strong>Fresher / 1–2 years — "We added <code>@Version</code> to our parent <code>WorkOrder</code> table, yet two concurrent users still added 5 tasks when the max is 4. Why did that happen and how do you fix it?"</strong>
    <br><em>Model answer:</em> With a bidirectional <code>@OneToMany(mappedBy = ...)</code> collection (where the child owns the foreign key), or when a child row is inserted directly into <code>maint_task_lines</code> via a child repository or raw SQL, no column on the parent row changes, so the parent's <code>version</code> stays unchanged and neither transaction detects the conflict (Hibernate only bumps the parent version automatically when the parent owns the collection, such as a unidirectional <code>@OneToMany</code> or a join table). Fix it by explicitly executing <code>UPDATE maint_work_orders SET ..., version = version + 1 WHERE id = ? AND version = ?</code> on every Aggregate save and passing the client's <code>expectedVersion</code> rather than reloading blindly; in JPA, <code>LockModeType.OPTIMISTIC_FORCE_INCREMENT</code> guarantees the parent version bump regardless of how the relationship is mapped.
    <br><em>Follow-up "why":</em> "What if one table like a hot inventory counter has hundreds of concurrent hits per second and optimistic locking causes too many retries?" → Switch that specific hot-spot to Atomic Conditional SQL (<code>UPDATE ... WHERE available &gt;= ?</code> checking affected rows) or pessimistic row locking (<code>SELECT ... FOR UPDATE</code>), trading extra lock wait for zero wasted retries.
    <br><em>Common mistake:</em> Reloading the latest entity inside the service and copying its fresh <code>version</code> before saving — that silently overwrites the first technician's work (lost update).</li>
  <li><strong>Mid / Senior 3+ years — "Your Aggregate emits <code>CalibrationWorkOrderApproved</code>. Why not dispatch it immediately inside <code>approve()</code>, and what happens if the server crashes right after SQLite/PostgreSQL commits?"</strong>
    <br><em>Model answer:</em> Eager emission inside the Aggregate couples <code>domain/</code> to infrastructure, fires phantom alerts when the DB transaction rolls back, and lets SMTP timeouts roll back valid business state. Instead, collect events in memory and dispatch after <code>save()</code>: atomic local records (audit + <code>maint_outbox</code>) run in <code>BEFORE_COMMIT</code> inside the same DB transaction, while external side effects run in <code>AFTER_COMMIT</code> with idempotent consumers (<code>maint_processed_events</code>). If the server crashes right after <code>COMMIT</code> before <code>AFTER_COMMIT</code> finishes, the persisted <code>maint_outbox</code> row guarantees a relay worker will redeliver it reliably (Transactional Outbox, Chapter 9).
    <br><em>Follow-up "why":</em> "In Spring Boot 3.2+, why does putting <code>@Transactional</code> on an <code>@TransactionalEventListener(AFTER_COMMIT)</code> fail at startup?" → Because the main transaction has already committed; Spring Framework 6.1+ rejects <code>REQUIRED</code> propagation there so writes are not silently dropped — you must open a fresh transaction with <code>Propagation.REQUIRES_NEW</code> (or use Spring Modulith's <code>@ApplicationModuleListener</code>).
    <br><em>Common mistake:</em> Assuming in-process <code>AFTER_COMMIT</code> alone is crash-proof without a persistent outbox table.</li>
</ol>

<h3>✅ Reference solution (read only after finishing)</h3>

<p>Compare your <code>my-fix/</code> against two core excerpts from <code>solution/</code> — the Aggregate Root <code>CalibrationWorkOrder.addTask()</code> and the child-forced optimistic lock inside <code>SqliteCalibrationWorkOrderRepository.save()</code>:</p>

<pre><code class="language-typescript">// solution/src/domain/calibration-work-order.ts (excerpt — invariants + Collect-then-Dispatch)
addTask(taskId: string, title: string, quote: CalibrationCostQuote, requiresHighVoltageBench: boolean): void {
  if (this.status !== 'DRAFT') {
    throw new DomainRuleError('WORK_ORDER_LOCKED', &#96;Cannot add tasks when work order &#36;{this.id.value} is &#36;{this.status}.&#96;);
  }
  if (this.tasks.length &gt;= CalibrationWorkOrder.MAX_TASK_LINES) {
    throw new DomainRuleError('MAX_TASK_LINES_EXCEEDED', &#96;Work order &#36;{this.id.value} already has &#36;{CalibrationWorkOrder.MAX_TASK_LINES} tasks.&#96;);
  }
  if (requiresHighVoltageBench &amp;&amp; this.getHighVoltageTaskCount() &gt;= CalibrationWorkOrder.MAX_HV_TASKS) {
    throw new DomainRuleError('MAX_HV_TASKS_EXCEEDED', &#96;Work order &#36;{this.id.value} already reached MAX_HV_TASKS=&#36;{CalibrationWorkOrder.MAX_HV_TASKS}.&#96;);
  }
  const nextTotal = this.getTotalQuotedCost().add(quote.finalQuotedCost);
  if (nextTotal.exceeds(this.budgetCap)) {
    throw new DomainRuleError('BUDGET_CAP_EXCEEDED', &#96;Adding task pushes total &#36;{nextTotal.toString()} over cap &#36;{this.budgetCap.toString()}.&#96;);
  }
  this.tasks.push(new MaintenanceTaskLine(taskId, title, quote.finalQuotedCost, requiresHighVoltageBench, false));
}</code></pre>

<pre><code class="language-typescript">// solution/src/infrastructure/sqlite-work-order-persistence.ts (excerpt — child-forced optimistic lock)
const updateResult = this.db
  .prepare(
    &#96;UPDATE maint_work_orders
     SET status = ?, version = version + 1
     WHERE id = ? AND version = ?&#96;,
  )
  .run(order.getStatus(), order.id.value, expectedVersion);

if (updateResult.changes === 0) {
  const actualRow = this.db
    .prepare('SELECT version FROM maint_work_orders WHERE id = ?')
    .get(order.id.value) as { version: number } | undefined;
  throw new OptimisticLockConflictError(order.id.value, expectedVersion, actualRow?.version ?? null);
}
this.replaceChildLines(order);</code></pre>

<p>Run all three Node.js verification commands on <code>solution/</code> (real output measured on authoring machine macOS arm64, Node v26.8.1 — timings on your machine will vary):</p>

<pre><code class="language-bash">node chay/swarch-7-6-lab/01-audit-tactical-ddd-gate.ts solution</code></pre>

<div class="out">=== Chapter 7 Tactical DDD Gate Audit [solution] ===
[PASS] G1 — Entity &amp; Value Object Integrity (7.1) (violations=0)
[PASS] G2 — Aggregate Boundary &amp; Vernon's Rules (7.2) (violations=0)
[PASS] G3 — Repository, Domain Service, Factory &amp; Thin App Service (7.3) (violations=0)
[PASS] G4 — Phase-Aware Domain Events &amp; Idempotency (7.4) (violations=0)
[PASS] G5 — Rich Model, Child Optimistic Lock &amp; 1-SQL Read Query (7.5) (violations=0)
[PASS] G6 — Living ADR-0047 &amp; Executable Module Readiness (violations=0)
Summary: 6/6 gates passed | totalViolations=0</div>

<pre><code class="language-bash">node chay/swarch-7-6-lab/04-run-tactical-ddd-lab7.ts</code></pre>

<div class="out">=== Lab 7 Live Runtime Proof: Starter Vulnerabilities vs. Solution Tactical DDD ===
[STARTER-G1/G5] Float drift 0.1+0.2=0.30000000000000004 | MassAssignment status=APPROVED | tasks=0 | budgetCap=-999
[STARTER-G2/G3/G5] Child backdoor snuck tasks=5 (MAX=4) | totalCost=2250000 &gt; cap=1500000 | parentVersionStill=1
[STARTER-G4] Rollback error=DB_COMMIT_CRASH_AFTER_EAGER_EMIT | dbStatus=DRAFT | phantomEmailsSent=1 (LIVE_EMAIL:WO-20261207-0001:OSC-TEK-014)
[STARTER-G5-N+1] Loaded 8 orders -&gt; sqlExecuted=17 (1 + 2N) | connectionHeldDuringRender=true
[SOLUTION-G1] allocate(1000000,3)=[333334,333333,333333] | swapTechAsAsset=INVALID_ASSET_TAG | new600m=CALIBRATION_WINDOW_POLICY_VIOLATION | reconstitute600m=600min
[SOLUTION-G2/G3] Factory created v=1 tasks=2 total=1425000 VND | BOLA=FORBIDDEN_ACTOR | HVcap=MAX_HV_TASKS_EXCEEDED | budgetCap=BUDGET_CAP_EXCEEDED | freezeGuard=TypeError
[SOLUTION-G5-LOCK] TechA child add committed newVersion=2 tasks=3 total=1685000 | TechB stale v=1 blocked=OPTIMISTIC_LOCK_CONFLICT
[SOLUTION-G4-ROLLBACK] BEFORE_COMMIT error=AUDIT_DISK_FULL | status=DRAFT v=2 | rollbackTraced=1 | alertsSent=0
[SOLUTION-G4-COMMIT] Approved v=3 | assetStatus=IN_CALIBRATION | isolatedSmtpFailures=1 | replayResult=DUPLICATE_EVENT_IGNORED (syncCount=1)
[SOLUTION-LIFECYCLE] EarlyComplete=INCOMPLETE_TASKS | CertifiedComplete status=COMPLETED v=4 | assetStatus=READY_FOR_LAB | sandboxAlerts=1
[SOLUTION-G4-DEPTH] Infinite loop stopped by MAX_DISPATCH_DEPTH=5 -&gt; EVENT_DISPATCH_DEPTH_EXCEEDED
[SOLUTION-G5-READ] Loaded 8 orders -&gt; sqlExecuted=1 (vs 17 lazy) | connectionHeldDuringRender=false</div>

<pre><code class="language-bash">node --test chay/swarch-7-6-lab/02-lab7-verify.test.ts</code></pre>

<div class="out">✔ 1. Starter workspace fails all 6 Chapter 7 Tactical DDD gates (0/6) (3.400042ms)
✔ 2. Solution workspace passes all 6 Chapter 7 Tactical DDD gates (6/6, 0 violations) (2.737375ms)
✔ 3. Value Objects enforce immutability, exact VND allocation, and reconstitute() policy split (0.811333ms)
✔ 4. Child-line insertion forces parent version bump and blocks concurrent technician race (1.442458ms)
✔ 5. Transactional Event Bus ensures BEFORE_COMMIT atomicity, AFTER_COMMIT idempotency &amp; error isolation (1.032042ms)
✔ 6. Flat Read Query eliminates 1 + 2N lazy query storm (1 SQL vs 17 SQL for 8 orders) (1.079458ms)
✔ 7. CLI gate --fail-on-error exits 1 on starter and 0 on solution (real CI proof) (162.554208ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 273.765583</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/swarch-7-6-lab/01-audit-tactical-ddd-gate.ts starter</code> and record at least one failure from each gate G1 through G6.</li>
    <li>Copy <code>chay/swarch-7-6-lab/starter/</code> to <code>chay/swarch-7-6-lab/my-fix/</code> and implement G1–G3 first (frozen VOs, Rich <code>CalibrationWorkOrder</code>, <code>CalibrationQuoteService</code>, <code>WorkOrderFactory</code>, deleting <code>task-line-repository.ts</code>). Re-run the auditor on <code>my-fix</code> to watch G1–G3 flip GREEN while G4–G6 stay RED.</li>
    <li>Add <code>domain-events.ts</code>, <code>transactional-event-bus.ts</code>, child-forced optimistic locking + 1-SQL <code>SqliteWorkOrderBoardReadQuery</code> in <code>sqlite-work-order-persistence.ts</code>, and <code>ADR-0047</code>.</li>
    <li>Intentionally break one rule (for example, re-add <code>public setStatus()</code> in <code>my-fix/src/domain/calibration-work-order.ts</code> or drop <code>AND version = ?</code>), run <code>node chay/swarch-7-6-lab/01-audit-tactical-ddd-gate.ts my-fix --fail-on-error</code> to verify exit code <code>1</code>, then revert your sabotage.</li>
    <li>Run <code>node --test chay/swarch-7-6-lab/02-lab7-verify.test.ts</code> and begin building your <code>milestone-7</code> deliverables in your capstone repo.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-audit-tactical-ddd-gate.ts my-fix --fail-on-error</code> prints <code>Summary: 6/6 gates passed | totalViolations=0</code> with exit code <code>0</code>, the sabotage run exits <code>1</code>, and <code>02-lab7-verify.test.ts</code> reports <code>pass 7 / fail 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Value Object</span><span class="v">An immutable, self-validating domain concept defined solely by its attributes (<code>AssetTag</code>, <code>RepairBudget</code>, <code>CalibrationWindow</code>) with structural equality.</span></div>
  <div class="kv"><span class="k">Aggregate Root</span><span class="v">The single entry gate (<code>CalibrationWorkOrder</code>) protecting all true cross-field and child-entity invariants inside one transactional consistency boundary.</span></div>
  <div class="kv"><span class="k">Reconstitution (<code>reconstitute()</code>)</span><span class="v">Hydrating a persisted Aggregate or Value Object from the database using structural invariants only, without re-running creation policies or re-emitting historical events.</span></div>
  <div class="kv"><span class="k">Domain Service</span><span class="v">A pure, stateless domain operation (<code>CalibrationQuoteService</code>) whose logic spans multiple policy inputs and does not naturally belong to a single Entity.</span></div>
  <div class="kv"><span class="k">Collect-then-Dispatch (<code>pullDomainEvents()</code>)</span><span class="v">Recording past-tense Domain Events privately inside the Aggregate and dispatching them only after persistence succeeds.</span></div>
  <div class="kv"><span class="k">Child-Forced Optimistic Lock</span><span class="v">Incrementing the parent Aggregate Root's <code>version</code> (<code>WHERE id = ? AND version = ?</code> / JPA <code>OPTIMISTIC_FORCE_INCREMENT</code>) whenever child rows change, closing concurrent races.</span></div>
  <div class="kv"><span class="k">Flat Read Query</span><span class="v">A dedicated single-SQL query returning read-only DTOs for dashboards/lists, eliminating ORM <code>1 + 2N</code> lazy-loading query storms without polluting Aggregate Repositories.</span></div>
  <div class="kv"><span class="k">Idempotent Inbox (<code>maint_processed_events</code>)</span><span class="v">A deduplication table keyed by <code>(event_id, consumer_name)</code> so replayed <code>AFTER_COMMIT</code> events never mutate downstream state twice.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Tactical DDD unites five disciplines inside a Core Bounded Context — frozen Value Objects (7.1), small Rich Aggregates obeying Vernon's 4 rules (7.2), Aggregate-root Repositories + stateless Domain Services + Factories + thin Application Services (7.3), phase-aware past-tense Domain Events (7.4), and child-safe optimistic locking + 1-SQL flat Read Queries (7.5).</li>
  <li>Separating creation policies (<code>CalibrationWindow.of()</code>) from structural persistence hydration (<code>reconstitute()</code>) keeps historical records readable even when business rules tighten over time.</li>
  <li>Forcing parent <code>version = version + 1 WHERE id = ? AND version = ?</code> on every child-line write (equivalent to JPA <code>LockModeType.OPTIMISTIC_FORCE_INCREMENT</code>) stops concurrent technicians from sneaking past <code>MAX_TASK_LINES = 4</code> or <code>budgetCap</code>.</li>
  <li>Collecting events via <code>pullDomainEvents()</code> keeps <code>domain/</code> 100% persistence- and bus-free, guarantees atomic <code>BEFORE_COMMIT</code> audit/outbox rollback, isolates <code>AFTER_COMMIT</code> failures, and deduplicates replays via <code>maint_processed_events</code>.</li>
  <li>Next steps: test yourself in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-7-quiz">Chapter 7 Quiz (7.7)</a>, then cross Bounded Context boundaries in <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Lesson 8.1 — Four Meanings of Event-Driven</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3 — Transactional Outbox &amp; Inbox</a> (track progress on <a href="/roadmap/software-architect">Software Architect</a> and <a href="/roadmap/backend">Backend</a>).</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (ADR Hub &amp; MADR)</span><span class="lc-sub">Official MADR template and governance conventions used for ADR-0047 and your Milestone 7 ADR.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:sqlite &amp; node:test)</span><span class="lc-sub">Reference for built-in DatabaseSync transactions and node:test used across all Lab 7 proofs with zero external packages.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation (Concurrency Control)</span><span class="lc-sub">MVCC, row-level locking, and transaction isolation semantics underpinning optimistic and pessimistic Aggregate locks in production.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit Official Documentation</span><span class="lc-sub">Enforce persistence-ignorant domain packages and forbid child repositories or JPA leaks automatically in Java CI.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith Official Project Page</span><span class="lc-sub">Reliable @ApplicationModuleListener (AFTER_COMMIT + REQUIRES_NEW + Event Publication Registry) for Spring Boot 3.x.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">How the BEFORE_COMMIT maint_outbox table in Lab 7 scales to crash-proof cross-service delivery in Chapter 9.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/201701-event-driven.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler — What do you mean by "Event-Driven"? (2017)</span><span class="lc-sub">Bridge from in-context Domain Events in Chapter 7 to the four event-driven styles explored in Chapter 8.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.6 · 🧪 Lab chương 7 + 🛠 Mốc dự án 7</span>
<h2>Tổng hợp DDD chiến thuật: dựng Aggregate giàu hành vi luôn hợp lệ, khoá lạc quan bảo vệ bảng con và Domain Event theo pha giao dịch trong CI</h2>
<p class="lead">Qua năm bài 7.1–7.5, bạn đã luyện riêng từng mảnh ghép của <strong>Domain-Driven Design chiến thuật (Tactical DDD — thiết kế hướng miền ở tầm mã nguồn bên trong một Bounded Context)</strong>. Ở bài lab tổng hợp này, bạn khâu cả năm mảnh vào một Bounded Context hoàn toàn mới của LabFlow AI — <strong>EquipmentMaintenance (Phiếu Hiệu chuẩn &amp; Bảo trì Thiết bị Lab)</strong> — kéo sáu cổng kiểm toán CI từ <code>0/6 ĐỎ</code> lên <code>6/6 XANH</code> chạy thật trên Node.js (<code>node:sqlite</code>) và OpenJDK 21, rồi bàn giao <strong>Mốc dự án 7</strong> cho chính đề tài cuối khoá của bạn.</p>

<div class="callout ok"><p>↪ Đã học trên nền tảng ở các bài trước (không giảng lại từ đầu ở đây): <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2</a> giới thiệu nhập môn DDD; <a href="/courses/api-design/learn?lessonSlug=api-5-4-dong-thoi">API Design 5.4</a> dạy HTTP <code>ETag</code>/<code>If-Match</code>/<code>412</code>; <a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot 1.1</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-6-1-entity-repository">6.1</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-2-lazy-eager">7.2</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-7-5-khoa-lac-quan">7.5</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-14-3-application-event">14.3</a> dạy cú pháp Java <code>record</code>, JPA repository, lazy loading, <code>@Version</code> và <code>@TransactionalEventListener</code>; <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-3-khoa">Prisma ORM 7.3</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-2-n-cong-1">9.2</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-4-eventemitter">Node.js 3.4</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">Java Core 2.3</a> dạy khoá, N+1, <code>EventEmitter</code> và hợp đồng đối tượng. Bài lab này đi sâu hơn hẳn bằng cách ghép trọn 5 kỷ luật DDD chiến thuật thành một lát cắt chạy thật và bị khoá cứng bởi bộ kiểm CI tự động.</p></div>

<h3>1. Bối cảnh công việc &amp; Đề bài (6 cổng Chương 7 cần vượt)</h3>

<p><strong>Đề bài như việc thật:</strong> LabFlow AI mở thêm Bounded Context <strong>EquipmentMaintenance (Bảo trì &amp; Hiệu chuẩn Thiết bị)</strong> để kỹ thuật viên phòng lab Điện tử quản lý <strong>Phiếu Hiệu chuẩn &amp; Sửa chữa (<code>CalibrationWorkOrder</code>)</strong> cho máy hiện sóng (oscilloscope), nguồn cao áp và đồng hồ vạn năng chính xác. Liên tưởng đời thường: vận hành phiếu bảo trì này giống hệt <strong>xưởng kiểm định thiết bị y tế hoặc trung tâm bảo dưỡng xe máy chính hãng có hồ sơ niêm phong đóng dấu</strong> — mỗi phiếu có mã định danh duy nhất không đổi suốt vòng đời (Entity), từng linh kiện niêm phong và phiếu tiền chẵn xuất xưởng không thể bẻ sửa giữa đường (Value Object bất biến), bảng danh sách hạng mục bên trong hồ sơ chỉ kỹ thuật trưởng mới được đóng dấu thêm/chốt (Aggregate Root + thực thể con), bảng tính đơn giá công + phụ thu bàn cao áp tách riêng độc lập (Domain Service không giữ trạng thái), bộ khuôn tiếp nhận theo mẫu thiết bị có sẵn (Factory), giấy chứng nhận hoàn thành chỉ phát <em>sau khi</em> sổ cái đã đóng dấu xong (Domain Event thì quá khứ), và số phiên bản niêm phong trên bìa hồ sơ để hai kỹ thuật viên cùng mở phiếu không bao giờ âm thầm ghi đè vượt trần ngân sách hay giới hạn an toàn (Optimistic Locking — Khoá lạc quan).</p>

<p>Bốn <strong>bất biến nghiệp vụ thật (True Business Invariants)</strong> phải luôn được bảo vệ bên trong <code>CalibrationWorkOrder</code>:</p>
<ol>
  <li><strong>Trần số hạng mục (<code>MAX_TASK_LINES = 4</code>):</strong> Mỗi phiếu hiệu chuẩn chỉ chứa tối đa 4 dòng con <code>MaintenanceTaskLine</code> để phiếu luôn gọn và dễ kiểm định.</li>
  <li><strong>Trần an toàn bàn cao áp (<code>MAX_HV_TASKS = 2</code>):</strong> Tối đa 2 hạng mục gắn cờ <code>requiresHighVoltageBench = true</code> trên mỗi phiếu để tuân thủ giới hạn ca thử cao áp.</li>
  <li><strong>Trần ngân sách theo số nguyên VND (<code>BUDGET_CAP_EXCEEDED</code>):</strong> Tổng chi phí báo giá của mọi hạng mục tuyệt đối không được vượt quá <code>budgetCap</code> đã duyệt, tính bằng số nguyên VND (không bao giờ dùng số thực dấu phẩy động JavaScript).</li>
  <li><strong>Khung vòng đời &amp; kiểm định chặt chẽ (<code>DRAFT -&gt; APPROVED -&gt; COMPLETED</code>):</strong> Chỉ thêm hạng mục khi ở trạng thái <code>DRAFT</code>; cấm duyệt phiếu có 0 hạng mục (<code>EMPTY_WORK_ORDER</code>); chỉ được hoàn thành khi toàn bộ hạng mục đã được chứng nhận kiểm định (<code>INCOMPLETE_TASKS</code>).</li>
</ol>

<p><strong>Toàn cảnh 6 cổng Chương 7 trong một bảng — bài gốc, luật bắt buộc và dấu hiệu đỏ đang cài sẵn trong <code>starter/</code>:</strong></p>
<table>
  <thead>
    <tr><th>Cổng</th><th>Bài gốc</th><th>Luật bắt buộc trong Lab 7</th><th>Dấu hiệu đỏ trong <code>starter/</code> (nếu bỏ qua)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>G1 — Value Object</strong></td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Bài 7.1</a> (<code>ADR-0042</code>)</td><td>Thay kiểu nguyên thuỷ bằng VO tự kiểm tra, đóng băng (<code>WorkOrderId</code>, <code>AssetTag</code>, <code>TechnicianId</code>, <code>RepairBudget</code> số nguyên VND + <code>allocate()</code>, <code>CalibrationWindow</code> có <code>of()</code> + <code>reconstitute()</code>).</td><td>Phép tính tiền số thực bị lệch (<code>0.1 + 0.2 = 0.30000000000000004</code>) và chuỗi trần cho lọt cả <code>TECH-1001</code> vào <code>assetTag</code>.</td></tr>
    <tr><td><strong>G2 — Ranh giới Aggregate</strong></td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2</a> (<code>ADR-0043</code>)</td><td>Bảo vệ đủ 4 bất biến trong <code>CalibrationWorkOrder</code>, trả bản chụp đóng băng cho dòng con, chỉ tham chiếu Aggregate ngoài bằng ID, đóng gói <code>version</code> và chỉ sửa 1 Aggregate/TX.</td><td>Lộ mảng con <code>tasks[]</code> sửa thẳng được, giữ tham chiếu sống <code>AssetProfileEntity</code>/<code>TechnicianEntity</code> và sửa 2 bảng Aggregate trong 1 giao dịch.</td></tr>
    <tr><td><strong>G3 — Các vai chiến thuật</strong></td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">Bài 7.3</a> (<code>ADR-0044</code>)</td><td>1 Repository cho mỗi Aggregate Root (xoá repo bảng con &amp; <code>Partial&lt;Row&gt;</code> CRUD); tách <code>CalibrationQuoteService</code> thuần &amp; <code>WorkOrderFactory</code>; giữ App Service mỏng + thêm <code>WorkOrderBoardReadQuery</code> phẳng.</td><td>Cửa hậu <code>MaintenanceTaskLineRepository.insertChildLine()</code> tuồn 5 hạng mục tốn <code>2.250.000 VND</code> vượt trần <code>1.500.000 VND</code> mà không đi qua Root.</td></tr>
    <tr><td><strong>G4 — Domain Event theo pha</strong></td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Bài 7.4</a> (<code>ADR-0045</code>)</td><td>Cấm <code>node:events</code> trong <code>domain/</code>; thu sự kiện quá khứ đóng băng qua <code>pullDomainEvents()</code>; tách <code>BEFORE_COMMIT</code> nguyên tử cho audit/outbox, <code>AFTER_COMMIT</code> idempotent/cô lập lỗi (<code>maint_processed_events</code>) và <code>MAX_DISPATCH_DEPTH = 5</code>.</td><td><code>EventEmitter.emit('ApproveWorkOrder')</code> bắn email ma ngay cả khi SQLite đã rollback phiếu về <code>DRAFT</code>.</td></tr>
    <tr><td><strong>G5 — Rich Model &amp; Khoá bảng con</strong></td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Bài 7.5</a> (<code>ADR-0046</code>)</td><td>Cấm setter công khai, <code>Object.assign</code> và import DB trong <code>domain/</code>; ép tăng <code>version = version + 1 WHERE id = ? AND version = ?</code> trên mọi lần ghi dòng con; thay bộ nạp lazy bằng Read Query 1 SQL.</td><td><code>applyPatch({ status: 'APPROVED', budgetCap: -999 })</code> duyệt phiếu rỗng; chèn dòng con để <code>version</code> cha đứng yên ở <code>1</code>; dashboard bắn <code>17 SQL (1 + 2N)</code> cho 8 phiếu.</td></tr>
    <tr><td><strong>G6 — ADR-0047 &amp; Bằng chứng thật</strong></td><td>Tổng hợp Lab 7 (<code>ADR-0047</code>)</td><td>Commit đủ <code>ADR-0047</code> (MADR 4.0 + 2 mục mở rộng của khoá), đạt 6/6 cổng CI, chạy bằng chứng SQLite, 7 ca <code>node:test</code> và bản OpenJDK 21.</td><td>Thiếu <code>ADR-0047</code>, thiếu module chạy thật hoặc chỉ lách qua kiểm tra tĩnh mà chưa chứng minh hành vi.</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · G1</span><span class="lz-t">Đóng băng Value Object</span><span class="lz-d">Dựng mã định danh, tiền nguyên VND <code>RepairBudget</code> và <code>CalibrationWindow</code> trong <code>domain/</code> thuần.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · G2</span><span class="lz-t">Khoá ranh giới Aggregate</span><span class="lz-d">Giữ đủ 4 bất biến trong <code>CalibrationWorkOrder</code> với bản chụp con đóng băng và chỉ giữ ID ngoài.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · G3</span><span class="lz-t">Tách các vai chiến thuật</span><span class="lz-d">Xoá repo bảng con; tách Quote Service, Factory, App Service mỏng và Read Query phẳng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · G4</span><span class="lz-t">Đấu nối Event theo pha</span><span class="lz-d">Thu sự kiện quá khứ qua <code>pullDomainEvents()</code>; tách <code>BEFORE_COMMIT</code> với <code>AFTER_COMMIT</code> idempotent.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · G5</span><span class="lz-t">Ép khoá &amp; Đọc 1 SQL</span><span class="lz-d">Ép tăng <code>version</code> cha khi ghi dòng con và gom <code>1 + 2N</code> câu SQL dashboard về đúng <code>1 SQL</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6 · G6</span><span class="lz-t">Chốt ADR &amp; Kiểm chứng</span><span class="lz-d">Viết <code>ADR-0047</code> rồi chứng minh hành vi bằng CLI kiểm toán, bản chạy SQLite, 7 test và OpenJDK 21.</span></div>
</div>
<p><em>Mẹo thứ tự làm bài:</em> Đi từ trái sang phải, từ lõi <code>domain/</code> thuần (G1–G2) mở dần ra tầng dịch vụ, sự kiện, SQLite và ADR/CI (G3–G6) — khi lõi bên trong đã kín thì các tầng ngoài tự động gọn hẳn.</p>

<div class="note-ct">
  <p><strong>Sự cố thật của <code>cuongthai.com</code> giải thích vì sao sáu cổng này sống còn (trích đúng nhật ký vận hành):</strong></p>
  <ul>
    <li><strong>Vì sao Cổng G2 &amp; G5 ép kiểm phiên bản nguyên tử qua một cửa duy nhất:</strong> Ngày <strong>19–20/08/2026</strong>, nhiều phiên làm việc cùng bấm phát hành app desktop — gây 11 lần tăng số phiên bản trong 4,5 giờ, nhiều bản tăng xong không bao giờ được phát hành, và hai lượt dựng chạy đè lên cùng một bản phát hành vì <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn trùng</em>. Cách sửa là một script phát hành duy nhất kiểm điều kiện trước cộng thêm chốt thứ hai chặn dựng đè trong workflow — đúng tinh thần của <code>WHERE id = ? AND version = ?</code> ở ranh giới Aggregate Root.</li>
    <li><strong>Vì sao Cổng G4 tách riêng hộp cát ngoài production và pha <code>AFTER_COMMIT</code>:</strong> Ngày <strong>10/10/2026</strong>, máy cá nhân chạy test/dev của <code>cuongthai.com</code> nối nhầm khoá R2 thật và SMTP thật — để lại 98 tệp rác trên bucket production và bắn hàng chục email báo cáo thật bị trả về tới địa chỉ giả. Hai lớp chắn này giải quyết hai rủi ro khác nhau: hộp cát tự bật ngoài production (<code>SandboxNotificationAdapter</code>) chặn các lượt chạy test/dev (vốn vẫn commit bình thường) làm rò tệp và email ra hệ thật, còn quy tắc phát ở pha <code>AFTER_COMMIT</code> chỉ chặn email ma khi giao dịch CSDL bị rollback.</li>
    <li><strong>Vì sao Cổng G5 dẹp cơn bão <code>1 + 2N</code> lazy loading &amp; giữ kết nối mở:</strong> <code>cuongthai.com</code> chạy trên một VPS 6 GB RAM sau Cloudflare (cắt request quá ~100–125 giây với lỗi 524). Giữ mở kết nối CSDL trong lúc dựng JSON hoặc bắn dây chuyền câu SQL N+1 sẽ nhanh chóng làm cạn pool kết nối dưới tải thật.</li>
  </ul>
</div>

<p><strong>Sáu yêu cầu đánh số bạn cần hoàn thành:</strong></p>
<ol>
  <li>Sao chép <code>chay/swarch-7-6-lab/starter/</code> sang thư mục làm việc riêng <code>chay/swarch-7-6-lab/my-fix/</code> (không sửa <code>solution/</code> và không nới lỏng <code>lib/tactical-ddd-audit-core.ts</code>).</li>
  <li>Vượt <strong>Cổng G1</strong>: viết bộ Value Object đóng băng bất biến (<code>WorkOrderId</code>, <code>AssetTag</code>, <code>TechnicianId</code>, <code>RepairBudget</code> có <code>allocate()</code>, <code>CalibrationWindow</code> có <code>of()</code> + <code>reconstitute()</code>) trong <code>src/domain/value-objects.ts</code> và loại bỏ phép tính tiền số thực.</li>
  <li>Vượt <strong>Cổng G2</strong>: dựng Aggregate Root giàu hành vi <code>CalibrationWorkOrder</code> trong <code>src/domain/calibration-work-order.ts</code> bảo vệ đủ 4 bất biến, trả bản chụp đóng băng cho dòng con, chỉ giữ Value Object ID cho đối tượng ngoài, đóng gói <code>version</code> và chỉ sửa 1 Aggregate trên 1 giao dịch SQLite.</li>
  <li>Vượt <strong>Cổng G3</strong>: xoá <code>MaintenanceTaskLineRepository</code> và <code>updatePartial()</code> chung chung; dựng <code>CalibrationQuoteService</code> không trạng thái, <code>WorkOrderFactory</code>, <code>WorkOrderApplicationService</code> mỏng (có kiểm quyền tác nhân chống BOLA) và hợp đồng đọc phẳng <code>WorkOrderBoardReadQuery</code>.</li>
  <li>Vượt <strong>Cổng G4 &amp; G5</strong>: gỡ <code>node:events</code>, setter và <code>Object.assign</code> khỏi <code>domain/</code>; viết Domain Event thì quá khứ đóng băng + <code>pullDomainEvents()</code> + <code>TransactionalEventBus</code> (<code>BEFORE_COMMIT</code>, <code>AFTER_COMMIT</code>, <code>AFTER_ROLLBACK</code>, <code>MAX_DISPATCH_DEPTH = 5</code>) + bảng chống trùng <code>maint_processed_events</code>; ép <code>UPDATE maint_work_orders SET status = ?, version = version + 1 WHERE id = ? AND version = ?</code> trên mọi lượt lưu (kể cả khi thêm dòng con); thay <code>NaiveLazyBoardLoader</code> bằng <code>SqliteWorkOrderBoardReadQuery</code> đúng 1 SQL.</li>
  <li>Vượt <strong>Cổng G6</strong>: viết <code>docs/adr/20261207-labflow-tactical-ddd-equipment-maintenance.md</code> (<code>ADR-0047</code>), kiểm chứng <code>01-audit-tactical-ddd-gate.ts my-fix --fail-on-error</code> thoát mã <code>0</code> với <code>6/6 gates passed</code>, chạy <code>04-run-tactical-ddd-lab7.ts</code>, <code>02-lab7-verify.test.ts</code> và <code>03-JavaChapter7TacticalDddGate.java</code>.</li>
</ol>

<h3>2. Mã khởi đầu lỗi — chạy kiểm toán để thấy cả sáu cổng Chương 7 báo ĐỎ</h3>

<p>Bản đồ 5 cụm tệp trong <code>chay/swarch-7-6-lab/</code>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>lib/tactical-ddd-audit-core.ts</code> &amp; <code>01-audit-tactical-ddd-gate.ts</code></div><div class="lz-nsub">Bộ kiểm toán CI tự động 6 cổng DDD chiến thuật: kiểm Value Object, ranh giới Aggregate, vai trò Repository/Service/Factory, Domain Event theo pha, khoá lạc quan bảng con + truy vấn đọc phẳng 1 SQL và ADR-0047.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>starter/</code> (mã khởi đầu lỗi — 34 vi phạm phủ cả 6/6 cổng)</div><div class="lz-nsub">Chứa đủ mọi bệnh kinh điển của DDD chiến thuật: tiền số thực, <code>setStatus</code>/<code>Object.assign</code> gán hàng loạt, tham chiếu đối tượng sống xuyên Aggregate, cửa hậu repo bảng con, sửa 2 Aggregate trong 1 TX, phát sớm <code>ApproveWorkOrder</code> và bộ nạp lazy <code>1 + 2N</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>solution/</code> (đích tham khảo — 0 vi phạm, 6/6 cổng xanh)</div><div class="lz-nsub">Bản cài đặt Hexagonal + DDD chiến thuật sạch cho <code>EquipmentMaintenance</code> gồm Value Object đóng băng, <code>CalibrationWorkOrder</code> giàu hành vi, <code>CalibrationQuoteService</code> thuần, <code>WorkOrderFactory</code>, event bus theo pha, khoá lạc quan bảng con trên SQLite, truy vấn phẳng 1 SQL và <code>ADR-0047</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>04-run-tactical-ddd-lab7.ts</code> &amp; <code>02-lab7-verify.test.ts</code></div><div class="lz-nsub">Bằng chứng chạy thật đối chiếu <code>starter</code> và <code>solution</code> trên <code>node:sqlite</code> cùng 7 ca test <code>node:test</code> xác minh mã thoát CI <code>1</code> trên <code>starter</code> và <code>0</code> trên <code>solution</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>03-JavaChapter7TacticalDddGate.java</code></div><div class="lz-nsub">Chương trình OpenJDK 21 tệp đơn chạy thật kiểm tĩnh <code>starter</code> vs. <code>solution</code> và thực thi Java 21 <code>record</code> VO, <code>sealed interface</code> sự kiện quá khứ, Aggregate Root dùng <code>List.copyOf()</code> + khoá lạc quan bảng con, và <code>MiniTxDispatcher</code>.</div></div></div>
</div>

<p>Chạy bộ kiểm toán Chương 7 lên <code>starter</code> trước (đo trên máy soạn macOS arm64, Node v26.8.1; nếu dùng Node 22 cũ hơn 22.18 hãy thêm cờ <code>--experimental-strip-types</code>):</p>

<pre><code class="language-bash">node chay/swarch-7-6-lab/01-audit-tactical-ddd-gate.ts starter</code></pre>

<div class="out">=== Chapter 7 Tactical DDD Gate Audit [starter] ===
[FAIL] G1 — Entity &amp; Value Object Integrity (7.1) (violations=7)
  - [G1-VO] MISSING_VALUE_OBJECT @ src/domain/: Required immutable Value Object "class AssetTag" missing in domain/
  - [G1-VO] VO_MISSING_FREEZE @ src/domain/value-objects.ts: Value Objects must freeze themselves via Object.freeze(this)
  - [G1-VO] MONEY_FLOAT_ARITHMETIC @ src/domain/work-order.ts: Raw floating-point arithmetic found in domain money logic (use integer VND in RepairBudget)
…
[FAIL] G2 — Aggregate Boundary &amp; Vernon's Rules (7.2) (violations=4)
  - [G2-AGG] MISSING_AGGREGATE_ROOT @ src/domain/calibration-work-order.ts: Required Aggregate Root file src/domain/calibration-work-order.ts missing
  - [G2-AGG] AGG_PUBLIC_MUTABLE_CHILD_COLLECTION @ src/domain/work-order.ts: Public mutable child tasks[] array breaks Aggregate Root encapsulation
  - [G2-AGG] AGG_DIRECT_OBJECT_REFERENCE @ src/domain/work-order.ts: Aggregate holds live cross-aggregate object reference (reference by AssetTag / TechnicianId instead)
  - [G2-AGG] MULTI_AGGREGATE_SINGLE_TX @ src/application/work-order-manager.ts: Application method updates two Aggregates (maint_work_orders + maint_asset_registry) in one TX
[FAIL] G3 — Repository, Domain Service, Factory &amp; Thin App Service (7.3) (violations=7)
  - [G3-SVC] REPO_FOR_CHILD_ENTITY @ src/infrastructure/task-line-repository.ts: Dedicated MaintenanceTaskLineRepository bypasses CalibrationWorkOrder Aggregate Root
  - [G3-SVC] GENERIC_PARTIAL_CRUD_LEAK @ src/infrastructure/task-line-repository.ts: Generic Partial&lt;Row&gt; table updater bypasses domain transitions and invariants
  - [G3-SVC] APP_SERVICE_EMBEDDED_DOMAIN_RULE @ src/application/work-order-manager.ts: Application Service embeds business pricing/cap rules instead of delegating to Domain Service &amp; Aggregate
…
[FAIL] G4 — Phase-Aware Domain Events &amp; Idempotency (7.4) (violations=6)
  - [G4-EVT] DOMAIN_IMPORTS_EVENT_BUS @ src/domain/work-order.ts: domain/ imports node:events EventEmitter directly (use pure Collect-then-Dispatch instead)
  - [G4-EVT] EAGER_IMPERATIVE_EVENT_EMIT @ src/domain/work-order.ts: Aggregate emits imperative non-past-tense event "ApproveWorkOrder" eagerly before DB commit
  - [G4-EVT] MISSING_IDEMPOTENT_INBOX_TABLE @ src/infrastructure/sqlite-work-order-persistence.ts: AFTER_COMMIT consumer must persist event_id in maint_processed_events for replay idempotency
…
[FAIL] G5 — Rich Model, Child Optimistic Lock &amp; 1-SQL Read Query (7.5) (violations=3)
  - [G5-ORM] ANEMIC_PUBLIC_SETTER_OR_MASS_ASSIGNMENT @ src/domain/work-order.ts: Domain model exposes public setters or Object.assign(this, patch) mass assignment
  - [G5-ORM] MISSING_CHILD_FORCED_OPTIMISTIC_LOCK @ src/infrastructure/sqlite-work-order-persistence.ts: Repository save() must execute UPDATE maint_work_orders SET ..., version = version + 1 WHERE id = ? AND version = ?
  - [G5-ORM] LAZY_LOADING_N_PLUS_1_STORM @ src/infrastructure/lazy-board-loader.ts: Dashboard loader executes 1 + 2N SQL queries inside loop (replace with 1-SQL flat Read Query)
[FAIL] G6 — Living ADR-0047 &amp; Executable Module Readiness (violations=7)
  - [G6-RUN] MISSING_ADR_0047 @ docs/adr/20261207-labflow-tactical-ddd-equipment-maintenance.md: ADR-0047 (MADR 4.0 + course extensions) is missing
…
Summary: 0/6 gates passed | totalViolations=34</div>

<div class="callout warn"><p><strong>Cổng <code>6/6 XANH</code> chứng minh được gì — và chưa chứng minh được gì:</strong> Vượt xanh 6/6 cổng trong <code>01-audit-tactical-ddd-gate.ts</code> chỉ là <em>điều kiện cần</em>, vì <code>lib/tactical-ddd-audit-core.ts</code> chỉ quét văn bản mã nguồn bằng regex và dò chuỗi (như <code>Object.freeze(this)</code>, <code>MAX_DISPATCH_DEPTH</code>, <code>AND version = ?</code>) chứ không chạy mã. Chỉ khi vượt đủ 7 ca kiểm thử hành vi trong <code>02-lab7-verify.test.ts</code> (cùng kịch bản SQLite thật <code>04-run-tactical-ddd-lab7.ts</code>) thì thiết kế mới được chứng minh chạy đúng; Thử thách C (nâng cấp sang kiểm tra AST) ở Mục 7 chính là cách vá điểm yếu này ngoài thực tế.</p></div>

<p>Soi kỹ hai tệp khởi đầu gây hỏng dữ liệu nặng nhất khi chạy thật — <code>starter/src/domain/work-order.ts</code> và <code>starter/src/application/work-order-manager.ts</code> (chú thích từng dòng chỉ thẳng cổng nào đang bị phá):</p>

<pre><code class="language-typescript">// starter/src/domain/work-order.ts (trích đoạn — cố ý cài lỗi)
import { EventEmitter } from 'node:events'; // G4: domain/ bị trói vào EventEmitter

export class CalibrationWorkOrder {
  public id: string;
  public assetTag: string;                     // G1: chuỗi nguyên thuỷ trần (cho lọt cả TECH-1001!)
  public assetProfile: AssetProfileEntity;     // G2: tham chiếu đối tượng sống xuyên Aggregate
  public technician: TechnicianEntity;         // G2: tham chiếu đối tượng sống xuyên Aggregate
  public budgetCap: number;                    // G1: số thực dấu phẩy động trần
  public status: string;
  public tasks: MaintenanceTask[];             // G2: mảng con công khai ai cũng push thẳng được

  public setStatus(nextStatus: string): void { this.status = nextStatus; }      // G5: Setter thiếu máu
  public applyPatch(patch: Record&lt;string, unknown&gt;): void { Object.assign(this, patch); } // G5: Gán hàng loạt (Mass Assignment)
  public computeRawFloatDrift(): number { return 0.1 + 0.2; }                   // G1: Lệch số thực tiền tệ

  public approveEagerly(): void {
    this.status = 'APPROVED';
    // G4: Tên mệnh lệnh phát sớm TRƯỚC khi lưu DB -&gt; bắn email ma khi rollback!
    legacyGlobalEventBus.emit('ApproveWorkOrder', { workOrderId: this.id, assetTag: this.assetTag, status: this.status });
  }
}</code></pre>

<pre><code class="language-typescript">// starter/src/application/work-order-manager.ts (trích đoạn — Fat Service + cửa hậu bảng con + 2 Aggregate trong 1 TX)
export class WorkOrderManager {
  addTaskViaBackdoor(workOrderId: string, taskId: string, title: string, baseCost: number, isEmergency: boolean, requiresHv: boolean): void {
    const quoted = isEmergency ? baseCost * 1.5 : baseCost; // G3: Luật tính phí miền rò rỉ vào tầng ứng dụng!
    // G3 &amp; G5: Chèn thẳng dòng con qua MaintenanceTaskLineRepository không kiểm trần và không tăng version bảng cha!
    this.taskLineRepo.insertChildLine(taskId, workOrderId, title, quoted, requiresHv);
  }

  approveAndMutateTwoAggregates(order: CalibrationWorkOrder, simulateDbCrash: boolean): void {
    if (order.tasks.length &gt; 4) throw new Error('TOO_MANY_TASKS'); // G3: Luật bất biến nằm rải rác
    this.db.exec('BEGIN');
    try {
      order.approveEagerly(); // G4: Bắn email TRƯỚC khi commit!
      this.db.prepare('UPDATE maint_work_orders SET status = ? WHERE id = ?').run('APPROVED', order.id);
      this.db.prepare('UPDATE maint_asset_registry SET status = ? WHERE asset_tag = ?').run('IN_CALIBRATION', order.assetTag); // G2: Sửa 2 Aggregate trong 1 TX!
      if (simulateDbCrash) throw new Error('DB_COMMIT_CRASH_AFTER_EAGER_EMIT');
      this.db.exec('COMMIT');
    } catch (err) { this.db.exec('ROLLBACK'); throw err; }
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tắt bớt bộ kiểm toán hoặc chỉ gắn khoá lạc quan khi sửa bảng cha mà bỏ quên lúc chèn bảng con.</strong> Hai sai lầm rất hay gặp khi chạy deadline: (1) mở <code>lib/tactical-ddd-audit-core.ts</code> tắt bớt luật hoặc giấu import bằng <code>import()</code> động (bị bắt bởi <code>DYNAMIC_IMPORT_EVASION</code>), và (2) thêm cột <code>version</code> vào bảng <code>maint_work_orders</code> nhưng khi chèn dòng mới vào bảng con <code>maint_task_lines</code> lại quên chạy <code>UPDATE maint_work_orders SET ..., version = version + 1 WHERE id = ? AND version = ?</code>. Nếu không ép tăng <code>version</code> của cha khi ghi dòng con, hai kỹ thuật viên cùng đọc <code>version = 1</code> sẽ chèn lọt cả hai dòng con và âm thầm phá vỡ <code>MAX_TASK_LINES = 4</code> hoặc <code>budgetCap</code>.</p></div>

<h3>3. Gợi ý 3 bậc — chỉ mở bậc tiếp theo khi thật sự bị kẹt</h3>

<p>Hãy tự tay sửa trong <code>my-fix/</code> trước. Chỉ mở Bậc 1 khi chưa biết bắt đầu từ đâu, Bậc 2 khi cần biết đúng hợp đồng máy kiểm chấm, và Bậc 3 cho các góc khuất về đồng thời và bảo mật lúc chạy thật.</p>

<div class="callout ok">
  <p><strong>💡 Gợi ý Bậc 1 — Hướng nghĩ (bắt đầu từ đâu):</strong></p>
  <ul>
    <li><strong>Đi từ trong ra ngoài (G1 → G2 → G3):</strong> Xây thư mục <code>src/domain/</code> hoàn toàn thuần, 0 phụ thuộc ngoài trước. Khi <code>RepairBudget</code>, <code>AssetTag</code>, <code>CalibrationWindow</code>, <code>CalibrationWorkOrder</code>, <code>CalibrationQuoteService</code> và <code>WorkOrderFactory</code> đã tự giữ trọn mọi bất biến trong RAM, tầng Application và Infrastructure sẽ trở nên cực kỳ mỏng và rõ ràng.</li>
    <li><strong>Tách rạch ròi đường ghi và đường đọc (G3 + G5):</strong> Mọi lệnh ghi đi qua <code>CalibrationWorkOrderRepository</code> (nạp lại một Aggregate đầy đủ kèm khoá lạc quan). Màn hình danh sách dashboard KHÔNG cần nạp cả cây Aggregate — hãy cấp riêng một truy vấn phẳng 1 SQL tên <code>WorkOrderBoardReadQuery</code>.</li>
    <li><strong>Chia sự kiện làm hai thế giới (G4):</strong> Những thứ phải thành công hoặc cùng rollback <em>chung</em> với phiếu bảo trì (bảng audit + bảng outbox) chạy trong pha <code>BEFORE_COMMIT</code> của cùng giao dịch SQLite. Những thứ vượt ranh giới Aggregate/hệ ngoài (đồng bộ <code>maint_asset_registry</code>, gửi cảnh báo) chạy trong pha <code>AFTER_COMMIT</code> có chống trùng lặp và cô lập lỗi.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Gợi ý Bậc 2 — Các dấu hiệu tĩnh mà <code>tactical-ddd-audit-core.ts</code> dò bằng regex/chuỗi (cần vượt cả mục này lẫn 7 ca kiểm thử hành vi trong <code>02-lab7-verify.test.ts</code>):</strong></p>
  <ul>
    <li><strong>G1:</strong> Khai báo <code>class WorkOrderId</code>, <code>class AssetTag</code>, <code>class TechnicianId</code>, <code>class RepairBudget</code> (số nguyên VND không âm an toàn + <code>allocate(parts)</code>) và <code>class CalibrationWindow</code> (<code>of()</code> kiểm 30–480 phút + <code>reconstitute()</code> chỉ kiểm <code>end &gt; start</code>) trong <code>src/domain/value-objects.ts</code>, tất cả đều gọi <code>Object.freeze(this)</code>.</li>
    <li><strong>G2:</strong> Đặt <code>CalibrationWorkOrder</code> trong <code>src/domain/calibration-work-order.ts</code> với <code>private version</code>, <code>getTasks()</code> trả <code>Object.freeze(this.tasks.map(...))</code>, chỉ lưu trường ID (<code>assetTag</code>, <code>assignedTechnicianId</code>) và bỏ sạch câu SQL sửa 2 Aggregate trong <code>application/</code>.</li>
    <li><strong>G3:</strong> Xoá <code>task-line-repository.ts</code>; tạo <code>src/domain/calibration-quote-service.ts</code>, <code>src/domain/work-order-factory.ts</code>, <code>src/application/work-order-board-read-query.ts</code> và <code>src/application/work-order-use-cases.ts</code> mỏng (không để <code>baseCost * 1.5</code> hay <code>tasks.length &gt; 4</code> trong <code>application/</code>).</li>
    <li><strong>G4 &amp; G5:</strong> Tạo <code>src/domain/domain-events.ts</code> chứa <code>CalibrationWorkOrderApproved</code> và <code>CalibrationWorkOrderCompleted</code> đóng băng; thêm <code>pullDomainEvents()</code>; dựng <code>src/application/transactional-event-bus.ts</code> có <code>BEFORE_COMMIT</code>, <code>AFTER_COMMIT</code>, <code>AFTER_ROLLBACK</code> và <code>MAX_DISPATCH_DEPTH = 5</code>; lưu <code>maint_processed_events(event_id, consumer_name)</code> và chạy <code>UPDATE maint_work_orders SET status = ?, version = version + 1 WHERE id = ? AND version = ?</code> trong <code>SqliteCalibrationWorkOrderRepository.save()</code>.</li>
    <li><strong>G6:</strong> Thêm tệp <code>docs/adr/20261207-labflow-tactical-ddd-equipment-maintenance.md</code> đủ 7 tiêu đề bắt buộc (<code>Context and Problem Statement</code>, <code>Decision Drivers</code>, <code>Considered Options</code>, <code>Decision Outcome</code>, <code>Consequences</code>, <code>Revisit Trigger</code>, <code>When NOT to use</code>).</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>💡 Gợi ý Bậc 3 — Checklist chạy thật, đồng thời &amp; bảo mật:</strong></p>
  <ul>
    <li><strong>Tuyệt đối không nuốt mất <code>expectedVersion</code> bằng cách tự nạp lại bản mới:</strong> Truyền thẳng <code>cmd.expectedVersion</code> từ client (gắn với <code>If-Match</code> / DTO) vào <code>repo.save(order, cmd.expectedVersion)</code> — KHÔNG BAO GIỜ thay thế nó bằng <code>order.getVersion()</code> vừa nạp lại từ DB, nếu không bạn sẽ tự tạo lại lỗi ghi đè mù (lost update)!</li>
    <li><strong>Chốt chống BOLA (Broken Object Level Authorization — truy cập trái phép đối tượng người khác) trong Application Service:</strong> Trước khi sửa phiếu, kiểm tra <code>actorRole === 'LAB_SUPERVISOR' || order.assignedTechnicianId.equals(actorId)</code>, ném <code>FORBIDDEN_ACTOR</code> nếu kỹ thuật viên khác thò tay sửa phiếu không được giao.</li>
    <li><strong>Không mất 1 đồng trong <code>RepairBudget.allocate(parts)</code>:</strong> Kiểm tra <code>Number.isInteger(parts) &amp;&amp; parts &gt; 0</code>, tính <code>base = Math.floor(amountVnd / parts)</code> và <code>remainder = amountVnd % parts</code>, cộng thêm <code>+1</code> VND cho <code>remainder</code> phần đầu tiên để <code>1.000.000 / 3</code> ra đúng <code>[333334, 333333, 333333]</code> cộng lại tròn <code>1.000.000</code>.</li>
  </ul>
</div>

<p><strong>Góc kẻ xấu &amp; sự cố (3 nhóm lỗ hổng thật được lời giải đóng kín):</strong></p>
<ul>
  <li><strong>1. Gán hàng loạt (Mass Assignment) &amp; Vượt rào bất biến qua bảng con:</strong> Gửi payload <code>{ "status": "APPROVED", "budgetCap": -999 }</code> vào endpoint dùng <code>Object.assign</code> hoặc gọi thẳng API chèn bảng con sẽ vượt mặt sạch <code>EMPTY_WORK_ORDER</code>, <code>MAX_TASK_LINES = 4</code> và <code>budgetCap</code>. Chỉ mở các phương thức hành vi tường minh (<code>addTask</code>, <code>approve</code>, <code>complete</code>) cùng việc xoá bỏ <code>MaintenanceTaskLineRepository</code> bịt vĩnh viễn cả hai cửa hậu.</li>
  <li><strong>2. Đòn mở hai tab song song chèn dòng con:</strong> Kỹ thuật viên A và kỹ thuật viên B cùng mở phiếu <code>version = 1</code> (đang có 3 hạng mục) rồi cùng bấm thêm hạng mục thứ 4. Vì <code>SqliteCalibrationWorkOrderRepository.save()</code> chạy <code>UPDATE maint_work_orders SET status = ?, version = version + 1 WHERE id = ? AND version = ?</code> bên trong <code>BEGIN IMMEDIATE</code>, Kỹ thuật viên A chốt <code>version = 2</code> còn Kỹ thuật viên B chắc chắn nhận <code>OPTIMISTIC_LOCK_CONFLICT</code> (ánh xạ thành HTTP <code>409</code>/<code>412</code>).</li>
  <li><strong>3. Email ma, Lỗi hạ nguồn kéo sập commit &amp; Phát lại gây nhân đôi dữ liệu:</strong> Phát sự kiện sớm trong Aggregate làm bắn thông báo cho giao dịch đã rollback; lỗi SMTP không cô lập làm sập response của đơn đã lưu thành công; phát lại sự kiện outbox làm cập nhật đúp bảng hạ nguồn; và listener gọi vòng nhau làm treo tiến trình. Mẫu <code>pullDomainEvents()</code>, cô lập lỗi <code>AFTER_COMMIT</code>, bảng <code>maint_processed_events</code> và chốt <code>MAX_DISPATCH_DEPTH = 5</code> triệt tiêu sạch cả bốn lỗi.</li>
</ul>

<h3>4. Bảng chấm điểm (Rubric — tổng 10 điểm)</h3>

<table>
  <thead>
    <tr><th>Tiêu chí (Cổng CI)</th><th>Điểm tối đa</th><th>Đạt trọn điểm</th><th>Đạt một phần</th><th>0 điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Entity &amp; Value Object (G1)</strong></td><td>1,5</td><td>Đủ 4 VO đóng băng tự kiểm tra; <code>allocate(3)</code> tròn từng đồng; <code>reconstitute()</code> nạp được ca cũ 600 phút trong khi <code>of()</code> chặn ca mới 600 phút; 0 tiền số thực.</td><td>Có lớp VO nhưng thiếu <code>Object.freeze</code> hoặc quên tách <code>reconstitute()</code>.</td><td>Còn kiểu nguyên thuỷ trần hoặc sai số dấu phẩy động trong <code>domain/</code>.</td></tr>
    <tr><td><strong>2. Ranh giới Aggregate &amp; Luật Vernon (G2)</strong></td><td>2,0</td><td>Giữ đủ 4 bất biến trong <code>CalibrationWorkOrder</code>; <code>getTasks()</code> đóng băng; chỉ tham chiếu ID; 1 Aggregate/giao dịch; đóng gói <code>version</code>.</td><td>Giữ được bất biến nhưng còn lộ mảng con sửa được hoặc tham chiếu đối tượng sống.</td><td>Sửa 2 Aggregate trong 1 TX hoặc để lọt vi phạm bất biến.</td></tr>
    <tr><td><strong>3. Repo, Domain Service, Factory &amp; App mỏng (G3)</strong></td><td>1,5</td><td>Xoá repo bảng con và <code>Partial&lt;Row&gt;</code>; có <code>CalibrationQuoteService</code> thuần + <code>WorkOrderFactory</code>; App Service mỏng kèm chốt BOLA + hợp đồng Read Query phẳng.</td><td>Có Domain Service nhưng còn để sót ngưỡng nghiệp vụ trong <code>application/</code>.</td><td>Vẫn giữ <code>MaintenanceTaskLineRepository</code>.</td></tr>
    <tr><td><strong>4. Domain Event theo pha &amp; Idempotency (G4)</strong></td><td>2,0</td><td>0 <code>node:events</code> trong <code>domain/</code>; sự kiện quá khứ đóng băng qua <code>pullDomainEvents()</code>; rollback nguyên tử <code>BEFORE_COMMIT</code>; <code>AFTER_COMMIT</code> cô lập lỗi &amp; idempotent; <code>MAX_DISPATCH_DEPTH = 5</code>.</td><td>Có sự kiện thì quá khứ nhưng thiếu rollback nguyên tử hoặc chống phát lại trùng.</td><td>Còn <code>EventEmitter.emit</code> sớm gây email ma.</td></tr>
    <tr><td><strong>5. Rich Model, Khoá bảng con &amp; Đọc 1 SQL (G5)</strong></td><td>1,5</td><td>0 setter/<code>Object.assign</code>/SQL trong <code>domain/</code>; ghi dòng con ép tăng <code>version</code> cha (chặn Tech B bản cũ); Read Query phẳng tải 8 phiếu bằng <code>1 SQL</code> (so với <code>17 SQL</code>).</td><td>Chỉ kiểm <code>version</code> lúc duyệt, quên kiểm khi thêm dòng con.</td><td>Còn setter công khai hoặc bộ nạp lazy <code>1 + 2N</code>.</td></tr>
    <tr><td><strong>6. ADR-0047 &amp; Bằng chứng chạy thật CI (G6)</strong></td><td>1,5</td><td>Đủ <code>ADR-0047</code> (7 tiêu đề); <code>01-audit</code> đạt <code>6/6</code>; <code>04-run</code> chạy trọn; <code>02-verify</code> đạt <code>7/7</code>; OpenJDK 21 đạt <code>0 violations</code>.</td><td>Audit xanh nhưng thiếu mục ADR hoặc chưa chạy xác minh thực tế/Java.</td><td>Test đỏ hoặc sửa gian lận bộ kiểm toán.</td></tr>
  </tbody>
</table>

<h3>5. Đối chiếu bên Spring Boot &amp; Java 21 (chạy thật OpenJDK 21 + minh hoạ Spring Data JPA / ArchUnit)</h3>

<p>Vì bạn chuyên Node.js/TypeScript nhưng cũng học thêm Java/Spring Boot, cả 6 cổng DDD chiến thuật của Chương 7 ánh xạ 1–1 sang Java 21 và Spring Boot 3.x:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Value Object (7.1)</span><span class="lz-v">Lớp TypeScript dùng <code>Object.freeze(this)</code> ↔ Java 21 <code>record AssetTag</code> / <code>record RepairBudget</code> với compact canonical constructor (hàm tạo rút gọn) tự kiểm tra và <code>List.copyOf()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Aggregate &amp; Khoá bảng con (7.2 &amp; 7.5)</span><span class="lz-v">Node.js <code>UPDATE maint_work_orders SET ..., version = version + 1 WHERE id = ? AND version = ?</code> ↔ JPA <code>@Version Long version</code> + <code>@Lock(LockModeType.OPTIMISTIC_FORCE_INCREMENT)</code> khi thêm dòng con.</span></div>
  <div class="lz-layer"><span class="lz-k">Domain Event theo pha (7.4)</span><span class="lz-v">Node.js <code>TransactionalEventBus</code> ↔ Spring <code>ApplicationEventPublisher</code> + <code>@TransactionalEventListener(phase = AFTER_COMMIT)</code> đi kèm <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> (hoặc <code>@ApplicationModuleListener</code> của Spring Modulith).</span></div>
  <div class="lz-layer"><span class="lz-k">Cổng kiểm tự động CI (7.1–7.5)</span><span class="lz-v">Node.js <code>01-audit-tactical-ddd-gate.ts</code> ↔ luật JUnit 5 + ArchUnit cấm chú thích JPA, setter công khai hay repository bảng con lọt vào tầng miền.</span></div>
</div>

<p>Chạy thật chương trình OpenJDK 21 tệp đơn (đo trên máy soạn macOS arm64, OpenJDK 21.0.9 — kiểm tĩnh <code>starter</code> so với <code>solution</code> và chạy thật Java 21 <code>record</code> VO, <code>sealed interface</code> sự kiện, Aggregate Root dùng <code>List.copyOf()</code> + khoá lạc quan bảng con, và <code>MiniTxDispatcher</code> minh hoạ <code>AFTER_COMMIT</code> có vs. không có <code>REQUIRES_NEW</code>):</p>

<pre><code class="language-bash">/opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home/bin/java chay/swarch-7-6-lab/03-JavaChapter7TacticalDddGate.java</code></pre>

<div class="out">=== OpenJDK 21 Chapter 7 Tactical DDD Gate &amp; Runtime Counterpart ===
[JAVA-AUDIT] target=starter | verdict=FAIL | violations=6
  - G1:MISSING_FROZEN_VALUE_OBJECTS
  - G2:AGGREGATE_BOUNDARY_BREACH
  - G3:CHILD_REPO_OR_FAT_APP_SERVICE
  - G4:EAGER_EVENT_OR_MISSING_PULL
  - G5:ANEMIC_SETTER_OR_MISSING_OPTIMISTIC_LOCK
  - G6:MISSING_ADR_0047
[JAVA-AUDIT] target=solution | verdict=PASS | violations=0
[JAVA-VO] RepairBudget.allocate(3)=[333334, 333333, 333333]
[JAVA-AGG] version=3 | status=APPROVED | staleChildLock=OPTIMISTIC_LOCK_CONFLICT:expected=1,actual=2 | listCopyOfGuard=UnsupportedOperationException
[JAVA-TX-EVENT] committed=[WORK_ORDER:WO-20261207-9001:APPROVED:v3, ASSET_SYNC_REQUIRES_NEW:APPROVED:HV-PSU-019:750000]
[JAVA-TX-EVENT] droppedWithoutRequiresNew=[ASSET_SYNC_NO_NEW_TX:APPROVED:HV-PSU-019:750000]</div>

<p><strong>Đoạn tham khảo đấu nối Spring Boot 3.x + Spring Data JPA + ArchUnit</strong> (đoạn này không chạy trong bài — cần dự án Maven/Gradle cài sẵn Spring Boot/Hibernate/ArchUnit; hành vi tương đương về khoá lạc quan bảng con, 1 SQL đọc phẳng và <code>AFTER_COMMIT</code> + <code>REQUIRES_NEW</code> đã chạy thật ở demo Node.js SQLite và OpenJDK 21 phía trên):</p>

<pre><code class="language-java">// Minh hoạ đấu nối Spring Boot 3.2+ / Spring Data JPA (không biên dịch trong sandbox)
// 1) application.yml: tắt OSIV để lazy query không bao giờ âm thầm bắn lúc render JSON
// spring.jpa.open-in-view: false

// 2) Spring Data repository đặt package-private giấu trong infrastructure.persistence
interface SpringDataWorkOrderJpaRepo extends JpaRepository&lt;WorkOrderJpaEntity, String&gt; {
  @Lock(LockModeType.OPTIMISTIC_FORCE_INCREMENT)
  @Query("select w from WorkOrderJpaEntity w left join fetch w.tasks where w.id = :id")
  Optional&lt;WorkOrderJpaEntity&gt; findByIdForChildMutation(@Param("id") String id);

  // Truy vấn đọc phẳng 1 SQL cho dashboard (triệt tiêu bão N+1 lazy loading)
  @Query("""
      select new com.labflow.maint.application.WorkOrderBoardRowDto(
        w.id, w.assetTag, a.modelName, w.assignedTechnicianId, w.status, w.version,
        count(t.taskId), coalesce(sum(t.costVnd), 0L))
      from WorkOrderJpaEntity w
      left join AssetRegistryJpaEntity a on a.assetTag = w.assetTag
      left join w.tasks t
      group by w.id, w.assetTag, a.modelName, w.assignedTechnicianId, w.status, w.version
      """)
  List&lt;WorkOrderBoardRowDto&gt; listDashboardRows();
}

// 3) Listener AFTER_COMMIT mở giao dịch mới (Spring 6.1+ từ chối @Transactional(REQUIRED) ở đây)
@Component
class AssetRegistrySyncListener {
  @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
  @Transactional(propagation = Propagation.REQUIRES_NEW)
  public void onApproved(CalibrationWorkOrderApproved event) {
    // Kiểm maint_processed_events(event.eventId(), "asset-registry-sync") rồi cập nhật trạng thái thiết bị
  }
}

// 4) Luật ArchUnit trong CI giữ domain/ sạch bóng JPA và Spring
@AnalyzeClasses(packages = "com.labflow.maint")
class Chapter7TacticalDddArchTest {
  @ArchTest
  static final ArchRule domainMustStayPersistenceIgnorant =
      noClasses().that().resideInAPackage("..maint.domain..")
          .should().dependOnClassesThat().resideInAnyPackage("jakarta.persistence..", "org.springframework..");
}</code></pre>

<h3>6. 🛠 Mốc dự án 7: Bàn giao lõi DDD chiến thuật, khoá lạc quan bảo vệ bảng con &amp; ADR cho đề tài cuối khoá</h3>

<p>Bây giờ hãy áp toàn bộ Chương 7 vào <strong>đề tài dự án xuyên suốt bạn đã đăng ký ở Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a></strong> (nối thẳng vào một Bounded Context cốt lõi mà bạn đã vạch ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-6-lab">Mốc dự án 6</a>). Mốc dự án 7 biến miền cốt lõi của bạn thành một lát cắt DDD chiến thuật chạy thật, chống chịu tranh chấp đồng thời để tự tin bảo vệ trước hội đồng SWP391/SEP490 hoặc phỏng vấn backend:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Value Object đóng băng (7.1)</span><span class="lz-v">Dựng &gt;= 3 Value Object tự kiểm tra, bất biến (Mã định danh, Tiền/Số lượng nguyên, Khung thời gian có <code>reconstitute()</code>) trong Miền cốt lõi.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Aggregate Root giàu hành vi (7.2)</span><span class="lz-v">Mô hình hoá 1 Aggregate Root nhỏ + 1 tập hợp dòng con giữ &gt;= 3 bất biến thật, chỉ tham chiếu Aggregate ngoài bằng ID, bản chụp đóng băng và 1 Aggregate/giao dịch.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Các vai chiến thuật (7.3)</span><span class="lz-v">Giữ đúng 1 Repository theo Aggregate Root (0 repo bảng con), 1 Domain Service không trạng thái hoặc Factory, 1 Application Service mỏng (có chốt BOLA) và 1 Read Query phẳng.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Domain Event theo pha (7.4)</span><span class="lz-v">Ghi nhận &gt;= 2 sự kiện thì quá khứ đóng băng qua <code>pullDomainEvents()</code>, lưu audit/outbox nguyên tử ở <code>BEFORE_COMMIT</code> và chạy 1 consumer idempotent ở <code>AFTER_COMMIT</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Khoá bảng con + ADR (7.5)</span><span class="lz-v">Viết test tự động chứng minh đụng độ khoá lạc quan khi ghi dòng con, kiểm chứng dashboard 1 SQL, commit ADR DDD chiến thuật (MADR 4.0 + 2 mục mở rộng của khoá) và gắn tag <code>milestone-7</code>.</span></div>
</div>

<p><strong>Mốc dự án 7 trông ra sao với từng đề tài gợi ý từ Bài 0.8:</strong></p>

<table>
  <thead>
    <tr><th>Đề tài đã đăng ký</th><th>Aggregate Root cốt lõi + Thực thể con</th><th>Value Object + Bất biến then chốt</th><th>Domain Event + Điểm nóng khoá lạc quan</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI (Mặc định)</strong></td><td><code>CalibrationWorkOrder</code> + <code>MaintenanceTaskLine</code> (trong <code>EquipmentMaintenance</code>).</td><td><code>AssetTag</code>, <code>RepairBudget</code> (số nguyên VND), <code>CalibrationWindow</code> · tối đa 4 hạng mục, tối đa 2 cao áp, tổng &lt;= budgetCap.</td><td><code>CalibrationWorkOrderApproved</code> / <code>Completed</code> · tăng <code>version</code> Root khi hai kỹ thuật viên cùng thêm hạng mục.</td></tr>
    <tr><td><strong>2. CT-Ticket (Bán vé sự kiện)</strong></td><td><code>CheckoutOrder</code> + <code>SeatLineItem</code> (trong <code>Checkout</code>).</td><td><code>OrderId</code>, <code>SeatCode</code>, <code>MoneyVnd</code> · tối đa 6 ghế/đơn, tổng khớp hạng vé, không xác nhận lượt giữ chỗ đã hết hạn.</td><td><code>CheckoutOrderPaid</code> / <code>Cancelled</code> · tăng <code>version</code> Root khi sửa dòng ghế + SQL điều kiện nguyên tử ở kho ghế.</td></tr>
    <tr><td><strong>3. MediQueue (Đặt lịch phòng khám)</strong></td><td><code>TriageEncounter</code> + <code>DiagnosticOrderLine</code> (trong <code>ClinicalQueue</code>).</td><td><code>PatientCode</code>, <code>TriagePriority</code>, <code>AppointmentSlot</code> · tối đa 5 chỉ định xét nghiệm/lượt, cấp cứu khoá sửa thường.</td><td><code>TriageEncounterEscalated</code> · tăng <code>version</code> Root khi điều dưỡng và bác sĩ cùng thêm chỉ định cận lâm sàng.</td></tr>
    <tr><td><strong>4. FreshRoute (Giao hàng chuỗi lạnh)</strong></td><td><code>ColdDispatchOrder</code> + <code>PalletLine</code> (trong <code>ColdDispatch</code>).</td><td><code>ShipmentId</code>, <code>TempRangeCelsius</code>, <code>WeightKg</code> · tổng tải pallet &lt;= sức chở xe, chỉ ghép dải nhiệt tương thích.</td><td><code>ColdDispatchSealed</code> / <code>ThermalExcursionDetected</code> · tăng <code>version</code> Root khi chất thêm pallet trước lúc niêm phong.</td></tr>
    <tr><td><strong>5. FPT-PeerTutor (Gia sư 1–1)</strong></td><td><code>TutoringContract</code> + <code>EscrowMilestoneLine</code> (trong <code>EscrowBilling</code>).</td><td><code>ContractId</code>, <code>EscrowAmountVnd</code>, <code>LessonSlot</code> · tổng mốc ký quỹ == tổng học phí, cấm giải ngân khi chưa điểm danh.</td><td><code>EscrowMilestoneReleased</code> · tăng <code>version</code> Root khi học viên và gia sư cùng xác nhận hoặc mở tranh chấp.</td></tr>
    <tr><td><strong>6. Đề tài tự chọn</strong></td><td>Chọn 1 Aggregate Root cốt lõi có bảng con mang quy tắc nghiệp vụ liên dòng thật sự.</td><td>Thiết kế &gt;= 3 VO đóng băng (tiền/số lượng nguyên, mã, khoảng thời gian) và &gt;= 3 bất biến.</td><td>Phát &gt;= 2 sự kiện thì quá khứ qua <code>pullDomainEvents()</code> và viết test tranh chấp ghi dòng con với khoá lạc quan.</td></tr>
  </tbody>
</table>

<p><strong>Mẫu <code>ADR-0047</code> chép dùng được ngay (MADR 4.0 + hai mục mở rộng của khoá — <code>### Revisit Trigger</code> và <code>### When NOT to use</code> đặt trong <code>## More Information</code>, khớp đủ 7 tiêu đề bộ kiểm đếm — trích nguyên văn từ <code>chay/swarch-7-6-lab/solution/docs/adr/20261207-labflow-tactical-ddd-equipment-maintenance.md</code>):</strong></p>

<pre><code class="language-text">---
status: accepted
date: 2026-12-07
decision-makers: EquipmentMaintenance Lead, LabFlow Architect
consulted: Lab Operations Staff, Electronics Lab Technicians, QA Lead
informed: LabFlow Engineering Teams
id: 20261207-labflow-tactical-ddd-equipment-maintenance
related-adrs: ADR-0041, ADR-0042, ADR-0043, ADR-0044, ADR-0045, ADR-0046
---

# ADR-0047: Tactical DDD Aggregate Design, Child-Table Optimistic Locking, and Phase-Aware Domain Events for LabFlow AI EquipmentMaintenance

## Context and Problem Statement
LabFlow AI's **EquipmentMaintenance** Bounded Context manages &#96;CalibrationWorkOrder&#96; tickets for university electronics lab instruments (oscilloscopes, high-voltage power supplies, precision multimeters). Each work order must protect four strict operational and financial invariants: at most &#96;4&#96; maintenance task lines per order, at most &#96;2&#96; high-voltage bench tasks, total quoted cost within &#96;budgetCap&#96; in integer VND, and strict &#96;DRAFT -&gt; APPROVED -&gt; COMPLETED&#96; transitions (zero-task orders cannot be approved; uncertified tasks cannot be completed). In the initial CRUD draft (&#96;starter/&#96;), the team used raw primitives (&#96;number&#96; float drift &#96;0.1 + 0.2&#96;), an Anemic Domain Model with &#96;setStatus()&#96;/&#96;Object.assign()&#96;, live object references to &#96;AssetProfileEntity&#96; and &#96;TechnicianEntity&#96;, a separate &#96;MaintenanceTaskLineRepository&#96; that inserted child rows without bumping parent &#96;version&#96;, multi-aggregate updates in one transaction, eager &#96;EventEmitter.emit('ApproveWorkOrder')&#96; before commit, and a naive &#96;1 + 2N&#96; lazy dashboard loader.

## Decision Drivers
* Eliminate Primitive Obsession and silent floating-point currency drift with self-validating immutable Value Objects (&#96;WorkOrderId&#96;, &#96;AssetTag&#96;, &#96;TechnicianId&#96;, &#96;RepairBudget&#96;, &#96;CalibrationWindow&#96; with &#96;reconstitute()&#96;).
* Enforce Vernon's four Aggregate design rules: keep &#96;CalibrationWorkOrder&#96; small, reference &#96;AssetTag&#96; and &#96;TechnicianId&#96; by ID only, freeze child snapshots (&#96;getTasks()&#96;), and mutate one Aggregate per SQLite/PostgreSQL transaction.
* Keep &#96;WorkOrderApplicationService&#96; thin by moving pricing/surcharge calculation to stateless &#96;CalibrationQuoteService&#96;, template assembly to &#96;WorkOrderFactory&#96;, and persistence strictly behind one Aggregate-root &#96;CalibrationWorkOrderRepository&#96;.
* Prevent phantom alerts and rollback contamination using Collect-then-Dispatch (&#96;pullDomainEvents()&#96;) with past-tense frozen Domain Events (&#96;CalibrationWorkOrderApproved&#96;, &#96;CalibrationWorkOrderCompleted&#96;), atomic &#96;BEFORE_COMMIT&#96; audit/outbox persistence, idempotent &#96;AFTER_COMMIT&#96; asset sync (&#96;maint_processed_events&#96;), and &#96;MAX_DISPATCH_DEPTH = 5&#96;.
* Close the child-table concurrent race by forcing parent &#96;version = version + 1 WHERE id = ? AND version = ?&#96; on every child-line write (JPA &#96;LockModeType.OPTIMISTIC_FORCE_INCREMENT&#96; equivalent), and replace the &#96;1 + 2N&#96; dashboard query storm with a single-SQL flat &#96;WorkOrderBoardReadQuery&#96;.

## Considered Options
* Option A: Keep CRUD-first Anemic Model + &#96;MaintenanceTaskLineRepository&#96; + eager &#96;EventEmitter&#96; + ORM lazy-loading relations
* Option B: Full Tactical DDD inside &#96;EquipmentMaintenance&#96; (immutable VOs, Rich &#96;CalibrationWorkOrder&#96; Aggregate Root, stateless &#96;CalibrationQuoteService&#96; + &#96;WorkOrderFactory&#96;, thin Application Service, phase-aware Domain Events + idempotent inbox, child-forced optimistic locking, and 1-SQL flat Read Query)
* Option C: Full Event Sourcing with EventStoreDB and a separate read-model database for &#96;EquipmentMaintenance&#96;

## Decision Outcome
Chosen option: "Option B: Full Tactical DDD with child-forced optimistic locking and 1-SQL flat Read Query inside &#96;EquipmentMaintenance&#96;", because it closes every observed invariant, concurrency, event, and N+1 defect while keeping standard relational tables (&#96;maint_work_orders&#96;, &#96;maint_task_lines&#96;, &#96;maint_audit_log&#96;, &#96;maint_outbox&#96;, &#96;maint_processed_events&#96;) that a Node.js/TypeScript or Spring Boot student team can operate on a single database without Event Sourcing schema-upcasting overhead.

### Consequences
* Good, because &#96;RepairBudget&#96;, &#96;AssetTag&#96;, and &#96;CalibrationWindow&#96; reject invalid inputs at construction time and eliminate &#96;0.1 + 0.2&#96; currency drift and parameter swaps.
* Good, because concurrent technician task additions cannot exceed &#96;MAX_TASK_LINES = 4&#96; or &#96;budgetCap&#96; — stale writers deterministically fail with &#96;OPTIMISTIC_LOCK_CONFLICT&#96;.
* Good, because &#96;BEFORE_COMMIT&#96; audit/outbox rows roll back atomically on failure, &#96;AFTER_COMMIT&#96; notification failures never roll back committed work orders, and replayed events are ignored via &#96;maint_processed_events&#96;.
* Good, because &#96;WorkOrderBoardReadQuery&#96; reduces dashboard SQL load from &#96;1 + 2N&#96; (&#96;17&#96; queries for &#96;8&#96; orders) down to &#96;1&#96; SQL query with zero open-session-in-view connection holding.
* Bad, because developers must write explicit domain-to-SQL mappers (&#96;reconstitute()&#96;), maintain a separate flat Read Query alongside the Aggregate Repository, and handle &#96;409 Conflict&#96; / &#96;412 Precondition Failed&#96; retries in clients when optimistic locking triggers.

## More Information

### Revisit Trigger
Revisit this architecture if: (1) regulatory accreditation requires full bi-temporal state replay of every calibration draft edit (triggering evaluation of Event Sourcing in Chapter 9), (2) &#96;maint_asset_registry&#96; experiences sustained high-contention concurrent updates causing excessive optimistic-lock retries (triggering Atomic Conditional SQL or &#96;SELECT ... FOR UPDATE&#96;), or (3) &#96;EquipmentMaintenance&#96; outgrows the modular monolith and requires an independent outbox relay / Kafka broker (Chapter 8–9).

### When NOT to use
Do not apply full Tactical DDD (Aggregate Roots, Factories, Domain Services, phase-aware Domain Events, and 2-model ORM mapping) to simple Supporting/Generic CRUD tables without cross-field invariants — such as room lookup tables, static FAQ pages, or admin tag dictionaries — where a thin Transaction Script and direct SQL/Prisma query is faster and easier to maintain.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Áp dụng trọn bộ DDD chiến thuật lên mọi bảng đơn giản trong đồ án cuối khoá.</strong> Rich Aggregate, Factory, Domain Service, Domain Event theo pha và bộ ánh xạ 2-mô-hình cực kỳ xứng đáng ở <strong>Miền cốt lõi (Core Subdomain)</strong> nơi có bất biến thật sự, nhưng sẽ thành gánh nặng rườm rà vô ích trên bảng danh mục 2 cột hay trang Câu hỏi thường gặp. Luôn ghi rõ mục <code>When NOT to use</code> trong ADR và giữ các module CRUD Supporting/Generic thật mỏng.</p></div>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 7 — Đạt khi &amp; Checklist nộp bài:</strong></p>
  <ul>
    <li>Repo đề tài cuối khoá có commit hoặc tag tên <code>milestone-7</code> chứa đủ: (1) &gt;= 3 Value Object đóng băng, (2) 1 Aggregate Root giàu hành vi + tập dòng con giữ &gt;= 3 bất biến với tham chiếu ngoài chỉ bằng ID, (3) 1 Repository theo Aggregate Root + Domain Service/Factory thuần + Application Service mỏng + Read Query phẳng 1 SQL, (4) sự kiện thì quá khứ qua <code>pullDomainEvents()</code> kèm <code>BEFORE_COMMIT</code> nguyên tử + <code>AFTER_COMMIT</code> idempotent, và (5) ADR DDD chiến thuật (MADR 4.0 + <code>Revisit Trigger</code> &amp; <code>When NOT to use</code>).</li>
    <li>Bạn đã chạy <code>01-audit-tactical-ddd-gate.ts my-fix --fail-on-error</code>, <code>04-run-tactical-ddd-lab7.ts</code>, <code>02-lab7-verify.test.ts</code> và <code>03-JavaChapter7TacticalDddGate.java</code> xanh toàn bộ.</li>
    <li><strong>Nộp bài:</strong> đường link repo + tag <code>milestone-7</code> + ảnh chụp terminal hiện rõ <code>Summary: 6/6 gates passed | totalViolations=0</code> và <code>pass 7 / fail 0</code>.</li>
  </ul>
</div>

<h3>7. 🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách A — Nối thông HTTP <code>ETag</code> / <code>If-Match</code> xuống <code>expectedVersion</code>:</strong> Bọc <code>WorkOrderApplicationService.addCalibrationTask()</code> bằng một handler HTTP mỏng gắn <code>ETag: "v&lt;version&gt;"</code>, trả <code>412 Precondition Failed</code> khi lệch <code>If-Match</code> và trả <code>409 Conflict</code> khi đụng độ đồng thời không gửi <code>If-Match</code> (nối thẳng <a href="/courses/api-design/learn?lessonSlug=api-5-4-dong-thoi">API Design 5.4</a> vào Aggregate Root).</li>
  <li><strong>Thử thách B — Viết Outbox Relay Worker chịu sập nguồn:</strong> Viết thêm bộ quét đọc dòng chưa gửi từ <code>maint_outbox</code>, đánh dấu <code>published_at</code>, và chứng minh rằng dù giết tiến trình ngay sau SQLite <code>COMMIT</code> (trước khi <code>AFTER_COMMIT</code> kịp chạy) thì <code>CalibrationWorkOrderApproved</code> vẫn được giao đầy đủ khi relay khởi động lại (nối thẳng sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3 Transactional Outbox &amp; Inbox</a>).</li>
  <li><strong>Thử thách C — Nâng cấp bộ kiểm toán lên AST (Abstract Syntax Tree — Cây cú pháp trừu tượng):</strong> Thay các biểu thức chính quy trong <code>lib/tactical-ddd-audit-core.ts</code> bằng kiểm tra AST hoặc luật ESLint tuỳ chỉnh để comment nhắc chữ <code>Object.assign</code> không bị báo oan trong khi setter đặt tên lách vẫn làm đỏ CI (nối sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3 Fitness Function</a>).</li>
</ul>

<h3>8. Ở công ty làm thế nào &amp; Phỏng vấn viên sẽ hỏi</h3>

<p><strong>Ở công ty (ví dụ đội backend tại FPT Software hoặc công ty sản phẩm cỡ vừa):</strong> DDD chiến thuật luôn được áp có chọn lọc — không bao giờ rập khuôn cho mọi API CRUD. Trong một sprint thật, Tech Lead chỉ mặt 1–2 Aggregate cốt lõi nơi tiền bạc, tồn kho hoặc quy định an toàn có thể gãy khi hai người bấm cùng lúc (như <code>CalibrationWorkOrder</code> hay sổ cái thanh toán), cấm setter công khai và repo bảng con trong thư mục đó, tắt <code>open-in-view=false</code> ở Spring Boot (hoặc cấm <code>include</code> tràn lan ở Prisma), rồi khoá ranh giới bằng ArchUnit hoặc script fitness trên CI để ngay cả PR đầu tiên của sinh viên OJT cũng nhận góp ý tự động chính xác thay vì tranh cãi cảm tính.</p>

<p><strong>Phỏng vấn viên sẽ hỏi (3 cấp độ):</strong></p>
<ol>
  <li><strong>Cấp Intern / OJT — "Vì sao em xoá <code>MaintenanceTaskLineRepository</code> thay vì cho controller chèn thẳng dòng hạng mục con cho nhanh?"</strong>
    <br><em>Trả lời mẫu:</em> Vì các bất biến như <code>MAX_TASK_LINES = 4</code>, <code>MAX_HV_TASKS = 2</code> và <code>budgetCap</code> nằm vắt ngang toàn bộ các dòng con của một <code>CalibrationWorkOrder</code>. Chèn thẳng vào bảng con đi vòng qua Aggregate Root và bỏ qua bước tăng cột <code>version</code> khoá lạc quan trên bảng cha, khiến hai request đồng thời phá hỏng tổng tiền một cách âm thầm.
    <br><em>Hỏi đào sâu "vì sao":</em> "Vậy màn hình danh sách hiển thị hàng trăm phiếu kèm số hạng mục làm sao tải nhanh nếu không nạp từng Aggregate?" → Dùng một Read Query đọc phẳng riêng (1 câu SQL <code>LEFT JOIN + GROUP BY</code> trả DTO chỉ đọc) — Repository chỉ phục vụ đường ghi giao dịch, không phải đường báo cáo.
    <br><em>Lỗi hay gặp:</em> Trả lời cứng nhắc "DDD cấm dùng SQL JOIN" — JOIN hoàn toàn hợp lệ trên đường đọc trong cùng một Bounded Context; thứ cần tránh là sửa bảng con đi vòng qua Aggregate Root.</li>
  <li><strong>Cấp Fresher / 1–2 năm — "Đội anh đã gắn <code>@Version</code> lên bảng cha <code>WorkOrder</code> rồi mà hai kỹ thuật viên bấm cùng lúc vẫn lọt 5 hạng mục (trần là 4). Tại sao bị vậy và sửa sao?"</strong>
    <br><em>Trả lời mẫu:</em> Với quan hệ hai chiều <code>@OneToMany(mappedBy = ...)</code> (bên con giữ khoá ngoại), hoặc khi chèn thẳng dòng con vào <code>maint_task_lines</code> qua repo bảng con hay SQL thuần, không có cột nào trên dòng cha bị sửa nên <code>version</code> của cha không đổi và cả hai giao dịch đều tưởng mình là người duy nhất (Hibernate chỉ tự tăng version cha khi collection thuộc quyền sở hữu của cha, ví dụ <code>@OneToMany</code> một chiều hoặc dùng bảng nối). Cách sửa là ép chạy <code>UPDATE maint_work_orders SET ..., version = version + 1 WHERE id = ? AND version = ?</code> trên mọi lần lưu Aggregate và truyền <code>expectedVersion</code> từ client thay vì nạp lại mù; bên JPA, <code>LockModeType.OPTIMISTIC_FORCE_INCREMENT</code> là cách ép tăng version cha chắc chắn, không phụ thuộc kiểu mapping.
    <br><em>Hỏi đào sâu "vì sao":</em> "Nếu một bảng nóng như bộ đếm tồn kho có hàng trăm request/giây cùng tranh nhau khiến khoá lạc quan phải thử lại liên tục thì sao?" → Chuyển riêng điểm nóng đó sang SQL điều kiện nguyên tử (<code>UPDATE ... WHERE available &gt;= ?</code> kiểm tra số dòng bị ảnh hưởng) hoặc khoá bi quan (<code>SELECT ... FOR UPDATE</code>), đánh đổi thêm thời gian chờ khoá lấy việc không lãng phí lượt thử lại.
    <br><em>Lỗi hay gặp:</em> Nạp lại bản mới nhất từ DB trong service rồi chép luôn <code>version</code> mới nhất đó để lưu — làm vô hiệu khoá lạc quan và ghi đè mất công sức của người thứ nhất (lost update).</li>
  <li><strong>Cấp Mid / Senior 3+ năm — "Aggregate của bạn phát ra <code>CalibrationWorkOrderApproved</code>. Vì sao không bắn sự kiện ngay trong <code>approve()</code>, và chuyện gì xảy ra nếu server sập ngay sau khi SQLite/PostgreSQL vừa commit?"</strong>
    <br><em>Trả lời mẫu:</em> Phát sớm trong Aggregate trói <code>domain/</code> vào hạ tầng, gây email ma khi giao dịch rollback, và để lỗi timeout SMTP kéo rollback nghiệp vụ hợp lệ. Thay vào đó, thu gom trong RAM rồi rút ra sau <code>save()</code>: dữ liệu cục bộ cần nguyên tử (audit + <code>maint_outbox</code>) ghi ở <code>BEFORE_COMMIT</code> chung giao dịch DB, còn tác dụng phụ ngoài chạy ở <code>AFTER_COMMIT</code> với consumer idempotent (<code>maint_processed_events</code>). Nếu server sập ngay sau <code>COMMIT</code> trước khi <code>AFTER_COMMIT</code> chạy xong, dòng đã nằm bền vững trong <code>maint_outbox</code> đảm bảo bộ quét relay sẽ giao lại không sót (Transactional Outbox, Chương 9).
    <br><em>Hỏi đào sâu "vì sao":</em> "Trong Spring Boot 3.2+, vì sao đặt <code>@Transactional</code> mặc định lên <code>@TransactionalEventListener(AFTER_COMMIT)</code> lại báo lỗi ngay lúc khởi động?" → Vì giao dịch chính đã commit xong rồi; Spring Framework 6.1+ chặn sẵn <code>REQUIRED</code> tại đó để không mất lệnh ghi âm thầm — bắt buộc phải mở giao dịch mới bằng <code>Propagation.REQUIRES_NEW</code> (hoặc dùng <code>@ApplicationModuleListener</code> của Spring Modulith).
    <br><em>Lỗi hay gặp:</em> Tưởng rằng chỉ dùng <code>AFTER_COMMIT</code> trong bộ nhớ là đã chống mất sự kiện khi sập tiến trình mà không cần bảng outbox bền vững.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>

<p>Đối chiếu bản <code>my-fix/</code> của bạn với hai đoạn cốt lõi trong <code>solution/</code> — phương thức <code>CalibrationWorkOrder.addTask()</code> bảo vệ trọn bộ bất biến và chốt khoá lạc quan bảo vệ bảng con trong <code>SqliteCalibrationWorkOrderRepository.save()</code>:</p>

<pre><code class="language-typescript">// solution/src/domain/calibration-work-order.ts (trích đoạn — bảo vệ bất biến + Collect-then-Dispatch)
addTask(taskId: string, title: string, quote: CalibrationCostQuote, requiresHighVoltageBench: boolean): void {
  if (this.status !== 'DRAFT') {
    throw new DomainRuleError('WORK_ORDER_LOCKED', &#96;Cannot add tasks when work order &#36;{this.id.value} is &#36;{this.status}.&#96;);
  }
  if (this.tasks.length &gt;= CalibrationWorkOrder.MAX_TASK_LINES) {
    throw new DomainRuleError('MAX_TASK_LINES_EXCEEDED', &#96;Work order &#36;{this.id.value} already has &#36;{CalibrationWorkOrder.MAX_TASK_LINES} tasks.&#96;);
  }
  if (requiresHighVoltageBench &amp;&amp; this.getHighVoltageTaskCount() &gt;= CalibrationWorkOrder.MAX_HV_TASKS) {
    throw new DomainRuleError('MAX_HV_TASKS_EXCEEDED', &#96;Work order &#36;{this.id.value} already reached MAX_HV_TASKS=&#36;{CalibrationWorkOrder.MAX_HV_TASKS}.&#96;);
  }
  const nextTotal = this.getTotalQuotedCost().add(quote.finalQuotedCost);
  if (nextTotal.exceeds(this.budgetCap)) {
    throw new DomainRuleError('BUDGET_CAP_EXCEEDED', &#96;Adding task pushes total &#36;{nextTotal.toString()} over cap &#36;{this.budgetCap.toString()}.&#96;);
  }
  this.tasks.push(new MaintenanceTaskLine(taskId, title, quote.finalQuotedCost, requiresHighVoltageBench, false));
}</code></pre>

<pre><code class="language-typescript">// solution/src/infrastructure/sqlite-work-order-persistence.ts (trích đoạn — ép tăng version cha khi ghi dòng con)
const updateResult = this.db
  .prepare(
    &#96;UPDATE maint_work_orders
     SET status = ?, version = version + 1
     WHERE id = ? AND version = ?&#96;,
  )
  .run(order.getStatus(), order.id.value, expectedVersion);

if (updateResult.changes === 0) {
  const actualRow = this.db
    .prepare('SELECT version FROM maint_work_orders WHERE id = ?')
    .get(order.id.value) as { version: number } | undefined;
  throw new OptimisticLockConflictError(order.id.value, expectedVersion, actualRow?.version ?? null);
}
this.replaceChildLines(order);</code></pre>

<p>Chạy cả ba lệnh kiểm chứng Node.js trên <code>solution/</code> (output thật đo trên máy soạn macOS arm64, Node v26.8.1 — thời gian chạy trên máy bạn sẽ khác):</p>

<pre><code class="language-bash">node chay/swarch-7-6-lab/01-audit-tactical-ddd-gate.ts solution</code></pre>

<div class="out">=== Chapter 7 Tactical DDD Gate Audit [solution] ===
[PASS] G1 — Entity &amp; Value Object Integrity (7.1) (violations=0)
[PASS] G2 — Aggregate Boundary &amp; Vernon's Rules (7.2) (violations=0)
[PASS] G3 — Repository, Domain Service, Factory &amp; Thin App Service (7.3) (violations=0)
[PASS] G4 — Phase-Aware Domain Events &amp; Idempotency (7.4) (violations=0)
[PASS] G5 — Rich Model, Child Optimistic Lock &amp; 1-SQL Read Query (7.5) (violations=0)
[PASS] G6 — Living ADR-0047 &amp; Executable Module Readiness (violations=0)
Summary: 6/6 gates passed | totalViolations=0</div>

<pre><code class="language-bash">node chay/swarch-7-6-lab/04-run-tactical-ddd-lab7.ts</code></pre>

<div class="out">=== Lab 7 Live Runtime Proof: Starter Vulnerabilities vs. Solution Tactical DDD ===
[STARTER-G1/G5] Float drift 0.1+0.2=0.30000000000000004 | MassAssignment status=APPROVED | tasks=0 | budgetCap=-999
[STARTER-G2/G3/G5] Child backdoor snuck tasks=5 (MAX=4) | totalCost=2250000 &gt; cap=1500000 | parentVersionStill=1
[STARTER-G4] Rollback error=DB_COMMIT_CRASH_AFTER_EAGER_EMIT | dbStatus=DRAFT | phantomEmailsSent=1 (LIVE_EMAIL:WO-20261207-0001:OSC-TEK-014)
[STARTER-G5-N+1] Loaded 8 orders -&gt; sqlExecuted=17 (1 + 2N) | connectionHeldDuringRender=true
[SOLUTION-G1] allocate(1000000,3)=[333334,333333,333333] | swapTechAsAsset=INVALID_ASSET_TAG | new600m=CALIBRATION_WINDOW_POLICY_VIOLATION | reconstitute600m=600min
[SOLUTION-G2/G3] Factory created v=1 tasks=2 total=1425000 VND | BOLA=FORBIDDEN_ACTOR | HVcap=MAX_HV_TASKS_EXCEEDED | budgetCap=BUDGET_CAP_EXCEEDED | freezeGuard=TypeError
[SOLUTION-G5-LOCK] TechA child add committed newVersion=2 tasks=3 total=1685000 | TechB stale v=1 blocked=OPTIMISTIC_LOCK_CONFLICT
[SOLUTION-G4-ROLLBACK] BEFORE_COMMIT error=AUDIT_DISK_FULL | status=DRAFT v=2 | rollbackTraced=1 | alertsSent=0
[SOLUTION-G4-COMMIT] Approved v=3 | assetStatus=IN_CALIBRATION | isolatedSmtpFailures=1 | replayResult=DUPLICATE_EVENT_IGNORED (syncCount=1)
[SOLUTION-LIFECYCLE] EarlyComplete=INCOMPLETE_TASKS | CertifiedComplete status=COMPLETED v=4 | assetStatus=READY_FOR_LAB | sandboxAlerts=1
[SOLUTION-G4-DEPTH] Infinite loop stopped by MAX_DISPATCH_DEPTH=5 -&gt; EVENT_DISPATCH_DEPTH_EXCEEDED
[SOLUTION-G5-READ] Loaded 8 orders -&gt; sqlExecuted=1 (vs 17 lazy) | connectionHeldDuringRender=false</div>

<pre><code class="language-bash">node --test chay/swarch-7-6-lab/02-lab7-verify.test.ts</code></pre>

<div class="out">✔ 1. Starter workspace fails all 6 Chapter 7 Tactical DDD gates (0/6) (3.400042ms)
✔ 2. Solution workspace passes all 6 Chapter 7 Tactical DDD gates (6/6, 0 violations) (2.737375ms)
✔ 3. Value Objects enforce immutability, exact VND allocation, and reconstitute() policy split (0.811333ms)
✔ 4. Child-line insertion forces parent version bump and blocks concurrent technician race (1.442458ms)
✔ 5. Transactional Event Bus ensures BEFORE_COMMIT atomicity, AFTER_COMMIT idempotency &amp; error isolation (1.032042ms)
✔ 6. Flat Read Query eliminates 1 + 2N lazy query storm (1 SQL vs 17 SQL for 8 orders) (1.079458ms)
✔ 7. CLI gate --fail-on-error exits 1 on starter and 0 on solution (real CI proof) (162.554208ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 273.765583</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/swarch-7-6-lab/01-audit-tactical-ddd-gate.ts starter</code> và ghi lại ít nhất một vi phạm ở mỗi cổng từ G1 tới G6.</li>
    <li>Chép <code>chay/swarch-7-6-lab/starter/</code> sang <code>chay/swarch-7-6-lab/my-fix/</code> rồi xử lý G1–G3 trước (Value Object đóng băng, <code>CalibrationWorkOrder</code> giàu hành vi, <code>CalibrationQuoteService</code>, <code>WorkOrderFactory</code>, xoá <code>task-line-repository.ts</code>). Chạy lại bộ kiểm toán trên <code>my-fix</code> để tận mắt thấy G1–G3 chuyển XANH trong khi G4–G6 còn ĐỎ.</li>
    <li>Bổ sung <code>domain-events.ts</code>, <code>transactional-event-bus.ts</code>, chốt khoá lạc quan bảng con + truy vấn đọc phẳng 1 SQL <code>SqliteWorkOrderBoardReadQuery</code> trong <code>sqlite-work-order-persistence.ts</code> và hoàn thiện <code>ADR-0047</code>.</li>
    <li>Cố tình phá một luật (ví dụ thêm lại <code>public setStatus()</code> vào <code>my-fix/src/domain/calibration-work-order.ts</code> hoặc bỏ <code>AND version = ?</code>), chạy <code>node chay/swarch-7-6-lab/01-audit-tactical-ddd-gate.ts my-fix --fail-on-error</code> để xác nhận mã thoát <code>1</code> trước khi hoàn tác.</li>
    <li>Chạy <code>node --test chay/swarch-7-6-lab/02-lab7-verify.test.ts</code> rồi mở repo đề tài cuối khoá của bạn để bắt đầu làm bộ sản phẩm <code>milestone-7</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-audit-tactical-ddd-gate.ts my-fix --fail-on-error</code> in <code>Summary: 6/6 gates passed | totalViolations=0</code> với mã thoát <code>0</code>, lượt cố tình phá luật thoát mã <code>1</code>, và <code>02-lab7-verify.test.ts</code> báo <code>pass 7 / fail 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Value Object (Đối tượng giá trị)</span><span class="v">Khái niệm miền bất biến, tự kiểm tra tính hợp lệ, xác định bằng chính giá trị thuộc tính (<code>AssetTag</code>, <code>RepairBudget</code>, <code>CalibrationWindow</code>) và so sánh theo cấu trúc.</span></div>
  <div class="kv"><span class="k">Aggregate Root (Gốc cụm nhất quán)</span><span class="v">Cánh cửa duy nhất (<code>CalibrationWorkOrder</code>) bảo vệ toàn bộ bất biến liên trường và dòng con trong một ranh giới giao dịch nhất quán.</span></div>
  <div class="kv"><span class="k">Reconstitution (Tái dựng từ CSDL — <code>reconstitute()</code>)</span><span class="v">Nạp lại Aggregate hoặc Value Object đã lưu từ DB bằng bất biến cấu trúc, không chạy lại chính sách tạo mới hay phát lại sự kiện lịch sử.</span></div>
  <div class="kv"><span class="k">Domain Service (Dịch vụ miền)</span><span class="v">Phép toán miền thuần không giữ trạng thái (<code>CalibrationQuoteService</code>) xử lý luật nhiều hệ số không thuộc tự nhiên về một Entity duy nhất.</span></div>
  <div class="kv"><span class="k">Collect-then-Dispatch (Thu gom rồi phát — <code>pullDomainEvents()</code>)</span><span class="v">Ghi nhận sự kiện miền thì quá khứ vào mảng riêng tư trong Aggregate và chỉ phát đi sau khi lệnh lưu DB đã chạy.</span></div>
  <div class="kv"><span class="k">Child-Forced Optimistic Lock (Khoá lạc quan ép tăng cho bảng con)</span><span class="v">Ép tăng <code>version</code> của Aggregate Root cha (<code>WHERE id = ? AND version = ?</code> / JPA <code>OPTIMISTIC_FORCE_INCREMENT</code>) mỗi khi thêm/sửa dòng con để đóng tranh chấp đồng thời.</span></div>
  <div class="kv"><span class="k">Flat Read Query (Truy vấn đọc phẳng)</span><span class="v">Truy vấn 1 câu SQL chuyên dụng trả DTO chỉ đọc cho màn hình danh sách, triệt tiêu cơn bão <code>1 + 2N</code> lazy loading mà không làm phình Repository đường ghi.</span></div>
  <div class="kv"><span class="k">Idempotent Inbox (Hộp thư đến chống trùng — <code>maint_processed_events</code>)</span><span class="v">Bảng khử trùng lặp theo khoá chính <code>(event_id, consumer_name)</code> đảm bảo phát lại sự kiện <code>AFTER_COMMIT</code> không bao giờ sửa dữ liệu hạ nguồn hai lần.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>DDD chiến thuật kết hợp 5 kỷ luật bên trong một Bounded Context cốt lõi — Value Object đóng băng (7.1), Aggregate giàu hành vi nhỏ gọn theo 4 quy tắc Vernon (7.2), Repository theo Aggregate Root + Domain Service thuần + Factory + Application Service mỏng (7.3), Domain Event thì quá khứ theo pha giao dịch (7.4) và khoá lạc quan bảo vệ bảng con + truy vấn đọc phẳng 1 SQL (7.5).</li>
  <li>Tách chính sách tạo mới (<code>CalibrationWindow.of()</code>) khỏi bất biến cấu trúc lúc nạp lại (<code>reconstitute()</code>) giúp dữ liệu lịch sử vẫn đọc được sạch sẽ ngay cả khi quy định nghiệp vụ siết chặt hơn theo thời gian.</li>
  <li>Ép tăng <code>version = version + 1 WHERE id = ? AND version = ?</code> trên bảng cha ở mọi lần chèn dòng con (tương đương <code>LockModeType.OPTIMISTIC_FORCE_INCREMENT</code> của JPA) chặn đứng hai kỹ thuật viên bấm đồng thời vượt trần <code>MAX_TASK_LINES = 4</code> hay <code>budgetCap</code>.</li>
  <li>Mẫu <code>pullDomainEvents()</code> giữ <code>domain/</code> sạch bóng SQL và event bus, đảm bảo audit/outbox ở <code>BEFORE_COMMIT</code> rollback nguyên tử, cô lập lỗi <code>AFTER_COMMIT</code> và chặn xử lý trùng nhờ <code>maint_processed_events</code>.</li>
  <li>Bước tiếp theo: tự kiểm tra kiến thức ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-7-quiz">Kiểm tra Chương 7 (7.7)</a>, rồi bước qua ranh giới giữa các Bounded Context ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Bài 8.1 — Bốn nghĩa của Event-Driven</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3 — Transactional Outbox &amp; Inbox</a> (theo dõi lộ trình <a href="/roadmap/software-architect">Software Architect</a> và <a href="/roadmap/backend">Backend</a>).</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (ADR Hub &amp; MADR)</span><span class="lc-sub">Mẫu chuẩn MADR và quy ước quản trị dùng để viết ADR-0047 và ADR Mốc dự án 7 cho đề tài của bạn.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (node:sqlite &amp; node:test)</span><span class="lc-sub">Tra cứu DatabaseSync và node:test tích hợp sẵn dùng để chạy trọn bộ bằng chứng Lab 7 không cần cài gói ngoài.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL (Concurrency Control)</span><span class="lc-sub">Cơ chế MVCC, khoá dòng và mức cô lập giao dịch làm nền cho khoá lạc quan và khoá bi quan ở môi trường production.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức ArchUnit</span><span class="lc-sub">Tự động hoá luật giữ package domain sạch bóng JPA/Spring và chặn repo bảng con ngay trong CI Java.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Trang chính thức Spring Modulith</span><span class="lc-sub">Cơ chế @ApplicationModuleListener (AFTER_COMMIT + REQUIRES_NEW + Event Publication Registry) tin cậy trên Spring Boot 3.x.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu Transactional Outbox</span><span class="lc-sub">Cách nâng cấp bảng maint_outbox ghi ở pha BEFORE_COMMIT của Lab 7 thành giao nhận sự kiện chống sập máy ở Chương 9.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/201701-event-driven.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler — What do you mean by "Event-Driven"? (2017)</span><span class="lc-sub">Cầu nối từ Domain Event nội bộ Chương 7 sang bốn kiểu kiến trúc hướng sự kiện ở Chương 8.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.7 — Chapter 7 quiz|||7.7 — Kiểm tra Chương 7",
      slug: "swarch-7-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 7: Entity vs. Value Object bất biến tự kiểm tra (7.1), Aggregate và 4 quy tắc Vernon (7.2), Repository theo Aggregate cùng Domain/Application Service và Factory (7.3), Domain Event thì quá khứ theo pha giao dịch và bẫy @TransactionalEventListener + REQUIRES_NEW (7.4), Mô hình thiếu máu vs. giàu hành vi, bẫy Lazy/OSIV N+1 và khoá lạc quan @Version ở bảng con (7.5), cùng tổng hợp 6 cổng Lab 7.6.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Quiz</span>
<h2>Verify your Chapter 7 Tactical DDD judgment on real domain invariants, locking, and events</h2>
<p class="lead">Eight scenario-based questions covering Lessons 7.1 through 7.6 in order, each built around short verbatim log excerpts from LabFlow AI demos rather than rote definitions. Aim for at least 7/8 to confirm you can model rich invariants, guard Aggregate boundaries, handle transactional domain events, and avoid ORM concurrency traps before moving on to Chapter 8.</p>

<div class="callout ok">
  <p><strong>Target score: 7/8 or higher.</strong> Every log excerpt is copied verbatim from the runnable Node.js/SQLite and OpenJDK 21 demo outputs of Lessons 7.1–7.6 (<code>chay/swarch-7-1-entity-vo</code> through <code>chay/swarch-7-6-lab</code>), paired with operational lessons from <code>cuongthai.com</code>. If you miss any question, jump straight back to its source lesson below before entering Chapter 8 (Event-Driven Architecture in Depth).</p>
  <p>↪ <strong>Review map (missed a question → revisit its lesson):</strong> Q1 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Lesson 7.1 (Entities, Immutable Value Objects &amp; Java record)</a> · Q2 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2 (Aggregates, Invariants &amp; Vernon's 4 Rules)</a> · Q3 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">Lesson 7.3 (Aggregate Repositories, Domain/App Services &amp; Factories)</a> · Q4–5 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Lesson 7.4 (Domain Events, Transaction Phases &amp; @TransactionalEventListener)</a> · Q6–7 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Lesson 7.5 (Anemic Model, Lazy/OSIV N+1 &amp; Child-Safe @Version)</a> · Q8 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-6-lab">Lab 7.6 (Six-Gate Tactical DDD Audit &amp; Milestone 7)</a>.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can distinguish identity-based Entities from structurally equal, immutable Value Objects (<code>Money</code> in integer minor units, <code>TimeSlot</code> separating structural checks in <code>reconstitute()</code> from creation policies in <code>of()</code>, embedded without extra tables) and base Entity <code>equals</code>/<code>hashCode</code> strictly on an immutable ID (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Lesson 7.1</a>).</li>
  <li>I can apply Vaughn Vernon's four Aggregate design rules: seal true invariants inside a small Aggregate Root, reference other Aggregates by ID only, commit one Aggregate per transaction, and synchronize other Aggregates eventually (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2</a>).</li>
  <li>I can restrict Repositories strictly to Aggregate Roots (zero child-table repositories) and split responsibilities cleanly across Value Objects, Aggregate Roots, DDD Factories, pure stateless Domain Services, and thin Application Services (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">Lesson 7.3</a>).</li>
  <li>I can model past-tense Domain Events with <code>Collect-then-Dispatch</code>, separate atomic <code>BEFORE_COMMIT</code> writes from isolated <code>AFTER_COMMIT</code> side effects (with replay deduplication), and configure Spring's <code>@TransactionalEventListener(AFTER_COMMIT)</code> so new DB writes actually commit (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Lesson 7.4</a>).</li>
  <li>I can replace Anemic Domain Models with encapsulated behavior on Core Aggregates, eliminate lazy N+1 SQL storms caused by keeping DB sessions open during HTTP rendering (<code>OSIV</code>), force parent <code>@Version</code> bumps on child-table writes, and pick atomic conditional SQL for simple hot counters (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Lesson 7.5</a>).</li>
  <li>I can remediate all six Tactical DDD gates (G1–G6) on LabFlow's <code>EquipmentMaintenance</code> context, prove invariants with runtime tests beyond static regex checks, and define scope limits in <code>ADR-0047</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-6-lab">Lab 7.6</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Check four boundaries before choosing an option.</strong> Many wrong answers look convenient on the surface; verify each option against these four checks instead of guessing:</p>
  <ul>
    <li><strong>Identity vs. value:</strong> Does this concept keep a stable ID across changes (Entity), or is it defined purely by its values and embedded with its owner (Value Object)?</li>
    <li><strong>Invariant boundary:</strong> Which object guards the business rule, can callers bypass it via child tables or direct references, and does one transaction touch only one Aggregate?</li>
    <li><strong>Transaction phase:</strong> Must this action roll back with the database transaction, or wait until after <code>COMMIT</code>—and if it writes again afterward, does it open a new transaction?</li>
    <li><strong>Version &amp; query ownership:</strong> Which table row actually checks and increments <code>version</code> during concurrent child writes, and are read-only lists separated from write Aggregates?</li>
  </ul>
</div>

<h3>Quick guide to log markers in this quiz</h3>
<table>
  <thead>
    <tr><th>Log marker / error code</th><th>What it reports in the excerpt</th></tr>
  </thead>
  <tbody>
    <tr><td><code>INVALID_SLOT_DURATION</code> / <code>reconstitute()</code></td><td>Value Object check rejecting a new booking outside creation policy while still loading valid historical DB rows.</td></tr>
    <tr><td><code>VERSION_CONFLICT</code> / <code>OPTIMISTIC_LOCK_CONFLICT</code></td><td>Concurrent write rejected because the database row's <code>version</code> changed after the caller loaded it.</td></tr>
    <tr><td><code>BACKDOOR_INSERT_SUCCEEDED</code> / <code>RULE_DRIFT</code> / <code>FORBIDDEN_ACTOR</code></td><td>Child-table insert bypassing Aggregate caps, two entry points quoting different prices, or caller ownership check (BOLA) blocking an unauthorized actor.</td></tr>
    <tr><td><code>SMTP_TIMEOUT_504</code> / <code>DUPLICATE_EVENT_IGNORED</code></td><td>External email server failure during event handling, and a replayed event safely ignored by the idempotent inbox table.</td></tr>
    <tr><td><code>MASS_ASSIGNMENT</code> / <code>LAZY_INITIALIZATION_EXCEPTION</code></td><td>Public setters letting callers overwrite protected state, or traversing an unloaded ORM association after the DB session closed.</td></tr>
  </tbody>
</table>

<h3>Chapter 7 recap map</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">7.1 · Primitives → VOs</span><span class="lz-t">Entities &amp; Value Objects</span><span class="lz-d">Identity vs. value equality, immutable <code>Money</code>/<code>TimeSlot</code>, <code>reconstitute()</code> vs. <code>of()</code>, and Java 21 <code>record</code> embeddables (<code>ADR-0042</code>).</span></div>
  <div class="lz-step"><span class="lz-k">7.2 · Invariants</span><span class="lz-t">Aggregates &amp; Vernon's 4 Rules</span><span class="lz-d">Sealed small Root (<code>LabBooking</code>), ID-only references, and 1 Aggregate per TX + eventual consistency (<code>ADR-0043</code>).</span></div>
  <div class="lz-step"><span class="lz-k">7.3 · Building Blocks</span><span class="lz-t">Repositories, Services &amp; Factories</span><span class="lz-d">1 Aggregate Root = 1 Repository (saving 2 tables atomically), pure Domain Services, DDD Factories, and thin Application Services (<code>ADR-0044</code>).</span></div>
  <div class="lz-step"><span class="lz-k">7.4 · Domain Events</span><span class="lz-t">Collect-then-Dispatch &amp; Phases</span><span class="lz-d">Past-tense frozen events, <code>BEFORE_COMMIT</code> vs. <code>AFTER_COMMIT</code>, replay inbox, and Spring <code>@TransactionalEventListener</code> + <code>REQUIRES_NEW</code> (<code>ADR-0045</code>).</span></div>
  <div class="lz-step"><span class="lz-k">7.5 · ORM Reality</span><span class="lz-t">Rich Model, OSIV &amp; @Version</span><span class="lz-d">Curing Anemic Models, cutting <code>1 + 2N</code> SQL with <code>OSIV=false</code> + 1-SQL Read Queries, forcing parent version bumps on child inserts, and atomic SQL for simple hot counters (<code>ADR-0046</code>).</span></div>
  <div class="lz-step"><span class="lz-k">7.6 · Lab 7</span><span class="lz-t">Six-gate audit &amp; Milestone 7</span><span class="lz-d">Clearing G1–G6 + 7 behavioral tests on <code>CalibrationWorkOrder</code> with <code>ADR-0047</code> before advancing to <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Chapter 8 (Event-Driven Architecture in Depth)</a>.</span></div>
</div>

<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Architecture Fitness Tests for Java</span><span class="lc-sub">Official documentation for automating Tactical DDD rules (pure domain packages, Aggregate boundaries, and persistence isolation) inside CI builds.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith — Event Publication Registry &amp; Module Listeners</span><span class="lc-sub">Official guide to <code>@ApplicationModuleListener</code> (combining <code>AFTER_COMMIT</code>, <code>REQUIRES_NEW</code>, and <code>@Async</code>) with durable event replay across crashes.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📮</span>
  <span class="lc-body"><span class="lc-title">Transactional Outbox Pattern — Chris Richardson</span><span class="lc-sub">Why recording events inside the same database transaction closes the crash window after <code>COMMIT</code> and bridges Chapter 7 to Chapters 8–9.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (ADR) Hub</span><span class="lc-sub">MADR templates and practices for documenting Tactical DDD trade-offs (<code>ADR-0042</code> through <code>ADR-0047</code>) with clear revisit triggers.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Kiểm tra</span>
<h2>Kiểm tra tư duy DDD chiến thuật Chương 7 qua bất biến miền, khoá đồng thời và sự kiện thật</h2>
<p class="lead">Tám câu hỏi tình huống phủ trọn các bài từ 7.1 đến 7.6 theo đúng thứ tự, mỗi câu trích gọn 4 dòng log nguyên văn từ các demo LabFlow AI thay vì hỏi định nghĩa suông. Mục tiêu đạt từ 7/8 để chắc chắn bạn thiết kế được mô hình giàu hành vi, giữ chặt ranh giới Aggregate, xử lý Domain Event theo pha giao dịch và né trọn các bẫy ORM trước khi sang Chương 8.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Mọi trích đoạn log đều chép nguyên văn từ output chạy thật trên Node.js/SQLite và OpenJDK 21 của Bài 7.1–7.6 (<code>chay/swarch-7-1-entity-vo</code> đến <code>chay/swarch-7-6-lab</code>), gắn cùng bài học vận hành từ <code>cuongthai.com</code>. Làm sai câu nào, bạn bấm thẳng vào bài tương ứng bên dưới để ôn kỹ trước khi bước sang Chương 8 (Kiến trúc hướng sự kiện chuyên sâu).</p>
  <p>↪ <strong>Bản đồ ôn lại (sai câu nào → ôn bài nào):</strong> Câu 1 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Bài 7.1 (Entity, Value Object bất biến &amp; Java record)</a> · Câu 2 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2 (Aggregate, bất biến &amp; 4 quy tắc Vernon)</a> · Câu 3 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">Bài 7.3 (Repository theo Aggregate, Domain/App Service &amp; Factory)</a> · Câu 4–5 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Bài 7.4 (Domain Event, pha giao dịch &amp; @TransactionalEventListener)</a> · Câu 6–7 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Bài 7.5 (Mô hình thiếu máu, bẫy Lazy/OSIV N+1 &amp; @Version bảng con)</a> · Câu 8 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-6-lab">Lab 7.6 (Kiểm toán 6 cổng DDD chiến thuật &amp; Mốc dự án 7)</a>.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi phân biệt rành mạch Entity (theo định danh) với Value Object bất biến (<code>Money</code> dùng số nguyên, <code>TimeSlot</code> tách kiểm tra cấu trúc ở <code>reconstitute()</code> khỏi chính sách tạo mới ở <code>of()</code>, nhúng thẳng thành cột không đẻ bảng thừa) và chỉ tính <code>equals</code>/<code>hashCode</code> của Entity theo ID bất biến (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Bài 7.1</a>).</li>
  <li>Tôi áp dụng đúng bốn quy tắc thiết kế Aggregate của Vaughn Vernon: đóng gói kín bất biến trong một Aggregate nhỏ, chỉ tham chiếu Aggregate khác bằng ID, mỗi giao dịch lưu 1 Aggregate và đồng bộ Aggregate khác theo nhất quán cuối cùng (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2</a>).</li>
  <li>Tôi chỉ tạo Repository cho Aggregate Root (không mở repository bảng con) và phân vai rành mạch giữa Value Object, Aggregate Root, DDD Factory, Domain Service thuần không trạng thái và Application Service mỏng (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-3-repository-service">Bài 7.3</a>).</li>
  <li>Tôi thiết kế được Domain Event thì quá khứ theo mẫu <code>Collect-then-Dispatch</code>, tách bạch ghi nguyên tử ở <code>BEFORE_COMMIT</code> với tác dụng phụ cô lập ở <code>AFTER_COMMIT</code> (kèm chống phát lại trùng), và cấu hình đúng <code>@TransactionalEventListener(AFTER_COMMIT)</code> bên Spring để ghi DB mới không bị rơi (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Bài 7.4</a>).</li>
  <li>Tôi thay Mô hình miền thiếu máu bằng hành vi đóng gói ở Aggregate Cốt lõi, diệt bão SQL N+1 do giữ phiên DB mở khi render HTTP (<code>OSIV</code>), ép tăng <code>@Version</code> bảng cha khi chèn dòng con và chọn Atomic Conditional SQL cho bộ đếm nóng đơn giản (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Bài 7.5</a>).</li>
  <li>Tôi sửa trọn 6 cổng DDD chiến thuật (G1–G6) trên ngữ cảnh <code>EquipmentMaintenance</code>, chứng minh hành vi bằng bộ test chạy thật bên cạnh bộ quét regex tĩnh, và chốt ranh giới áp dụng trong <code>ADR-0047</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-6-lab">Lab 7.6</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Kiểm tra bốn ranh giới trước khi chọn đáp án.</strong> Nhiều phương án sai thoạt nghe rất tiện tay; thay vì đoán mò, hãy soi từng lựa chọn qua bốn câu hỏi sau:</p>
  <ul>
    <li><strong>Định danh hay giá trị:</strong> Khái niệm này có cần giữ ID cố định xuyên suốt thay đổi (Entity), hay chỉ định nghĩa bằng giá trị và nhúng thẳng vào thực thể chủ (Value Object)?</li>
    <li><strong>Ranh giới bất biến:</strong> Đối tượng nào giữ luật nghiệp vụ, bên ngoài có đi vòng qua bảng con hay tham chiếu trực tiếp được không, và mỗi giao dịch có chỉ sửa đúng một Aggregate?</li>
    <li><strong>Pha giao dịch:</strong> Thao tác này cần hoàn tác cùng giao dịch CSDL hay phải chờ sau <code>COMMIT</code>—và nếu ghi thêm dữ liệu sau đó, nó có mở một giao dịch mới hay không?</li>
    <li><strong>Chủ sở hữu version &amp; truy vấn đọc:</strong> Dòng bảng nào thực sự kiểm tra và tăng cột <code>version</code> khi chèn dòng con đồng thời, và màn hình danh sách đọc có được tách khỏi Aggregate đường ghi?</li>
  </ul>
</div>

<h3>Bảng tra nhanh ký hiệu log trong bài</h3>
<table>
  <thead>
    <tr><th>Ký hiệu / mã lỗi trong log</th><th>Ý nghĩa trong trích đoạn</th></tr>
  </thead>
  <tbody>
    <tr><td><code>INVALID_SLOT_DURATION</code> / <code>reconstitute()</code></td><td>Chốt Value Object chặn tạo ca mới trái chính sách hiện hành nhưng vẫn nạp an toàn dữ liệu lịch sử hợp lệ từ DB.</td></tr>
    <tr><td><code>VERSION_CONFLICT</code> / <code>OPTIMISTIC_LOCK_CONFLICT</code></td><td>Lượt ghi đồng thời bị từ chối vì cột <code>version</code> trong DB đã đổi sau thời điểm người gọi nạp bản ghi.</td></tr>
    <tr><td><code>BACKDOOR_INSERT_SUCCEEDED</code> / <code>RULE_DRIFT</code> / <code>FORBIDDEN_ACTOR</code></td><td>Chèn thẳng bảng con làm vỡ trần Aggregate, hai kênh báo giá lệch nhau, hoặc chốt kiểm quyền chủ sở hữu (BOLA) chặn người gọi trái phép.</td></tr>
    <tr><td><code>SMTP_TIMEOUT_504</code> / <code>DUPLICATE_EVENT_IGNORED</code></td><td>Lỗi máy chủ email ngoài khi xử lý sự kiện, và sự kiện bị phát lại được bảng inbox chống trùng bỏ qua an toàn.</td></tr>
    <tr><td><code>MASS_ASSIGNMENT</code> / <code>LAZY_INITIALIZATION_EXCEPTION</code></td><td>Setter công khai để lọt ghi đè trạng thái cấm, hoặc chấm qua quan hệ ORM chưa nạp sau khi phiên DB đã đóng.</td></tr>
  </tbody>
</table>

<h3>Mạch kiến thức Chương 7</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">7.1 · Giá trị &amp; Định danh</span><span class="lz-t">Entity &amp; Value Object</span><span class="lz-d">Bình đẳng định danh vs. giá trị, <code>Money</code>/<code>TimeSlot</code> bất biến, <code>reconstitute()</code> vs. <code>of()</code>, và Java 21 <code>record</code> embeddable (<code>ADR-0042</code>).</span></div>
  <div class="lz-step"><span class="lz-k">7.2 · Bất biến</span><span class="lz-t">Aggregate &amp; 4 quy tắc Vernon</span><span class="lz-d">Root nhỏ đóng gói kín (<code>LabBooking</code>), tham chiếu bằng ID, và 1 Aggregate mỗi TX + nhất quán cuối cùng (<code>ADR-0043</code>).</span></div>
  <div class="lz-step"><span class="lz-k">7.3 · Khối xây dựng</span><span class="lz-t">Repository, Service &amp; Factory</span><span class="lz-d">1 Aggregate Root = 1 Repository (ghi nguyên tử 2 bảng), Domain Service thuần, DDD Factory và Application Service mỏng (<code>ADR-0044</code>).</span></div>
  <div class="lz-step"><span class="lz-k">7.4 · Sự kiện miền</span><span class="lz-t">Collect-then-Dispatch &amp; Pha TX</span><span class="lz-d">Sự kiện quá khứ bất biến, <code>BEFORE_COMMIT</code> vs. <code>AFTER_COMMIT</code>, bảng inbox chống trùng, và Spring <code>@TransactionalEventListener</code> + <code>REQUIRES_NEW</code> (<code>ADR-0045</code>).</span></div>
  <div class="lz-step"><span class="lz-k">7.5 · Thực tế ORM</span><span class="lz-t">Mô hình giàu, OSIV &amp; @Version</span><span class="lz-d">Chữa Mô hình thiếu máu, cắt bão SQL <code>1 + 2N</code> bằng <code>OSIV=false</code> + 1-SQL Read Query, ép tăng <code>version</code> bảng cha khi chèn con và Atomic SQL cho bộ đếm nóng đơn giản (<code>ADR-0046</code>).</span></div>
  <div class="lz-step"><span class="lz-k">7.6 · Lab 7</span><span class="lz-t">Kiểm toán 6 cổng &amp; Mốc 7</span><span class="lz-d">Vượt trọn G1–G6 + 7 test hành vi trên <code>CalibrationWorkOrder</code> kèm <code>ADR-0047</code> trước khi sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Chương 8 (Kiến trúc hướng sự kiện chuyên sâu)</a>.</span></div>
</div>

<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Kiểm thử kiến trúc tự động cho Java</span><span class="lc-sub">Tài liệu chính thức về viết fitness function kiểm tra ranh giới gói miền thuần, luật Aggregate và cô lập tầng lưu trữ ngay trong CI.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith — Event Publication Registry &amp; Module Listeners</span><span class="lc-sub">Hướng dẫn chính thức về <code>@ApplicationModuleListener</code> (gom sẵn <code>AFTER_COMMIT</code>, <code>REQUIRES_NEW</code>, <code>@Async</code>) kèm sổ phát sự kiện bền vững khi sập tiến trình.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📮</span>
  <span class="lc-body"><span class="lc-title">Mẫu Transactional Outbox — Chris Richardson</span><span class="lc-sub">Lý do ghi sự kiện trong cùng giao dịch CSDL giúp bịt cửa sổ mất sự kiện sau <code>COMMIT</code>, nối trực tiếp Chương 7 sang Chương 8–9.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (ADR) Hub</span><span class="lc-sub">Mẫu MADR và quy ước ghi lại các đánh đổi DDD chiến thuật (<code>ADR-0042</code> đến <code>ADR-0047</code>) kèm ngưỡng xem xét lại rõ ràng.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Lesson 7.1 demo logs (chay/swarch-7-1-entity-vo) show how Entity LabBooking and Value Objects TimeSlot/Money behave:\n[SQLITE-SCHEMA] tables=lab_bookings (VOs embedded as columns, 0 extra VO tables)\n[POLICY-VS-RECONSTITUTE] New 300m slot blocked -> [INVALID_SLOT_DURATION] timeSlot: Lab slot duration must be 30-240 min, received 300 min\n[POLICY-VS-RECONSTITUTE] Historical DB row loaded via reconstitute() -> id=BKG-20261015-0009 duration=300m slot=[2026-10-15 08:00+07 -> 2026-10-15 13:00+07)\n[JAVA21-ENTITY-SET] containsAfterReschedule=true | state=LabBooking{id=BKG-20261210-0001, room=BE-L301, deposit=100000 VND}\nWhich design choice correctly models Entities and Value Objects here?|||Log chạy demo Bài 7.1 (chay/swarch-7-1-entity-vo) cho thấy hành vi của Entity LabBooking và các Value Object TimeSlot/Money:\n[SQLITE-SCHEMA] tables=lab_bookings (VOs embedded as columns, 0 extra VO tables)\n[POLICY-VS-RECONSTITUTE] New 300m slot blocked -> [INVALID_SLOT_DURATION] timeSlot: Lab slot duration must be 30-240 min, received 300 min\n[POLICY-VS-RECONSTITUTE] Historical DB row loaded via reconstitute() -> id=BKG-20261015-0009 duration=300m slot=[2026-10-15 08:00+07 -> 2026-10-15 13:00+07)\n[JAVA21-ENTITY-SET] containsAfterReschedule=true | state=LabBooking{id=BKG-20261210-0001, room=BE-L301, deposit=100000 VND}\nThiết kế nào mô hình hoá ĐÚNG Entity và Value Object trong tình huống này?",
            "options": [
              "Split each Value Object into its own SQL table and enforce today's 30-240 min rule inside reconstitute()|||Tách mỗi Value Object thành một bảng SQL riêng và chạy lại quy tắc 30-240 phút ngay trong reconstitute()",
              "Compare LabBooking equality on id, room, and deposit (e.g. Lombok @Data) so every state change alters its hash|||So sánh bằng cho Entity LabBooking trên cả id, room và deposit (như Lombok @Data) để mỗi lần đổi dữ liệu sẽ đổi hash",
              "Embed immutable VOs as columns, keep creation policy in of() vs. structure in reconstitute(), and base Entity identity only on id|||Nhúng VO bất biến thành cột, tách chính sách tạo mới ở of() khỏi reconstitute(), và chỉ tính định danh Entity theo id",
              "Use TypeScript Branded Types instead of runtime VO classes so JSON payloads skip constructor checks with zero cost|||Dùng TypeScript Branded Type thay lớp VO lúc chạy để JSON đầu vào đi thẳng vào hàm miền không cần constructor kiểm tra"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 7.1 / ADR-0042): Value Objects have no independent lifecycle, so they embed directly as columns on lab_bookings (Hibernate 6.2+ supports Java record as @Embeddable, and Jakarta Persistence 3.2 (2024) standardized this). Separating creation policy (30-240 min in of()) from structural validity (start < end in reconstitute()) lets legacy 300-minute rows load safely. Entities keep identity over time, so computing equals()/hashCode() solely on immutable bookingId keeps LabBooking findable in a HashSet after reschedule(). Everyday analogy: two 50,000 VND banknotes are interchangeable (Value Objects), whereas a flight ticket keeps the same ticket ID even when the boarding gate changes; tightening next month's booking hours must never crash reading last month's archived receipts.\n- Option A is wrong: splitting VOs into extra SQL tables creates pointless JOINs, and running today's creation policy inside reconstitute() crashes reads on valid historical rows whenever business rules tighten.\n- Option B is wrong: including mutable fields (room, deposit) in equals()/hashCode() makes a rescheduled LabBooking vanish from HashSet/HashMap lookups and breaks JPA identity.\n- Option D is wrong: TypeScript types are erased at runtime, so untrusted JSON inputs (such as negative deposits or swapped IDs) slip straight into domain logic without validation.|||Đáp án C đúng (Bài 7.1 / ADR-0042): Value Object không có vòng đời riêng nên được nhúng thẳng thành cột ngay trong bảng lab_bookings (Hibernate 6.2+ hỗ trợ record làm @Embeddable, và Jakarta Persistence 3.2 (2024) đã chuẩn hoá điều này). Việc tách chính sách tạo mới (30-240 phút ở of()) khỏi bất biến cấu trúc (start < end ở reconstitute()) giúp các dòng lịch sử 300 phút vẫn nạp lên an toàn. Entity giữ định danh xuyên vòng đời nên chỉ tính equals()/hashCode() trên bookingId bất biến để LabBooking không bị mất dấu trong HashSet sau khi reschedule(). Ví dụ đời thường: hai tờ 50.000 đồng hoàn toàn thay thế nhau được (Value Object), còn vé máy bay vẫn giữ nguyên mã vé dù đổi cổng ra; việc siết khung giờ đặt phòng tháng tới không được phép làm lỗi khi mở lại hoá đơn tháng trước.\n- Phương án A sai: tách VO ra nhiều bảng SQL gây JOIN thừa, và áp chính sách tạo mới hiện tại vào reconstitute() sẽ làm sập chức năng đọc lịch sử mỗi khi quy định đổi.\n- Phương án B sai: đưa các trường thay đổi được (room, deposit) vào equals()/hashCode() khiến đối tượng LabBooking biến mất khỏi HashSet/HashMap sau khi đổi lịch và làm hỏng định danh JPA.\n- Phương án D sai: kiểu TypeScript bị xoá sạch lúc chạy nên dữ liệu JSON chưa kiểm soát (tiền cọc âm, tráo mã phòng với mã sinh viên) vẫn lọt thẳng vào miền."
          },
          {
            "question": "Lesson 7.2 demo logs (chay/swarch-7-2-aggregate) contrast FatLabRoom (holding 500 bookings) against small LabBooking and EquipmentStock Aggregates:\nReq A (confirm MON #0001): COMMITTED | FatLabRoom version=11\nReq B (cancel FRI #0002): VERSION_CONFLICT (expected=10, actual=11) -- unrelated write blocked!\nTx 1 committed (LabBooking ONLY): bookingVersion=3 | status=CONFIRMED | EQ-OSC-01 reservedUnits=0 (not yet updated)\nTx 2 committed (EquipmentStock ONLY): asset=EQ-OSC-01 | outcome=RESERVED | reserved=2/5 | version=2\nWhich design follows Vaughn Vernon's four Aggregate rules here?|||Log chạy demo Bài 7.2 (chay/swarch-7-2-aggregate) đối chiếu FatLabRoom (ôm 500 phiếu đặt) với hai Aggregate nhỏ LabBooking và EquipmentStock:\nReq A (confirm MON #0001): COMMITTED | FatLabRoom version=11\nReq B (cancel FRI #0002): VERSION_CONFLICT (expected=10, actual=11) -- unrelated write blocked!\nTx 1 committed (LabBooking ONLY): bookingVersion=3 | status=CONFIRMED | EQ-OSC-01 reservedUnits=0 (not yet updated)\nTx 2 committed (EquipmentStock ONLY): asset=EQ-OSC-01 | outcome=RESERVED | reserved=2/5 | version=2\nThiết kế nào tuân thủ ĐÚNG bốn quy tắc Aggregate của Vaughn Vernon trong tình huống này?",
            "options": [
              "Keep LabBooking small and sealed with ID-only links, commit one Aggregate per TX, and sync EquipmentStock eventually|||Giữ LabBooking nhỏ và đóng gói kín với tham chiếu bằng ID, lưu 1 Aggregate mỗi giao dịch rồi đồng bộ EquipmentStock sau",
              "Keep all 500 bookings inside FatLabRoom to check room overlaps in memory and retry Req B whenever version conflicts happen|||Giữ nguyên 500 phiếu trong FatLabRoom để kiểm trùng giờ ngay trong RAM và cứ thử lại Req B mỗi khi đụng phiên bản",
              "Split LabBooking and EquipmentStock apart, but save both inside one SQL transaction so stock never lags behind booking|||Tách LabBooking và EquipmentStock ra hai Aggregate nhỏ nhưng vẫn lưu cả hai trong một giao dịch SQL để kho không trễ nhịp",
              "Link LabBooking directly to StudentAggregate and expose public lines[] so controllers can insert equipment items directly|||Cho LabBooking giữ tham chiếu trực tiếp tới StudentAggregate và mở public lines[] để controller tự thêm dòng thiết bị"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 7.2 / ADR-0043): Shrinking FatLabRoom into individual sealed LabBooking Roots eliminates false contention, ID-only links prevent graph bloat, and saving one Aggregate per transaction with idempotent eventual stock sync fulfills all four of Vernon's rules (while room-overlap checks live in a day-sliced RoomDaySchedule or a PostgreSQL range-overlap constraint EXCLUDE USING gist). Everyday analogy: stuffing 500 bookings into FatLabRoom is like locking an entire library building just to check out one book — someone cancelling a Friday booking gets rejected only because someone else confirmed a Monday booking. Locking only the individual loan slip and updating shelf counts asynchronously removes that pile-up.\n- Option B is wrong: loading 500 bookings per request wastes RAM and triggers constant version-conflict retries between completely unrelated days under real traffic.\n- Option C is wrong: updating two Aggregates in one transaction breaks Vernon's Rule 4, risks database deadlocks when two requests lock booking and stock in opposite orders, and collapses if EquipmentStock moves to another service.\n- Option D is wrong: direct cross-aggregate object references drag unrelated state into memory, and a public lines[] array lets callers bypass the 5-unit and deposit caps behind the Root's back.|||Đáp án A đúng (Bài 7.2 / ADR-0043): Thu gọn FatLabRoom xuống từng LabBooking Root nhỏ đóng gói kín xoá sạch xung đột giả, chỉ nối bằng ID giúp tránh phình đồ thị đối tượng, và lưu 1 Aggregate mỗi giao dịch kèm đồng bộ kho idempotent sau đó đáp ứng trọn 4 quy tắc Vernon (còn kiểm trùng giờ phòng xử lý bằng RoomDaySchedule theo ngày hoặc ràng buộc cấm trùng khoảng giờ của PostgreSQL là EXCLUDE USING gist). Ví dụ đời thường: nhét 500 phiếu vào FatLabRoom giống như khoá cửa cả toà nhà thư viện chỉ để mượn một cuốn sách — người huỷ lịch Thứ Sáu bị chặn chỉ vì người khác đang xác nhận lịch Thứ Hai. Chỉ khoá đúng phiếu mượn riêng lẻ rồi cập nhật sổ kho sau đó giúp hai việc chạy song song trơn tru.\n- Phương án B sai: nạp 500 phiếu cho mỗi yêu cầu gây tốn bộ nhớ và đụng khoá liên tục giữa các ngày không hề liên quan khi nhiều người dùng cùng lúc.\n- Phương án C sai: sửa hai Aggregate trong cùng một giao dịch vi phạm Luật 4 của Vernon, dễ gây deadlock khi hai yêu cầu khoá phiếu và kho theo thứ tự ngược nhau, và gãy ngay nếu tách dịch vụ.\n- Phương án D sai: tham chiếu đối tượng trực tiếp kéo dữ liệu ngoài biên vào RAM, còn mở public lines[] cho phép bên ngoài chèn thiết bị vượt trần 5 món mà không qua kiểm soát của Root."
          },
          {
            "question": "Lesson 7.3 demo logs (chay/swarch-7-3-repository-service) compare a table-per-repository design against Tactical DDD when one LabBooking spans two SQL tables (lab_bookings + lab_booking_lines):\n[BACKDOOR_INSERT_SUCCEEDED] booking=BKG-20261206-0001 | status=CONFIRMED | totalUnits=6 (cap=5 BROKEN!) | paid=500000 VND (deposit NOT recalculated!)\n[RULE_DRIFT] Web FatService quoted=600000 VND | CLI FatService quoted=300000 VND (silent 300,000 VND leak!)\n[BLOCKED_BY_APP_SERVICE_AUTHZ] FORBIDDEN_ACTOR: Actor SE180101 is not allowed to book for SE180412\n[SAVED_AGGREGATE] id=BKG-20261215-0001 | version=1 | required=550000 VND | sql_tables: lab_bookings=1, lab_booking_lines=2\nWhich responsibility split fixes both the child-table backdoor and Web/CLI pricing drift?|||Log chạy demo Bài 7.3 (chay/swarch-7-3-repository-service) đối chiếu kiểu tạo repository theo từng bảng với DDD chiến thuật khi một LabBooking lưu xuống hai bảng SQL (lab_bookings + lab_booking_lines):\n[BACKDOOR_INSERT_SUCCEEDED] booking=BKG-20261206-0001 | status=CONFIRMED | totalUnits=6 (cap=5 BROKEN!) | paid=500000 VND (deposit NOT recalculated!)\n[RULE_DRIFT] Web FatService quoted=600000 VND | CLI FatService quoted=300000 VND (silent 300,000 VND leak!)\n[BLOCKED_BY_APP_SERVICE_AUTHZ] FORBIDDEN_ACTOR: Actor SE180101 is not allowed to book for SE180412\n[SAVED_AGGREGATE] id=BKG-20261215-0001 | version=1 | required=550000 VND | sql_tables: lab_bookings=1, lab_booking_lines=2\nCách phân vai nào chặn ĐÚNG cả cửa hậu bảng con lẫn lỗi lệch giá giữa Web và CLI?",
            "options": [
              "Create a generic repository for each SQL table (including BookingLineRepository) and place pricing formulas in the Application Service|||Tạo repository dùng chung cho từng bảng SQL (kể cả BookingLineRepository) và đặt công thức tính giá trong Application Service",
              "Manage DB transactions and emails inside LabBookingRepository.save(), and inject the DB client into the Domain Service|||Quản lý giao dịch DB và gửi email ngay trong LabBookingRepository.save(), đồng thời tiêm DB client vào Domain Service",
              "Load full LabBooking Aggregates for dashboard lists and place caller ownership checks (BOLA) inside the Aggregate Root|||Nạp trọn Aggregate LabBooking cho mọi bảng danh sách dashboard và đưa bước kiểm quyền sở hữu tài nguyên (BOLA) vào Aggregate Root",
              "Expose Repositories only per Aggregate Root (saving both tables), put shared pricing in a pure Domain Service, and keep authz/TX in Application Service|||Chỉ mở Repository theo Aggregate Root (lưu gọn 2 bảng), đặt luật giá dùng chung ở Domain Service thuần, giữ phân quyền và TX ở Application Service"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 7.3 / ADR-0044): A DDD Repository exists strictly per Aggregate Root — saving both lab_bookings and lab_booking_lines atomically with zero child-table repository. Shared multi-concept pricing and safety rules belong in a pure stateless Domain Service (one source of truth for Web and CLI), template assembly in a DDD Factory, and caller ownership authorization (BOLA — verifying the caller owns the target resource), transactions, and flat Read Queries in the thin Application Service. Everyday analogy: a BookingLineRepository is like letting a warehouse clerk slip extra items straight into a sealed parcel behind the cashier's back (breaking the 5-unit cap without updating the bill), while copy-pasting discount rules into Web and CLI controllers is like hanging two conflicting price boards at two checkout desks.\n- Option A is wrong: a child-table BookingLineRepository re-opens the exact backdoor that broke the 5-unit cap, and embedding pricing in Application Services causes rule drift across entry points.\n- Option B is wrong: a Repository should only load/save Aggregates (never own transaction boundaries or send emails), and injecting a DB client into a Domain Service couples pure business rules to database infrastructure.\n- Option C is wrong: hydrating full Aggregates for read-only dashboards wastes RAM and queries (use a flat Read Query DTO), and verifying whether actor SE180101 may book for SE180412 is a use-case security check belonging in the Application Service, not an entity invariant.|||Đáp án D đúng (Bài 7.3 / ADR-0044): Repository trong DDD chỉ tồn tại cho từng Aggregate Root — ghi nguyên tử cả lab_bookings lẫn lab_booking_lines mà không mở repository bảng con. Quy tắc tính giá và an toàn dùng chung nằm ở Domain Service thuần không trạng thái (một nguồn sự thật duy nhất cho cả Web lẫn CLI), bước lắp ráp từ mẫu đặt ở DDD Factory, còn Application Service mỏng giữ bước kiểm quyền sở hữu tài nguyên (BOLA — xác nhận người gọi đúng chủ sở hữu), ranh giới giao dịch và Read Query phẳng. Ví dụ đời thường: mở BookingLineRepository giống như cho nhân viên kho tự nhét thêm hàng vào kiện đã niêm phong sau lưng thu ngân (vỡ trần 5 món mà tiền cọc không đổi), còn chép luật giảm giá vào từng controller Web và CLI giống như treo hai bảng giá lệch nhau ở hai quầy tính tiền.\n- Phương án A sai: BookingLineRepository mở lại đúng cửa hậu phá vỡ trần 5 thiết bị, còn nhét công thức giá vào Application Service dễ sinh lệch luật giữa các kênh gọi.\n- Phương án B sai: Repository chỉ có nhiệm vụ nạp và lưu Aggregate (không ôm giao dịch hay gửi email), còn tiêm DB client vào Domain Service làm luật nghiệp vụ thuần dính chặt vào hạ tầng CSDL.\n- Phương án C sai: nạp trọn Aggregate chỉ để vẽ bảng danh sách gây lãng phí RAM và câu SQL (nên dùng Read Query DTO phẳng), còn kiểm tra actor SE180101 có quyền đặt hộ SE180412 không là kiểm quyền use case thuộc Application Service, không phải bất biến của thực thể."
          },
          {
            "question": "Lesson 7.4 demo logs (chay/swarch-7-4-domain-event) compare eager EventEmitter calls inside LabBooking.confirm() against Collect-then-Dispatch with transaction phases:\n[A1] DB status=DRAFT | sentEmails=1 (QR_EMAIL:BKG-20261216-0001->SE180412) -> GHOST EMAIL BUG!\n[A2] SMTP crashed TX: SMTP_TIMEOUT_504 -> DB rolled back to DRAFT\n[B2] DB status=CONFIRMED | stockReservations=RESERVE:BKG-20261216-0002:items=1 | sentEmails=0 | isolatedFailures=1 (EmailQrListener: SMTP_TIMEOUT_504)\nReplay #1=DUPLICATE_EVENT_IGNORED | Replay #2=DUPLICATE_EVENT_IGNORED | stockReserved=2/5 (unchanged!) | processedRows=1\nWhich design prevents ghost emails, isolates SMTP failures, and guards against duplicate replays?|||Log chạy demo Bài 7.4 (chay/swarch-7-4-domain-event) so sánh việc phát EventEmitter sớm trong LabBooking.confirm() với mẫu Collect-then-Dispatch theo pha giao dịch:\n[A1] DB status=DRAFT | sentEmails=1 (QR_EMAIL:BKG-20261216-0001->SE180412) -> GHOST EMAIL BUG!\n[A2] SMTP crashed TX: SMTP_TIMEOUT_504 -> DB rolled back to DRAFT\n[B2] DB status=CONFIRMED | stockReservations=RESERVE:BKG-20261216-0002:items=1 | sentEmails=0 | isolatedFailures=1 (EmailQrListener: SMTP_TIMEOUT_504)\nReplay #1=DUPLICATE_EVENT_IGNORED | Replay #2=DUPLICATE_EVENT_IGNORED | stockReserved=2/5 (unchanged!) | processedRows=1\nThiết kế nào chặn được email ma, cô lập lỗi SMTP và chống xử lý trùng khi sự kiện bị phát lại?",
            "options": [
              "Emit imperative events like SendBookingEmail inside LabBooking.confirm() wrapped in try/catch so SMTP errors cannot abort the transaction|||Phát sự kiện mệnh lệnh như SendBookingEmail ngay trong LabBooking.confirm() bọc try/catch để lỗi SMTP không làm hỏng giao dịch",
              "Record frozen past-tense events in the Aggregate, write audit/outbox in BEFORE_COMMIT, and run isolated AFTER_COMMIT handlers with processed_events deduplication|||Ghi sự kiện thì quá khứ đóng băng trong Aggregate, ghi audit/outbox ở BEFORE_COMMIT và chạy handler cô lập ở AFTER_COMMIT kèm bảng processed_events chống trùng",
              "Send external SMTP emails inside BEFORE_COMMIT alongside SQL audit writes so slow mail servers automatically roll back the booking|||Gửi email SMTP ra ngoài ngay trong pha BEFORE_COMMIT cùng lúc ghi audit SQL để máy chủ thư lỗi sẽ tự hoàn tác phiếu đặt",
              "Publish the raw internal LabBooking entity directly to Kafka in AFTER_COMMIT so downstream teams skip mapping to an Integration Event|||Đẩy thẳng đối tượng nội bộ LabBooking lên Kafka ở pha AFTER_COMMIT để các đội hạ nguồn khỏi cần dịch sang Integration Event"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lesson 7.4 / ADR-0045): Collecting immutable past-tense events (LabBookingConfirmed) inside the Aggregate and pulling them after save keeps the domain pure. Writing audit/outbox rows in BEFORE_COMMIT ensures atomicity (and covers process crashes after COMMIT via Outbox in Lesson 9.3), while isolated AFTER_COMMIT listeners prevent SMTP outages from undoing confirmed bookings and use processed_events to ignore duplicate replays. Everyday analogy: firing an email before DB commit is like texting a customer \"Payment confirmed!\" before their bank card finishes clearing (causing a ghost receipt if the card declines), whereas putting SMTP inside BEFORE_COMMIT is like voiding a paid grocery purchase just because the paper receipt printer jammed.\n- Option A is wrong: emitting inside confirm() still sends ghost emails whenever the subsequent DB commit fails (bug [A1]), and imperative names like SendBookingEmail couple the domain to one specific downstream action.\n- Option C is wrong: calling a slow external SMTP server inside BEFORE_COMMIT holds database locks open (risking request timeouts) and rolls back valid bookings whenever email delivery fails (bug [A2]).\n- Option D is wrong: publishing raw internal entity structures onto Kafka leaks private fields/PII across Bounded Contexts so every internal refactor breaks downstream consumers.|||Đáp án B đúng (Bài 7.4 / ADR-0045): Ghi nhận sự kiện bất biến ở thì quá khứ (LabBookingConfirmed) ngay trong Aggregate rồi mới rút ra phát sau khi lưu giúp miền giữ thuần. Ghi audit/outbox ở pha BEFORE_COMMIT bảo đảm nguyên tử (và bịt cửa sổ mất sự kiện nếu tiến trình sập ngay sau COMMIT nhờ Outbox ở Bài 9.3), còn handler cô lập ở AFTER_COMMIT ngăn lỗi SMTP làm hỏng phiếu đã chốt và dùng bảng processed_events chặn phát lại trùng. Ví dụ đời thường: phát email trước khi DB commit giống như nhắn tin \"Thanh toán thành công!\" cho khách trước khi thẻ ngân hàng trừ tiền xong (thẻ từ chối là sinh biên nhận ma), còn đặt SMTP trong BEFORE_COMMIT giống như huỷ luôn giỏ hàng khách đã trả tiền chỉ vì máy in hoá đơn kẹt giấy.\n- Phương án A sai: phát sự kiện ngay trong confirm() vẫn sinh email ma mỗi khi DB commit thất bại ở bước sau (lỗi [A1]), và tên mệnh lệnh như SendBookingEmail trói chặt miền vào một hành động cụ thể.\n- Phương án C sai: gọi máy chủ SMTP bên ngoài trong BEFORE_COMMIT vừa ghim khoá CSDL lâu (dễ gây quá thời gian chờ) vừa làm lỗi mạng email kéo rollback hỏng cả phiếu đặt hợp lệ (lỗi [A2]).\n- Phương án D sai: đẩy nguyên cấu trúc Entity nội bộ lên Kafka làm lộ chi tiết bảng và dữ liệu nhạy cảm xuyên Bounded Context, khiến mỗi lần đổi mô hình nội bộ đều làm vỡ các dịch vụ hạ nguồn."
          },
          {
            "question": "Lesson 7.4's OpenJDK 21 simulation (chay/swarch-7-4-domain-event/05-JavaDomainEventDemo.java) models Spring's @TransactionalEventListener(phase = AFTER_COMMIT) saving EquipmentStock:\nRUN1_COMMITTED_WRITES=[BOOKING_CONFIRMED:CONFIRMED, AUDIT:EVT-JAVA-001, STOCK_REQUIRES_NEW:BKG-20261216-0001]\nRUN1_DROPPED_REQUIRED_WRITES=[STOCK_BUGGY_REQUIRED:BKG-20261216-0001]\nRUN2_CAUGHT=SQL_COMMIT_FAILED\nRUN2_ROLLBACK_NOTICES=[ROLLED_BACK:BKG-20261216-0002]\nWhy was STOCK_BUGGY_REQUIRED silently dropped, and what is the right fix in Spring Boot 3.2+ (Spring Framework 6.1+)?|||Bản mô phỏng OpenJDK 21 ở Bài 7.4 (chay/swarch-7-4-domain-event/05-JavaDomainEventDemo.java) minh hoạ @TransactionalEventListener(phase = AFTER_COMMIT) của Spring khi lưu EquipmentStock:\nRUN1_COMMITTED_WRITES=[BOOKING_CONFIRMED:CONFIRMED, AUDIT:EVT-JAVA-001, STOCK_REQUIRES_NEW:BKG-20261216-0001]\nRUN1_DROPPED_REQUIRED_WRITES=[STOCK_BUGGY_REQUIRED:BKG-20261216-0001]\nRUN2_CAUGHT=SQL_COMMIT_FAILED\nRUN2_ROLLBACK_NOTICES=[ROLLED_BACK:BKG-20261216-0002]\nVì sao STOCK_BUGGY_REQUIRED bị mất ghi âm thầm, và cách sửa ĐÚNG trên Spring Boot 3.2+ (Spring Framework 6.1+) là gì?",
            "options": [
              "AFTER_COMMIT runs after commit so writes drop without a new TX; Spring 6.1+ accepts only REQUIRES_NEW or NOT_SUPPORTED on AFTER_COMMIT listeners—use REQUIRES_NEW|||AFTER_COMMIT chạy sau commit nên mất ghi nếu không mở TX mới; Spring 6.1+ chỉ chấp nhận REQUIRES_NEW hoặc NOT_SUPPORTED cho @Transactional trên listener AFTER_COMMIT—hãy dùng REQUIRES_NEW",
              "Plain @EventListener runs asynchronously by default, whereas @TransactionalEventListener requires extending ApplicationEvent to open a new DB transaction|||@EventListener thường mặc định chạy bất đồng bộ, còn @TransactionalEventListener đòi lớp sự kiện kế thừa ApplicationEvent thì Spring mới tự mở giao dịch DB mới",
              "@TransactionalEventListener(AFTER_COMMIT) automatically opens a fresh commit with Propagation.REQUIRED; the write only dropped because the Aggregate did not extend AbstractAggregateRoot|||@TransactionalEventListener(AFTER_COMMIT) tự mở pha commit mới bằng Propagation.REQUIRED; bản ghi chỉ bị rơi do Aggregate quên kế thừa AbstractAggregateRoot",
              "Switch back to a plain @EventListener without @Transactional so EquipmentStock writes inside the booking TX without risking booking rollback|||Đổi về @EventListener thường không gắn @Transactional để EquipmentStock ghi luôn trong giao dịch đặt phòng mà không sợ kéo rollback phiếu đặt"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 7.4 / ADR-0045): When @TransactionalEventListener(phase = AFTER_COMMIT) executes, the outer transaction has already committed. Without starting a brand-new transaction, repository saves inside the listener never commit and vanish silently. Starting in Spring Framework 6.1 (Spring Boot 3.2+), Spring accepts only REQUIRES_NEW or NOT_SUPPORTED for @Transactional on an AFTER_COMMIT listener (rejecting REQUIRED at startup). To persist EquipmentStock, annotate the listener with @Transactional(propagation = Propagation.REQUIRES_NEW) (often with @Async) or use Spring Modulith's @ApplicationModuleListener. Everyday analogy: saving in AFTER_COMMIT without a new transaction is like stamping a second form after the cashier has already closed and locked the cash drawer — unless you open a fresh receipt book (REQUIRES_NEW), the second entry is never recorded.\n- Option B is wrong: plain @EventListener runs synchronously on the caller's thread by default, and Spring 4.2+ publishes plain POJO/Java record events without extending ApplicationEvent.\n- Option C is wrong: Propagation.REQUIRED tries to reuse the already-committed outer transaction instead of opening a fresh commit, and pure Hexagonal domains do not need Spring Data's AbstractAggregateRoot.\n- Option D is wrong: a plain @EventListener runs synchronously inside the booking transaction, breaking Vernon's 1-Aggregate-per-TX rule and rolling back the confirmed booking whenever the stock listener throws.|||Đáp án A đúng (Bài 7.4 / ADR-0045): Khi @TransactionalEventListener(phase = AFTER_COMMIT) chạy, giao dịch ngoài đã commit xong về mặt vật lý. Nếu không mở giao dịch hoàn toàn mới, lệnh lưu xuống repository trong listener sẽ không được commit và mất ghi âm thầm. Từ Spring Framework 6.1 (Spring Boot 3.2+), chỉ REQUIRES_NEW hoặc NOT_SUPPORTED mới được Spring chấp nhận cho @Transactional trên listener AFTER_COMMIT (cấu hình REQUIRED bị chặn ngay lúc khởi động). Để ghi được EquipmentStock, cần dùng @Transactional(propagation = Propagation.REQUIRES_NEW) (thường đi cùng @Async) hoặc @ApplicationModuleListener của Spring Modulith. Ví dụ đời thường: ghi dữ liệu trong AFTER_COMMIT mà không mở giao dịch mới giống như đóng dấu thêm một phiếu sau khi thu ngân đã khoá sổ két — nếu không mở quyển biên lai mới (REQUIRES_NEW), phiếu thứ hai sẽ không bao giờ được lưu.\n- Phương án B sai: @EventListener thường mặc định chạy đồng bộ trên chính luồng gọi, và từ Spring 4.2 trở đi sự kiện chỉ cần là POJO hoặc Java record thuần không cần kế thừa ApplicationEvent.\n- Phương án C sai: Propagation.REQUIRED cố gắn vào giao dịch ngoài đã khép chứ không mở pha commit mới, và miền Hexagonal thuần không cần phụ thuộc vào AbstractAggregateRoot của Spring Data.\n- Phương án D sai: quay lại @EventListener thường khiến listener chạy ngay trong giao dịch đặt phòng, vừa vi phạm Luật 1 Aggregate mỗi giao dịch vừa làm ngoại lệ ở kho kéo rollback hỏng cả phiếu đặt."
          },
          {
            "question": "Lesson 7.5 demo logs (chay/swarch-7-5-anemic-jpa) expose an Anemic Domain Model (public setters) and Spring's OSIV (keeping the DB session open during HTTP rendering) on 10 bookings:\n[A1 MASS_ASSIGNMENT] id=BKG-ANEMIC-01 status=CONFIRMED paid=0 required=450000 -> INVARIANT BROKEN (confirmed with 0 deposit!)\nCaught [LAZY_INITIALIZATION_EXCEPTION]: LazyInitializationException: could not initialize proxy [LabBooking(BKG-20261217-0001).student] — no Session\nRendered 10 bookings | totalSQL=21 (bookings=1, students=10, lines=10) | connectionHeldDuringRender=true\nRendered 10 bookings | totalSQL=1 (bookings=1, students=0, lines=0) | connectionHeldDuringRender=false\nWhich fix resolves both broken invariants and the 21-query N+1 storm?|||Log chạy demo Bài 7.5 (chay/swarch-7-5-anemic-jpa) phơi bày Mô hình miền thiếu máu (mở setter khắp nơi) và bẫy OSIV của Spring (giữ phiên DB mở suốt lúc render HTTP) trên 10 phiếu đặt:\n[A1 MASS_ASSIGNMENT] id=BKG-ANEMIC-01 status=CONFIRMED paid=0 required=450000 -> INVARIANT BROKEN (confirmed with 0 deposit!)\nCaught [LAZY_INITIALIZATION_EXCEPTION]: LazyInitializationException: could not initialize proxy [LabBooking(BKG-20261217-0001).student] — no Session\nRendered 10 bookings | totalSQL=21 (bookings=1, students=10, lines=10) | connectionHeldDuringRender=true\nRendered 10 bookings | totalSQL=1 (bookings=1, students=0, lines=0) | connectionHeldDuringRender=false\nCách sửa nào giải quyết ĐÚNG cả lỗi vỡ bất biến lẫn cơn bão 21 câu SQL N+1?",
            "options": [
              "Keep OSIV enabled (open-in-view: true) and switch associations to FetchType.EAGER so lazy errors vanish, while keeping setters for easy JSON binding|||Giữ bật OSIV (open-in-view: true) và đổi các quan hệ sang FetchType.EAGER để hết lỗi lazy, đồng thời giữ setter cho tiện ánh xạ JSON",
              "Force a full 2-model Rich DDD mapper onto every table in LabFlow — including trivial lookup tables like LabAnnouncement — for strict uniformity|||Ép mô hình 2 lớp Rich DDD đầy đủ lên mọi bảng trong LabFlow — kể cả bảng tra cứu đơn giản như LabAnnouncement — cho đồng nhất tuyệt đối",
              "Use Rich Domain methods on Core Aggregates, replace cross-aggregate ORM graphs with flat IDs, disable OSIV, and serve lists via a 1-SQL Flat Read Query|||Dùng hàm hành vi giàu trên Aggregate Cốt lõi, thay đồ thị ORM xuyên Aggregate bằng ID phẳng, tắt OSIV và tách 1-SQL Read Query phẳng cho danh sách",
              "Loop over all 10 bookings inside @Transactional calling Hibernate.initialize() on student and lines so the connection closes before JSON rendering|||Chạy vòng lặp qua 10 phiếu ngay trong @Transactional để gọi Hibernate.initialize() cho student và lines nhằm trả kết nối trước khi render JSON"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 7.5 / ADR-0046): Encapsulated Rich Domain methods block Mass Assignment (paid=0 cannot jump to CONFIRMED), flat ID references break bloated cross-aggregate ORM graphs, disabling OSIV (open-in-view: false) stops connections from being pinned during HTTP rendering, and a dedicated 1-SQL Flat Read Query DTO cuts 21 queries down to 1. Everyday analogy: leaving public setters on LabBooking is like leaving a signed ledger unlocked on a lobby desk so anyone can stamp CONFIRMED with zero deposit; leaving OSIV enabled is like a waiter holding a restaurant table hostage while making 20 separate kitchen trips for 10 dishes instead of bringing one consolidated tray — quickly exhausting the DB connection pool on a 6 GB VPS and risking Cloudflare's ~100-125s 524 timeout.\n- Option A is wrong: OSIV=true plus FetchType.EAGER only masks the exception while unleashing silent N+1/Cartesian-product queries and pinning pool connections during HTTP rendering; public setters still leave Mass Assignment wide open.\n- Option B is wrong: forcing heavy 2-model Rich DDD mappers onto simple lookup tables like LabAnnouncement wastes development time where thin CRUD is already enough (ADR-0046).\n- Option D is wrong: calling Hibernate.initialize() inside a loop still runs the exact same 1 + 2N = 21 N+1 SQL queries inside the transaction instead of replacing them with 1 flat SQL query.|||Đáp án C đúng (Bài 7.5 / ADR-0046): Đóng gói hành vi trong Mô hình miền giàu chặn sạch Mass Assignment (không thể tự chốt CONFIRMED khi paid=0), thay đồ thị ORM xuyên Aggregate bằng ID phẳng giúp cắt dây kéo dữ liệu thừa, tắt OSIV (open-in-view: false) ngừng ghim kết nối lúc render HTTP, và dùng 1-SQL Read Query DTO phẳng hạ 21 câu SQL xuống còn 1 câu. Ví dụ đời thường: để setter công khai trên LabBooking giống như để sổ kế toán mở sẵn ở sảnh để ai cũng tự ghi CONFIRMED dù chưa nộp cọc; còn bật OSIV giống như nhân viên giữ kín bàn ăn rồi chạy đi chạy lại vào bếp 20 chuyến lẻ cho 10 món thay vì bưng một khay gọn — rất dễ cạn connection pool trên VPS 6 GB và chạm ngưỡng cắt ~100-125 giây (lỗi 524) của Cloudflare.\n- Phương án A sai: bật OSIV kèm FetchType.EAGER chỉ che giấu ngoại lệ trước mắt nhưng lại gây bão N+1/tích Đề-các và ghim kết nối suốt lúc render HTTP, còn giữ setter vẫn để hở lỗi Mass Assignment.\n- Phương án B sai: ép mô hình 2 lớp Rich DDD nặng nề lên bảng tra cứu đơn giản như LabAnnouncement gây lãng phí công sức ở nơi CRUD mỏng đã đủ dùng (ADR-0046).\n- Phương án D sai: gọi Hibernate.initialize() trong vòng lặp vẫn bắn đủ 1 + 2N = 21 câu SQL N+1 ngay trong giao dịch thay vì gom về 1 câu SQL phẳng."
          },
          {
            "question": "Lesson 7.5 demo logs (chay/swarch-7-5-anemic-jpa/03-optimistic-lock-child-pitfall-sqlite.txt) show two tabs inserting 3-unit child rows into lab_booking_lines at version=1, plus 20 students racing for 3 oscilloscopes:\nCorrupted Aggregate: id=BKG-RACE-BUGGY version=1 lines=2 totalUnits=6 (MAX=5 -> INVARIANT VIOLATED!)\nTab A committed: id=BKG-RACE-SAFE newVersion=2 totalUnits=3/5\nTab B rejected: [OPTIMISTIC_LOCK_CONFLICT] Optimistic lock failed on BKG-RACE-SAFE: expected version=1, actual version=2\n[3B ATOMIC_CONDITIONAL_SQL]     reserved=3/3 | outOfStock=17 | conflicts=0 | totalDbAttempts=20\nWhy did lab_bookings.version fail to stop totalUnits=6 in the buggy run, and how should LabFlow lock child writes and hot counters?|||Log chạy demo Bài 7.5 (chay/swarch-7-5-anemic-jpa/03-optimistic-lock-child-pitfall-sqlite.txt) ghi lại hai tab cùng thêm dòng con 3 món vào lab_booking_lines ở version=1, cùng cảnh 20 sinh viên tranh 3 máy hiện sóng:\nCorrupted Aggregate: id=BKG-RACE-BUGGY version=1 lines=2 totalUnits=6 (MAX=5 -> INVARIANT VIOLATED!)\nTab A committed: id=BKG-RACE-SAFE newVersion=2 totalUnits=3/5\nTab B rejected: [OPTIMISTIC_LOCK_CONFLICT] Optimistic lock failed on BKG-RACE-SAFE: expected version=1, actual version=2\n[3B ATOMIC_CONDITIONAL_SQL]     reserved=3/3 | outOfStock=17 | conflicts=0 | totalDbAttempts=20\nVì sao cột lab_bookings.version không chặn được totalUnits=6 ở bản lỗi, và LabFlow nên khoá ghi bảng con cùng bộ đếm nóng như thế nào?",
            "options": [
              "Parent @Version guards child inserts automatically; the bug happened only because Tab B forgot to reload the latest row right before saving|||@Version bảng cha tự động chặn mọi lệnh chèn dòng con; bản lỗi chỉ hỏng do Tab B quên nạp lại dòng mới nhất ngay trước khi lưu",
              "Move @Version from lab_bookings down onto each lab_booking_lines row so concurrent tabs collide directly on the child table|||Chuyển @Version từ lab_bookings xuống từng dòng của lab_booking_lines để hai tab tự đụng nhau ngay ở bảng con",
              "Replace optimistic locking across the entire system with SELECT ... FOR UPDATE pessimistic locks on every read and write|||Thay toàn bộ khoá lạc quan trên khắp hệ thống bằng khoá bi quan SELECT ... FOR UPDATE cho mọi thao tác đọc và ghi",
              "Child-only inserts skip the parent row; force a parent version bump with client expectedVersion, and use Atomic Conditional SQL only for simple hot counters|||Chỉ chèn bảng con không đụng dòng cha; hãy ép tăng version cha kèm expectedVersion từ client, còn bộ đếm nóng đơn giản dùng Atomic Conditional SQL"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 7.5 / ADR-0046): Optimistic locking (@Version) only checks and increments the parent row when that parent row itself is updated. Inserting into child table lab_booking_lines leaves lab_bookings.version at 1, letting both tabs commit and reach totalUnits=6. Forcing a parent version bump (JPA OPTIMISTIC_FORCE_INCREMENT — forcing a parent version increment — or explicit UPDATE lab_bookings SET ..., version = version + 1 WHERE id = ? AND version = ?) paired with client expectedVersion (HTTP If-Match -> 412 / internal -> 409) catches Tab B immediately. For extreme flash-sale hotspots (20 students racing for 3 oscilloscopes), Atomic Conditional SQL (WHERE reserved + 1 <= total) resolves reserved=3/3 | outOfStock=17 in 20 attempts with 0 conflict retries — kept strictly to simple counters so complex Aggregate rules do not drift. Everyday analogy: imagine two people editing the same shopping cart at once — each adds an item line, while only the cart header slip carries the version number; if adding item lines never updates the header's version stamp, both additions slip through and break the cart's 5-item cap.\n- Option A is wrong: JPA @Version does NOT automatically bump on inverse @OneToMany child inserts, and reloading the latest row right before saving silently overwrites Tab A's changes (lost update).\n- Option B is wrong: Tab A and Tab B insert two brand-new child rows with distinct primary keys, so a child-row @Version never collides across those two inserts.\n- Option C is wrong: holding SELECT ... FOR UPDATE pessimistic locks on every read and write chokes concurrency and cannot span multi-minute user think-time across separate HTTP requests.|||Đáp án D đúng (Bài 7.5 / ADR-0046): Khoá lạc quan (@Version) chỉ kiểm tra và tăng cột version bảng cha khi chính dòng cha bị UPDATE. Khi hai tab chỉ chèn dòng mới vào bảng con lab_booking_lines, cột lab_bookings.version vẫn đứng ở 1 nên cả hai đều commit trót lọt, đẩy totalUnits=6 vượt trần 5. Cần ép tăng version bảng cha (OPTIMISTIC_FORCE_INCREMENT trong JPA — chế độ ép tăng version cha — hoặc chạy UPDATE lab_bookings SET ..., version = version + 1 WHERE id = ? AND version = ?) kèm expectedVersion từ client (HTTP If-Match -> 412 hoặc 409 nội bộ) để chặn ngay Tab B. Riêng với bộ đếm nóng cực cao (20 sinh viên tranh 3 máy hiện sóng), Atomic Conditional SQL (WHERE reserved + 1 <= total) chốt gọn reserved=3/3 | outOfStock=17 trong đúng 20 lượt và 0 lần đụng khoá — chỉ khoanh vùng cho bộ đếm đơn giản để không làm lệch luật Aggregate phức tạp. Ví dụ đời thường: hai người cùng sửa chung một giỏ hàng online — mỗi người thêm một dòng món hàng mới, trong khi chỉ phiếu đầu giỏ mới ghi số phiên bản; nếu ghi thêm dòng món mà không bấm tăng số phiên bản ở phiếu đầu giỏ, cả hai lượt thêm đều lọt qua và phá vỡ giới hạn 5 món của giỏ.\n- Phương án A sai: @Version của JPA không tự tăng khi chèn dòng con qua @OneToMany(mappedBy), còn nạp lại dòng mới nhất ngay trước khi lưu sẽ âm thầm ghi đè công sức của Tab A (lỗi lost update).\n- Phương án B sai: Tab A và Tab B chèn hai dòng con mới hoàn toàn khác khoá chính nên @Version ở bảng con không bao giờ đụng nhau để báo lỗi.\n- Phương án C sai: lạm dụng khoá bi quan SELECT ... FOR UPDATE cho mọi thao tác đọc/ghi làm nghẽn thông lượng toàn hệ thống và không thể giữ khoá DB xuyên qua thời gian người dùng suy nghĩ giữa hai request HTTP."
          },
          {
            "question": "Lab 7.6 audit and runtime logs (chay/swarch-7-6-lab) compare the starter and solution workspaces on LabFlow's EquipmentMaintenance context (CalibrationWorkOrder + MaintenanceTaskLine):\nSummary: 0/6 gates passed | totalViolations=34\n[STARTER-G2/G3/G5] Child backdoor snuck tasks=5 (MAX=4) | totalCost=2250000 > cap=1500000 | parentVersionStill=1\n[STARTER-G5-N+1] Loaded 8 orders -> sqlExecuted=17 (1 + 2N) | connectionHeldDuringRender=true\n[SOLUTION-G5-READ] Loaded 8 orders -> sqlExecuted=1 (vs 17 lazy) | connectionHeldDuringRender=false\nWhich plan honestly clears all 6 Tactical DDD gates without over-engineering Milestone 7?|||Log kiểm toán và chạy thật của Lab 7.6 (chay/swarch-7-6-lab) đối chiếu bản starter với bản solution trên ngữ cảnh EquipmentMaintenance (CalibrationWorkOrder + MaintenanceTaskLine):\nSummary: 0/6 gates passed | totalViolations=34\n[STARTER-G2/G3/G5] Child backdoor snuck tasks=5 (MAX=4) | totalCost=2250000 > cap=1500000 | parentVersionStill=1\n[STARTER-G5-N+1] Loaded 8 orders -> sqlExecuted=17 (1 + 2N) | connectionHeldDuringRender=true\n[SOLUTION-G5-READ] Loaded 8 orders -> sqlExecuted=1 (vs 17 lazy) | connectionHeldDuringRender=false\nKế hoạch nào vượt trung thực đủ 6 cổng DDD chiến thuật mà không lạm dụng quá tay cho Mốc dự án 7?",
            "options": [
              "Relax the regex rules for G2–G5, keep MaintenanceTaskLineRepository for batch edits, and update work orders plus asset registry in one TX|||Nới lỏng luật regex cho G2–G5, giữ MaintenanceTaskLineRepository cho tiện sửa lô, và cập nhật phiếu cùng sổ tài sản trong một TX",
              "Fix all 6 gates in EquipmentMaintenance (VOs, sealed Root, forced version, phased events, 1-SQL read), prove with 7 tests, and scope \"When NOT to use\" in ADR-0047|||Sửa đủ 6 cổng trong EquipmentMaintenance (VO, Root kín, ép version cha, sự kiện theo pha, 1-SQL đọc), kiểm bằng 7 test và chốt \"When NOT to use\" ở ADR-0047",
              "Add minimal stub files and Object.freeze() to satisfy the static regex audit, then skip the 7 behavioral tests because 6/6 static gates already passed|||Tạo vài tệp khung tối thiểu kèm Object.freeze() để qua bộ quét regex tĩnh, rồi bỏ qua 7 test hành vi vì đạt 6/6 cổng tĩnh đã đủ",
              "Apply the exact same 6-gate Tactical DDD stack (VOs, 2-model mappers, phased event bus, inbox) to every simple CRUD table like RoomAnnouncements|||Áp bắt buộc đúng bộ 6 cổng DDD chiến thuật đó (VO, mapper 2 lớp, event bus theo pha, bảng inbox) lên mọi bảng CRUD đơn giản như RoomAnnouncements"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lab 7.6 / ADR-0047): Honest Milestone 7 remediation fixes every root cause inside invariant-heavy EquipmentMaintenance — immutable VOs, sealed CalibrationWorkOrder Root, removing MaintenanceTaskLineRepository, forcing parent version increments on child writes, phased events with replay inbox, and a 1-SQL Read Query (17 -> 1) — then proves real runtime behavior via the 7 tests in 02-lab7-verify.test.ts and records scope limits (\"When NOT to use\" + Revisit Trigger) in ADR-0047. Everyday analogy: passing a static regex audit with empty stub files is like passing a fire inspection by sticking \"Exit\" signs on blank walls without testing whether the doors open, whereas forcing full 6-gate DDD onto RoomAnnouncements is like mounting a bank vault door on a hallway notice board.\n- Option A is wrong: weakening audit rules hides real defects, keeping MaintenanceTaskLineRepository leaves the 5-task child backdoor open, and updating two Aggregates in one TX breaks Vernon's Rule 4.\n- Option C is wrong: static regex checks only inspect source-code patterns and can be fooled easily; without executable behavioral tests, concurrent child-row races and failed rollbacks remain undetected.\n- Option D is wrong: Tactical DDD pays off only in complex, invariant-rich contexts (like EquipmentMaintenance and LabBooking); imposing 6-gate ceremony on simple lookup CRUD tables slows delivery for zero business benefit.|||Đáp án B đúng (Lab 7.6 / ADR-0047): Sửa chữa trung thực Mốc dự án 7 nghĩa là giải quyết tận gốc cả 6 cổng trong ngữ cảnh giàu bất biến EquipmentMaintenance — VO bất biến, Root CalibrationWorkOrder đóng gói kín, bỏ MaintenanceTaskLineRepository, ép tăng version bảng cha khi ghi con, sự kiện theo pha kèm bảng inbox chống trùng và 1-SQL Read Query (17 -> 1) — sau đó chứng minh hành vi thật bằng 7 ca test trong 02-lab7-verify.test.ts và ghi rõ ranh giới áp dụng (\"When NOT to use\" + Revisit Trigger) ở ADR-0047. Ví dụ đời thường: qua bộ quét regex tĩnh bằng tệp khung rỗng giống như qua kiểm tra phòng cháy chỉ bằng cách dán biển \"Lối thoát\" lên tường gạch mà không thử mở cửa, còn ép đủ 6 cổng DDD lên bảng RoomAnnouncements giống như lắp cửa két sắt ngân hàng cho bảng thông báo hành lang.\n- Phương án A sai: nới luật kiểm toán chỉ che giấu lỗi thật, giữ MaintenanceTaskLineRepository để hở cửa hậu vượt trần 4 công việc, còn cập nhật hai Aggregate trong một TX vi phạm Luật 4 của Vernon.\n- Phương án C sai: kiểm tra regex tĩnh chỉ soi hình thức mã nguồn nên rất dễ qua mặt; bỏ test hành vi sẽ để lọt các lỗi tranh chấp bảng con và rollback sai lúc chạy thật.\n- Phương án D sai: DDD chiến thuật chỉ xứng đáng đầu tư ở ngữ cảnh cốt lõi nhiều bất biến (như EquipmentMaintenance và LabBooking); áp bộ nghi thức 6 cổng lên bảng CRUD tra cứu đơn giản làm chậm đội ngũ mà không tăng giá trị nghiệp vụ."
          }
        ]
      },
    },
  ],
};
