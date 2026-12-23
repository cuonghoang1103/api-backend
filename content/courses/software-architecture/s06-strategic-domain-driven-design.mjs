/**
 * software-architecture — Chapter 6 — Strategic domain-driven design / Chương 6 — Domain-Driven Design chiến lược
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-software-architecture/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T14:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 6 — Strategic domain-driven design|||Chương 6 — Domain-Driven Design chiến lược",
  description: "Chia hệ thống theo miền nghiệp vụ, không theo bảng dữ liệu.",
  lessons: [
    {
      title: "6.1 — Ubiquitous language: one vocabulary for code and business|||6.1 — Ngôn ngữ chung: một bộ từ vựng cho cả code lẫn nghiệp vụ",
      slug: "swarch-6-1-ngon-ngu-chung",
      type: "LESSON",
      isFreePreview: true,
      description: "Mổ xẻ vì sao một từ như 'thiết bị' mang nhiều nghĩa trong LabFlow, cách dựng bảng thuật ngữ sống trong Git có kiểm tra tự động trong CI, và cách biến tên lớp, hàm, trạng thái trong code TypeScript/Java thành đúng tiếng nói của nghiệp vụ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.1 · Strategic Domain-Driven Design</span>
<h2>Ubiquitous Language: stop translating between the business and your code</h2>
<p class="lead">In Chapter 5 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Lessons 5.1</a> through <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-6-lab">5.6</a>), you built a clean hexagonal wall to protect your domain core from frameworks and databases. Now Chapter 6 opens <strong>Strategic Domain-Driven Design (DDD)</strong> by asking the next crucial question: <em>what actually lives inside that core, and what should we name it?</em> If lab staff say "quarantine a damaged oscilloscope" while your codebase calls <code>DeviceManager.updateStatus(id, 3)</code>, every sprint burns energy on silent mental translation — and subtle state-machine bugs slip straight into production.</p>

<div class="callout ok"><p>↪ <strong>Already covered on this platform</strong> (quick foundation recap — we will not re-teach syntax basics here):</p>
<ul>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 · Lesson 7.2 — Modern Architecture</a>: gave a one-line preview of Ubiquitous Language ("code and conversations use the same domain terms") and warned against over-engineering small student projects.</li>
  <li><a href="/courses/api-design/learn?lessonSlug=api-1-4-dat-ten">API Design · Lesson 1.4 — Naming, Casing &amp; Consistency</a>: covered field casing (<code>camelCase</code>/<code>snake_case</code>), timestamps, currency, and ID formats on HTTP payloads.</li>
  <li><a href="/courses/spring-boot/learn?lessonSlug=sb-moc-2">Spring Boot · Milestone 2 — Modern Java Domain</a>: introduced Java <code>record</code> and <code>sealed</code> types for modeling domain states.</li>
</ul>
<p>In this lesson we go deep into <strong>Strategic DDD vocabulary design</strong>: dissecting why one innocent word like "equipment" fractures into four incompatible models inside LabFlow AI, building a machine-checked <strong>Living Glossary</strong> in Git so vocabulary never rots in a forgotten wiki, refactoring CRUD-speak into <strong>Intention-Revealing Interfaces</strong> in Node.js/TypeScript and Java 21, and locking the convention in <strong>ADR-0036</strong>.</p></div>

<h3>1. How many meanings does "equipment" have in LabFlow — and why teams argue all week</h3>
<p>When Eric Evans published <em>Domain-Driven Design</em> (2003), he noticed a recurring disaster on real software projects: domain experts (bankers, doctors, lab managers) spoke one precise business language, while developers spoke a separate technical jargon of "tables, flags, managers, DTOs, and status codes." Every meeting required live translation. Requirements got translated into Jira tickets, tickets got translated into class names, class names got translated into SQL columns — and like the children’s game of <em>Telephone</em>, critical business rules were distorted at every hop.</p>

<p><strong>Everyday analogy — The word "order" across three university offices:</strong> Walk onto campus and say "I need to cancel my order." At the Academic Office, a student request form follows registrar deadlines; at the Accounting Office, a tuition invoice follows tax rules; at the Canteen, a lunch order follows kitchen inventory. All three offices use the same everyday word — yet forcing all three to fill out <em>one shared 40-box paper form</em> would drown every clerk in irrelevant fields and conflicting rules.</p>

<p>Look at <strong>LabFlow AI</strong>. Take one physical Tektronix TBS1052C oscilloscope sitting on shelf B204 with barcode tag <code>PHYS-OSC-042</code>. When four stakeholders talk about "that equipment," they are talking about <strong>four completely different models</strong>:</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Stockroom &amp; Lending → <code>LoanableAsset</code></div>
      <div class="lz-nsub"><strong>Who speaks:</strong> Lab stockroom clerk &amp; students. <strong>What matters:</strong> shelf barcode (<code>assetTag</code>), who holds it, return deadline, and availability lifecycle (<code>AVAILABLE</code>, <code>RESERVED</code>, <code>CHECKED_OUT</code>, <code>QUARANTINED</code>). They never care about depreciation or MQTT firmware.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Calibration &amp; Quality → <code>CalibratedInstrument</code></div>
      <div class="lz-nsub"><strong>Who speaks:</strong> Calibration engineer. <strong>What matters:</strong> manufacturer serial number (<code>serialNumber</code>), tolerance margin (<code>0.5%</code>), certificate expiry date, and calibration state (<code>CALIBRATED</code>, <code>DUE_SOON</code>, <code>OUT_OF_TOLERANCE</code>).</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">IoT Telemetry → <code>TelemetryNode</code></div>
      <div class="lz-nsub"><strong>Who speaks:</strong> Embedded / IoT developer. <strong>What matters:</strong> hardware EUI address (<code>00:1A:2B:3C:4D:42</code>), MQTT topic, firmware version, last heartbeat timestamp, and network connectivity (<code>ONLINE</code>, <code>STALE</code>, <code>OFFLINE</code>).</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">University Accounting → <code>FixedAssetRecord</code></div>
      <div class="lz-nsub"><strong>Who speaks:</strong> Procurement &amp; finance office. <strong>What matters:</strong> university asset code (<code>FPTU-FA-2024-0842</code>), purchase price (<code>18,500,000 VND</code>), 5-year depreciation schedule, and accounting status (<code>ACTIVE</code>, <code>FULLY_DEPRECIATED</code>, <code>DISPOSED</code>).</div>
    </div>
  </div>
</div>

<p><strong>What is the Mental Translation Tax?</strong> Suppose a developer tries to keep things "simple" by putting all four concepts into one class called <code>Equipment</code> with one <code>status</code> column. On Monday, the Calibration engineer marks <code>PHYS-OSC-042</code> as <code>OUT_OF_TOLERANCE</code> because its voltage reading drifted past <code>0.5%</code>. Five minutes later, the IoT gateway receives a fresh MQTT heartbeat from the oscilloscope’s smart plug and dutifully writes <code>status = 'ONLINE'</code> to the exact same column! At 08:30, the lending workflow checks <code>status !== 'OUT_OF_TOLERANCE'</code>, sees <code>ONLINE</code>, and hands an uncalibrated instrument to student <code>SE180123</code> for a graded lab exam. You will watch this exact collision execute in Demo 1 below.</p>

<p><strong>What Ubiquitous Language actually means (and what it does NOT mean):</strong> <em>Ubiquitous Language</em> is a shared, rigorous vocabulary spoken by domain experts and engineers <strong>inside one specific context</strong> — and mirrored verbatim in code, tests, APIs, and diagrams. Crucially, "ubiquitous" does <strong>not</strong> mean "one single enterprise-wide dictionary where every department agrees on one meaning of Equipment." Attempting a company-wide unified model always collapses into an ambiguous monster. Instead, each context speaks its own crisp vocabulary (<code>LoanableAsset</code> vs. <code>TelemetryNode</code>), linked across contexts only by a stable reference ID (<code>physicalTag</code>). Note that <code>physicalTag</code> is strictly a reference key (like a barcode sticker on the chassis), not a cross-table database join — how separate contexts synchronize state via events or APIs is covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4</a>. The boundary where one language stays consistent is called a <strong>Bounded Context</strong> — we will study how to draw those boundaries cleanly in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a> and discover them with workshops in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Lesson 6.5</a>.</p>

<p><strong>Language and model are ONE — and how teams actually excavate it:</strong> A core insight of Eric Evans is that Ubiquitous Language is not a cosmetic rename brushed over an unchanged design; the language and the domain model are one and the same. Whenever a conversation with a domain expert uncovers a new term or an awkward mismatch, you must reshape <em>both</em> the model and the code, not merely rename a variable. For example, in LabFlow, suppose Sprint 1 only modeled damage with a boolean flag <code>isBroken</code>, yet the stockroom clerk repeatedly says "we <em>quarantine</em> a damaged oscilloscope until a technician signs a repair report." Renaming <code>isBroken</code> to <code>isQuarantined</code> is not enough — you upgrade the model with an explicit <code>QUARANTINED</code> lifecycle state plus dedicated transitions (<code>quarantineForDamage</code> and <code>clearQuarantineAfterRepair</code>). Teams mine this language in practice by <strong>speaking the model out loud in meetings</strong> (any phrase that sounds awkward to the expert flags a model flaw), <strong>writing concrete examples and tests in the expert’s exact words</strong>, and running collaborative workshops like <strong>EventStorming</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Lesson 6.5</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Building one "God Model" <code>Equipment</code> class/table for all four departments.</strong> It feels dry and tidy on Day 1 ("why create four classes for one physical machine?"). By Month 3, your single <code>equipment</code> table has 40 columns where half are <code>NULL</code> for every row, status values collide across teams (does <code>status = 3</code> mean <code>QUARANTINED</code>, <code>OFFLINE</code>, or <code>DISPOSED</code>?), and a tiny accounting change triggers regressions in IoT telemetry. <strong>Fix:</strong> Give each business context its own focused model and vocabulary, connected only by an immutable physical identifier such as <code>physicalTag</code>.</p></div>

<h3>2. The Living Glossary: turn vocabulary into a Git asset instead of a dusty Word file</h3>
<p>Most teams try to fix terminology chaos once: a business analyst writes a 6-page <em>Project_Glossary_Final_v2.docx</em> or Confluence page during Week 1, shares the link in Slack, and nobody opens it again. Within a few sprints, code evolves, new concepts appear, and the wiki silently drifts out of sync. In DDD, a glossary that lives outside the codebase and is never checked automatically is a dead glossary.</p>

<p><strong>Everyday analogy — Airport gate screens synced to flight control vs. a printed paper brochure:</strong> Passengers trust the digital screen above Gate 12 because it reads directly from the same live flight dispatch system that pilots and ground crew use. Nobody trusts a paper flight schedule printed six months ago and stuffed in a drawer. A <strong>Living Glossary</strong> works like the gate screen: it lives inside your Git repository, updates in the exact same Pull Request as the domain code, and is enforced by an automated CI check.</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Step 1 · Align</span>
    <span class="lz-t">Capture exact words</span>
    <span class="lz-d">During refinement or domain talks, record the exact Vietnamese/English term, its invariants (business rules that must always hold true), and which vague synonyms are banned.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Step 2 · Commit</span>
    <span class="lz-t">Update glossary.json</span>
    <span class="lz-d">Commit <code>glossary/lending-glossary.json</code> in the same PR as the domain class or method — one atomic source of truth.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Step 3 · Verify</span>
    <span class="lz-t">Run CI Glossary Linter</span>
    <span class="lz-d">A lightweight script scans domain files for banned CRUD terms (<code>DeviceManager</code>, <code>updateStatus</code>) and checks that every glossary symbol still exists in code.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Step 4 · Evolve</span>
    <span class="lz-t">Refactor when insight grows</span>
    <span class="lz-d">When domain understanding deepens, reshape both the model/code and the glossary entry together — preventing silent Glossary Drift.</span>
  </div>
</div>

<p>Compare a traditional static document against a Living Glossary maintained in Git:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Static Glossary (Word / Confluence)</th>
      <th>Living Glossary in Git (<code>glossary/*.json</code> + CI)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Where it lives</strong></td>
      <td>Separate wiki or Google Drive folder detached from code.</td>
      <td>Versioned directly in Git next to the module (<code>glossary/lending-glossary.json</code>).</td>
    </tr>
    <tr>
      <td><strong>Drift detection</strong></td>
      <td>None — terms silently rot after a few sprints.</td>
      <td>CI fails automatically if a code symbol is renamed without updating the glossary (or vice versa).</td>
    </tr>
    <tr>
      <td><strong>Guard against vague names</strong></td>
      <td>Relies purely on human memory during PR review.</td>
      <td>Automated scanner flags <code>bannedSynonyms</code> (<code>DeviceManager</code>, <code>closeLoan</code>, <code>setBrokenFlag</code>) before review.</td>
    </tr>
    <tr>
      <td><strong>Bilingual teams (VN + EN)</strong></td>
      <td>Developers invent ad-hoc English translations for Vietnamese business words.</td>
      <td>Every entry pairs one canonical English <code>term</code> with its official Vietnamese business name (<code>vietnamese</code>).</td>
    </tr>
  </tbody>
</table>

<p><strong>Copy-ready Living Glossary template for LabFlow AI (<code>lab-lending</code> context):</strong> Below is the exact structured glossary used in Demo 3 (saved at <code>chay/swarch-6-1-ngon-ngu-chung/glossary/lending-glossary.json</code>). In the table below, an <strong>invariant</strong> is a business rule that must <em>always</em> hold true regardless of which code path runs — for example, never checking out a <code>QUARANTINED</code> asset. You can copy this JSON structure straight into your SWP391 / SEP490 repository and adapt it to your own domain:</p>

<table>
  <thead>
    <tr>
      <th>Canonical Term (EN)</th>
      <th>Business Name (VI)</th>
      <th>Code Symbols</th>
      <th>Banned Synonyms (CI Flags)</th>
      <th>Key Invariant</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>LoanableAsset</code></td>
      <td>Loanable asset</td>
      <td><code>LoanableAsset</code>, <code>AssetAvailability</code></td>
      <td><code>GodEquipment</code>, <code>DeviceManager</code>, <code>ItemData</code>, <code>HardwareRow</code></td>
      <td>Unique <code>assetTag</code>; only lent when <code>AVAILABLE</code> or <code>RESERVED</code> for that borrower.</td>
    </tr>
    <tr>
      <td><code>AssetReservation</code></td>
      <td>Reserving an asset</td>
      <td><code>reserveFor</code></td>
      <td><code>bookItem</code>, <code>holdFlag</code>, <code>setPending</code></td>
      <td>Only allowed when asset is currently <code>AVAILABLE</code>.</td>
    </tr>
    <tr>
      <td><code>AssetCheckout</code></td>
      <td>Handing over a loan</td>
      <td><code>checkOutTo</code></td>
      <td><code>updateStatus</code>, <code>setBorrowedFlag</code>, <code>assignDevice</code></td>
      <td>Never checks out a <code>QUARANTINED</code> asset; honors existing reservation holder.</td>
    </tr>
    <tr>
      <td><code>CleanReturn</code></td>
      <td>Accepting a return in good condition</td>
      <td><code>acceptCleanReturn</code></td>
      <td><code>closeLoan</code>, <code>resetDevice</code>, <code>markDone</code></td>
      <td>Valid only from <code>CHECKED_OUT</code>; returns asset to <code>AVAILABLE</code>.</td>
    </tr>
    <tr>
      <td><code>DamageQuarantine</code></td>
      <td>Quarantine for damage inspection</td>
      <td><code>quarantineForDamage</code>, <code>clearQuarantineAfterRepair</code></td>
      <td><code>setBrokenFlag</code>, <code>disableDevice</code>, <code>forceAvailable</code></td>
      <td>Requires <code>inspectorId</code> + non-empty <code>damageNote</code>; cannot skip repair sign-off.</td>
    </tr>
    <tr>
      <td><code>InvalidAssetTransitionError</code></td>
      <td>Error: a state transition that breaks a business rule</td>
      <td><code>InvalidAssetTransitionError</code></td>
      <td><code>BadRequestError</code>, <code>GenericStatusError</code></td>
      <td>Carries explicit <code>assetTag</code>, <code>currentState</code>, and <code>attemptedAction</code>.</td>
    </tr>
  </tbody>
</table>

<h3>3. Naming code after the business: from CRUD-speak to Intention-Revealing Interfaces</h3>
<p>Once your glossary exists, the hardest habit to break is writing <strong>database-flavored CRUD code</strong> inside a domain core. Beginners learn REST and SQL first, so everything turns into <code>create</code>, <code>updateStatus</code>, <code>setFlag</code>, <code>DataManager</code>, and numeric status codes (<code>0, 1, 2, 3</code>). Eric Evans calls the antidote an <strong>Intention-Revealing Interface</strong>: class names, method names, parameter names, state names, and domain errors should tell a newcomer <em>what business decision is happening</em> without making them read the implementation body.</p>

<p><strong>Everyday analogy — Cockpit switches vs. raw wire numbers:</strong> Inside an aircraft cockpit, the lever says <em>"Landing Gear — Down / Up"</em> (<code>deployLandingGear()</code>), not <em>"Set Hydraulic Relay Channel #4 Boolean = True"</em> (<code>setRelayFlag(4, true)</code>). Under the hood, pulling the lever still energizes relay #4 — just as <code>loanableAsset.quarantineForDamage(...)</code> still ends up updating a PostgreSQL row — but the interface speaks the pilot’s language so nobody flips the wrong switch under pressure.</p>

<p>Compare typical CRUD-speak against Ubiquitous Language naming on the exact same LabFlow lending slice:</p>

<table>
  <thead>
    <tr>
      <th>Code Element</th>
      <th>Technical / CRUD-Speak (Avoid in Core)</th>
      <th>Ubiquitous Language (Intention-Revealing)</th>
      <th>Why It Matters</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Main class</strong></td>
      <td><code>DeviceManager</code>, <code>ItemData</code></td>
      <td><code>LoanableAsset</code></td>
      <td>Names a concrete business concept, not a vague bag of utility functions.</td>
    </tr>
    <tr>
      <td><strong>State values</strong></td>
      <td><code>status: 0 | 1 | 2 | 3</code></td>
      <td><code>'AVAILABLE' | 'RESERVED' | 'CHECKED_OUT' | 'QUARANTINED'</code></td>
      <td>Eliminates magic numbers; readable in logs, tests, and stack traces.</td>
    </tr>
    <tr>
      <td><strong>Checkout action</strong></td>
      <td><code>assignDevice(id, uid)</code> / <code>updateStatus(id, 2)</code></td>
      <td><code>checkOutTo(studentId, dueAtIso, clerkId, atIso)</code></td>
      <td>Captures required business facts (deadline + clerk) right in the signature.</td>
    </tr>
    <tr>
      <td><strong>Damage handling</strong></td>
      <td><code>setBrokenFlag(id, true)</code></td>
      <td><code>quarantineForDamage(inspectorId, damageNote, atIso)</code></td>
      <td>Distinguishes "quarantined pending inspection" from "permanently retired."</td>
    </tr>
    <tr>
      <td><strong>Recovery action</strong></td>
      <td><code>closeLoan(id)</code> / <code>updateStatus(id, 0)</code></td>
      <td><code>clearQuarantineAfterRepair(technicianId, repairReportId, atIso)</code></td>
      <td>Forces repair verification instead of silently resetting status to <code>0</code>.</td>
    </tr>
    <tr>
      <td><strong>Domain error</strong></td>
      <td><code>new Error('Bad request')</code></td>
      <td><code>new InvalidAssetTransitionError(tag, state, action, reason)</code></td>
      <td>Tells both caller and incident responder which rule was violated.</td>
    </tr>
  </tbody>
</table>

<p>Notice how Ubiquitous Language flows consistently across five layers of a single context — while stopping cleanly at external boundaries:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Conversations &amp; Tickets</span><span class="lz-v">Lab staff, BA, and developers say "quarantine the oscilloscope for cracked probe" and write acceptance criteria using <code>LoanableAsset</code> and <code>QUARANTINED</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Living Glossary (Git)</span><span class="lz-v"><code>glossary/lending-glossary.json</code> pairs every canonical English term with its Vietnamese business meaning, invariants, and banned synonyms.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · API Routes &amp; Contracts</span><span class="lz-v">Command routes express intent (<code>POST /loanable-assets/:tag/quarantine</code>) rather than generic <code>PATCH /devices/:id</code> with raw status numbers.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Domain Core &amp; Tests</span><span class="lz-v">Classes (<code>LoanableAsset</code>), methods (<code>quarantineForDamage</code>), errors (<code>InvalidAssetTransitionError</code>), and <code>node:test</code> descriptions read like business rules.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Storage &amp; Logs (Edge Boundary)</span><span class="lz-v">Own tables and structured audit logs mirror the clean vocabulary. If you must connect to a legacy university table named <code>TBL_EQ_01</code>, translate at the edge via an Anti-Corruption Layer (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">10.4</a>) — never leak legacy codes into the core.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Mixing Vietnamese-English "Vietlish" or three accidental synonyms for one concept.</strong> Many Vietnamese student and outsourcing teams speak Vietnamese in standups ("tạo phiếu mượn thiết bị") while writing English code. Without a glossary, Developer A writes <code>DeviceService</code>, Developer B writes <code>EquipmentController</code>, Developer C writes <code>ToolRepo</code>, and Developer D writes <code>phieuMuonStatus</code> — all referring to the exact same concept! <strong>Fix:</strong> Write code identifiers in clean, consistent English, map each canonical English term 1-to-1 to its Vietnamese business phrase inside <code>glossary/*.json</code>, and block the stray synonyms in CI.</p></div>

<h3>4. "What if…?", real lessons from cuongthai.com, and the Attacker’s Perspective</h3>
<p>Test your mental model against three realistic "what if" scenarios you will encounter in capstone projects and OJT:</p>
<ul>
  <li><strong>What if the Lab Stockroom Lead introduces a new business rule: "A damaged oscilloscope is NOT 'returned' — it is 'quarantined' and keeps the student’s incident record open until inspected"?</strong> If your code only had <code>updateStatus(id, 0)</code> and <code>closeLoan(id)</code>, developers start hacking boolean flags (<code>isReturned = true, isBroken = true</code>) and overdue-report queries break silently. With explicit domain verbs (<code>acceptCleanReturn</code> vs. <code>quarantineForDamage</code>), the new rule becomes a clean state transition with its own preconditions and audit trail.</li>
  <li><strong>What if your team reuses one single <code>User</code> concept for students borrowing oscilloscopes, calibration technicians, and stockroom clerks?</strong> Soon <code>User</code> collects unrelated fields (<code>studentMajor</code>, <code>calibrationLicenseNo</code>, <code>warehouseShift</code>) and authorization checks turn into tangled <code>if (user.role === ...)</code> chains. Naming the actual role inside each context (<code>Borrower</code>, <code>StockroomClerk</code>, <code>CalibrationTechnician</code>) clarifies who is allowed to call which action.</li>
  <li><strong>What if a brand-new OJT intern opens their first PR calling a helper <code>DeviceManager.setBrokenFlag(id, true)</code>?</strong> Instead of waiting two days for a senior reviewer to leave ten nitpick comments, the Living Glossary Linter in CI immediately prints the exact line, the banned word, and the preferred symbol (<code>quarantineForDamage</code>) within milliseconds.</li>
</ul>

<div class="note-ct"><p><strong>Real lessons from <code>cuongthai.com</code> (vocabulary clarity in production):</strong></p>
<ul>
  <li><strong>"Lease + Heartbeat" in CT Work:</strong> Inside <code>cuongthai.com</code>’s project-management tool (CT Work), an AI agent does not simply "assign" or "lock" a task forever — it acquires a time-limited <strong>lease</strong> and must send periodic <strong>heartbeats</strong>; a scanner running every 60 seconds marks expired leases as <code>Blocked</code> and alerts the owner. Choosing the exact word <em>lease</em> immediately tells every developer that ownership expires automatically on crash.</li>
  <li><strong>"Task vs. Module" and "Question vs. Tool-Call Loop" on the AI Gateway:</strong> <code>cuongthai.com</code> routes LLM models strictly <em>by task</em> (not by code module) and rate-limits anti-spam by counting user <em>questions (requests)</em>, not internal tool-call iterations. If the codebase blurred both under one vague name like <code>aiCall</code>, a single user question triggering multiple tool loops would burn through the user’s daily quota unfairly, and unit token prices would hide real loop costs.</li>
  <li><strong>"Version Bumped" ≠ "Release Published" (19–20/08/2026 desktop release incident):</strong> When multiple concurrent sessions triggered desktop releases, the version number was bumped 11 times in 4.5 hours, several bumped versions were never published, and one version had two overlapping builds on the same release. Treating "version bumped" as synonymous with "published" created operational confusion — solved only by enforcing a strict distinction ("not yet published" check + single release script + workflow guard).</li>
</ul></div>

<p><strong>Attacker’s perspective — Business Logic Vulnerability (OWASP Business Logic / State-Machine Bypass):</strong> A pretty function name alone cannot stop a replayed HTTP request. The real root cause in <code>src/before/device-manager.ts:53</code> is a <strong>missing state-machine transition guard</strong> — <code>closeLoan(id)</code> calls <code>updateStatus(id, 0)</code> blindly without checking the starting state — combined with <strong>missing authorization checks</strong> (never verifying whether the caller has the role allowed to clear a damaged machine). Collapsing "cancel a reservation," "return a clean device," and "clear a broken device" behind one generic verb (<code>closeLoan</code> / <code>updateStatus</code>) conceals that missing guard during design and code review. Look at what an attacker (or a careless frontend retry) can do to exploit this business-logic flaw:</p>
<ol>
  <li>Student <code>SE180123</code> checks out oscilloscope <code>LAB-B204-OSC-042</code> and cracks its CH1 probe.</li>
  <li>The clerk marks it broken: <code>status = 3, note = 'Probe CH1 cracked'</code>.</li>
  <li>The attacker replays <code>POST /loans/LAB-B204-OSC-042/close</code> (calling <code>closeLoan</code>). Because <code>closeLoan</code> blindly executes <code>updateStatus(id, 0)</code> with no state-specific precondition or role check, the system wipes <code>note = null</code>, sets <code>status = 0</code> (available!), erases the damage trail, and puts a broken oscilloscope back into circulation!</li>
</ol>
<p><strong>Defense:</strong> Intention-Revealing Interfaces alone do not enforce security — what actually blocks the exploit at runtime is the <strong>state-transition guard inside <code>LoanableAsset</code></strong> together with <strong>role-based authorization checks</strong> at the application/API boundary. However, abolishing generic <code>updateStatus(id, anyState)</code> and exposing narrow, intention-revealing domain commands (<code>acceptCleanReturn</code>, <code>quarantineForDamage</code>, <code>clearQuarantineAfterRepair</code>) makes any missing guard or missing role check immediately visible during design and review, while requiring mandatory evidence (such as <code>repairReportId</code>).</p>

<h3>5. Run it step by step on your machine (Node.js &amp; TypeScript)</h3>
<p>All four Node.js/TypeScript demos below live inside <code>chay/swarch-6-1-ngon-ngu-chung/</code> and run natively with zero external packages or network ports. <em>Environment note:</em> Node runs erasable-syntax <code>.ts</code> files directly by default starting from <strong>Node 22.18 / 23.6+</strong> (on older Node 22.x releases, pass <code>--experimental-strip-types</code>). All outputs below were captured live on the authoring machine (<strong>macOS arm64, Node v26.8.1</strong> — timings on your machine will vary).</p>

<p><strong>Demo 1 — Watch one word ("Equipment") collide in a God Model vs. stay clean across 4 contexts:</strong> Run <code>01-equipment-four-meanings.ts</code> to see an IoT heartbeat silently overwrite a calibration lock inside <code>GodEquipment</code>, while the four separated models protect the lab exam:</p>

<pre><code class="language-bash">node chay/swarch-6-1-ngon-ngu-chung/01-equipment-four-meanings.ts</code></pre>

<div class="out">=== [A] GOD MODEL COLLISION (1 lop Equipment cho 4 phong ban) ===
[1] Khoi tao GodEquipment: status=AVAILABLE
[2] Phong Hieu chuan phat hien sai so -&gt; status=OUT_OF_TOLERANCE
[3] Bo thu IoT nhan heartbeat -&gt; ghi de status=ONLINE
[4] BUG! Luong muon tra thay status=ONLINE nen cho SE180123 muon may SAI SO!
Ket qua GodEquipment: finalStatus=CHECKED_OUT | lentOutWhileUncalibrated=true

=== [B] 4 MO HINH THEO NGU CANH (cung physicalTag=PHYS-OSC-042) ===
1. Lending      : assetTag=LAB-B204-OSC-042 | availability=QUARANTINED
2. Calibration  : serial=TEK-992042 | calibrationStatus=OUT_OF_TOLERANCE | tolerance=0.5%
3. Telemetry IoT: eui=00:1A:2B:3C:4D:42 | connectivity=ONLINE | fw=v2.4.1
4. Accounting   : code=FPTU-FA-2024-0842 | price=18500000 VND | state=ACTIVE
Kiem tra cho SE180123 muon -&gt; borrowAllowed=false | BLOCKED: availability=QUARANTINED (calibration=OUT_OF_TOLERANCE, iot=ONLINE)</div>

<p><strong>Demo 2 — Compare CRUD-speak (<code>src/before/device-manager.ts</code>) vs. Ubiquitous Language (<code>src/after/loanable-asset.ts</code>):</strong> Look first at the key domain methods inside <code>src/after/loanable-asset.ts</code> — notice how every method reads like a sentence spoken by the Lab Stockroom Lead and blocks illegal transitions with <code>InvalidAssetTransitionError</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-6-1-ngon-ngu-chung/src/after/loanable-asset.ts</span>
export type AssetAvailability = 'AVAILABLE' | 'RESERVED' | 'CHECKED_OUT' | 'QUARANTINED';

export class LoanableAsset {
  <span class="tok-comment">// ... fields and constructor ...</span>
  checkOutTo(studentId: string, dueAtIso: string, clerkId: string, atIso: string): void {
    if (this.availability === 'QUARANTINED') {
      throw new InvalidAssetTransitionError(
        this.assetTag,
        this.availability,
        'checkOutTo',
        'asset is quarantined (' + this.quarantineReason + ') and requires repair sign-off'
      );
    }
    if (this.availability === 'RESERVED' &amp;&amp; this.reservedForStudentId !== studentId) {
      throw new InvalidAssetTransitionError(
        this.assetTag,
        this.availability,
        'checkOutTo',
        'reserved for ' + this.reservedForStudentId + ', not ' + studentId
      );
    }
    if (this.availability !== 'AVAILABLE' &amp;&amp; this.availability !== 'RESERVED') {
      throw new InvalidAssetTransitionError(
        this.assetTag,
        this.availability,
        'checkOutTo',
        'asset is not ready for checkout'
      );
    }
    this.availability = 'CHECKED_OUT';
    this.reservedForStudentId = null;
    this.borrowerId = studentId;
    this.dueAtIso = dueAtIso;
    this.record(atIso, 'CHECKED_OUT', clerkId, 'Handed to ' + studentId + ', due ' + dueAtIso);
  }

  clearQuarantineAfterRepair(technicianId: string, repairReportId: string, atIso: string): void {
    if (this.availability !== 'QUARANTINED') {
      throw new InvalidAssetTransitionError(
        this.assetTag,
        this.availability,
        'clearQuarantineAfterRepair',
        'asset is not in QUARANTINED state'
      );
    }
    if (!repairReportId.trim()) {
      throw new InvalidAssetTransitionError(
        this.assetTag,
        this.availability,
        'clearQuarantineAfterRepair',
        'repairReportId is required before returning asset to stock'
      );
    }
    this.availability = 'AVAILABLE';
    this.quarantineReason = null;
    this.record(atIso, 'QUARANTINE_CLEARED', technicianId, 'Verified repaired under report ' + repairReportId);
  }
}</code></pre>

<p>Now run <code>02-crud-vs-ubiquitous.ts</code> to watch the missing-guard business-logic bypass succeed against <code>DeviceManager</code> and get blocked twice by the state-machine guards inside <code>LoanableAsset</code>:</p>

<pre><code class="language-bash">node chay/swarch-6-1-ngon-ngu-chung/02-crud-vs-ubiquitous.ts</code></pre>

<div class="out">=== [BEFORE] CRUD ky thuat (DeviceManager + so ma thuat) ===
Sau khi bao hong  : {"id":"LAB-B204-OSC-042","status":3,"userId":"SE180123","note":"Probe CH1 cracked"}
Ke xau goi closeLoan -&gt; BYPASS THANH CONG: {"id":"LAB-B204-OSC-042","status":0,"userId":null,"note":null}

=== [AFTER] Ngon ngu chung (LoanableAsset - Intention-Revealing Interface) ===
Sau khi cach ly   : availability=QUARANTINED | reason=Probe CH1 cracked
Chan lach luat #1 : [LAB-B204-OSC-042] Cannot acceptCleanReturn while QUARANTINED: only a CHECKED_OUT asset can complete a clean return
Chan lach luat #2 : [LAB-B204-OSC-042] Cannot checkOutTo while QUARANTINED: asset is quarantined (Probe CH1 cracked) and requires repair sign-off
Sau khi sua xong  : availability=AVAILABLE | auditEntries=4
  - 2026-12-06T08:00:00Z | RESERVED | SE180123 | Reserved for student SE180123
  - 2026-12-06T08:10:00Z | CHECKED_OUT | CLERK-01 | Handed to SE180123, due 2026-12-08T17:00:00Z
  - 2026-12-07T14:00:00Z | QUARANTINED | CLERK-01 | Damage reported (lastHolder=SE180123): Probe CH1 cracked
  - 2026-12-08T09:30:00Z | QUARANTINE_CLEARED | TECH-07 | Verified repaired under report REP-2026-118</div>

<p><strong>Demo 3 — Enforce your Living Glossary automatically with a Node.js fitness script (a CI script that verifies an architectural rule):</strong> <code>03-living-glossary-lint.ts</code> loads <code>glossary/lending-glossary.json</code>, scans both <code>src/before/</code> and <code>src/after/</code> for every banned synonym, and verifies that every promised <code>codeSymbol</code> exists in the codebase (preventing Glossary Drift). Run it now:</p>

<pre><code class="language-bash">node chay/swarch-6-1-ngon-ngu-chung/03-living-glossary-lint.ts</code></pre>

<div class="out">=== [1] LIVING GLOSSARY SUMMARY (Single Source of Truth) ===
Glossary: lab-lending (Mượn trả Tài sản Phòng Lab) v1.0.0 | terms=6
  * LoanableAsset (Tài sản cho mượn) -&gt; symbols=[LoanableAsset, AssetAvailability] | avoid=[GodEquipment, DeviceManager, ItemData, HardwareRow]
  * AssetReservation (Đặt giữ tài sản) -&gt; symbols=[reserveFor] | avoid=[bookItem, holdFlag, setPending]
  * AssetCheckout (Bàn giao cho mượn) -&gt; symbols=[checkOutTo] | avoid=[updateStatus, setBorrowedFlag, assignDevice]
  * CleanReturn (Tiếp nhận trả máy đạt chuẩn) -&gt; symbols=[acceptCleanReturn] | avoid=[closeLoan, resetDevice, markDone]
  * DamageQuarantine (Cách ly kiểm định hư hỏng) -&gt; symbols=[quarantineForDamage, clearQuarantineAfterRepair] | avoid=[setBrokenFlag, disableDevice, forceAvailable]
  * InvalidAssetTransitionError (Lỗi chuyển trạng thái tài sản trái nghiệp vụ) -&gt; symbols=[InvalidAssetTransitionError] | avoid=[BadRequestError, GenericStatusError]

=== [AUDIT] src/before (files=1) ===
Verdict: FAIL | bannedHits=18 | missingSymbols=8
  [BANNED] device-manager.ts:4 found "ItemData" -&gt; use LoanableAsset (LoanableAsset, AssetAvailability)
  [BANNED] device-manager.ts:12 found "DeviceManager" -&gt; use LoanableAsset (LoanableAsset, AssetAvailability)
…
  [BANNED] device-manager.ts:21 found "bookItem" -&gt; use AssetReservation (reserveFor)
  [BANNED] device-manager.ts:28 found "assignDevice" -&gt; use AssetCheckout (checkOutTo)
  [BANNED] device-manager.ts:35 found "setBrokenFlag" -&gt; use DamageQuarantine (quarantineForDamage, clearQuarantineAfterRepair)
  [BANNED] device-manager.ts:43 found "updateStatus" -&gt; use AssetCheckout (checkOutTo)
  [BANNED] device-manager.ts:53 found "closeLoan" -&gt; use CleanReturn (acceptCleanReturn)
  [BANNED] device-manager.ts:63 found "BadRequestError" -&gt; use InvalidAssetTransitionError (InvalidAssetTransitionError)
  [DRIFT ] glossary term LoanableAsset expects symbol "LoanableAsset" but not found in code
…
  [DRIFT ] glossary term InvalidAssetTransitionError expects symbol "InvalidAssetTransitionError" but not found in code

=== [AUDIT] src/after (files=1) ===
Verdict: PASS | bannedHits=0 | missingSymbols=0</div>

<p><strong>Demo 4 — Automated regression suite with <code>node:test</code>:</strong> Wire both the state-machine invariants and the Living Glossary audit into CI using Node’s built-in test runner (zero extra dependencies):</p>

<pre><code class="language-bash">node --test chay/swarch-6-1-ngon-ngu-chung/04-ubiquitous-language.test.ts</code></pre>

<div class="out">✔ 1. GodEquipment cho phep va cham trang thai giua IoT va Hieu chuan (0.476792ms)
✔ 2. Tach 4 mo hinh theo ngu canh giu doc lap bat bien va chan muon may sai so (0.107791ms)
✔ 3. LoanableAsset chay tron vong doi nghiep vu hop le va luu bien ban (0.131208ms)
✔ 4. LoanableAsset chan vuot may trang thai (khac voi DeviceManager.closeLoan thieu guard) (0.325833ms)
✔ 5. Living Glossary Linter phat hien tu cam va glossary drift trong src/before (1.599708ms)
✔ 6. Living Glossary Linter bao PASS tren src/after (0 tu cam, 0 drift) (0.932666ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 95.552834</div>

<h3>6. Spring Boot 3.x and Java 21 counterpart (optional read for the Node.js track)</h3>
<p><em>Note for Node.js-track learners:</em> You do not need to memorize Spring annotations today — read this section to recognize how Java 21 teams express the exact same Ubiquitous Language principles when you interview at Java shops or collaborate with Spring Boot squads.</p>

<p><strong>Demo 5 (runs live on pure OpenJDK 21):</strong> Modern Java 21 pairs <code>sealed interface</code> with <code>record</code> so each domain state carries <em>only</em> the data valid in that state — eliminating nullable columns like <code>borrowerId</code> when an asset is <code>Available</code> or <code>damageNote</code> when it is <code>CheckedOut</code>. The file <code>chay/swarch-6-1-ngon-ngu-chung/05-JavaUbiquitousLanguageDemo.java</code> runs directly via JDK 21 single-file launch (pure JDK, no Spring container needed):</p>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/swarch-6-1-ngon-ngu-chung/05-JavaUbiquitousLanguageDemo.java</span>
sealed interface AssetAvailability permits Available, Reserved, CheckedOut, Quarantined {}
record Available() implements AssetAvailability {}
record Reserved(String studentId, String reservedAtIso) implements AssetAvailability {}
record CheckedOut(String borrowerId, String dueAtIso) implements AssetAvailability {}
record Quarantined(String inspectorId, String damageNote) implements AssetAvailability {}

void checkOutTo(String studentId, String dueAtIso) {
    switch (state) {
        case Available ignored -&gt; state = new CheckedOut(studentId, dueAtIso);
        case Reserved r when r.studentId().equals(studentId) -&gt; state = new CheckedOut(studentId, dueAtIso);
        case Reserved r -&gt; throw new IllegalStateException("[" + assetTag + "] Reserved for " + r.studentId());
        case Quarantined q -&gt; throw new IllegalStateException("[" + assetTag + "] Blocked: quarantined (" + q.damageNote() + ")");
        case CheckedOut c -&gt; throw new IllegalStateException("[" + assetTag + "] Already checked out to " + c.borrowerId());
    }
}</code></pre>

<div class="out">[JAVA21] Init      : LAB-B204-OSC-042 -&gt; AVAILABLE (ready for checkout)
[JAVA21] CheckedOut: LAB-B204-OSC-042 -&gt; CHECKED_OUT to SE180123 until 2026-12-08T17:00:00Z
[JAVA21] Quarantine: LAB-B204-OSC-042 -&gt; QUARANTINED by CLERK-01 (Probe CH1 cracked)
[JAVA21] Guarded   : [LAB-B204-OSC-042] Blocked: quarantined (Probe CH1 cracked)
[JAVA21] Repaired  : LAB-B204-OSC-042 -&gt; AVAILABLE (ready for checkout)</div>

<p><strong>Enforcing domain vocabulary in Spring Boot CI with ArchUnit</strong> (<em>illustrative snippet — not executed in this lesson because Maven/Gradle and ArchUnit are not installed in the authoring sandbox; the equivalent vocabulary check ran live in Demo 3 above</em>): Remember ArchUnit from <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>? Beyond package dependencies, ArchUnit can also forbid generic CRUD suffixes from sneaking into your domain package:</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative ArchUnit naming rule in a Spring Boot project (not executed here — requires ArchUnit)</span>
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;

@AnalyzeClasses(packages = "com.labflow.lending")
class LendingVocabularyArchTest {

    @ArchTest
    static final ArchRule domain_must_not_use_vague_crud_suffixes = classes()
        .that().resideInAPackage("..lending.domain..")
        .should().haveSimpleNameNotEndingWith("Manager")
        .andShould().haveSimpleNameNotEndingWith("Helper")
        .andShould().haveSimpleNameNotEndingWith("Util")
        .andShould().haveSimpleNameNotEndingWith("DTO")
        .because("Domain types must reflect the LabFlow Lending Ubiquitous Language (ADR-0036)");
}</code></pre>

<h3>7. Architectural trade-offs &amp; ADR-0036 for LabFlow AI</h3>
<p>Ubiquitous Language is powerful, yet like every architectural practice it carries real trade-offs — do not turn it into bureaucracy for trivial modules:</p>

<table>
  <thead>
    <tr>
      <th>What You Gain</th>
      <th>What You Pay</th>
      <th>When NOT to Invest Heavily</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Zero translation loss:</strong> BA, QA, and developers discuss bugs using identical names.</td>
      <td><strong>Upfront alignment time:</strong> Naming a concept takes real conversation with domain experts before coding.</td>
      <td><strong>Thin Tier-B CRUD modules</strong> (see <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Lesson 5.5</a>): <code>lab-announcements</code> or <code>lab-faq</code> have no rich business rules — clean REST naming is plenty.</td>
    </tr>
    <tr>
      <td><strong>Safer state machines:</strong> Explicit domain verbs expose missing transition guards and role checks during design and review, encouraging concrete guards inside the model that block business-logic bypasses.</td>
      <td><strong>Refactoring cost:</strong> When business insight changes, you must rename classes, tests, and <code>glossary.json</code> together.</td>
      <td><strong>Pure infrastructure / generic utilities:</strong> Email sandboxes, Cloudflare R2 upload wrappers, or HTTP retry helpers speak technical vocabulary by nature.</td>
    </tr>
    <tr>
      <td><strong>Faster onboarding:</strong> New OJT interns read <code>glossary/*.json</code> and understand the module in minutes.</td>
      <td><strong>Cross-context mapping:</strong> Splitting "Equipment" into 4 models requires linking by <code>physicalTag</code> and syncing via events or APIs.</td>
      <td><strong>Throwaway prototypes / hackathons:</strong> Speed of discovery beats formal glossary CI gates during a 48-hour spike.</td>
    </tr>
  </tbody>
</table>

<p><strong>ADR-0036 (full copy-ready MADR — Markdown Any Decision Records, a standard Markdown template capturing Context, Decision, and Consequences — stored at <code>chay/swarch-6-1-ngon-ngu-chung/ADR-0036-labflow-ubiquitous-language-and-living-glossary.md</code>):</strong> Continuing LabFlow AI’s ADR log after <code>ADR-0035</code> in <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-6-lab">Lesson 5.6</a>, this decision locks how LabFlow AI governs domain vocabulary:</p>

<pre><code class="language-text"># ADR-0036: Ubiquitous Language &amp; Living Glossary Governance for LabFlow AI
- Status: Accepted (2026-12-06)
- Deciders: LabFlow AI Architecture &amp; Backend Squad, Lab Stockroom Lead
- Related: ADR-0034 (Selective Module Tiers), ADR-0035 (CI Boundary Gates)

Context:
  "Equipment" ("Thiet bi") meant 4 incompatible things across Lending, Calibration,
  IoT Telemetry, and Accounting. A single Equipment class caused status overwrite
  collisions and unguarded CRUD verbs (updateStatus/closeLoan) that bypassed damage quarantine.

Decision:
  1. Split overloaded terms by context: LoanableAsset, CalibratedInstrument,
     TelemetryNode, FixedAssetRecord, linked only by stable physicalTag.
  2. Store bilingual Living Glossaries (glossary/&lt;context&gt;-glossary.json) in Git
     for all Tier-A and Middle-Tier modules.
  3. Enforce bannedSynonyms &amp; symbol alignment in CI (Node Living Glossary Linter;
     ArchUnit naming rules for Java/Spring modules).
  4. Exempt thin Tier-B CRUD modules (lab-announcements, lab-faq) from heavy ceremony.

Consequences:
  + Code mirrors stockroom conversations; invalid transitions fail closed.
  - Renaming domain insights requires coordinated PRs updating code + glossary.json.</code></pre>

<h3>8. How companies actually do this</h3>
<ul>
  <li><strong>At outsourcing firms (like FPT Software OJT):</strong> Clients from Japan, the US, or Europe bring deep domain terms (insurance policy endorsement, logistics bill of lading, banking settlement). The Bridge Software Engineer (BrSE) or BA usually maintains a bilingual glossary sheet. <strong>Day-1 OJT survival tip:</strong> ask for the project glossary before writing your first ticket. Never auto-translate Japanese or Vietnamese business terms into ad-hoc English class names — if a term is missing, ask the BrSE/BA and propose adding one canonical spelling to the glossary so QA, backend, and client logs match.</li>
  <li><strong>During Pull Request reviews:</strong> Strong reviewers do not stop at null checks; they review <em>domain language</em> (connects with <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-4-checklist">Agile Teamwork · Lesson 4.4</a>). A comment like <em>"Stockroom calls this <code>quarantineForDamage</code>, not <code>setBrokenFlag</code> — let’s rename so it matches ADR-0036"</em> saves months of future confusion.</li>
  <li><strong>Evolving the language (Continuous Refactoring):</strong> Ubiquitous Language is never frozen on Day 1. In Sprint 1 your team may only know <code>Borrow</code> and <code>Return</code>; by Sprint 4 you discover <code>Reserve</code> and <code>Quarantine</code>. Modern IDEs (VS Code / IntelliJ <em>Rename Symbol</em>) make renaming inside a bounded core cheap — treat renaming as healthy model refinement, not wasted work. (Renaming a live production SQL column is costlier and requires expand-contract migrations — adding the new column alongside the old one, backfilling and switching reads/writes over, then dropping the old column without downtime — so keep clean code names in your domain model even while the persistence adapter temporarily maps to an older column name.)</li>
</ul>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] What is Ubiquitous Language in DDD — is it just "good variable naming"?</strong><br>
  <em>Model answer:</em> No. Good variable naming is a local coding habit; Ubiquitous Language is a shared agreement between business stakeholders and engineers inside a specific context, reflected consistently across conversations, tickets, domain classes, methods, states, and tests so nobody has to translate between business speech and code.<br>
  <em>Follow-up "why" probe:</em> "Our team speaks Vietnamese in meetings but writes code in English — how do you apply Ubiquitous Language?" → Keep one canonical English identifier per concept and map it 1-to-1 to the official Vietnamese business phrase in a Living Glossary committed to Git, banning ad-hoc synonyms.<br>
  <em>Common mistake:</em> Saying "it means using the exact same definition of every word across the entire company." That creates God Models instead of context-bounded languages.</li>

  <li><strong>[Fresher / 1–2 years] Two departments use the same word ("Equipment" or "Order") with different meanings. How do you model that?</strong><br>
  <em>Model answer:</em> Separate them into distinct context-specific models (e.g., <code>LoanableAsset</code> for Lending vs. <code>TelemetryNode</code> for IoT) that share only a stable reference ID (<code>physicalTag</code>). Each model owns its own states and invariants so one team’s update cannot corrupt another team’s rule.<br>
  <em>Follow-up "why" probe:</em> "Why not just keep one table and add a <code>type</code> column to avoid extra classes?" → A single table accumulates sparse <code>NULL</code> columns, mixes unrelated lifecycles (like IoT heartbeat vs. calibration lock), and creates tight coupling whenever one department changes rules.<br>
  <em>Common mistake:</em> Reaching for inheritance (<code>class IoTEquipment extends Equipment</code>), which breaks immediately when the exact same physical machine is simultaneously a loanable asset, a calibrated instrument, an IoT node, and a fixed accounting asset.</li>

  <li><strong>[1–2 years] How do you stop a domain glossary from going stale after three months?</strong><br>
  <em>Model answer:</em> Keep it as structured data in Git next to the code (<code>glossary/*.json</code>), require updating it in the same PR as domain changes, and run an automated CI fitness check (a script executed in CI to verify an architectural property, like Demo 3) that flags both banned CRUD terms and glossary symbols missing from the codebase.<br>
  <em>Follow-up "why" probe:</em> "What if the business renames a concept that already sits in a 10-million-row production database table?" → Rename the domain model and Living Glossary immediately so new code stays clear, map the old SQL table/column inside the persistence adapter, and schedule a safe zero-downtime migration only if the DB rename is worth the risk.<br>
  <em>Common mistake:</em> Answering "we remind people to update Confluence once a quarter" — manual wiki reminders always fail under sprint pressure.</li>

  <li><strong>[Mid / Senior · 3+ years] You must integrate with a legacy university database whose tables are named <code>TBL_EQ_01</code> with <code>FLG_STS = 9</code>. How do you protect Ubiquitous Language?</strong><br>
  <em>Model answer:</em> Isolate the ugly legacy schema behind an <strong>Anti-Corruption Layer (ACL)</strong> adapter at the system boundary (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">10.4</a>) that translates <code>FLG_STS = 9</code> into <code>QUARANTINED</code> before data enters the domain core.<br>
  <em>Follow-up "why" probe:</em> "When would you intentionally skip formal DDD Ubiquitous Language and Living Glossary gates?" → On thin Tier-B CRUD modules (like FAQ or noticeboards) or pure infrastructure utilities where the overhead brings no domain-modeling payoff.<br>
  <em>Common mistake:</em> Copying legacy database column names directly into core entities and HTTP JSON responses "to save writing a mapper."</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run all four Node.js demos in <code>chay/swarch-6-1-ngon-ngu-chung/</code> (<code>01-equipment-four-meanings.ts</code>, <code>02-crud-vs-ubiquitous.ts</code>, <code>03-living-glossary-lint.ts</code>, and <code>node --test chay/swarch-6-1-ngon-ngu-chung/04-ubiquitous-language.test.ts</code>) and verify all 6 tests pass.</li>
  <li>Open <code>chay/swarch-6-1-ngon-ngu-chung/glossary/lending-glossary.json</code> and add a 7th term: <code>AssetRetirement</code> ("Thanh lý tài sản khỏi kho mượn") with <code>codeSymbols: ["retireAsset"]</code> and <code>bannedSynonyms: ["deleteDevice", "softDeleteItem"]</code>.</li>
  <li>Run <code>node chay/swarch-6-1-ngon-ngu-chung/03-living-glossary-lint.ts</code> immediately — observe the linter report <code>[DRIFT] glossary term AssetRetirement expects symbol "retireAsset" but not found in code</code> on <code>src/after</code>!</li>
  <li>Add <code>'RETIRED'</code> to <code>AssetAvailability</code> and implement <code>retireAsset(supervisorId: string, reason: string, atIso: string)</code> inside <code>chay/swarch-6-1-ngon-ngu-chung/src/after/loanable-asset.ts</code> so a <code>CHECKED_OUT</code> asset cannot be retired (throws <code>InvalidAssetTransitionError</code>), then add a 7th test in <code>04-ubiquitous-language.test.ts</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>03-living-glossary-lint.ts</code> prints <code>Verdict: PASS | bannedHits=0 | missingSymbols=0</code> for <code>src/after</code> with <code>terms=7</code>, and <code>node --test chay/swarch-6-1-ngon-ngu-chung/04-ubiquitous-language.test.ts</code> prints <code>pass 7 / fail 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Ubiquitous Language</span><span class="v">A single shared vocabulary used by both domain experts and developers across speech, tickets, code, and tests inside one context.</span></div>
  <div class="kv"><span class="k">Domain Expert</span><span class="v">The person who truly understands how the business operates (e.g., Lab Stockroom Lead, Calibration Engineer), not necessarily the software engineer.</span></div>
  <div class="kv"><span class="k">Mental Translation Tax</span><span class="v">The cognitive friction and bug risk created whenever developers must mentally translate business speech into generic CRUD/DB terms.</span></div>
  <div class="kv"><span class="k">Living Glossary</span><span class="v">A structured bilingual glossary stored in Git beside the code and verified automatically by CI against banned words and drift.</span></div>
  <div class="kv"><span class="k">Intention-Revealing Interface</span><span class="v">Naming classes, methods, states, and errors after the exact business intent so callers understand what happens without reading the body.</span></div>
  <div class="kv"><span class="k">Glossary Drift</span><span class="v">The divergence that occurs when code is renamed without updating the glossary (or vice versa), rendering documentation untrustworthy.</span></div>
  <div class="kv"><span class="k">God Model</span><span class="v">An overloaded mega-class or table (like a single <code>Equipment</code> for 4 departments) whose fields and statuses collide across unrelated workflows.</span></div>
  <div class="kv"><span class="k">Invariant</span><span class="v">A business rule that must always hold true across every operation — for example, a <code>QUARANTINED</code> asset can never be checked out.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>One everyday noun like "Equipment" often hides multiple incompatible domain models — in LabFlow AI it splits into <code>LoanableAsset</code>, <code>CalibratedInstrument</code>, <code>TelemetryNode</code>, and <code>FixedAssetRecord</code>.</li>
  <li>Ubiquitous Language eliminates the Mental Translation Tax inside one context; it does <em>not</em> force the whole organization into one mega-dictionary.</li>
  <li>A Living Glossary stored as JSON in Git and scanned in CI stops vague CRUD names (<code>DeviceManager</code>, <code>updateStatus</code>, <code>closeLoan</code>) and catches Glossary Drift automatically.</li>
  <li>Good naming alone cannot stop replay attacks — state-machine transition guards and authorization checks do; however, replacing generic <code>updateStatus(id, 0)</code> with Intention-Revealing Interfaces (<code>acceptCleanReturn</code> vs. <code>clearQuarantineAfterRepair</code>) exposes missing guards so business-logic bypasses are caught and blocked inside <code>LoanableAsset</code>.</li>
  <li>Apply full glossary discipline to rich core/middle-tier modules (ADR-0036), not thin Tier-B CRUD lists — next up, <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Lesson 6.2</a> teaches how to classify Core, Supporting, and Generic Subdomains so you know exactly where to invest.</li>
  <li>Explore how Strategic DDD fits into your career track on <a href="/roadmap/software-architect">/roadmap/software-architect</a> and <a href="/roadmap/backend">/roadmap/backend</a>.</li>
</ul>

<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">EventStorming Official Site</span><span class="lc-sub">Alberto Brandolini’s workshop technique for discovering Ubiquitous Language and domain events collaboratively with business experts (covered in Lesson 6.5).</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Official hub for MADR templates and tooling used to document decisions like ADR-0036 right inside your Git repository.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Architecture Testing for Java</span><span class="lc-sub">Enforce package boundaries and domain vocabulary naming rules automatically inside JUnit tests for Spring Boot projects.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith Documentation</span><span class="lc-sub">Official Spring project for structuring modular monoliths around business domains and verifying module boundaries in tests.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in <code>node:test</code> and <code>node:fs</code> APIs used to build our zero-dependency Living Glossary Linter in Demos 3 and 4.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.1 · Domain-Driven Design chiến lược</span>
<h2>Ngôn ngữ chung: chấm dứt cảnh "vừa code vừa dịch thầm" giữa nghiệp vụ và mã nguồn</h2>
<p class="lead">Suốt Chương 5 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Bài 5.1</a> tới <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-6-lab">5.6</a>), bạn đã dựng bức tường kiến trúc lục giác (hexagonal) để bảo vệ lõi nghiệp vụ khỏi framework và cơ sở dữ liệu. Giờ Chương 6 mở ra <strong>Strategic Domain-Driven Design (DDD chiến lược — Thiết kế hướng miền ở tầm tổng thể)</strong> bằng câu hỏi cốt tử tiếp theo: <em>bên trong cái lõi sạch đó thật sự có những gì, và ta đặt tên chúng ra sao?</em> Nếu cô thủ kho phòng lab nói "cách ly kiểm định chiếc máy hiện sóng nứt đầu dò" mà trong code lại viết <code>DeviceManager.updateStatus(id, 3)</code>, cả đội sẽ đốt thời gian mỗi sprint cho việc dịch thầm trong đầu — và các lỗi vòng đời tinh vi sẽ lọt thẳng lên production.</p>

<div class="callout ok"><p>↪ <strong>Đã học trên nền tảng ở</strong> (nhắc nhanh phần nền — bài này không giảng lại cú pháp cơ bản):</p>
<ul>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 · Bài 7.2 — Kiến trúc hiện đại</a>: giới thiệu một dòng nhập môn về Ubiquitous Language ("code và hội thoại dùng cùng các thuật ngữ miền") và nhắc tránh áp quá tay cho đồ án nhỏ.</li>
  <li><a href="/courses/api-design/learn?lessonSlug=api-1-4-dat-ten">API Design · Bài 1.4 — Đặt tên, kiểu chữ và nhất quán</a>: quy ước <code>camelCase</code>/<code>snake_case</code>, định dạng ngày giờ, tiền và mã định danh trên JSON HTTP.</li>
  <li><a href="/courses/spring-boot/learn?lessonSlug=sb-moc-2">Spring Boot · Mốc dự án 2 — Domain bằng Java hiện đại</a>: dùng Java <code>record</code> và <code>sealed</code> để biểu diễn trạng thái miền.</li>
</ul>
<p>Ở bài này, ta đi sâu vào <strong>thiết kế từ vựng trong DDD chiến lược</strong>: mổ xẻ vì sao chỉ một chữ "thiết bị" lại tách thành bốn mô hình xung đột nhau trong LabFlow AI, tự dựng <strong>Bảng thuật ngữ sống (Living Glossary)</strong> bằng JSON nằm ngay trong Git kèm máy kiểm tự động trong CI để tài liệu không bao giờ bám bụi, đổi tên code từ kiểu CRUD kỹ thuật sang <strong>Giao diện bộc lộ ý định (Intention-Revealing Interface)</strong> trên cả Node.js/TypeScript lẫn Java 21, và chốt quy ước thành <strong>ADR-0036</strong>.</p></div>

<h3>1. Từ "thiết bị" có mấy nghĩa trong LabFlow — và vì sao cả đội cãi nhau suốt tuần?</h3>
<p>Khi Eric Evans xuất bản cuốn <em>Domain-Driven Design</em> (2003), ông chỉ ra một thảm hoạ lặp đi lặp lại ở các dự án phần mềm thực tế: <strong>chuyên gia miền (domain expert)</strong> — tức cô thủ kho, kỹ sư hiệu chuẩn, kế toán, bác sĩ — nói bằng thứ tiếng nghiệp vụ rất chính xác, còn lập trình viên lại nói thứ "tiếng kỹ thuật" đầy bảng, cờ (flag), <code>Manager</code>, <code>DTO</code> và mã số <code>status = 0, 1, 2, 3</code>. Mọi cuộc họp đều cần một người ngồi dịch qua dịch lại. Yêu cầu nghiệp vụ được dịch sang ticket Jira, ticket dịch sang tên lớp, tên lớp dịch sang cột SQL — y hệt trò chơi <em>Tam sao thất bản</em>, mỗi chặng lại rơi rụng một ít luật nghiệp vụ quan trọng.</p>

<p><strong>Liên tưởng đời thường — Chữ "đơn" ở ba phòng ban trong trường đại học:</strong> Bạn bước vào trường và nói "em muốn huỷ đơn". Ở Phòng Đào tạo, <em>đơn xin nghỉ học</em> đi theo hạn chót học vụ; ở Phòng Kế toán, <em>hoá đơn học phí</em> đi theo quy định tài chính; ở Căn tin, <em>đơn đặt cơm trưa</em> đi theo thực đơn bếp. Cả ba nơi đều dùng cùng một chữ "đơn" rất đời thường — nhưng nếu ép cả ba phòng phải điền chung vào <em>một tờ biểu mẫu giấy 40 ô duy nhất</em>, nhân viên phòng nào cũng ngập trong các ô bỏ trống và luật chéo nhau.</p>

<p>Nhìn ngay vào <strong>LabFlow AI</strong>. Xét đúng một chiếc máy hiện sóng vật lý <em>Tektronix TBS1052C</em> đặt trên kệ phòng B204 có tem vật lý <code>PHYS-OSC-042</code>. Khi bốn nhóm người dùng nhắc tới "thiết bị đó", họ thực chất đang nói về <strong>bốn mô hình hoàn toàn khác nhau</strong>:</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Kho &amp; Mượn trả → <code>LoanableAsset</code> (Tài sản cho mượn)</div>
      <div class="lz-nsub"><strong>Ai nói:</strong> Thủ kho phòng lab &amp; sinh viên. <strong>Quan tâm gì:</strong> mã vạch kho (<code>assetTag</code>), ai đang cầm máy, hạn trả và vòng đời sẵn sàng (<code>AVAILABLE</code>, <code>RESERVED</code>, <code>CHECKED_OUT</code>, <code>QUARANTINED</code>). Họ không quan tâm máy khấu hao mấy năm hay chạy firmware gì.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Hiệu chuẩn &amp; Kiểm định → <code>CalibratedInstrument</code> (Dụng cụ hiệu chuẩn)</div>
      <div class="lz-nsub"><strong>Ai nói:</strong> Kỹ sư hiệu chuẩn. <strong>Quan tâm gì:</strong> số sê-ri nhà sản xuất (<code>serialNumber</code>), ngưỡng sai số cho phép (<code>0.5%</code>), ngày hết hạn chứng chỉ và trạng thái đo lường (<code>CALIBRATED</code>, <code>DUE_SOON</code>, <code>OUT_OF_TOLERANCE</code>).</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Thu dữ liệu IoT → <code>TelemetryNode</code> (Nút cảm biến truyền tin)</div>
      <div class="lz-nsub"><strong>Ai nói:</strong> Lập trình viên nhúng / IoT. <strong>Quan tâm gì:</strong> địa chỉ phần cứng EUI (<code>00:1A:2B:3C:4D:42</code>), chủ đề MQTT, phiên bản firmware, mốc nhịp sống gần nhất (<code>lastHeartbeatAt</code>) và kết nối mạng (<code>ONLINE</code>, <code>STALE</code>, <code>OFFLINE</code>).</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Kế toán &amp; Mua sắm trường → <code>FixedAssetRecord</code> (Tài sản cố định)</div>
      <div class="lz-nsub"><strong>Ai nói:</strong> Phòng thiết bị &amp; tài vụ. <strong>Quan tâm gì:</strong> mã tài sản trường (<code>FPTU-FA-2024-0842</code>), nguyên giá mua (<code>18.500.000 VNĐ</code>), chu kỳ khấu hao 5 năm và trạng thái sổ sách (<code>ACTIVE</code>, <code>FULLY_DEPRECIATED</code>, <code>DISPOSED</code>).</div>
    </div>
  </div>
</div>

<p><strong>Thuế dịch thầm (Mental Translation Tax) và tai nạn va chạm trạng thái:</strong> Giả sử một lập trình viên muốn "cho gọn" bằng cách nhét cả bốn khái niệm vào đúng một lớp <code>Equipment</code> có một cột <code>status</code> chung. Sáng thứ Hai, kỹ sư hiệu chuẩn kiểm tra thấy <code>PHYS-OSC-042</code> đo sai số vượt quá <code>0.5%</code> nên đánh dấu <code>status = 'OUT_OF_TOLERANCE'</code>. Năm phút sau, bộ thu IoT nhận được gói tin nhịp sống (heartbeat) từ ổ cắm thông minh gắn vào máy hiện sóng đó và ngoan ngoãn ghi đè đúng cột ấy thành <code>status = 'ONLINE'</code>! Tới 8h30, luồng mượn trả kiểm tra <code>status !== 'OUT_OF_TOLERANCE'</code>, thấy đang <code>ONLINE</code>, thế là bàn giao ngay chiếc máy đo sai số cho sinh viên <code>SE180123</code> mang vào phòng thi thực hành. Bạn sẽ thấy tận mắt tai nạn này chạy thật ở Demo 1 phía dưới.</p>

<p><strong>Ngôn ngữ chung (Ubiquitous Language) thật sự là gì — và KHÔNG phải là gì?</strong> <em>Ubiquitous Language</em> là một bộ từ vựng chặt chẽ được cả chuyên gia nghiệp vụ lẫn lập trình viên dùng chung <strong>trong phạm vi một ngữ cảnh xác định</strong> — và phản chiếu nguyên vẹn vào mã nguồn, bài test, API và sơ đồ. Điểm tối quan trọng cần nhớ: "chung" <strong>KHÔNG</strong> có nghĩa là bắt cả tổ chức phải gộp tất cả phòng ban vào một cuốn từ điển khổng lồ với đúng một định nghĩa cho từ "Thiết bị". Mọi nỗ lực xây một mô hình thống nhất toàn công ty đều biến thành quái vật mơ hồ. Thay vào đó, mỗi ngữ cảnh nói thứ ngôn ngữ sắc nét của riêng nó (<code>LoanableAsset</code> tách khỏi <code>TelemetryNode</code>), và các ngữ cảnh chỉ nối với nhau bằng một mã vật lý bất biến (<code>physicalTag</code>). Lưu ý rằng <code>physicalTag</code> chỉ là một khoá tham chiếu chung (như tem mã vạch dán trên thân máy), không phải phép nối bảng CSDL trực tiếp — cách các ngữ cảnh tách riêng này đồng bộ trạng thái với nhau qua sự kiện hoặc API sẽ được học ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4</a>. Ranh giới nơi một ngôn ngữ giữ được ý nghĩa nhất quán gọi là <strong>Bounded Context (Ngữ cảnh có ranh giới)</strong> — ta sẽ học cách vẽ ranh giới này thật kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a> và cách khám phá nó qua buổi workshop ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Bài 6.5</a>.</p>

<p><strong>Ngôn ngữ và mô hình là MỘT — và cách đội thật sự "đào" ra nó:</strong> Ý cốt lõi của Eric Evans là Ngôn ngữ chung không phải lớp sơn đổi tên phủ lên thiết kế cũ; ngôn ngữ và mô hình miền là một thể thống nhất. Mỗi khi hội thoại với chuyên gia nghiệp vụ lộ ra một từ mới hoặc một chỗ diễn đạt không khớp, đội phải sửa <em>cả mô hình lẫn mã nguồn</em> chứ không chỉ đổi tên biến. Ví dụ ngay trong LabFlow: giả sử Sprint 1 mô hình chỉ có một cờ boolean <code>isBroken</code>, nhưng khi họp cô thủ kho nói rõ "máy nứt đầu dò phải đem đi <em>cách ly</em>, khoá mượn cho tới khi kỹ thuật viên ký biên bản sửa". Đổi <code>isBroken</code> thành <code>isQuarantined</code> là chưa đủ — đội phải nâng cấp mô hình bằng cách thêm trạng thái vòng đời <code>QUARANTINED</code> cùng hai thao tác có điều kiện kiểm riêng (<code>quarantineForDamage</code> và <code>clearQuarantineAfterRepair</code>). Trong thực tế, đội "đào" ngôn ngữ chung bằng ba thói quen: <strong>nói to mô hình ngay trong cuộc họp</strong> (câu nào nghe gượng gạo với chuyên gia là dấu hiệu mô hình đang sai), <strong>viết ví dụ cụ thể và bài test bằng đúng lời chuyên gia</strong>, và tổ chức workshop cộng tác như <strong>EventStorming</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Bài 6.5</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gom cả bốn phòng ban vào một "Siêu mô hình" (God Model) <code>Equipment</code> duy nhất.</strong> Ngày đầu tiên trông nó rất gọn ("cùng một cái máy, việc gì phải tạo tận 4 lớp?"). Tới tháng thứ ba, bảng <code>equipment</code> phình thành 40 cột mà dòng nào cũng để trống <code>NULL</code> hơn nửa số cột, trạng thái đè nhau chan chát (<code>status = 3</code> là đang cách ly hư hỏng, đang mất kết nối IoT, hay đã thanh lý kế toán?), và một sửa đổi nhỏ bên tài vụ làm vỡ luôn luồng thu dữ liệu IoT. <strong>Cách tránh:</strong> Cho mỗi ngữ cảnh nghiệp vụ một mô hình và bộ từ vựng gọn gàng của riêng nó, chỉ liên kết qua một mã tham chiếu ổn định như <code>physicalTag</code>.</p></div>

<h3>2. Bảng thuật ngữ sống (Living Glossary): biến từ vựng thành tài sản trong Git thay vì file Word bám bụi</h3>
<p>Phần lớn các đội làm phần mềm đều từng thử lập bảng thuật ngữ một lần: tuần đầu tiên, BA viết một tệp <em>Bang_Thuat_Ngu_Final_v2.docx</em> hoặc một trang Confluence dài 6 trang, thả link vào nhóm chat, rồi chẳng ai mở ra nữa. Chỉ sau vài sprint, code tiến hoá, khái niệm mới mọc ra, còn trang wiki thì âm thầm lỗi thời. Trong DDD, một bảng thuật ngữ nằm tách khỏi mã nguồn và không có máy kiểm tự động là một bảng thuật ngữ đã chết.</p>

<p><strong>Liên tưởng đời thường — Bảng điện tử trên cửa lên máy bay đồng bộ trực tiếp với đài điều hành vs. tờ lịch bay in giấy từ sáu tháng trước:</strong> Hành khách tin bảng điện tử trên Cửa 12 vì nó đọc thẳng từ cùng hệ thống điều phối mà phi công và mặt đất đang vận hành; không ai tin tờ lịch bay in giấy nhét trong ngăn kéo. Một <strong>Bảng thuật ngữ sống (Living Glossary)</strong> hoạt động giống bảng điện tử ấy: nó nằm ngay trong kho Git cạnh mã nguồn, được cập nhật trong <em>cùng một Pull Request</em> với code miền, và được bộ kiểm tự động trong CI canh gác mỗi lần push.</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bước 1 · Chốt từ</span>
    <span class="lz-t">Ghi đúng tiếng nghiệp vụ</span>
    <span class="lz-d">Khi họp nghiệp vụ hoặc làm rõ yêu cầu, chốt cặp tên Anh–Việt chuẩn, các bất biến (invariant — luật nghiệp vụ luôn phải đúng) và danh sách từ mơ hồ bị cấm.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 2 · Lưu Git</span>
    <span class="lz-t">Sửa glossary.json cùng PR</span>
    <span class="lz-d">Cập nhật <code>glossary/lending-glossary.json</code> ngay trong cùng PR thêm lớp/hàm miền — một nguồn sự thật duy nhất (Single Source of Truth).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 3 · Kiểm CI</span>
    <span class="lz-t">Chạy Glossary Linter</span>
    <span class="lz-d">Script nhẹ quét thư mục domain để bắt từ cấm kiểu CRUD (<code>DeviceManager</code>, <code>updateStatus</code>) và kiểm mọi ký hiệu trong bảng có thật trong code.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 4 · Tiến hoá</span>
    <span class="lz-t">Đổi tên đồng bộ khi hiểu sâu</span>
    <span class="lz-d">Khi hiểu biết về nghiệp vụ sâu thêm, cập nhật đồng bộ cả mô hình/mã nguồn lẫn mục trong glossary để chặn tình trạng lệch tài liệu (Glossary Drift).</span>
  </div>
</div>

<p>Đặt cạnh nhau hai cách quản lý từ vựng dự án để thấy sự khác biệt:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Bảng thuật ngữ tĩnh (Word / Confluence)</th>
      <th>Bảng thuật ngữ sống trong Git (<code>glossary/*.json</code> + CI)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Nơi lưu trữ</strong></td>
      <td>Nằm trên Drive hoặc Wiki tách biệt khỏi mã nguồn.</td>
      <td>Lưu lịch sử phiên bản bằng Git ngay cạnh module (<code>glossary/lending-glossary.json</code>).</td>
    </tr>
    <tr>
      <td><strong>Phát hiện lệch (Drift)</strong></td>
      <td>Không có — bảng âm thầm lạc hậu chỉ sau vài sprint.</td>
      <td>CI báo đỏ ngay nếu code đổi tên ký hiệu mà quên sửa bảng thuật ngữ (hoặc ngược lại).</td>
    </tr>
    <tr>
      <td><strong>Chặn tên mơ hồ</strong></td>
      <td>Hoàn toàn phụ thuộc trí nhớ của người review PR.</td>
      <td>Bộ quét tự động bắt ngay <code>bannedSynonyms</code> (<code>DeviceManager</code>, <code>closeLoan</code>, <code>setBrokenFlag</code>) trước khi reviewer phải mở PR.</td>
    </tr>
    <tr>
      <td><strong>Đội song ngữ (Việt + Anh)</strong></td>
      <td>Mỗi dev tự dịch từ tiếng Việt sang tiếng Anh một kiểu.</td>
      <td>Mỗi mục chốt 1-đổi-1 một <code>term</code> tiếng Anh chuẩn với tên nghiệp vụ tiếng Việt (<code>vietnamese</code>).</td>
    </tr>
  </tbody>
</table>

<p><strong>Mẫu Bảng thuật ngữ sống hoàn chỉnh cho LabFlow AI (ngữ cảnh <code>lab-lending</code>):</strong> Dưới đây là đúng nội dung cấu trúc của tệp <code>chay/swarch-6-1-ngon-ngu-chung/glossary/lending-glossary.json</code> chạy trong Demo 3. Trong bảng này, <strong>bất biến (invariant)</strong> là luật nghiệp vụ <em>luôn phải đúng</em> dù ai gọi code theo đường nào — ví dụ: không bao giờ cho mượn máy đang ở trạng thái <code>QUARANTINED</code>. Bạn có thể chép nguyên cấu trúc JSON này sang đồ án SWP391 / SEP490 của mình:</p>

<table>
  <thead>
    <tr>
      <th>Thuật ngữ chuẩn (EN)</th>
      <th>Tên nghiệp vụ (VI)</th>
      <th>Ký hiệu trong code</th>
      <th>Từ cấm / mơ hồ (CI chặn)</th>
      <th>Bất biến cốt lõi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>LoanableAsset</code></td>
      <td>Tài sản cho mượn</td>
      <td><code>LoanableAsset</code>, <code>AssetAvailability</code></td>
      <td><code>GodEquipment</code>, <code>DeviceManager</code>, <code>ItemData</code>, <code>HardwareRow</code></td>
      <td><code>assetTag</code> duy nhất; chỉ cho mượn khi <code>AVAILABLE</code> hoặc <code>RESERVED</code> đúng người.</td>
    </tr>
    <tr>
      <td><code>AssetReservation</code></td>
      <td>Đặt giữ tài sản</td>
      <td><code>reserveFor</code></td>
      <td><code>bookItem</code>, <code>holdFlag</code>, <code>setPending</code></td>
      <td>Chỉ đặt giữ được khi tài sản đang <code>AVAILABLE</code>.</td>
    </tr>
    <tr>
      <td><code>AssetCheckout</code></td>
      <td>Bàn giao cho mượn</td>
      <td><code>checkOutTo</code></td>
      <td><code>updateStatus</code>, <code>setBorrowedFlag</code>, <code>assignDevice</code></td>
      <td>Không bao giờ bàn giao tài sản đang <code>QUARANTINED</code>; tôn trọng người đã đặt giữ.</td>
    </tr>
    <tr>
      <td><code>CleanReturn</code></td>
      <td>Tiếp nhận trả máy đạt chuẩn</td>
      <td><code>acceptCleanReturn</code></td>
      <td><code>closeLoan</code>, <code>resetDevice</code>, <code>markDone</code></td>
      <td>Chỉ hợp lệ khi đang <code>CHECKED_OUT</code>; đưa tài sản về lại <code>AVAILABLE</code>.</td>
    </tr>
    <tr>
      <td><code>DamageQuarantine</code></td>
      <td>Cách ly kiểm định hư hỏng</td>
      <td><code>quarantineForDamage</code>, <code>clearQuarantineAfterRepair</code></td>
      <td><code>setBrokenFlag</code>, <code>disableDevice</code>, <code>forceAvailable</code></td>
      <td>Bắt buộc có <code>inspectorId</code> + mô tả hỏng; không thể bỏ qua biên bản sửa chữa.</td>
    </tr>
    <tr>
      <td><code>InvalidAssetTransitionError</code></td>
      <td>Lỗi chuyển trạng thái trái nghiệp vụ</td>
      <td><code>InvalidAssetTransitionError</code></td>
      <td><code>BadRequestError</code>, <code>GenericStatusError</code></td>
      <td>Mang đủ <code>assetTag</code>, <code>currentState</code> và <code>attemptedAction</code>.</td>
    </tr>
  </tbody>
</table>

<h3>3. Tên trong code theo tên nghiệp vụ: từ CRUD kỹ thuật sang giao diện bộc lộ ý định</h3>
<p>Có bảng thuật ngữ rồi, thói quen khó bỏ nhất của lập trình viên backend là viết <strong>code mang giọng CSDL/CRUD vô hồn</strong> ngay bên trong lõi miền. Vì mới học ta tiếp xúc REST và SQL trước, nên mọi thứ đều bị biến thành <code>create</code>, <code>updateStatus</code>, <code>setFlag</code>, <code>DataManager</code> và những con số ma thuật (<code>0, 1, 2, 3</code>). Eric Evans gọi liều thuốc giải cho bệnh này là <strong>Intention-Revealing Interface (Giao diện bộc lộ ý định)</strong>: chỉ cần đọc tên lớp, tên hàm, tên tham số, tên trạng thái và tên ngoại lệ là người mới hiểu ngay <em>quyết định nghiệp vụ nào đang diễn ra</em> mà không phải chui vào đọc từng dòng thân hàm.</p>

<p><strong>Liên tưởng đời thường — Cần gạt trong buồng lái máy bay vs. số thứ tự dây điện:</strong> Trên bảng điều khiển buồng lái, cần gạt ghi rõ <em>"Thả / Thu càng hạ cánh"</em> (<code>deployLandingGear()</code>), chứ không ghi <em>"Đặt biến cờ rơ-le thuỷ lực kênh số 4 bằng true"</em> (<code>setRelayFlag(4, true)</code>). Bên dưới phần cứng, kéo cần gạt vẫn đóng điện cho rơ-le số 4 — cũng giống như <code>loanableAsset.quarantineForDamage(...)</code> cuối cùng vẫn chạy lệnh <code>UPDATE</code> xuống PostgreSQL — nhưng bề mặt giao tiếp nói đúng ngôn ngữ của phi công để không ai gạt nhầm trong lúc căng thẳng.</p>

<p>So sánh trực tiếp kiểu đặt tên CRUD kỹ thuật với Ngôn ngữ chung trên đúng lát cắt mượn trả LabFlow:</p>

<table>
  <thead>
    <tr>
      <th>Thành phần trong code</th>
      <th>Kiểu CRUD / kỹ thuật (Tránh trong lõi)</th>
      <th>Ngôn ngữ chung (Bộc lộ ý định)</th>
      <th>Lợi ích thực tế</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Lớp chính</strong></td>
      <td><code>DeviceManager</code>, <code>ItemData</code></td>
      <td><code>LoanableAsset</code></td>
      <td>Gọi đúng thực thể nghiệp vụ thay vì cái túi tiện ích chung chung.</td>
    </tr>
    <tr>
      <td><strong>Trạng thái</strong></td>
      <td><code>status: 0 | 1 | 2 | 3</code></td>
      <td><code>'AVAILABLE' | 'RESERVED' | 'CHECKED_OUT' | 'QUARANTINED'</code></td>
      <td>Xoá sổ số ma thuật; đọc log, test và stack trace hiểu ngay lập tức.</td>
    </tr>
    <tr>
      <td><strong>Hành động bàn giao</strong></td>
      <td><code>assignDevice(id, uid)</code> / <code>updateStatus(id, 2)</code></td>
      <td><code>checkOutTo(studentId, dueAtIso, clerkId, atIso)</code></td>
      <td>Ép đủ dữ kiện nghiệp vụ bắt buộc (hạn trả + mã thủ kho) ngay ở chữ ký hàm.</td>
    </tr>
    <tr>
      <td><strong>Xử lý máy hỏng</strong></td>
      <td><code>setBrokenFlag(id, true)</code></td>
      <td><code>quarantineForDamage(inspectorId, damageNote, atIso)</code></td>
      <td>Phân biệt rõ "tạm cách ly chờ kiểm định/sửa" với "thanh lý vĩnh viễn".</td>
    </tr>
    <tr>
      <td><strong>Khôi phục sau sửa</strong></td>
      <td><code>closeLoan(id)</code> / <code>updateStatus(id, 0)</code></td>
      <td><code>clearQuarantineAfterRepair(technicianId, repairReportId, atIso)</code></td>
      <td>Bắt buộc có mã biên bản sửa chữa thay vì âm thầm đặt lại <code>status = 0</code>.</td>
    </tr>
    <tr>
      <td><strong>Lỗi nghiệp vụ</strong></td>
      <td><code>new Error('Bad request')</code></td>
      <td><code>new InvalidAssetTransitionError(tag, state, action, reason)</code></td>
      <td>Giúp cả caller lẫn người trực sự cố biết chính xác luật nào vừa bị phạm.</td>
    </tr>
  </tbody>
</table>

<p>Quan sát cách Ngôn ngữ chung chảy xuyên suốt qua năm tầng trong cùng một ngữ cảnh — và dừng lại gọn gàng trước ranh giới hệ thống ngoài:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Hội thoại &amp; Ticket</span><span class="lz-v">Thủ kho, BA và lập trình viên cùng nói "cách ly máy hiện sóng nứt đầu dò" và viết tiêu chí nghiệm thu bằng đúng từ <code>LoanableAsset</code>, <code>QUARANTINED</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Bảng thuật ngữ sống (Git)</span><span class="lz-v"><code>glossary/lending-glossary.json</code> ghép cặp từng thuật ngữ tiếng Anh chuẩn với nghĩa tiếng Việt nghiệp vụ, bất biến và danh sách từ cấm.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Tuyến API &amp; Hợp đồng</span><span class="lz-v">Tuyến lệnh bộc lộ ý định (<code>POST /loanable-assets/:tag/quarantine</code>) thay vì tuyến <code>PATCH /devices/:id</code> gửi số trạng thái trần.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Lõi Domain &amp; Bài test</span><span class="lz-v">Tên lớp (<code>LoanableAsset</code>), phương thức (<code>quarantineForDamage</code>), ngoại lệ (<code>InvalidAssetTransitionError</code>) và mô tả <code>node:test</code> đọc trơn tru như luật nghiệp vụ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Lưu trữ &amp; Log (Rìa hệ thống)</span><span class="lz-v">Bảng do module tự sở hữu và log kiểm toán dùng đúng bộ từ sạch. Nếu bắt buộc nối bảng cũ của trường tên <code>TBL_EQ_01</code>, hãy dịch ở lớp rìa qua Anti-Corruption Layer (Lớp chống hỏng — <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">10.4</a>), tuyệt đối không để tên bẩn tràn vào lõi.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Viết code kiểu "Việt-Anh nửa mùa" (Vietlish) hoặc mỗi người tự chọn một từ đồng nghĩa cho cùng một khái niệm.</strong> Các đội sinh viên và công ty phần mềm ở Việt Nam thường họp bằng tiếng Việt ("tạo phiếu mượn thiết bị") nhưng viết code bằng tiếng Anh. Khi thiếu bảng thuật ngữ, bạn A đặt tên <code>DeviceService</code>, bạn B viết <code>EquipmentController</code>, bạn C viết <code>ToolRepo</code>, còn bạn D viết hẳn <code>phieuMuonStatus</code> — bốn cái tên chỉ đúng một thứ! <strong>Cách tránh:</strong> Viết mọi định danh trong code bằng tiếng Anh sạch, nhất quán; ghép cặp 1-đổi-1 từng thuật ngữ Anh với cụm tiếng Việt nghiệp vụ trong <code>glossary/*.json</code> và dùng CI chặn các từ đồng nghĩa lạc loài.</p></div>

<h3>4. "Nếu… thì sao?", bài học thật từ cuongthai.com và Góc kẻ xấu</h3>
<p>Hãy thử sức mô hình tư duy của bạn qua ba tình huống "nếu… thì sao?" cực hay gặp khi làm đồ án SWP391 và đi thực tập OJT:</p>
<ul>
  <li><strong>Nếu cô thủ kho thêm quy tắc: "Máy hiện sóng bị nứt đầu dò khi trả KHÔNG được tính là 'đã trả xong', mà phải chuyển sang 'cách ly kiểm định' và giữ mở biên bản sự cố"?</strong> Nếu code chỉ có <code>updateStatus(id, 0)</code> và <code>closeLoan(id)</code>, lập trình viên sẽ vá thêm mấy biến cờ boolean (<code>isReturned = true, isBroken = true</code>) làm báo cáo quá hạn tính sai âm thầm. Khi dùng động từ nghiệp vụ rõ ràng (<code>acceptCleanReturn</code> tách hẳn khỏi <code>quarantineForDamage</code>), luật mới trở thành một chuyển trạng thái rành mạch có điều kiện kiểm riêng và nhật ký đầy đủ.</li>
  <li><strong>Nếu cả nhóm dùng chung một khái niệm <code>User</code> cho cả sinh viên mượn máy, kỹ sư hiệu chuẩn lẫn thủ kho?</strong> Không lâu sau, bảng <code>User</code> phình ra đủ cột chắp vá (<code>studentMajor</code>, <code>calibrationLicenseNo</code>, <code>warehouseShift</code>) và phân quyền biến thành chuỗi <code>if (user.role === ...)</code> rối rắm. Gọi đúng vai trong từng ngữ cảnh (<code>Borrower</code>, <code>StockroomClerk</code>, <code>CalibrationTechnician</code>) giúp nhìn chữ ký hàm là thấy ngay ai được làm gì.</li>
  <li><strong>Nếu một bạn sinh viên OJT mới vào dự án tuần đầu mở PR đầu tay viết <code>DeviceManager.setBrokenFlag(id, true)</code>?</strong> Thay vì chờ hai ngày để anh senior vào bình luận 10 dòng nhắc đổi tên, bộ quét Living Glossary trong CI lập tức báo đúng số dòng, từ bị cấm và ký hiệu thay thế (<code>quarantineForDamage</code>) chỉ trong vài mili-giây.</li>
</ul>

<div class="note-ct"><p><strong>Bài học thật từ <code>cuongthai.com</code> (sức mạnh của từ vựng chuẩn trong hệ đang chạy):</strong></p>
<ul>
  <li><strong>"Lease + Heartbeat" trong CT Work:</strong> Ở công cụ quản lý dự án CT Work của <code>cuongthai.com</code>, agent AI không nhận việc theo kiểu "gán cứng" hay "khoá vĩnh viễn" — nó nhận việc bằng cơ chế <strong>lease (thuê việc có hạn)</strong> và phải gửi <strong>heartbeat (nhịp sống)</strong> định kỳ; bộ quét chạy mỗi 60 giây thấy lease hết hạn sẽ gắn cờ <code>Blocked</code> và báo người phụ trách. Chọn đúng từ <em>lease</em> giúp mọi người trong dự án hiểu ngay bản chất: quyền giữ việc tự hết hạn nếu agent chết giữa chừng.</li>
  <li><strong>"Phân model theo VIỆC (task), không theo module" và "Đếm CÂU HỎI (request), không đếm vòng gọi tool" ở cổng AI:</strong> Cổng LLM của <code>cuongthai.com</code> phân biệt rạch ròi hai khái niệm này. Nếu code gộp chung thành một từ mơ hồ kiểu <code>aiCall</code>, một câu hỏi của người dùng kích hoạt 5 vòng agent gọi tool sẽ bị trừ oan 5 lượt trong giới hạn chống spam, đồng thời nhìn bảng giá lẻ một lượt sẽ hiểu nhầm chi phí thật của vòng lặp agent.</li>
  <li><strong>"Tăng số phiên bản" ≠ "Đã công bố bản phát hành" (sự cố app desktop ngày 19–20/08/2026):</strong> Khi nhiều phiên làm việc cùng bấm phát hành, số phiên bản bị tăng tới 11 lần trong 4,5 giờ; nhiều bản tăng số xong không bao giờ được phát hành (ai cũng tưởng đã xong), còn một phiên bản bị dựng hai lượt chồng lên nhau. Nhập nhằng giữa hai khái niệm "version bumped" và "published release" gây rối quy trình — chỉ dứt điểm khi chốt định nghĩa "chưa từng công bố" bằng một script duy nhất và chốt chặn thứ hai ngay trong workflow.</li>
</ul></div>

<p><strong>Góc kẻ xấu — Lỗ hổng logic nghiệp vụ (OWASP Business Logic): vượt máy trạng thái do thiếu guard:</strong> Một tên hàm đẹp tự nó <strong>không thể</strong> chặn được request gửi lại (replay). Gốc lỗi trong <code>src/before/device-manager.ts:53</code> là <strong>thiếu chốt kiểm chuyển trạng thái (state-machine guard)</strong> — vì <code>closeLoan(id)</code> gọi thẳng <code>updateStatus(id, 0)</code> mà không kiểm trạng thái xuất phát — cộng thêm <strong>thiếu kiểm quyền</strong> xem người gọi có vai trò được gỡ khoá máy hỏng hay không. Khi lập trình viên gom "huỷ đặt chỗ", "trả máy bình thường" lẫn "gỡ khoá máy hỏng" vào một động từ chung chung <code>closeLoan</code>/<code>updateStatus</code>, chỗ thiếu guard đó bị che khuất lúc thiết kế và review. Hãy xem kẻ xấu (hoặc một request gửi lại do lỗi mạng) khai thác lỗ hổng logic nghiệp vụ này ra sao:</p>
<ol>
  <li>Sinh viên <code>SE180123</code> mượn máy hiện sóng <code>LAB-B204-OSC-042</code> và làm nứt đầu dò kênh CH1.</li>
  <li>Thủ kho đánh dấu máy hỏng: <code>status = 3, note = 'Probe CH1 cracked'</code>.</li>
  <li>Kẻ xấu gửi lại lệnh <code>POST /loans/LAB-B204-OSC-042/close</code> (gọi <code>closeLoan</code>). Vì <code>closeLoan</code> mù quáng chạy <code>updateStatus(id, 0)</code> mà không kiểm tra trạng thái xuất phát hay vai trò người gọi, hệ thống xoá sạch <code>note = null</code>, đặt <code>status = 0</code> (sẵn sàng cho mượn!), xoá luôn dấu vết hỏng hóc và đẩy chiếc máy hỏng quay lại kho!</li>
</ol>
<p><strong>Cách phòng:</strong> Tên bộc lộ ý định tự nó không phải hàng rào chặn tấn công — thứ thật sự chặn cuộc tấn công lúc chạy là <strong>chốt kiểm chuyển trạng thái (guard) trong <code>LoanableAsset</code></strong> kết hợp với <strong>kiểm quyền theo vai trò</strong> ở tầng ứng dụng/API. Tuy nhiên, xoá sổ hàm tổng hợp <code>updateStatus(id, anyState)</code> và chỉ mở các lệnh miền hẹp, bộc lộ đúng ý định (<code>acceptCleanReturn</code>, <code>quarantineForDamage</code>, <code>clearQuarantineAfterRepair</code>) giúp lộ ngay chỗ thiếu guard và thiếu kiểm quyền khi thiết kế/review, đồng thời ép đủ bằng chứng bắt buộc (như <code>repairReportId</code>).</p>

<h3>5. Chạy thử từng bước trên máy bạn (Node.js &amp; TypeScript)</h3>
<p>Cả bốn chương trình Node.js/TypeScript bên dưới nằm trong thư mục <code>chay/swarch-6-1-ngon-ngu-chung/</code> và chạy thuần không cần cài thêm gói ngoài hay mở cổng mạng. <em>Lưu ý phiên bản Node:</em> Node chạy thẳng tệp <code>.ts</code> (chỉ dùng cú pháp kiểu xoá được) mặc định từ <strong>Node 22.18 / 23.6+</strong> (nếu máy bạn dùng bản Node 22 cũ hơn, hãy thêm cờ <code>--experimental-strip-types</code>). Toàn bộ output dưới đây được chạy và đo trực tiếp trên máy soạn (<strong>macOS arm64, Node v26.8.1</strong> — thời gian chạy trên máy bạn sẽ khác).</p>

<p><strong>Demo 1 — Tận mắt thấy một chữ "Thiết bị" va chạm trạng thái trong God Model vs. tách sạch theo 4 ngữ cảnh:</strong> Chạy <code>01-equipment-four-meanings.ts</code> để xem nhịp sống IoT âm thầm ghi đè khoá hiệu chuẩn trong <code>GodEquipment</code>, trong khi bốn mô hình tách riêng chặn đứng việc cho mượn nhầm máy sai số:</p>

<pre><code class="language-bash">node chay/swarch-6-1-ngon-ngu-chung/01-equipment-four-meanings.ts</code></pre>

<div class="out">=== [A] GOD MODEL COLLISION (1 lop Equipment cho 4 phong ban) ===
[1] Khoi tao GodEquipment: status=AVAILABLE
[2] Phong Hieu chuan phat hien sai so -&gt; status=OUT_OF_TOLERANCE
[3] Bo thu IoT nhan heartbeat -&gt; ghi de status=ONLINE
[4] BUG! Luong muon tra thay status=ONLINE nen cho SE180123 muon may SAI SO!
Ket qua GodEquipment: finalStatus=CHECKED_OUT | lentOutWhileUncalibrated=true

=== [B] 4 MO HINH THEO NGU CANH (cung physicalTag=PHYS-OSC-042) ===
1. Lending      : assetTag=LAB-B204-OSC-042 | availability=QUARANTINED
2. Calibration  : serial=TEK-992042 | calibrationStatus=OUT_OF_TOLERANCE | tolerance=0.5%
3. Telemetry IoT: eui=00:1A:2B:3C:4D:42 | connectivity=ONLINE | fw=v2.4.1
4. Accounting   : code=FPTU-FA-2024-0842 | price=18500000 VND | state=ACTIVE
Kiem tra cho SE180123 muon -&gt; borrowAllowed=false | BLOCKED: availability=QUARANTINED (calibration=OUT_OF_TOLERANCE, iot=ONLINE)</div>

<p><strong>Demo 2 — Đối chiếu code CRUD kỹ thuật (<code>src/before/device-manager.ts</code>) vs. Ngôn ngữ chung (<code>src/after/loanable-asset.ts</code>):</strong> Xem trước hai phương thức cốt lõi trong <code>src/after/loanable-asset.ts</code> — mỗi phương thức đọc y như câu nói của cô thủ kho và ném lỗi miền tường minh <code>InvalidAssetTransitionError</code> khi có ai cố lách luật:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-6-1-ngon-ngu-chung/src/after/loanable-asset.ts</span>
export type AssetAvailability = 'AVAILABLE' | 'RESERVED' | 'CHECKED_OUT' | 'QUARANTINED';

export class LoanableAsset {
  <span class="tok-comment">// ... các trường dữ liệu và constructor ...</span>
  checkOutTo(studentId: string, dueAtIso: string, clerkId: string, atIso: string): void {
    if (this.availability === 'QUARANTINED') {
      throw new InvalidAssetTransitionError(
        this.assetTag,
        this.availability,
        'checkOutTo',
        'asset is quarantined (' + this.quarantineReason + ') and requires repair sign-off'
      );
    }
    if (this.availability === 'RESERVED' &amp;&amp; this.reservedForStudentId !== studentId) {
      throw new InvalidAssetTransitionError(
        this.assetTag,
        this.availability,
        'checkOutTo',
        'reserved for ' + this.reservedForStudentId + ', not ' + studentId
      );
    }
    if (this.availability !== 'AVAILABLE' &amp;&amp; this.availability !== 'RESERVED') {
      throw new InvalidAssetTransitionError(
        this.assetTag,
        this.availability,
        'checkOutTo',
        'asset is not ready for checkout'
      );
    }
    this.availability = 'CHECKED_OUT';
    this.reservedForStudentId = null;
    this.borrowerId = studentId;
    this.dueAtIso = dueAtIso;
    this.record(atIso, 'CHECKED_OUT', clerkId, 'Handed to ' + studentId + ', due ' + dueAtIso);
  }

  clearQuarantineAfterRepair(technicianId: string, repairReportId: string, atIso: string): void {
    if (this.availability !== 'QUARANTINED') {
      throw new InvalidAssetTransitionError(
        this.assetTag,
        this.availability,
        'clearQuarantineAfterRepair',
        'asset is not in QUARANTINED state'
      );
    }
    if (!repairReportId.trim()) {
      throw new InvalidAssetTransitionError(
        this.assetTag,
        this.availability,
        'clearQuarantineAfterRepair',
        'repairReportId is required before returning asset to stock'
      );
    }
    this.availability = 'AVAILABLE';
    this.quarantineReason = null;
    this.record(atIso, 'QUARANTINE_CLEARED', technicianId, 'Verified repaired under report ' + repairReportId);
  }
}</code></pre>

<p>Giờ chạy <code>02-crud-vs-ubiquitous.ts</code> để thấy lỗ hổng thiếu guard chuyển trạng thái ở <code>closeLoan</code> lọt qua <code>DeviceManager</code> dễ dàng ra sao, và bị các chốt kiểm trong <code>LoanableAsset</code> chặn đứng cả hai mũi như thế nào:</p>

<pre><code class="language-bash">node chay/swarch-6-1-ngon-ngu-chung/02-crud-vs-ubiquitous.ts</code></pre>

<div class="out">=== [BEFORE] CRUD ky thuat (DeviceManager + so ma thuat) ===
Sau khi bao hong  : {"id":"LAB-B204-OSC-042","status":3,"userId":"SE180123","note":"Probe CH1 cracked"}
Ke xau goi closeLoan -&gt; BYPASS THANH CONG: {"id":"LAB-B204-OSC-042","status":0,"userId":null,"note":null}

=== [AFTER] Ngon ngu chung (LoanableAsset - Intention-Revealing Interface) ===
Sau khi cach ly   : availability=QUARANTINED | reason=Probe CH1 cracked
Chan lach luat #1 : [LAB-B204-OSC-042] Cannot acceptCleanReturn while QUARANTINED: only a CHECKED_OUT asset can complete a clean return
Chan lach luat #2 : [LAB-B204-OSC-042] Cannot checkOutTo while QUARANTINED: asset is quarantined (Probe CH1 cracked) and requires repair sign-off
Sau khi sua xong  : availability=AVAILABLE | auditEntries=4
  - 2026-12-06T08:00:00Z | RESERVED | SE180123 | Reserved for student SE180123
  - 2026-12-06T08:10:00Z | CHECKED_OUT | CLERK-01 | Handed to SE180123, due 2026-12-08T17:00:00Z
  - 2026-12-07T14:00:00Z | QUARANTINED | CLERK-01 | Damage reported (lastHolder=SE180123): Probe CH1 cracked
  - 2026-12-08T09:30:00Z | QUARANTINE_CLEARED | TECH-07 | Verified repaired under report REP-2026-118</div>

<p><strong>Demo 3 — Biến Bảng thuật ngữ sống thành chốt kiểm tự động bằng Node.js:</strong> Chương trình <code>03-living-glossary-lint.ts</code> đọc tệp <code>glossary/lending-glossary.json</code>, quét cả <code>src/before/</code> lẫn <code>src/after/</code> để bắt mọi từ cấm/mơ hồ, đồng thời kiểm tra từng <code>codeSymbol</code> đã hứa trong bảng có thật sự xuất hiện trong mã nguồn hay không (chặn tình trạng Glossary Drift). Chạy ngay:</p>

<pre><code class="language-bash">node chay/swarch-6-1-ngon-ngu-chung/03-living-glossary-lint.ts</code></pre>

<div class="out">=== [1] LIVING GLOSSARY SUMMARY (Single Source of Truth) ===
Glossary: lab-lending (Mượn trả Tài sản Phòng Lab) v1.0.0 | terms=6
  * LoanableAsset (Tài sản cho mượn) -&gt; symbols=[LoanableAsset, AssetAvailability] | avoid=[GodEquipment, DeviceManager, ItemData, HardwareRow]
  * AssetReservation (Đặt giữ tài sản) -&gt; symbols=[reserveFor] | avoid=[bookItem, holdFlag, setPending]
  * AssetCheckout (Bàn giao cho mượn) -&gt; symbols=[checkOutTo] | avoid=[updateStatus, setBorrowedFlag, assignDevice]
  * CleanReturn (Tiếp nhận trả máy đạt chuẩn) -&gt; symbols=[acceptCleanReturn] | avoid=[closeLoan, resetDevice, markDone]
  * DamageQuarantine (Cách ly kiểm định hư hỏng) -&gt; symbols=[quarantineForDamage, clearQuarantineAfterRepair] | avoid=[setBrokenFlag, disableDevice, forceAvailable]
  * InvalidAssetTransitionError (Lỗi chuyển trạng thái tài sản trái nghiệp vụ) -&gt; symbols=[InvalidAssetTransitionError] | avoid=[BadRequestError, GenericStatusError]

=== [AUDIT] src/before (files=1) ===
Verdict: FAIL | bannedHits=18 | missingSymbols=8
  [BANNED] device-manager.ts:4 found "ItemData" -&gt; use LoanableAsset (LoanableAsset, AssetAvailability)
  [BANNED] device-manager.ts:12 found "DeviceManager" -&gt; use LoanableAsset (LoanableAsset, AssetAvailability)
…
  [BANNED] device-manager.ts:21 found "bookItem" -&gt; use AssetReservation (reserveFor)
  [BANNED] device-manager.ts:28 found "assignDevice" -&gt; use AssetCheckout (checkOutTo)
  [BANNED] device-manager.ts:35 found "setBrokenFlag" -&gt; use DamageQuarantine (quarantineForDamage, clearQuarantineAfterRepair)
  [BANNED] device-manager.ts:43 found "updateStatus" -&gt; use AssetCheckout (checkOutTo)
  [BANNED] device-manager.ts:53 found "closeLoan" -&gt; use CleanReturn (acceptCleanReturn)
  [BANNED] device-manager.ts:63 found "BadRequestError" -&gt; use InvalidAssetTransitionError (InvalidAssetTransitionError)
  [DRIFT ] glossary term LoanableAsset expects symbol "LoanableAsset" but not found in code
…
  [DRIFT ] glossary term InvalidAssetTransitionError expects symbol "InvalidAssetTransitionError" but not found in code

=== [AUDIT] src/after (files=1) ===
Verdict: PASS | bannedHits=0 | missingSymbols=0</div>

<p><strong>Demo 4 — Đưa vào bộ kiểm thử tự động <code>node:test</code> chạy trong CI:</strong> Đóng gói cả kiểm chứng máy trạng thái lẫn bộ quét Living Glossary thành 6 bài test xanh mượt mà không cần cài thêm thư viện nào:</p>

<pre><code class="language-bash">node --test chay/swarch-6-1-ngon-ngu-chung/04-ubiquitous-language.test.ts</code></pre>

<div class="out">✔ 1. GodEquipment cho phep va cham trang thai giua IoT va Hieu chuan (0.476792ms)
✔ 2. Tach 4 mo hinh theo ngu canh giu doc lap bat bien va chan muon may sai so (0.107791ms)
✔ 3. LoanableAsset chay tron vong doi nghiep vu hop le va luu bien ban (0.131208ms)
✔ 4. LoanableAsset chan vuot may trang thai (khac voi DeviceManager.closeLoan thieu guard) (0.325833ms)
✔ 5. Living Glossary Linter phat hien tu cam va glossary drift trong src/before (1.599708ms)
✔ 6. Living Glossary Linter bao PASS tren src/after (0 tu cam, 0 drift) (0.932666ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 95.552834</div>

<h3>6. Bên Spring Boot 3.x và Java 21 (Đọc thêm — chưa cần nhớ nếu theo nhánh Node.js)</h3>
<p><em>Ghi chú cho người học chuyên Node.js:</em> Bạn chưa cần thuộc cú pháp Spring ngay hôm nay — đọc mục này để biết bên hệ sinh thái Java 21 / Spring Boot triển khai đúng cùng tư tưởng Ngôn ngữ chung ra sao khi bạn đi phỏng vấn hoặc phối hợp với đội Java ở công ty.</p>

<p><strong>Demo 5 (chạy thật bằng OpenJDK 21 thuần):</strong> Java 21 kết hợp <code>sealed interface</code> (giao diện niêm phong danh sách trạng thái cho phép) với <code>record</code> (kiểu dữ liệu bất biến gọn nhẹ) để mỗi trạng thái chỉ mang đúng dữ kiện hợp lệ của riêng nó — ví dụ chỉ <code>CheckedOut</code> mới có <code>borrowerId</code> và <code>dueAtIso</code>, chỉ <code>Quarantined</code> mới có <code>damageNote</code>, xoá sạch các trường <code>null</code> vô nghĩa. Tệp <code>chay/swarch-6-1-ngon-ngu-chung/05-JavaUbiquitousLanguageDemo.java</code> chạy trực tiếp bằng lệnh <code>java</code> tệp đơn của JDK 21 (JDK thuần, không cần dựng Spring container):</p>

<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/swarch-6-1-ngon-ngu-chung/05-JavaUbiquitousLanguageDemo.java</span>
sealed interface AssetAvailability permits Available, Reserved, CheckedOut, Quarantined {}
record Available() implements AssetAvailability {}
record Reserved(String studentId, String reservedAtIso) implements AssetAvailability {}
record CheckedOut(String borrowerId, String dueAtIso) implements AssetAvailability {}
record Quarantined(String inspectorId, String damageNote) implements AssetAvailability {}

void checkOutTo(String studentId, String dueAtIso) {
    switch (state) {
        case Available ignored -&gt; state = new CheckedOut(studentId, dueAtIso);
        case Reserved r when r.studentId().equals(studentId) -&gt; state = new CheckedOut(studentId, dueAtIso);
        case Reserved r -&gt; throw new IllegalStateException("[" + assetTag + "] Reserved for " + r.studentId());
        case Quarantined q -&gt; throw new IllegalStateException("[" + assetTag + "] Blocked: quarantined (" + q.damageNote() + ")");
        case CheckedOut c -&gt; throw new IllegalStateException("[" + assetTag + "] Already checked out to " + c.borrowerId());
    }
}</code></pre>

<div class="out">[JAVA21] Init      : LAB-B204-OSC-042 -&gt; AVAILABLE (ready for checkout)
[JAVA21] CheckedOut: LAB-B204-OSC-042 -&gt; CHECKED_OUT to SE180123 until 2026-12-08T17:00:00Z
[JAVA21] Quarantine: LAB-B204-OSC-042 -&gt; QUARANTINED by CLERK-01 (Probe CH1 cracked)
[JAVA21] Guarded   : [LAB-B204-OSC-042] Blocked: quarantined (Probe CH1 cracked)
[JAVA21] Repaired  : LAB-B204-OSC-042 -&gt; AVAILABLE (ready for checkout)</div>

<p><strong>Giữ sạch từ vựng trong CI Spring Boot bằng ArchUnit</strong> (<em>đoạn này không chạy trong bài — cần dự án Maven/Gradle cài ArchUnit; hành vi quét thuật ngữ tương đương đã chạy thật ở Demo 3 phía trên bằng Node.js</em>): Nhớ công cụ ArchUnit ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a> chứ? Ngoài luật phụ thuộc giữa các vòng, ArchUnit còn cấm được các hậu tố CRUD mơ hồ lọt vào package <code>..domain..</code>:</p>

<pre><code class="language-java"><span class="tok-comment">// Luật đặt tên ArchUnit minh hoạ trong dự án Spring Boot (không chạy trong bài — cần ArchUnit)</span>
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;

@AnalyzeClasses(packages = "com.labflow.lending")
class LendingVocabularyArchTest {

    @ArchTest
    static final ArchRule domain_must_not_use_vague_crud_suffixes = classes()
        .that().resideInAPackage("..lending.domain..")
        .should().haveSimpleNameNotEndingWith("Manager")
        .andShould().haveSimpleNameNotEndingWith("Helper")
        .andShould().haveSimpleNameNotEndingWith("Util")
        .andShould().haveSimpleNameNotEndingWith("DTO")
        .because("Các lớp domain phải phản ánh đúng Ngôn ngữ chung của LabFlow Lending (ADR-0036)");
}</code></pre>

<h3>7. Đánh đổi kiến trúc &amp; ADR-0036 cho LabFlow AI</h3>
<p>Ngôn ngữ chung mang lại hiệu quả rất lớn, nhưng giống mọi thực hành kiến trúc khác, nó có cái giá thật — đừng biến nó thành thủ tục hành chính rườm rà cho những module đơn giản:</p>

<table>
  <thead>
    <tr>
      <th>Được gì</th>
      <th>Trả giá gì</th>
      <th>Khi nào KHÔNG nên đầu tư nặng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Giảm hẳn lỗi hiểu nhầm:</strong> BA, QA và lập trình viên bàn về bug bằng đúng cùng một bộ từ.</td>
      <td><strong>Tốn thời gian thống nhất lúc đầu:</strong> Muốn đặt đúng tên phải thật sự ngồi nói chuyện với chuyên gia nghiệp vụ trước khi code.</td>
      <td><strong>Module CRUD mỏng Hạng B</strong> (xem <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Bài 5.5</a>): <code>lab-announcements</code> hay <code>lab-faq</code> không có luật nghiệp vụ phức tạp — chỉ cần đặt tên REST sạch là đủ.</td>
    </tr>
    <tr>
      <td><strong>Máy trạng thái an toàn hơn:</strong> Động từ miền rõ ràng làm lộ ngay chỗ thiếu chốt kiểm trạng thái và kiểm quyền khi thiết kế/review, thúc đẩy cài guard chặn lỗ hổng logic nghiệp vụ.</td>
      <td><strong>Chi phí refactor khi hiểu sâu thêm:</strong> Nghiệp vụ đổi khái niệm thì phải mở PR đổi đồng bộ tên lớp, bài test và <code>glossary.json</code>.</td>
      <td><strong>Tiện ích hạ tầng thuần kỹ thuật:</strong> Hộp cát gửi email, lớp bọc tải tệp Cloudflare R2 hay hàm thử lại HTTP vốn nói tiếng kỹ thuật.</td>
    </tr>
    <tr>
      <td><strong>Onboarding cực nhanh:</strong> Sinh viên OJT mới vào đọc <code>glossary/*.json</code> vài phút là nắm mạch module.</td>
      <td><strong>Phải ánh xạ giữa các ngữ cảnh:</strong> Tách "Thiết bị" thành 4 mô hình nghĩa là phải nối chúng qua <code>physicalTag</code> và đồng bộ bằng sự kiện hoặc API.</td>
      <td><strong>Bản nháp thử nghiệm (prototype / hackathon):</strong> Trong 48 giờ thử ý tưởng, tốc độ kiểm chứng quan trọng hơn bộ luật CI thuật ngữ.</td>
    </tr>
  </tbody>
</table>

<p><strong>ADR-0036 (bản MADR — viết tắt của <em>Markdown Any Decision Records</em>, mẫu file Markdown chuẩn để ghi Bối cảnh, Quyết định và Hệ quả kiến trúc — đầy đủ lưu sẵn tại <code>chay/swarch-6-1-ngon-ngu-chung/ADR-0036-labflow-ubiquitous-language-and-living-glossary.md</code>):</strong> Nối tiếp <code>ADR-0035</code> của <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-6-lab">Bài 5.6</a>, quyết định này chốt cách quản trị từ vựng miền cho LabFlow AI:</p>

<pre><code class="language-text"># ADR-0036: Ubiquitous Language &amp; Living Glossary Governance for LabFlow AI
- Status: Accepted (2026-12-06)
- Deciders: LabFlow AI Architecture &amp; Backend Squad, Lab Stockroom Lead
- Related: ADR-0034 (Selective Module Tiers), ADR-0035 (CI Boundary Gates)

Context:
  "Equipment" ("Thiet bi") meant 4 incompatible things across Lending, Calibration,
  IoT Telemetry, and Accounting. A single Equipment class caused status overwrite
  collisions and unguarded CRUD verbs (updateStatus/closeLoan) that bypassed damage quarantine.

Decision:
  1. Split overloaded terms by context: LoanableAsset, CalibratedInstrument,
     TelemetryNode, FixedAssetRecord, linked only by stable physicalTag.
  2. Store bilingual Living Glossaries (glossary/&lt;context&gt;-glossary.json) in Git
     for all Tier-A and Middle-Tier modules.
  3. Enforce bannedSynonyms &amp; symbol alignment in CI (Node Living Glossary Linter;
     ArchUnit naming rules for Java/Spring modules).
  4. Exempt thin Tier-B CRUD modules (lab-announcements, lab-faq) from heavy ceremony.

Consequences:
  + Code mirrors stockroom conversations; invalid transitions fail closed.
  - Renaming domain insights requires coordinated PRs updating code + glossary.json.</code></pre>

<h3>8. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Ở công ty outsourcing (như kỳ OJT FPT Software):</strong> Khách hàng Nhật, Mỹ hay châu Âu mang theo bộ thuật ngữ nghiệp vụ rất đặc thù (ví dụ bảo hiểm, vận đơn logistics, thanh toán ngân hàng). Kỹ sư cầu nối (BrSE) hoặc BA thường duy trì một bảng đối chiếu thuật ngữ song ngữ. <strong>Mẹo sống sót tuần đầu OJT:</strong> hãy xin ngay bảng glossary của dự án trước khi nhận ticket đầu tiên. Đừng tự ý dùng Google Translate dịch một thuật ngữ tiếng Nhật/Việt thành tên lớp tiếng Anh ngẫu hứng — gặp từ chưa có trong bảng, hãy hỏi BrSE/BA và đề nghị bổ sung một cách viết chuẩn duy nhất để QA, backend và log gửi khách khớp nhau tuyệt đối.</li>
  <li><strong>Trong buổi Code Review / PR:</strong> Reviewer có kinh nghiệm không chỉ soi lỗi <code>null</code> hay format code; họ soi cả <em>ngôn ngữ miền</em> (nối sang <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-4-checklist">Agile Teamwork · Bài 4.4</a>). Một lời góp ý như <em>"Thủ kho gọi thao tác này là <code>quarantineForDamage</code> chứ không phải <code>setBrokenFlag</code> — đổi tên lại cho khớp ADR-0036 nhé"</em> giúp cả đội tránh hàng tháng hiểu nhầm về sau.</li>
  <li><strong>Ngôn ngữ tiến hoá cùng hiểu biết (Refactoring liên tục):</strong> Ngôn ngữ chung không bao giờ chốt chết ở ngày đầu. Sprint 1 đội mới biết có <code>Borrow</code> và <code>Return</code>; tới Sprint 4 mới nhận ra cần tách thêm <code>Reserve</code> và <code>Quarantine</code>. Các IDE hiện đại (<em>Rename Symbol</em> trong VS Code / IntelliJ) giúp đổi tên trong phạm vi lõi miền rất rẻ — hãy coi việc đổi tên là dấu hiệu đội đang hiểu nghiệp vụ sâu hơn. (Riêng đổi tên cột SQL trên CSDL production đang chạy thì tốn công hơn và cần migration mở rộng–thu gọn — <em>expand–contract</em>: thêm cột tên mới song song và sao chép dữ liệu trước, chuyển code đọc/ghi sang cột mới rồi mới xoá cột cũ để không gây gián đoạn — bạn vẫn có thể giữ tên miền sạch trong code trong lúc persistence adapter tạm ánh xạ sang tên cột cũ.)</li>
</ul>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] Ubiquitous Language (Ngôn ngữ chung) trong DDD là gì — có phải chỉ là "đặt tên biến cho đẹp" không?</strong><br>
  <em>Trả lời mẫu:</em> Không. Đặt tên biến đẹp chỉ là thói quen kỹ thuật cá nhân; Ubiquitous Language là sự thống nhất từ vựng giữa chuyên gia nghiệp vụ và đội kỹ thuật trong phạm vi một ngữ cảnh, được phản chiếu đồng nhất từ hội thoại, ticket, tên lớp, tên hàm, trạng thái cho tới bài test để triệt tiêu khâu "dịch thầm" giữa nghiệp vụ và code.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Đội mình họp bằng tiếng Việt nhưng code bằng tiếng Anh thì áp dụng thế nào?" → Chốt một định danh tiếng Anh chuẩn cho mỗi khái niệm và ghép 1-đổi-1 với cụm tiếng Việt nghiệp vụ trong Living Glossary lưu ngay ở Git, cấm từ đồng nghĩa tự phát.<br>
  <em>Lỗi hay gặp:</em> Trả lời rằng "là ép toàn công ty chỉ được hiểu mỗi từ theo đúng một nghĩa duy nhất" — làm vậy sẽ đẻ ra God Model chứ không phải DDD.</li>

  <li><strong>[Fresher / 1–2 năm] Hai phòng ban dùng cùng một từ (như "Thiết bị" hay "Đơn hàng") nhưng hiểu khác nhau — bạn xử lý thế nào?</strong><br>
  <em>Trả lời mẫu:</em> Tách thành các mô hình riêng theo từng ngữ cảnh (như <code>LoanableAsset</code> bên Mượn trả tách khỏi <code>TelemetryNode</code> bên IoT) và chỉ liên kết qua một mã tham chiếu ổn định (<code>physicalTag</code>). Mỗi mô hình tự giữ vòng đời và bất biến riêng để thao tác bên này không ghi đè trạng thái bên kia.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Sao không giữ một bảng chung rồi thêm cột <code>type</code> cho đỡ nhiều lớp?" → Một bảng chung sẽ sinh hàng chục cột <code>NULL</code> loãng, trộn lẫn các vòng đời không liên quan (như nhịp sống IoT đè lên khoá hiệu chuẩn) và làm hai đội vướng chân nhau mỗi lần đổi schema.<br>
  <em>Lỗi hay gặp:</em> Đề xuất dùng kế thừa OOP (<code>class IoTEquipment extends Equipment</code>), trong khi cùng một chiếc máy hiện sóng vật lý vừa đồng thời là tài sản cho mượn, vừa là dụng cụ hiệu chuẩn, vừa là nút IoT và vừa là tài sản cố định kế toán!</li>

  <li><strong>[1–2 năm] Làm sao để bảng thuật ngữ không bị lỗi thời sau 3 tháng dự án chạy thật?</strong><br>
  <em>Trả lời mẫu:</em> Lưu bảng thuật ngữ dạng cấu trúc (JSON/YAML) ngay trong kho Git cạnh mã nguồn (<code>glossary/*.json</code>), quy định phải cập nhật trong cùng PR với thay đổi miền, và chạy một script fitness-check (tức script chạy tự động trong CI để kiểm một tính chất kiến trúc, như Demo 3) để bắt cả từ cấm lẫn các ký hiệu bị lệch (Glossary Drift).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Nếu nghiệp vụ đổi tên một khái niệm đã nằm trong bảng CSDL production 10 triệu dòng thì sao?" → Đổi tên ngay trong lõi domain và Living Glossary để code mới luôn sạch, tạm ánh xạ sang tên bảng/cột cũ bên trong persistence adapter, rồi chỉ lên lịch migration đổi tên cột CSDL không gián đoạn khi thật sự đáng rủi ro.<br>
  <em>Lỗi hay gặp:</em> Trả lời "nhắc mọi người định kỳ mỗi quý vào sửa lại Confluence" — lời nhắc thủ công luôn thất bại khi sprint gấp.</li>

  <li><strong>[Mid / Senior · 3+ năm] Dự án phải tích hợp với CSDL cũ của trường có tên bảng <code>TBL_EQ_01</code> và cột <code>FLG_STS = 9</code>. Bạn giữ Ngôn ngữ chung trong hệ thống mới bằng cách nào?</strong><br>
  <em>Trả lời mẫu:</em> Đặt một <strong>Anti-Corruption Layer (Lớp chống hỏng — ACL)</strong> ở rìa tích hợp (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">10.4</a>) để dịch mã <code>FLG_STS = 9</code> thành trạng thái sạch <code>QUARANTINED</code> trước khi dữ liệu bước vào lõi miền.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Khi nào bạn chủ động KHÔNG dựng bộ luật Living Glossary chặt chẽ?" → Ở các module CRUD mỏng Hạng B (như bảng thông báo, FAQ) hoặc tiện ích hạ tầng thuần kỹ thuật, nơi chi phí thủ tục lớn hơn giá trị mô hình hoá.<br>
  <em>Lỗi hay gặp:</em> Bê thẳng tên cột viết tắt của hệ cũ vào entity lõi và JSON API trả về frontend chỉ để "đỡ phải viết hàm chuyển đổi".</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy lần lượt bốn chương trình Node.js trong <code>chay/swarch-6-1-ngon-ngu-chung/</code> (<code>01-equipment-four-meanings.ts</code>, <code>02-crud-vs-ubiquitous.ts</code>, <code>03-living-glossary-lint.ts</code> và <code>node --test chay/swarch-6-1-ngon-ngu-chung/04-ubiquitous-language.test.ts</code>) và kiểm tra cả 6 bài test đều xanh.</li>
  <li>Mở tệp <code>chay/swarch-6-1-ngon-ngu-chung/glossary/lending-glossary.json</code> và thêm mục thuật ngữ thứ 7: <code>AssetRetirement</code> ("Thanh lý tài sản khỏi kho mượn") với <code>codeSymbols: ["retireAsset"]</code> và <code>bannedSynonyms: ["deleteDevice", "softDeleteItem"]</code>.</li>
  <li>Chạy ngay <code>node chay/swarch-6-1-ngon-ngu-chung/03-living-glossary-lint.ts</code> — quan sát bộ kiểm lập tức báo <code>[DRIFT] glossary term AssetRetirement expects symbol "retireAsset" but not found in code</code> trên thư mục <code>src/after</code>!</li>
  <li>Thêm trạng thái <code>'RETIRED'</code> vào kiểu <code>AssetAvailability</code> và cài đặt phương thức <code>retireAsset(supervisorId: string, reason: string, atIso: string)</code> trong <code>chay/swarch-6-1-ngon-ngu-chung/src/after/loanable-asset.ts</code> sao cho tài sản đang <code>CHECKED_OUT</code> không thể bị thanh lý (ném <code>InvalidAssetTransitionError</code>), sau đó viết thêm bài test thứ 7 trong <code>04-ubiquitous-language.test.ts</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>03-living-glossary-lint.ts</code> in ra <code>Verdict: PASS | bannedHits=0 | missingSymbols=0</code> cho <code>src/after</code> với <code>terms=7</code>, và <code>node --test chay/swarch-6-1-ngon-ngu-chung/04-ubiquitous-language.test.ts</code> in ra <code>pass 7 / fail 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Ubiquitous Language (Ngôn ngữ chung)</span><span class="v">Bộ từ vựng duy nhất mà cả chuyên gia nghiệp vụ lẫn lập trình viên cùng dùng trong hội thoại, ticket, code và test bên trong một ngữ cảnh.</span></div>
  <div class="kv"><span class="k">Domain Expert (Chuyên gia miền)</span><span class="v">Người nắm rõ cách vận hành thực tế của nghiệp vụ (như thủ kho phòng lab, kỹ sư hiệu chuẩn), không nhất thiết là lập trình viên.</span></div>
  <div class="kv"><span class="k">Mental Translation Tax (Thuế dịch thầm)</span><span class="v">Gánh nặng suy nghĩ và nguy cơ sinh bug khi dev phải tự dịch trong đầu từ lời nghiệp vụ sang tên CRUD/CSDL chung chung.</span></div>
  <div class="kv"><span class="k">Living Glossary (Bảng thuật ngữ sống)</span><span class="v">Bảng thuật ngữ song ngữ có cấu trúc đặt ngay trong Git cạnh mã nguồn và được CI kiểm tự động chống từ cấm và lệch tài liệu.</span></div>
  <div class="kv"><span class="k">Intention-Revealing Interface (Giao diện bộc lộ ý định)</span><span class="v">Đặt tên lớp, hàm, trạng thái và lỗi theo đúng ý định nghiệp vụ để người đọc hiểu ngay chuyện gì xảy ra mà không cần xem thân hàm.</span></div>
  <div class="kv"><span class="k">Glossary Drift (Lệch bảng thuật ngữ)</span><span class="v">Tình trạng mã nguồn đã đổi tên mà bảng thuật ngữ chưa sửa theo (hoặc ngược lại), khiến tài liệu mất độ tin cậy.</span></div>
  <div class="kv"><span class="k">God Model (Siêu mô hình ôm đồm)</span><span class="v">Một lớp hoặc bảng duy nhất nhồi nhét nhu cầu của nhiều phòng ban (như một lớp <code>Equipment</code> cho 4 ngữ cảnh) gây va chạm trạng thái.</span></div>
  <div class="kv"><span class="k">Invariant (Bất biến nghiệp vụ)</span><span class="v">Luật nghiệp vụ luôn phải đúng ở mọi thao tác — ví dụ: không bao giờ cho mượn tài sản đang ở trạng thái <code>QUARANTINED</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một danh từ tưởng đơn giản như "Thiết bị" thường ẩn giấu nhiều mô hình xung đột nhau — trong LabFlow AI nó tách thành <code>LoanableAsset</code>, <code>CalibratedInstrument</code>, <code>TelemetryNode</code> và <code>FixedAssetRecord</code>.</li>
  <li>Ubiquitous Language triệt tiêu Thuế dịch thầm <em>bên trong một ngữ cảnh</em>; nó không ép cả doanh nghiệp phải gom về một cuốn từ điển khổng lồ duy nhất.</li>
  <li>Lưu Bảng thuật ngữ sống bằng JSON ngay trong Git và quét tự động trong CI giúp chặn tên CRUD mơ hồ (<code>DeviceManager</code>, <code>updateStatus</code>, <code>closeLoan</code>) và phát hiện Glossary Drift tức thì.</li>
  <li>Tên hàm đẹp không tự chặn được tấn công gửi lại — chốt kiểm chuyển trạng thái (state-machine guard) và kiểm quyền mới là thứ chặn; nhưng thay <code>updateStatus(id, 0)</code> bằng các giao diện bộc lộ ý định (<code>acceptCleanReturn</code>, <code>clearQuarantineAfterRepair</code>) làm lộ rõ chỗ thiếu guard để <code>LoanableAsset</code> chặn đứng lỗ hổng logic nghiệp vụ.</li>
  <li>Áp kỷ luật Living Glossary cho các module cốt lõi / tầng giữa (ADR-0036), không ép lên CRUD mỏng Hạng B — ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Bài 6.2 tiếp theo</a>, bạn sẽ học cách phân loại Miền con Cốt lõi, Hỗ trợ và Chung để biết chính xác nên đầu tư công sức vào đâu.</li>
  <li>Xem vị trí của DDD chiến lược trong lộ trình nghề nghiệp tại <a href="/roadmap/software-architect">/roadmap/software-architect</a> và <a href="/roadmap/backend">/roadmap/backend</a>.</li>
</ul>

<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Trang chính thức EventStorming</span><span class="lc-sub">Kỹ thuật workshop của Alberto Brandolini giúp khám phá Ngôn ngữ chung và sự kiện miền trực quan cùng chuyên gia nghiệp vụ (học sâu ở Bài 6.5).</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Kho mẫu MADR và công cụ chính thức để lưu các quyết định kiến trúc như ADR-0036 ngay trong repo Git.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Kiểm thử kiến trúc cho Java</span><span class="lc-sub">Giữ ranh giới package và cấm tên CRUD mơ hồ lọt vào tầng domain tự động trong JUnit ở dự án Spring Boot.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Spring Modulith</span><span class="lc-sub">Dự án chính thức của Spring giúp tổ chức modular monolith theo miền nghiệp vụ và tự động kiểm ranh giới module.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức của Node.js</span><span class="lc-sub">Tra cứu <code>node:test</code> và <code>node:fs</code> tích hợp sẵn — nền tảng của bộ quét Living Glossary Linter không cần gói ngoài ở Demo 3 và 4.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.2 — Subdomains: core, supporting and generic — where to invest|||6.2 — Miền con: cốt lõi, hỗ trợ và chung — đầu tư vào đâu",
      slug: "swarch-6-2-subdomain",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt Miền con Cốt lõi (Core), Hỗ trợ (Supporting) và Chung (Generic) để dồn nguồn lực kỹ thuật đúng chỗ, phân loại đủ 8 miền con của LabFlow AI, và bọc nhà cung cấp bên ngoài sau Cổng + Hộp cát kèm chốt kiểm CI và ADR-0037.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.2 · Strategic Domain-Driven Design</span>
<h2>Subdomains: Core, Supporting, and Generic — invest your best energy where it actually wins</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Lesson 5.5</a> you saw technically why applying full Hexagonal Architecture to every trivial CRUD screen wastes effort, and in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lesson 6.1</a> you aligned business and code vocabulary inside a context. Now comes the strategic question every architect, tech lead, and capstone team faces on Day 1: <strong>given limited time, budget, and senior engineers, which parts of our system deserve custom craftsmanship, which parts should stay simple, and which parts should we buy or adopt off the shelf?</strong> Strategic Domain-Driven Design (DDD) answers this by slicing the business problem space into three kinds of <strong>Subdomains</strong>: <strong>Core</strong>, <strong>Supporting</strong>, and <strong>Generic</strong>.</p>

<div class="callout ok"><p>↪ <strong>Already covered on this platform</strong> (quick foundation recap — we will not repeat introductory definitions here):</p>
<ul>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 · Lesson 7.2 — Modern Architecture</a>: gave a brief overview of DDD building blocks and warned against over-engineering small student projects with heavy patterns everywhere.</li>
  <li><a href="/courses/authentication/learn?lessonSlug=auth-0-2-ba-bai-toan">Authentication · Lesson 0.2 — Three problems hidden behind "Login"</a>: showed why authentication hides deep security engineering (passwords, sessions, tokens) — a classic example of a complex problem that almost no product team should invent from scratch.</li>
  <li><a href="/courses/object-storage/learn?lessonSlug=os-0-0-bat-dau-tai-day">Object Storage · Start here (1/2)</a>: explained why modern web apps offload file/media storage to S3-compatible services like Cloudflare R2 instead of building a custom distributed file store.</li>
</ul>
<p>In this lesson we go deep into <strong>Strategic DDD investment economics</strong>: separating the <em>Problem Space</em> from the <em>Solution Space</em>, classifying subdomains on two business/technical axes (<strong>Business Differentiation × Model Complexity</strong>), connecting Subdomains directly to Chapter 5’s architecture tiers (<code>ADR-0034</code>), classifying all 8 subdomains of <strong>LabFlow AI</strong>, wrapping Generic vendors behind swappable Ports + mandatory non-production Sandboxes in Node.js/TypeScript and Java 21, and locking the portfolio in <strong>ADR-0037</strong>. (If you enjoy the business strategy side of "core competence," see also <a href="/courses/stm301-strategic-management/learn?lessonSlug=stm301-2-1-resources-vrio">STM301 · Lesson 2.1 — VRIO &amp; Core Competence</a> as optional reading.)</p></div>

<h3>1. Problem Space vs. Solution Space — and the three types of Subdomains</h3>
<p>Before classifying anything, clear up one distinction that trips up even experienced developers: a <strong>Domain</strong> is the real-world sphere of business knowledge and activity your organization operates in (for LabFlow AI: running university engineering laboratories safely and efficiently). A <strong>Subdomain</strong> is a coherent business slice inside that domain — it belongs strictly to the <strong>Problem Space</strong> (what the business does, whether or not software even exists). A <strong>Bounded Context</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a>), by contrast, belongs to the <strong>Solution Space</strong> (how you draw software model boundaries to solve parts of those subdomains).</p>

<p><strong>Everyday analogy — A famous family pho restaurant:</strong> Imagine running a neighborhood pho shop that customers line up for every morning. Your business runs on three completely different kinds of work:</p>
<ul>
  <li><strong>The secret 12-hour bone broth recipe (Core):</strong> This is the <em>only</em> reason customers choose your shop over the shop across the street. The owner personally guards and refines this recipe every day — you would never buy factory instant broth powder to replace it.</li>
  <li><strong>Printed paper menus and staff aprons with your shop logo (Supporting):</strong> Necessary so the shop functions smoothly and fits your exact tables, yet nobody lines up at 6 AM because your apron stitching is revolutionary. You order clean, practical ones cheaply — you do not hire a Paris fashion house.</li>
  <li><strong>Electricity, tap water, POS card reader, and accounting spreadsheets (Generic):</strong> Technically intricate systems (a power grid and payment network are vastly more complex than a soup pot!), yet they give you <em>zero</em> competitive edge in making pho. You pay utility/SaaS providers and plug into a standard wall outlet. Any restaurant owner who tries to build their own electrical power plant before cooking pho goes bankrupt.</li>
</ul>

<p>In Eric Evans’s <em>Domain-Driven Design</em> (2003) and Vaughn Vernon’s <em>Implementing Domain-Driven Design</em> (2013), every software system mirrors that pho shop. You divide the business problem space into three subdomain types:</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Core Subdomain — Build in-house with your best engineers</div>
      <div class="lz-nsub"><strong>Definition:</strong> What makes your product uniquely valuable or gives your organization a competitive edge. Rules change frequently as you learn from users. <strong>Action:</strong> Build in-house, assign your strongest engineers, apply rich domain modeling (Hexagonal Architecture + Living Glossary + Tactical DDD in Chapter 7), and protect it fiercely.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Supporting Subdomain — Build simply, pragmatically, or outsource</div>
      <div class="lz-nsub"><strong>Definition:</strong> Specific enough to your business that no off-the-shelf tool fits neatly, yet it does <em>not</em> differentiate you in the market and usually has modest model complexity (CRUD, simple lists, internal tickets). <strong>Action:</strong> Build cleanly with minimal ceremony (Tier-B Thin CRUD or Pragmatic Collapse from <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Lesson 5.5</a>). Great area for junior/OJT onboarding or outsourcing.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Generic Subdomain — Buy SaaS or adopt mature Open-Source</div>
      <div class="lz-nsub"><strong>Definition:</strong> Solved problems shared by almost every company across industries — Authentication/SSO, Object Storage, Transactional Email, Payments, Full-Text Search, Monitoring. Often <em>very complex technically</em>, yet offers zero competitive advantage if built yourself. <strong>Action:</strong> Buy or adopt battle-tested tools, and wrap them behind a thin Port / Anti-Corruption Layer so you can swap vendors safely.</div>
    </div>
  </div>
</div>

<p><strong>How to tell them apart — the two-axis Core Domain Chart (2×2 grid):</strong> Whenever a team argues over whether a feature is Core or Generic, plot it on two axes (a classic strategic DDD tool widely known as the <em>Core Domain Chart</em>): <strong>Business Differentiation</strong> on the horizontal axis (1 = commodity every app needs, 5 = unique reason users choose us) versus <strong>Model / Technical Complexity</strong> on the vertical axis (1 = straightforward CRUD, 5 = intricate invariants or hard security/distributed math). Here is where all 8 <strong>LabFlow AI</strong> subdomains land:</p>

<table>
  <thead>
    <tr>
      <th>Model / Tech Complexity (Vertical) ↓ / Business Differentiation (Horizontal) →</th>
      <th>Low Differentiation (1–2 / 5)</th>
      <th>High Differentiation (4–5 / 5)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>High Complexity (3–5 / 5)</strong></td>
      <td><strong>GENERIC — Buy / Adopt OSS (do NOT build!)</strong><br><code>identity-and-sso</code> (diff 1 / cmplx 5)<br><code>object-storage</code> (diff 1 / cmplx 4)<br><code>transactional-notifications</code> (diff 1 / cmplx 3)</td>
      <td><strong>CORE — Build in-house (Tier-A Hexagonal)</strong><br><code>lab-scheduling-and-lending</code> (diff 5 / cmplx 5)<br><code>iot-safety-and-telemetry</code> (diff 5 / cmplx 4)<br><code>ai-lab-assistant</code> (diff 4 / cmplx 4)</td>
    </tr>
    <tr>
      <td><strong>Low–Medium Complexity (1–3 / 5)</strong></td>
      <td><strong>SUPPORTING — Build simply (Thin CRUD / Middle-Tier)</strong><br><code>lab-catalog-and-announcements</code> (diff 2 / cmplx 1)<br><code>maintenance-ticketing</code> (diff 2 / cmplx 3 · watch for growth)</td>
      <td><strong>Simple Differentiator (rare / early stage)</strong><br><em>Start lean (Supporting); promote to Core once domain rules grow complex (≥ 3).</em></td>
    </tr>
  </tbody>
</table>

<p><strong>One-line rule to remember: Low business differentiation + high technical complexity ⇒ Generic — do NOT build it in-house!</strong> Complexity alone never decides whether a subdomain is Core; the horizontal axis (<em>Business Differentiation</em>) does. When complexity sits in the middle (like score 3 for <code>maintenance-ticketing</code> vs. <code>transactional-notifications</code>), use <strong>Off-the-Shelf Fit</strong> as the tie-breaker: if a proven SaaS/OSS tool solves it out of the box, it is Generic; if it is tied to your internal campus workflow, it is Supporting.</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Core Subdomain</th>
      <th>Supporting Subdomain</th>
      <th>Generic Subdomain</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Business Differentiation</strong></td>
      <td>High (4–5 / 5) — directly drives product edge or core mission.</td>
      <td>Low–Medium (2–3 / 5) — needed to operate, not why users pick you.</td>
      <td>Very Low (1 / 5) — identical across industries.</td>
    </tr>
    <tr>
      <td><strong>Model / Tech Complexity</strong></td>
      <td>High (3–5 / 5) — rich business invariants, frequent rule changes.</td>
      <td>Low–Medium (1–3 / 5) — simple workflows, mostly CRUD.</td>
      <td>Often <strong>High</strong> (3–5 / 5) — cryptography, OAuth2, email deliverability, S3 durability!</td>
    </tr>
    <tr>
      <td><strong>Off-the-Shelf Fit</strong></td>
      <td>Low–Medium — buying a commodity tool strips away your uniqueness.</td>
      <td>Low–Medium — bespoke to your workflow, so SaaS rarely fits cleanly.</td>
      <td>High — mature SaaS (Cloudflare R2, Auth0, Resend, Stripe) &amp; OSS (Keycloak, Garage / SeaweedFS / Ceph RGW; note: MinIO Community entered maintenance mode in late 2025 and was archived in 2026) exist.</td>
    </tr>
    <tr>
      <td><strong>Build vs. Buy</strong></td>
      <td><strong>Build in-house</strong> (never outsource your crown jewels).</td>
      <td><strong>Build simply</strong> (or outsource / assign for onboarding).</td>
      <td><strong>Buy / Adopt OSS</strong> (never reinvent unless it IS your core product).</td>
    </tr>
    <tr>
      <td><strong>Architecture Tier (<code>ADR-0034</code>)</strong></td>
      <td>Tier-A Hexagonal + Rich DDD + Living Glossary + CI Guards.</td>
      <td>Tier-B Thin CRUD Slice or <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Middle-Tier Pragmatic Collapse (Lesson 5.5)</a>.</td>
      <td>Thin Core-owned Port + Swappable Vendor Adapter + Non-Prod Sandbox.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing "technically hard" with "Core Subdomain."</strong> Engineers naturally love hard technical puzzles. Writing a custom JWT rotation engine, a custom distributed file server, or an SMTP queue feels impressive on a resume — so teams label it "Core" and burn half their semester building it. Look at the table above: <strong>high technical complexity with low business differentiation is the exact definition of a Generic Subdomain, NOT a Core Subdomain!</strong> Unless your company literally sells an Auth platform (like Auth0/Okta) or Cloud Storage (like Cloudflare/AWS), hand-rolling those systems steals time from your true differentiators while multiplying security risk. <strong>Fix:</strong> Ask "would a customer or thesis committee pay extra because we wrote our own password reset flow?" If the answer is no, it is Generic.</p></div>

<h3>2. Core vs. Supporting vs. Generic — linking strategy directly to Chapter 5 architecture tiers</h3>
<p>In <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Lesson 5.5</a> (<code>ADR-0034</code>), you learned a vital practical rule: do not force every module into heavy 6-layer Hexagonal Architecture. Back then, the rule was mostly technical (count invariants and adapters). Strategic DDD now reveals the <strong>business reason</strong> behind those tiers: <em>architecture investment must mirror subdomain value</em>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Core Subdomains (Tier-A)</span><span class="lz-v"><strong>Highest investment:</strong> Full Hexagonal Architecture (Ports &amp; Adapters), Living Glossary in Git (<code>ADR-0036</code>), rich Tactical DDD aggregates (Chapter 7), automated boundary tests, and senior engineer ownership.</span></div>
  <div class="lz-layer"><span class="lz-k">Supporting Subdomains (Tier-B / Middle)</span><span class="lz-v"><strong>Pragmatic investment:</strong> Vertical Thin CRUD slice (2 files, direct Prisma/SQL query with strict input allow-listing) or Middle-Tier Pragmatic Collapse. Easy to read, cheap to modify, zero unnecessary mapping tax.</span></div>
  <div class="lz-layer"><span class="lz-k">Generic Subdomains (Buy / Adopt)</span><span class="lz-v"><strong>Integration-only investment:</strong> Off-the-shelf SaaS or mature OSS sitting strictly behind a narrow Core-owned Port (<code>NotificationPort</code>, <code>BlobStoragePort</code>, <code>IdentityPort</code>) plus a mandatory non-production Sandbox Adapter.</span></div>
  <div class="lz-layer"><span class="lz-k">CI Fitness Gate</span><span class="lz-v"><strong>Automated guardrails:</strong> A lightweight script verifies Core never imports vendor SDKs directly, Tier-B Supporting CRUD stays ceremony-free, and every Generic adapter refuses live external dispatch in non-prod.</span></div>
</div>

<p><strong>Why "Buy Generic" still requires architectural discipline (the Vendor Lock-In dilemma):</strong> "Just buy a Generic service" does <em>not</em> mean scattering <code>import { Resend } from 'resend'</code> or <code>S3Client</code> across twenty business files. What happens if your email SaaS triples its price next year, changes its SDK breaking signature, or goes down during finals week? If your Core Subdomain calls a narrow <strong>Port interface</strong> (<code>NotificationPort.sendOverdueNotice(...)</code>) that <em>Core owns</em>, then Cloudflare R2, AWS S3, Resend, or AWS SES becomes a replaceable plug at the edge. You get the best of both worlds: zero reinvented infrastructure <strong>and</strong> zero vendor lock-in. (When a third-party service has a messy data schema, you deepen that adapter into a full <strong>Anti-Corruption Layer</strong> — covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Lesson 10.4</a>.)</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Letting a Generic vendor’s SDK leak straight into Core Subdomain code without a Port or Sandbox.</strong> It looks fast on Day 1 ("just call <code>r2.putObject</code> inside <code>overduePolicy.ts</code>!"). Three months later: (1) unit tests either require live cloud credentials or accidentally write junk files into production; (2) changing from Cloudflare R2 to AWS S3 or self-hosted Garage/SeaweedFS forces edits across dozens of domain files; (3) vendor error codes leak straight into business logic. <strong>Fix:</strong> Define a tiny Core-owned Port interface, isolate the vendor SDK inside one adapter file under <code>generic/</code>, and enforce a non-production Sandbox guard that blocks live external calls whenever <code>env !== 'prod'</code>.</p></div>

<h3>3. Classifying LabFlow AI’s Subdomain Portfolio — and how subdomains evolve over time</h3>
<p>Let us apply this directly to our course-wide capstone project, <strong>LabFlow AI</strong> (which you will carry all the way to <a href="/courses/software-architecture/learn?lessonSlug=swarch-14-1-kham-pha-mien">Lesson 14.1</a> and can adapt for SWP391 / SEP490). Imagine a 5-student team building LabFlow AI over a 10-week capstone semester. Here is the complete portfolio of 8 subdomains stored in <code>chay/swarch-6-2-subdomain/portfolio/labflow-subdomains.json</code>:</p>

<p><strong>Who assigns the 1–5 scores, and how?</strong> Never let one developer invent numbers alone. The engineering team scores together with the PM, domain expert, or faculty advisor in a 30-minute calibration session (e.g., before EventStorming in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Lesson 6.5</a>). For <em>Business Differentiation</em>, ask the PM or advisor: <em>"What would users pay extra for, or what makes LabFlow AI worth building instead of a Google Form?"</em> When two people disagree — for instance, why <code>ai-lab-assistant</code> is scored <code>4/4</code> rather than <code>3/3</code> — debate concrete requirements (grounding answers in campus lab manuals + live quarantine status + strict token budgets vs. a bare ChatGPT wrapper) until the group converges. <strong>Remember: these scores are a conversation starter to align priorities, not a scientific measurement.</strong></p>

<table>
  <thead>
    <tr>
      <th>Subdomain (LabFlow AI)</th>
      <th>Class</th>
      <th>Diff / Cmplx / Fit</th>
      <th>Strategy &amp; Architecture Tier</th>
      <th>Why?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>lab-scheduling-and-lending</code><br>(Lab Scheduling &amp; Lending)</td>
      <td><strong>CORE</strong></td>
      <td>5 / 5 / Low</td>
      <td>Build in-house · Tier-A Hexagonal + Rich DDD</td>
      <td>Resolves room conflicts, calibration locks, damage quarantine (<code>6.1</code>), and precision overdue freezes.</td>
    </tr>
    <tr>
      <td><code>iot-safety-and-telemetry</code><br>(IoT Safety &amp; Telemetry)</td>
      <td><strong>CORE</strong></td>
      <td>5 / 4 / Low</td>
      <td>Build in-house · Tier-A Hexagonal + <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Pipeline (3.4)</a> (chained sensor stages)</td>
      <td>Ties real-time sensor thresholds &amp; chemical compatibility directly to active lab sessions.</td>
    </tr>
    <tr>
      <td><code>ai-lab-assistant</code><br>(AI Practice Assistant)</td>
      <td><strong>CORE</strong></td>
      <td>4 / 4 / Low</td>
      <td>Build in-house · Tier-A + Cost Guardrails</td>
      <td>Answers student lab questions grounded in campus manuals &amp; live asset status with strict token caps.</td>
    </tr>
    <tr>
      <td><code>lab-catalog-and-announcements</code><br>(Catalog &amp; Noticeboard)</td>
      <td><strong>SUPPORTING</strong></td>
      <td>2 / 1 / Med</td>
      <td>Build simple · Tier-B Thin CRUD Slice</td>
      <td>Campus-specific layout &amp; notices, but minimal invariants — no Hexagonal boilerplate needed.</td>
    </tr>
    <tr>
      <td><code>maintenance-ticketing</code><br>(Maintenance Tickets)</td>
      <td><strong>SUPPORTING</strong></td>
      <td>2 / 3 / Med</td>
      <td>Build simple · <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Middle-Tier Pragmatic (5.5)</a></td>
      <td>Tracks repair sign-off linking to quarantine clearance, yet not a market differentiator today.</td>
    </tr>
    <tr>
      <td><code>identity-and-sso</code><br>(Auth, Roles &amp; Campus SSO)</td>
      <td><strong>GENERIC</strong></td>
      <td>1 / 5 / High</td>
      <td>Buy / Adopt OSS (OIDC / Keycloak) + <code>IdentityPort</code></td>
      <td>Extreme security complexity, zero unique business edge if hand-rolled.</td>
    </tr>
    <tr>
      <td><code>object-storage</code><br>(Photos, PDFs &amp; Logs)</td>
      <td><strong>GENERIC</strong></td>
      <td>1 / 4 / High</td>
      <td>Buy / Adopt (Cloudflare R2 / AWS S3 / Garage or SeaweedFS) + <code>BlobStoragePort</code></td>
      <td>Commodity S3-compatible storage; wrap with Sandbox adapter for local dev/test.</td>
    </tr>
    <tr>
      <td><code>transactional-notifications</code><br>(Overdue Email &amp; Alerts)</td>
      <td><strong>GENERIC</strong></td>
      <td>1 / 3 / High</td>
      <td>Buy / Adopt (Resend / AWS SES) + <code>NotificationPort</code></td>
      <td>SMTP deliverability, DKIM/SPF, and bounces are solved problems; wrap with Sandbox adapter.</td>
    </tr>
  </tbody>
</table>

<p><strong>Crucial insight — Subdomains are NOT static; they evolve over time:</strong> A map drawn in Sprint 1 is a living hypothesis, not stone tablets. Two real shifts happen constantly in industry:</p>
<ul>
  <li><strong>Core → Generic (Commoditization):</strong> Fifteen years ago, building your own video streaming pipeline or online shopping cart was a Core differentiator. Today, mature SaaS platforms solve them cleanly, turning yesterday’s Core into today’s Generic.</li>
  <li><strong>Supporting → Core (Strategic Pivot):</strong> Today in LabFlow AI, <code>maintenance-ticketing</code> is a Supporting Subdomain (technicians log repair tickets). Suppose next year the university partners with an electronics manufacturer to sell <em>predictive instrument failure analytics</em> based on repair history and IoT drift curves — overnight, maintenance intelligence jumps from Supporting to <strong>Core</strong>, justifying promoting it from Middle-Tier CRUD to Tier-A Hexagonal + Rich DDD!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Step 1 · List</span>
    <span class="lz-t">Map business capabilities</span>
    <span class="lz-d">List what the business actually does (Problem Space) — avoid listing technical layers like "Database" or "Frontend."</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Step 2 · Score</span>
    <span class="lz-t">Rate Differentiation × Complexity</span>
    <span class="lz-d">Score each capability on Business Differentiation (1–5), Model Complexity (1–5), and Off-the-Shelf Fit to classify Core, Supporting, or Generic.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Step 3 · Invest</span>
    <span class="lz-t">Match Tier &amp; Isolation</span>
    <span class="lz-d">Put top engineers + Tier-A Hexagonal on Core; keep Supporting thin; buy Generic behind Core-owned Ports + Sandbox adapters.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Step 4 · Review</span>
    <span class="lz-t">Re-classify quarterly</span>
    <span class="lz-d">Commit <code>portfolio/*.json</code> in Git and revisit every milestone to spot Supporting areas rising to Core or Core areas commoditizing.</span>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating Subdomain classification as a one-time Week 1 slide deck that never changes.</strong> Companies cling to custom-built billing or auth systems for a decade long after superior SaaS options exist ("sunk cost fallacy"), OR they keep hacking critical new revenue rules inside a messy Supporting CRUD script until it collapses. <strong>Fix:</strong> Store the subdomain portfolio as a versioned JSON/ADR artifact in Git and trigger a quick 30-minute re-classification whenever business strategy shifts (Demo 4 Test #6 shows this promotion in code).</p></div>

<h3>4. "What if…?", industry lessons, cuongthai.com in production, and the Attacker’s Perspective</h3>
<p>Pressure-test your strategic instincts on three realistic scenarios:</p>
<ul>
  <li><strong>What if a 5-student SWP391 / SEP490 team spends 4 out of 10 weeks hand-coding login, forgot-password, email templates, and a custom file server?</strong> In Demo 1’s illustrative 10-week simulation, pouring 40% of capacity into Generic DIY work and 30% into over-engineered Supporting CRUD leaves only <strong>3 weeks</strong> for Core differentiators. Buying/adopting Generic tools (10%) and keeping Supporting pragmatic (20%) opens <strong>7 weeks (+4.0 weeks)</strong> for the exact Core features the thesis committee grades!</li>
  <li><strong>What if an e-commerce or SaaS vendor doubles its price for a Generic Subdomain (like email or object storage)?</strong> Because you isolated the provider behind a Core-owned Port (<code>NotificationPort</code> / <code>BlobStoragePort</code>), switching from Resend + Cloudflare R2 to AWS SES + AWS S3 touches <em>zero</em> lines of Core business logic (Demo 2 proves this live).</li>
  <li><strong>What if a startup outsources its Core Subdomain to a cheap external agency while keeping Supporting admin screens in-house?</strong> This is one of the deadliest strategic mistakes in software: the agency leaves after delivery, institutional knowledge of the Core invariants walks out the door, and your internal team is stuck maintaining boilerplate while unable to iterate on what actually earns revenue. <em>(Note: companies rarely publish postmortems of failed Core-outsourcing contracts, so no single public case is linked here — treat this as a recurring strategic risk pattern.)</em></li>
</ul>

<p><strong>Real industry case — Shopify’s modular monolith focus (2019):</strong> In Shopify Engineering’s official article <a href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener"><em>"Deconstructing the Monolith"</em> (2019)</a>, Shopify explained why it chose to evolve its large application into a <strong>modular monolith</strong> through componentization and clearer domain boundaries rather than rushing to break everything into distributed microservices. That echoes Strategic DDD’s central rule: invest architectural craftsmanship in clarifying your high-value domain boundaries before taking on distributed-systems complexity.</p>

<div class="note-ct"><p><strong>Real lessons from <code>cuongthai.com</code> (how a real solo-operated web platform invests):</strong></p>
<ul>
  <li><strong>Adopting Generic Subdomains off the shelf:</strong> <code>cuongthai.com</code> runs Cloudflare (DNS + proxy), Cloudflare R2 (object storage with zero egress fee), nginx, PostgreSQL, and Redis on a single 6 GB RAM VPS. Instead of wasting months hand-rolling a CDN, file store, or database engine, those Generic layers are adopted ready-made.</li>
  <li><strong>Investing custom craftsmanship in Core differentiators:</strong> Custom engineering effort goes directly into what makes <code>cuongthai.com</code> unique — such as the unified AI Gateway (routing models <em>by task</em> rather than by module, 3-gateway automatic failover with a 10-minute circuit breaker on 401/403 and 30-second health probes, dual-level daily spend caps, and default-OFF background AI jobs) and CT Work’s AI-agent <code>lease + heartbeat</code> execution model.</li>
  <li><strong>Why Generic adapters MUST have a Sandbox (10/10/2026 incident):</strong> On 10/10/2026, running local dev/test against real R2 keys and real email left 98 test files sitting inside the production R2 bucket and sent real report emails causing dozens of bounces to fake addresses. The permanent fix was introducing a mandatory non-production storage + email <strong>sandbox</strong> — the exact architectural pattern encoded in Demo 2 and enforced by Demo 3’s CI boundary guard.</li>
</ul></div>

<p><strong>Attacker’s perspective — Two security disasters caused by bad Subdomain decisions (with verified public advisories):</strong></p>
<ol>
  <li><strong>Hand-rolling a Generic security subdomain ("DIY Auth / Crypto"):</strong> When a team mistakes Authentication for Core and codes password verification or token checks from scratch, subtle bugs slip in immediately — comparing secret tokens with plain <code>===</code>/<code>!==</code> (vulnerable to timing side-channel attacks, <code>CWE-208</code>; see <a href="/courses/authentication/learn?lessonSlug=auth-1-3-so-sanh-hang-thoi-gian">Authentication · Lesson 1.3</a>), weak hashing, missing session rotation, or broken token revocation. Even seasoned open-source maintainers get burned by this exact flaw: in <a href="https://github.com/advisories/GHSA-rfxf-mf63-cpqv" target="_blank" rel="noopener"><strong>CVE-2024-42368 / GHSA-rfxf-mf63-cpqv</strong></a>, OpenTelemetry Collector’s <code>bearertokenauthextension</code> (<code>&lt; 0.107.0</code>) compared bearer tokens with non-constant-time equality, allowing timing-based token guessing; and in <a href="https://github.com/advisories/GHSA-26f5-8h2x-34xh" target="_blank" rel="noopener"><strong>CVE-2026-33129 / GHSA-26f5-8h2x-34xh</strong></a>, the JS/TS framework <code>h3</code> used plain <code>!==</code> inside <code>requireBasicAuth</code>. If mature OSS projects miss constant-time checks, a 2-week student DIY auth module is an open target.</li>
  <li><strong>Unisolated Generic vendor calls without Sandbox or Boundary Guards:</strong> Scattering live vendor SDK calls across Core code increases the blast radius of credential leakage (accidentally logging API keys or headers), invites accidental production data corruption during local/CI test runs (like <code>cuongthai.com</code>’s 10/10/2026 incident above), and turns emergency key rotation (for example, when a CI or SaaS vendor incident forces teams to rotate every stored API token) into a risky multi-file hunt across Core modules.</li>
</ol>
<p><strong>Defense:</strong> Adopt battle-tested providers/libraries for Generic Subdomains (OIDC/OAuth2, S3/R2, Resend/SES — and whenever your code must compare any secret or webhook HMAC, use constant-time <code>crypto.timingSafeEqual</code> in Node.js or <code>MessageDigest.isEqual</code> in Java), isolate every vendor behind a single Core-owned Port + Adapter so key rotation and provider swaps happen in one file, enforce a fail-closed <code>SandboxGuardError</code> whenever <code>env !== 'prod'</code>, and gate every PR with a CI fitness check blocking direct vendor SDK imports inside <code>core/</code>.</p>

<h3>5. Run it step by step on your machine (Node.js &amp; TypeScript)</h3>
<p>All four Node.js/TypeScript demos below live inside <code>chay/swarch-6-2-subdomain/</code> and run locally with zero external packages and zero network ports. <em>Environment note:</em> Node executes erasable-syntax <code>.ts</code> files directly by default starting from <strong>Node 22.18 / 23.6+</strong> (on older Node 22.x releases, pass <code>--experimental-strip-types</code>). All outputs below were captured live on the authoring machine (<strong>macOS arm64, Node v26.8.1</strong> — timings on your machine will vary).</p>

<p><strong>Demo 1 — Classify LabFlow AI’s 8 subdomains, catch a DIY Auth trap, and simulate a 10-week capstone budget:</strong> Look first at the classification logic in <code>chay/swarch-6-2-subdomain/src/classifier.ts</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-6-2-subdomain/src/classifier.ts</span>
export function classifySubdomain(spec: SubdomainSpec): ClassificationResult {
  let subdomainType: SubdomainType;
  let recommendedInvestment: string;
  let recommendedArch: string;
  let warning: string | null = null;

  if (
    spec.businessDifferentiation &gt;= 4 &amp;&amp;
    spec.modelComplexity &gt;= 3 &amp;&amp;
    spec.offTheShelfFit !== 'HIGH'
  ) {
    subdomainType = 'CORE';
    recommendedInvestment = 'Build in-house (top engineers, highest sprint share)';
    recommendedArch = 'Tier-A Hexagonal + Rich DDD + Living Glossary';
  } else if (spec.businessDifferentiation &lt;= 2 &amp;&amp; spec.offTheShelfFit === 'HIGH') {
    subdomainType = 'GENERIC';
    recommendedInvestment = 'Buy SaaS or adopt mature OSS (do NOT hand-roll)';
    recommendedArch = 'Thin Port + Swappable Adapter (with non-prod sandbox)';
    if (spec.strategy.startsWith('BUILD')) {
      warning = 'NOT-INVENTED-HERE TRAP: attempting to build a Generic Subdomain in-house!';
    }
  } else {
    subdomainType = 'SUPPORTING';
    recommendedInvestment = 'Build simply / pragmatic CRUD (good for onboarding or outsourcing)';
    recommendedArch = spec.modelComplexity &gt;= 3
      ? 'Middle-Tier Pragmatic Collapse (watch for evolution to Core)'
      : 'Tier-B Thin CRUD Slice (no heavy hexagonal ceremony)';
  }
  return { id: spec.id, nameEn: spec.nameEn, subdomainType, recommendedInvestment, recommendedArch, warning };
}</code></pre>

<p>Run Demo 1 (note: the 10-week sprint budget at the end is an <em>illustrative planning simulation</em> using explicit assumptions 30/30/40 vs. 70/20/10, not an empirical industry statistic):</p>

<pre><code class="language-bash">node chay/swarch-6-2-subdomain/01-subdomain-classifier.ts</code></pre>

<div class="out">=== [1] LABFLOW AI SUBDOMAIN CLASSIFICATION (ADR-0037) ===
[CORE      ] lab-scheduling-and-lending     | diff=5/5 | cmplx=5/5 | fit=LOW    -&gt; Tier-A Hexagonal + Rich DDD + Living Glossary
[CORE      ] iot-safety-and-telemetry       | diff=5/5 | cmplx=4/5 | fit=LOW    -&gt; Tier-A Hexagonal + Rich DDD + Living Glossary
[CORE      ] ai-lab-assistant               | diff=4/5 | cmplx=4/5 | fit=LOW    -&gt; Tier-A Hexagonal + Rich DDD + Living Glossary
[SUPPORTING] lab-catalog-and-announcements  | diff=2/5 | cmplx=1/5 | fit=MEDIUM -&gt; Tier-B Thin CRUD Slice (no heavy hexagonal ceremony)
[SUPPORTING] maintenance-ticketing          | diff=2/5 | cmplx=3/5 | fit=MEDIUM -&gt; Middle-Tier Pragmatic Collapse (watch for evolution to Core)
[GENERIC   ] identity-and-sso               | diff=1/5 | cmplx=5/5 | fit=HIGH   -&gt; Thin Port + Swappable Adapter (with non-prod sandbox)
[GENERIC   ] object-storage                 | diff=1/5 | cmplx=4/5 | fit=HIGH   -&gt; Thin Port + Swappable Adapter (with non-prod sandbox)
[GENERIC   ] transactional-notifications    | diff=1/5 | cmplx=3/5 | fit=HIGH   -&gt; Thin Port + Swappable Adapter (with non-prod sandbox)
Summary: total=8 | CORE=3 | SUPPORTING=2 | GENERIC=3

=== [2] MISCLASSIFICATION CHECK (WHAT IF WE HAND-ROLL AUTH?) ===
Subdomain: custom-auth-engine -&gt; type=GENERIC
Warning  : NOT-INVENTED-HERE TRAP: attempting to build a Generic Subdomain in-house!

=== [3] ILLUSTRATIVE 10-WEEK CAPSTONE BUDGET SIMULATION (NOT EMPIRICAL DATA) ===
Plan A [Anti-Pattern (DIY Generic + Over-Engineered CRUD)]: Core=3w | Supporting=3w | Generic=4w
Plan B [Strategic DDD (Buy Generic + Pragmatic Supporting + Focus Core)]: Core=7w | Supporting=2w | Generic=1w
Core capacity gained by buying Generic &amp; keeping Supporting thin: +4.0 weeks out of 10w</div>

<p><strong>Demo 2 — Wrap Generic Subdomains (Email + Object Storage) behind Core-owned Ports + Non-Prod Sandbox:</strong> Notice how <code>OverdueEscalationPolicy</code> inside <code>src/good-investment/core/lab-lending/overdue-policy.ts</code> knows <em>nothing</em> about Cloudflare R2, AWS S3, Resend, or AWS SES — it speaks only to <code>NotificationPort</code> and <code>BlobStoragePort</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-6-2-subdomain/src/good-investment/core/lab-lending/overdue-policy.ts</span>
export class OverdueEscalationPolicy {
  private readonly notifications: NotificationPort;
  private readonly blobs: BlobStoragePort;

  constructor(notifications: NotificationPort, blobs: BlobStoragePort) {
    this.notifications = notifications;
    this.blobs = blobs;
  }

  evaluateAndEscalate(loan: OverdueLoanCase): EscalationOutcome {
    const graceHours = 2;
    const billableHours = Math.max(0, loan.hoursOverdue - graceHours);
    const ratePerHourVnd = loan.isHighPrecisionInstrument ? 25000 : 10000;
    const fineVnd = billableHours * ratePerHourVnd;
    const accountFrozen = loan.hoursOverdue &gt;= 24 || (loan.isHighPrecisionInstrument &amp;&amp; loan.hoursOverdue &gt;= 8);

    const receiptKey = 'overdue-reports/' + loan.loanId + '.txt';
    const stored = this.blobs.putTextReport(receiptKey, 'Loan=' + loan.loanId + ' | FineVND=' + fineVnd);
    const receipt = this.notifications.sendOverdueNotice({
      recipientStudentId: loan.studentId,
      recipientEmail: loan.studentEmail,
      assetTag: loan.assetTag,
      hoursOverdue: loan.hoursOverdue,
      fineVnd,
      receiptKey
    });
    return {
      loanId: loan.loanId, fineVnd, accountFrozen,
      reportProvider: stored.provider, reportStoredExternally: stored.storedExternally,
      noticeProvider: receipt.provider, noticeDeliveredExternally: receipt.deliveredExternally
    };
  }
}</code></pre>

<p>Run Demo 2 to watch: (A) safe offline Sandbox execution in <code>env=test</code>, (B) <code>SandboxGuardError</code> firing if someone accidentally wires live R2/Resend in <code>env=test</code>, (C) live Vendor 1 (Resend + R2), and (D) hot-swapping to Vendor 2 (AWS SES + S3) with <strong>zero edits to Core</strong>:</p>

<pre><code class="language-bash">node chay/swarch-6-2-subdomain/02-generic-port-and-sandbox.ts</code></pre>

<div class="out">=== [A] NON-PROD ENVIRONMENT (env=test): SANDBOX ADAPTERS ===
Result: fine=200000 VND | frozen=true | blob=sandbox-local-bucket(ext=false) | mail=sandbox-mail-sink(ext=false)
Sandbox captured: mails=1 | files=1

=== [B] SAFETY GUARD: ACCIDENTAL PROD ADAPTER IN env=test ===
GUARD TRIGGERED: Blocked live Generic provider "cloudflare-r2" in non-prod env="test" (use SandboxAdapter)

=== [C] PROD VENDOR 1 (Resend + Cloudflare R2) ===
Result: fine=200000 VND | frozen=true | blob=vendor-cloudflare-r2(ext=true) | mail=vendor-resend(ext=true)

=== [D] VENDOR SWAP TO VENDOR 2 (AWS SES + AWS S3) — ZERO CORE EDITS ===
Result: fine=200000 VND | frozen=true | blob=vendor-aws-s3(ext=true) | mail=vendor-aws-ses(ext=true)
Core business parity across Sandbox / Vendor-1 / Vendor-2: true</div>

<p><strong>Demo 3 — Automated CI Subdomain Boundary Guard:</strong> How do you prevent a rushed teammate from breaking your investment strategy two months later? Run <code>03-subdomain-boundary-guard.ts</code>, which audits two directories side by side — <code>src/bad-investment/</code> (Core importing raw vendor SDKs, Supporting noticeboard bloated with <code>ports/adapters/mappers</code>, Generic SDKs missing Sandbox guards) versus <code>src/good-investment/</code>:</p>

<pre><code class="language-bash">node chay/swarch-6-2-subdomain/03-subdomain-boundary-guard.ts</code></pre>

<div class="out">=== AUDIT: src/bad-investment (filesScanned=7) ===
  [CORE_VENDOR_LOCK_IN] core/lab-lending/overdue-policy.ts -&gt; Core Subdomain directly imports Generic vendor code: from '../../generic/fake-vendor-sdks/resend-sdk.ts'
  [CORE_VENDOR_LOCK_IN] core/lab-lending/overdue-policy.ts -&gt; Core Subdomain directly imports Generic vendor code: from '../../generic/fake-vendor-sdks/r2-sdk.ts'
  [SUPPORTING_OVER_ENGINEERING] supporting/lab-catalog-and-announcements/ports -&gt; Tier-B Supporting CRUD module has unnecessary "ports/" hexagonal ceremony
  [SUPPORTING_OVER_ENGINEERING] supporting/lab-catalog-and-announcements/adapters -&gt; Tier-B Supporting CRUD module has unnecessary "adapters/" hexagonal ceremony
  [SUPPORTING_OVER_ENGINEERING] supporting/lab-catalog-and-announcements/mappers -&gt; Tier-B Supporting CRUD module has unnecessary "mappers/" hexagonal ceremony
  [GENERIC_MISSING_SANDBOX] generic/fake-vendor-sdks/r2-sdk.ts -&gt; Generic provider file lacks non-prod Sandbox guard (risk of prod bucket/email pollution)
  [GENERIC_MISSING_SANDBOX] generic/fake-vendor-sdks/resend-sdk.ts -&gt; Generic provider file lacks non-prod Sandbox guard (risk of prod bucket/email pollution)
Verdict: FAIL | violations=7

=== AUDIT: src/good-investment (filesScanned=4) ===
  (no architectural investment violations detected)
Verdict: PASS | violations=0</div>

<p><strong>Demo 4 — Run the 6 automated architecture tests via built-in <code>node:test</code>:</strong> Verify classification, NIH detection, provider swap parity, sandbox protection, CI boundary guard, and subdomain evolution (promoting <code>maintenance-ticketing</code> to Core):</p>

<pre><code class="language-bash">node --test chay/swarch-6-2-subdomain/04-subdomain-strategy.test.ts</code></pre>

<div class="out">✔ 1. Classifies LabFlow AI portfolio into 3 CORE, 2 SUPPORTING, 3 GENERIC (0.783041ms)
✔ 2. Flags Not-Invented-Here trap when a team tries to build Generic Auth in-house (0.571083ms)
✔ 3. Core OverdueEscalationPolicy swaps Generic providers (Sandbox -&gt; Resend/R2 -&gt; SES/S3) with identical outcomes (0.326334ms)
✔ 4. Non-prod SandboxGuardError blocks accidental live vendor dispatch during tests (0.2555ms)
✔ 5. CI Subdomain Boundary Guard fails src/bad-investment and passes src/good-investment (1.876917ms)
✔ 6. Subdomains evolve: promoting a Supporting module when differentiation &amp; complexity rise flips it to CORE (0.170041ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 97.833167</div>

<h3>6. On the Spring Boot 3.x &amp; Java 21 side</h3>
<p>If your OJT team or capstone uses Java 21 + Spring Boot, the exact same Strategic DDD structure applies cleanly. First, here is a standalone <strong>pure OpenJDK 21</strong> demo (<code>chay/swarch-6-2-subdomain/05-JavaSubdomainIsolationDemo.java</code>) using Java 21 <code>sealed interface</code>, <code>record</code>, and pattern-matching <code>switch</code> — run live on the authoring machine (<strong>macOS arm64, OpenJDK 21.0.9</strong>):</p>

<pre><code class="language-bash">java chay/swarch-6-2-subdomain/05-JavaSubdomainIsolationDemo.java</code></pre>

<div class="out">=== JAVA 21 SUBDOMAIN PORTFOLIO &amp; VENDOR SWAP ===
[CORE]       lab-scheduling-and-lending -&gt; Build in-house (Hexagonal + Rich DDD)
[SUPPORTING] lab-catalog-and-announcements -&gt; Build simple (Tier-B Thin CRUD)
[GENERIC]    transactional-notifications -&gt; Buy/Adopt behind NotificationPort + Sandbox
Test env : SANDBOX_CAPTURED(student=SE180456, asset=LAB-B204-OSC-042, fine=200000 VND)
Prod V1  : RESEND_SENT(student=SE180456, asset=LAB-B204-OSC-042, fine=200000 VND)
Prod V2  : AWS_SES_SENT(student=SE180456, asset=LAB-B204-OSC-042, fine=200000 VND)</div>

<p><strong>Spring Boot 3.x wiring pattern (illustrative — optional reading for Node.js learners):</strong> In a real Spring Boot 3.x project, you wire Generic adapters cleanly by environment profile and configuration property using <code>@Profile</code> and <code>@ConditionalOnProperty</code> so <code>dev</code>/<code>test</code> automatically activate the Sandbox bean while <code>prod</code> switches vendors via <code>application.yml</code> without touching Core code (this snippet is illustrative and not executed in this lesson — it requires a Spring Boot runtime; the exact Port + Sandbox + Vendor swap behavior already ran live in Demos 2 and 5 above):</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot 3.x Generic Adapter Wiring (not executed in sandbox)</span>
@Component
@Profile("!prod")
public class SandboxNotificationAdapter implements NotificationPort {
    @Override
    public String sendOverdueNotice(String studentId, String assetTag, long fineVnd) {
        return "SANDBOX_CAPTURED(" + studentId + ", " + assetTag + ")";
    }
}

@Component
@Profile("prod")
@ConditionalOnProperty(name = "labflow.mail.provider", havingValue = "resend", matchIfMissing = true)
public class ResendNotificationAdapter implements NotificationPort {
    @Override
    public String sendOverdueNotice(String studentId, String assetTag, long fineVnd) {
        <span class="tok-comment">// Translate Core arguments -&gt; Resend HTTP API call</span>
        return "RESEND_SENT(" + studentId + ", " + assetTag + ")";
    }
}

@Component
@Profile("prod")
@ConditionalOnProperty(name = "labflow.mail.provider", havingValue = "ses")
public class AwsSesNotificationAdapter implements NotificationPort {
    @Override
    public String sendOverdueNotice(String studentId, String assetTag, long fineVnd) {
        <span class="tok-comment">// Swap vendor via YAML property with zero Core edits</span>
        return "AWS_SES_SENT(" + studentId + ", " + assetTag + ")";
    }
}</code></pre>

<h3>7. Architectural trade-offs &amp; ADR-0037 for LabFlow AI</h3>
<p>Strategic Subdomain classification is itself an architectural trade-off — never treat "always buy Generic" or "always keep Supporting thin" as blind dogma:</p>

<table>
  <thead>
    <tr>
      <th>What you GAIN</th>
      <th>What you PAY (Trade-off)</th>
      <th>When NOT to apply blindly (LabFlow examples)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Focuses senior capacity on Core:</strong> Majority of sprints go to features users and thesis committees care about.</td>
      <td><strong>Ongoing SaaS cost &amp; vendor dependency:</strong> Buying Generic services introduces monthly bills, API rate limits, and third-party SLAs.</td>
      <td>If a strict university/bank policy forbids external cloud SaaS (air-gapped campus intranet), adopt <em>self-hosted OSS</em> (Keycloak, Garage / SeaweedFS / Ceph RGW, Mailpit/Postfix — note that MinIO Community entered maintenance mode in late 2025 and was archived in 2026, so avoid picking it for new deployments) rather than commercial SaaS — still "adopt Generic," not DIY from zero!</td>
    </tr>
    <tr>
      <td><strong>Eliminates uniform over-engineering:</strong> Supporting CRUD stays fast to write and easy to onboard interns onto.</td>
      <td><strong>Classification drift risk:</strong> A Supporting module that silently grows complex rules can turn into a tangled Big Ball of Mud if nobody promotes it.</td>
      <td>If <code>maintenance-ticketing</code> acquires multi-step safety approvals or predictive failure modeling, promote it to Middle-Tier or Core early instead of forcing it to stay thin CRUD.</td>
    </tr>
    <tr>
      <td><strong>Safe vendor swapping via Ports + Sandbox:</strong> Zero Core rewrites when switching Resend → SES or R2 → S3; offline tests stay fast and safe.</td>
      <td><strong>Small upfront adapter layer:</strong> Writing a Port interface + Sandbox + Vendor adapter adds ~1–2 small files per Generic provider.</td>
      <td>For a throwaway 48-hour hackathon prototype that will never go to production, direct SDK calls are acceptable as deliberate short-term debt — just never carry them unchanged into production.</td>
    </tr>
  </tbody>
</table>

<p><strong>ADR-0037 (full copy-ready MADR stored at <code>chay/swarch-6-2-subdomain/ADR-0037-labflow-subdomain-classification-and-investment.md</code>):</strong> Continuing LabFlow AI’s architecture decision log directly after <code>ADR-0036</code> in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lesson 6.1</a>:</p>

<pre><code class="language-text"># ADR-0037: LabFlow AI Subdomain Classification, Build-vs-Buy Policy &amp; Vendor Isolation
- Status: Accepted (2026-12-06)
- Deciders: LabFlow AI Architecture &amp; Backend Squad, Lab Faculty Advisor
- Related: ADR-0034 (Selective Hexagonal Tiers), ADR-0036 (Living Glossary)

Context:
  A 5-engineer team building LabFlow AI cannot apply Tier-A Hexagonal + DDD everywhere
  and cannot waste sprints hand-rolling commodity Auth, Object Storage, or Email.
  Without explicit subdomain tiers, teams suffer both Not-Invented-Here waste and
  uniform over-engineering of thin Supporting CRUD.

Decision:
  1. Maintain portfolio/labflow-subdomains.json in Git classifying 8 subdomains:
     - CORE (Build in-house, Tier-A Hexagonal + Rich DDD):
       lab-scheduling-and-lending, iot-safety-and-telemetry, ai-lab-assistant.
     - SUPPORTING (Build simply, Tier-B CRUD / Middle-Tier — Lesson 5.5 / ADR-0034):
       lab-catalog-and-announcements, maintenance-ticketing.
     - GENERIC (Buy SaaS or adopt mature OSS behind Core-owned Ports):
       identity-and-sso, object-storage, transactional-notifications.
  2. Mandate non-production Sandbox Adapters blocking live vendor dispatch when env !== 'prod'.
  3. Run 03-subdomain-boundary-guard.ts in CI to enforce zero vendor SDK imports in Core,
     no Hexagonal ceremony bloat in Tier-B Supporting CRUD, and Sandbox guards on Generic adapters.
  4. Review and re-classify the portfolio every release cycle as business priorities evolve.

Consequences:
  + Engineering time concentrates on LabFlow AI's unique campus differentiators;
    vendors remain swappable and non-prod tests cannot pollute production storage/email.
  - Small upfront wiring cost for Ports + Sandbox adapters; requires periodic review to prevent drift.</code></pre>

<h3>8. How companies actually do this</h3>
<ul>
  <li><strong>Build-vs-Buy reviews with PM, CTO, and Finance (TCO thinking):</strong> Senior engineers never win a "let’s buy Auth0 / Cloudflare R2 / Resend" discussion by saying "it’s cleaner." They compare <strong>Total Cost of Ownership (TCO)</strong> over 3 years: initial build weeks + security patching + on-call incidents + opportunity cost of delayed Core features versus predictable SaaS/OSS hosting costs. Framing a Generic Subdomain in TCO terms gets PM and management alignment immediately.</li>
  <li><strong>Team allocation &amp; OJT / Junior onboarding (e.g., at FPT Software or product startups):</strong> Companies deliberately protect Core Subdomains with experienced engineers who know the domain invariants deeply, while onboarding interns/freshers onto <strong>Supporting Subdomains</strong> (lower blast radius, clear CRUD tickets) or <strong>Generic Adapter integrations</strong> (implementing a well-defined Port like <code>NotificationPort</code>). When you start your OJT, quietly map which subdomain your team owns — if you are on a Supporting or Generic slice, nail reliability and clean boundaries first to earn your way into Core! (We will connect team structure directly to architecture in <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Lesson 12.1 — Conway’s Law &amp; Team Topologies</a>.)</li>
  <li><strong>Outsourcing vs. In-house strategy:</strong> Product companies often outsource Supporting Subdomains (internal back-office portals, legacy migration scripts) to software services firms like FPT Software while keeping Core IP in-house — which means as an outsourcing engineer, understanding whether your client’s project is their Supporting tool or a co-developed Core system immediately tells you how strict the code quality, testing, and domain-modeling expectations will be.</li>
</ul>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] What are Core, Supporting, and Generic Subdomains in DDD? Give one example of each from a project you built.</strong><br>
  <em>Model answer:</em> Core is what gives the product its competitive edge — build in-house with the best engineering quality (e.g., LabFlow’s Lab Scheduling &amp; Lending conflict/quarantine rules). Supporting is custom to the business but not a differentiator — build simply with pragmatic CRUD (e.g., Lab Announcements &amp; Catalog). Generic is a solved cross-industry problem — buy SaaS or adopt mature OSS behind a Port (e.g., Identity/SSO, Cloudflare R2 object storage, transactional email).<br>
  <em>Follow-up "why" probe:</em> "Authentication is really hard and critical — why isn’t it a Core Subdomain for LabFlow?" → Because "critical" and "technically hard" do not equal "competitive differentiator." Nobody chooses a lab booking app because you invented your own password hashing; failing to buy/adopt proven auth increases security risk while stealing time from real differentiators.<br>
  <em>Common mistake:</em> Saying "Core means the most important features so Login + Database + Payment are all Core." Every essential utility is necessary, but not Core!</li>

  <li><strong>[Fresher / 1–2 years] If we buy a Generic Subdomain like Resend or Cloudflare R2, why bother wrapping it in a Port instead of calling its SDK directly?</strong><br>
  <em>Model answer:</em> Three reasons: (1) prevents vendor lock-in so switching Resend → AWS SES or R2 → S3 touches only one adapter file instead of Core business logic; (2) lets us swap in an offline Sandbox Adapter automatically in <code>dev</code>/<code>test</code> so tests never pollute production buckets or send real emails; (3) keeps vendor error codes and DTOs out of the domain model.<br>
  <em>Follow-up "why" probe:</em> "Isn’t wrapping an SDK over-engineering for a small app?" → A thin 1-method interface (<code>NotificationPort</code>) is ~10 lines of code — far cheaper than untangling 30 files when pricing changes or cleaning 98 test files out of a production bucket.<br>
  <em>Common mistake:</em> Wrapping the <em>entire</em> vendor SDK surface (all 50 methods of S3) instead of defining only the 1–2 narrow operations Core actually needs (like <code>putTextReport</code>).</li>

  <li><strong>[1–2 years] How do Subdomains relate to Bounded Contexts — are they always 1-to-1?</strong><br>
  <em>Model answer:</em> No. Subdomains live in the <strong>Problem Space</strong> (business capabilities), while Bounded Contexts live in the <strong>Solution Space</strong> (software model boundaries, covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a>). Ideally we aim for 1-to-1 alignment on Core Subdomains, but in real legacy systems one giant Bounded Context often spans multiple subdomains, or one complex subdomain splits into two contexts.<br>
  <em>Follow-up "why" probe:</em> "Why does separating Problem Space from Solution Space matter practically?" → Because business subdomains stay stable even when you refactor software boundaries (e.g., splitting a monolith or replacing a legacy module).<br>
  <em>Common mistake:</em> Using "Subdomain," "Bounded Context," and "Microservice" as synonyms.</li>

  <li><strong>[Mid / Senior · 3+ years] Can a Subdomain change category over time? How would you handle a Supporting Subdomain turning into a Core Subdomain?</strong><br>
  <em>Model answer:</em> Yes — classifications evolve. If a Supporting module (like LabFlow’s <code>maintenance-ticketing</code>) becomes a strategic differentiator (e.g., predictive equipment failure analytics), I would update the portfolio ADR, assign senior ownership, gradually introduce a Living Glossary and Hexagonal domain core around the complex invariants (<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Strangler Fig — covered in Lesson 10.4</a> / evolutionary refactoring rather than a risky big-bang rewrite), and add CI boundary checks.<br>
  <em>Follow-up "why" probe:</em> "What about the reverse — when a Core Subdomain commoditizes into Generic?" → Stop pouring senior R&amp;D into it, wrap the legacy code behind a clean Port, and migrate incrementally to a commodity SaaS/OSS replacement while reallocating senior engineers to the next Core bet.<br>
  <em>Common mistake:</em> Answering "we should rewrite the entire application as microservices the moment a Supporting module grows."</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run all four Node.js commands in <code>chay/swarch-6-2-subdomain/</code> (<code>01-subdomain-classifier.ts</code>, <code>02-generic-port-and-sandbox.ts</code>, <code>03-subdomain-boundary-guard.ts</code>, and <code>node --test chay/swarch-6-2-subdomain/04-subdomain-strategy.test.ts</code>) and confirm <code>Verdict: PASS | violations=0</code> on <code>src/good-investment</code> plus 6/6 green tests.</li>
  <li>Open <code>chay/swarch-6-2-subdomain/portfolio/labflow-subdomains.json</code> and append this complete 9th subdomain object (all required <code>SubdomainSpec</code> fields included so nothing becomes <code>undefined</code>):
<pre><code class="language-json">{
  "id": "lab-fine-payments",
  "nameEn": "Lab Overdue Fine Payments",
  "nameVi": "Thu phí phạt trễ hạn qua VNPay/Stripe",
  "businessDifferentiation": 1,
  "modelComplexity": 5,
  "volatility": "LOW",
  "offTheShelfFit": "HIGH",
  "architectureTier": "GENERIC_ADOPT_WITH_PORT",
  "strategy": "BUY_OR_ADOPT_OSS",
  "rationale": "Payment processing is a commodity Generic Subdomain; adopt VNPay/Stripe behind a PaymentPort."
}</code></pre>
  </li>
  <li>Temporarily change <code>lab-fine-payments</code>’s <code>strategy</code> to <code>"BUILD_IN_HOUSE_TOP_TEAM"</code> and run <code>node chay/swarch-6-2-subdomain/01-subdomain-classifier.ts</code> — watch the classifier categorize it as <code>GENERIC</code> (despite complexity 5/5) <strong>and</strong> print <code>! WARNING: NOT-INVENTED-HERE TRAP...</code> directly beneath that row. Then change <code>strategy</code> back to <code>"BUY_OR_ADOPT_OSS"</code>.</li>
  <li>Add a 7th test in <code>chay/swarch-6-2-subdomain/04-subdomain-strategy.test.ts</code> verifying that <code>lab-fine-payments</code> is classified as <code>GENERIC</code> with <code>warning === null</code> (and update Test #1’s expected tally to <code>GENERIC: 4</code>).</li>
</ol>
<p><strong>Done when:</strong> <code>node chay/swarch-6-2-subdomain/01-subdomain-classifier.ts</code> prints <code>Summary: total=9 | CORE=3 | SUPPORTING=2 | GENERIC=4</code> and <code>node --test chay/swarch-6-2-subdomain/04-subdomain-strategy.test.ts</code> prints <code>pass 7 / fail 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Problem Space vs. Solution Space</span><span class="v">The business domain and its subdomains (what problem exists) versus the software design and bounded contexts built to solve it.</span></div>
  <div class="kv"><span class="k">Subdomain</span><span class="v">A coherent slice of business capability inside an organization’s overall domain, classified as Core, Supporting, or Generic.</span></div>
  <div class="kv"><span class="k">Core Subdomain</span><span class="v">The area of highest business differentiation and domain complexity — build in-house with your strongest engineers and rich DDD/Hexagonal design.</span></div>
  <div class="kv"><span class="k">Supporting Subdomain</span><span class="v">A business-specific capability necessary to operate that does not differentiate you — build simply with pragmatic CRUD or outsource.</span></div>
  <div class="kv"><span class="k">Generic Subdomain</span><span class="v">A solved cross-industry problem (Auth, Object Storage, Email, Payments) — buy SaaS or adopt mature OSS behind a thin Port.</span></div>
  <div class="kv"><span class="k">Core Domain Chart</span><span class="v">A two-axis strategic map plotting Business Differentiation against Model Complexity to guide Build-vs-Buy and architecture tier choices.</span></div>
  <div class="kv"><span class="k">Not-Invented-Here (NIH)</span><span class="v">The anti-pattern of hand-rolling commodity Generic software in-house instead of adopting battle-tested tools.</span></div>
  <div class="kv"><span class="k">Non-Prod Sandbox Adapter</span><span class="v">A local adapter substituting a live Generic cloud provider in dev/test so tests never pollute production buckets or send real emails.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Subdomains live in the <strong>Problem Space</strong> (business capabilities) and split into <strong>Core</strong> (build in-house with top engineers), <strong>Supporting</strong> (build simply / thin CRUD), and <strong>Generic</strong> (buy SaaS or adopt mature OSS).</li>
  <li><strong>High technical complexity does NOT mean Core:</strong> Authentication, Object Storage, and Payments are technically hard yet offer zero competitive differentiation for LabFlow AI — they are Generic Subdomains.</li>
  <li>Strategic Subdomains give the business "why" behind Chapter 5’s <code>ADR-0034</code> technical tiers: Tier-A Hexagonal for Core, Tier-B Thin CRUD for Supporting, and Thin Core-owned Ports + mandatory Non-Prod Sandbox Adapters for Generic (<code>ADR-0037</code>).</li>
  <li>Isolating Generic vendors behind Core-owned Ports (<code>NotificationPort</code>, <code>BlobStoragePort</code>) eliminates vendor lock-in (Resend/R2 → SES/S3 with zero Core edits) and prevents accidental production pollution (like <code>cuongthai.com</code>’s 10/10/2026 incident).</li>
  <li>Subdomains evolve over time — store your portfolio in Git, guard boundaries in CI, and re-classify periodically. Next up, <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a> moves from the Problem Space into the Solution Space with <strong>Bounded Contexts</strong>.</li>
  <li>See how Strategic DDD fits your backend and architecture career track on <a href="/roadmap/software-architect">/roadmap/software-architect</a> and <a href="/roadmap/backend">/roadmap/backend</a>.</li>
</ul>

<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">EventStorming Official Site</span><span class="lc-sub">Collaborative workshop method by Alberto Brandolini for discovering subdomains, hotspots, and bounded contexts together with domain experts (Lesson 6.5).</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏪</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Real-world case study showing how Shopify focused architectural investment on modularizing core commerce domain boundaries.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Official MADR templates and tooling for recording strategic build-vs-buy decisions like ADR-0037 inside Git.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith Documentation</span><span class="lc-sub">Official Spring project for organizing domain modules by business capability and verifying architectural boundaries automatically.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in <code>node:test</code> and <code>node:fs</code> APIs powering our Subdomain Classifier and CI Boundary Guard demos.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.2 · Domain-Driven Design chiến lược</span>
<h2>Miền con (Subdomain): cốt lõi, hỗ trợ và chung — đầu tư sức mạnh vào đúng chỗ thắng cuộc</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Bài 5.5</a>, bạn đã thấy ở góc độ kỹ thuật vì sao bê cả kiến trúc lục giác (Hexagonal) 6 tầng lên một bảng thông báo CRUD mỏng là phí công; còn ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1</a>, bạn đã khớp từ vựng giữa nghiệp vụ và mã nguồn. Giờ tới câu hỏi chiến lược mọi kiến trúc sư, tech lead và nhóm làm đồ án đều phải trả lời ngay tuần đầu tiên: <strong>với thời gian, ngân sách và số kỹ sư giỏi có hạn, phần nào ta phải tự tay trau chuốt kỹ nhất, phần nào chỉ nên làm gọn vừa đủ, và phần nào nên mua/dùng sẵn cho khoẻ?</strong> Domain-Driven Design (DDD) chiến lược trả lời câu hỏi đó bằng cách chia không gian bài toán thành ba loại <strong>Miền con (Subdomain)</strong>: <strong>Cốt lõi (Core)</strong>, <strong>Hỗ trợ (Supporting)</strong> và <strong>Chung (Generic)</strong>.</p>

<div class="callout ok"><p>↪ <strong>Đã học trên nền tảng ở</strong> (nhắc nhanh phần nền — bài này không giảng lại kiến thức nhập môn):</p>
<ul>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 · Bài 7.2 — Kiến trúc hiện đại</a>: điểm qua các khái niệm mở đầu của DDD và nhắc tránh áp kiến trúc nặng tay một cách máy móc cho dự án sinh viên nhỏ.</li>
  <li><a href="/courses/authentication/learn?lessonSlug=auth-0-2-ba-bai-toan">Authentication · Bài 0.2 — Ba bài toán trốn trong chữ "đăng nhập"</a>: chỉ ra đăng nhập ẩn chứa nhiều bài toán bảo mật sâu (mật khẩu, phiên, token) — ví dụ điển hình của một bài toán phức tạp nhưng gần như không đội sản phẩm nào nên tự phát minh lại từ đầu.</li>
  <li><a href="/courses/object-storage/learn?lessonSlug=os-0-0-bat-dau-tai-day">Object Storage · Bắt đầu tại đây (1/2)</a>: giải thích vì sao web hiện đại gửi ảnh/tệp sang dịch vụ lưu trữ đối tượng chuẩn S3 như Cloudflare R2 thay vì tự dựng kho lưu tệp phân tán.</li>
</ul>
<p>Ở bài này, ta đi sâu vào <strong>kinh tế đầu tư trong DDD chiến lược</strong>: phân biệt <em>Không gian bài toán (Problem Space)</em> với <em>Không gian giải pháp (Solution Space)</em>, chấm điểm miền con trên hai trục (<strong>Mức độ khác biệt kinh doanh × Độ phức tạp mô hình</strong>), nối thẳng Miền con với các hạng kiến trúc của Chương 5 (<code>ADR-0034</code>), phân loại đủ 8 miền con của <strong>LabFlow AI</strong>, bọc nhà cung cấp Miền con chung sau Cổng (Port) hoán đổi được kèm Hộp cát (Sandbox) bắt buộc ngoài production bằng Node.js/TypeScript và Java 21, rồi chốt thành <strong>ADR-0037</strong>. (Nếu muốn đọc thêm góc nhìn quản trị kinh doanh về "năng lực cốt lõi", bạn có thể xem thêm <a href="/courses/stm301-strategic-management/learn?lessonSlug=stm301-2-1-resources-vrio">STM301 · Bài 2.1 — Nguồn lực, năng lực, VRIO &amp; năng lực cốt lõi</a>.)</p></div>

<h3>1. Không gian bài toán vs. Không gian giải pháp — và ba loại Miền con</h3>
<p>Trước khi phân loại bất kỳ tính năng nào, hãy gỡ sạch một nhầm lẫn khiến ngay cả lập trình viên đi làm nhiều năm cũng hay trộn lẫn: <strong>Miền (Domain)</strong> là toàn bộ lĩnh vực hoạt động kinh doanh ngoài đời thật của tổ chức (với LabFlow AI: vận hành phòng thí nghiệm kỹ thuật đại học an toàn và hiệu quả). <strong>Miền con (Subdomain)</strong> là một mảng nghiệp vụ mạch lạc bên trong miền đó — nó nằm hoàn toàn ở <strong>Không gian bài toán (Problem Space)</strong>, tức bản thân công việc kinh doanh vẫn tồn tại kể cả khi chưa có dòng code nào. Ngược lại, <strong>Bounded Context (Ngữ cảnh giới hạn)</strong> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a> nằm ở <strong>Không gian giải pháp (Solution Space)</strong> — tức cách kỹ sư vạch ranh giới mô hình phần mềm để giải quyết bài toán.</p>

<p><strong>Liên tưởng đời thường — Quán phở gia truyền đông khách:</strong> Hãy tưởng tượng bạn mở một quán phở mà sáng nào khách cũng xếp hàng chờ ăn. Cả quán vận hành nhờ ba nhóm việc hoàn toàn khác nhau:</p>
<ul>
  <li><strong>Nồi nước dùng ninh xương 12 tiếng theo công thức bí truyền (Core — Cốt lõi):</strong> Đây là lý do <em>duy nhất</em> khách chọn quán bạn thay vì quán đối diện. Chủ quán phải tự tay canh lửa, tự chọn gia vị và cải tiến mỗi ngày — tuyệt đối không mua gói gia vị pha sẵn đổ vào cho xong.</li>
  <li><strong>Thực đơn in riêng và tạp dề thêu tên quán (Supporting — Hỗ trợ):</strong> Cần có để quán vận hành gọn gàng đúng bàn ghế nhà mình, nhưng chẳng ai xếp hàng từ 6 giờ sáng chỉ vì đường may tạp dề của bạn độc đáo. Bạn đặt xưởng may đơn giản, sạch sẽ, vừa túi tiền — không thuê cả nhà thiết kế thời trang Paris.</li>
  <li><strong>Điện, nước máy, máy quẹt thẻ POS ngân hàng và phần mềm sổ sách (Generic — Chung):</strong> Về mặt kỹ thuật, lưới điện quốc gia và mạng thanh toán thẻ còn <em>phức tạp gấp trăm lần</em> nồi phở — nhưng chúng đem lại <em>bằng không</em> lợi thế cạnh tranh cho bát phở! Bạn cứ đóng tiền mua sẵn từ nhà cung cấp rồi cắm vào ổ điện chuẩn. Chủ quán phở nào đòi tự xây nhà máy thuỷ điện trước khi nấu phở thì chắc chắn phá sản.</li>
</ul>

<p>Trong cuốn <em>Domain-Driven Design</em> (Eric Evans, 2003) và <em>Implementing Domain-Driven Design</em> (Vaughn Vernon, 2013), mọi hệ thống phần mềm đều y hệt quán phở đó. Ta chia không gian bài toán thành ba loại miền con:</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Core Subdomain (Miền con cốt lõi) — Tự xây bằng đội ngũ giỏi nhất</div>
      <div class="lz-nsub"><strong>Định nghĩa:</strong> Thứ tạo ra khác biệt độc đáo hoặc lợi thế cạnh tranh thật sự cho sản phẩm; luật nghiệp vụ thay đổi liên tục khi ta hiểu người dùng hơn. <strong>Hành động:</strong> Tự xây trong nhà, giao cho kỹ sư giỏi nhất, đầu tư kiến trúc sạch (Hexagonal + Bảng thuật ngữ sống + DDD chiến thuật ở Chương 7) và bảo vệ sát sao.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Supporting Subdomain (Miền con hỗ trợ) — Tự làm gọn nhẹ hoặc thuê ngoài</div>
      <div class="lz-nsub"><strong>Định nghĩa:</strong> Đặc thù riêng theo quy trình tổ chức nên khó có phần mềm bán sẵn khớp 100%, nhưng <em>không</em> tạo lợi thế cạnh tranh và mô hình thường đơn giản (CRUD, danh mục, phiếu nội bộ). <strong>Hành động:</strong> Tự xây gọn nhẹ, ít nghi lễ (Hạng B CRUD mỏng hoặc Tầng giữa từ <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Bài 5.5</a>). Rất hợp để giao sinh viên thực tập OJT làm quen hoặc thuê ngoài.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Generic Subdomain (Miền con chung) — Mua SaaS hoặc dùng mã nguồn mở chín muồi</div>
      <div class="lz-nsub"><strong>Định nghĩa:</strong> Bài toán đã có lời giải chuẩn ở hầu hết mọi ngành — Đăng nhập/SSO, Lưu trữ tệp (Object Storage), Gửi email giao dịch, Thanh toán, Tìm kiếm toàn văn, Giám sát log. Thường <em>rất phức tạp về kỹ thuật</em>, nhưng tự làm lại không tạo lợi thế kinh doanh. <strong>Hành động:</strong> Mua dịch vụ SaaS (Software as a Service — phần mềm dạng dịch vụ) hoặc dùng thư viện/mã nguồn mở chín muồi, bọc sau một Cổng (Port) mỏng để dễ đổi nhà cung cấp.</div>
    </div>
  </div>
</div>

<p><strong>Cách phân biệt không cãi nhau — Biểu đồ Miền Cốt lõi (Core Domain Chart) dạng lưới 2×2:</strong> Mỗi khi cả đội tranh luận một tính năng là Core hay Generic, hãy đặt nó lên hai trục: trục ngang là <strong>Mức độ khác biệt kinh doanh (Business Differentiation)</strong> từ 1 (hàng phổ thông app nào cũng có) tới 5 (lý do sống còn người dùng chọn mình), còn trục dọc là <strong>Độ phức tạp mô hình / kỹ thuật (Model Complexity)</strong> từ 1 (CRUD thẳng) tới 5 (nhiều bất biến phức tạp hoặc toán bảo mật/phân tán khó). Dưới đây là vị trí của cả 8 miền con <strong>LabFlow AI</strong> trên lưới 2×2:</p>

<table>
  <thead>
    <tr>
      <th>Độ phức tạp mô hình / kỹ thuật (Dọc) ↓ / Khác biệt kinh doanh (Ngang) →</th>
      <th>Khác biệt thấp (1–2 / 5)</th>
      <th>Khác biệt cao (4–5 / 5)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Độ phức tạp cao (3–5 / 5)</strong></td>
      <td><strong>GENERIC — Mua SaaS / Dùng mã nguồn mở (đừng tự xây!)</strong><br><code>identity-and-sso</code> (diff 1 / cmplx 5)<br><code>object-storage</code> (diff 1 / cmplx 4)<br><code>transactional-notifications</code> (diff 1 / cmplx 3)</td>
      <td><strong>CORE — Tự xây trong nhà (Hạng A Hexagonal)</strong><br><code>lab-scheduling-and-lending</code> (diff 5 / cmplx 5)<br><code>iot-safety-and-telemetry</code> (diff 5 / cmplx 4)<br><code>ai-lab-assistant</code> (diff 4 / cmplx 4)</td>
    </tr>
    <tr>
      <td><strong>Độ phức tạp thấp–trung bình (1–3 / 5)</strong></td>
      <td><strong>SUPPORTING — Tự làm gọn (CRUD mỏng / Tầng giữa)</strong><br><code>lab-catalog-and-announcements</code> (diff 2 / cmplx 1)<br><code>maintenance-ticketing</code> (diff 2 / cmplx 3 · theo dõi tiến hoá)</td>
      <td><strong>Khác biệt cao nhưng đơn giản (hiếm / giai đoạn đầu)</strong><br><em>Khởi đầu gọn kiểu Supporting; nâng lên Core khi luật nghiệp vụ phức tạp dần (≥ 3).</em></td>
    </tr>
  </tbody>
</table>

<p><strong>Câu chốt nhớ nhanh: Khác biệt kinh doanh thấp (diff thấp) + Độ phức tạp kỹ thuật cao ⇒ Generic (Miền con chung) — đừng tự xây!</strong> Độ phức tạp tự nó không biến một mảng thành Core; chính trục ngang (<em>Khác biệt kinh doanh</em>) mới quyết định. Khi độ phức tạp nằm ở mức trung bình (như điểm 3 ở <code>maintenance-ticketing</code> so với <code>transactional-notifications</code>), ta dùng thêm câu hỏi phụ <strong>Độ khớp đồ mua / dùng sẵn (Off-the-Shelf Fit)</strong> để phân định: có công cụ chuẩn giải quyết trọn gói ⇒ Generic; dính chặt quy trình nội bộ trường ⇒ Supporting.</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Core Subdomain (Cốt lõi)</th>
      <th>Supporting Subdomain (Hỗ trợ)</th>
      <th>Generic Subdomain (Chung)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Khác biệt kinh doanh</strong></td>
      <td>Cao (4–5 / 5) — trực tiếp tạo giá trị nổi bật của sản phẩm.</td>
      <td>Thấp–Trung bình (2–3 / 5) — cần để chạy nhưng không phải điểm ăn tiền.</td>
      <td>Rất thấp (1 / 5) — ngành nào cũng giống nhau.</td>
    </tr>
    <tr>
      <td><strong>Độ phức tạp mô hình / kỹ thuật</strong></td>
      <td>Cao (3–5 / 5) — nhiều bất biến đan xen, luật đổi thường xuyên.</td>
      <td>Thấp–Trung bình (1–3 / 5) — luồng đơn giản, chủ yếu CRUD.</td>
      <td>Thường <strong>rất cao</strong> (3–5 / 5) — mật mã, OAuth2, uy tín gửi mail, lưu trữ bền vững chuẩn S3!</td>
    </tr>
    <tr>
      <td><strong>Độ khớp đồ mua / dùng sẵn</strong></td>
      <td>Thấp–Trung bình — mua đồ đại trà sẽ đánh mất điểm khác biệt.</td>
      <td>Thấp–Trung bình — dính đặc thù nội bộ nên SaaS khó vừa khít.</td>
      <td>Cao — có sẵn SaaS mạnh (Cloudflare R2, Auth0, Resend, Stripe) &amp; mã nguồn mở (Keycloak, Garage / SeaweedFS / Ceph RGW; lưu ý: MinIO bản community đã vào chế độ bảo trì cuối 2025 và lưu trữ chỉ-đọc năm 2026).</td>
    </tr>
    <tr>
      <td><strong>Tự xây hay Mua (Build vs. Buy)</strong></td>
      <td><strong>Tự xây trong nhà</strong> (không giao "bí kíp" cho ngoài).</td>
      <td><strong>Tự xây đơn giản</strong> (hoặc thuê ngoài / giao người mới làm quen).</td>
      <td><strong>Mua / Dùng sẵn</strong> (không tự phát minh lại bánh xe trừ khi chính nó là sản phẩm bạn bán).</td>
    </tr>
    <tr>
      <td><strong>Hạng kiến trúc (<code>ADR-0034</code>)</strong></td>
      <td>Hạng A Hexagonal + DDD giàu hành vi + Living Glossary + CI Guard.</td>
      <td>Hạng B CRUD mỏng thực dụng hoặc <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Tầng giữa gọn nhẹ (Bài 5.5)</a>.</td>
      <td>Cổng (Port) mỏng do Core sở hữu + Adapter hoán đổi được + Hộp cát (Sandbox) ngoài prod.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm "khó về mặt kỹ thuật" thành "Miền con cốt lõi (Core Subdomain)".</strong> Lập trình viên rất khoái bài toán kỹ thuật hóc búa. Tự viết bộ xoay vòng JWT, tự dựng máy chủ lưu tệp phân tán hay tự viết hàng đợi gửi SMTP trông rất "ngầu" trên CV — thế là cả nhóm dán nhãn nó là "Core" rồi đốt nửa học kỳ để code. Nhìn lại bảng trên: <strong>độ phức tạp kỹ thuật cao nhưng khác biệt kinh doanh thấp chính là định nghĩa chuẩn của Miền con CHUNG (Generic), KHÔNG PHẢI Core!</strong> Trừ khi công ty bạn mở ra để bán dịch vụ Đăng nhập (như Auth0/Okta) hoặc Lưu trữ đám mây (như Cloudflare/AWS), việc tự code mấy thứ đó vừa cướp thời gian khỏi phần ăn tiền thật sự, vừa mở toang lỗ hổng bảo mật. <strong>Cách tránh:</strong> Tự hỏi "khách hàng hay hội đồng chấm đồ án có cho thêm điểm vì nhóm tự viết hàm đặt lại mật khẩu không?" Nếu không, nó là Generic.</p></div>

<h3>2. Cốt lõi tự xây · Chung thì mua/dùng sẵn — nối thẳng chiến lược xuống các hạng kiến trúc Chương 5</h3>
<p>Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Bài 5.5</a> (<code>ADR-0034</code>), bạn đã rút ra quy tắc thực dụng rất quan trọng: đừng ép mọi module đều phải mặc bộ giáp Hexagonal 6 tầng nặng nề. Lúc đó ta mới nhìn ở góc độ kỹ thuật (đếm số bất biến và số adapter). Giờ DDD chiến lược cho bạn thấy <strong>lý do kinh doanh</strong> đứng đằng sau: <em>mức đầu tư kiến trúc phải tỉ lệ thuận với giá trị của miền con</em>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Miền con Cốt lõi (Hạng A)</span><span class="lz-v"><strong>Đầu tư cao nhất:</strong> Kiến trúc lục giác đầy đủ (Ports &amp; Adapters), Bảng thuật ngữ sống trong Git (<code>ADR-0036</code>), Aggregate DDD giàu hành vi (Chương 7), test ranh giới tự động và giao cho kỹ sư cứng nhất giữ.</span></div>
  <div class="lz-layer"><span class="lz-k">Miền con Hỗ trợ (Hạng B / Giữa)</span><span class="lz-v"><strong>Đầu tư thực dụng:</strong> Lát cắt CRUD mỏng (2 tệp, gọi thẳng Prisma/SQL có lọc danh sách trường cho phép) hoặc Tầng giữa gọn nhẹ. Dễ đọc, sửa nhanh, không tốn thuế ánh xạ thừa.</span></div>
  <div class="lz-layer"><span class="lz-k">Miền con Chung (Mua / Dùng sẵn)</span><span class="lz-v"><strong>Chỉ đầu tư lớp tích hợp:</strong> Dùng SaaS hoặc mã nguồn mở chín muồi, đặt gọn sau một Cổng (Port) hẹp do Core định nghĩa (<code>NotificationPort</code>, <code>BlobStoragePort</code>, <code>IdentityPort</code>) kèm Adapter Hộp cát bắt buộc ngoài production.</span></div>
  <div class="lz-layer"><span class="lz-k">Chốt kiểm CI (Fitness Gate)</span><span class="lz-v"><strong>Hàng rào tự động:</strong> Một script nhỏ kiểm tra Core không import thẳng SDK nhà cung cấp, Supporting Hạng B không bị phình nghi lễ Hexagonal thừa, và mọi Generic adapter đều chặn gọi thật ngoài production.</span></div>
</div>

<p><strong>Vì sao "Mua Miền con chung" vẫn cần kỷ luật kiến trúc (bài toán Khoá nhà cung cấp — Vendor Lock-In):</strong> "Dùng đồ sẵn" <em>không</em> có nghĩa là rải <code>import { Resend } from 'resend'</code> hay <code>S3Client</code> khắp hai chục tệp nghiệp vụ. Chuyện gì xảy ra nếu năm sau hãng gửi email tăng giá gấp ba, đổi chữ ký SDK hoặc sập đúng tuần thi cuối kỳ? Nếu Miền con cốt lõi chỉ gọi một <strong>giao diện Cổng (Port)</strong> hẹp (<code>NotificationPort.sendOverdueNotice(...)</code>) do <em>chính Core định nghĩa</em>, thì Cloudflare R2, AWS S3, Resend hay AWS SES chỉ là một phích cắm ở rìa. Bạn hưởng trọn cả hai lợi ích: không tốn công tự xây hạ tầng <strong>mà vẫn</strong> không bị khoá chết vào một hãng. (Khi dịch vụ bên thứ ba có cấu trúc dữ liệu xấu hoặc cũ, bạn nâng cấp adapter đó thành <strong>Lớp chống hỏng — Anti-Corruption Layer</strong>, học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Bài 10.4</a>.)</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Import thẳng SDK của nhà cung cấp Miền con chung vào code Cốt lõi mà không có Cổng hay Hộp cát.</strong> Ngày đầu trông cực nhanh ("gọi thẳng <code>r2.putObject</code> trong <code>overduePolicy.ts</code> cho lẹ!"). Ba tháng sau: (1) chạy unit test phải cần khoá cloud thật hoặc vô tình đổ rác lên production; (2) muốn đổi từ Cloudflare R2 sang AWS S3 hay Garage/SeaweedFS tự host phải sửa rải rác hàng chục tệp nghiệp vụ; (3) mã lỗi đặc thù của hãng lọt thẳng vào luật nghiệp vụ. <strong>Cách tránh:</strong> Định nghĩa Cổng hẹp do Core làm chủ, cô lập SDK của hãng trong đúng một tệp adapter dưới <code>generic/</code>, và gắn chốt Hộp cát tự động chặn gọi ra ngoài khi <code>env !== 'prod'</code>.</p></div>

<h3>3. Phân loại danh mục miền con của LabFlow AI — và nhớ rằng miền con luôn biến đổi</h3>
<p>Giờ hãy áp dụng thẳng vào dự án xuyên suốt khoá <strong>LabFlow AI</strong> (bạn sẽ mang theo tới <a href="/courses/software-architecture/learn?lessonSlug=swarch-14-1-kham-pha-mien">Bài 14.1</a> và dùng làm mẫu cho đồ án SWP391 / SEP490). Hình dung một nhóm 5 sinh viên có đúng 10 tuần để dựng LabFlow AI. Dưới đây là danh mục 8 miền con đầy đủ được lưu thành tệp cấu hình sống tại <code>chay/swarch-6-2-subdomain/portfolio/labflow-subdomains.json</code>:</p>

<p><strong>Ai là người chấm điểm 1–5 và chấm bằng cách nào?</strong> Tuyệt đối không để một lập trình viên tự bịa điểm một mình. Cả nhóm kỹ sư cùng ngồi chấm với PM, chuyên gia nghiệp vụ hoặc giảng viên hướng dẫn trong một buổi thảo luận 30 phút (chẳng hạn ngay trước buổi EventStorming ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Bài 6.5</a>). Với trục <em>Khác biệt kinh doanh</em>, hãy hỏi thẳng PM/giảng viên: <em>"Khách hàng trả tiền vì cái gì, hoặc vì sao người dùng chọn LabFlow AI thay vì điền Google Form?"</em> Nếu hai người chấm chênh nhau — ví dụ có người cho <code>ai-lab-assistant</code> điểm <code>3/3</code> còn người kia cho <code>4/4</code> — cả nhóm đem yêu cầu cụ thể ra tranh luận (bám giáo trình trường + trạng thái thiết bị đang cách ly + chốt trần token so với việc chỉ bọc khung chat LLM trống) tới khi thống nhất. <strong>Hãy nhớ: điểm 1–5 chỉ là công cụ mở cuộc nói chuyện để thống nhất ưu tiên, không phải phép đo khoa học chính xác.</strong></p>

<table>
  <thead>
    <tr>
      <th>Miền con (LabFlow AI)</th>
      <th>Phân loại</th>
      <th>Khác biệt / Phức tạp / Đồ sẵn</th>
      <th>Chiến lược &amp; Hạng kiến trúc</th>
      <th>Vì sao?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>lab-scheduling-and-lending</code><br>(Đặt lịch phòng lab &amp; Mượn trả)</td>
      <td><strong>CORE</strong></td>
      <td>5 / 5 / Thấp</td>
      <td>Tự xây · Hạng A Hexagonal + DDD giàu hành vi</td>
      <td>Xử lý xung đột lịch phòng, khoá hiệu chuẩn, cách ly hỏng (<code>6.1</code>) và khoá tài khoản khi trễ máy đo chính xác.</td>
    </tr>
    <tr>
      <td><code>iot-safety-and-telemetry</code><br>(Cảm biến IoT &amp; An toàn lab)</td>
      <td><strong>CORE</strong></td>
      <td>5 / 4 / Thấp</td>
      <td>Tự xây · Hạng A Hexagonal + <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Pipeline (Bài 3.4)</a> (chuỗi bộ lọc cảm biến)</td>
      <td>Gắn ngưỡng cảnh báo cảm biến / tương kỵ hoá chất trực tiếp vào ca thực hành đang mở.</td>
    </tr>
    <tr>
      <td><code>ai-lab-assistant</code><br>(Trợ lý AI hướng dẫn thực hành)</td>
      <td><strong>CORE</strong></td>
      <td>4 / 4 / Thấp</td>
      <td>Tự xây · Hạng A + Chốt chi phí</td>
      <td>Giải đáp bài thực hành bám sát giáo trình trường &amp; trạng thái thiết bị thật kèm trần token.</td>
    </tr>
    <tr>
      <td><code>lab-catalog-and-announcements</code><br>(Danh mục phòng &amp; Thông báo)</td>
      <td><strong>SUPPORTING</strong></td>
      <td>2 / 1 / TB</td>
      <td>Tự xây gọn · Hạng B CRUD mỏng</td>
      <td>Đặc thù sơ đồ phòng và nội quy trường, nhưng gần như không có bất biến phức tạp — không cần Hexagonal nặng.</td>
    </tr>
    <tr>
      <td><code>maintenance-ticketing</code><br>(Phiếu báo hỏng &amp; Bảo trì)</td>
      <td><strong>SUPPORTING</strong></td>
      <td>2 / 3 / TB</td>
      <td>Tự xây gọn · <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Tầng giữa thực dụng (Bài 5.5)</a></td>
      <td>Lưu biên bản sửa chữa để gỡ cách ly ở Bài 6.1, nhưng hiện tại chưa phải điểm khác biệt cạnh tranh.</td>
    </tr>
    <tr>
      <td><code>identity-and-sso</code><br>(Đăng nhập, Quyền &amp; SSO trường)</td>
      <td><strong>GENERIC</strong></td>
      <td>1 / 5 / Cao</td>
      <td>Mua / Dùng sẵn (OIDC / Keycloak) + <code>IdentityPort</code></td>
      <td>Độ phức tạp bảo mật cực cao nhưng tự viết không đem lại lợi thế kinh doanh nào.</td>
    </tr>
    <tr>
      <td><code>object-storage</code><br>(Ảnh thiết bị, PDF &amp; Log)</td>
      <td><strong>GENERIC</strong></td>
      <td>1 / 4 / Cao</td>
      <td>Mua / Dùng sẵn (Cloudflare R2 / AWS S3 / Garage hoặc SeaweedFS) + <code>BlobStoragePort</code></td>
      <td>Lưu trữ đối tượng chuẩn S3 đã phổ thông; bọc kèm Sandbox adapter khi chạy dev/test.</td>
    </tr>
    <tr>
      <td><code>transactional-notifications</code><br>(Email nhắc hạn &amp; Cảnh báo)</td>
      <td><strong>GENERIC</strong></td>
      <td>1 / 3 / Cao</td>
      <td>Mua / Dùng sẵn (Resend / AWS SES) + <code>NotificationPort</code></td>
      <td>Gửi mail không vào spam (DKIM/SPF), thử lại, xử lý thư trả về đã có hãng chuyên lo; bọc kèm Sandbox.</td>
    </tr>
  </tbody>
</table>

<p><strong>Điểm cực quan trọng — Miền con KHÔNG cố định mãi mãi, nó tiến hoá theo thời gian:</strong> Bản đồ vẽ ở Tuần 1 là giả thuyết sống, không phải bia đá khắc cứng. Ngoài đời thật luôn có hai chiều dịch chuyển:</p>
<ul>
  <li><strong>Core → Generic (Phổ thông hoá — Commoditization):</strong> Mười lăm năm trước, tự xây hệ thống phát video hay giỏ hàng thương mại điện tử là lợi thế cốt lõi. Ngày nay các nền tảng SaaS giải quyết trọn gói, biến Core hôm qua thành Generic hôm nay.</li>
  <li><strong>Supporting → Core (Chuyển hướng chiến lược):</strong> Hôm nay ở LabFlow AI, <code>maintenance-ticketing</code> là Miền con hỗ trợ (kỹ thuật viên ghi phiếu sửa). Nhưng giả sử năm sau trường hợp tác với hãng thiết bị để bán tính năng <em>dự báo hỏng hóc sớm (predictive maintenance)</em> từ lịch sử sửa chữa cộng đường cong trôi sai số IoT — lập tức mảng bảo trì nhảy từ Supporting lên <strong>Core</strong>, xứng đáng được nâng hạng từ Tầng giữa lên Hạng A Hexagonal + DDD đầy đủ!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bước 1 · Liệt kê</span>
    <span class="lz-t">Gọi tên năng lực nghiệp vụ</span>
    <span class="lz-d">Liệt kê những gì nghiệp vụ thật sự làm (Không gian bài toán) — đừng liệt kê tầng kỹ thuật như "CSDL" hay "Frontend".</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 2 · Chấm điểm</span>
    <span class="lz-t">Khác biệt × Phức tạp</span>
    <span class="lz-d">Chấm Mức khác biệt (1–5), Độ phức tạp mô hình (1–5) và Độ khớp đồ sẵn để phân rõ Core, Supporting hay Generic.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 3 · Đầu tư</span>
    <span class="lz-t">Khớp hạng &amp; Cô lập</span>
    <span class="lz-d">Dồn người giỏi + Hạng A Hexagonal cho Core; giữ Supporting gọn; mua Generic bọc sau Cổng + Hộp cát.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 4 · Soát lại</span>
    <span class="lz-t">Đánh giá định kỳ</span>
    <span class="lz-d">Lưu <code>portfolio/*.json</code> trong Git và rà lại sau mỗi mốc phát hành để kịp nâng cấp Supporting lên Core hoặc thay thế phần đã phổ thông hoá.</span>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Xem bảng phân loại Miền con là slide trình chiếu Tuần 1 rồi bỏ xó mãi mãi.</strong> Nhiều công ty ôm khư khư hệ thống thanh toán hay đăng nhập tự viết suốt cả thập kỷ dù ngoài thị trường đã có dịch vụ tốt hơn nhiều ("ngụy biện chi phí chìm" — sunk cost fallacy); hoặc cứ nhồi thêm luật kiếm tiền phức tạp vào một đoạn CRUD Supporting cho tới khi nó mục ruỗng. <strong>Cách tránh:</strong> Lưu danh mục miền con dạng JSON + ADR trong Git và dành 30 phút rà soát lại mỗi kỳ phát hành lớn (Demo 4 Test #6 minh hoạ việc nâng hạng này ngay trong code).</p></div>

<h3>4. "Nếu… thì sao?", bài học ngoài ngành, thực tế trên cuongthai.com và Góc kẻ xấu</h3>
<p>Thử kiểm tra trực giác chiến lược của bạn qua ba tình huống "nếu… thì sao?":</p>
<ul>
  <li><strong>Nếu nhóm 5 sinh viên làm đồ án SWP391 / SEP490 trong 10 tuần mà đốt hết 4 tuần đầu tự code đăng nhập, quên mật khẩu, gửi mail OTP và tự dựng server lưu ảnh?</strong> Trong mô phỏng minh hoạ 10 tuần ở Demo 1, đổ 40% sức vào tự làm đồ Generic và 30% vào làm phức tạp hoá Supporting CRUD khiến nhóm chỉ còn đúng <strong>3 tuần</strong> cho phần Core. Khi dùng sẵn Generic (10%) và giữ Supporting gọn nhẹ (20%), nhóm thu về tới <strong>7 tuần (+4,0 tuần)</strong> để trau chuốt đúng các tính năng Cốt lõi mà hội đồng chấm điểm!</li>
  <li><strong>Nếu hãng cung cấp dịch vụ Miền con chung (như email hoặc lưu tệp) đột ngột tăng giá gấp đôi?</strong> Nhờ cô lập nhà cung cấp sau Cổng do Core sở hữu (<code>NotificationPort</code> / <code>BlobStoragePort</code>), đổi từ Resend + Cloudflare R2 sang AWS SES + AWS S3 không đụng tới <em>một dòng nào</em> trong lõi nghiệp vụ (Demo 2 chứng minh chạy thật ngay dưới).</li>
  <li><strong>Nếu một startup thuê ngoài (outsource) Miền con Cốt lõi cho bên rẻ tiền còn đội nhà lại ngồi làm các trang quản trị Supporting?</strong> Đây là một trong những sai lầm chiến lược nguy hiểm nhất: khi bên làm thuê bàn giao xong và rời đi, toàn bộ hiểu biết sâu về bất biến cốt lõi cũng đi theo, còn đội nhà chỉ giữ mớ màn hình CRUD và không thể cải tiến tính năng kiếm tiền. <em>(Lưu ý: doanh nghiệp hiếm khi công bố báo cáo hậu kiểm công khai cho hợp đồng thuê ngoài Core thất bại, nên ở đây không dẫn một ca công khai riêng lẻ mà coi đây là mẫu rủi ro chiến lược phổ biến.)</em></li>
</ul>

<p><strong>Bài học thực tế ngoài ngành — Lựa chọn nguyên khối mô-đun của Shopify (2019):</strong> Trong bài viết kỹ thuật chính thức <a href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener"><em>"Deconstructing the Monolith"</em> (2019)</a> trên blog Shopify Engineering, Shopify giải thích vì sao họ chủ đích chuyển hệ thống lớn sang <strong>nguyên khối mô-đun (modular monolith)</strong> thông qua chia thành phần (componentization) và làm rõ ranh giới miền thay vì vội xé lẻ sang microservices phân tán. Điều đó khớp đúng tinh thần DDD chiến lược: dồn công sức xây ranh giới kiến trúc rõ ràng cho các miền nghiệp vụ giá trị cao trước khi gánh độ phức tạp của hệ phân tán.</p>

<div class="note-ct"><p><strong>Bài học thật từ <code>cuongthai.com</code> (cách một nền tảng chạy thật phân bổ sức):</strong></p>
<ul>
  <li><strong>Dùng sẵn Miền con chung:</strong> <code>cuongthai.com</code> vận hành trên Cloudflare (DNS + proxy), Cloudflare R2 (lưu trữ ảnh/video không tính phí băng thông ra), nginx, PostgreSQL và Redis trên một VPS 6 GB RAM. Thay vì phí hàng tháng tự dựng CDN, máy chủ lưu tệp hay động cơ cơ sở dữ liệu, các phần Generic này được dùng sẵn trọn gói.</li>
  <li><strong>Dồn công sức tự xây vào Miền con cốt lõi:</strong> Công sức kỹ thuật tùy biến dồn thẳng vào điểm khác biệt của chính <code>cuongthai.com</code> — tiêu biểu là Cổng AI hợp nhất (phân model <em>theo việc</em> chứ không theo module, chuỗi dự phòng 3 cổng tự chuyển kèm cầu dao nghỉ 10 phút khi gặp 401/403 và dò sống lại mỗi 30 giây, trần tiền theo ngày hai mức, việc AI chạy nền mặc định TẮT) và cơ chế <code>lease + heartbeat</code> cho agent AI trong CT Work.</li>
  <li><strong>Vì sao Adapter cho Miền con chung BẮT BUỘC phải có Hộp cát (sự cố ngày 10/10/2026):</strong> Ngày 10/10/2026, chạy dev/test trên máy cá nhân với khoá R2 thật và email thật đã làm lọt 98 tệp rác lên bucket production và gửi email báo cáo thật ra ngoài gây hàng chục thư bị trả về tới địa chỉ giả. Cách sửa triệt để là dựng <strong>hộp cát (sandbox)</strong> lưu trữ + email tự động bật khi không phải production — đúng mẫu kiến trúc bạn sẽ chạy thật ở Demo 2 và khoá bằng chốt CI ở Demo 3.</li>
</ul></div>

<p><strong>Góc kẻ xấu (Attacker’s Perspective) — Hai thảm hoạ bảo mật khi phân loại sai Miền con (kèm cảnh báo bảo mật công khai đã kiểm):</strong></p>
<ol>
  <li><strong>Tự code Miền con chung về bảo mật ("DIY Auth / Crypto"):</strong> Khi một nhóm nhầm Đăng nhập là Core rồi tự viết hàm kiểm mật khẩu hay so sánh token, các lỗ hổng tinh vi xuất hiện ngay — so sánh bí mật bằng <code>===</code>/<code>!==</code> (dễ dính tấn công đo thời gian timing attack <code>CWE-208</code>; xem <a href="/courses/authentication/learn?lessonSlug=auth-1-3-so-sanh-hang-thoi-gian">Authentication · Bài 1.3</a>), băm yếu không muối, quên xoay vòng phiên hay hỏng cơ chế thu hồi token. Ngay cả các dự án mã nguồn mở lớn cũng từng dính đúng lỗi này: ở <a href="https://github.com/advisories/GHSA-rfxf-mf63-cpqv" target="_blank" rel="noopener"><strong>CVE-2024-42368 / GHSA-rfxf-mf63-cpqv</strong></a>, tiện ích <code>bearertokenauthextension</code> (<code>&lt; 0.107.0</code>) của OpenTelemetry Collector so sánh chuỗi bearer token không theo thời gian hằng, mở khe timing attack để đoán token; còn ở <a href="https://github.com/advisories/GHSA-26f5-8h2x-34xh" target="_blank" rel="noopener"><strong>CVE-2026-33129 / GHSA-26f5-8h2x-34xh</strong></a>, thư viện web JS/TS <code>h3</code> dùng toán tử <code>!==</code> thường trong <code>requireBasicAuth</code>. Nếu đội ngũ mã nguồn mở kỳ cựu còn sơ sẩy ở phép so sánh hằng thời gian, thì bộ đăng nhập tự chế trong 2 tuần làm đồ án là mục tiêu cực dễ bị khai thác.</li>
  <li><strong>Gọi trực tiếp SDK bên thứ ba không qua Cổng và Hộp cát:</strong> Rải lời gọi SDK nhà cung cấp khắp code Core làm phình bán kính thiệt hại khi rò khoá API (lỡ ghi log tiêu đề xác thực), tạo nguy cơ test cục bộ ghi đè dữ liệu production hoặc gửi thư thật ra ngoài (như sự cố ngày 10/10/2026 trên <code>cuongthai.com</code> ở trên), và biến việc xoay vòng khoá khẩn cấp (khi một sự cố bên nhà cung cấp CI hoặc SaaS buộc mọi khách hàng đổi toàn bộ API token) thành cuộc săn tìm rải rác đầy rủi ro trên hàng chục tệp Core.</li>
</ol>
<p><strong>Cách phòng thủ:</strong> Dùng chuẩn và nhà cung cấp chín muồi cho Miền con chung (OIDC/OAuth2, S3/R2, Resend/SES — và bất cứ khi nào mã nguồn buộc phải so sánh chuỗi bí mật hay chữ ký webhook HMAC, dùng hàm hằng thời gian <code>crypto.timingSafeEqual</code> trong Node.js hoặc <code>MessageDigest.isEqual</code> trong Java), cô lập mỗi hãng sau đúng một Cổng + Adapter do Core định nghĩa để xoay vòng khoá hay đổi hãng chỉ đụng một tệp, ép chốt <code>SandboxGuardError</code> chặn cứng mọi lượt gửi thật khi <code>env !== 'prod'</code>, và đặt chốt kiểm CI chặn lệnh <code>import</code> SDK hãng bên trong thư mục <code>core/</code>.</p>

<h3>5. Chạy thử từng bước trên máy bạn (Node.js &amp; TypeScript)</h3>
<p>Cả bốn demo Node.js/TypeScript dưới đây nằm trong <code>chay/swarch-6-2-subdomain/</code>, chạy hoàn toàn cục bộ, không cần cài gói ngoài và không mở cổng mạng. <em>Lưu ý môi trường:</em> Node chạy thẳng tệp <code>.ts</code> cú pháp kiểu xoá được mặc định từ <strong>Node 22.18 / 23.6+</strong> (bản Node 22 cũ hơn thêm cờ <code>--experimental-strip-types</code>). Mọi output dưới đây đều được ghi trực tiếp từ lần chạy thật trên máy soạn (<strong>macOS arm64, Node v26.8.1</strong> — thời gian trên máy bạn sẽ khác).</p>

<p><strong>Demo 1 — Phân loại 8 miền con của LabFlow AI, bắt bẫy tự code Auth, và mô phỏng ngân sách 10 tuần đồ án:</strong> Xem trước hàm phân loại trong <code>chay/swarch-6-2-subdomain/src/classifier.ts</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-6-2-subdomain/src/classifier.ts</span>
export function classifySubdomain(spec: SubdomainSpec): ClassificationResult {
  let subdomainType: SubdomainType;
  let recommendedInvestment: string;
  let recommendedArch: string;
  let warning: string | null = null;

  if (
    spec.businessDifferentiation &gt;= 4 &amp;&amp;
    spec.modelComplexity &gt;= 3 &amp;&amp;
    spec.offTheShelfFit !== 'HIGH'
  ) {
    subdomainType = 'CORE';
    recommendedInvestment = 'Build in-house (top engineers, highest sprint share)';
    recommendedArch = 'Tier-A Hexagonal + Rich DDD + Living Glossary';
  } else if (spec.businessDifferentiation &lt;= 2 &amp;&amp; spec.offTheShelfFit === 'HIGH') {
    subdomainType = 'GENERIC';
    recommendedInvestment = 'Buy SaaS or adopt mature OSS (do NOT hand-roll)';
    recommendedArch = 'Thin Port + Swappable Adapter (with non-prod sandbox)';
    if (spec.strategy.startsWith('BUILD')) {
      warning = 'NOT-INVENTED-HERE TRAP: attempting to build a Generic Subdomain in-house!';
    }
  } else {
    subdomainType = 'SUPPORTING';
    recommendedInvestment = 'Build simply / pragmatic CRUD (good for onboarding or outsourcing)';
    recommendedArch = spec.modelComplexity &gt;= 3
      ? 'Middle-Tier Pragmatic Collapse (watch for evolution to Core)'
      : 'Tier-B Thin CRUD Slice (no heavy hexagonal ceremony)';
  }
  return { id: spec.id, nameEn: spec.nameEn, subdomainType, recommendedInvestment, recommendedArch, warning };
}</code></pre>

<p>Chạy Demo 1 (lưu ý: phần mô phỏng ngân sách 10 tuần ở cuối là <em>bài toán ước lượng lập kế hoạch minh hoạ</em> với giả định rõ ràng 30/30/40 vs. 70/20/10 để bạn tự chỉnh và tính lại, không phải số thống kê thực nghiệm toàn ngành):</p>

<pre><code class="language-bash">node chay/swarch-6-2-subdomain/01-subdomain-classifier.ts</code></pre>

<div class="out">=== [1] LABFLOW AI SUBDOMAIN CLASSIFICATION (ADR-0037) ===
[CORE      ] lab-scheduling-and-lending     | diff=5/5 | cmplx=5/5 | fit=LOW    -&gt; Tier-A Hexagonal + Rich DDD + Living Glossary
[CORE      ] iot-safety-and-telemetry       | diff=5/5 | cmplx=4/5 | fit=LOW    -&gt; Tier-A Hexagonal + Rich DDD + Living Glossary
[CORE      ] ai-lab-assistant               | diff=4/5 | cmplx=4/5 | fit=LOW    -&gt; Tier-A Hexagonal + Rich DDD + Living Glossary
[SUPPORTING] lab-catalog-and-announcements  | diff=2/5 | cmplx=1/5 | fit=MEDIUM -&gt; Tier-B Thin CRUD Slice (no heavy hexagonal ceremony)
[SUPPORTING] maintenance-ticketing          | diff=2/5 | cmplx=3/5 | fit=MEDIUM -&gt; Middle-Tier Pragmatic Collapse (watch for evolution to Core)
[GENERIC   ] identity-and-sso               | diff=1/5 | cmplx=5/5 | fit=HIGH   -&gt; Thin Port + Swappable Adapter (with non-prod sandbox)
[GENERIC   ] object-storage                 | diff=1/5 | cmplx=4/5 | fit=HIGH   -&gt; Thin Port + Swappable Adapter (with non-prod sandbox)
[GENERIC   ] transactional-notifications    | diff=1/5 | cmplx=3/5 | fit=HIGH   -&gt; Thin Port + Swappable Adapter (with non-prod sandbox)
Summary: total=8 | CORE=3 | SUPPORTING=2 | GENERIC=3

=== [2] MISCLASSIFICATION CHECK (WHAT IF WE HAND-ROLL AUTH?) ===
Subdomain: custom-auth-engine -&gt; type=GENERIC
Warning  : NOT-INVENTED-HERE TRAP: attempting to build a Generic Subdomain in-house!

=== [3] ILLUSTRATIVE 10-WEEK CAPSTONE BUDGET SIMULATION (NOT EMPIRICAL DATA) ===
Plan A [Anti-Pattern (DIY Generic + Over-Engineered CRUD)]: Core=3w | Supporting=3w | Generic=4w
Plan B [Strategic DDD (Buy Generic + Pragmatic Supporting + Focus Core)]: Core=7w | Supporting=2w | Generic=1w
Core capacity gained by buying Generic &amp; keeping Supporting thin: +4.0 weeks out of 10w</div>

<p><strong>Demo 2 — Bọc Miền con chung (Email + Lưu trữ tệp) sau Cổng do Core sở hữu kèm Hộp cát ngoài production:</strong> Quan sát <code>OverdueEscalationPolicy</code> trong <code>src/good-investment/core/lab-lending/overdue-policy.ts</code> — nó hoàn toàn <em>mù tịt</em> về Cloudflare R2, AWS S3, Resend hay AWS SES, chỉ nói chuyện với hai Cổng <code>NotificationPort</code> và <code>BlobStoragePort</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-6-2-subdomain/src/good-investment/core/lab-lending/overdue-policy.ts</span>
export class OverdueEscalationPolicy {
  private readonly notifications: NotificationPort;
  private readonly blobs: BlobStoragePort;

  constructor(notifications: NotificationPort, blobs: BlobStoragePort) {
    this.notifications = notifications;
    this.blobs = blobs;
  }

  evaluateAndEscalate(loan: OverdueLoanCase): EscalationOutcome {
    const graceHours = 2;
    const billableHours = Math.max(0, loan.hoursOverdue - graceHours);
    const ratePerHourVnd = loan.isHighPrecisionInstrument ? 25000 : 10000;
    const fineVnd = billableHours * ratePerHourVnd;
    const accountFrozen = loan.hoursOverdue &gt;= 24 || (loan.isHighPrecisionInstrument &amp;&amp; loan.hoursOverdue &gt;= 8);

    const receiptKey = 'overdue-reports/' + loan.loanId + '.txt';
    const stored = this.blobs.putTextReport(receiptKey, 'Loan=' + loan.loanId + ' | FineVND=' + fineVnd);
    const receipt = this.notifications.sendOverdueNotice({
      recipientStudentId: loan.studentId,
      recipientEmail: loan.studentEmail,
      assetTag: loan.assetTag,
      hoursOverdue: loan.hoursOverdue,
      fineVnd,
      receiptKey
    });
    return {
      loanId: loan.loanId, fineVnd, accountFrozen,
      reportProvider: stored.provider, reportStoredExternally: stored.storedExternally,
      noticeProvider: receipt.provider, noticeDeliveredExternally: receipt.deliveredExternally
    };
  }
}</code></pre>

<p>Chạy Demo 2 để tận mắt thấy: (A) chạy an toàn trong Hộp cát khi <code>env=test</code>, (B) <code>SandboxGuardError</code> bật chốt chặn nếu ai đó lỡ gắn adapter R2/Resend thật trong <code>env=test</code>, (C) chạy Vendor 1 (Resend + R2), và (D) tráo nóng sang Vendor 2 (AWS SES + S3) mà <strong>không sửa một dòng nào ở Core</strong>:</p>

<pre><code class="language-bash">node chay/swarch-6-2-subdomain/02-generic-port-and-sandbox.ts</code></pre>

<div class="out">=== [A] NON-PROD ENVIRONMENT (env=test): SANDBOX ADAPTERS ===
Result: fine=200000 VND | frozen=true | blob=sandbox-local-bucket(ext=false) | mail=sandbox-mail-sink(ext=false)
Sandbox captured: mails=1 | files=1

=== [B] SAFETY GUARD: ACCIDENTAL PROD ADAPTER IN env=test ===
GUARD TRIGGERED: Blocked live Generic provider "cloudflare-r2" in non-prod env="test" (use SandboxAdapter)

=== [C] PROD VENDOR 1 (Resend + Cloudflare R2) ===
Result: fine=200000 VND | frozen=true | blob=vendor-cloudflare-r2(ext=true) | mail=vendor-resend(ext=true)

=== [D] VENDOR SWAP TO VENDOR 2 (AWS SES + AWS S3) — ZERO CORE EDITS ===
Result: fine=200000 VND | frozen=true | blob=vendor-aws-s3(ext=true) | mail=vendor-aws-ses(ext=true)
Core business parity across Sandbox / Vendor-1 / Vendor-2: true</div>

<p><strong>Demo 3 — Chốt kiểm CI bảo vệ ranh giới đầu tư Miền con (Subdomain Boundary Guard):</strong> Làm sao ngăn đồng đội đang chạy deadline phá vỡ chiến lược đầu tư hai tháng sau? Chạy <code>03-subdomain-boundary-guard.ts</code> để so sánh hai thư mục cạnh nhau — <code>src/bad-investment/</code> (Core import thẳng SDK hãng, bảng thông báo Supporting bị phình thừa <code>ports/adapters/mappers</code>, SDK Generic thiếu chốt Sandbox) đối chiếu với <code>src/good-investment/</code>:</p>

<pre><code class="language-bash">node chay/swarch-6-2-subdomain/03-subdomain-boundary-guard.ts</code></pre>

<div class="out">=== AUDIT: src/bad-investment (filesScanned=7) ===
  [CORE_VENDOR_LOCK_IN] core/lab-lending/overdue-policy.ts -&gt; Core Subdomain directly imports Generic vendor code: from '../../generic/fake-vendor-sdks/resend-sdk.ts'
  [CORE_VENDOR_LOCK_IN] core/lab-lending/overdue-policy.ts -&gt; Core Subdomain directly imports Generic vendor code: from '../../generic/fake-vendor-sdks/r2-sdk.ts'
  [SUPPORTING_OVER_ENGINEERING] supporting/lab-catalog-and-announcements/ports -&gt; Tier-B Supporting CRUD module has unnecessary "ports/" hexagonal ceremony
  [SUPPORTING_OVER_ENGINEERING] supporting/lab-catalog-and-announcements/adapters -&gt; Tier-B Supporting CRUD module has unnecessary "adapters/" hexagonal ceremony
  [SUPPORTING_OVER_ENGINEERING] supporting/lab-catalog-and-announcements/mappers -&gt; Tier-B Supporting CRUD module has unnecessary "mappers/" hexagonal ceremony
  [GENERIC_MISSING_SANDBOX] generic/fake-vendor-sdks/r2-sdk.ts -&gt; Generic provider file lacks non-prod Sandbox guard (risk of prod bucket/email pollution)
  [GENERIC_MISSING_SANDBOX] generic/fake-vendor-sdks/resend-sdk.ts -&gt; Generic provider file lacks non-prod Sandbox guard (risk of prod bucket/email pollution)
Verdict: FAIL | violations=7

=== AUDIT: src/good-investment (filesScanned=4) ===
  (no architectural investment violations detected)
Verdict: PASS | violations=0</div>

<p><strong>Demo 4 — Chạy bộ 6 bài test kiến trúc tự động bằng <code>node:test</code> tích hợp sẵn:</strong> Kiểm chứng phân loại 8 miền con, bắt bẫy tự làm Auth, giữ nguyên kết quả nghiệp vụ khi tráo nhà cung cấp, chốt chặn Sandbox, kiểm ranh giới CI và kiểm kịch bản tiến hoá nâng hạng <code>maintenance-ticketing</code> lên Core:</p>

<pre><code class="language-bash">node --test chay/swarch-6-2-subdomain/04-subdomain-strategy.test.ts</code></pre>

<div class="out">✔ 1. Classifies LabFlow AI portfolio into 3 CORE, 2 SUPPORTING, 3 GENERIC (0.783041ms)
✔ 2. Flags Not-Invented-Here trap when a team tries to build Generic Auth in-house (0.571083ms)
✔ 3. Core OverdueEscalationPolicy swaps Generic providers (Sandbox -&gt; Resend/R2 -&gt; SES/S3) with identical outcomes (0.326334ms)
✔ 4. Non-prod SandboxGuardError blocks accidental live vendor dispatch during tests (0.2555ms)
✔ 5. CI Subdomain Boundary Guard fails src/bad-investment and passes src/good-investment (1.876917ms)
✔ 6. Subdomains evolve: promoting a Supporting module when differentiation &amp; complexity rise flips it to CORE (0.170041ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 97.833167</div>

<h3>6. Bên Spring Boot 3.x và Java 21</h3>
<p>Nếu đội thực tập OJT hoặc đồ án của bạn dùng Java 21 + Spring Boot, đúng cấu trúc DDD chiến lược này ánh xạ sang cực kỳ gọn. Trước hết là demo <strong>OpenJDK 21 thuần</strong> chạy thật (<code>chay/swarch-6-2-subdomain/05-JavaSubdomainIsolationDemo.java</code>) dùng <code>sealed interface</code>, <code>record</code> và pattern-matching <code>switch</code> của Java 21 — ghi output thật trên máy soạn (<strong>macOS arm64, OpenJDK 21.0.9</strong>):</p>

<pre><code class="language-bash">java chay/swarch-6-2-subdomain/05-JavaSubdomainIsolationDemo.java</code></pre>

<div class="out">=== JAVA 21 SUBDOMAIN PORTFOLIO &amp; VENDOR SWAP ===
[CORE]       lab-scheduling-and-lending -&gt; Build in-house (Hexagonal + Rich DDD)
[SUPPORTING] lab-catalog-and-announcements -&gt; Build simple (Tier-B Thin CRUD)
[GENERIC]    transactional-notifications -&gt; Buy/Adopt behind NotificationPort + Sandbox
Test env : SANDBOX_CAPTURED(student=SE180456, asset=LAB-B204-OSC-042, fine=200000 VND)
Prod V1  : RESEND_SENT(student=SE180456, asset=LAB-B204-OSC-042, fine=200000 VND)
Prod V2  : AWS_SES_SENT(student=SE180456, asset=LAB-B204-OSC-042, fine=200000 VND)</div>

<p><strong>Mẫu nối bean trong Spring Boot 3.x (đọc thêm — chưa cần nhớ ngay với nhánh Node.js):</strong> Ở dự án Spring Boot thật, bạn nối adapter cho Miền con chung theo môi trường và cấu hình bằng <code>@Profile</code> và <code>@ConditionalOnProperty</code> để <code>dev</code>/<code>test</code> tự động dùng bean Sandbox còn <code>prod</code> đổi hãng chỉ qua một dòng trong <code>application.yml</code> mà không sửa code Core (đoạn này không chạy trong bài — cần môi trường Spring Boot; hành vi Cổng + Hộp cát + tráo nhà cung cấp tương đương đã chạy thật ở Demo 2 và Demo 5 phía trên):</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ nối Generic Adapter trong Spring Boot 3.x (không chạy trong sandbox)</span>
@Component
@Profile("!prod")
public class SandboxNotificationAdapter implements NotificationPort {
    @Override
    public String sendOverdueNotice(String studentId, String assetTag, long fineVnd) {
        return "SANDBOX_CAPTURED(" + studentId + ", " + assetTag + ")";
    }
}

@Component
@Profile("prod")
@ConditionalOnProperty(name = "labflow.mail.provider", havingValue = "resend", matchIfMissing = true)
public class ResendNotificationAdapter implements NotificationPort {
    @Override
    public String sendOverdueNotice(String studentId, String assetTag, long fineVnd) {
        <span class="tok-comment">// Dịch tham số Core -&gt; gọi HTTP API của Resend</span>
        return "RESEND_SENT(" + studentId + ", " + assetTag + ")";
    }
}

@Component
@Profile("prod")
@ConditionalOnProperty(name = "labflow.mail.provider", havingValue = "ses")
public class AwsSesNotificationAdapter implements NotificationPort {
    @Override
    public String sendOverdueNotice(String studentId, String assetTag, long fineVnd) {
        <span class="tok-comment">// Đổi nhà cung cấp qua cấu hình YAML, không sửa một dòng Core</span>
        return "AWS_SES_SENT(" + studentId + ", " + assetTag + ")";
    }
}</code></pre>

<h3>7. Đánh đổi kiến trúc &amp; ADR-0037 cho LabFlow AI</h3>
<p>Chính việc phân loại Miền con cũng là một quyết định đánh đổi — tuyệt đối không biến "cứ Generic là mua SaaS" hay "cứ Supporting là code mỏng" thành giáo điều mù quáng:</p>

<table>
  <thead>
    <tr>
      <th>ĐƯỢC gì</th>
      <th>TRẢ GIÁ gì (Đánh đổi)</th>
      <th>Khi nào KHÔNG áp máy móc (ví dụ LabFlow)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Dồn kỹ sư giỏi vào Core:</strong> Phần lớn thời gian sprint đi thẳng vào tính năng người dùng và hội đồng đồ án đánh giá cao.</td>
      <td><strong>Chi phí SaaS định kỳ &amp; phụ thuộc bên thứ ba:</strong> Mua dịch vụ ngoài kéo theo hoá đơn hằng tháng, giới hạn request và phụ thuộc SLA của hãng.</td>
      <td>Nếu chính sách trường học/ngân hàng cấm dữ liệu đi ra cloud ngoài (mạng nội bộ kín), hãy chọn <em>mã nguồn mở tự host</em> (Keycloak, Garage / SeaweedFS / Ceph RGW, Mailpit/Postfix — lưu ý rằng MinIO bản community đã vào chế độ bảo trì cuối năm 2025 và lưu trữ chỉ-đọc năm 2026 nên tránh chọn cho cụm mới) thay vì SaaS thương mại — vẫn là "dùng đồ sẵn cho Generic", không tự code từ số 0!</td>
    </tr>
    <tr>
      <td><strong>Chấm dứt over-engineer đồng loạt:</strong> Module Supporting CRUD gọn nhẹ, viết nhanh, thực tập sinh đọc hiểu ngay.</td>
      <td><strong>Rủi ro trượt phân loại:</strong> Một module Supporting âm thầm phình thêm nhiều luật phức tạp sẽ thành mớ bòng bong nếu không ai nâng hạng kịp.</td>
      <td>Nếu <code>maintenance-ticketing</code> phát sinh quy trình phê duyệt an toàn nhiều bước hoặc dự báo hỏng hóc, hãy nâng nó lên Tầng giữa hoặc Core sớm thay vì cố ép làm CRUD mỏng.</td>
    </tr>
    <tr>
      <td><strong>Đổi nhà cung cấp an toàn nhờ Cổng + Hộp cát:</strong> Đổi Resend → SES hay R2 → S3 không đụng Core; test chạy ngoại tuyến nhanh và an toàn.</td>
      <td><strong>Tốn thêm một lớp nối nhỏ ban đầu:</strong> Tạo giao diện Port + Sandbox + Vendor adapter tốn thêm ~1–2 tệp nhỏ cho mỗi nhà cung cấp.</td>
      <td>Với bản mẫu hackathon 48 giờ làm xong bỏ, gọi thẳng SDK là nợ kỹ thuật ngắn hạn chấp nhận được — chỉ cần không bao giờ bê nguyên xi lên production.</td>
    </tr>
  </tbody>
</table>

<p><strong>ADR-0037 (mẫu MADR hoàn chỉnh chép dùng được, lưu tại <code>chay/swarch-6-2-subdomain/ADR-0037-labflow-subdomain-classification-and-investment.md</code>):</strong> Nối tiếp ngay sau <code>ADR-0036</code> của <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1</a> trong nhật ký quyết định kiến trúc của LabFlow AI:</p>

<pre><code class="language-text"># ADR-0037: LabFlow AI Subdomain Classification, Build-vs-Buy Policy &amp; Vendor Isolation
- Status: Accepted (2026-12-06)
- Deciders: LabFlow AI Architecture &amp; Backend Squad, Lab Faculty Advisor
- Related: ADR-0034 (Selective Hexagonal Tiers), ADR-0036 (Living Glossary)

Context:
  A 5-engineer team building LabFlow AI cannot apply Tier-A Hexagonal + DDD everywhere
  and cannot waste sprints hand-rolling commodity Auth, Object Storage, or Email.
  Without explicit subdomain tiers, teams suffer both Not-Invented-Here waste and
  uniform over-engineering of thin Supporting CRUD.

Decision:
  1. Maintain portfolio/labflow-subdomains.json in Git classifying 8 subdomains:
     - CORE (Build in-house, Tier-A Hexagonal + Rich DDD):
       lab-scheduling-and-lending, iot-safety-and-telemetry, ai-lab-assistant.
     - SUPPORTING (Build simply, Tier-B CRUD / Middle-Tier — Lesson 5.5 / ADR-0034):
       lab-catalog-and-announcements, maintenance-ticketing.
     - GENERIC (Buy SaaS or adopt mature OSS behind Core-owned Ports):
       identity-and-sso, object-storage, transactional-notifications.
  2. Mandate non-production Sandbox Adapters blocking live vendor dispatch when env !== 'prod'.
  3. Run 03-subdomain-boundary-guard.ts in CI to enforce zero vendor SDK imports in Core,
     no Hexagonal ceremony bloat in Tier-B Supporting CRUD, and Sandbox guards on Generic adapters.
  4. Review and re-classify the portfolio every release cycle as business priorities evolve.

Consequences:
  + Engineering time concentrates on LabFlow AI's unique campus differentiators;
    vendors remain swappable and non-prod tests cannot pollute production storage/email.
  - Small upfront wiring cost for Ports + Sandbox adapters; requires periodic review to prevent drift.</code></pre>

<h3>8. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Thương lượng Tự xây vs. Mua (Build vs. Buy) với PM, CTO và Tài chính bằng TCO:</strong> Kỹ sư giỏi không bao giờ thuyết phục sếp mua Auth0 / Cloudflare R2 / Resend bằng câu "như vậy sạch hơn". Họ đặt bảng <strong>TCO (Total Cost of Ownership — Tổng chi phí sở hữu)</strong> trong 3 năm lên bàn: chi phí tuần công tự xây + vá lỗ hổng bảo mật + trực sự cố + chi phí cơ hội vì trễ tính năng Core đặt cạnh hoá đơn SaaS hoặc máy chủ mã nguồn mở. Nói bằng rủi ro và TCO thì PM và sếp gật đầu rất nhanh.</li>
  <li><strong>Phân bổ đội ngũ &amp; lộ trình thực tập OJT / Fresher (ví dụ tại FPT Software hoặc công ty sản phẩm):</strong> Các công ty luôn giữ <strong>Core Subdomain</strong> cho kỹ sư cứng nắm sâu bất biến nghiệp vụ, còn sinh viên OJT / fresher thường bắt đầu ở <strong>Supporting Subdomain</strong> (bán kính rủi ro thấp, ticket CRUD rõ ràng) hoặc viết <strong>Adapter tích hợp Miền con chung</strong> (cài đặt một Cổng đã chốt sẵn như <code>NotificationPort</code>). Ngày đầu đi OJT, bạn hãy âm thầm quan sát xem đội mình đang giữ mảng Core, Supporting hay Generic — làm thật chắc độ tin cậy và ranh giới sạch ở Supporting/Generic chính là tấm vé bước vào đội Core! (Ta sẽ nối cấu trúc đội ngũ với kiến trúc ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Bài 12.1 — Định luật Conway và Team Topologies</a>.)</li>
  <li><strong>Góc nhìn công ty outsourcing vs. công ty sản phẩm (product):</strong> Các hãng sản phẩm lớn hay thuê ngoài (outsource) mảng Supporting (cổng quản trị nội bộ, tool chuyển đổi dữ liệu) cho các công ty phần mềm như FPT Software và giữ Core IP trong nhà — nên khi đi làm outsourcing, nhận diện nhanh dự án khách hàng giao thuộc nhóm Supporting hay đồng phát triển Core giúp bạn đoán trúng ngay độ khắt khe về thiết kế miền, test và review code.</li>
</ul>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] Trong DDD, Miền con Cốt lõi (Core), Hỗ trợ (Supporting) và Chung (Generic) khác nhau thế nào? Lấy ví dụ từ một dự án bạn từng làm.</strong><br>
  <em>Câu trả lời mẫu:</em> Core là thứ tạo lợi thế cạnh tranh thật sự — tự xây trong nhà với chất lượng kỹ thuật cao nhất (ví dụ: đặt lịch phòng lab &amp; mượn trả kiểm định của LabFlow). Supporting đặc thù cho tổ chức nhưng không tạo khác biệt thị trường — tự xây gọn nhẹ kiểu CRUD thực dụng (ví dụ: bảng thông báo &amp; danh mục phòng lab). Generic là bài toán ngành nào cũng có lời giải chuẩn — mua SaaS hoặc dùng mã nguồn mở chín muồi sau một Cổng mỏng (ví dụ: Đăng nhập/SSO, lưu trữ Cloudflare R2, gửi email giao dịch).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Đăng nhập vừa khó vừa sống còn — sao nó không phải Core Subdomain của LabFlow?" → Vì "sống còn" và "khó về kỹ thuật" không đồng nghĩa với "tạo khác biệt kinh doanh". Không ai chọn ứng dụng quản lý phòng lab chỉ vì bạn tự viết thuật toán băm mật khẩu; tự viết lại còn tăng nguy cơ lỗ hổng bảo mật và lấy mất thời gian khỏi phần Core.<br>
  <em>Lỗi hay gặp:</em> Trả lời "Core là mọi tính năng quan trọng nên Đăng nhập, CSDL và Thanh toán đều là Core." Mọi tiện ích hạ tầng đều cần thiết, nhưng không phải Core!</li>

  <li><strong>[Fresher / 1–2 năm] Nếu đã mua Miền con chung như Resend hay Cloudflare R2, sao phải mất công bọc thêm một Cổng (Port) thay vì gọi thẳng SDK của hãng?</strong><br>
  <em>Câu trả lời mẫu:</em> Có ba lý do: (1) tránh bị khoá nhà cung cấp (vendor lock-in) để khi đổi Resend → AWS SES hoặc R2 → S3 chỉ sửa đúng một tệp adapter mà không đụng lõi nghiệp vụ; (2) dễ cắm Hộp cát (Sandbox Adapter) chạy ngoại tuyến ở môi trường <code>dev</code>/<code>test</code>, chặn triệt để việc test đổ rác lên bucket thật hoặc gửi email thật; (3) không để mã lỗi và DTO đặc thù của hãng lọt vào mô hình miền.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Bọc thêm interface cho dự án nhỏ có bị quá tay không?" → Một Cổng hẹp 1–2 hàm (<code>NotificationPort</code>) chỉ dài khoảng 10 dòng — rẻ hơn gấp nhiều lần so với việc sửa 30 tệp khi hãng đổi giá hoặc ngồi dọn 98 tệp rác trên bucket production.<br>
  <em>Lỗi hay gặp:</em> Bọc lại <em>toàn bộ</em> 50 hàm của SDK S3 thay vì chỉ định nghĩa đúng 1–2 thao tác mà Core thật sự cần (như <code>putTextReport</code>).</li>

  <li><strong>[1–2 năm] Miền con (Subdomain) quan hệ thế nào với Bounded Context — chúng có luôn là 1-1 không?</strong><br>
  <em>Câu trả lời mẫu:</em> Không. Subdomain nằm ở <strong>Không gian bài toán (Problem Space)</strong> (năng lực nghiệp vụ), còn Bounded Context nằm ở <strong>Không gian giải pháp (Solution Space)</strong> (ranh giới mô hình phần mềm, học sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a>). Lý tưởng thì ta hướng tới 1-1 ở các Miền con cốt lõi, nhưng ở hệ thống cũ ngoài đời thật một Bounded Context khổng lồ thường gánh nhiều miền con, hoặc một miền con phức tạp tách thành hai ngữ cảnh.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Tách Không gian bài toán với Không gian giải pháp có ích gì trong thực tế?" → Vì các miền con nghiệp vụ ít đổi ngay cả khi bạn tái cấu trúc ranh giới phần mềm (như tách dần một khối nguyên khối hoặc thay module cũ).<br>
  <em>Lỗi hay gặp:</em> Dùng "Subdomain", "Bounded Context" và "Microservice" như ba từ đồng nghĩa.</li>

  <li><strong>[Mid / Senior · 3+ năm] Một Miền con có thể đổi loại theo thời gian không? Bạn xử lý thế nào khi một Miền con Hỗ trợ dần trở thành Miền con Cốt lõi?</strong><br>
  <em>Câu trả lời mẫu:</em> Có — phân loại luôn tiến hoá. Khi một module Supporting (như <code>maintenance-ticketing</code> của LabFlow) trở thành điểm khác biệt chiến lược (ví dụ: dự báo hỏng hóc thiết bị), tôi sẽ cập nhật ADR danh mục, giao kỹ sư cứng phụ trách, đưa dần Living Glossary và lõi Hexagonal vào quanh các bất biến mới (<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Strangler Fig — sẽ học ở Bài 10.4</a> / tái cấu trúc tiến hoá từng bước thay vì đập đi viết lại mạo hiểm), và bật chốt kiểm ranh giới trong CI.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Còn chiều ngược lại — khi một Miền con Cốt lõi dần bị phổ thông hoá thành Generic thì sao?" → Ngừng dồn kỹ sư giỏi nhất vào đó, bọc lớp mã cũ sau một Cổng sạch, chuyển dần sang dịch vụ SaaS/mã nguồn mở phổ thông và điều chuyển đội giỏi sang ván cược Core tiếp theo.<br>
  <em>Lỗi hay gặp:</em> Đáp kiểu "cứ thấy module Hỗ trợ lớn lên là tách ngay thành microservices."</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy cả bốn lệnh Node.js trong <code>chay/swarch-6-2-subdomain/</code> (<code>01-subdomain-classifier.ts</code>, <code>02-generic-port-and-sandbox.ts</code>, <code>03-subdomain-boundary-guard.ts</code> và <code>node --test chay/swarch-6-2-subdomain/04-subdomain-strategy.test.ts</code>) và xác nhận <code>Verdict: PASS | violations=0</code> ở <code>src/good-investment</code> cùng 6/6 bài test xanh.</li>
  <li>Mở <code>chay/swarch-6-2-subdomain/portfolio/labflow-subdomains.json</code> và thêm đối tượng miền con thứ 9 đầy đủ tất cả các trường bắt buộc của <code>SubdomainSpec</code> (để không có trường nào bị thành <code>undefined</code>):
<pre><code class="language-json">{
  "id": "lab-fine-payments",
  "nameEn": "Lab Overdue Fine Payments",
  "nameVi": "Thu phí phạt trễ hạn qua VNPay/Stripe",
  "businessDifferentiation": 1,
  "modelComplexity": 5,
  "volatility": "LOW",
  "offTheShelfFit": "HIGH",
  "architectureTier": "GENERIC_ADOPT_WITH_PORT",
  "strategy": "BUY_OR_ADOPT_OSS",
  "rationale": "Payment processing is a commodity Generic Subdomain; adopt VNPay/Stripe behind a PaymentPort."
}</code></pre>
  </li>
  <li>Thử đổi tạm <code>strategy</code> của <code>lab-fine-payments</code> thành <code>"BUILD_IN_HOUSE_TOP_TEAM"</code> rồi chạy <code>node chay/swarch-6-2-subdomain/01-subdomain-classifier.ts</code> — quan sát bộ phân loại vẫn xếp nó là <code>GENERIC</code> (dù độ phức tạp 5/5) <strong>và</strong> in ra dòng <code>! WARNING: NOT-INVENTED-HERE TRAP...</code> ngay bên dưới mục đó. Sau đó trả <code>strategy</code> về lại <code>"BUY_OR_ADOPT_OSS"</code>.</li>
  <li>Thêm bài test thứ 7 vào <code>chay/swarch-6-2-subdomain/04-subdomain-strategy.test.ts</code> kiểm chứng <code>lab-fine-payments</code> được phân loại là <code>GENERIC</code> với <code>warning === null</code> (và cập nhật số đếm kỳ vọng ở Test #1 thành <code>GENERIC: 4</code>).</li>
</ol>
<p><strong>Đạt khi:</strong> <code>node chay/swarch-6-2-subdomain/01-subdomain-classifier.ts</code> in ra <code>Summary: total=9 | CORE=3 | SUPPORTING=2 | GENERIC=4</code> và <code>node --test chay/swarch-6-2-subdomain/04-subdomain-strategy.test.ts</code> in ra <code>pass 7 / fail 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Problem Space vs. Solution Space (Không gian bài toán vs. giải pháp)</span><span class="v">Bản thân lĩnh vực và các miền con nghiệp vụ (bài toán gì tồn tại) phân biệt với thiết kế phần mềm và bounded context dựng ra để giải nó.</span></div>
  <div class="kv"><span class="k">Subdomain (Miền con)</span><span class="v">Một mảng năng lực nghiệp vụ mạch lạc bên trong miền chung của tổ chức, được xếp vào Cốt lõi, Hỗ trợ hoặc Chung.</span></div>
  <div class="kv"><span class="k">Core Subdomain (Miền con cốt lõi)</span><span class="v">Mảng có mức khác biệt kinh doanh và độ phức tạp mô hình cao nhất — tự xây trong nhà bằng đội ngũ giỏi nhất và thiết kế DDD/Hexagonal đầy đủ.</span></div>
  <div class="kv"><span class="k">Supporting Subdomain (Miền con hỗ trợ)</span><span class="v">Mảng đặc thù cần có để vận hành nhưng không tạo lợi thế cạnh tranh — tự làm đơn giản kiểu CRUD thực dụng hoặc thuê ngoài.</span></div>
  <div class="kv"><span class="k">Generic Subdomain (Miền con chung)</span><span class="v">Bài toán đã có lời giải chuẩn khắp mọi ngành (Đăng nhập, Lưu trữ tệp, Email, Thanh toán) — mua SaaS hoặc dùng mã nguồn mở sau một Cổng mỏng.</span></div>
  <div class="kv"><span class="k">Core Domain Chart (Biểu đồ Miền Cốt lõi)</span><span class="v">Bản đồ chiến lược hai trục (Khác biệt kinh doanh × Độ phức tạp mô hình) giúp chọn Tự xây hay Mua và chọn hạng kiến trúc.</span></div>
  <div class="kv"><span class="k">Not-Invented-Here / NIH (Hội chứng tự phát minh lại bánh xe)</span><span class="v">Thói quen tự code lại từ đầu các thành phần Generic đã phổ thông thay vì dùng công cụ đã qua kiểm chứng.</span></div>
  <div class="kv"><span class="k">Non-Prod Sandbox Adapter (Adapter Hộp cát ngoài production)</span><span class="v">Adapter cục bộ thay thế nhà cung cấp cloud thật ở môi trường dev/test để không bao giờ đổ rác lên bucket thật hay gửi email thật.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Miền con (Subdomain) nằm ở <strong>Không gian bài toán</strong> và chia làm ba nhóm: <strong>Core</strong> (tự xây bằng người giỏi nhất), <strong>Supporting</strong> (tự làm gọn kiểu CRUD mỏng) và <strong>Generic</strong> (mua SaaS hoặc dùng mã nguồn mở chín muồi).</li>
  <li><strong>Độ phức tạp kỹ thuật cao KHÔNG có nghĩa là Core:</strong> Đăng nhập/SSO, Lưu trữ tệp và Thanh toán rất phức tạp nhưng không tạo lợi thế khác biệt cho LabFlow AI — chúng là Miền con Chung (Generic).</li>
  <li>Phân loại Miền con giải thích lý do kinh doanh đứng sau các hạng kỹ thuật <code>ADR-0034</code> ở Chương 5: Hạng A Hexagonal cho Core, Hạng B CRUD mỏng cho Supporting, và Cổng do Core làm chủ kèm Hộp cát bắt buộc ngoài prod cho Generic (<code>ADR-0037</code>).</li>
  <li>Cô lập nhà cung cấp Generic sau Cổng (<code>NotificationPort</code>, <code>BlobStoragePort</code>) loại bỏ khoá nhà cung cấp (đổi Resend/R2 → SES/S3 không sửa dòng nào ở Core) và chặn sự cố test đụng production (như sự cố ngày 10/10/2026 trên <code>cuongthai.com</code>).</li>
  <li>Miền con luôn tiến hoá theo thời gian — hãy lưu danh mục trong Git, khoá ranh giới bằng CI và rà soát định kỳ. Bài tiếp theo (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a>) sẽ bước từ Không gian bài toán sang Không gian giải pháp với <strong>Bounded Context</strong>.</li>
  <li>Xem vị trí của DDD chiến lược trong lộ trình nghề nghiệp tại <a href="/roadmap/software-architect">/roadmap/software-architect</a> và <a href="/roadmap/backend">/roadmap/backend</a>.</li>
</ul>

<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Trang chính thức EventStorming</span><span class="lc-sub">Phương pháp workshop của Alberto Brandolini giúp cùng chuyên gia miền phát hiện miền con, điểm nóng và bounded context (sẽ học ở Bài 6.5).</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏪</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Bài viết kỹ thuật chính thức của Shopify về cách dồn đầu tư kiến trúc vào việc mô-đun hoá đúng các ranh giới miền thương mại cốt lõi.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Cổng mẫu MADR và công cụ chính thức để lưu các quyết định chiến lược Tự xây vs. Mua như ADR-0037 ngay trong Git.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Spring Modulith</span><span class="lc-sub">Dự án chính thức của Spring giúp tổ chức module theo năng lực miền nghiệp vụ và kiểm tra ranh giới tự động trong test.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tài liệu các module dựng sẵn <code>node:test</code> và <code>node:fs</code> dùng để chạy Bộ phân loại Miền con và Chốt kiểm CI trong bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.3 — Bounded contexts: where a model is valid|||6.3 — Bounded context: ranh giới nơi một mô hình có hiệu lực",
      slug: "swarch-6-3-bounded-context",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết lập ranh giới Bounded Context cho một khái niệm mang nhiều mô hình (Borrower, OnSiteOccupant, AiConsumer của LabFlow AI), gắn ranh giới ngôn ngữ với quyền sở hữu một đội, tách bạch hoàn toàn Bounded Context khỏi Microservice, và chốt bằng bộ kiểm tĩnh CI cùng ADR-0038.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.3 · Strategic Domain-Driven Design</span>
<h2>Bounded contexts: the explicit boundary where a domain model is valid</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lesson 6.1</a> you saw why one word means different things to different teams, and in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Lesson 6.2</a> you carved the business <em>Problem Space</em> into Core, Supporting, and Generic Subdomains. Now we cross into the <strong>Solution Space</strong>: where exactly do you draw the line around a software model so that its words, invariants, tables, and owning team stay crystal clear — without blindly splitting your codebase into microservices on Day 1? That boundary is a <strong>Bounded Context</strong>.</p>

<div class="callout ok"><p>↪ <strong>Already covered on this platform</strong> (quick foundation recap — we will not repeat introductory definitions here):</p>
<ul>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 · Lesson 7.2 — Modern Architecture</a>: introduced the one-line concept of a Bounded Context (dividing a large domain into independent models with clear boundaries), alongside Conway’s Law and the <em>monolith-first</em> principle.</li>
  <li><a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">Solo Team Project · Lesson 5.2 — Modular Monolith Done Right</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js · Lesson 18.4 — Monolith or Split?</a>: covered practical code-level module boundaries and when to keep a single deployable.</li>
</ul>
<p>In this lesson we go deep into <strong>Bounded Context design in practice</strong>: modeling one real-world person (LabFlow student <code>SE180412</code>) as three separate domain models instead of a shared <code>GodUser</code>, mapping Subdomains to Bounded Contexts (not always 1-to-1), enforcing linguistic, data, and <strong>single-team ownership</strong> walls, illustrating in runnable Node.js/TypeScript and Java 21 code why <strong>Bounded Context ≠ Microservice</strong>, exposing a real cross-context state-collision bug, and locking LabFlow AI’s context boundaries in <strong>ADR-0038</strong>.</p></div>

<h3>1. One concept, multiple models — why a single "company-wide model" always rots</h3>
<p>Every junior backend developer has the exact same instinct on Day 1 of a project: open <code>prisma/schema.prisma</code> or <code>src/models/User.ts</code> and create <strong>one unified <code>User</code> or <code>Student</code> table</strong> that holds every column every feature will ever need. In a familiar real-world scenario, six months later that single table bloats to dozens of columns—most of them <code>NULL</code>—with multiple dev teams fighting over migrations every sprint, and one subtle status-column collision silently breaking business rules in production.</p>

<p><strong>Everyday analogy — The word "Form" (<em>đơn</em>) at a university:</strong> Walk into three offices on campus and ask for a "form":</p>
<ul>
  <li>At the <strong>Academic Affairs Office</strong>, it is a <em>Leave-of-Absence Form</em> (student ID, semester, advisor signature, approval deadline).</li>
  <li>At the <strong>Finance Office</strong>, it is a <em>Tuition Invoice</em> (invoice code, amount in VND, bank reference, paid/unpaid status).</li>
  <li>At the <strong>Campus Cafeteria</strong>, it is a <em>Lunch Order Ticket</em> (dish name, less-spicy note, pickup time).</li>
</ul>
<p>All three carry the same word — and all three may belong to the same student — yet nobody on earth merges them into one giant paper sheet packed with dozens of unrelated fields where the cafeteria cashier has to skip rows of academic and accounting boxes just to sell a plate of rice. Each office defines an explicit boundary where its own form is <strong>valid, compact, and unambiguous</strong>.</p>

<p>In Eric Evans’s <em>Domain-Driven Design</em> (2003), that boundary in software is called a <strong>Bounded Context</strong>: an explicit boundary within which a particular <strong>Domain Model</strong> and its <strong>Ubiquitous Language</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lesson 6.1</a>) have one precise, consistent meaning. Step outside that boundary, and the very same real-world thing is modeled differently because the business questions, invariants, and lifecycles are different.</p>

<p><strong>Problem Space (Subdomain) vs. Solution Space (Bounded Context):</strong> In <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Lesson 6.2</a> you classified LabFlow AI’s <em>Subdomains</em> — slices of what the business does. A <em>Bounded Context</em> is how you design the software solution. Beginners often assume they are always 1-to-1. In real engineering systems, three mappings occur:</p>

<table>
  <thead>
    <tr>
      <th>Mapping</th>
      <th>When it happens in real life</th>
      <th>Concrete example</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1 Subdomain → 1 Bounded Context</strong> <em>(ideal target for Core)</em></td>
      <td>Clean greenfield or refactored Core domain where language, model, and team align neatly.</td>
      <td>LabFlow AI’s Core <code>lab-scheduling-and-lending</code> subdomain maps cleanly to the <code>LabSchedulingAndLending</code> Bounded Context.</td>
    </tr>
    <tr>
      <td><strong>N Subdomains → 1 Bounded Context</strong> <em>(pragmatic grouping or legacy reality)</em></td>
      <td>Two small, low-complexity Supporting subdomains are grouped to avoid unnecessary operational ceremony — or a legacy ERP merged HR, Payroll, and Attendance into one model.</td>
      <td>In <strong>ADR-0038</strong> below, LabFlow groups its two lightweight Supporting subdomains (<code>lab-catalog-and-announcements</code> + <code>maintenance-ticketing</code>) into one <code>CampusOperations</code> context for Phase 1–2.</td>
    </tr>
    <tr>
      <td><strong>1 Subdomain → N Bounded Contexts</strong> <em>(intentional split)</em></td>
      <td>One rich business area contains two distinct technical/business lifecycles or teams with different models.</td>
      <td>An e-commerce <code>Order Management</code> subdomain split into a <code>Sales &amp; Ordering</code> context (cart confirmation, checkout pricing) and a <code>Fulfillment &amp; Shipping</code> context (warehouse picking, packing, carrier dispatch).</td>
    </tr>
  </tbody>
</table>

<p><strong>LabFlow AI in focus — Student <code>SE180412</code> across three Bounded Contexts:</strong> In <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lesson 6.1</a> you saw how one oscilloscope split into four meanings. Now look at a human being: student <code>SE180412</code> (Nguyen Minh Quan) interacts with three Core Bounded Contexts of LabFlow AI. Notice how each context keeps <em>only</em> the attributes and invariants valid inside its walls, linked strictly by an opaque <strong>Correlation Key</strong> (<code>studentRefId = "SE180412"</code>):</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">LabSchedulingAndLending Context → Model: <code>Borrower</code> (owns <code>lnd_borrowers</code>)</div>
      <div class="lz-nsub"><strong>Valid attributes:</strong> <code>studentRefId</code>, <code>borrowingStatus</code> (<code>ELIGIBLE | SUSPENDED</code>), <code>holdReason</code>, <code>safetyClearance</code> (<code>NONE | HIGH_VOLTAGE</code>), <code>unpaidFineVnd</code>.<br><strong>Invariant protected:</strong> A student with <code>SUSPENDED</code> status or missing <code>HIGH_VOLTAGE</code> clearance can never check out high-voltage lab probes. Knows nothing about RFID room occupancy or LLM token quotas.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">IoTSafetyAndTelemetry Context → Model: <code>OnSiteOccupant</code> (owns <code>iot_occupants</code>)</div>
      <div class="lz-nsub"><strong>Valid attributes:</strong> <code>studentRefId</code>, <code>badgeRfidUid</code>, <code>currentRoomId</code>, <code>emergencyContactPhone</code>.<br><strong>Invariant protected:</strong> When a gas or voltage sensor trips in <code>ROOM-B204</code>, the evacuation roster must report every person physically inside — even if that person is currently banned from borrowing equipment!</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">AiLabAssistant Context → Model: <code>AiConsumer</code> (owns <code>ai_consumers</code>)</div>
      <div class="lz-nsub"><strong>Valid attributes:</strong> <code>studentRefId</code>, <code>quotaStatus</code> (<code>AVAILABLE | THROTTLED</code>), <code>tokensUsedToday</code>, <code>dailyTokenLimit</code>, <code>modelTier</code>.<br><strong>Invariant protected:</strong> Enforces per-student daily token caps and resets quotas at midnight without ever touching lending fines or exposing physical RFID/emergency phone data.</div>
    </div>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating "DRY" (Don’t Repeat Yourself) as a reason to build a Canonical Data Model (<code>packages/shared/GodUser.ts</code>).</strong> Developers hate seeing <code>studentRefId</code> appear in three models, so they extract one shared <code>User</code> class into a shared library and import it everywhere. That confuses <em>code duplication</em> with <em>domain-knowledge duplication</em>. <code>Borrower</code>, <code>OnSiteOccupant</code>, and <code>AiConsumer</code> are <strong>not</strong> duplicates — they represent three distinct business concepts that merely share a correlation ID. Putting them in one shared entity couples every team’s release cycle together and turns every schema migration into a multi-team bottleneck.</p></div>

<h3>2. Linguistic boundary, data boundary, and team boundary</h3>
<p>In Eric Evans’s original DDD definition (2003), a <strong>Bounded Context</strong> is a <strong>semantic boundary</strong> — the explicit border where a specific domain model and its Ubiquitous Language are valid. That makes it fundamentally different from a code <code>module</code>, <code>package</code>, or folder, which is only a unit of code organization: several code modules can live inside one Bounded Context, whereas creating two folders like <code>contexts/lending/</code> and <code>contexts/ai-assistant/</code> while both still share the same Prisma <code>users</code> table and vocabulary is <strong>not</strong> a Bounded Context — it is just decorative folders over a Big Ball of Mud.</p>

<p><strong>Never share domain models across context boundaries — translate at the border (and budget for the translation cost):</strong> Because two neighboring contexts define the same real-world concept with different models, data crossing the boundary must be <strong>translated</strong> into a minimal public contract DTO or domain event rather than passing internal entities directly. Translation is not free: it brings a real <strong>translation cost</strong> (mapping code, contract tests, and schema versioning), which is why you only draw a new context boundary when semantic isolation pays back that cost. Concrete cross-context translation patterns (such as Anti-Corruption Layer, Open Host Service, and Published Language) are covered in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4</a>.</p>

<p>A real Bounded Context stands on <strong>four reinforced walls</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Linguistic wall</span><span class="lz-v">One Ubiquitous Language inside the border (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lesson 6.1</a>). <code>SUSPENDED</code> in Lending means a safety/damage hold; <code>THROTTLED</code> in AI Assistant means daily token budget exhausted. Nobody borrows another context’s status column.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Code &amp; Contract wall</span><span class="lz-v">Internal domain classes and repositories are private. Other contexts may only call an explicit <code>public-api.ts</code> contract or subscribe to published domain events — verified automatically in CI (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>). How two contexts negotiate or translate contracts (Partnership, Customer–Supplier, ACL, Open Host, Published Language) is the focus of <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4</a> — you do not need to master those patterns yet; just remember that translation happens at an explicit border.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Data ownership wall</span><span class="lz-v">Each context exclusively owns its tables or schema (<code>lnd_*</code>, <code>iot_*</code>, <code>ai_*</code>). No other context may run <code>JOIN</code>, <code>UPDATE</code>, or direct <code>SELECT</code> against another context’s tables.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Team ownership wall</span><span class="lz-v"><strong>Rule of thumb: 1 Bounded Context = at most 1 owning team.</strong> One small team (like a 5-student SWP391 group) may own several Bounded Contexts, but <em>never</em> assign two competing teams to co-own the internals of the same Bounded Context.</span></div>
</div>

<p><strong>Why team boundaries matter (Conway’s Law preview):</strong> Back in 1968, Melvin Conway observed that organizations design systems whose structure mirrors their communication structure — an insight we will examine deeply alongside <em>Team Topologies</em> (Skelton &amp; Pais, 2019) in <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Lesson 12.1</a>. When two squads co-own the same Bounded Context, every pull request requires cross-team consensus, terminology silently drifts ("I thought <code>active</code> meant enrolled this semester!"), and cognitive load explodes because developers must memorize two squads’ business rules at once. Aligning <strong>one Bounded Context to one owning team</strong> (or one clear sub-pair in a student capstone) turns architecture into team velocity.</p>

<p><strong>Four practical clues that tell you where to draw a Bounded Context boundary:</strong></p>
<ol>
  <li><strong>Linguistic friction:</strong> Two groups of stakeholders keep arguing about the exact definition of a word (<em>Status</em>, <em>Equipment</em>, <em>Session</em>, <em>User</em>). That argument is a flashing neon sign pointing straight at a hidden context boundary.</li>
  <li><strong>Different rates of change:</strong> Lab safety clearance rules change once per semester under university policy; AI token limits and model routing change weekly as LLM pricing shifts; building/room catalogs change once a year. Things that change at completely different speeds belong in different contexts.</li>
  <li><strong>Different consistency and load shapes:</strong> Lending requires strict ACID uniqueness so two students cannot book the same oscilloscope at 09:00; IoT telemetry ingests high-frequency sensor readings; AI Assistant needs per-minute rate limits and daily budget caps.</li>
  <li><strong>Different business owners:</strong> Lab technicians own borrowing rules; campus safety officers own evacuation rosters; platform engineers own AI cost guardrails. <em>(In <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Lesson 6.5</a>, EventStorming gives you a visual sticky-note workshop to uncover these boundaries with stakeholders in two hours.)</em></li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Splitting a Bounded Context along technical layers or letting two teams co-own one context.</strong> Putting "Frontend Context / Backend Context / Database Context" is <strong>not</strong> DDD — those are horizontal technical layers (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Lesson 3.1</a>). Likewise, assigning both <code>squad-lab-core</code> and <code>squad-campus-ops</code> as co-owners of <code>contexts/lending</code> guarantees broken invariants, because each team optimizes the shared model for its own sprint goals. Demo 2 below catches multi-team co-ownership automatically in CI via <code>AMBIGUOUS_TEAM_OWNERSHIP</code>.</p></div>

<h3>3. Bounded Context ≠ Microservice — separating logical boundaries from physical deployment</h3>
<p>This is the single most expensive misconception in modern backend engineering: <em>"We discovered 4 Bounded Contexts in our DDD workshop, so we must spin up 4 Docker containers, 4 PostgreSQL databases, an API gateway, and Kafka on Day 1!"</em> <strong>Wrong.</strong></p>

<p><strong>Everyday analogy — Rooms in one house vs. separate buildings on different streets:</strong> A well-designed apartment has a kitchen, a bedroom, and a bathroom separated by solid walls and lockable doors — nobody cooks soup inside the bathroom. Those walls are <strong>Bounded Contexts</strong> (logical separation of purpose and hygiene). Buying three separate houses on three different streets and driving a car every time you want a glass of water is <strong>Microservices</strong> (physical deployment separation). You do not need three street addresses just to have clean rooms!</p>

<p>A <strong>Bounded Context</strong> is a <strong>logical / semantic boundary</strong> (where a model, language, and team ownership apply). A <strong>Microservice</strong> is a <strong>physical deployment / runtime boundary</strong> (an independently deployed OS process communicating over a network). They live on two orthogonal axes. The very same 3–4 Bounded Contexts can validly run under <strong>four different deployment topologies</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Deployment Topology</th>
      <th>Ratio (BC → Process)</th>
      <th>When it is the right call</th>
      <th>LabFlow AI / Real-World fit</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Modular Monolith</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>)</td>
      <td><code>N BCs → 1 Process</code></td>
      <td>Small-to-medium team, evolving domain boundaries, single VPS or modest cloud budget, need fast local dev and zero network latency.</td>
      <td><strong>LabFlow AI Phase 1–2 (ADR-0038)</strong> and <strong>cuongthai.com</strong> today: 4 logical BCs inside 1 Express/Spring Boot process with separate table prefixes and CI boundary checks.</td>
    </tr>
    <tr>
      <td><strong>Service-Based</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Lesson 4.1</a>)</td>
      <td><code>2–3 Supporting BCs → 1 Service</code></td>
      <td>Core contexts need separation, while small Supporting contexts can share one lightweight admin service.</td>
      <td>Deploying <code>CampusOperations</code> (catalog + maintenance tickets) as one admin service while isolating IoT ingest.</td>
    </tr>
    <tr>
      <td><strong>1 BC → 1 Microservice</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2</a>)</td>
      <td><code>1 BC → 1 Process</code></td>
      <td>Multiple autonomous squads releasing independently, proven scaling bottleneck, or strict fault isolation (meets <code>ADR-0025</code> triggers).</td>
      <td>Extracting <code>AiLabAssistant</code> later if LLM traffic or streaming latency demands independent scaling and release cadence.</td>
    </tr>
    <tr>
      <td><strong>1 Large BC → Multiple Deployables</strong></td>
      <td><code>1 BC → M Processes</code></td>
      <td>One cohesive language and team owns two drastically different runtime profiles (e.g., high-throughput ingestion worker vs. web API).</td>
      <td><code>IoTSafetyAndTelemetry</code> running an edge MQTT/sensor ingest worker alongside an evacuation alert API, both speaking the exact same <code>OnSiteOccupant</code> model.</td>
    </tr>
  </tbody>
</table>

<p><strong>Evolution without a full rewrite:</strong> When you enforce clean Bounded Context boundaries inside a Modular Monolith first, extracting one context into a microservice later keeps the core domain rules intact instead of forcing a six-month rewrite — though crossing a real network still requires adding timeouts, retry policies, partial-failure handling, and idempotency at the integration layer (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-1-dong-bo-bat-dong-bo">Lesson 10.1</a>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Draw logical BCs</span><span class="lz-d">Split models, language, and table prefixes (<code>lnd_</code>, <code>iot_</code>, <code>ai_</code>) around real business concepts.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Run in 1 deployable</span><span class="lz-d">Deploy as a Modular Monolith; zero network hops, one CI pipeline, trivial debugging on a single VPS.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Guard with CI</span><span class="lz-d">Block cross-context internal imports, shared God models, and cross-prefix SQL on every pull request.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Extract only on evidence</span><span class="lz-d">When real scale/team triggers hit (<code>ADR-0025</code>), move <em>one</em> BC behind a network boundary: domain logic stays intact while you add timeouts, retries, and partial-failure handling.</span></div>
</div>

<p><strong>Real-world industry evidence — logical boundaries beat premature network hops:</strong></p>
<ul>
  <li><strong>Shopify (2019 — <em>Deconstructing the Monolith</em>):</strong> Shopify’s engineering blog documented how they restructured their codebase into a modular monolith built around well-defined <em>components</em> to preserve developer productivity without splitting everything into microservices. <em>(From this lesson’s DDD perspective, organizing a monolith into domain-aligned components illustrates the same principle of logical separation before physical distribution.)</em></li>
  <li><strong>Segment (2018 — <em>Goodbye Microservices</em>):</strong> Segment publicly explained how maintaining dozens of fine-grained destination services created heavy operational overhead, leading them to consolidate those destination services back into a single service.</li>
  <li><strong>Amazon Prime Video (2023):</strong> The Prime Video engineering team published a case study reporting that moving an audio/video monitoring service from distributed microservices/serverless components into a single-process architecture reduced infrastructure cost by over 90% for that specific workload. <em>(Note: that figure is the Prime Video team’s report for one specific media-monitoring bottleneck — not a universal claim that microservices are always bad, but vivid proof that physical deployment topology is a runtime optimization, distinct from logical Bounded Contexts.)</em></li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Equating "1 Database Table = 1 Bounded Context" or "1 Bounded Context = 1 Microservice".</strong> Creating a separate microservice for every single database table (<code>student-service</code>, <code>room-service</code>, <code>fine-service</code>, <code>badge-service</code>) produces anemic CRUD wrappers that have to make five network calls just to borrow one oscilloscope — the classic <strong>Distributed Monolith</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-3-anti-pattern">Lesson 10.3</a>). A Bounded Context groups <em>cohesive invariants</em> (often 3–10 tables that change together under one language), and it only becomes its own deployable process when runtime or organizational evidence demands it.</p></div>

<p><strong>Beware the opposite extreme too — the "God Bounded Context" and evolving boundaries:</strong> Keeping an entire complex system inside one oversized Bounded Context ("God BC") is just as harmful as over-splitting: multiple teams collide on the same internal model and words take on conflicting meanings. Worse, initial boundaries drawn while your domain understanding is still shallow are rarely right on Day 1 — treat Bounded Contexts as <em>evolving</em> boundaries that you refine (merge when too chatty, split when models and teams collide) as insight grows.</p>

<h3>4. "What if…?", production lessons from cuongthai.com, and the Failure &amp; Abuse Angle</h3>
<p>Before writing code, test your mental model against three realistic "What if…?" questions that show up in almost every team review:</p>
<ul>
  <li><strong>What if a LabFlow screen needs to show a student’s active loans (<code>Lending</code>), current room check-in (<code>IoT Safety</code>), and remaining AI tokens (<code>AiAssistant</code>) all on ONE dashboard page?</strong> Do <em>not</em> merge the three models back into one <code>GodUser</code> table! Keep the three contexts separate and compose their small public DTOs at the edge using a <strong>BFF</strong> (<em>Backend-for-Frontend</em> — a thin layer that aggregates data tailored to one UI) / <strong>API Composition</strong> (calling several context APIs and combining their responses — both covered in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-2-gateway-bff">Lesson 10.2</a>, no need to master them yet), or a dedicated <strong>CQRS Read Model</strong> (a separate read-only view optimized for dashboards instead of querying write tables — covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Lesson 9.4</a>, just keep the high-level idea for now), joining strictly by <code>studentRefId</code>. Demo 1 Part C illustrates an in-process simulated aggregation of these public DTOs (without a real HTTP BFF server).</li>
  <li><strong>What if <code>IoTSafety</code> detects a dangerous high-voltage arc fault and needs <code>Lending</code> to revoke a student’s clearance immediately?</strong> Never let <code>IoTSafety</code> run <code>UPDATE lnd_borrowers</code> directly! <code>IoTSafety</code> emits an explicit domain event (<code>SafetyIncidentRecorded</code>), and <code>Lending</code> updates its own <code>lnd_borrowers</code> table through its own domain rules (integration patterns are detailed in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4</a> and domain events in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Lesson 7.4</a>).</li>
  <li><strong>What if our initial boundaries turn out wrong — either split too small or kept too large (God BC)?</strong> Expect boundaries drawn while domain knowledge is still shallow to evolve! If two contexts are <em>too small</em> (every feature edits both in lockstep or makes chatty cross-context calls), merge them back — inside a Modular Monolith that takes an afternoon, whereas merging two microservices with separate databases takes months. Conversely, if one context grows <em>too large</em> (multiple squads collide on the same internal model and one word means two different things), split it gradually once the linguistic fault line is clear.</li>
</ul>

<div class="note-ct"><p><strong>Real production proof on <code>cuongthai.com</code> (Bounded Context ≠ Microservice on a 6 GB VPS):</strong> <code>cuongthai.com</code> runs a single Express + TypeScript backend container alongside Next.js, PostgreSQL (via Prisma), and Redis on <strong>one 6 GB RAM VPS</strong> behind Cloudflare and nginx (Docker images are built on a 12-core / 31 GB home machine to avoid OOM <code>exit 137</code>). Yet inside that single backend deployable live clearly distinct <strong>logical Bounded Contexts</strong> with completely different models for the same underlying user:</p>
<ul>
  <li><strong>Learning &amp; Feed context:</strong> models courses, lessons, and user posts.</li>
  <li><strong>CT Work context:</strong> models project tasks where an AI agent acts as a team member using a time-limited <strong><code>lease</code> + <code>heartbeat</code></strong> scanned every 60 seconds (expired lease ⇒ flagged <code>Blocked</code> + owner notified). Lease/heartbeat semantics are strictly valid inside CT Work and would pollute the Learning context if crammed into one shared model.</li>
  <li><strong>AI Gateway context:</strong> routes models by <strong>task</strong> (not by module), enforces per-user daily token caps and two-tier daily cost caps (soft cap cuts background jobs, hard cap cuts all), counts <strong>questions/requests</strong> (not tool-call loops) for anti-spam, and fails over across 3 gateways with a 10-minute circuit breaker on 401/403 and 30-second probes.</li>
</ul>
<p>Splitting those three into three separate Dockerized microservices on a 6 GB VPS would burn RAM, complicate deploys (remember the real deploy race incidents of 03/07/2026 and 06/07/2026), and add network hops — whereas keeping them as clean logical Bounded Contexts inside one deployable gives clarity at zero extra server cost.</p></div>

<div class="callout danger"><p><strong>Failure &amp; Abuse Angle — Semantic State Collision Leading to Business-Rule Bypass and PII Leakage via a Shared <code>GodUser</code> Model:</strong></p>
<ul>
  <li><strong>Failure 1 — Accidental Unban (Semantic State Collision / Broken Business Logic):</strong> Suppose <code>Lending</code> suspends student <code>SE180412</code> in a shared <code>users</code> table (<code>status = 'SUSPENDED'</code>) because they damaged a high-voltage probe and lost safety clearance. At midnight, <code>AiAssistant</code>’s scheduled quota-reset job runs <code>SET status = 'ACTIVE' WHERE ai_tokens_used &gt;= ai_daily_limit</code>. Because both contexts overloaded the same <code>status</code> column, an AI quota reset <strong>silently overwrites the lab safety suspension</strong> — a data-integrity and broken-business-logic bug! Worse, a suspended student who learns this behavior could intentionally exhaust their daily AI token quota to trigger the midnight reset job, inadvertently unlocking their own borrowing hold.</li>
  <li><strong>Failure 2 — Cross-Context PII Over-Exposure:</strong> When <code>AiAssistant</code>’s API or LLM prompt logger serializes the shared <code>GodUser</code> object directly, sensitive fields from other contexts (<code>badgeRfidUid</code>, <code>emergencyContactPhone</code>, <code>unpaidFineVnd</code>, <code>safetyClearance</code>) leak straight into HTTP JSON responses or external AI telemetry logs.</li>
  <li><strong>Defense in depth:</strong> (1) Separate domain models per Bounded Context (<code>Borrower</code>, <code>OnSiteOccupant</code>, <code>AiConsumer</code>) with context-owned table prefixes or PostgreSQL schemas; (2) explicit, minimal Public Contract DTOs (small data payloads exposing only the fields meant for outsiders) at context borders; (3) static CI boundary fitness checks (automated scripts scanning code before merge) banning shared God models, cross-context internal imports, and cross-prefix SQL queries (shown live in Demo 1–3 below).</li>
</ul></div>

<h3>5. Run it step by step on your machine (Node.js &amp; TypeScript)</h3>
<p>Every snippet below lives in <code>chay/swarch-6-3-bounded-context/</code> and runs directly with Node.js (zero <code>npm install</code>, zero external servers). <em>Version note for Node 22 LTS learners:</em> Node runs <code>.ts</code> natively by default from Node 23.6 and 22.18 (older Node 22 builds need <code>node --experimental-strip-types</code>); built-in <code>node:sqlite</code> (<code>DatabaseSync</code>) requires no flag from Node 22.13 / 23.4. All outputs below were captured verbatim on the authoring machine (<code>macOS arm64, Node v26.8.1</code>) — timings on your machine will vary.</p>

<h4>Demo 1 — Shared <code>GodUser</code> state collision vs. 3 Isolated Bounded Contexts + Simulated JSON Contract</h4>
<p>Inspect and run <code>chay/swarch-6-3-bounded-context/01-god-user-vs-bounded-contexts.ts</code>. Part A reproduces the real <code>status</code> collision and 4-field PII leak on <code>SE180412</code>; Part B separates the three contexts onto three <code>node:sqlite</code> tables (<code>lnd_borrowers</code>, <code>iot_occupants</code>, <code>ai_consumers</code>); Part C runs a <strong>simulated, in-process JSON serialization (no real network)</strong> to illustrate how public DTO contracts stay clean when you switch the client adapter. <em>Important caveat:</em> Part C does <strong>not</strong> prove you can extract a microservice with zero extra work — a real network split still requires handling latency, timeouts, partial failure, retries, and idempotency (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-1-dong-bo-bat-dong-bo">Lesson 10.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-3-anti-pattern">Lesson 10.3</a>).</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-6-3-bounded-context/01-god-user-vs-bounded-contexts.ts</span>
<span class="tok-comment">// Part A: Shared GodUser collides on status and leaks foreign fields</span>
godBefore.status = 'SUSPENDED';
godBefore.statusReason = 'LENDING_DAMAGED_PROBE_HOLD';
<span class="tok-comment">// Midnight AI job assumes status belongs to AI throttling:</span>
for (const u of godDb.values()) {
  if (u.aiTokensUsedToday &gt;= u.aiDailyTokenLimit) {
    u.aiTokensUsedToday = 0;
    u.status = 'ACTIVE';
    u.statusReason = 'AI_DAILY_QUOTA_RESET';
  }
}

<span class="tok-comment">// Part B: 3 Bounded Contexts own separate tables (lnd_*, iot_*, ai_*)</span>
lending.suspendForDamage('SE180412', 350000, 'LENDING_DAMAGED_PROBE_HOLD');
const resetCount = aiAssistant.runMidnightQuotaReset(); <span class="tok-comment">// touches ONLY ai_consumers</span>
const aiDto = aiAssistant.getQuotaPublicDto('SE180412'); <span class="tok-comment">// minimal public contract</span>

<span class="tok-comment">// Part C: Simulated in-process JSON contract (NO real network, no timeout/retry)</span>
const monoSummary = composeStudentSummary(
  'SE180412', new InProcessAiClient(aiAssistant), 'IN_PROCESS_MODULAR_MONOLITH'
);
const simulatedJsonSummary = composeStudentSummary(
  'SE180412',
  new SimulatedJsonAiClient((reqJson) =&gt; {
    const { studentRefId } = JSON.parse(reqJson) as { studentRefId: string };
    return JSON.stringify(aiAssistant.getQuotaPublicDto(studentRefId));
  }),
  'SIMULATED_JSON_BOUNDARY_NO_NETWORK'
);</code></pre>

<p><strong>How to read the output:</strong> compare <code>borrowAllowed=true</code> and <code>leakedForeignFields=4</code> in Part A (shared model bug) against <code>borrowAllowed=false</code> and <code>leaked=0</code> in Part B (3 isolated contexts); in Part C, look at the <code>[Parity]</code> line for the simulated in-process JSON boundary.</p>

<pre><code class="language-bash">node chay/swarch-6-3-bounded-context/01-god-user-vs-bounded-contexts.ts</code></pre>
<div class="out">=== PART A: SHARED GOD MODEL (1 TABLE / 1 CLASS FOR ALL CONTEXTS) ===
[GodModel] Lending suspended SE180412 -&gt; status=SUSPENDED | reason=LENDING_DAMAGED_PROBE_HOLD | fine=350000
[GodModel] AI midnight quota reset ran -&gt; status=ACTIVE | reason=AI_DAILY_QUOTA_RESET
[GodModel] Lending checkout check for SE180412 -&gt; borrowAllowed=true (BREACH: safety hold silently erased!)
[GodModel] AI endpoint serialized GodUser -&gt; leakedForeignFields=4 (safetyClearance, unpaidFineVnd, badgeRfidUid, emergencyContactPhone)

=== PART B: 3 BOUNDED CONTEXTS (EXPLICIT SEMANTIC &amp; DATA BOUNDARIES) ===
[BC:Lending] Suspended SE180412 -&gt; {"studentRefId":"SE180412","borrowingStatus":"SUSPENDED","unpaidFineVnd":350000}
[BC:AiAssistant] Midnight reset updated=1 -&gt; dto={"studentRefId":"SE180412","quotaStatus":"AVAILABLE","remainingTokens":50000,"modelTier":"FAST_STUDY_TIER"}
[BC:Lending] Checkout check -&gt; borrowAllowed=false | error=BORROWING_BLOCKED(SE180412): LENDING_DAMAGED_PROBE_HOLD (fine=350000 VND, clearance=NONE)
[BC:IoTSafety] Evacuation roster ROOM-B204 -&gt; count=1 | ids=SE180412
[BC:AiAssistant] Public DTO foreign fields leaked=0

=== PART C: SIMULATED IN-PROCESS JSON CONTRACT (NO REAL NETWORK) ===
[Mode 1] {"studentRefId":"SE180412","borrowingStatus":"SUSPENDED","inRoom":"ROOM-B204","aiRemainingTokens":50000,"callMode":"IN_PROCESS_MODULAR_MONOLITH"}
[Mode 2] {"studentRefId":"SE180412","borrowingStatus":"SUSPENDED","inRoom":"ROOM-B204","aiRemainingTokens":50000,"callMode":"SIMULATED_JSON_BOUNDARY_NO_NETWORK"}
[Parity] Same domain rules &amp; public DTO across in-process vs. simulated JSON boundary: true</div>

<p>Read those three sections side by side: in Part A, the AI midnight job silently flipped <code>borrowAllowed=true</code> and leaked 4 foreign fields. In Part B, resetting AI tokens left <code>Lending</code> strictly <code>SUSPENDED</code> (<code>borrowAllowed=false</code>), kept <code>SE180412</code> visible on <code>IoTSafety</code>’s physical evacuation roster for <code>ROOM-B204</code>, and leaked <code>0</code> foreign fields. In Part C, serializing <code>AiAssistant</code>’s public DTO through a simulated in-process JSON boundary keeps the domain rules and DTO parity intact (remember: real network extraction still requires adding timeouts, retries, partial-failure handling, and idempotency in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-1-dong-bo-bat-dong-bo">Lesson 10.1</a>).</p>

<h4>Demo 2 — Static Bounded Context &amp; Single-Team Ownership Auditor (CI Fitness Function)</h4>
<p>Boundaries that live only in slides rot within two sprints. <code>chay/swarch-6-3-bounded-context/02-bc-boundary-auditor.ts</code> scans two fixture trees (<code>fixtures/bad-contexts/</code> vs. <code>fixtures/clean-contexts/</code>) and automatically enforces four hard rules: (1) <strong>exact single-team ownership</strong> in <code>context-manifest.json</code>, (2) <strong>ban on <code>shared/</code> God models</strong>, (3) <strong>only <code>public-api.ts</code> may be imported across contexts</strong>, and (4) <strong>no cross-context SQL table prefix access</strong>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Core checks in chay/swarch-6-3-bounded-context/02-bc-boundary-auditor.ts</span>
<span class="tok-comment">// Rule 1: Exactly ONE owning team per Bounded Context</span>
if (!Array.isArray(manifest.ownerTeams) || manifest.ownerTeams.length !== 1) {
  violations.push({
    rule: 'AMBIGUOUS_TEAM_OWNERSHIP',
    context: ctxName,
    file: &#96;contexts/&#36;{ctxName}/context-manifest.json&#96;,
    detail: &#96;expected exactly 1 owning team, found &#36;{manifest.ownerTeams.length} (&#36;{manifest.ownerTeams.join(', ')})&#96;,
  });
}
<span class="tok-comment">// Rule 2-5: Ban shared/ imports, ban non-public-api.ts cross-context imports,</span>
<span class="tok-comment">// and scan SQL statements (FROM/JOIN/INTO/UPDATE) against tablePrefix ownership</span></code></pre>

<p><strong>How to read the output:</strong> check <code>Verdict: FAIL | violations=5</code> on the broken fixture (each violated rule name appears inside brackets <code>[...]</code> at the start of the line) and compare it with <code>Verdict: PASS | violations=0</code> on the clean fixture.</p>

<pre><code class="language-bash">node chay/swarch-6-3-bounded-context/02-bc-boundary-auditor.ts</code></pre>
<div class="out">--- Audit: fixtures/bad-contexts (contexts=3, files=3) ---
  [AMBIGUOUS_TEAM_OWNERSHIP] contexts/lending/context-manifest.json -&gt; expected exactly 1 owning team, found 2 (squad-lab-core, squad-campus-ops)
  [CROSS_CONTEXT_INTERNAL_IMPORT] contexts/ai-assistant/domain/QuotaGuard.ts -&gt; imports internal file "contexts/lending/domain/Borrower.ts" (only contexts/lending/public-api.ts is allowed)
  [SHARED_GOD_MODEL_IMPORT] contexts/ai-assistant/domain/QuotaGuard.ts -&gt; imports shared model "shared/GodUser.ts" instead of a context-local model
  [CROSS_CONTEXT_SQL_ACCESS] contexts/ai-assistant/domain/QuotaGuard.ts -&gt; accesses table "iot_occupants" owned by context "iot-safety" (prefix "iot_")
  [SHARED_GOD_MODEL_IMPORT] contexts/lending/domain/Borrower.ts -&gt; imports shared model "shared/GodUser.ts" instead of a context-local model
Verdict: FAIL | violations=5

--- Audit: fixtures/clean-contexts (contexts=3, files=4) ---
Verdict: PASS | violations=0</div>

<h4>Demo 3 — Running the Bounded Context Fitness Suite in CI (<code>node:test</code>)</h4>
<p>Wire the isolation invariants and the static auditor straight into your CI pipeline with Node’s built-in test runner (<code>03-bounded-context-fitness.test.ts</code>). If any teammate imports <code>shared/GodUser.ts</code>, queries <code>iot_occupants</code> from <code>ai-assistant</code>, or lists two squads as co-owners of <code>lending</code>, the pull request turns red immediately.</p>

<p><strong>How to read the output:</strong> verify that all 6 test lines begin with <code>✔</code> and the final summary reports <code>pass 6</code> and <code>fail 0</code>.</p>

<pre><code class="language-bash">node --test chay/swarch-6-3-bounded-context/03-bounded-context-fitness.test.ts</code></pre>
<div class="out">✔ 1. AI midnight quota reset never mutates Lending suspension state (0.866458ms)
✔ 2. Lending suspension never removes student from IoT physical evacuation roster (0.518708ms)
✔ 3. AI Assistant public contract exposes zero foreign PII or Lending fields (0.20875ms)
✔ 4. Public DTO contract stays consistent across in-process vs. simulated JSON serialization (0.609417ms)
✔ 5. Static boundary auditor flags all violations in fixtures/bad-contexts (2.474583ms)
✔ 6. Static boundary auditor passes fixtures/clean-contexts with 0 violations (1.33525ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 96.726708</div>

<h3>6. On the Spring Boot 3.x and Java 21 side</h3>
<p>In Java / Spring Boot projects (such as enterprise backends at FPT Software), Bounded Contexts map cleanly to <strong>immutable Java 21 <code>record</code> / <code>sealed interface</code> models</strong> per context (see also <a href="/courses/spring-boot/learn?lessonSlug=sb-moc-2">Spring Boot · Project Milestone 2</a>) plus <strong>Spring Modulith</strong> package boundaries inside one deployable JAR.</p>

<p><strong>Demo 4 (runs live on OpenJDK 21):</strong> <code>chay/swarch-6-3-bounded-context/04-JavaBoundedContextDemo.java</code> proves the exact same three-model isolation and single-team ownership validation in pure Java 21:</p>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/swarch-6-3-bounded-context/04-JavaBoundedContextDemo.java</span>
sealed interface LendingStatus permits LendingStatus.Eligible, LendingStatus.Suspended {
    record Eligible() implements LendingStatus {}
    record Suspended(String reason, int unpaidFineVnd) implements LendingStatus {}
}

record Borrower(String studentRefId, LendingStatus status, String safetyClearance) {
    boolean canBorrowHighVoltage() {
        return status instanceof LendingStatus.Eligible &amp;&amp; "HIGH_VOLTAGE".equals(safetyClearance);
    }
}

record OnSiteOccupant(String studentRefId, String badgeRfidUid, String roomId) {}
record AiConsumer(String studentRefId, String quotaStatus, int tokensUsedToday, int dailyLimit) {
    AiConsumer resetMidnightQuota() {
        return new AiConsumer(studentRefId, "AVAILABLE", 0, dailyLimit);
    }
}</code></pre>

<p><strong>How to read the output:</strong> look for <code>canBorrowHighVoltage=false</code> (confirming <code>Lending</code> stays suspended after the AI reset) and the final line <code>verdict=VIOLATION(shared-ownership)</code> flagging two teams co-owning one context.</p>

<pre><code class="language-bash">/opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home/bin/java chay/swarch-6-3-bounded-context/04-JavaBoundedContextDemo.java</code></pre>
<div class="out">[Java21:AiAssistant] after midnight reset -&gt; quotaStatus=AVAILABLE | tokensUsed=0
[Java21:Lending] canBorrowHighVoltage=false | status=Suspended[reason=LENDING_DAMAGED_PROBE_HOLD, unpaidFineVnd=350000]
[Java21:IoTSafety] evacuationRoster room=ROOM-B204 | studentRefId=SE180412
[Java21:Ownership] context=lending | prefix=lnd_ | teams=1 | verdict=OK
[Java21:Ownership] context=iot-safety | prefix=iot_ | teams=1 | verdict=OK
[Java21:Ownership] context=ai-assistant | prefix=ai_ | teams=1 | verdict=OK
[Java21:Ownership] context=bad-shared-lending | prefix=lnd_ | teams=2 | verdict=VIOLATION(shared-ownership)</div>

<p><strong>Spring Boot 3.x + Spring Modulith package enforcement (illustrative — not executed in this sandbox because Maven/Spring Modulith packages are not installed here; the equivalent boundary verification ran live in Demo 2 and Demo 4 above):</strong> In a real Spring Boot Modular Monolith, each Bounded Context gets its own top-level package, its own JPA <code>@Entity</code> mapped to its own table prefix (never sharing one <code>@Entity User</code>), and a <code>package-info.java</code> checked by <code>ApplicationModules.of(...).verify()</code>.</p>

<p>Notice the <code>"lending::contracts"</code> syntax in <code>allowedDependencies</code>: it follows the <code>module::namedInterface</code> form — meaning <code>aiassistant</code> may only access the sub-package marked with <code>@NamedInterface("contracts")</code> inside <code>lending</code>, while everything inside <code>lending.internal</code> stays hidden and fails the test if imported.</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative only (requires Spring Boot 3.x + org.springframework.modulith)</span>
<span class="tok-comment">// 1) Expose ONLY the contracts sub-package of Lending as a named public interface:</span>
<span class="tok-comment">// src/main/java/com/labflow/lending/contracts/package-info.java</span>
@org.springframework.modulith.NamedInterface("contracts")
package com.labflow.lending.contracts;

<span class="tok-comment">// 2) Allow AiAssistant to depend ONLY on "lending::contracts" (module::namedInterface):</span>
<span class="tok-comment">// src/main/java/com/labflow/aiassistant/package-info.java</span>
@org.springframework.modulith.ApplicationModule(
    displayName = "AI Lab Assistant Bounded Context",
    allowedDependencies = { "lending::contracts" }
)
package com.labflow.aiassistant;

<span class="tok-comment">// 3) Separate JPA entities per Bounded Context — NO shared @Entity User!</span>
<span class="tok-comment">// com.labflow.lending.internal.BorrowerJpaEntity       -&gt; @Table(name = "lnd_borrowers")</span>
<span class="tok-comment">// com.labflow.iotsafety.internal.OccupantJpaEntity     -&gt; @Table(name = "iot_occupants")</span>
<span class="tok-comment">// com.labflow.aiassistant.internal.AiConsumerJpaEntity -&gt; @Table(name = "ai_consumers")</span>

<span class="tok-comment">// 4) Verify boundaries automatically in JUnit / CI:</span>
<span class="tok-comment">// src/test/java/com/labflow/BoundedContextModularityTest.java</span>
class BoundedContextModularityTest {
    @org.junit.jupiter.api.Test
    void verifyBoundedContextBoundaries() {
        org.springframework.modulith.core.ApplicationModules
            .of(LabFlowApplication.class)
            .verify();
    }
}</code></pre>

<table>
  <thead>
    <tr>
      <th>Bounded Context Wall</th>
      <th>Node.js / TypeScript Equivalent</th>
      <th>Spring Boot 3.x / Java 21 Equivalent</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Context package / folder</strong></td>
      <td><code>contexts/lending/</code>, <code>contexts/iot-safety/</code>, <code>contexts/ai-assistant/</code></td>
      <td>Top-level packages <code>com.labflow.lending</code>, <code>.iotsafety</code>, <code>.aiassistant</code></td>
    </tr>
    <tr>
      <td><strong>Public contract vs. internals</strong></td>
      <td>Only <code>public-api.ts</code> exported; <code>domain/</code> &amp; <code>infra/</code> guarded by CI auditor</td>
      <td>Root package / <code>@NamedInterface("contracts")</code> public; <code>.internal.*</code> hidden</td>
    </tr>
    <tr>
      <td><strong>Separate data models</strong></td>
      <td>Distinct TS types + table prefixes (<code>lnd_</code>, <code>iot_</code>, <code>ai_</code>) or Prisma multi-schema</td>
      <td>Separate JPA <code>@Entity</code> classes + <code>@Table(name = "lnd_...")</code> / DB schemas</td>
    </tr>
    <tr>
      <td><strong>Automated CI verification</strong></td>
      <td><code>02-bc-boundary-auditor.ts</code> + <code>node --test</code> (Demo 2 &amp; 3)</td>
      <td><code>ApplicationModules.of(...).verify()</code> + ArchUnit (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>)</td>
    </tr>
  </tbody>
</table>

<h3>7. Architectural trade-offs &amp; ADR-0038 for LabFlow AI</h3>
<p>Bounded Contexts are powerful, not free. Every boundary you draw trades simplicity of querying across data for clarity of domain modeling and team autonomy:</p>

<table>
  <thead>
    <tr>
      <th>What you GAIN</th>
      <th>What you PAY</th>
      <th>When NOT to split aggressively</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Zero semantic collision (<code>SUSPENDED</code> vs. <code>THROTTLED</code> stay independent); smaller, cleaner domain models; zero cross-context PII leakage; clean single-team ownership; painless future microservice extraction.</td>
      <td>More small DTO/model files to maintain; no cross-context SQL <code>JOIN</code> (must compose dashboards via BFF or read models); extra effort keeping CI boundary checks and cross-context synchronization clean.</td>
      <td>A tiny single-purpose CRUD app with 1–2 developers where terms never collide; an early throwaway prototype where you do not understand the domain language yet (wait until linguistic friction appears before slicing!).</td>
    </tr>
  </tbody>
</table>

<p><strong>Complete copy-ready MADR for LabFlow AI — <code>ADR-0038</code></strong> (continuing directly from <code>ADR-0036</code> in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lesson 6.1</a> and <code>ADR-0037</code> in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Lesson 6.2</a>; full file saved at <code>chay/swarch-6-3-bounded-context/ADR-0038-labflow-bounded-contexts-and-deployment-decoupling.md</code>):</p>

<pre><code class="language-text"># ADR-0038: LabFlow AI Bounded Contexts, Single-Team Ownership, and Decoupling from Microservices
- Status: Accepted | Date: 2026-12-06 | Extends: ADR-0020, ADR-0025, ADR-0036, ADR-0037

## Context
ADR-0037 classified LabFlow AI's 8 subdomains. Sharing one User/Student table across
Lending, IoT Safety, and AI Assistant risks status-column collisions (safety bypass)
and PII leaks; meanwhile, splitting into 4 microservices on Day 1 overloads a 5-student
team and single 6 GB VPS.

## Decision
1. Define 4 Logical Bounded Contexts inside 1 Modular Monolith for Phase 1–2:
   - LabSchedulingAndLending (Core: lab-scheduling-and-lending) -&gt; prefix lnd_* | owner: squad-lab-core
   - IoTSafetyAndTelemetry   (Core: iot-safety-and-telemetry)   -&gt; prefix iot_* | owner: squad-iot-safety
   - AiLabAssistant          (Core: ai-lab-assistant)           -&gt; prefix ai_*  | owner: squad-ai-platform
   - CampusOperations        (2 Supporting -&gt; 1 BC: catalog + tickets) -&gt; prefix ops_* | owner: squad-campus-ops
   (3 Generic subdomains stay wrapped behind Ports + Sandboxes per ADR-0037.)
2. Ban shared ORM/domain God models; link entities across BCs strictly by opaque
   studentRefId / assetRefId and explicit public-api.ts contracts.
3. Enforce 1 BC = at most 1 owning team via context-manifest.json + CODEOWNERS + CI guard.
4. Extract any BC to a standalone microservice ONLY when ADR-0025 triggers fire.

## Rejected Options
- Option A: Single Canonical Data Model (1 shared User table) -&gt; rejected (status collision + PII leak).
- Option B: 1 Microservice per BC from Day 1 -&gt; rejected (premature distributed-system tax).
- Option C: 1 BC per DB table -&gt; rejected (fragments cohesive invariants into chatty nano-contexts).

## Consequences
+ Safe domain isolation, clean team autonomy, single-VPS deployability, easy future extraction.
- Multi-context dashboards require BFF/API composition; requires strict CI discipline.</code></pre>

<h3>8. How real companies do this at work</h3>
<ul>
  <li><strong>Turning "1 BC = 1 Team" into Git automation via <code>.github/CODEOWNERS</code>:</strong> In real engineering teams (both product startups and large outsourcing squads at FPT Software), team ownership of Bounded Contexts is encoded straight into GitHub/GitLab so any PR touching a context’s internals requires its single owning squad to approve:
<pre><code class="language-text">contexts/lending/**      @org/squad-lab-core
contexts/iot-safety/**   @org/squad-iot-safety
contexts/ai-assistant/** @org/squad-ai-platform</code></pre>
  </li>
  <li><strong>Monorepo workspaces &amp; PostgreSQL schemas:</strong> Node.js teams often pair Bounded Contexts with pnpm/Nx/Turborepo workspace packages (<code>@labflow/lending</code> exposing only <code>src/public-api.ts</code> via <code>package.json</code> <code>exports</code>) and separate PostgreSQL schemas (<code>lnd</code>, <code>iot</code>, <code>ai</code>) with distinct DB roles so an accidental query in <code>ai</code> fails with <code>permission denied for schema lnd</code>.</li>
  <li><strong>Negotiating with a PM or outsourcing client who asks "Just add 3 columns to <code>users</code>, it’s faster!":</strong> Never argue with abstract DDD theory ("Eric Evans says so!"). Speak in <strong>risk, blast radius</strong> (how much of the system breaks when one bug hits), and <strong>sprint velocity</strong>: <em>"Adding AI quota columns to the same table as lab safety suspensions means any migration or midnight quota job bug can accidentally unlock a suspended student — and two sub-teams will clash on every Prisma migration. Creating a 4-column <code>ai_consumers</code> table takes 15 extra minutes today and eliminates that entire blast radius."</em></li>
  <li><strong>OJT / Internship survival tip:</strong> During Week 1 on any existing codebase, inspect the biggest tables (<code>users</code>, <code>orders</code>, <code>products</code>) and look for columns that are <code>NULL</code> in half the rows or named <code>extra_status_2</code>. Those are hidden Bounded Contexts screaming to be recognized before you accidentally break another team’s feature.</li>
</ul>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] "What is a Bounded Context in DDD? Give a concrete example where one real-world concept needs two different models."</strong>
    <ul>
      <li><em>Strong answer:</em> A Bounded Context is an explicit boundary within which a domain model and its Ubiquitous Language have one consistent meaning. For example, in a university lab system, the same student <code>SE180412</code> is a <code>Borrower</code> (safety clearance, unpaid fines, borrowing status) in the Lending context, but an <code>AiConsumer</code> (daily token limit, model tier, quota status) in the AI Assistant context — linked only by <code>studentRefId</code>.</li>
      <li><em>Likely follow-up ("Why?"):</em> "Why not put all those columns into one <code>users</code> table to follow DRY?" → Explain that DRY applies within one context; merging distinct business concepts creates semantic collisions (e.g., an AI reset overwriting a safety suspension) and leaks foreign fields.</li>
      <li><em>Common mistake:</em> Describing Bounded Contexts as frontend pages, REST controllers, or database layers.</li>
    </ul>
  </li>
  <li><strong>[Fresher / 1–2 years] "Is a Bounded Context the same thing as a Microservice? Why or why not?"</strong>
    <ul>
      <li><em>Strong answer:</em> No. A Bounded Context is a <strong>logical / semantic boundary</strong> (model validity, language, data ownership, team ownership), whereas a Microservice is a <strong>physical deployment boundary</strong> (separate process, network hop, independent scaling). Multiple Bounded Contexts can — and usually should at first — run cleanly inside a single Modular Monolith, and one large Bounded Context can even span multiple deployables (e.g., an ingest worker + API).</li>
      <li><em>Likely follow-up:</em> "If all 4 Bounded Contexts run inside one Express or Spring Boot process, how do you stop developers from turning it back into spaghetti?" → Separate table prefixes/schemas, strict <code>public-api.ts</code> / Spring Modulith contracts, <code>CODEOWNERS</code>, and automated CI import/SQL fitness guards.</li>
      <li><em>Common mistake:</em> Saying "A microservice is just a small Bounded Context" or claiming you need Docker/Kubernetes/Kafka to apply DDD.</li>
    </ul>
  </li>
  <li><strong>[Mid / Senior 3+ years] "Suppose our monolith has a bloated <code>users</code> table with dozens of columns shared by several feature areas, causing weekly migration conflicts and a recent accidental-unban bug. How do you fix this without a 6-month rewrite?"</strong>
    <ul>
      <li><em>Strong answer:</em> Do not do a Big Bang microservices rewrite. First, identify the linguistic boundaries and assign single-team ownership via <code>CODEOWNERS</code>. Second, freeze new columns on the God table: new context-specific state (e.g., AI quotas, IoT room occupancy) goes into context-owned tables (<code>ai_consumers</code>, <code>iot_occupants</code>) keyed by <code>studentRefId</code>. Third, introduce explicit public read/write contracts and a CI fitness guard that prevents new cross-context internal imports or SQL access, then migrate legacy columns out context-by-context using the <strong>Strangler Fig</strong> approach (replacing parts of a legacy system step-by-step alongside the running code — covered in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Lesson 10.4</a>, no need to master it now).</li>
      <li><em>Likely follow-up:</em> "How do you render a profile page that needs data from all 3 contexts without a SQL <code>JOIN</code>?" → Compose public DTOs in a BFF (<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-2-gateway-bff">Lesson 10.2</a>) or maintain an eventually consistent CQRS read projection (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Lesson 9.4</a>).</li>
      <li><em>Common mistake:</em> Immediately proposing to split into 4 microservices and 4 databases before untangling the logical model boundaries.</li>
    </ul>
  </li>
  <li><strong>[Senior / Tech Lead] "How do you know if you drew your Bounded Context boundaries too small (over-splitting) or too large (under-splitting)?"</strong>
    <ul>
      <li><em>Strong answer:</em> Look at two empirical signals. <strong>Too large (under-splitting):</strong> multiple squads constantly edit the same internal model, PRs collide, and terms have overloaded meanings ("status means 3 things"). <strong>Too small (over-splitting):</strong> one simple business action constantly has to coordinate across 3–4 contexts in lockstep (chatty calls or frequent distributed transactions), meaning a single cohesive invariant was sliced in half.</li>
      <li><em>Likely follow-up:</em> "Does 1 Subdomain always equal 1 Bounded Context?" → No — e.g., grouping two simple Supporting subdomains into one <code>CampusOperations</code> context avoids over-splitting until complexity genuinely diverges.</li>
      <li><em>Common mistake:</em> Treating context boundaries as permanent architecture carved in stone instead of evolving them as domain insight grows.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/swarch-6-3-bounded-context/01-god-user-vs-bounded-contexts.ts</code> and observe how Part A’s <code>GodUser</code> lets the AI midnight job erase <code>LENDING_DAMAGED_PROBE_HOLD</code>, while Part B keeps <code>borrowAllowed=false</code> and <code>leakedForeignFields=0</code>.</li>
  <li>Open <code>chay/swarch-6-3-bounded-context/fixtures/bad-contexts/</code> and run <code>node chay/swarch-6-3-bounded-context/02-bc-boundary-auditor.ts</code>. Inspect all 5 violations printed across <code>AMBIGUOUS_TEAM_OWNERSHIP</code>, <code>SHARED_GOD_MODEL_IMPORT</code>, <code>CROSS_CONTEXT_INTERNAL_IMPORT</code>, and <code>CROSS_CONTEXT_SQL_ACCESS</code>.</li>
  <li>Create your own fourth context folder inside a temporary copy of <code>fixtures/clean-contexts/contexts/campus-ops/</code> (matching <code>CampusOperations</code> in <code>ADR-0038</code>) with a valid <code>context-manifest.json</code> (1 owning team <code>squad-campus-ops</code>, <code>tablePrefix: "ops_"</code>) and a <code>public-api.ts</code>. Deliberately introduce one violation (e.g., querying <code>lnd_borrowers</code>), run the auditor to watch it fail, then fix it so it passes.</li>
  <li>Run <code>node --test chay/swarch-6-3-bounded-context/03-bounded-context-fitness.test.ts</code> and (if JDK 21 is installed) <code>04-JavaBoundedContextDemo.java</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>03-bounded-context-fitness.test.ts</code> reports <code>tests 6, pass 6, fail 0</code>, and your modified auditor run fails on your planted violation and passes (<code>Verdict: PASS | violations=0</code>) once fixed.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Bounded Context</span><span class="v">An explicit boundary in the Solution Space within which one domain model and its Ubiquitous Language are consistent and valid.</span></div>
  <div class="kv"><span class="k">Canonical Data Model</span><span class="v">An anti-pattern in DDD where one giant shared entity/table (like <code>GodUser</code>) tries to serve every business context at once.</span></div>
  <div class="kv"><span class="k">Correlation Key</span><span class="v">An opaque identifier (such as <code>studentRefId = "SE180412"</code>) used to connect representations of the same real-world entity across separate Bounded Contexts without sharing domain models.</span></div>
  <div class="kv"><span class="k">Linguistic Boundary</span><span class="v">The border where a business word’s definition stops applying and changes meaning in a neighboring context.</span></div>
  <div class="kv"><span class="k">Single-Team Ownership</span><span class="v">The organizational rule that each Bounded Context is owned by at most one team so invariants and vocabulary do not drift under competing sprints.</span></div>
  <div class="kv"><span class="k">Logical vs. Physical Boundary</span><span class="v">Logical boundaries (Bounded Contexts) isolate models and language; physical boundaries (Microservices/processes) isolate runtime scaling and deployment.</span></div>
  <div class="kv"><span class="k">CODEOWNERS</span><span class="v">A repository file mapping context directories to their single owning team so pull requests automatically require owner approval.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A <strong>Bounded Context</strong> defines the explicit boundary where one domain model and its Ubiquitous Language are valid — the same real-world student <code>SE180412</code> is modeled separately as <code>Borrower</code>, <code>OnSiteOccupant</code>, and <code>AiConsumer</code>.</li>
  <li>Subdomains (Problem Space) and Bounded Contexts (Solution Space) do not have to be 1-to-1: LabFlow AI maps each Core subdomain 1-to-1 while grouping two lightweight Supporting subdomains into one <code>CampusOperations</code> context (<code>ADR-0038</code>).</li>
  <li>Sharing a single <code>GodUser</code> table across contexts violates semantic isolation and causes real bugs — including semantic state collisions leading to business-rule bypasses (an AI quota reset erasing a lab safety suspension) and PII over-exposure.</li>
  <li>A real Bounded Context enforces four walls: <strong>linguistic clarity</strong>, <strong>public contracts</strong>, <strong>exclusive data ownership</strong>, and <strong>single-team ownership</strong> (1 BC = at most 1 owning team).</li>
  <li><strong>Bounded Context ≠ Microservice:</strong> logical boundaries live happily inside a Modular Monolith (as on <code>cuongthai.com</code>, or Shopify’s component-based modular monolith) and only become separate network services when real scaling or team triggers hit.</li>
  <li>Next up in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4</a>: once you have drawn your Bounded Contexts, how do you map the relationships and translation layers (Anti-Corruption Layer, Open Host, Published Language) between them?</li>
</ul>

<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler &amp; James Lewis — Microservices (and Bounded Contexts)</span><span class="lc-sub">Classic reference explaining how DDD Bounded Contexts relate to service boundaries and decentralized data ownership.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith — Official Project Documentation</span><span class="lc-sub">Shows how to structure and verify logical Bounded Contexts inside a single Spring Boot Modular Monolith before splitting into microservices.</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Team Topologies — Organizing Teams Around Domain Boundaries</span><span class="lc-sub">Reference framework by Matthew Skelton and Manuel Pais connecting team cognitive load and ownership to software boundaries.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith</span><span class="lc-sub">Real-world engineering case study on enforcing strict domain component boundaries inside a monolith.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (ADR Hub)</span><span class="lc-sub">Templates and practices for documenting Bounded Context boundaries and deployment choices like ADR-0038.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Official reference for native TypeScript stripping, built-in <code>node:sqlite</code>, and <code>node:test</code> used in all runnable demos of this lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.3 · Domain-Driven Design chiến lược</span>
<h2>Bounded context: ranh giới tường minh nơi một mô hình miền có hiệu lực</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1</a> bạn đã thấy vì sao cùng một từ lại mang nhiều nghĩa khác nhau tuỳ phòng ban, còn ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Bài 6.2</a> bạn đã chia <em>Không gian bài toán (Problem Space)</em> thành Miền con Cốt lõi (Core), Hỗ trợ (Supporting) và Chung (Generic). Bây giờ ta bước sang <strong>Không gian giải pháp (Solution Space)</strong>: bạn đặt vạch ranh giới ở đâu quanh một mô hình phần mềm để từ vựng, bất biến nghiệp vụ, bảng dữ liệu và đội phụ trách luôn rành mạch — mà <em>không</em> cần tách mù quáng ra hàng loạt microservice ngay từ ngày đầu? Ranh giới đó chính là <strong>Bounded Context (Ngữ cảnh giới hạn)</strong>.</p>

<div class="callout ok"><p>↪ <strong>Đã học trên nền tảng ở</strong> (nhắc nhanh nền tảng — bài này không giảng lại định nghĩa nhập môn):</p>
<ul>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 · Bài 7.2 — Kiến trúc hiện đại: clean architecture, DDD &amp; microservices</a>: đã giới thiệu gọn một dòng khái niệm Bounded Context (chia domain lớn thành các mô hình độc lập có ranh giới rõ), nhắc Định luật Conway và nguyên tắc <em>monolith-first</em>.</li>
  <li><a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">Dự án một mình 5 vai · Bài 5.2 — Modular Monolith làm đúng</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js · Bài 18.4 — Khối nguyên hay tách dịch vụ</a>: đã trình bày nguyên tắc ranh giới module ở mức mã nguồn và thời điểm nên giữ một đơn vị triển khai.</li>
</ul>
<p>Trong bài này ta đi sâu hoàn toàn vào <strong>thiết kế Bounded Context thực chiến</strong>: mô hình hoá một con người thật ngoài đời (sinh viên <code>SE180412</code> trong LabFlow AI) thành ba mô hình miền tách biệt thay cho một bảng <code>GodUser</code> dùng chung, ánh xạ Miền con sang Bounded Context (không phải lúc nào cũng 1–1), dựng đủ bốn bức tường ngôn ngữ–mã–dữ liệu–<strong>quyền sở hữu một đội</strong>, minh hoạ bằng mã chạy thật Node.js/TypeScript và Java 21 rằng <strong>Bounded Context ≠ Microservice</strong>, bóc trần lỗi va chạm trạng thái xuyên ngữ cảnh, và chốt kiến trúc cho LabFlow AI trong <strong>ADR-0038</strong>.</p></div>

<h3>1. Một khái niệm, nhiều mô hình — vì sao "một mô hình chung cho cả công ty" luôn mục ruỗng</h3>
<p>Gần như mọi lập trình viên backend mới vào nghề đều có cùng phản xạ ở ngày đầu dựng dự án: mở <code>prisma/schema.prisma</code> hoặc <code>src/models/User.ts</code> rồi tạo <strong>duy nhất một bảng <code>User</code> / <code>Student</code></strong> nhét đủ mọi cột mà mọi tính năng có thể cần. Một tình huống giả định rất hay gặp ngoài đời là chỉ sau vài tháng, bảng đó phình tới hàng chục cột với phần lớn giá trị toàn <code>NULL</code>, nhiều nhóm dev tranh nhau sửa migration mỗi sprint, và một pha va chạm âm thầm ở cột <code>status</code> làm hỏng luật nghiệp vụ ngoài production.</p>

<p><strong>Liên tưởng đời thường — Chữ "đơn" trong trường đại học:</strong> Bạn bước vào ba phòng khác nhau trong trường và hỏi xin một tờ "đơn":</p>
<ul>
  <li>Ở <strong>Phòng Đào tạo</strong>, đó là <em>Đơn xin bảo lưu / học lại</em> (có MSSV, học kỳ, chữ ký cố vấn học tập, hạn duyệt).</li>
  <li>Ở <strong>Phòng Kế toán</strong>, đó là <em>Hoá đơn học phí</em> (có mã hoá đơn, số tiền VND, mã giao dịch ngân hàng, trạng thái đã đóng/chưa đóng).</li>
  <li>Ở <strong>Căn tin</strong>, đó là <em>Đơn đặt cơm trưa</em> (có tên món, ghi chú ít cay, giờ lấy).</li>
</ul>
<p>Cả ba đều gọi là "đơn" — và cả ba đều gắn với cùng một sinh viên — nhưng chẳng ai gộp cả ba thành một tờ giấy khổng lồ hàng chục ô trống để cô bán cơm phải bỏ qua hàng loạt ô học vụ và kế toán mới bán được một suất cơm. Mỗi phòng đặt ra một ranh giới rõ ràng nơi mẫu đơn của riêng họ <strong>có hiệu lực, gọn gàng và không bao giờ hiểu nhầm</strong>.</p>

<p>Trong cuốn <em>Domain-Driven Design</em> (2003) của Eric Evans, ranh giới đó trong phần mềm được gọi là <strong>Bounded Context (Ngữ cảnh giới hạn)</strong>: một ranh giới tường minh mà bên trong nó, một <strong>Mô hình miền (Domain Model)</strong> và bộ <strong>Ngôn ngữ chung (Ubiquitous Language</strong> — <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1</a>) có một nghĩa duy nhất, nhất quán và có hiệu lực. Bước qua vạch ranh giới, chính đối tượng ngoài đời thực ấy lại được mô hình hoá <em>khác đi</em> vì câu hỏi nghiệp vụ, bất biến và vòng đời đã đổi.</p>

<p><strong>Không gian bài toán (Subdomain) vs. Không gian giải pháp (Bounded Context):</strong> Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Bài 6.2</a> bạn đã phân loại các <em>Miền con (Subdomain)</em> của LabFlow AI — tức những lát cắt của bản thân công việc kinh doanh. Còn <em>Bounded Context</em> là cách bạn vẽ ranh giới mô hình phần mềm để giải bài toán đó. Người mới hay tưởng hai thứ luôn khớp 1–1, nhưng ngoài thực tế có tới ba kiểu ánh xạ hợp lệ:</p>

<table>
  <thead>
    <tr>
      <th>Kiểu ánh xạ</th>
      <th>Khi nào xảy ra ngoài thực tế</th>
      <th>Ví dụ cụ thể</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1 Subdomain → 1 Bounded Context</strong> <em>(mục tiêu lý tưởng cho Core)</em></td>
      <td>Hệ thống xây mới gọn gàng hoặc miền cốt lõi đã được tái cấu trúc để ngôn ngữ, mô hình và đội ngũ khớp nhau.</td>
      <td>Miền con cốt lõi <code>lab-scheduling-and-lending</code> của LabFlow AI ánh xạ thẳng sang Bounded Context <code>LabSchedulingAndLending</code>.</td>
    </tr>
    <tr>
      <td><strong>N Subdomain → 1 Bounded Context</strong> <em>(gom thực dụng hoặc thực tế hệ cũ)</em></td>
      <td>Gom hai miền Hỗ trợ (Supporting) nhỏ, ít phức tạp vào một ngữ cảnh để đỡ tốn chi phí quản trị — hoặc hệ thống ERP cũ gộp Nhân sự + Tính lương + Chấm công thành một mô hình lớn.</td>
      <td>Trong <strong>ADR-0038</strong> ở dưới, LabFlow gom hai miền con Hỗ trợ nhẹ (<code>lab-catalog-and-announcements</code> + <code>maintenance-ticketing</code>) vào một ngữ cảnh <code>CampusOperations</code> cho Giai đoạn 1–2.</td>
    </tr>
    <tr>
      <td><strong>1 Subdomain → N Bounded Context</strong> <em>(chủ động tách sâu)</em></td>
      <td>Một mảng nghiệp vụ lớn chứa hai vòng đời hoặc hai nhóm kỹ thuật dùng hai mô hình quá khác nhau.</td>
      <td>Miền con <code>Đơn hàng (Order Management)</code> trong thương mại điện tử tách thành ngữ cảnh <code>Sales &amp; Ordering</code> (chốt giỏ hàng, tính giá đặt đơn) và ngữ cảnh <code>Fulfillment &amp; Shipping</code> (lấy hàng tại kho, đóng gói, giao vận).</td>
    </tr>
  </tbody>
</table>

<p><strong>Áp vào LabFlow AI — Sinh viên <code>SE180412</code> qua ba Bounded Context:</strong> Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1</a> bạn đã phân rã chiếc máy hiện sóng thành bốn nghĩa. Giờ hãy nhìn vào một con người thật: sinh viên <code>SE180412</code> (Nguyễn Minh Quân) đi qua ba Bounded Context cốt lõi của LabFlow AI. Mỗi ngữ cảnh chỉ giữ <em>đúng</em> các thuộc tính và bất biến có hiệu lực bên trong bức tường của mình, nối với nhau duy nhất bằng một <strong>Khoá tương quan (Correlation Key)</strong> dạng mã định danh trung tính (<code>studentRefId = "SE180412"</code>):</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Ngữ cảnh LabSchedulingAndLending → Mô hình: <code>Borrower</code> (sở hữu <code>lnd_borrowers</code>)</div>
      <div class="lz-nsub"><strong>Thuộc tính có hiệu lực:</strong> <code>studentRefId</code>, <code>borrowingStatus</code> (<code>ELIGIBLE | SUSPENDED</code>), <code>holdReason</code>, <code>safetyClearance</code> (<code>NONE | HIGH_VOLTAGE</code>), <code>unpaidFineVnd</code>.<br><strong>Bất biến bảo vệ:</strong> Sinh viên đang bị <code>SUSPENDED</code> (đình chỉ mượn) hoặc mất chứng chỉ <code>HIGH_VOLTAGE</code> tuyệt đối không được mượn đầu đo điện áp cao. Không hề biết và không cần biết mã thẻ RFID hay hạn mức token AI.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Ngữ cảnh IoTSafetyAndTelemetry → Mô hình: <code>OnSiteOccupant</code> (sở hữu <code>iot_occupants</code>)</div>
      <div class="lz-nsub"><strong>Thuộc tính có hiệu lực:</strong> <code>studentRefId</code>, <code>badgeRfidUid</code>, <code>currentRoomId</code>, <code>emergencyContactPhone</code>.<br><strong>Bất biến bảo vệ:</strong> Khi cảm biến khí gas hoặc điện áp báo động ở phòng <code>ROOM-B204</code>, danh sách sơ tán phải báo đúng mọi người đang có mặt vật lý trong phòng — kể cả khi sinh viên đó đang bị cấm mượn thiết bị!</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Ngữ cảnh AiLabAssistant → Mô hình: <code>AiConsumer</code> (sở hữu <code>ai_consumers</code>)</div>
      <div class="lz-nsub"><strong>Thuộc tính có hiệu lực:</strong> <code>studentRefId</code>, <code>quotaStatus</code> (<code>AVAILABLE | THROTTLED</code>), <code>tokensUsedToday</code>, <code>dailyTokenLimit</code>, <code>modelTier</code>.<br><strong>Bất biến bảo vệ:</strong> Siết trần token hằng ngày cho từng sinh viên và tự đặt lại lúc nửa đêm mà không bao giờ đụng tới tiền phạt mượn đồ hay làm lộ số điện thoại khẩn cấp / mã thẻ RFID.</div>
    </div>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Hiểu máy móc nguyên tắc DRY (Don’t Repeat Yourself — đừng lặp lại) rồi dựng Mô hình Dữ liệu Chuẩn hoá Chung (Canonical Data Model: <code>packages/shared/GodUser.ts</code>).</strong> Nhiều bạn thấy trường <code>studentRefId</code> xuất hiện ở cả ba mô hình thì khó chịu, bèn gom hết vào một class <code>User</code> chung đặt trong thư mục <code>shared/</code> để mọi nơi import. Đó là nhầm lẫn giữa <em>lặp mã máy móc</em> và <em>lặp tri thức nghiệp vụ</em>. <code>Borrower</code>, <code>OnSiteOccupant</code> và <code>AiConsumer</code> <strong>KHÔNG phải bản sao trùng nhau</strong> — chúng là ba khái niệm nghiệp vụ khác hẳn nhau, chỉ chung một mã tham chiếu. Nhồi cả ba vào một entity chung sẽ trói chặt lịch phát hành của các đội với nhau và biến mỗi lần đổi schema thành nút cổ chai toàn công ty.</p></div>

<h3>2. Ranh giới ngôn ngữ, ranh giới dữ liệu và ranh giới đội</h3>
<p>Theo định nghĩa gốc của Eric Evans (2003), <strong>Bounded Context</strong> là <strong>ranh giới ngữ nghĩa</strong> — ranh giới hiệu lực của một mô hình miền và bộ Ngôn ngữ chung của nó. Điều này làm Bounded Context khác hẳn với <code>module</code>, <code>package</code> hay thư mục vốn chỉ là đơn vị tổ chức mã nguồn: nhiều module mã có thể nằm chung trong một Bounded Context, ngược lại việc tạo hai thư mục <code>contexts/lending/</code> và <code>contexts/ai-assistant/</code> nhưng cả hai vẫn ghi chung một bảng Prisma <code>users</code> và dùng lẫn từ vựng thì <strong>không hề là Bounded Context</strong> — bạn chỉ đang dán nhãn đẹp lên một khối rối (Big Ball of Mud).</p>

<p><strong>Quy tắc cốt lõi — đừng chia sẻ mô hình miền qua biên, hãy dịch tại biên (và tính tới chi phí dịch):</strong> Vì hai ngữ cảnh kế nhau mô hình hoá cùng một khái niệm theo hai góc nhìn khác nhau, mọi dữ liệu bước qua ranh giới đều phải được <strong>dịch (translate)</strong> sang một gói DTO hợp đồng công khai tối giản hoặc sự kiện miền (domain event) thay vì truyền thẳng entity nội bộ. Việc dịch tại biên <strong>có chi phí thật</strong> (thêm mã ánh xạ, thêm kiểm thử hợp đồng và bảo trì phiên bản schema), nên bạn chỉ nên vẽ thêm ranh giới khi lợi ích tách ngữ nghĩa lớn hơn chi phí dịch đó. Các mẫu dịch mô hình cụ thể (như Lớp chống hỏng ACL, Dịch vụ mở Open Host, Ngôn ngữ công bố Published Language) sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4</a>.</p>

<p>Một Bounded Context đúng nghĩa phải đứng trên <strong>bốn bức tường kiên cố</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Tường ngôn ngữ</span><span class="lz-v">Một Ngôn ngữ chung duy nhất bên trong ranh giới (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1</a>). <code>SUSPENDED</code> bên Lending là treo quyền mượn vì làm hỏng thiết bị; <code>THROTTLED</code> bên AI Assistant là hết trần token ngày. Không ngữ cảnh nào được "mượn ké" cột trạng thái của ngữ cảnh khác.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Tường mã &amp; Hợp đồng</span><span class="lz-v">Các lớp miền nội bộ và repository được đóng kín. Ngữ cảnh khác chỉ được gọi qua cửa công khai <code>public-api.ts</code> hoặc lắng nghe sự kiện miền công bố — và được máy kiểm tự động trên CI (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>). Cách hai ngữ cảnh đàm phán và dịch mô hình qua lại (Đối tác, Khách–Nhà cung cấp, Lớp chống hỏng ACL, Dịch vụ mở, Ngôn ngữ công bố) sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4</a> — hiện tại bạn chưa cần nhớ hết các mẫu đó, chỉ cần nắm rằng mọi dữ liệu đi qua biên đều phải đi qua một cửa dịch tường minh.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Tường sở hữu dữ liệu</span><span class="lz-v">Mỗi ngữ cảnh sở hữu độc quyền các bảng hoặc schema của mình (<code>lnd_*</code>, <code>iot_*</code>, <code>ai_*</code>). Tuyệt đối cấm ngữ cảnh khác chạy <code>JOIN</code>, <code>UPDATE</code> hay <code>SELECT</code> trực tiếp vào bảng của ngữ cảnh bên cạnh.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Tường sở hữu đội ngũ</span><span class="lz-v"><strong>Quy tắc vàng: 1 Bounded Context = tối đa 1 đội sở hữu.</strong> Một đội nhỏ (như nhóm đồ án SWP391 5 sinh viên) có thể cùng phụ trách vài Bounded Context, nhưng <em>tuyệt đối không</em> giao hai đội cạnh tranh nhau cùng sửa ruột một Bounded Context.</span></div>
</div>

<p><strong>Vì sao ranh giới đội lại quyết định sống còn (nhìn trước Định luật Conway):</strong> Từ năm 1968, Melvin Conway đã chỉ ra rằng tổ chức thường thiết kế ra những hệ thống phần mềm sao chép lại đúng cấu trúc giao tiếp của chính họ — ta sẽ đào sâu quy luật này cùng cuốn <em>Team Topologies</em> (Skelton &amp; Pais, 2019) ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Bài 12.1</a>. Khi hai đội cùng làm chủ một Bounded Context, mọi Pull Request đều phải chờ hai bên thương lượng, từ vựng âm thầm trôi nghĩa ("mình tưởng <code>active</code> là đã đóng học phí kỳ này!"), và tải nhận thức (cognitive load) phình to vì lập trình viên phải nhớ luật nghiệp vụ của hai phòng ban cùng lúc. Gắn <strong>1 Bounded Context với đúng 1 đội sở hữu</strong> (hoặc 1 cặp phụ trách rõ ràng trong đồ án sinh viên) biến ranh giới kiến trúc thành tốc độ làm việc thật sự.</p>

<p><strong>Bốn dấu hiệu thực tế giúp bạn tìm đúng chỗ đặt vạch ranh giới Bounded Context:</strong></p>
<ol>
  <li><strong>Ma sát ngôn ngữ (Linguistic friction):</strong> Hai nhóm nghiệp vụ tranh cãi mãi về định nghĩa của một từ (<em>Trạng thái</em>, <em>Thiết bị</em>, <em>Ca học</em>, <em>Người dùng</em>). Cuộc cãi vã đó chính là biển báo chỉ thẳng vào một ranh giới Bounded Context ẩn.</li>
  <li><strong>Nhịp thay đổi khác nhau (Different rates of change):</strong> Quy định an toàn phòng lab đổi theo học kỳ; trần token AI và định tuyến model đổi hằng tuần theo bảng giá LLM; danh mục toà nhà/phòng học gần như đứng yên cả năm. Những thứ đổi theo nhịp khác hẳn nhau không nên nhốt chung một mô hình.</li>
  <li><strong>Yêu cầu nhất quán và tải khác nhau:</strong> Mượn phòng/thiết bị cần giao dịch ACID chặt để không hai sinh viên nào đặt trùng một máy hiện sóng lúc 9 giờ sáng; IoT nhận dòng dữ liệu cảm biến tần suất cao; Trợ lý AI cần giới hạn câu hỏi theo phút và chốt trần chi phí theo ngày.</li>
  <li><strong>Nhóm chủ sở hữu nghiệp vụ khác nhau:</strong> Kỹ thuật viên phòng lab giữ luật mượn trả; cán bộ an toàn giữ danh sách sơ tán; đội nền tảng giữ trần chi phí AI. <em>(Sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Bài 6.5</a>, kỹ thuật EventStorming sẽ cho bạn một buổi họp dán giấy nhớ trực quan để tìm ra đúng các ranh giới này cùng người làm nghiệp vụ chỉ trong hai giờ.)</em></li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chia Bounded Context theo tầng kỹ thuật hoặc để hai đội "đồng sở hữu" một ngữ cảnh.</strong> Đặt tên "Ngữ cảnh Frontend / Ngữ cảnh Backend / Ngữ cảnh Database" <strong>không phải</strong> DDD — đó là các tầng kỹ thuật nằm ngang (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Bài 3.1</a>). Tương tự, việc ghi cả <code>squad-lab-core</code> lẫn <code>squad-campus-ops</code> làm đồng sở hữu <code>contexts/lending</code> chắc chắn sẽ làm vỡ bất biến vì mỗi nhóm tối ưu mô hình chung theo mục tiêu sprint riêng. Demo 2 phía dưới tự động bắt lỗi đồng sở hữu ngay trên CI qua mã <code>AMBIGUOUS_TEAM_OWNERSHIP</code>.</p></div>

<h3>3. Bounded Context ≠ Microservice — tách bạch ranh giới logic khỏi ranh giới triển khai vật lý</h3>
<p>Đây là ngộ nhận tốn tiền và tốn công nhất trong giới backend hiện nay: <em>"Bọn mình vừa phân tích DDD ra 4 Bounded Context, vậy ngày mai phải dựng 4 container Docker, 4 cơ sở dữ liệu PostgreSQL, 1 API Gateway và 1 cụm Kafka!"</em> <strong>Sai hoàn toàn.</strong></p>

<p><strong>Liên tưởng đời thường — Chia phòng trong một căn hộ vs. Mua nhiều căn nhà ở các con phố khác nhau:</strong> Một căn hộ tử tế luôn có phòng bếp, phòng ngủ và nhà vệ sinh ngăn bằng tường gạch và cửa khoá riêng — chẳng ai nấu canh trong nhà vệ sinh. Những bức tường ngăn phòng đó chính là <strong>Bounded Context</strong> (ranh giới logic về công năng và vệ sinh). Còn việc mua ba mảnh đất trên ba con phố khác nhau rồi mỗi lần muốn uống cốc nước lại phải dắt xe chạy sang nhà bếp ở phố bên cạnh mới là <strong>Microservices</strong> (ranh giới triển khai vật lý). Bạn hoàn toàn không cần ba địa chỉ nhà khác nhau mới được phép xây tường ngăn phòng!</p>

<p><strong>Bounded Context</strong> là <strong>ranh giới logic / ngữ nghĩa</strong> (nơi mô hình, ngôn ngữ và quyền sở hữu đội có hiệu lực). <strong>Microservice</strong> là <strong>ranh giới triển khai vật lý / runtime</strong> (một tiến trình hệ điều hành chạy độc lập, nói chuyện qua mạng). Hai khái niệm nằm trên hai trục độc lập. Cùng một bộ 3–4 Bounded Context có thể triển khai hợp lệ theo <strong>bốn kiểu vật lý khác nhau</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Kiểu triển khai vật lý</th>
      <th>Tỉ lệ (BC → Tiến trình)</th>
      <th>Khi nào là lựa chọn đúng</th>
      <th>Áp dụng cho LabFlow AI / Thực tế</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Modular Monolith</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>)</td>
      <td><code>N BC → 1 Tiến trình</code></td>
      <td>Đội nhỏ tới vừa, ranh giới miền đang hoàn thiện, chạy trên một VPS hoặc ngân sách gọn, cần dev cục bộ nhanh và không tốn độ trễ mạng.</td>
      <td><strong>LabFlow AI Giai đoạn 1–2 (ADR-0038)</strong> và chính <strong>cuongthai.com</strong> hiện tại: 4 BC logic trong 1 tiến trình Express/Spring Boot, tách tiền tố bảng và kiểm biên bằng CI.</td>
    </tr>
    <tr>
      <td><strong>Dựa trên dịch vụ (Service-Based)</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Bài 4.1</a>)</td>
      <td><code>2–3 BC Hỗ trợ → 1 Dịch vụ</code></td>
      <td>Các miền Core cần tách riêng, còn vài miền Supporting nhỏ gom chung vào một dịch vụ quản trị gọn nhẹ.</td>
      <td>Triển khai <code>CampusOperations</code> (danh mục + phiếu bảo trì) chung một dịch vụ quản trị trong khi tách riêng luồng nhận cảm biến IoT.</td>
    </tr>
    <tr>
      <td><strong>1 BC → 1 Microservice</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2</a>)</td>
      <td><code>1 BC → 1 Tiến trình</code></td>
      <td>Nhiều đội tự chủ cần phát hành độc lập, đã có bằng chứng nghẽn tải riêng hoặc cần cô lập lỗi nghiêm ngặt (đạt ngưỡng kích hoạt ở <code>ADR-0025</code>).</td>
      <td>Chỉ tách riêng <code>AiLabAssistant</code> về sau nếu lưu lượng gọi LLM hoặc stream đòi hỏi mở rộng và phát hành độc lập.</td>
    </tr>
    <tr>
      <td><strong>1 BC lớn → Nhiều tiến trình</strong></td>
      <td><code>1 BC → M Tiến trình</code></td>
      <td>Cùng một ngôn ngữ và một đội nhưng có hai dạng tải runtime trái ngược hẳn nhau (ví dụ worker nuốt dữ liệu tần suất cao vs. Web API).</td>
      <td><code>IoTSafetyAndTelemetry</code> chạy riêng một worker nhận cảm biến MQTT cạnh một Web API cảnh báo sơ tán, cả hai dùng chung một mô hình <code>OnSiteOccupant</code>.</td>
    </tr>
  </tbody>
</table>

<p><strong>Tiến hoá mà không phải đập đi viết lại từ đầu:</strong> Khi bạn dựng ranh giới Bounded Context thật nghiêm bên trong Modular Monolith trước, chuyện tách một ngữ cảnh ra thành microservice về sau giúp giữ nguyên phần lõi luật nghiệp vụ thay vì phải đại phẫu viết lại sáu tháng — dù vậy, tách ra chạy qua mạng thật vẫn cần bổ sung lớp xử lý độ trễ, timeout, retry, lỗi một phần (partial failure) và tính luỹ đẳng (idempotency) ở tầng tích hợp (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-1-dong-bo-bat-dong-bo">Bài 10.1</a>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Vẽ các BC logic</span><span class="lz-d">Tách mô hình, từ vựng và tiền tố bảng (<code>lnd_</code>, <code>iot_</code>, <code>ai_</code>) theo đúng khái niệm nghiệp vụ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chạy trong 1 khối</span><span class="lz-d">Triển khai dạng Modular Monolith: không có chặng mạng thừa, 1 pipeline CI, debug dễ trên một VPS.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Khoá biên bằng CI</span><span class="lz-d">Chặn tự động import chéo nội bộ, chặn dùng mô hình God chung và chặn SQL chéo tiền tố ở mọi PR.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chỉ tách khi có số</span><span class="lz-d">Khi đụng ngưỡng tải/đội thật (<code>ADR-0025</code>), nhấc đúng <em>một</em> BC ra sau ranh giới mạng: lõi nghiệp vụ được giữ nguyên trong khi bạn bổ sung timeout, retry và xử lý lỗi một phần.</span></div>
</div>

<p><strong>Bằng chứng thực tế ngoài ngành — ranh giới logic luôn đi trước bước nhảy qua mạng:</strong></p>
<ul>
  <li><strong>Shopify (2019 — <em>Deconstructing the Monolith</em>):</strong> Blog kỹ thuật chính thức của Shopify mô tả cách họ tổ chức khối nguyên khối thành một modular monolith theo các <em>components</em> (thành phần có ranh giới rõ ràng) để giữ năng suất lập trình viên mà không phải tách thành hàng loạt microservice. <em>(Theo cách diễn giải DDD của bài học này, việc tổ chức modular monolith theo các component nghiệp vụ đó phản ánh rất gần tư duy tách ranh giới logic trước khi phân tán vật lý.)</em></li>
  <li><strong>Segment (2018 — <em>Goodbye Microservices</em>):</strong> Đội kỹ thuật Segment công bố lý do họ gom hàng chục dịch vụ đích (destination services) nhỏ lẻ quay về một dịch vụ duy nhất khi chi phí vận hành vượt xa lợi ích tách tiến trình.</li>
  <li><strong>Amazon Prime Video (2023):</strong> Blog kỹ thuật của đội Prime Video cho biết họ đã chuyển một dịch vụ giám sát âm thanh/video từ kiến trúc phân tán (microservices/serverless) về một khối chạy chung tiến trình và báo cáo giảm hơn 90% chi phí hạ tầng cho riêng luồng đó. <em>(Lưu ý: đây là báo cáo của chính đội Prime Video cho một điểm nghẽn xử lý media cụ thể — không khái quát thành "microservices lúc nào cũng dở", nhưng là minh chứng sống động rằng cấu trúc triển khai vật lý là bài toán tối ưu runtime, hoàn toàn tách biệt với Bounded Context logic.)</em></li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đánh đồng "1 Bảng CSDL = 1 Bounded Context" hoặc "1 Bounded Context = 1 Microservice".</strong> Dựng mỗi bảng một microservice (<code>student-service</code>, <code>room-service</code>, <code>fine-service</code>, <code>badge-service</code>) chỉ tạo ra các vỏ bọc CRUD rỗng ruột phải gọi mạng năm chặng chỉ để cho mượn một máy hiện sóng — đúng khuôn mẫu cơn ác mộng <strong>Distributed Monolith (Nguyên khối phân tán)</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-3-anti-pattern">Bài 10.3</a>). Một Bounded Context gom các <em>bất biến gắn kết với nhau</em> (thường gồm 3–10 bảng cùng đổi theo một ngôn ngữ), và chỉ tách ra tiến trình vật lý riêng khi có bằng chứng tải hoặc tổ chức đòi hỏi.</p></div>

<p><strong>Cẩn thận cả thái cực ngược lại — "God Bounded Context" và việc tiến hoá ranh giới:</strong> Giữ cả một miền khổng lồ trong duy nhất một Bounded Context phình to (God BC) cũng hại không kém việc tách vụn: nhiều đội liên tục giẫm chân nhau trên cùng một mô hình và từ ngữ bị chồng chéo nghĩa. Quan trọng hơn, những ranh giới vẽ ra khi mới hiểu miền còn nông rất dễ đặt sai chỗ — hãy coi Bounded Context là ranh giới <em>tiến hoá</em>, sẵn sàng gom lại nếu quá vụn hoặc tách dần nếu phình quá lớn (xem chi tiết ở mục "Nếu… thì sao?" ngay bên dưới).</p>

<h3>4. "Nếu… thì sao?", thực tế trên cuongthai.com và Góc sự cố &amp; lợi dụng lỗi</h3>
<p>Trước khi gõ mã, hãy thử sức trực giác kiến trúc của bạn với ba tình huống "Nếu… thì sao?" cực kỳ hay gặp trong buổi review thiết kế:</p>
<ul>
  <li><strong>Nếu một màn hình Dashboard của LabFlow cần hiển thị đồng thời danh sách đồ đang mượn (<code>Lending</code>), phòng lab đang check-in (<code>IoT Safety</code>) và số token AI còn lại (<code>AiAssistant</code>) thì sao?</strong> Tuyệt đối <em>không</em> gộp ba mô hình lại thành bảng <code>GodUser</code>! Giữ ba ngữ cảnh tách biệt và ghép ba gói DTO công khai nhỏ gọn ở lớp ngoài cùng bằng <strong>BFF</strong> (<em>Backend-for-Frontend</em> — một lớp gộp dữ liệu riêng cho từng giao diện web/app) / <strong>API Composition</strong> (lớp gọi API của nhiều ngữ cảnh rồi ghép kết quả lại — hai kỹ thuật này sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-2-gateway-bff">Bài 10.2</a>, bây giờ bạn chưa cần hiểu sâu), hoặc dựng một <strong>mô hình đọc riêng theo CQRS</strong> (tách riêng một bảng chỉ-đọc dựng sẵn cho màn hình báo cáo thay vì truy vấn trực tiếp bảng ghi — sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Bài 9.4</a>, hiện tại chỉ cần nắm ý tưởng), đối chiếu chỉ bằng <code>studentRefId</code>. Demo 1 Phần C minh hoạ mô phỏng cách ghép các DTO công khai này trong cùng một tiến trình (chưa có máy chủ HTTP BFF thật).</li>
  <li><strong>Nếu <code>IoTSafety</code> phát hiện sự cố hồ quang điện nguy hiểm và cần <code>Lending</code> thu hồi ngay chứng chỉ an toàn của sinh viên thì sao?</strong> Cấm <code>IoTSafety</code> chạy thẳng <code>UPDATE lnd_borrowers</code>! Thay vào đó, <code>IoTSafety</code> phát ra một sự kiện miền tường minh (<code>SafetyIncidentRecorded</code>), còn <code>Lending</code> tự cập nhật bảng <code>lnd_borrowers</code> theo đúng luật nghiệp vụ của mình (cách vẽ quan hệ tích hợp học ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4</a>, phát sự kiện học ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Bài 7.4</a>).</li>
  <li><strong>Nếu ranh giới vẽ ban đầu bị sai — tách quá nhỏ hoặc gom quá lớn (God BC) thì sao?</strong> Hãy xác định ngay từ đầu rằng ranh giới đặt lúc hiểu miền còn nông sẽ cần điều chỉnh khi đội hiểu sâu hơn! Nếu <em>quá nhỏ</em> (tính năng nào cũng phải sửa đồng thời 2–3 ngữ cảnh hoặc gọi chéo dày đặc), hãy gộp lại — trong Modular Monolith chỉ mất một buổi chiều, còn gộp hai microservice có hai CSDL riêng có thể mất cả mấy tháng. Ngược lại, nếu một ngữ cảnh phình <em>quá lớn</em> thành God BC (nhiều đội xung đột PR trên cùng một mô hình, một từ mang nhiều nghĩa chồng chéo), hãy tách dần ngay khi đường đứt gãy ngôn ngữ đã lộ rõ.</li>
</ul>

<div class="note-ct"><p><strong>Minh chứng production thật trên chính <code>cuongthai.com</code> (Bounded Context ≠ Microservice trên 1 VPS 6 GB RAM):</strong> <code>cuongthai.com</code> vận hành một container backend Express + TypeScript duy nhất cùng Next.js, PostgreSQL (qua Prisma) và Redis trên <strong>một VPS 6 GB RAM</strong> sau Cloudflare và nginx (ảnh Docker được build ở máy nhà 12 nhân / 31 GB để tránh bị hệ điều hành giết hết RAM <code>exit 137</code>). Vậy mà bên trong đúng một đơn vị triển khai đó lại tồn tại các <strong>Bounded Context logic rành mạch</strong> với mô hình người dùng khác hẳn nhau:</p>
<ul>
  <li><strong>Ngữ cảnh Học tập &amp; Bảng tin (Learning &amp; Feed):</strong> mô hình hoá khoá học, bài học và bài viết người dùng.</li>
  <li><strong>Ngữ cảnh CT Work:</strong> quản lý dự án nơi agent AI là một thành viên nhận việc bằng <strong><code>lease</code> (thuê việc có hạn) + <code>heartbeat</code> (nhịp tim)</strong> được bộ quét kiểm tra mỗi 60 giây (hết hạn ⇒ gắn cờ <code>Blocked</code> + báo người phụ trách). Ngữ nghĩa thuê việc/nhịp tim chỉ có hiệu lực trong CT Work — nhét nó vào bảng bài học sẽ làm hỏng cả hai bên.</li>
  <li><strong>Ngữ cảnh Cổng AI (AI Gateway):</strong> phân model theo <strong>việc</strong> (không theo module), siết trần token theo người/ngày và trần tiền theo ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả), chống spam đếm theo <strong>câu hỏi (request)</strong> chứ không đếm vòng gọi tool, và xoay dự phòng qua 3 cổng kèm cầu dao nghỉ 10 phút khi gặp 401/403 (dò sống lại mỗi 30 giây).</li>
</ul>
<p>Tách ba ngữ cảnh ấy thành ba microservice Docker riêng trên một VPS 6 GB RAM sẽ đốt sạch bộ nhớ, làm phức tạp hoá deploy (hãy nhớ hai sự cố đua deploy thật ngày 03/07/2026 và 06/07/2026) và thêm chặng mạng vô ích — trong khi giữ chúng làm ba Bounded Context logic rõ ràng bên trong một tiến trình vừa sạch mô hình vừa không tốn thêm đồng hạ tầng nào.</p></div>

<div class="callout danger"><p><strong>Góc sự cố &amp; lợi dụng lỗi — Va chạm ngữ nghĩa trạng thái dẫn tới vượt rào nghiệp vụ và Rò rỉ dữ liệu cá nhân (PII) qua mô hình <code>GodUser</code> dùng chung:</strong></p>
<ul>
  <li><strong>Sự cố 1 — Tự động mở khoá nhầm (Va chạm ngữ nghĩa trạng thái / Lỗi toàn vẹn nghiệp vụ):</strong> Giả sử <code>Lending</code> khoá sinh viên <code>SE180412</code> trên bảng <code>users</code> chung (<code>status = 'SUSPENDED'</code>) vì làm hỏng đầu đo điện áp cao và bị thu hồi chứng chỉ an toàn. Tới nửa đêm, cron job đặt lại hạn mức AI của <code>AiAssistant</code> chạy câu <code>SET status = 'ACTIVE' WHERE ai_tokens_used &gt;= ai_daily_limit</code>. Vì hai ngữ cảnh xài chung một cột <code>status</code>, lệnh reset token AI <strong>âm thầm ghi đè lệnh đình chỉ an toàn phòng lab</strong> — đây là lỗi va chạm ngữ nghĩa trạng thái (broken business logic / lỗi toàn vẹn dữ liệu). Nghiêm trọng hơn, sinh viên bị đình chỉ có thể cố ý đốt hết token AI để kích hoạt job reset nửa đêm, vô tình mở khoá chính mình.</li>
  <li><strong>Sự cố 2 — Rò rỉ dữ liệu nhạy cảm chéo ngữ cảnh:</strong> Khi API hoặc bộ ghi log prompt của <code>AiAssistant</code> trả thẳng đối tượng <code>GodUser</code> chung, các trường nhạy cảm thuộc ngữ cảnh khác (<code>badgeRfidUid</code>, <code>emergencyContactPhone</code>, <code>unpaidFineVnd</code>, <code>safetyClearance</code>) bị đẩy thẳng ra response JSON hoặc log của cổng LLM bên ngoài.</li>
  <li><strong>Cách phòng nhiều lớp:</strong> (1) Tách mô hình miền riêng cho từng Bounded Context (<code>Borrower</code>, <code>OnSiteOccupant</code>, <code>AiConsumer</code>) kèm tiền tố bảng hoặc schema PostgreSQL riêng; (2) chỉ trả DTO hợp đồng công khai tối giản (gói dữ liệu chỉ chứa đúng vài trường được phép gửi ra ngoài) ở cửa ngữ cảnh; (3) gắn bộ kiểm tĩnh biên ngữ cảnh trong CI (script tự động quét mã nguồn trước khi gộp PR) để cấm mô hình God dùng chung, cấm import nội bộ chéo ngữ cảnh và cấm SQL chéo tiền tố (minh hoạ chạy thật ngay ở Demo 1–3 dưới đây).</li>
</ul></div>

<h3>5. Chạy thử từng bước trên máy bạn (Node.js &amp; TypeScript)</h3>
<p>Toàn bộ mã mẫu nằm sẵn trong <code>chay/swarch-6-3-bounded-context/</code> và chạy thẳng bằng Node.js (không cần <code>npm install</code>, không cần dựng máy chủ ngoài). <em>Lưu ý phiên bản cho người học dùng Node 22 LTS:</em> Node chạy thẳng tệp <code>.ts</code> mặc định từ bản 23.6 và 22.18 (bản Node 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types</code>); mô-đun tích hợp <code>node:sqlite</code> (<code>DatabaseSync</code>) chạy không cần cờ từ Node 22.13 / 23.4. Mọi output phía dưới được đo và chép nguyên văn trên máy soạn (<code>macOS arm64, Node v26.8.1</code>) — thời gian chạy trên máy bạn sẽ khác đôi chút.</p>

<h4>Demo 1 — Va chạm trạng thái ở <code>GodUser</code> vs. 3 Bounded Context tách biệt + Hợp đồng JSON mô phỏng</h4>
<p>Mở và chạy <code>chay/swarch-6-3-bounded-context/01-god-user-vs-bounded-contexts.ts</code>. Phần A tái hiện đúng lỗi va chạm cột <code>status</code> và rò rỉ 4 trường ngoại lai trên <code>SE180412</code>; Phần B tách ba ngữ cảnh lên ba bảng <code>node:sqlite</code> riêng (<code>lnd_borrowers</code>, <code>iot_occupants</code>, <code>ai_consumers</code>); Phần C chạy <strong>mô phỏng tuần tự hoá JSON ngay trong một tiến trình (không qua mạng thật)</strong> để minh hoạ rằng hợp đồng DTO công khai vẫn sạch khi thay bộ chuyển đổi phía gọi. <em>Lưu ý quan trọng:</em> Phần C <strong>không</strong> chứng minh rằng tách microservice thật là "không sửa dòng nào" — khi tách qua mạng thật, bạn vẫn phải xử lý thêm độ trễ mạng, timeout, lỗi một phần (partial failure), retry và tính luỹ đẳng (idempotency) — các chủ đề này sẽ học ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-1-dong-bo-bat-dong-bo">Bài 10.1</a> / <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-3-anti-pattern">Bài 10.3</a>.</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-6-3-bounded-context/01-god-user-vs-bounded-contexts.ts</span>
<span class="tok-comment">// Phần A: GodUser dùng chung bị đè cột status và lộ trường ngoại lai</span>
godBefore.status = 'SUSPENDED';
godBefore.statusReason = 'LENDING_DAMAGED_PROBE_HOLD';
<span class="tok-comment">// Job AI lúc nửa đêm tưởng status là trạng thái bóp hạn mức AI:</span>
for (const u of godDb.values()) {
  if (u.aiTokensUsedToday &gt;= u.aiDailyTokenLimit) {
    u.aiTokensUsedToday = 0;
    u.status = 'ACTIVE';
    u.statusReason = 'AI_DAILY_QUOTA_RESET';
  }
}

<span class="tok-comment">// Phần B: 3 Bounded Context sở hữu 3 bảng riêng (lnd_*, iot_*, ai_*)</span>
lending.suspendForDamage('SE180412', 350000, 'LENDING_DAMAGED_PROBE_HOLD');
const resetCount = aiAssistant.runMidnightQuotaReset(); <span class="tok-comment">// chỉ chạm ai_consumers</span>
const aiDto = aiAssistant.getQuotaPublicDto('SE180412'); <span class="tok-comment">// hợp đồng công khai tối giản</span>

<span class="tok-comment">// Phần C: Mô phỏng tuần tự hoá JSON trong 1 tiến trình (KHÔNG qua mạng thật)</span>
const monoSummary = composeStudentSummary(
  'SE180412', new InProcessAiClient(aiAssistant), 'IN_PROCESS_MODULAR_MONOLITH'
);
const simulatedJsonSummary = composeStudentSummary(
  'SE180412',
  new SimulatedJsonAiClient((reqJson) =&gt; {
    const { studentRefId } = JSON.parse(reqJson) as { studentRefId: string };
    return JSON.stringify(aiAssistant.getQuotaPublicDto(studentRefId));
  }),
  'SIMULATED_JSON_BOUNDARY_NO_NETWORK'
);</code></pre>

<p><strong>Cách đọc output:</strong> đối chiếu dòng <code>borrowAllowed=true</code> và <code>leakedForeignFields=4</code> ở Phần A (lỗi dùng chung bảng) với <code>borrowAllowed=false</code> và <code>leaked=0</code> ở Phần B (3 BC tách biệt); sang Phần C, tìm dòng <code>[Parity]</code> để xem kết quả mô phỏng biên JSON ngay trong một tiến trình.</p>

<pre><code class="language-bash">node chay/swarch-6-3-bounded-context/01-god-user-vs-bounded-contexts.ts</code></pre>
<div class="out">=== PART A: SHARED GOD MODEL (1 TABLE / 1 CLASS FOR ALL CONTEXTS) ===
[GodModel] Lending suspended SE180412 -&gt; status=SUSPENDED | reason=LENDING_DAMAGED_PROBE_HOLD | fine=350000
[GodModel] AI midnight quota reset ran -&gt; status=ACTIVE | reason=AI_DAILY_QUOTA_RESET
[GodModel] Lending checkout check for SE180412 -&gt; borrowAllowed=true (BREACH: safety hold silently erased!)
[GodModel] AI endpoint serialized GodUser -&gt; leakedForeignFields=4 (safetyClearance, unpaidFineVnd, badgeRfidUid, emergencyContactPhone)

=== PART B: 3 BOUNDED CONTEXTS (EXPLICIT SEMANTIC &amp; DATA BOUNDARIES) ===
[BC:Lending] Suspended SE180412 -&gt; {"studentRefId":"SE180412","borrowingStatus":"SUSPENDED","unpaidFineVnd":350000}
[BC:AiAssistant] Midnight reset updated=1 -&gt; dto={"studentRefId":"SE180412","quotaStatus":"AVAILABLE","remainingTokens":50000,"modelTier":"FAST_STUDY_TIER"}
[BC:Lending] Checkout check -&gt; borrowAllowed=false | error=BORROWING_BLOCKED(SE180412): LENDING_DAMAGED_PROBE_HOLD (fine=350000 VND, clearance=NONE)
[BC:IoTSafety] Evacuation roster ROOM-B204 -&gt; count=1 | ids=SE180412
[BC:AiAssistant] Public DTO foreign fields leaked=0

=== PART C: SIMULATED IN-PROCESS JSON CONTRACT (NO REAL NETWORK) ===
[Mode 1] {"studentRefId":"SE180412","borrowingStatus":"SUSPENDED","inRoom":"ROOM-B204","aiRemainingTokens":50000,"callMode":"IN_PROCESS_MODULAR_MONOLITH"}
[Mode 2] {"studentRefId":"SE180412","borrowingStatus":"SUSPENDED","inRoom":"ROOM-B204","aiRemainingTokens":50000,"callMode":"SIMULATED_JSON_BOUNDARY_NO_NETWORK"}
[Parity] Same domain rules &amp; public DTO across in-process vs. simulated JSON boundary: true</div>

<p>Đọc đối chiếu cả ba phần: ở Phần A, job AI lúc nửa đêm đã âm thầm lật <code>borrowAllowed=true</code> và làm lộ 4 trường ngoại lai. Sang Phần B, việc đặt lại hạn mức AI vẫn giữ nguyên trạng thái <code>SUSPENDED</code> bên <code>Lending</code> (<code>borrowAllowed=false</code>), vẫn giữ tên <code>SE180412</code> trên danh sách sơ tán phòng <code>ROOM-B204</code> của <code>IoTSafety</code>, và làm lộ <code>0</code> trường ngoại lai. Ở Phần C, khi tuần tự hoá DTO công khai của <code>AiAssistant</code> qua biên JSON mô phỏng trong cùng tiến trình, quy tắc miền và cấu trúc DTO vẫn giữ nguyên <code>Parity = true</code> (nhớ rằng tách qua mạng thật vẫn cần thêm timeout, retry, xử lý lỗi một phần và idempotency ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-1-dong-bo-bat-dong-bo">Bài 10.1</a>).</p>

<h4>Demo 2 — Bộ kiểm tĩnh ranh giới Bounded Context &amp; quyền sở hữu một đội (CI Fitness Function)</h4>
<p>Ranh giới chỉ vẽ trên slide sẽ mục ruỗng sau hai sprint. Tệp <code>chay/swarch-6-3-bounded-context/02-bc-boundary-auditor.ts</code> quét hai cây mã mẫu (<code>fixtures/bad-contexts/</code> vs. <code>fixtures/clean-contexts/</code>) và tự động siết bốn luật cứng: (1) <strong>đúng 1 đội sở hữu</strong> trong <code>context-manifest.json</code>, (2) <strong>cấm import mô hình God từ <code>shared/</code></strong>, (3) <strong>chỉ cho phép import <code>public-api.ts</code> xuyên ngữ cảnh</strong>, và (4) <strong>cấm câu SQL chạm tiền tố bảng của ngữ cảnh khác</strong>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Kiểm tra cốt lõi trong chay/swarch-6-3-bounded-context/02-bc-boundary-auditor.ts</span>
<span class="tok-comment">// Luật 1: Đúng MỘT đội sở hữu cho mỗi Bounded Context</span>
if (!Array.isArray(manifest.ownerTeams) || manifest.ownerTeams.length !== 1) {
  violations.push({
    rule: 'AMBIGUOUS_TEAM_OWNERSHIP',
    context: ctxName,
    file: &#96;contexts/&#36;{ctxName}/context-manifest.json&#96;,
    detail: &#96;expected exactly 1 owning team, found &#36;{manifest.ownerTeams.length} (&#36;{manifest.ownerTeams.join(', ')})&#96;,
  });
}
<span class="tok-comment">// Luật 2-5: Cấm import shared/, cấm import tệp nội bộ khác public-api.ts xuyên BC,</span>
<span class="tok-comment">// và quét câu SQL (FROM/JOIN/INTO/UPDATE) đối chiếu chủ sở hữu tablePrefix</span></code></pre>

<p><strong>Cách đọc output:</strong> nhìn dòng <code>Verdict: FAIL | violations=5</code> ở thư mục mẫu lỗi (tên từng luật bị vi phạm nằm trong ngoặc vuông <code>[...]</code> ở đầu mỗi dòng) và đối chiếu với <code>Verdict: PASS | violations=0</code> ở thư mục mẫu sạch.</p>

<pre><code class="language-bash">node chay/swarch-6-3-bounded-context/02-bc-boundary-auditor.ts</code></pre>
<div class="out">--- Audit: fixtures/bad-contexts (contexts=3, files=3) ---
  [AMBIGUOUS_TEAM_OWNERSHIP] contexts/lending/context-manifest.json -&gt; expected exactly 1 owning team, found 2 (squad-lab-core, squad-campus-ops)
  [CROSS_CONTEXT_INTERNAL_IMPORT] contexts/ai-assistant/domain/QuotaGuard.ts -&gt; imports internal file "contexts/lending/domain/Borrower.ts" (only contexts/lending/public-api.ts is allowed)
  [SHARED_GOD_MODEL_IMPORT] contexts/ai-assistant/domain/QuotaGuard.ts -&gt; imports shared model "shared/GodUser.ts" instead of a context-local model
  [CROSS_CONTEXT_SQL_ACCESS] contexts/ai-assistant/domain/QuotaGuard.ts -&gt; accesses table "iot_occupants" owned by context "iot-safety" (prefix "iot_")
  [SHARED_GOD_MODEL_IMPORT] contexts/lending/domain/Borrower.ts -&gt; imports shared model "shared/GodUser.ts" instead of a context-local model
Verdict: FAIL | violations=5

--- Audit: fixtures/clean-contexts (contexts=3, files=4) ---
Verdict: PASS | violations=0</div>

<h4>Demo 3 — Gắn bộ kiểm kiến trúc Bounded Context vào CI bằng <code>node:test</code></h4>
<p>Gắn cả bất biến cách ly lẫn bộ quét tĩnh vào CI bằng bộ chạy test tích hợp sẵn của Node (<code>03-bounded-context-fitness.test.ts</code>). Bất kỳ thành viên nào import <code>shared/GodUser.ts</code>, truy vấn trộm <code>iot_occupants</code> từ <code>ai-assistant</code>, hay ghi hai đội đồng sở hữu <code>lending</code> sẽ làm build đỏ ngay trên Pull Request.</p>

<p><strong>Cách đọc output:</strong> kiểm tra cả 6 dòng test đều có dấu tích xanh <code>✔</code> và phần tổng kết ở cuối ghi <code>pass 6</code>, <code>fail 0</code>.</p>

<pre><code class="language-bash">node --test chay/swarch-6-3-bounded-context/03-bounded-context-fitness.test.ts</code></pre>
<div class="out">✔ 1. AI midnight quota reset never mutates Lending suspension state (0.866458ms)
✔ 2. Lending suspension never removes student from IoT physical evacuation roster (0.518708ms)
✔ 3. AI Assistant public contract exposes zero foreign PII or Lending fields (0.20875ms)
✔ 4. Public DTO contract stays consistent across in-process vs. simulated JSON serialization (0.609417ms)
✔ 5. Static boundary auditor flags all violations in fixtures/bad-contexts (2.474583ms)
✔ 6. Static boundary auditor passes fixtures/clean-contexts with 0 violations (1.33525ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 96.726708</div>

<h3>6. Bên Spring Boot 3.x và Java 21</h3>
<p>Trong các dự án Java / Spring Boot (như hệ thống doanh nghiệp ở FPT Software), mỗi Bounded Context ánh xạ rất tự nhiên sang các mô hình <strong><code>record</code> và <code>sealed interface</code> bất biến của Java 21</strong> (xem lại <a href="/courses/spring-boot/learn?lessonSlug=sb-moc-2">Spring Boot · Mốc dự án 2</a>) kết hợp với ranh giới package của <strong>Spring Modulith</strong> bên trong một tệp JAR duy nhất.</p>

<p><strong>Demo 4 (chạy thật trên OpenJDK 21):</strong> Tệp <code>chay/swarch-6-3-bounded-context/04-JavaBoundedContextDemo.java</code> chứng minh đúng bài toán cách ly ba mô hình và kiểm tra quyền sở hữu một đội bằng Java 21 thuần:</p>

<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/swarch-6-3-bounded-context/04-JavaBoundedContextDemo.java</span>
sealed interface LendingStatus permits LendingStatus.Eligible, LendingStatus.Suspended {
    record Eligible() implements LendingStatus {}
    record Suspended(String reason, int unpaidFineVnd) implements LendingStatus {}
}

record Borrower(String studentRefId, LendingStatus status, String safetyClearance) {
    boolean canBorrowHighVoltage() {
        return status instanceof LendingStatus.Eligible &amp;&amp; "HIGH_VOLTAGE".equals(safetyClearance);
    }
}

record OnSiteOccupant(String studentRefId, String badgeRfidUid, String roomId) {}
record AiConsumer(String studentRefId, String quotaStatus, int tokensUsedToday, int dailyLimit) {
    AiConsumer resetMidnightQuota() {
        return new AiConsumer(studentRefId, "AVAILABLE", 0, dailyLimit);
    }
}</code></pre>

<p><strong>Cách đọc output:</strong> tìm dòng <code>canBorrowHighVoltage=false</code> (xác nhận <code>Lending</code> không bị lệnh reset AI ghi đè) và dòng cuối <code>verdict=VIOLATION(shared-ownership)</code> bắt lỗi hai đội cùng sở hữu một ngữ cảnh.</p>

<pre><code class="language-bash">/opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home/bin/java chay/swarch-6-3-bounded-context/04-JavaBoundedContextDemo.java</code></pre>
<div class="out">[Java21:AiAssistant] after midnight reset -&gt; quotaStatus=AVAILABLE | tokensUsed=0
[Java21:Lending] canBorrowHighVoltage=false | status=Suspended[reason=LENDING_DAMAGED_PROBE_HOLD, unpaidFineVnd=350000]
[Java21:IoTSafety] evacuationRoster room=ROOM-B204 | studentRefId=SE180412
[Java21:Ownership] context=lending | prefix=lnd_ | teams=1 | verdict=OK
[Java21:Ownership] context=iot-safety | prefix=iot_ | teams=1 | verdict=OK
[Java21:Ownership] context=ai-assistant | prefix=ai_ | teams=1 | verdict=OK
[Java21:Ownership] context=bad-shared-lending | prefix=lnd_ | teams=2 | verdict=VIOLATION(shared-ownership)</div>

<p><strong>Giữ biên package bằng Spring Boot 3.x + Spring Modulith (đoạn này không chạy trong bài — cần dự án Maven/Gradle có gói Spring Boot và Spring Modulith; hành vi kiểm ranh giới tương đương đã chạy thật ở Demo 2 và Demo 4 phía trên):</strong> Trong một Modular Monolith Spring Boot thật, mỗi Bounded Context có một package cấp cao nhất riêng, một JPA <code>@Entity</code> riêng ánh xạ tới tiền tố bảng riêng (tuyệt đối không dùng chung một <code>@Entity User</code>), và tệp <code>package-info.java</code> được kiểm tự động bằng <code>ApplicationModules.of(...).verify()</code>.</p>

<p>Chú ý cú pháp <code>"lending::contracts"</code> trong <code>allowedDependencies</code>: đây là dạng <code>module::namedInterface</code> — nghĩa là <code>aiassistant</code> chỉ được phép gọi vào gói con đã gắn <code>@NamedInterface("contracts")</code> bên trong module <code>lending</code>, còn mọi lớp trong <code>lending.internal</code> sẽ bị ẩn và làm đỏ test ngay nếu bị import chéo.</p>

<pre><code class="language-java"><span class="tok-comment">// Chỉ minh hoạ API thật (cần Spring Boot 3.x + org.springframework.modulith)</span>
<span class="tok-comment">// 1) Mở công khai DUY NHẤT gói con contracts của Lending bằng @NamedInterface:</span>
<span class="tok-comment">// src/main/java/com/labflow/lending/contracts/package-info.java</span>
@org.springframework.modulith.NamedInterface("contracts")
package com.labflow.lending.contracts;

<span class="tok-comment">// 2) Chỉ cho phép AiAssistant phụ thuộc vào "lending::contracts" (module::namedInterface):</span>
<span class="tok-comment">// src/main/java/com/labflow/aiassistant/package-info.java</span>
@org.springframework.modulith.ApplicationModule(
    displayName = "AI Lab Assistant Bounded Context",
    allowedDependencies = { "lending::contracts" }
)
package com.labflow.aiassistant;

<span class="tok-comment">// 3) Mỗi Bounded Context có JPA Entity riêng — KHÔNG dùng chung @Entity User!</span>
<span class="tok-comment">// com.labflow.lending.internal.BorrowerJpaEntity       -&gt; @Table(name = "lnd_borrowers")</span>
<span class="tok-comment">// com.labflow.iotsafety.internal.OccupantJpaEntity     -&gt; @Table(name = "iot_occupants")</span>
<span class="tok-comment">// com.labflow.aiassistant.internal.AiConsumerJpaEntity -&gt; @Table(name = "ai_consumers")</span>

<span class="tok-comment">// 4) Tự động kiểm biên trong JUnit / CI:</span>
<span class="tok-comment">// src/test/java/com/labflow/BoundedContextModularityTest.java</span>
class BoundedContextModularityTest {
    @org.junit.jupiter.api.Test
    void verifyBoundedContextBoundaries() {
        org.springframework.modulith.core.ApplicationModules
            .of(LabFlowApplication.class)
            .verify();
    }
}</code></pre>

<table>
  <thead>
    <tr>
      <th>Bức tường Bounded Context</th>
      <th>Tương đương bên Node.js / TypeScript</th>
      <th>Tương đương bên Spring Boot 3.x / Java 21</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Thư mục / package ngữ cảnh</strong></td>
      <td><code>contexts/lending/</code>, <code>contexts/iot-safety/</code>, <code>contexts/ai-assistant/</code></td>
      <td>Package cấp đầu <code>com.labflow.lending</code>, <code>.iotsafety</code>, <code>.aiassistant</code></td>
    </tr>
    <tr>
      <td><strong>Hợp đồng công khai vs. nội bộ</strong></td>
      <td>Chỉ mở <code>public-api.ts</code>; <code>domain/</code> &amp; <code>infra/</code> được khoá bởi bộ kiểm CI</td>
      <td>Package gốc / <code>@NamedInterface("contracts")</code> công khai; <code>.internal.*</code> bị ẩn</td>
    </tr>
    <tr>
      <td><strong>Mô hình dữ liệu riêng</strong></td>
      <td>Kiểu TS riêng + tiền tố bảng (<code>lnd_</code>, <code>iot_</code>, <code>ai_</code>) hoặc Prisma multi-schema</td>
      <td>Các lớp JPA <code>@Entity</code> riêng + <code>@Table(name = "lnd_...")</code> / schema CSDL riêng</td>
    </tr>
    <tr>
      <td><strong>Kiểm tự động trong CI</strong></td>
      <td><code>02-bc-boundary-auditor.ts</code> + <code>node --test</code> (Demo 2 &amp; 3)</td>
      <td><code>ApplicationModules.of(...).verify()</code> + ArchUnit (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>)</td>
    </tr>
  </tbody>
</table>

<h3>7. Đánh đổi kiến trúc &amp; ADR-0038 cho LabFlow AI</h3>
<p>Bounded Context rất mạnh nhưng không miễn phí. Mỗi bức tường bạn dựng đều đánh đổi sự tiện lợi của một câu truy vấn chung lấy độ sáng rõ của mô hình nghiệp vụ và quyền tự chủ của đội ngũ:</p>

<table>
  <thead>
    <tr>
      <th>ĐƯỢC GÌ</th>
      <th>TRẢ GIÁ GÌ</th>
      <th>KHI NÀO KHÔNG NÊN TÁCH QUÁ SỚM</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Triệt tiêu va chạm ngữ nghĩa (<code>SUSPENDED</code> vs. <code>THROTTLED</code> tách bạch); mô hình miền nhỏ, dễ hiểu; không rò rỉ dữ liệu nhạy cảm xuyên ngữ cảnh; quyền sở hữu một đội rõ ràng; tách microservice về sau nhẹ nhàng.</td>
      <td>Nhiều tệp mô hình/DTO nhỏ hơn; không còn câu SQL <code>JOIN</code> chéo ngữ cảnh (màn hình tổng hợp phải ghép DTO ở BFF hoặc mô hình đọc CQRS); phải duy trì kỷ luật kiểm biên trên CI và đồng bộ sự kiện sạch.</td>
      <td>Ứng dụng CRUD một mục đích có 1–2 lập trình viên mà thuật ngữ không bao giờ va chạm; bản mẫu thử nghiệm (prototype) khi bạn còn chưa hiểu rõ ngôn ngữ nghiệp vụ (hãy chờ thấy ma sát ngôn ngữ thật rồi mới cắt!).</td>
    </tr>
  </tbody>
</table>

<p><strong>Bản MADR hoàn chỉnh chép dùng ngay cho LabFlow AI — <code>ADR-0038</code></strong> (nối tiếp trực tiếp <code>ADR-0036</code> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1</a> và <code>ADR-0037</code> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Bài 6.2</a>; bản đầy đủ lưu tại <code>chay/swarch-6-3-bounded-context/ADR-0038-labflow-bounded-contexts-and-deployment-decoupling.md</code>):</p>

<pre><code class="language-text"># ADR-0038: LabFlow AI Bounded Contexts, Single-Team Ownership, and Decoupling from Microservices
- Status: Accepted | Date: 2026-12-06 | Extends: ADR-0020, ADR-0025, ADR-0036, ADR-0037

## Context
ADR-0037 classified LabFlow AI's 8 subdomains. Sharing one User/Student table across
Lending, IoT Safety, and AI Assistant risks status-column collisions (safety bypass)
and PII leaks; meanwhile, splitting into 4 microservices on Day 1 overloads a 5-student
team and single 6 GB VPS.

## Decision
1. Define 4 Logical Bounded Contexts inside 1 Modular Monolith for Phase 1–2:
   - LabSchedulingAndLending (Core: lab-scheduling-and-lending) -&gt; prefix lnd_* | owner: squad-lab-core
   - IoTSafetyAndTelemetry   (Core: iot-safety-and-telemetry)   -&gt; prefix iot_* | owner: squad-iot-safety
   - AiLabAssistant          (Core: ai-lab-assistant)           -&gt; prefix ai_*  | owner: squad-ai-platform
   - CampusOperations        (2 Supporting -&gt; 1 BC: catalog + tickets) -&gt; prefix ops_* | owner: squad-campus-ops
   (3 Generic subdomains stay wrapped behind Ports + Sandboxes per ADR-0037.)
2. Ban shared ORM/domain God models; link entities across BCs strictly by opaque
   studentRefId / assetRefId and explicit public-api.ts contracts.
3. Enforce 1 BC = at most 1 owning team via context-manifest.json + CODEOWNERS + CI guard.
4. Extract any BC to a standalone microservice ONLY when ADR-0025 triggers fire.

## Rejected Options
- Option A: Single Canonical Data Model (1 shared User table) -&gt; rejected (status collision + PII leak).
- Option B: 1 Microservice per BC from Day 1 -&gt; rejected (premature distributed-system tax).
- Option C: 1 BC per DB table -&gt; rejected (fragments cohesive invariants into chatty nano-contexts).

## Consequences
+ Safe domain isolation, clean team autonomy, single-VPS deployability, easy future extraction.
- Multi-context dashboards require BFF/API composition; requires strict CI discipline.</code></pre>

<h3>8. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Biến luật "1 BC = 1 Đội" thành cổng chặn Git bằng <code>.github/CODEOWNERS</code>:</strong> Tại các công ty sản phẩm lẫn các nhóm dự án gia công (outsourcing) lớn như FPT Software, quyền sở hữu Bounded Context được khai báo thẳng vào tệp <code>CODEOWNERS</code> để bất kỳ PR nào chạm ruột một ngữ cảnh đều phải có đúng đội chủ quản duyệt mới được gộp:
<pre><code class="language-text">contexts/lending/**      @org/squad-lab-core
contexts/iot-safety/**   @org/squad-iot-safety
contexts/ai-assistant/** @org/squad-ai-platform</code></pre>
  </li>
  <li><strong>Monorepo workspace &amp; schema PostgreSQL tách quyền:</strong> Các đội Node.js thường kết hợp Bounded Context với pnpm/Nx/Turborepo workspace (<code>@labflow/lending</code> chỉ mở đúng <code>src/public-api.ts</code> qua trường <code>exports</code> của <code>package.json</code>) cùng các schema PostgreSQL riêng (<code>lnd</code>, <code>iot</code>, <code>ai</code>) gắn tài khoản CSDL tối thiểu quyền để lệnh truy vấn nhầm từ <code>ai</code> báo ngay <code>permission denied for schema lnd</code>.</li>
  <li><strong>Thương lượng với PM hoặc khách hàng khi họ nói "Thêm 3 cột vào bảng <code>users</code> cho nhanh đi em!":</strong> Đừng bao giờ mang tên sách DDD ra tranh luận ("Eric Evans dạy thế!"). Hãy nói bằng <strong>rủi ro, bán kính nổ (blast radius — phạm vi tính năng hoặc dữ liệu bị kéo sập theo khi một lỗi xảy ra) và tốc độ sprint</strong>: <em>"Nhét cột hạn mức AI vào chung bảng khoá an toàn phòng lab đồng nghĩa một lỗi nhỏ ở job reset AI có thể vô tình mở khoá sinh viên bị đình chỉ — và hai nhóm sẽ đụng migration Prisma mỗi tuần. Tách bảng <code>ai_consumers</code> 4 cột chỉ tốn thêm 15 phút hôm nay nhưng khoá sạch rủi ro đó."</em></li>
  <li><strong>Mẹo sống sót khi đi OJT / thực tập:</strong> Tuần đầu nhận repo dự án cũ, hãy soi các bảng to nhất (<code>users</code>, <code>orders</code>, <code>products</code>) và tìm những cột bị <code>NULL</code> ở hơn nửa số dòng hoặc mang tên <code>extra_status_2</code>. Đó chính là các Bounded Context ẩn đang kêu cứu — nhận diện sớm giúp bạn tránh sửa nhầm luật nghiệp vụ của đội khác.</li>
</ul>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] "Bounded Context trong DDD là gì? Cho một ví dụ thực tế nơi cùng một khái niệm ngoài đời cần hai mô hình khác nhau."</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Bounded Context là ranh giới tường minh mà bên trong đó một mô hình miền và Ngôn ngữ chung của nó có một nghĩa nhất quán duy nhất. Ví dụ trong hệ thống quản lý phòng lab, cùng sinh viên <code>SE180412</code> ở ngữ cảnh Mượn thiết bị (<code>Lending</code>) là <code>Borrower</code> (chứng chỉ an toàn, tiền phạt, trạng thái đình chỉ), còn ở ngữ cảnh Trợ lý AI (<code>AiAssistant</code>) là <code>AiConsumer</code> (trần token ngày, hạng model, trạng thái hạn mức) — chỉ nối nhau bằng mã tham chiếu <code>studentRefId</code>.</li>
      <li><em>Câu đào sâu ("Vì sao?"):</em> "Sao không gộp hết các cột đó vào một bảng <code>users</code> cho đúng chuẩn DRY?" → Giải thích DRY áp dụng cho tri thức trong cùng một ngữ cảnh; gộp hai khái niệm khác ngữ cảnh gây va chạm trạng thái (reset AI xoá nhầm lệnh đình chỉ an toàn) và rò rỉ dữ liệu ngoại lai.</li>
      <li><em>Lỗi hay gặp:</em> Nhầm Bounded Context với trang giao diện (UI page), controller REST hay các tầng kỹ thuật.</li>
    </ul>
  </li>
  <li><strong>[Fresher / 1–2 năm] "Bounded Context có phải là Microservice không? Khi nào giữ nhiều Bounded Context trong một Modular Monolith lại tốt hơn tách Microservices?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Không. Bounded Context là <strong>ranh giới logic / ngữ nghĩa</strong> (mô hình, ngôn ngữ, dữ liệu, quyền sở hữu đội), còn Microservice là <strong>ranh giới triển khai vật lý</strong> (tiến trình riêng, gọi qua mạng, mở rộng độc lập). Nhiều Bounded Context hoàn toàn có thể — và thường nên — chạy chung trong một Modular Monolith ở giai đoạn đầu; ngược lại, một Bounded Context lớn thậm chí có thể gồm hai tiến trình vật lý (worker nhận dữ liệu + Web API).</li>
      <li><em>Câu đào sâu:</em> "Chạy cả 4 Bounded Context trong một tiến trình Express hay Spring Boot thì làm sao ngăn đội dev biến nó ngược thành mì Ý (spaghetti)?" → Tách tiền tố bảng/schema, ép giao tiếp qua <code>public-api.ts</code> hoặc Spring Modulith, khoá <code>CODEOWNERS</code> và chạy bộ kiểm tĩnh import/SQL ngay trên CI.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "Microservice chỉ là Bounded Context cỡ nhỏ" hoặc nghĩ muốn áp DDD thì bắt buộc phải dựng Docker/Kubernetes/Kafka.</li>
    </ul>
  </li>
  <li><strong>[Mid / Senior 3+ năm] "Giả sử hệ monolith của công ty đang có một bảng <code>users</code> phình to hàng chục cột dùng chung cho nhiều nhóm tính năng, tuần nào cũng xung đột migration và vừa bị bug mở khoá nhầm tài khoản. Bạn gỡ thế nào mà không đập đi viết lại 6 tháng?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Tuyệt đối không viết lại từ đầu (Big Bang) sang microservices. Bước 1: xác định ranh giới ngôn ngữ và chốt 1 đội sở hữu mỗi ngữ cảnh qua <code>CODEOWNERS</code>. Bước 2: đóng băng bảng God — mọi trạng thái mới theo ngữ cảnh (như hạn mức AI, vị trí phòng lab) ghi sang bảng riêng (<code>ai_consumers</code>, <code>iot_occupants</code>) nối bằng <code>studentRefId</code>. Bước 3: mở hợp đồng công khai, gắn bộ kiểm tĩnh CI chặn import/SQL chéo mới phát sinh, rồi rút dần các cột cũ theo từng ngữ cảnh bằng mẫu <strong>Strangler Fig</strong> (thay dần từng phần hệ cũ song song với hệ đang chạy thay vì đập đi viết lại một lần — sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Bài 10.4</a>, hiện tại chưa cần hiểu sâu).</li>
      <li><em>Câu đào sâu:</em> "Không cho SQL <code>JOIN</code> xuyên ngữ cảnh thì làm sao dựng trang hồ sơ tổng hợp dữ liệu cả 3 bên?" → Ghép DTO công khai ở tầng BFF (<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-2-gateway-bff">Bài 10.2</a>) hoặc dựng bảng đọc CQRS cập nhật qua sự kiện (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Bài 9.4</a>).</li>
      <li><em>Lỗi hay gặp:</em> Vừa nghe đề đã đề xuất tách ngay ra 4 microservice và 4 CSDL trong khi mô hình logic bên trong còn chưa gỡ xong.</li>
    </ul>
  </li>
  <li><strong>[Senior / Tech Lead] "Làm sao nhận biết bạn đang vẽ ranh giới Bounded Context quá nhỏ (tách quá tay) hay quá lớn (gom quá tay)?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Nhìn vào hai dấu hiệu thực nghiệm. <strong>Quá lớn (under-splitting):</strong> nhiều đội liên tục sửa chung một mô hình nội bộ, xung đột PR dày đặc và một từ mang nhiều nghĩa chồng chéo. <strong>Quá nhỏ (over-splitting):</strong> một thao tác nghiệp vụ đơn giản lúc nào cũng phải phối hợp đồng bộ qua 3–4 ngữ cảnh (gọi chéo dày đặc hoặc phải làm giao dịch phân tán), chứng tỏ bạn đã chặt đôi một bất biến vốn thuộc về nhau.</li>
      <li><em>Câu đào sâu:</em> "Có phải cứ 1 Subdomain là phải ra đúng 1 Bounded Context không?" → Không — ví dụ gom 2 miền con Supporting đơn giản thành 1 ngữ cảnh <code>CampusOperations</code> để tránh tách quá tay cho tới khi độ phức tạp thật sự phân nhánh.</li>
      <li><em>Lỗi hay gặp:</em> Coi ranh giới Bounded Context là bản vẽ cố định vĩnh viễn thay vì điều chỉnh khi hiểu sâu miền nghiệp vụ hơn.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/swarch-6-3-bounded-context/01-god-user-vs-bounded-contexts.ts</code> và đối chiếu trực tiếp: ở Phần A, <code>GodUser</code> để job AI nửa đêm xoá mất <code>LENDING_DAMAGED_PROBE_HOLD</code>, còn Phần B giữ chặt <code>borrowAllowed=false</code> và <code>leakedForeignFields=0</code>.</li>
  <li>Mở thư mục <code>chay/swarch-6-3-bounded-context/fixtures/bad-contexts/</code> rồi chạy <code>node chay/swarch-6-3-bounded-context/02-bc-boundary-auditor.ts</code>. Đọc kỹ đủ 5 lỗi thuộc bốn nhóm <code>AMBIGUOUS_TEAM_OWNERSHIP</code>, <code>SHARED_GOD_MODEL_IMPORT</code>, <code>CROSS_CONTEXT_INTERNAL_IMPORT</code> và <code>CROSS_CONTEXT_SQL_ACCESS</code>.</li>
  <li>Tạo bản sao tạm của <code>fixtures/clean-contexts/</code> và thêm ngữ cảnh thứ tư <code>contexts/campus-ops/</code> (khớp với <code>CampusOperations</code> trong <code>ADR-0038</code>) có <code>context-manifest.json</code> hợp lệ (1 đội sở hữu <code>squad-campus-ops</code>, <code>tablePrefix: "ops_"</code>) và <code>public-api.ts</code>. Cố tình gài một lỗi vi phạm (như viết câu SQL đọc <code>lnd_borrowers</code>), chạy bộ kiểm để thấy báo đỏ, rồi sửa lại cho xanh.</li>
  <li>Chạy bộ test CI <code>node --test chay/swarch-6-3-bounded-context/03-bounded-context-fitness.test.ts</code> và (nếu máy bạn có JDK 21) chạy thêm <code>04-JavaBoundedContextDemo.java</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>03-bounded-context-fitness.test.ts</code> báo <code>tests 6, pass 6, fail 0</code>, và lần kiểm trên bản sao của bạn bắt trúng lỗi bạn cố tình gài rồi chuyển sang <code>Verdict: PASS | violations=0</code> ngay sau khi sửa.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Bounded Context (Ngữ cảnh giới hạn)</span><span class="v">Ranh giới tường minh trong Không gian giải pháp, nơi một mô hình miền và Ngôn ngữ chung của nó có hiệu lực nhất quán.</span></div>
  <div class="kv"><span class="k">Canonical Data Model (Mô hình dữ liệu chung toàn hệ)</span><span class="v">Anti-pattern trong DDD khi nhồi mọi thuộc tính vào một thực thể/bảng khổng lồ (như <code>GodUser</code>) dùng chung cho mọi ngữ cảnh.</span></div>
  <div class="kv"><span class="k">Correlation Key (Khoá tương quan)</span><span class="v">Mã định danh trung tính (như <code>studentRefId = "SE180412"</code>) dùng để liên kết các mô hình đại diện cho cùng một đối tượng thật qua nhiều Bounded Context mà không chia sẻ entity.</span></div>
  <div class="kv"><span class="k">Linguistic Boundary (Ranh giới ngôn ngữ)</span><span class="v">Vạch ranh giới nơi định nghĩa một thuật ngữ nghiệp vụ kết thúc và đổi sang nghĩa khác ở ngữ cảnh kế bên.</span></div>
  <div class="kv"><span class="k">Single-Team Ownership (Quyền sở hữu một đội)</span><span class="v">Nguyên tắc tổ chức quy định mỗi Bounded Context do tối đa một đội làm chủ để bất biến và từ vựng không bị kéo xé giữa nhiều sprint.</span></div>
  <div class="kv"><span class="k">Logical vs. Physical Boundary (Ranh giới logic vs. vật lý)</span><span class="v">Ranh giới logic (Bounded Context) cô lập mô hình và ngôn ngữ; ranh giới vật lý (Microservice/tiến trình) cô lập tải và triển khai.</span></div>
  <div class="kv"><span class="k">CODEOWNERS (Tệp chủ sở hữu mã nguồn)</span><span class="v">Tệp cấu hình trong repo ánh xạ thư mục từng ngữ cảnh tới đúng đội sở hữu để Pull Request tự động bắt buộc đội đó duyệt.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Bounded Context</strong> là ranh giới tường minh nơi một mô hình miền và Ngôn ngữ chung có hiệu lực — cùng sinh viên <code>SE180412</code> được mô hình hoá tách biệt thành <code>Borrower</code>, <code>OnSiteOccupant</code> và <code>AiConsumer</code>.</li>
  <li>Subdomain (Không gian bài toán) và Bounded Context (Không gian giải pháp) không bắt buộc 1–1: LabFlow AI giữ 1–1 cho ba miền Core nhưng gom hai miền Supporting nhẹ thành một ngữ cảnh <code>CampusOperations</code> (<code>ADR-0038</code>).</li>
  <li>Dùng chung bảng <code>GodUser</code> xuyên ngữ cảnh gây ra sự cố thật — tiêu biểu là va chạm ngữ nghĩa trạng thái dẫn tới vượt rào nghiệp vụ (reset token AI ghi đè lệnh đình chỉ an toàn) và rò rỉ dữ liệu cá nhân ngoại lai.</li>
  <li>Một Bounded Context thật sự đứng trên bốn bức tường: <strong>ngôn ngữ nhất quán</strong>, <strong>hợp đồng công khai</strong>, <strong>sở hữu dữ liệu độc quyền</strong> và <strong>quyền sở hữu tối đa một đội</strong>.</li>
  <li><strong>Bounded Context ≠ Microservice:</strong> nhiều Bounded Context chạy rất sạch bên trong một Modular Monolith (như trên <code>cuongthai.com</code>, hay modular monolith theo component của Shopify) và chỉ tách tiến trình mạng khi có bằng chứng tải hoặc tổ chức.</li>
  <li>Tiếp theo ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4</a>: khi đã vẽ xong các Bounded Context, ta lập bản đồ quan hệ (Context Map) và thiết kế lớp dịch mô hình (ACL, Open Host, Published Language) giữa chúng ra sao?</li>
</ul>

<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler &amp; James Lewis — Microservices (và Bounded Context)</span><span class="lc-sub">Bài viết kinh điển giải thích mối liên hệ giữa Bounded Context trong DDD, ranh giới dịch vụ và quản trị dữ liệu phi tập trung.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith — Tài liệu dự án chính thức</span><span class="lc-sub">Hướng dẫn tổ chức và kiểm chứng tự động ranh giới các Bounded Context logic ngay bên trong một Modular Monolith Spring Boot.</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Team Topologies — Tổ chức đội ngũ theo ranh giới miền</span><span class="lc-sub">Khung tham khảo của Matthew Skelton và Manuel Pais kết nối tải nhận thức, quyền sở hữu đội và ranh giới kiến trúc phần mềm.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith</span><span class="lc-sub">Nghiên cứu thực tế về việc siết ranh giới thành phần miền ngay bên trong khối nguyên khối mà không tách microservices tràn lan.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (ADR Hub)</span><span class="lc-sub">Mẫu và thực hành ghi lại quyết định ranh giới Bounded Context và chiến lược triển khai như ADR-0038.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tham chiếu chính thức cho chạy TypeScript gốc, <code>node:sqlite</code> và <code>node:test</code> dùng trong toàn bộ demo chạy thật của bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.4 — Context mapping: partnership, customer–supplier, conformist, anti-corruption layer, open host, published language|||6.4 — Context map: đối tác, khách–nhà cung cấp, tuân theo, lớp chống hỏng, dịch vụ mở, ngôn ngữ công bố",
      slug: "swarch-6-4-context-map",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế Context Map phản ánh đúng quan hệ quyền lực giữa các đội và cơ chế dịch mô hình (Partnership, Customer–Supplier, Conformist, ACL, Open Host Service, Published Language), dựng lớp chống hỏng Anti-Corruption Layer chạy thật nối LabFlow AI với hệ cũ của trường và chốt bằng ADR-0039.",
      // tiêu đề Gemini đề xuất (chưa dùng): 6.4 — Context mapping: Partnership, Customer–Supplier, Conformist, ACL, OHS, PL|||6.4 — Context map: Đối tác, Khách–Nhà cung cấp, Tuân theo, ACL, dịch vụ mở, ngôn ngữ công bố
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.4 · Strategic Domain-Driven Design</span>
<h2>Context mapping: making team power and model translation explicit before messy legacy systems corrupt integration</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a> you carved LabFlow AI into four clean <strong>Bounded Contexts</strong> (<code>LabSchedulingAndLending</code>, <code>IoTSafetyAndTelemetry</code>, <code>AiLabAssistant</code>, and <code>CampusOperations</code>) inside a Modular Monolith. Yet contexts never live on isolated islands: Lending must read student standing from the university’s old portal, IoT Safety needs booking windows from Lending, and three contexts read the room catalog from Campus Operations. A <strong>Context Map</strong> names every integration arrow in two dimensions at once — <em>who holds organizational leverage</em> and <em>how models translate across the border</em> — so you never accidentally let a messy legacy schema poison your Core domain.</p>

<div class="callout ok"><p>↪ <strong>Already covered on this platform</strong> (quick foundation recap — we will not repeat introductory mechanics here):</p>
<ul>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 · Lesson 7.2 — Modern Architecture</a>: gave the one-line overview of DDD Bounded Contexts and Conway’s Law, without covering Context Mapping patterns.</li>
  <li><a href="/courses/api-design/learn?lessonSlug=api-4-1-thay-doi">API Design · Lesson 4.1 — Breaking vs. Non-Breaking Changes</a> and <a href="/courses/api-design/learn?lessonSlug=api-7-1-openapi">Lesson 7.1 — OpenAPI 3.1</a>: covered REST payload versioning rules and writing OpenAPI contracts.</li>
  <li><a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-3-3-seam">Legacy Code · Lesson 3.3 — Seams and Breaking Dependencies</a>: covered code-level wrapping seams inside legacy classes.</li>
</ul>
<p>In this lesson we zoom up to <strong>strategic DDD Context Mapping</strong>: understanding Upstream <code>[U]</code> vs. Downstream <code>[D]</code> dynamics, comparing the standard nine Context Mapping patterns (Evans 2003 &amp; <em>DDD Reference</em> 2015, Vernon 2013 — spotlighting Partnership, Customer–Supplier, Conformist, Anti-Corruption Layer, Open Host Service, and Published Language), drawing and validating a <strong>Living Context Map</strong> in Git for LabFlow AI, building a fail-closed <strong>Anti-Corruption Layer (ACL)</strong> in runnable Node.js/TypeScript and Java 21 to shield LabFlow from the university’s legacy SIS, dissecting a simulated delimiter-smuggling and fail-open failure scenario alongside real upstream quirks on <code>cuongthai.com</code>, and locking the map in <strong>ADR-0039</strong>.</p></div>

<h3>1. Team relationships and model relationships: Upstream [U], Downstream [D], and the 9 Context Mapping patterns</h3>
<p>When junior engineers draw an integration diagram, they draw a plain arrow <code>A → B</code> labeled <code>HTTP JSON</code>. That arrow hides the two questions that actually break projects in production: <em>"If Team A renames a status code on Friday, does Team B have any say in stopping them?"</em> and <em>"Does Team B copy Team A’s messy data structure into its own domain logic, or translate it at the door?"</em></p>

<p><strong>Everyday analogy — Geopolitical border treaties:</strong> Neighboring countries trade goods every day without merging their laws, currencies, or languages. The treaty they sign depends on their <strong>relative economic power</strong> and <strong>mutual trust</strong>:</p>
<ul>
  <li>Two closely aligned allies build a joint bridge and share success or failure together (<strong>Partnership</strong>).</li>
  <li>A major buyer negotiates specs with a dedicated supplier (<strong>Customer–Supplier</strong>).</li>
  <li>A tiny island adopts the dollar because it has zero leverage to change US monetary policy — and the dollar is clean enough to use directly (<strong>Conformist</strong>).</li>
  <li>A country trading with a chaotic neighbor installs a strict <strong>customs inspection and currency-exchange station</strong> at the border so bad goods and counterfeit bills never enter domestic circulation (<strong>Anti-Corruption Layer</strong>).</li>
  <li>A busy international port publishes one standardized customs form and open shipping lane so fifty countries can trade without fifty custom bilateral treaties (<strong>Open Host Service + Published Language</strong>).</li>
  <li>Two distant regions decide the cost of building a highway outweighs the benefit and intentionally trade nothing (<strong>Separate Ways</strong>).</li>
</ul>

<p><strong>Upstream <code>[U]</code> vs. Downstream <code>[D]</code> — read the arrow of influence, not just data flow:</strong> In Eric Evans’s <em>Domain-Driven Design</em> (2003), every asymmetric integration has an <strong>Upstream (U)</strong> context and a <strong>Downstream (D)</strong> context. Upstream’s decisions (schema changes, release schedules, domain rules) directly impact Downstream; Downstream’s decisions rarely break Upstream. Usually data flows <code>U → D</code> (for example, <code>UniversityLegacySIS [U]</code> sends student records to <code>LabSchedulingAndLending [D]</code>), though even when Downstream sends commands to Upstream, Upstream still owns the API contract and deployment schedule. Note that <strong>not every pattern has <code>U/D</code></strong>: <strong>Partnership</strong> and <strong>Shared Kernel</strong> are <em>symmetric</em> relationships between peer teams and therefore have no Upstream/Downstream direction. The other three — <strong>Separate Ways</strong> (no integration), <strong>Big Ball of Mud</strong> (a legacy quarantine tag, e.g., attached to an upstream node as <code>[U, BBoM]</code>), and <strong>Published Language</strong> (the shared interchange schema itself, usually paired with OHS as <code>[U: OHS, PL]</code>) — are <em>boundary or contract annotations</em>, not U/D power relationships on their own.</p>

<p>The <strong>standard set of nine Context Mapping patterns</strong> (Evans 2003 &amp; <em>DDD Reference</em> 2015, Vernon 2013) builds on Eric Evans’s original seven patterns in <em>Domain-Driven Design</em> (2003) — Shared Kernel, Customer–Supplier, Conformist, Anti-Corruption Layer, Open Host Service, Published Language, and Separate Ways — plus <strong>Partnership</strong> (added later in Vaughn Vernon’s <em>Implementing Domain-Driven Design</em>, 2013, and Evans’s <em>DDD Reference</em>, 2015) and the <strong>Big Ball of Mud</strong> quarantine label (coined by Brian Foote &amp; Joseph Yoder, 1997, and referenced by Evans to mark legacy boundaries). Below are all nine patterns (the six headline patterns in this lesson’s title, plus the three remaining patterns you must recognize so there are zero blind spots):</p>

<table>
  <thead>
    <tr>
      <th>Pattern &amp; Shorthand</th>
      <th>Direction / Team Dynamic</th>
      <th>How Models Interact</th>
      <th>When to Choose</th>
      <th>Main Risk</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Partnership</strong> <code>[P]</code><br><em>(Vernon 2013 / Evans 2015)</em></td>
      <td>Symmetric — no U/D (2 aligned teams, equal leverage)</td>
      <td>Both teams co-evolve interfaces together in synchronized sprints; they succeed or fail together.</td>
      <td>Two young internal squads tightly coupled during early feature discovery (e.g., LabFlow Phase 1–2 Lending ↔ CampusOps maintenance handoff).</td>
      <td>Breaks down above 2 teams or across departments with different roadmaps and release cadences.</td>
    </tr>
    <tr>
      <td><strong>Customer–Supplier</strong> <code>[U/D: C/S]</code></td>
      <td>Upstream = Supplier, Downstream = Customer (collaborative)</td>
      <td>Upstream prioritizes Downstream’s backlog requests and runs Downstream’s acceptance/contract tests before changing contracts.</td>
      <td>Internal squads inside the same product organization where Upstream genuinely budgets time for Downstream (e.g., Lending <code>[U]</code> → IoT Safety <code>[D]</code>).</td>
      <td>Turns into a lie if Upstream’s manager never actually allocates sprint capacity for Downstream’s tickets.</td>
    </tr>
    <tr>
      <td><strong>Conformist</strong> <code>[U] → [D: CF]</code></td>
      <td>Upstream ignores Downstream (zero Downstream leverage)</td>
      <td>Downstream adopts Upstream’s exact model and vocabulary directly, paying zero translation cost.</td>
      <td>Upstream’s model is already clean, well-standardized, or Downstream is a thin Generic/Supporting boundary (e.g., standard OIDC JWT claims from <code>UniversitySSO</code>).</td>
      <td>Catastrophic if Upstream is a legacy mess: its ugly codes and sudden changes corrupt your Core domain.</td>
    </tr>
    <tr>
      <td><strong>Anti-Corruption Layer</strong> <code>[U] → [D: ACL]</code></td>
      <td>Upstream ignores Downstream (zero Downstream leverage)</td>
      <td>Downstream builds a dedicated border layer (Facade + Adapter + Translator) converting Upstream’s ugly model into Downstream’s pure Ubiquitous Language.</td>
      <td>A <strong>Core</strong> context integrates with a legacy ERP/SIS, third-party vendor with weird quirks, or any upstream model that would corrupt your domain invariants.</td>
      <td>Upfront and ongoing mapping maintenance cost; useless if written as a lazy pass-through wrapper.</td>
    </tr>
    <tr>
      <td><strong>Open Host Service</strong> <code>[U: OHS]</code></td>
      <td>1 Upstream serving many Downstream consumers</td>
      <td>Upstream exposes a clean, documented, general-purpose protocol/API (REST, gRPC, events) instead of custom one-off integrations per consumer.</td>
      <td>Multiple contexts need the same capability (e.g., <code>CampusOperations</code> serving room/equipment catalog to Lending, IoT, and AI Assistant).</td>
      <td>Requires disciplined API lifecycle and backward compatibility — breaking OHS breaks every consumer at once.</td>
    </tr>
    <tr>
      <td><strong>Published Language</strong> <code>[U: PL]</code></td>
      <td>Contract annotation — not a U/D relation on its own (usually paired with OHS: <code>[U: OHS, PL]</code>)</td>
      <td>A well-documented, versioned, shared interchange schema (OpenAPI JSON Schema, Protobuf, AsyncAPI, iCalendar, HL7/FHIR) decoupled from Upstream’s internal DB tables.</td>
      <td>Whenever an OHS or event stream crosses team or organizational boundaries and needs unambiguous, machine-checked contracts.</td>
      <td>Schema governance overhead; tempting to leak internal ORM entities straight into the published schema.</td>
    </tr>
    <tr>
      <td><strong>Shared Kernel</strong> <code>[SK]</code></td>
      <td>Symmetric — no U/D (2 closely collaborating teams)</td>
      <td>Two contexts deliberately share a <em>tiny</em>, strictly versioned subset of domain code/schema (e.g., immutable <code>MoneyVnd</code> or <code>StudentRefId</code> value objects).</td>
      <td>Only when duplication truly hurts AND both teams run the same CI suite and agree never to change the kernel unilaterally.</td>
      <td>Easily balloons into a <code>packages/shared/GodUser.ts</code> dumping ground that locks every team’s deploys together (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Separate Ways</strong></td>
      <td>Boundary annotation — no integration, no U/D</td>
      <td>Zero shared code, zero API calls, zero synchronization — each context solves its own small need independently.</td>
      <td>Integration cost exceeds business value (e.g., <code>AiLabAssistant</code> has zero reason to talk to <code>UniversityLegacySIS</code>).</td>
      <td>Minor data duplication if requirements later change and actually require a single source of truth.</td>
    </tr>
    <tr>
      <td><strong>Big Ball of Mud</strong> <code>[BBoM]</code><br><em>(Foote &amp; Yoder 1997)</em></td>
      <td>Boundary annotation — legacy quarantine tag (not a U/D relation on its own)</td>
      <td>Not a goal — a <em>quarantine label</em> drawn around a sprawling legacy monolith so new contexts explicitly isolate themselves behind an ACL.</td>
      <td>Describing an inherited 10-year-old university portal or enterprise ERP you cannot rewrite overnight.</td>
      <td>Failing to draw the quarantine box lets legacy tentacles creep into greenfield code.</td>
    </tr>
  </tbody>
</table>

<p><strong>Quick interview comparison — Shared Kernel vs. Partnership vs. Conformist:</strong> Beginners often mix up these three patterns because all three sound "tightly coupled." The difference lies in <em>who owns the code</em> and <em>whether teams share leverage</em>:</p>
<ul>
  <li><strong>Shared Kernel <code>[SK]</code> (co-owned code):</strong> Symmetric (no U/D) — two teams literally share and co-own a small subset of domain code/schema under one shared CI gate; neither team may change it unilaterally.</li>
  <li><strong>Partnership <code>[P]</code> (shared sprint cadence, separate models):</strong> Symmetric (no U/D) — each context keeps its own separate domain model and codebase, but both teams synchronize sprint planning, interfaces, and release milestones together.</li>
  <li><strong>Conformist <code>[U] → [D: CF]</code> (one-way compliance):</strong> Asymmetric — Downstream shares neither code ownership nor roadmap leverage; it simply adopts Upstream’s model as-is to avoid translation cost.</li>
</ul>

<p><strong>Decision map — picking the right integration pattern in 60 seconds:</strong></p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Do these two contexts truly need to integrate?</div>
      <div class="lz-nsub">If the business value is low compared to coordination overhead → choose <strong>Separate Ways</strong>. The cleanest integration is the one you never build.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Are two internal teams co-evolving a tightly linked workflow on the same sprint cadence?</div>
      <div class="lz-nsub">If yes (max 2 squads, equal stake) → <strong>Partnership</strong> (plan to evolve it into Customer–Supplier or OHS+PL once the workflow stabilizes).</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Does 1 Upstream serve multiple Downstream consumers (typically 2–3+ consumers)?</div>
      <div class="lz-nsub">Once you have multiple consumers (typically 2–3+ as a rule of thumb, not a hard law), stop building one-off custom endpoints → expose an <strong>Open Host Service (OHS)</strong> backed by a versioned <strong>Published Language (PL)</strong> schema.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Can Downstream actually influence Upstream’s sprint backlog?</div>
      <div class="lz-nsub">If Upstream’s team genuinely accepts Downstream tickets and contract tests → <strong>Customer–Supplier</strong>. If Upstream ignores you (external IT, SaaS vendor, overloaded legacy team) → go to Step 5.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">5</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">When Downstream has zero power: is Upstream’s model clean and safe for your domain?</div>
      <div class="lz-nsub">Clean industry standard (OIDC JWT, Stripe standard webhook) in a non-Core edge → <strong>Conformist</strong>. Legacy codes, ugly flags, or high risk to Core invariants → <strong>Anti-Corruption Layer (ACL)</strong>.</div>
    </div>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Drawing a "wishful thinking" Context Map instead of political reality.</strong> Teams love labeling every arrow <code>Customer–Supplier</code> or <code>Partnership</code> because it looks harmonious in a slide deck. In reality, if the University IT department takes six months to answer an email and never reads your pull requests, calling that edge <code>Partnership</code> is a dangerous delusion. A Context Map MUST document <strong>as-is organizational reality</strong> first — only then can you place an ACL where power is asymmetric, or negotiate an organizational change (more on team interaction modes in <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Lesson 12.1</a>).</p></div>

<h3>2. Drawing a Context Map for LabFlow AI — from four Bounded Contexts to a Living Map in Git</h3>
<p>Students frequently ask: <em>"Wait — we already drew C4 Context and Container diagrams in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Lesson 2.1</a>. Why do we need a Context Map too?"</em> Because they answer two completely different questions:</p>
<ul>
  <li><strong>C4 Container Diagram</strong> shows <em>runtime deployment units and transport protocols</em> (Next.js container → Express container → PostgreSQL / Redis). Inside a Modular Monolith (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>), all four of LabFlow AI’s Bounded Contexts sit inside <strong>one</strong> Express container — so a C4 Container diagram cannot show how those four internal models relate!</li>
  <li><strong>Context Map</strong> shows <em>domain-model boundaries, team power direction (<code>U/D/P</code>), and translation mechanisms (<code>ACL</code>, <code>OHS/PL</code>, <code>CF</code>)</em> — completely independent of whether two contexts communicate via an in-process function call, REST, or Kafka events.</li>
</ul>

<p><strong>LabFlow AI Context Map (Phase 1–2 — extending <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">ADR-0038</a>):</strong> Look at every arrow connecting LabFlow’s four Bounded Contexts with the university’s external systems:</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">REL-01 · <code>UniversityLegacySIS [U, BBoM]</code> ──▶ <code>[D, ACL] LabSchedulingAndLending</code></div>
      <div class="lz-nsub"><strong>Why ACL:</strong> Owned by university IT (zero LabFlow leverage). Sends legacy Vietnamese column codes (<code>TT_HOC_VU</code>, <code>CO_PHONG_LAB</code>, comma-formatted <code>NO_HOC_PHI_VND</code>). Protected by <code>contexts/lab-scheduling/acl/legacy-sis-acl.ts</code>.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">REL-02 · <code>LabSchedulingAndLending [U]</code> ──▶ <code>[D, C/S] IoTSafetyAndTelemetry</code></div>
      <div class="lz-nsub"><strong>Why Customer–Supplier:</strong> Both are internal LabFlow Core squads. <code>squad-iot-safety</code> depends on active room bookings and safety holds from <code>squad-lab-core</code> and negotiates contract fields during sprint planning via <code>public-api.ts</code>.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">REL-03 · <code>LabSchedulingAndLending [P]</code> ◀──▶ <code>[P] CampusOperations</code></div>
      <div class="lz-nsub"><strong>Why Partnership (Phase 1–2):</strong> When a lab technician logs a damaged oscilloscope ticket in <code>CampusOperations</code>, Lending immediately quarantines the asset (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lesson 6.1</a>). In our 5-student capstone, both sub-teams ship inside one release cadence; if they later split into separate squads, this edge evolves to OHS+PL or domain events (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Lesson 7.4</a>).</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">REL-04..06 · <code>CampusOperations [U, OHS, PL]</code> ──▶ <code>[D] Lending, IoT Safety, AI Assistant</code></div>
      <div class="lz-nsub"><strong>Why OHS + Published Language:</strong> Three downstream contexts read lab rooms, capacities, and high-voltage flags. Instead of writing three custom integrations, <code>CampusOperations</code> publishes one clean, versioned schema: <code>labflow.room-catalog.v1</code> (hiding private <code>ops_*</code> cost-center columns).</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">5</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">REL-07 · <code>UniversitySSO [U]</code> ──▶ <code>[D, CF] LabSchedulingAndLending (Auth Edge)</code></div>
      <div class="lz-nsub"><strong>Why thin Conformist:</strong> Standard OIDC JWT claims (<code>sub</code>, <code>email</code>, <code>exp</code>) are clean, standardized, and controlled by university IAM. LabFlow conforms at the thin HTTP auth edge to extract the opaque correlation key <code>studentRefId</code>, keeping OIDC libraries completely out of Core domain logic.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">6</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">REL-08 · <code>UniversityLegacySIS</code> ✕ <code>AiLabAssistant</code> (Separate Ways)</div>
      <div class="lz-nsub"><strong>Why Separate Ways:</strong> The AI Assistant enforces token budgets and answers lab manuals; it has zero business need to query legacy tuition or enrollment tables. Deliberately drawing <em>no integration</em> prevents accidental PII leaks into LLM prompts (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a>).</div>
    </div>
  </div>
</div>

<p><strong>Four-step workflow to draw — and keep alive — a truthful Context Map:</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">List real contexts &amp; legacy BBoMs</span><span class="lz-d">Start from your Bounded Contexts (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a>) and add every external system or legacy portal you touch. Mark messy legacy systems explicitly as <code>legacy: true</code> (Big Ball of Mud).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Verify real team power (U / D / P)</span><span class="lz-d">Ask: "If we file a ticket to change their API today, will they ship it this sprint?" Honest answers separate true Customer–Supplier from wishful thinking.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Pick the translation &amp; contract pattern</span><span class="lz-d">Assign ACL for hostile/legacy upstreams, OHS+PL when 1 upstream serves many consumers, thin Conformist for clean standards, and Separate Ways wherever possible.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Commit as code &amp; guard in CI</span><span class="lz-d">Store the map in Git (e.g., <code>context-map/labflow-context-map.json</code> or Context Mapper DSL) and run automated fitness tests checking pattern rules and static imports on every PR.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Drawing the Context Map once on a whiteboard in Week 1 and never checking the code.</strong> A whiteboard Context Map decays into fiction within a month: one stressed developer imports <code>LegacySisRecord</code> straight into <code>domain/borrow-policy.ts</code> to finish a ticket before demo day, silently bypassing the ACL. Treat your Context Map like a Living Glossary (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lesson 6.1</a>): store it in Git and run Demo 3’s static import scanner in CI so any bypass breaks the build immediately.</p></div>

<h3>3. Building an Anti-Corruption Layer (ACL) when connecting to the university’s legacy system</h3>
<p>Every software engineer eventually meets a legacy system they cannot rewrite: a 12-year-old university Student Information System (SIS), a hospital billing mainframe, or a client’s ERP during OJT. The temptation is always the same: <em>"Just fetch their JSON/XML and write <code>if (res.TT_HOC_VU === '01' &amp;&amp; res.CO_PHONG_LAB.includes('HV'))</code> right inside our Lending service — it’s faster!"</em></p>

<p><strong>Everyday analogy — A 220V→110V voltage converter + airport customs desk:</strong> If you bring a sensitive 110V oscilloscope from Japan and plug it straight into a 220V wall outlet because buying a converter feels "like extra boilerplate," you instantly fry the motherboard. The converter sits at <strong>one physical wall socket</strong>; inside the oscilloscope, every circuit still runs cleanly at 110V. An <strong>Anti-Corruption Layer (ACL)</strong> is that voltage converter and customs checkpoint for your domain model.</p>

<p><strong>Inside an Anti-Corruption Layer (Evans’s internal anatomy):</strong> An ACL is not a single giant helper function — it separates transport, translation, and domain contracts into four crisp layers, fitting straight into Hexagonal Architecture’s Driven Adapter (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Lesson 5.1</a>):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Domain Port (Core)</span><span class="lz-v">Owned by <code>LabSchedulingAndLending</code>. Example: <code>StudentStandingPort.fetchStanding(studentRefId): Promise&lt;BorrowerAcademicStanding&gt;</code>. Speaks 100% pure Ubiquitous Language (<code>ACTIVE | PROBATION | DISMISSED</code>, <code>HIGH_VOLTAGE</code>, integer VND, ISO <code>YYYY-MM-DD</code>). Zero mention of SIS, HTTP, or Vietnamese codes.</span></div>
  <div class="lz-layer"><span class="lz-k">2. ACL Adapter</span><span class="lz-v">Implements <code>StudentStandingPort</code> inside <code>contexts/lab-scheduling/acl/</code>. Calls the Legacy Facade, passes the raw response to the Translator, and turns unknown legacy drift into explicit fail-closed domain/contract errors with structured logs and alerts.</span></div>
  <div class="lz-layer"><span class="lz-k">3. ACL Translator</span><span class="lz-v">A <strong>pure, deterministic function/class</strong> (<code>LegacySisTranslator</code>) with zero network I/O. Maps <code>TT_HOC_VU</code> via a strict allow-list, parses comma-formatted VND strictly (no silent <code>NaN</code>), tokenizes <code>CO_PHONG_LAB</code> with exact token matching, and converts <code>DD/MM/YYYY</code> to ISO dates. Super fast to unit-test with 20 edge cases!</span></div>
  <div class="lz-layer"><span class="lz-k">4. Legacy Facade / Client</span><span class="lz-v">Wraps the ugly transport quirks of <code>UniversityLegacySIS</code> (legacy auth headers, SOAP/XML or flat JSON, timeouts, retry backoff, character encoding). If the university upgrades its endpoint URL or auth scheme next year, only this outer shell changes.</span></div>
</div>

<p><strong>How ACL here connects to Strangler Fig in Chapter 10:</strong> In this lesson, LabFlow is <em>coexisting</em> with <code>UniversityLegacySIS</code> — we do not own the legacy portal, so the ACL protects our new Core model from upstream corruption. Later, when you actually own a legacy monolith and want to <em>retire and replace it piece by piece</em>, you combine an ACL with gradual request routing in the <strong>Strangler Fig</strong> pattern — which we will build step by step in <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Lesson 10.4</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "Pass-Through ACL" (ceremony without protection).</strong> Many beginners create a folder named <code>acl/</code>, write a mapper that merely renames <code>MA_SV → maSv</code> and <code>TT_HOC_VU → ttHocVu</code>, and still pass raw strings <code>"01"</code>, <code>"02"</code>, and <code>"LAB_OK;HV"</code> straight into the Lending domain service. That is a <em>Pass-Through ACL</em>: you paid the boilerplate cost of extra files while gaining <strong>zero semantic isolation</strong>. A real ACL translates <em>concepts and invariants</em> (<code>"01" → AcademicStanding.ACTIVE</code>, parsed integer VND, typed <code>SafetyClearance</code>), never just camelCase field names.</p></div>

<h3>4. "What if…?", production lessons from cuongthai.com, and the Failure &amp; Abuse Angle</h3>
<p>Before writing code, test your intuition on three realistic <strong>"What if…?"</strong> situations:</p>
<ul>
  <li><strong>What if University IT silently adds a new status code <code>TT_HOC_VU = "07"</code> (Lab Disciplinary Hold) or starts formatting tuition debt with commas (<code>"1,500,000"</code>) on Friday night before midterm lab exams?</strong> Without an ACL (Conformist), every <code>if (status !== "09")</code> and <code>Number(debt) &gt; 0</code> check scattered across your codebase fails silently — letting suspended debtors borrow expensive high-voltage gear. With a fail-closed ACL, <code>LegacySisTranslator</code> catches the drift at ONE single border, rejects the unknown record loudly with <code>UNKNOWN_ACADEMIC_STATUS_CODE</code>, logs an alert, and lets you fix the mapping in one file in five minutes.</li>
  <li><strong>What if you put a heavy ACL in front of EVERY context — even clean internal services built by your own teammate?</strong> You create unnecessary translation tax (duplicate DTOs and mappers everywhere) with zero architectural benefit. Use <strong>Customer–Supplier</strong> or <strong>OHS + Published Language</strong> between friendly internal contexts, and save heavy ACLs for hostile, legacy, or volatile third-party boundaries.</li>
  <li><strong>What if two internal squads declare a <code>Partnership</code> at the start of a project, then grow to four squads with independent release dates?</strong> Partnership collapses into merge conflicts and blocked releases. You must evolve the Context Map explicitly — replacing the Partnership with an <strong>Open Host Service + Published Language</strong> (or versioned async events in <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-3-hop-dong-su-kien">Lesson 8.3</a>) and recording the shift in a new ADR.</li>
</ul>

<div class="note-ct"><strong>Real production architecture from <code>cuongthai.com</code> — One AI Gateway playing TWO Context Map roles at once:</strong> On <code>cuongthai.com</code>, external LLM providers have incompatible, quirky upstream contracts: some speak OpenAI Chat Completions, image chat requires an Anthropic Messages-style route, one provider returns fake streams (hundreds of chunks arriving in the exact same millisecond), one removed model ignored <code>max_tokens</code> (returning tens of times more text than requested), and none of the gateway models read raw PDF files directly (so the backend extracts text from PDFs before sending). Rather than letting every feature module act as a <em>Conformist</em> to three external vendor quirks, <code>cuongthai.com</code> routes every LLM call through <strong>one unified Gateway</strong>. Facing outward toward external providers, that Gateway is a textbook <strong>Anti-Corruption Layer</strong> — isolating provider protocol translation, PDF text extraction, 3-gateway failover, and a 10-minute circuit breaker on 401/403 auth errors (probing every 30 seconds). Facing inward toward the app’s feature modules, it acts as an internal <strong>Open Host Service + Published Language</strong>: modules ask for a <em>task</em> (not a vendor model name), and a single environment-driven task-to-model table routes background work to cheaper models and user-facing text to stronger ones.</div>

<p><strong>Failure &amp; Abuse Angle (simulated LabFlow scenario — illustrating the same class of upstream contract failure seen in production on <code>cuongthai.com</code>):</strong> On <code>cuongthai.com</code>, trusting an unguarded external model that silently ignored <code>max_tokens</code> broke cost caps in real traffic (and on 03/07/2026, a schema-versus-image mismatch during racing deploys broke the feed with HTTP 500s). To practice defending against upstream contract drift safely on your machine, the three cases below are a <em>simulated LabFlow scenario</em> showing what happens when a developer takes a Conformist shortcut on <code>UniversityLegacySIS</code> and writes <code>Number(raw.NO_HOC_PHI_VND) &gt; 0</code> and <code>raw.CO_PHONG_LAB.includes("HV")</code>:</p>
<ol>
  <li><strong>Silent Fail-Open Data Corruption:</strong> In JavaScript, <code>Number("1,500,000")</code> returns <code>NaN</code>, and <code>NaN &gt; 0</code> evaluates to <code>false</code>! Meanwhile, <code>"LAB_OK;HV_REVOKED".includes("HV")</code> evaluates to <code>true</code>! A student with 1.5 million VND in unpaid fees whose high-voltage safety badge was <em>explicitly revoked</em> passes both checks and checks out hazardous lab equipment.</li>
  <li><strong>Delimiter / Flag Smuggling (Injection via Legacy Flat Strings):</strong> Old campus databases frequently concatenate permission flags and free-text notes into a single delimited column (e.g., <code>"LAB_BASIC;NOTE=ok;HV"</code>). If an attacker or mischievous student can influence any free-text field concatenated into that string (such as a remark or club note containing <code>;HV</code>), a naive substring or loose split check promotes them to <code>HIGH_VOLTAGE</code> clearance without authorization.</li>
  <li><strong>Silent Schema-Drift Bypass:</strong> When upstream introduces <code>TT_HOC_VU = "07"</code> for a disciplinary suspension, a blacklist check like <code>status !== "09"</code> silently treats the suspended student as active.</li>
</ol>
<p><strong>Four-point defense built directly into our ACL:</strong> (1) <strong>Fail-closed allow-lists</strong> for every legacy status code and flag token (any unmapped token raises <code>LegacyContractDriftError</code>); (2) <strong>Strict regex numeric and date parsers</strong> (never pass raw unvalidated strings to <code>Number()</code>); (3) <strong>Explicit revocation precedence</strong> (<code>HV_REVOKED</code> overrides everything to <code>NONE</code>); and (4) <strong>Static CI boundary scanning</strong> guaranteeing no file outside <code>/acl/</code> ever imports legacy types.</p>

<h3>5. Run it step by step on your machine (Node.js &amp; TypeScript)</h3>
<p>All four Node.js/TypeScript demos below live in <code>chay/swarch-6-4-context-map/</code> and run locally with zero external dependencies or network access. <em>Environment note:</em> Node 22.18+ and Node 23.6+ run erasable TypeScript <code>.ts</code> files natively (if you are on an older Node 22 release, add <code>--experimental-strip-types</code>). All outputs below were captured verbatim on the authoring machine (macOS arm64, Node v26.8.1); test timings on your machine will differ.</p>

<p><strong>Demo 1 — Naive Conformist vs. Strict Fail-Closed ACL (<code>01-conformist-vs-acl-legacy-sis.ts</code>):</strong> Watch the exact same four legacy student records go through a naive Conformist shortcut and through our strict <code>LegacySisTranslator</code> ACL:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-6-4-context-map/01-conformist-vs-acl-legacy-sis.ts</span>
<span class="tok-comment">// Part A: Naive Conformist (FAILS OPEN on comma debt, HV_REVOKED, smuggling, and code "07")</span>
export function evaluateWithNaiveConformist(raw: LegacySisRecord): HighVoltageBorrowDecision {
  const reasons: string[] = [];
  if (raw.TT_HOC_VU === "09") reasons.push("LEGACY_STATUS_09");
  const debt = Number(raw.NO_HOC_PHI_VND); <span class="tok-comment">// Number("1,500,000") === NaN -&gt; (NaN &gt; 0) is false!</span>
  if (debt &gt; 0) reasons.push("HAS_DEBT");
  if (!raw.CO_PHONG_LAB.includes("HV")) reasons.push("NO_HV_FLAG");
  return {
    studentRefId: raw.MA_SV,
    decision: reasons.length === 0 ? "ALLOWED" : "DENIED",
    reasons: reasons.length === 0 ? ["CONFORMIST_CHECKS_PASSED"] : reasons,
  };
}

<span class="tok-comment">// Part B: Strict Fail-Closed ACL Translator (allow-list + strict parser -&gt; clean Domain Value Object)</span>
const ALLOWED_STATUS_MAP: Readonly&lt;Record&lt;string, AcademicStanding&gt;&gt; = {
  "01": "ACTIVE",
  "02": "PROBATION",
  "09": "DISMISSED",
};
const KNOWN_FLAG_TOKENS = new Set(["LAB_OK", "LAB_BASIC", "HV", "HV_REVOKED", "WIFI_OK"]);

function parseStrictVnd(rawAmount: string, studentRefId: string): number {
  const trimmed = rawAmount.trim();
  if (!/^&#92;d{1,3}(?:,&#92;d{3})*$|^&#92;d+$/.test(trimmed)) {
    throw new LegacyContractDriftError("INVALID_TUITION_FORMAT", studentRefId, rawAmount);
  }
  return Number.parseInt(trimmed.replaceAll(",", ""), 10);
}</code></pre>

<pre><code class="language-bash">node chay/swarch-6-4-context-map/01-conformist-vs-acl-legacy-sis.ts</code></pre>

<div class="out">=== DEMO 1: NAIVE CONFORMIST vs. FAIL-CLOSED ACL ===

[Case 1 (Valid active HV student)] student=SE180412
  NaiveConformist -&gt; ALLOWED | reasons=CONFORMIST_CHECKS_PASSED
  StrictACL       -&gt; ALLOWED | reasons=DOMAIN_INVARIANTS_SATISFIED

[Case 2 (Comma debt + HV_REVOKED)] student=SE180999
  NaiveConformist -&gt; ALLOWED | reasons=CONFORMIST_CHECKS_PASSED
  StrictACL       -&gt; DENIED | reasons=UNPAID_TUITION_1500000_VND,INSUFFICIENT_CLEARANCE_NONE

[Case 3 (Delimiter smuggling attack)] student=SE181204
  NaiveConformist -&gt; ALLOWED | reasons=CONFORMIST_CHECKS_PASSED
  StrictACL       -&gt; REJECTED_BY_ACL | reasons=UNRECOGNIZED_FLAG_TOKEN

[Case 4 (Upstream schema drift code 07)] student=SE182001
  NaiveConformist -&gt; ALLOWED | reasons=CONFORMIST_CHECKS_PASSED
  StrictACL       -&gt; REJECTED_BY_ACL | reasons=UNKNOWN_ACADEMIC_STATUS_CODE

Summary: NaiveConformist failed OPEN on 3/3 unsafe cases (comma debt + HV_REVOKED, flag smuggling, unknown code 07); StrictACL blocked 3/3 cleanly.</div>

<p>Read that output line by line: <code>NaiveConformist</code> waved through <strong>all three unsafe cases</strong> — a debtor with a revoked badge (<code>SE180999</code>), a delimiter-smuggled permission string (<code>SE181204</code>), and a student suspended under new upstream code <code>"07"</code> (<code>SE182001</code>). Our fail-closed <code>StrictACL</code> stopped all three cleanly before any corrupted data ever touched <code>evaluateCleanDomainPolicy</code>.</p>

<p><strong>Demo 2 — Open Host Service (OHS) + Published Language (PL) with backward-compatibility guard (<code>02-ohs-published-language.ts</code>):</strong> Now look at the opposite side of the map — <code>CampusOperations</code> serving three downstream contexts cleanly through one versioned Published Language schema (<code>labflow.room-catalog.v1</code>), hiding internal <code>ops_*</code> fields and catching breaking schema edits automatically:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-6-4-context-map/02-ohs-published-language.ts</span>
export interface RoomCatalogPublishedV1 {
  readonly schemaVersion: "labflow.room-catalog.v1";
  readonly roomId: string;
  readonly label: string;
  readonly capacity: number;
  readonly supportsHighVoltage: boolean;
  readonly ventilationSensorId?: string; <span class="tok-comment">// v1.1 additive optional field (safe!)</span>
}

export class CampusOperationsOpenHostService {
  getPublishedCatalogV1(): readonly RoomCatalogPublishedV1[] {
    return this.internalRows.map((row) =&gt; Object.freeze({
      schemaVersion: "labflow.room-catalog.v1",
      roomId: row.room_code_legacy,
      label: row.display_name_vi,
      capacity: row.seat_count,
      supportsHighVoltage: row.hv_panel_installed === 1,
      ...(row.ventilation_sensor_id ? { ventilationSensorId: row.ventilation_sensor_id } : {}),
    }));
  }
}</code></pre>

<pre><code class="language-bash">node chay/swarch-6-4-context-map/02-ohs-published-language.ts</code></pre>

<div class="out">=== DEMO 2: OPEN HOST SERVICE (OHS) + PUBLISHED LANGUAGE (PL) ===
Published schema   : labflow.room-catalog.v1
Consumer 1 Lending : ROOM-B204(hv=true) | ROOM-A105(hv=false)
Consumer 2 IoT     : ROOM-B204(sensor=SENS-GAS-B204) | ROOM-A105(sensor=NONE)
Consumer 3 AI      : ROOM-B204:cap=24 | ROOM-A105:cap=30
Private ops fields leaked: 0

Evolution v1.0 -&gt; v1.1 (additive optional field): compatible=true | breaking=0
Evolution v1.0 -&gt; broken candidate              : compatible=false | breaking=REMOVED_OR_RENAMED_FIELD:roomId, TYPE_CHANGED:capacity(number-&gt;string), ADDED_REQUIRED_FIELD_IN_SAME_MAJOR:code</div>

<p><strong>Demo 3 &amp; Demo 4 — Living Context Map Validator + Static ACL Import Guard + Automated Fitness Tests (<code>03-context-map-validator.ts</code> &amp; <code>04-context-map-fitness.test.ts</code>):</strong> A Context Map only stays honest if CI checks both the declared JSON map (<code>context-map/labflow-context-map.json</code>) and the real TypeScript imports inside your repo. Run Demo 3 against our negative fixture (<code>fixtures/bad-context-map.json</code> + <code>fixtures/bad-src</code>) vs. LabFlow AI’s clean map, then run the full <code>node --test</code> suite:</p>

<pre><code class="language-bash">node chay/swarch-6-4-context-map/03-context-map-validator.ts
node --test chay/swarch-6-4-context-map/04-context-map-fitness.test.ts</code></pre>

<div class="out">=== DEMO 3: CONTEXT MAP &amp; ACL BOUNDARY AUDITOR ===

[Fixture: bad-context-map + bad-src] Verdict: FAIL | violations=6
  - CONFORMIST_TO_LEGACY_BBOM (BAD-01): LabSchedulingAndLending (CORE) conforms directly to legacy UniversityLegacySIS — wrap with ACL instead
  - UNREALISTIC_EXTERNAL_PARTNERSHIP (BAD-02): PARTNERSHIP declared with external legacy context UniversityLegacySIS (no shared sprint cadence)
  - OHS_WITHOUT_VERSIONED_PL (BAD-03): CampusOperations -&gt; LabSchedulingAndLending uses OHS_PL without a versioned publishedLanguageSchema (*.vN)
  - OHS_WITHOUT_VERSIONED_PL (BAD-04): CampusOperations -&gt; IoTSafetyAndTelemetry uses OHS_PL without a versioned publishedLanguageSchema (*.vN)
  - OHS_WITHOUT_VERSIONED_PL (BAD-05): CampusOperations -&gt; AiLabAssistant uses OHS_PL without a versioned publishedLanguageSchema (*.vN)
  - DIRECT_LEGACY_IMPORT_BYPASS (contexts/lab-scheduling/domain/borrow-policy.ts): Non-ACL file imports legacy SIS type directly (must live under /acl/)

[Real LabFlow: labflow-context-map + clean-src] Verdict: PASS | violations=0
  Contexts=6 | Relationships=8 | Patterns=ACL,CUSTOMER_SUPPLIER,PARTNERSHIP,OHS_PL,CONFORMIST,SEPARATE_WAYS</div>

<div class="out">✔ 1. Strict ACL allows valid high-voltage borrower SE180412 (0.881667ms)
✔ 2. Strict ACL catches comma-formatted debt and HV_REVOKED that NaiveConformist missed (0.198208ms)
✔ 3. Strict ACL fails closed on delimiter smuggling and unknown status code 07 (0.1015ms)
✔ 4. Published Language v1.1 additive optional field is backward-compatible while renames fail (0.128583ms)
✔ 5. Context Map validator catches legacy Conformist, fake Partnership, unversioned OHS, and legacy imports outside /acl/ (0.610792ms)
✔ 6. LabFlow AI production Context Map and clean-src pass with zero violations (0.427125ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 88.120084</div>

<h3>6. On the Spring Boot 3.x and Java 21 side</h3>
<p>If your team builds LabFlow AI (or your OJT project at FPT Software) with <strong>Java 21 + Spring Boot 3.x</strong>, the exact same Context Mapping architecture maps cleanly onto Java’s modern type system (<a href="/courses/spring-boot/learn?lessonSlug=sb-moc-2">Spring Boot · Milestone 2</a>), Spring’s <code>RestClient</code>, and Spring Modulith / ArchUnit (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>):</p>

<table>
  <thead>
    <tr>
      <th>Context Mapping Piece</th>
      <th>Node.js / TypeScript Equivalent</th>
      <th>Spring Boot 3.x / Java 21 Equivalent</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>ACL Translator + Fail-Closed Result</strong></td>
      <td><code>LegacySisTranslator</code> + discriminated union / <code>LegacyContractDriftError</code></td>
      <td>Package-private <code>LegacySisDto</code> record + <code>sealed interface AclResult</code> (<code>Translated | ContractDrift</code>) + pattern-matching <code>switch</code></td>
    </tr>
    <tr>
      <td><strong>ACL Legacy Facade</strong></td>
      <td><code>fetch</code> + <code>AbortController</code> timeout inside <code>acl/</code></td>
      <td><code>@Component</code> Adapter using Spring <code>RestClient</code> with connect/read timeouts inside <code>lending.acl</code> package</td>
    </tr>
    <tr>
      <td><strong>OHS + Published Language</strong></td>
      <td><code>ohs/room-catalog-v1.ts</code> + OpenAPI/JSON Schema</td>
      <td><code>@NamedInterface("catalog-v1")</code> public DTO records + versioned <code>@RestController</code> (<code>/api/v1/rooms</code>)</td>
    </tr>
    <tr>
      <td><strong>Automated ACL Isolation</strong></td>
      <td><code>03-context-map-validator.ts</code> + <code>node --test</code></td>
      <td>Spring Modulith <code>ApplicationModules.of(...).verify()</code> + ArchUnit rule forbidding <code>..domain..</code> from depending on <code>..acl.dto..</code></td>
    </tr>
  </tbody>
</table>

<p><strong>Runnable Demo 5 (pure OpenJDK 21 — <code>05-JavaAclContextMapDemo.java</code>):</strong> Requires <strong>JDK 21+</strong> (Java 21’s single-file source launcher runs the <code>.java</code> file directly without a separate <code>javac</code> step). Watch Java 21’s <code>sealed interface</code> force every caller to handle <code>AclResult.ContractDrift</code> explicitly at compile time:</p>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/swarch-6-4-context-map/05-JavaAclContextMapDemo.java (ran on OpenJDK 21.0.9)</span>
sealed interface AclResult permits AclResult.Translated, AclResult.ContractDrift {
    record Translated(BorrowerStanding standing) implements AclResult {}
    record ContractDrift(String studentRefId, String errorCode) implements AclResult {}
}

<span class="tok-comment">// Exhaustive switch guarantees nobody ignores an upstream legacy contract drift</span>
String line = switch (result) {
    case AclResult.Translated t -&gt; String.format(
        "student=%s -&gt; TRANSLATED | standing=%s | clearance=%s | debt=%d | canBorrowHV=%s",
        t.standing().studentRefId(), t.standing().standing(), t.standing().clearance(),
        t.standing().unpaidTuitionVnd(), t.standing().canBorrowHighVoltage(today));
    case AclResult.ContractDrift d -&gt; String.format(
        "student=%s -&gt; REJECTED_BY_ACL | error=%s", d.studentRefId(), d.errorCode());
};</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Requires JDK 21+ (single-file source execution)</span>
java chay/swarch-6-4-context-map/05-JavaAclContextMapDemo.java</code></pre>

<div class="out">=== JAVA 21 ACL TRANSLATION DEMO ===
student=SE180412 -&gt; TRANSLATED | standing=ACTIVE | clearance=HIGH_VOLTAGE | debt=0 | canBorrowHV=true
student=SE180999 -&gt; TRANSLATED | standing=ACTIVE | clearance=NONE | debt=1500000 | canBorrowHV=false
student=SE181204 -&gt; REJECTED_BY_ACL | error=UNRECOGNIZED_FLAG_TOKEN:NOTE=ok
student=SE182001 -&gt; REJECTED_BY_ACL | error=UNKNOWN_ACADEMIC_STATUS_CODE:07</div>

<p><strong>Illustrative Spring Boot 3.x + Spring Modulith boundary configuration</strong> <em>(not executed in this lesson — requires a Spring Boot / Maven project; the equivalent ACL translation and boundary verification ran in Demos 3 and 5 above)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// 1. Package metadata in campusops/ohs/package-info.java — exposes ONLY Published Language v1</span>
@org.springframework.modulith.NamedInterface("catalog-v1")
package com.labflow.campusops.ohs;

<span class="tok-comment">// 2. Package metadata in lending/package-info.java — declares explicit upstream dependency</span>
@org.springframework.modulith.ApplicationModule(
    allowedDependencies = { "campusops::catalog-v1" }
)
package com.labflow.lending;

<span class="tok-comment">// 3. ArchUnit rule keeping LegacySisDto strictly inside lending.acl</span>
ArchRule legacyTypesStayInAcl = noClasses()
    .that().resideInAPackage("..lending.domain..")
    .should().dependOnClassesThat().resideInAPackage("..lending.acl.legacy..");</code></pre>

<h3>7. Architectural trade-offs &amp; ADR-0039 for LabFlow AI</h3>
<p>Every Context Mapping pattern trades <strong>translation effort</strong> against <strong>semantic coupling</strong> and <strong>organizational coordination</strong>. Never treat ACL or OHS as universally "better" than Conformist or Separate Ways:</p>

<table>
  <thead>
    <tr>
      <th>Pattern</th>
      <th>What You Gain</th>
      <th>What You Pay</th>
      <th>When NOT to Use</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Anti-Corruption Layer (ACL)</strong></td>
      <td>Complete protection of Core Ubiquitous Language; single choke point for fail-closed validation and legacy schema drift.</td>
      <td>Mapping code, test fixtures for legacy quirks, and loud failures requiring a quick fix when upstream legitimately adds a new valid code.</td>
      <td>Do NOT build a thick ACL against a clean, well-standardized external API (like OIDC) or a friendly internal service you can negotiate via Customer–Supplier / OHS+PL.</td>
    </tr>
    <tr>
      <td><strong>Open Host Service + Published Language</strong></td>
      <td>1 upstream serves N consumers cleanly without N bespoke adapters; internal DB refactors never break consumers.</td>
      <td>Contract governance, schema versioning discipline, and deprecation cycles (<a href="/courses/api-design/learn?lessonSlug=api-4-1-thay-doi">API Design 4.1</a>).</td>
      <td>Overkill when an upstream context has only 1 tightly aligned consumer during early prototype exploration.</td>
    </tr>
    <tr>
      <td><strong>Conformist</strong></td>
      <td>Zero translation boilerplate; fastest integration speed.</td>
      <td>Zero protection from upstream model changes or awkward naming.</td>
      <td>NEVER use Conformist between a Core Bounded Context and a legacy Big Ball of Mud.</td>
    </tr>
    <tr>
      <td><strong>Partnership</strong></td>
      <td>High discovery speed when two sub-teams invent a brand-new cross-context flow together.</td>
      <td>Coupled sprint planning and synchronized releases between both teams.</td>
      <td>Never declare Partnership with an external department or across 3+ squads with independent roadmaps.</td>
    </tr>
  </tbody>
</table>

<p><strong>ADR-0039 (copy-ready MADR template saved at <code>chay/swarch-6-4-context-map/ADR-0039-labflow-context-map-and-legacy-sis-acl.md</code>):</strong> Continuing directly from <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">ADR-0038</a>, here is the recorded Context Map decision for LabFlow AI:</p>
<ul>
  <li><strong>Status:</strong> Accepted (2026-12-06) · <strong>Scope:</strong> LabFlow AI Phase 1–2 Modular Monolith + External University Integrations.</li>
  <li><strong>Chosen Outcome:</strong> Store a machine-validated Context Map in <code>context-map/labflow-context-map.json</code> with: (1) strict fail-closed <strong>ACL</strong> for <code>UniversityLegacySIS → LabSchedulingAndLending</code>; (2) <strong>OHS + Published Language</strong> (<code>labflow.room-catalog.v1</code>) from <code>CampusOperations</code> to Lending, IoT, and AI Assistant; (3) <strong>Customer–Supplier</strong> for Lending → IoT Safety; (4) time-boxed Phase 1–2 <strong>Partnership</strong> for Lending ↔ CampusOps maintenance handoff; (5) thin edge <strong>Conformist</strong> for <code>UniversitySSO</code> OIDC claims; and (6) <strong>Separate Ways</strong> between <code>UniversityLegacySIS</code> and <code>AiLabAssistant</code>.</li>
  <li><strong>Rejected Options:</strong> (A) Conformist to <code>UniversityLegacySIS</code> (rejected due to fail-open safety bugs and Core language pollution); (B) thick ACL between every pair of internal contexts (rejected due to unnecessary translation overhead); (C) wide Shared Kernel across all 4 contexts (rejected because it resurrects the banned <code>GodUser</code>).</li>
  <li><strong>Revisit Triggers:</strong> (1) Lending and CampusOps split into independent release cadences → evolve <code>REL-03</code> from Partnership to OHS+PL or domain events; (2) University retires Legacy SIS for a modern OpenAPI v2 service → shrink ACL to a thin adapter; (3) LabFlow begins replacing legacy campus screens directly → adopt Strangler Fig (<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Lesson 10.4</a>).</li>
</ul>

<h3>8. How real companies do this at work</h3>
<ul>
  <li><strong>Negotiating legacy integrations in outsourcing (e.g., OJT at FPT Software):</strong> When your squad is hired to build a modern Node.js or Spring Boot web app that connects to a client’s 15-year-old SAP, Oracle ERP, or mainframe system, remember: <em>you almost never have Customer–Supplier power over the client’s core ERP team</em>. Senior architects explicitly estimate 1–2 dedicated ACL tasks in the project proposal (capturing sample payloads, building a strict translator, adding contract-drift alerts) instead of promising "we will just call their API directly in 2 days."</li>
  <li><strong>Keeping the Context Map alive in Git &amp; PR reviews:</strong> Mature teams keep a lightweight Context Map descriptor (JSON, YAML, or Context Mapper DSL) alongside their ADRs (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a>). Whenever a PR adds a brand-new cross-context HTTP call or message topic, reviewers ask two mandatory questions: <em>"Which Context Map edge does this belong to?"</em> and <em>"Who owns the contract test?"</em></li>
  <li><strong>Pairing Context Maps with Contract Tests in CI:</strong> For every <strong>Customer–Supplier</strong> or <strong>OHS + Published Language</strong> arrow, teams automate backward-compatibility checks (OpenAPI diff or Consumer-Driven Contract Tests with Pact — covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-5-contract-test">Lesson 10.5</a>). For every <strong>ACL</strong> arrow facing an uncooperative legacy upstream, teams add nightly synthetic/canary contract probes against staging so schema drift alerts Slack before students or customers hit production.</li>
  <li><strong>Discovering the map collaboratively:</strong> Nobody invents a Context Map alone in a dark room. In <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Lesson 6.5</a>, you will see how a two-hour <strong>EventStorming</strong> workshop with stakeholders naturally reveals Context boundaries, hotspots, and upstream/downstream arrows on one sticky-note wall.</li>
</ul>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] What is an Anti-Corruption Layer (ACL), and how is it different from a regular GoF Adapter pattern?</strong><br>
  <em>Model answer:</em> A GoF Adapter converts one class interface into another at the code level; an ACL is a <em>strategic architectural boundary</em> (typically composed of a Facade, Adapter, and Translator) that shields an entire Bounded Context’s domain model and Ubiquitous Language from an incompatible or messy upstream model so legacy concepts never leak inward.<br>
  <em>Follow-up "why?":</em> "Why should an ACL fail closed on an unknown upstream status code instead of defaulting to a fallback value?" → Because silently defaulting an unknown status (like a new disciplinary suspension code) creates fail-open business/security bugs that stay invisible until real damage happens.<br>
  <em>Common trap:</em> Saying "an ACL is just a DTO mapper that converts snake_case to camelCase" (describing a Pass-Through ACL!).</li>

  <li><strong>[Fresher / 1–2 years] When is Conformist actually the RIGHT choice instead of writing an ACL?</strong><br>
  <em>Model answer:</em> When you have zero leverage over Upstream, Upstream’s model is already clean and standardized (for example, OIDC JWT claims or a clean industry standard), and you are integrating at a Generic or thin Supporting edge where translating into a second nearly identical model would only add maintenance overhead.<br>
  <em>Follow-up "why?":</em> "What if that clean upstream later becomes messy or your edge grows into a Core domain?" → Then you introduce an ACL at the boundary and record the shift in an ADR — Context Map patterns are meant to evolve.<br>
  <em>Common trap:</em> Treating Conformist as an "anti-pattern" that should never be used anywhere.</li>

  <li><strong>[Mid / 2–3 years] Explain Upstream vs. Downstream and compare Customer–Supplier, Open Host Service + Published Language, and Partnership.</strong><br>
  <em>Model answer:</em> Upstream’s decisions affect Downstream’s success, not vice versa. In <strong>Partnership</strong>, two equal squads share a release goal and co-evolve together. In <strong>Customer–Supplier</strong>, Downstream can negotiate requirements and contract tests into Upstream’s backlog. When one Upstream serves many Downstream consumers, bespoke Customer–Supplier work does not scale, so Upstream exposes a single general-purpose <strong>Open Host Service</strong> speaking a versioned <strong>Published Language</strong> schema.<br>
  <em>Follow-up "why?":</em> "Why do teams often mistake wishful thinking for Customer–Supplier?" → Because org charts look collaborative on paper, but if Upstream’s PM never prioritizes Downstream’s tickets, Downstream actually has no leverage and must protect itself with Conformist or ACL.<br>
  <em>Common trap:</em> Describing Upstream/Downstream purely as "who sends the HTTP request" instead of who controls the model, schema, and schedule.</li>

  <li><strong>[Senior / 3+ years] You must integrate a critical new Core service with an external legacy ERP whose undocumented status codes change twice a year with zero notice. How do you design the boundary and operations?</strong><br>
  <em>Model answer:</em> Draw the legacy ERP explicitly as a Big Ball of Mud on the Context Map and place a strict fail-closed <strong>ACL</strong> in front of our Core context (isolated in its own module/package with static CI import rules). Inside the ACL, use explicit allow-list translators and strict parsers (no permissive <code>Number()</code> or substring matches). Operationally, quarantine unmapped records into an exception/review queue with structured alerts (rather than silently guessing), log raw masked payloads for diagnosis, add a staging contract-drift probe, and align an SLA/escalation channel with the ERP vendor.<br>
  <em>Follow-up "why?":</em> "Would you use a Shared Kernel with the ERP team to avoid drift?" → Never — a Shared Kernel requires high trust, shared CI, and compatible codebases; sharing code with an external legacy ERP locks your deployment to theirs.<br>
  <em>Common trap:</em> Only talking about retry/circuit breakers (transport resilience) while forgetting semantic translation and fail-closed schema-drift detection.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Break and fix the Legacy SIS ACL:</strong> Open <code>chay/swarch-6-4-context-map/01-conformist-vs-acl-legacy-sis.ts</code>. Add a fifth test case in <code>SAMPLE_LEGACY_RECORDS</code> for student <code>SE183333</code> whose card expired last month (<code>NGAY_HET_HAN_THE: "01/11/2026"</code>) and another case with an invalid date format (<code>"2026-12-31"</code> instead of <code>DD/MM/YYYY</code>). Run <code>node chay/swarch-6-4-context-map/01-conformist-vs-acl-legacy-sis.ts</code> and verify that the expired card returns <code>DENIED (STUDENT_CARD_EXPIRED)</code> while the malformed date fails closed with <code>REJECTED_BY_ACL (INVALID_LEGACY_DATE)</code>.</li>
  <li><strong>Evolve the Published Language safely:</strong> Open <code>chay/swarch-6-4-context-map/02-ohs-published-language.ts</code>. Add an optional field <code>emergencyShutoffPanelId?: string</code> to <code>PL_V1_1_ADDITIVE_FIELDS</code> and run Demo 2 to confirm <code>compatible=true</code>. Then flip <code>required: true</code> on that new field and verify the compatibility checker flags <code>ADDED_REQUIRED_FIELD_IN_SAME_MAJOR</code>.</li>
  <li><strong>Test the Context Map CI guard:</strong> In <code>chay/swarch-6-4-context-map/context-map/labflow-context-map.json</code>, temporarily change <code>REL-01</code>’s pattern from <code>"ACL"</code> to <code>"CONFORMIST"</code>, run <code>node --test chay/swarch-6-4-context-map/04-context-map-fitness.test.ts</code> to watch Test #6 turn RED, then revert it to <code>"ACL"</code> so all 6 tests turn GREEN again.</li>
  <li><strong>Map your own capstone/side project:</strong> Copy <code>context-map/labflow-context-map.json</code> for your own project, list at least 3 internal contexts and 1 external API (e.g., VNPay, Google OAuth, or a campus portal), and justify every edge in a short 10-line ADR.</li>
</ol>
<p><strong>Done when:</strong> <code>node --test chay/swarch-6-4-context-map/04-context-map-fitness.test.ts</code> passes <code>6/6</code> (or <code>7/7</code> with your added test), your temporary <code>CONFORMIST</code> experiment tripped Test #6 red, and your custom Context Map JSON passes <code>validateContextMap</code> with <code>violations=0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Context Map</span><span class="v">A strategic map documenting all Bounded Contexts, their Upstream/Downstream team power dynamics, and the exact model-translation patterns connecting them.</span></div>
  <div class="kv"><span class="k">Upstream [U] / Downstream [D]</span><span class="v">Directional influence between two contexts: Upstream’s schema and schedule decisions affect Downstream, while Downstream’s changes rarely affect Upstream.</span></div>
  <div class="kv"><span class="k">Partnership [P]</span><span class="v">Two aligned internal teams with equal leverage that coordinate sprints and interfaces tightly because they succeed or fail together.</span></div>
  <div class="kv"><span class="k">Customer–Supplier [C/S]</span><span class="v">A collaborative Upstream–Downstream relationship where Downstream can negotiate backlog priorities and contract tests with Upstream.</span></div>
  <div class="kv"><span class="k">Conformist [CF]</span><span class="v">Downstream has no leverage over Upstream and chooses to adopt Upstream’s model directly — safe only when Upstream’s model is clean and standardized.</span></div>
  <div class="kv"><span class="k">Anti-Corruption Layer [ACL]</span><span class="v">A dedicated translation boundary (Facade + Adapter + Translator) built by Downstream to isolate its pure domain model from a messy or legacy Upstream.</span></div>
  <div class="kv"><span class="k">Open Host Service [OHS]</span><span class="v">A clean, general-purpose protocol/API exposed by one Upstream context so many Downstream consumers can integrate without custom one-off adapters.</span></div>
  <div class="kv"><span class="k">Published Language [PL]</span><span class="v">A well-documented, versioned interchange schema (such as OpenAPI JSON Schema or Protobuf) paired with an OHS to decouple consumers from internal DB tables.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A <strong>Context Map</strong> captures both <em>organizational power</em> (Upstream/Downstream/Partnership) and <em>model translation</em> — always map current reality first, never wishful thinking.</li>
  <li>Choose patterns deliberately: <strong>Separate Ways</strong> when integration isn’t worth it, <strong>Partnership</strong> for 2 tightly co-evolving internal squads, <strong>Customer–Supplier</strong> when Downstream has real backlog influence, <strong>OHS + Published Language</strong> for 1-to-many upstream APIs, thin <strong>Conformist</strong> for clean standards like OIDC, and <strong>ACL</strong> for legacy or quirky upstreams.</li>
  <li>Never let a legacy Big Ball of Mud leak into a Core Bounded Context: build a <strong>fail-closed Anti-Corruption Layer</strong> (allow-list translators, strict parsers, zero raw legacy imports outside <code>/acl/</code>) to block silent data corruption and delimiter-smuggling attacks.</li>
  <li>Avoid the <strong>Pass-Through ACL</strong> trap: an ACL must translate domain concepts and invariants, not merely convert <code>SNAKE_CASE</code> to <code>camelCase</code>.</li>
  <li>Keep the Context Map alive in Git as machine-validated JSON/DSL paired with automated CI fitness tests (Demo 3 &amp; Demo 4) and Spring Modulith / ArchUnit checks.</li>
  <li>Next in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Lesson 6.5</a>: how to run a live <strong>EventStorming</strong> workshop to discover Bounded Contexts, domain events, and Context Map arrows with real stakeholders.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model (Simon Brown)</span><span class="lc-sub">Compare runtime Context/Container diagrams with strategic DDD Context Maps so each diagram answers the right question.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (ADR Hub)</span><span class="lc-sub">Official MADR templates and lifecycle guidance for recording Context Map and ACL trade-offs like ADR-0039.</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Team Topologies (Skelton &amp; Pais)</span><span class="lc-sub">Connects DDD Context Mapping patterns (Partnership, OHS, Customer–Supplier) directly to team interaction modes.</span></span>
</a>
<a class="link-card" href="https://docs.pact.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Pact — Consumer-Driven Contract Testing</span><span class="lc-sub">Official docs for automating Customer–Supplier and Open Host Service contract verification in CI (preview for Lesson 10.5).</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith Official Documentation</span><span class="lc-sub">Enforcing explicit Named Interfaces (Published Language) and Allowed Dependencies between Bounded Contexts in Spring Boot 3.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for native TypeScript stripping and node:test used to run our ACL and Context Map fitness tests with zero dependencies.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.4 · Domain-Driven Design chiến lược</span>
<h2>Context map: làm rõ quyền lực giữa các đội và cách dịch mô hình trước khi hệ cũ rối rắm làm hỏng tích hợp</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a>, bạn đã chia LabFlow AI thành bốn <strong>Bounded Context</strong> (ngữ cảnh giới hạn) sạch sẽ (<code>LabSchedulingAndLending</code>, <code>IoTSafetyAndTelemetry</code>, <code>AiLabAssistant</code> và <code>CampusOperations</code>) bên trong một Modular Monolith. Nhưng các ngữ cảnh không bao giờ sống trên ốc đảo: Mượn thiết bị (Lending) phải tra tình trạng sinh viên từ cổng hệ thống cũ của trường, An toàn IoT cần lịch đặt phòng từ Lending, còn cả ba ngữ cảnh đều đọc danh mục phòng lab từ Campus Operations. Một <strong>Context Map</strong> (bản đồ ngữ cảnh) đặt tên tường minh cho mọi mũi tên tích hợp theo hai chiều cùng lúc — <em>đội nào nắm quyền quyết định</em> và <em>mô hình được dịch qua ranh giới ra sao</em> — để không bao giờ vô tình để một lược đồ (schema) cũ kỹ làm nhiễm bẩn miền Cốt lõi của bạn.</p>

<div class="callout ok"><p>↪ <strong>Đã học trên nền tảng ở</strong> (chỉ nhắc ngắn phần nền — bài này không giảng lại kiến thức cơ bản):</p>
<ul>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 · Bài 7.2 — Kiến trúc hiện đại</a>: giới thiệu một dòng khái niệm Bounded Context và Định luật Conway, chưa đi vào các mẫu Context Mapping.</li>
  <li><a href="/courses/api-design/learn?lessonSlug=api-4-1-thay-doi">API Design · Bài 4.1 — Thay đổi phá vỡ và không phá vỡ</a> và <a href="/courses/api-design/learn?lessonSlug=api-7-1-openapi">Bài 7.1 — OpenAPI 3.1</a>: đã dạy chi tiết quy tắc tương thích phiên bản payload REST và viết hợp đồng OpenAPI.</li>
  <li><a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-3-3-seam">Đọc code cũ &amp; Refactor · Bài 3.3 — Seam và cắt phụ thuộc</a>: đã dạy kỹ thuật bọc seam ở mức lớp trong code cũ.</li>
</ul>
<p>Trong bài này chúng ta đi sâu vào <strong>Context Mapping trong DDD chiến lược</strong>: phân biệt quan hệ Upstream <code>[U]</code> (thượng nguồn) vs. Downstream <code>[D]</code> (hạ nguồn), nắm trọn bộ 9 mẫu Context Mapping chuẩn (Evans 2003 và <em>DDD Reference</em> 2015, Vernon 2013 — trọng tâm sáu mẫu: Đối tác, Khách–Nhà cung cấp, Tuân theo, Lớp chống hỏng ACL, Dịch vụ mở OHS và Ngôn ngữ công bố PL), vẽ và tự động kiểm tra một <strong>Context Map sống</strong> trong Git cho LabFlow AI, tự tay dựng một <strong>Lớp chống hỏng (Anti-Corruption Layer — ACL)</strong> đóng an toàn (fail-closed) chạy thật bằng Node.js/TypeScript và Java 21 khi nối hệ cũ của trường, mổ xẻ kịch bản mô phỏng sự cố lách quyền qua chuỗi phân cách song song với dị biệt thượng nguồn thật trên <code>cuongthai.com</code>, và chốt bản đồ bằng <strong>ADR-0039</strong>.</p></div>

<h3>1. Quan hệ giữa đội và giữa mô hình: Upstream [U], Downstream [D] và 9 mẫu Context Mapping</h3>
<p>Khi lập trình viên mới ra trường vẽ sơ đồ tích hợp, họ thường vẽ một mũi tên trơn <code>A → B</code> kèm chữ <code>HTTP JSON</code>. Mũi tên đó giấu nhẹm đi hai câu hỏi thật sự làm sập dự án khi lên production: <em>"Nếu Đội A tự ý đổi mã trạng thái vào tối thứ Sáu, Đội B có quyền gì để cản họ không?"</em> và <em>"Đội B có chép nguyên cấu trúc dữ liệu rối rắm của Đội A vào thẳng nghiệp vụ của mình, hay có trạm dịch ngay ngoài cửa?"</em></p>

<p><strong>Liên tưởng đời thường — Hiệp ước biên giới giữa các quốc gia:</strong> Hai nước láng giềng giao thương hằng ngày nhưng không bao giờ gộp chung luật pháp, tiền tệ và ngôn ngữ. Loại hiệp ước họ ký phụ thuộc vào <strong>tương quan quyền lực</strong> và <strong>mức độ tin cậy</strong>:</p>
<ul>
  <li>Hai nước đồng minh ngang hàng cùng xây chung một cây cầu và cùng hưởng lợi hoặc cùng chịu thiệt (<strong>Partnership — Đối tác</strong>).</li>
  <li>Một khách hàng lớn đặt hàng theo tiêu chuẩn với nhà cung cấp sẵn sàng lắng nghe yêu cầu (<strong>Customer–Supplier — Khách–Nhà cung cấp</strong>).</li>
  <li>Một quốc đảo nhỏ chấp nhận dùng luôn đồng USD vì không có quyền thay đổi chính sách tiền tệ của Mỹ — và đồng USD vốn đã chuẩn sạch để dùng thẳng (<strong>Conformist — Tuân theo</strong>).</li>
  <li>Một nước giao thương với láng giềng có thị trường hỗn loạn buộc phải lập <strong>trạm hải quan kiểm dịch kiêm quầy đổi tiền</strong> ngay cửa khẩu để hàng lỗi và tiền giả không bao giờ lọt vào nội địa (<strong>Anti-Corruption Layer — Lớp chống hỏng</strong>).</li>
  <li>Một cảng quốc tế bận rộn ban hành duy nhất một mẫu tờ khai hải quan chuẩn và làn tàu mở để năm mươi nước tự nối vào thay vì ký năm mươi hiệp ước riêng lẻ (<strong>Open Host Service + Published Language — Dịch vụ mở + Ngôn ngữ công bố</strong>).</li>
  <li>Hai vùng đất quá xa nhau thấy chi phí làm đường vượt xa lợi ích nên chủ động không mở đường nối (<strong>Separate Ways — Đường ai nấy đi</strong>).</li>
</ul>

<p><strong>Upstream <code>[U]</code> (thượng nguồn) vs. Downstream <code>[D]</code> (hạ nguồn) — đọc chiều ảnh hưởng, không chỉ đọc chiều dữ liệu:</strong> Trong cuốn <em>Domain-Driven Design</em> (2003) của Eric Evans, mọi quan hệ tích hợp bất đối xứng đều có một bên <strong>Upstream (U)</strong> và một bên <strong>Downstream (D)</strong>. Quyết định của Upstream (đổi schema, đổi lịch phát hành, đổi luật miền) tác động trực tiếp lên thành bại của Downstream; còn thay đổi ở Downstream hiếm khi ảnh hưởng ngược lên Upstream. Thường dữ liệu chảy từ <code>U → D</code> (ví dụ <code>UniversityLegacySIS [U]</code> cấp hồ sơ sinh viên cho <code>LabSchedulingAndLending [D]</code>), nhưng ngay cả khi Downstream gửi lệnh ghi sang Upstream thì Upstream vẫn là bên nắm hợp đồng API và lịch triển khai. Lưu ý rằng <strong>không phải mẫu nào cũng có <code>U/D</code></strong>: <strong>Partnership</strong> (Đối tác) và <strong>Shared Kernel</strong> (Nhân dùng chung) là <em>quan hệ đối xứng</em> giữa các đội ngang hàng nên không có U/D. Ba mẫu còn lại — <strong>Separate Ways</strong> (không tích hợp), <strong>Big Ball of Mud</strong> (nhãn cách ly hệ cũ, ví dụ gắn kèm lên một nút thượng nguồn như <code>[U, BBoM]</code>) và <strong>Published Language</strong> (bản thân lược đồ trao đổi công khai, thường đi cặp với OHS dạng <code>[U: OHS, PL]</code>) — là <em>ghi chú ranh giới hoặc hợp đồng</em>, chứ tự thân không phải quan hệ quyền lực U/D.</p>

<p><strong>Bộ 9 mẫu Context Mapping chuẩn (Evans 2003 và <em>DDD Reference</em> 2015, Vernon 2013)</strong> gồm 7 mẫu gốc trong sách DDD (2003) của Eric Evans — Shared Kernel, Customer–Supplier, Conformist, Anti-Corruption Layer, Open Host Service, Published Language và Separate Ways — cộng thêm <strong>Partnership</strong> (được bổ sung sau ở Vaughn Vernon, <em>Implementing Domain-Driven Design</em>, 2013 và <em>DDD Reference</em> của Evans, 2015) và nhãn cách ly <strong>Big Ball of Mud</strong> (tác giả gốc Brian Foote &amp; Joseph Yoder, 1997, được Evans nhắc tới để khoanh vùng hệ cũ). Dưới đây là đủ 9 mẫu (sáu mẫu trọng tâm ở tiêu đề bài cộng ba mẫu còn lại bạn bắt buộc phải nhận diện để không có điểm mù):</p>

<table>
  <thead>
    <tr>
      <th>Mẫu &amp; Ký hiệu</th>
      <th>Chiều / Quan hệ đội</th>
      <th>Cách hai mô hình tương tác</th>
      <th>Khi nào nên chọn</th>
      <th>Rủi ro lớn nhất</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Partnership</strong> <em>(Đối tác)</em> <code>[P]</code><br><em>(Vernon 2013 / Evans 2015)</em></td>
      <td>Đối xứng — không có U/D (2 đội nội bộ ngang quyền)</td>
      <td>Hai đội cùng tiến hoá giao diện trong cùng nhịp sprint; cùng thắng hoặc cùng trượt mốc.</td>
      <td>Hai nhóm nội bộ nhỏ đang cùng khám phá một luồng gắn chặt ở giai đoạn đầu (vd. LabFlow Giai đoạn 1–2: Lending ↔ CampusOps bàn giao máy hỏng).</td>
      <td>Vỡ trận khi vượt quá 2 đội hoặc khi hai phòng ban có lộ trình và lịch phát hành lệch nhau.</td>
    </tr>
    <tr>
      <td><strong>Customer–Supplier</strong> <em>(Khách–Nhà cung cấp)</em> <code>[U/D: C/S]</code></td>
      <td>Upstream = Nhà cung cấp, Downstream = Khách hàng (có thương lượng)</td>
      <td>Upstream ưu tiên ticket yêu cầu từ Downstream trong backlog và chạy test hợp đồng của Downstream trước khi sửa API.</td>
      <td>Các đội nội bộ cùng công ty nơi Upstream thật sự dành nguồn lực sprint hỗ trợ Downstream (vd. Lending <code>[U]</code> → IoT Safety <code>[D]</code>).</td>
      <td>Biến thành lời nói dối trên giấy nếu quản lý của Upstream chưa bao giờ xếp việc của Downstream vào sprint.</td>
    </tr>
    <tr>
      <td><strong>Conformist</strong> <em>(Tuân theo)</em> <code>[U] → [D: CF]</code></td>
      <td>Upstream không chiều Downstream (Downstream không có quyền thương lượng)</td>
      <td>Downstream dùng thẳng mô hình và từ vựng của Upstream, tốn 0 công dịch.</td>
      <td>Mô hình Upstream đã sạch, chuẩn hoá tốt, hoặc Downstream là lớp rìa Generic/Supporting mỏng (vd. JWT chuẩn OIDC từ <code>UniversitySSO</code>).</td>
      <td>Thảm hoạ nếu Upstream là hệ cũ rối rắm: mã xấu và thay đổi đột ngột sẽ làm hỏng sạch miền Cốt lõi.</td>
    </tr>
    <tr>
      <td><strong>Anti-Corruption Layer</strong> <em>(Lớp chống hỏng — ACL)</em> <code>[U] → [D: ACL]</code></td>
      <td>Upstream không chiều Downstream (Downstream không có quyền thương lượng)</td>
      <td>Downstream dựng một lớp rào dịch chuyên trách (Facade + Adapter + Translator) biến mô hình xấu của Upstream thành Ngôn ngữ chung sạch của mình.</td>
      <td>Một ngữ cảnh <strong>Cốt lõi (Core)</strong> nối vào ERP/SIS cũ, dịch vụ bên thứ ba lắm tật, hoặc bất kỳ mô hình nào có nguy cơ làm hỏng bất biến nghiệp vụ.</td>
      <td>Tốn công viết và bảo trì bộ dịch; vô tác dụng nếu viết ẩu thành lớp chuyển tiếp trơ (pass-through).</td>
    </tr>
    <tr>
      <td><strong>Open Host Service</strong> <em>(Dịch vụ mở — OHS)</em> <code>[U: OHS]</code></td>
      <td>1 Upstream phục vụ nhiều Downstream</td>
      <td>Upstream mở một giao thức/API dùng chung sạch sẽ, có tài liệu (REST, gRPC, event) thay vì viết từng cổng vá riêng cho từng bên gọi.</td>
      <td>Nhiều ngữ cảnh cùng cần một năng lực chung (vd. <code>CampusOperations</code> cung cấp danh mục phòng/thiết bị cho Lending, IoT và Trợ lý AI).</td>
      <td>Đòi hỏi kỷ luật vòng đời API và tương thích ngược nghiêm ngặt — làm gãy OHS là gãy hàng loạt bên tiêu thụ cùng lúc.</td>
    </tr>
    <tr>
      <td><strong>Published Language</strong> <em>(Ngôn ngữ công bố — PL)</em> <code>[U: PL]</code></td>
      <td>Ghi chú hợp đồng — tự thân không phải U/D (thường đi cặp với OHS: <code>[U: OHS, PL]</code>)</td>
      <td>Một lược đồ trao đổi công khai, có phiên bản rõ ràng (OpenAPI JSON Schema, Protobuf, AsyncAPI, iCalendar, HL7/FHIR) tách rời bảng CSDL nội bộ của Upstream.</td>
      <td>Mỗi khi OHS hoặc luồng sự kiện vượt qua ranh giới đội/tổ chức và cần hợp đồng rõ ràng, kiểm tra được bằng máy.</td>
      <td>Tốn công quản trị phiên bản schema; dễ bị cám dỗ lộ thẳng entity ORM nội bộ ra ngoài.</td>
    </tr>
    <tr>
      <td><strong>Shared Kernel</strong> <em>(Nhân dùng chung)</em> <code>[SK]</code></td>
      <td>Đối xứng — không có U/D (2 đội hợp tác cực chặt)</td>
      <td>Hai ngữ cảnh chủ động dùng chung một phần <em>rất nhỏ</em>, được kiểm soát phiên bản chặt của mã/mô hình miền (vd. Value Object bất biến <code>MoneyVnd</code> hoặc <code>StudentRefId</code>).</td>
      <td>Chỉ khi sao chép thật sự gây hại VÀ cả hai đội chạy chung bộ test CI, cam kết không sửa nhân đơn phương.</td>
      <td>Rất dễ phình thành bãi rác <code>packages/shared/GodUser.ts</code> khoá chặt lịch deploy của mọi đội (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Separate Ways</strong> <em>(Đường ai nấy đi)</em></td>
      <td>Ghi chú ranh giới — không tích hợp, không có U/D</td>
      <td>Không dùng chung code, không gọi API, không đồng bộ — mỗi ngữ cảnh tự giải quyết nhu cầu nhỏ của mình.</td>
      <td>Chi phí tích hợp cao hơn giá trị nghiệp vụ mang lại (vd. <code>AiLabAssistant</code> không có lý do gì để gọi <code>UniversityLegacySIS</code>).</td>
      <td>Trùng lặp nhẹ một ít dữ liệu nếu về sau nghiệp vụ đổi và thật sự cần một nguồn chuẩn duy nhất.</td>
    </tr>
    <tr>
      <td><strong>Big Ball of Mud</strong> <em>(Quả cầu bùn)</em> <code>[BBoM]</code><br><em>(Foote &amp; Yoder 1997)</em></td>
      <td>Ghi chú ranh giới — nhãn cách ly hệ cũ rối rắm (không phải quan hệ U/D)</td>
      <td>Không phải mục tiêu — mà là <em>nhãn cách ly</em> vẽ quanh hệ nguyên khối cũ rối rắm để các ngữ cảnh mới biết đường đặt ACL chặn trước cửa.</td>
      <td>Mô tả cổng sinh viên 10 năm tuổi của trường hoặc ERP doanh nghiệp kế thừa mà bạn không thể viết lại trong một sớm một chiều.</td>
      <td>Không vẽ rõ vòng cách ly sẽ để các "vòi bạch tuộc" mã cũ bò dần sang hệ thống mới.</td>
    </tr>
  </tbody>
</table>

<p><strong>So nhanh dễ nhớ khi đi phỏng vấn — Shared Kernel khác Partnership và Conformist ở đâu?</strong> Người mới rất hay nhầm ba mẫu này vì cả ba đều có vẻ "dính nhau". Khác biệt cốt lõi nằm ở <em>quyền sở hữu mã nguồn</em> và <em>thế cân bằng giữa hai đội</em>:</p>
<ul>
  <li><strong>Shared Kernel <code>[SK]</code> (cùng sở hữu mã):</strong> Đối xứng (không có U/D) — hai đội thật sự dùng chung và đồng sở hữu một mảnh mã/lược đồ nhỏ chạy chung cổng CI; không đội nào được tự ý sửa đơn phương.</li>
  <li><strong>Partnership <code>[P]</code> (cùng nhịp sprint nhưng mô hình riêng):</strong> Đối xứng (không có U/D) — mỗi ngữ cảnh giữ mô hình và mã nguồn riêng biệt, nhưng hai đội khớp chặt kế hoạch sprint, giao diện và mốc phát hành với nhau.</li>
  <li><strong>Conformist <code>[U] → [D: CF]</code> (chỉ theo một chiều):</strong> Bất đối xứng — Downstream không có quyền đồng sở hữu mã lẫn tiếng nói vào lộ trình của Upstream; chỉ dùng nguyên mô hình của Upstream để khỏi tốn công dịch.</li>
</ul>

<p><strong>Bản đồ quyết định — chọn đúng mẫu tích hợp trong 60 giây:</strong></p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Hai ngữ cảnh này có thật sự cần nối với nhau không?</div>
      <div class="lz-nsub">Nếu giá trị nghiệp vụ thấp hơn chi phí phối hợp → chọn <strong>Separate Ways</strong> (Đường ai nấy đi). Tích hợp sạch nhất là tích hợp không cần xây.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Hai đội nội bộ có đang cùng khám phá một luồng gắn chặt trong cùng nhịp sprint không?</div>
      <div class="lz-nsub">Nếu có (tối đa 2 nhóm nhỏ, ngang lợi ích) → <strong>Partnership</strong> (và lên kế hoạch tiến hoá thành Customer–Supplier hoặc OHS+PL khi luồng ổn định).</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Một Upstream có đang phục vụ nhiều Downstream (thường từ 2–3 bên tiêu thụ trở lên)?</div>
      <div class="lz-nsub">Khi có nhiều bên cùng gọi một năng lực (thường từ 2–3 bên tiêu thụ trở lên — đây là kinh nghiệm thực tế, không phải luật cứng), hãy ngừng viết endpoint chắp vá cho từng bên → mở <strong>Open Host Service (OHS)</strong> kèm lược đồ <strong>Published Language (PL)</strong> có phiên bản.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Downstream có thật sự tác động được vào backlog sprint của Upstream không?</div>
      <div class="lz-nsub">Nếu đội Upstream thật sự nhận ticket và chạy contract test cho bạn → <strong>Customer–Supplier</strong>. Nếu Upstream phớt lờ bạn (phòng IT trường, hãng SaaS, đội hệ cũ quá tải) → sang Bước 5.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">5</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Khi Downstream không có quyền thương lượng: mô hình Upstream có sạch và an toàn không?</div>
      <div class="lz-nsub">Chuẩn ngành sạch (JWT OIDC, webhook chuẩn) ở rìa không cốt lõi → <strong>Conformist</strong>. Mã cũ rườm rà, cờ chuỗi rối hoặc chạm vào bất biến Core → bắt buộc <strong>Anti-Corruption Layer (ACL)</strong>.</div>
    </div>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vẽ Context Map theo "ước mơ màu hồng" thay vì thực tế quyền lực tổ chức.</strong> Nhiều nhóm rất thích gắn nhãn mọi mũi tên là <code>Customer–Supplier</code> hay <code>Partnership</code> vì nghe êm tai trên slide bảo vệ đồ án. Nhưng ngoài đời, nếu phòng IT của trường mất sáu tháng mới trả lời email và không bao giờ xem pull request của bạn, gắn nhãn <code>Partnership</code> là tự lừa dối mình. Context Map BẮT BUỘC phải phản ánh <strong>thực tế tổ chức hiện tại (as-is)</strong> trước — từ đó bạn mới đặt ACL đúng chỗ bị lép vế, hoặc đề xuất thay đổi cách phối hợp đội ngũ (học sâu hơn ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Bài 12.1 — Định luật Conway và Team Topologies</a>).</p></div>

<h3>2. Vẽ Context Map cho LabFlow AI — từ bốn Bounded Context sang bản đồ sống trong Git</h3>
<p>Sinh viên rất hay thắc mắc: <em>"Khoan đã — Chương 2 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Bài 2.1</a>) em đã vẽ sơ đồ C4 Context và C4 Container rồi, sao giờ lại vẽ thêm Context Map?"</em> Vì hai sơ đồ trả lời hai câu hỏi hoàn toàn khác nhau:</p>
<ul>
  <li><strong>Sơ đồ C4 Container</strong> chỉ ra <em>đơn vị triển khai lúc chạy và giao thức truyền</em> (container Next.js → container Express → PostgreSQL / Redis). Bên trong một Modular Monolith (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>), cả bốn Bounded Context của LabFlow AI đều nằm trong <strong>một</strong> container Express duy nhất — nên C4 Container không thể hiện được quan hệ giữa bốn mô hình bên trong!</li>
  <li><strong>Context Map</strong> chỉ ra <em>ranh giới mô hình miền, chiều quyền lực giữa các đội (<code>U/D/P</code>) và cơ chế dịch mô hình (<code>ACL</code>, <code>OHS/PL</code>, <code>CF</code>)</em> — độc lập hoàn toàn với việc hai ngữ cảnh gọi nhau bằng lời gọi hàm trong cùng tiến trình, qua REST hay qua Kafka.</li>
</ul>

<p><strong>Context Map của LabFlow AI (Giai đoạn 1–2 — nối tiếp <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">ADR-0038</a>):</strong> Nhìn từng mũi tên nối bốn Bounded Context của LabFlow với các hệ thống bên ngoài của trường:</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">REL-01 · <code>UniversityLegacySIS [U, BBoM]</code> ──▶ <code>[D, ACL] LabSchedulingAndLending</code></div>
      <div class="lz-nsub"><strong>Vì sao dùng ACL:</strong> Thuộc phòng IT trường quản lý (LabFlow không có quyền đòi đổi API). Trả mã cột tiếng Việt viết tắt kiểu cũ (<code>TT_HOC_VU</code>, <code>CO_PHONG_LAB</code>, <code>NO_HOC_PHI_VND</code> có dấu phẩy). Được cách ly chặt bởi <code>contexts/lab-scheduling/acl/legacy-sis-acl.ts</code>.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">REL-02 · <code>LabSchedulingAndLending [U]</code> ──▶ <code>[D, C/S] IoTSafetyAndTelemetry</code></div>
      <div class="lz-nsub"><strong>Vì sao dùng Customer–Supplier:</strong> Cả hai đều là nhóm Core nội bộ của LabFlow. <code>squad-iot-safety</code> phụ thuộc vào khung giờ đặt phòng và lệnh đình chỉ an toàn từ <code>squad-lab-core</code>, và có thể thương lượng bổ sung trường hợp đồng trong buổi lập kế hoạch sprint qua <code>public-api.ts</code>.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">REL-03 · <code>LabSchedulingAndLending [P]</code> ◀──▶ <code>[P] CampusOperations</code></div>
      <div class="lz-nsub"><strong>Vì sao dùng Partnership (Giai đoạn 1–2):</strong> Khi kỹ thuật viên mở phiếu sửa máy hiện sóng hỏng bên <code>CampusOperations</code>, Lending phải lập tức cách ly thiết bị (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1</a>). Trong đồ án 5 sinh viên, hai tiểu nhóm cùng chung nhịp phát hành; về sau nếu tách thành hai đội độc lập, mũi tên này sẽ tiến hoá sang OHS+PL hoặc domain event (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Bài 7.4</a>).</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">REL-04..06 · <code>CampusOperations [U, OHS, PL]</code> ──▶ <code>[D] Lending, IoT Safety, AI Assistant</code></div>
      <div class="lz-nsub"><strong>Vì sao dùng OHS + Published Language:</strong> Cả ba ngữ cảnh hạ nguồn đều cần đọc danh sách phòng lab, sức chứa và cờ hỗ trợ điện áp cao. Thay vì viết ba bộ nối riêng lẻ, <code>CampusOperations</code> công bố một lược đồ chung sạch có phiên bản: <code>labflow.room-catalog.v1</code> (che kín hoàn toàn các cột nội bộ <code>ops_*</code> như mã trung tâm chi phí).</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">5</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">REL-07 · <code>UniversitySSO [U]</code> ──▶ <code>[D, CF] LabSchedulingAndLending (Rìa xác thực)</code></div>
      <div class="lz-nsub"><strong>Vì sao dùng Conformist mỏng ở rìa:</strong> Các trường JWT chuẩn OIDC (<code>sub</code>, <code>email</code>, <code>exp</code>) vốn sạch, chuẩn quốc tế và do phòng IAM của trường kiểm soát. LabFlow tuân theo ngay tại lớp rìa HTTP xác thực để rút ra khoá tham chiếu mờ <code>studentRefId</code>, tuyệt đối không cho thư viện OIDC lọt vào lõi miền.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">6</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">REL-08 · <code>UniversityLegacySIS</code> ✕ <code>AiLabAssistant</code> (Separate Ways — Đường ai nấy đi)</div>
      <div class="lz-nsub"><strong>Vì sao tách hẳn:</strong> Trợ lý AI chỉ kiểm soát hạn mức token và giải đáp tài liệu phòng lab; nó không có bất kỳ nhu cầu nghiệp vụ nào để đọc nợ học phí hay tình trạng học vụ từ hệ cũ. Chủ động ghi rõ <em>không tích hợp</em> giúp chặn đứng nguy cơ lộ PII vào prompt LLM (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a>).</div>
    </div>
  </div>
</div>

<p><strong>Quy trình 4 bước vẽ — và giữ sống — một Context Map trung thực:</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Liệt kê ngữ cảnh thật &amp; quả cầu bùn cũ</span><span class="lz-d">Bắt đầu từ danh sách Bounded Context (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a>), cộng thêm mọi hệ thống bên ngoài hay cổng cũ bạn phải gọi. Đánh dấu rõ hệ cũ là <code>legacy: true</code> (Big Ball of Mud).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm chứng quyền lực thật (U / D / P)</span><span class="lz-d">Hỏi thẳng: "Hôm nay gửi yêu cầu đổi API sang họ, sprint này họ có làm cho mình không?" Câu trả lời thật sẽ phân tách rạch ròi Customer–Supplier với ảo tưởng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn mẫu dịch và hợp đồng</span><span class="lz-d">Đặt ACL trước hệ cũ/đối tác khó chiều, dựng OHS+PL khi 1 nguồn cấp cho nhiều bên, dùng Conformist mỏng cho chuẩn sạch, và Separate Ways bất cứ khi nào có thể.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lưu dạng code trong Git &amp; canh gác bằng CI</span><span class="lz-d">Lưu bản đồ trong Git (vd. <code>context-map/labflow-context-map.json</code> hoặc Context Mapper DSL) và chạy fitness test kiểm luật mẫu + import tĩnh ở mỗi PR.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vẽ Context Map một lần trên bảng trắng ở Tuần 1 rồi không bao giờ đối chiếu lại với code.</strong> Bản đồ vẽ tay sẽ biến thành truyện cổ tích chỉ sau một tháng: một bạn đang vội kịp deadline demo nhập thẳng <code>LegacySisRecord</code> vào <code>domain/borrow-policy.ts</code>, đi đường tắt qua mặt ACL. Hãy đối xử với Context Map hệt như Bảng thuật ngữ sống (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1</a>): lưu nó trong Git và chạy bộ quét import tĩnh của Demo 3 trong CI để mọi đường tắt làm build đỏ ngay lập tức.</p></div>

<h3>3. Lớp chống hỏng (Anti-Corruption Layer — ACL) khi nối hệ cũ của trường</h3>
<p>Kỹ sư phần mềm nào sớm muộn cũng gặp một hệ cũ không thể đập đi viết lại: cổng thông tin sinh viên (SIS) 12 năm tuổi của trường đại học, hệ thanh toán viện phí cũ, hay hệ ERP của khách hàng khi đi thực tập OJT. Cám dỗ luôn giống hệt nhau: <em>"Gọi JSON/XML của họ về rồi viết luôn <code>if (res.TT_HOC_VU === '01' &amp;&amp; res.CO_PHONG_LAB.includes('HV'))</code> ngay trong service Mượn thiết bị cho nhanh!"</em></p>

<p><strong>Liên tưởng đời thường — Cục đổi nguồn 220V→110V kiêm trạm hải quan sân bay:</strong> Nếu bạn mang một chiếc máy hiện sóng 110V tinh xảo từ Nhật về rồi cắm thẳng vào ổ điện tường 220V vì ngại tốn tiền mua cục đổi nguồn, bo mạch bên trong cháy đen ngay lập tức. Cục đổi nguồn đứng ở <strong>duy nhất một ổ cắm ngoài rìa</strong>; bên trong chiếc máy hiện sóng, toàn bộ mạch điện vẫn chạy sạch sẽ ở 110V. <strong>Lớp chống hỏng (Anti-Corruption Layer — ACL)</strong> chính là cục đổi nguồn kiêm trạm kiểm dịch đó cho mô hình miền của bạn.</p>

<p><strong>Giải phẫu bên trong một Anti-Corruption Layer (theo kiến trúc của Evans):</strong> ACL không phải một hàm tiện ích khổng lồ — nó tách bạch phần truyền tải, phần dịch nghĩa và hợp đồng miền thành bốn lớp gọn gàng, khớp khít vào vị trí Driven Adapter của Kiến trúc Lục giác (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Bài 5.1</a>):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Cổng miền (Domain Port)</span><span class="lz-v">Thuộc sở hữu của <code>LabSchedulingAndLending</code>. Ví dụ: <code>StudentStandingPort.fetchStanding(studentRefId): Promise&lt;BorrowerAcademicStanding&gt;</code>. Nói 100% Ngôn ngữ chung sạch (<code>ACTIVE | PROBATION | DISMISSED</code>, <code>HIGH_VOLTAGE</code>, số nguyên VND, ngày chuẩn ISO <code>YYYY-MM-DD</code>). Không nhắc một chữ nào tới SIS, HTTP hay mã tiếng Việt.</span></div>
  <div class="lz-layer"><span class="lz-k">2. ACL Adapter (Bộ chuyển đổi)</span><span class="lz-v">Cài đặt <code>StudentStandingPort</code> bên trong <code>contexts/lab-scheduling/acl/</code>. Gọi Legacy Facade, chuyển gói tin thô qua Translator, và biến mọi sai lệch lược đồ từ hệ cũ thành lỗi đóng an toàn (fail-closed) kèm log có cấu trúc và cảnh báo.</span></div>
  <div class="lz-layer"><span class="lz-k">3. ACL Translator (Bộ dịch thuần)</span><span class="lz-v">Một <strong>hàm/lớp thuần xác định (pure &amp; deterministic)</strong> (<code>LegacySisTranslator</code>) không hề gọi mạng. Ánh xạ <code>TT_HOC_VU</code> bằng danh sách cho phép nghiêm ngặt (allow-list), đọc số tiền có dấu phẩy chặt chẽ (cấm <code>NaN</code> âm thầm), tách <code>CO_PHONG_LAB</code> theo đúng từng token và đổi <code>DD/MM/YYYY</code> sang ngày ISO. Cực dễ viết 20 unit test ca biên chạy trong vài mili-giây!</span></div>
  <div class="lz-layer"><span class="lz-k">4. Legacy Facade / Client (Mặt tiền hệ cũ)</span><span class="lz-v">Bọc mọi dị biệt truyền tải của <code>UniversityLegacySIS</code> (header xác thực cũ, SOAP/XML hay JSON phẳng, timeout, retry, bảng mã ký tự). Năm sau trường có đổi URL hay đổi cơ chế xác thực thì cũng chỉ sửa duy nhất lớp vỏ ngoài cùng này.</span></div>
</div>

<p><strong>ACL ở bài này khác gì Strangler Fig ở Chương 10?</strong> Trong Bài 6.4, LabFlow đang <em>sống chung</em> với <code>UniversityLegacySIS</code> — ta không sở hữu cổng của trường, nên ACL dùng để bảo vệ mô hình Core mới khỏi bị vấy bẩn. Về sau, khi chính đội bạn sở hữu một khối nguyên khối cũ và muốn <em>thay thế rồi cho nó nghỉ hưu dần từng mảnh</em>, bạn sẽ kết hợp ACL với định tuyến lưu lượng dần dần theo mẫu <strong>Strangler Fig</strong> — phần này sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Bài 10.4</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Pass-Through ACL" (Lớp chống hỏng hình thức, làm màu mà không chống được gì).</strong> Nhiều bạn tạo thư mục tên <code>acl/</code>, viết hàm ánh xạ chỉ đổi tên <code>MA_SV → maSv</code> và <code>TT_HOC_VU → ttHocVu</code>, rồi vẫn truyền nguyên chuỗi thô <code>"01"</code>, <code>"02"</code> và <code>"LAB_OK;HV"</code> vào thẳng service Mượn thiết bị. Đó là <em>Pass-Through ACL</em>: bạn phải gánh chi phí viết thêm nhiều tệp nhưng nhận về <strong>0% cách ly ngữ nghĩa</strong>. Một ACL thật phải dịch <em>khái niệm và bất biến</em> (<code>"01" → AcademicStanding.ACTIVE</code>, tiền nguyên VND, kiểu <code>SafetyClearance</code> rõ ràng), không bao giờ chỉ đổi tên sang camelCase.</p></div>

<h3>4. "Nếu… thì sao?", thực tế trên cuongthai.com và Góc sự cố &amp; lợi dụng lỗi</h3>
<p>Trước khi gõ code, hãy thử phản xạ của bạn với ba tình huống <strong>"Nếu… thì sao?"</strong> rất hay gặp khi đi làm:</p>
<ul>
  <li><strong>Nếu tối thứ Sáu trước tuần thi thực hành, phòng IT trường âm thầm thêm mã trạng thái mới <code>TT_HOC_VU = "07"</code> (Đình chỉ kỷ luật phòng lab) hoặc đổi định dạng nợ học phí thành chuỗi có dấu phẩy (<code>"1,500,000"</code>) thì sao?</strong> Nếu làm kiểu Conformist, mọi câu <code>if (status !== "09")</code> và <code>Number(debt) &gt; 0</code> rải rác trong code đều lọt êm — cho sinh viên bị kỷ luật mượn máy đo điện áp cao! Với ACL đóng an toàn (fail-closed), <code>LegacySisTranslator</code> bắt đứng ngay tại MỘT cửa khẩu duy nhất, trả lỗi <code>UNKNOWN_ACADEMIC_STATUS_CODE</code>, bắn cảnh báo để đội sửa bảng ánh xạ tại đúng một tệp trong năm phút.</li>
  <li><strong>Nếu bạn dựng một lớp ACL dày cộp trước MỌI ngữ cảnh — kể cả service nội bộ sạch sẽ do bạn cùng nhóm ngồi cách hai mét viết — thì sao?</strong> Bạn tự tạo ra "thuế dịch" thừa thãi (nhân đôi DTO và mapper khắp nơi) mà chẳng bảo vệ được gì thêm. Hãy dùng <strong>Customer–Supplier</strong> hoặc <strong>OHS + Published Language</strong> giữa các đội nội bộ thân thiện, và dành ACL dày cho hệ cũ, đối tác khó tính hoặc nhà cung cấp hay thay đổi.</li>
  <li><strong>Nếu hai tiểu nhóm chọn <code>Partnership</code> ở đầu dự án, rồi công ty mở rộng lên bốn đội với lịch phát hành riêng biệt thì sao?</strong> Partnership lập tức sụp đổ thành xung đột merge và chờ nhau deploy. Bạn phải chủ động tiến hoá Context Map — chuyển Partnership sang <strong>Open Host Service + Published Language</strong> (hoặc sự kiện bất đồng bộ có phiên bản ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-3-hop-dong-su-kien">Bài 8.3</a>) và ghi lại quyết định bằng một ADR mới.</li>
</ul>

<div class="note-ct"><strong>Thực tế vận hành trên <code>cuongthai.com</code> — Một Cổng AI đóng CÙNG LÚC hai vai trên Context Map:</strong> Trên <code>cuongthai.com</code>, các nhà cung cấp LLM bên ngoài có đủ dị biệt ở thượng nguồn: có bên nói kiểu OpenAI Chat Completions, chat có ảnh lại đi tuyến kiểu Anthropic Messages, có cổng trả "stream giả" (hàng trăm mẩu chunk về cùng một mili-giây), có model (đã bị loại) không tôn trọng <code>max_tokens</code> (trả dài gấp hàng chục lần làm vô hiệu trần chi phí), và không model nào của cổng đọc trực tiếp được tệp PDF gốc (nên backend phải tự rút chữ từ PDF rồi gửi dạng văn bản). Thay vì để từng module tính năng làm <em>Conformist</em> chịu trận trước ba kiểu dị biệt đó, <code>cuongthai.com</code> gom mọi lời gọi LLM đi qua <strong>MỘT cổng (gateway) duy nhất</strong>. Hướng ra ngoài tới các nhà cung cấp, cổng này là một <strong>Anti-Corruption Layer</strong> chuẩn mực — cô lập việc dịch giao thức, rút chữ PDF, chuỗi dự phòng 3 cổng (cổng 1 hỏng → cổng 2 → cổng 3 ngay trong lượt) và cầu dao nghỉ 10 phút khi gặp 401/403 (dò sống lại mỗi 30 giây). Hướng vào trong tới các module tính năng, nó lại là một <strong>Open Host Service + Published Language</strong> nội bộ: các module chỉ gọi theo <em>VIỆC</em> (không gọi cứng tên model), còn bảng "việc → model" đổi qua biến môi trường định tuyến việc chạy nền sang model rẻ và việc người dùng đọc sang model tốt hơn.</div>

<p><strong>Góc sự cố &amp; lợi dụng lỗi (kịch bản mô phỏng trên LabFlow — minh hoạ cùng lớp lỗi lệch hợp đồng thượng nguồn đã xảy ra thật trên <code>cuongthai.com</code>):</strong> Trên <code>cuongthai.com</code>, việc tin vào một model bên ngoài không tôn trọng <code>max_tokens</code> đã làm vô hiệu trần chi phí trong vận hành thật (và ngày 03/07/2026, lệch hợp đồng giữa schema CSDL đi sau ảnh mới khi hai quy trình deploy đua nhau đã làm feed trả lỗi 500). Để luyện phòng thủ lệch hợp đồng thượng nguồn ngay trên máy học, ba tình huống dưới đây là <em>kịch bản mô phỏng trên LabFlow</em> cho thấy chuyện gì xảy ra khi lập trình viên đi đường tắt Conformist với <code>UniversityLegacySIS</code> rồi viết <code>Number(raw.NO_HOC_PHI_VND) &gt; 0</code> và <code>raw.CO_PHONG_LAB.includes("HV")</code>:</p>
<ol>
  <li><strong>Hỏng dữ liệu kiểu mở lọt âm thầm (Silent Fail-Open):</strong> Trong JavaScript, <code>Number("1,500,000")</code> trả về <code>NaN</code>, mà <code>NaN &gt; 0</code> lại cho kết quả <code>false</code>! Cùng lúc đó, <code>"LAB_OK;HV_REVOKED".includes("HV")</code> lại trả về <code>true</code>! Kết quả: một sinh viên đang nợ 1,5 triệu đồng học phí VÀ đã <em>bị thu hồi quyền điện áp cao</em> vẫn lọt qua cả hai chốt kiểm để mượn thiết bị nguy hiểm.</li>
  <li><strong>Lợi dụng lỗi tuồn cờ phân cách (Delimiter / Flag Smuggling):</strong> Các CSDL cũ của trường rất hay ghép cờ quyền hạn và ghi chú tự do vào cùng một cột chuỗi ngăn cách bằng dấu chấm phẩy (vd. <code>"LAB_BASIC;NOTE=ok;HV"</code>). Nếu kẻ xấu hoặc sinh viên tinh nghịch chèn được chuỗi <code>;HV</code> vào ô ghi chú tự do ở cổng cũ rồi bị nối vào chuỗi cờ, hàm kiểm chuỗi con ngây thơ sẽ tự nâng quyền họ lên <code>HIGH_VOLTAGE</code> trái phép.</li>
  <li><strong>Lọt quyền khi thượng nguồn đổi mã (Schema-Drift Bypass):</strong> Khi hệ cũ thêm mã mới <code>TT_HOC_VU = "07"</code> cho đình chỉ kỷ luật, câu kiểm danh sách đen kiểu <code>status !== "09"</code> sẽ âm thầm coi sinh viên bị kỷ luật là đang học bình thường.</li>
</ol>
<p><strong>Bốn lớp phòng thủ cài thẳng vào ACL của chúng ta:</strong> (1) <strong>Danh sách cho phép đóng an toàn (fail-closed allow-list)</strong> cho mọi mã trạng thái và token cờ (gặp mã lạ lập tức ném <code>LegacyContractDriftError</code>); (2) <strong>Bộ phân tích số và ngày bằng regex chặt</strong> (tuyệt đối không ném chuỗi thô vào <code>Number()</code>); (3) <strong>Ưu tiên thu hồi rõ ràng</strong> (<code>HV_REVOKED</code> luôn ghi đè về <code>NONE</code>); và (4) <strong>Quét import tĩnh trong CI</strong> bảo đảm không tệp nào ngoài <code>/acl/</code> được chạm vào kiểu dữ liệu hệ cũ.</p>

<h3>5. Chạy thử từng bước trên máy bạn (Node.js &amp; TypeScript)</h3>
<p>Cả bốn bản chạy thử Node.js/TypeScript dưới đây nằm trong <code>chay/swarch-6-4-context-map/</code>, chạy hoàn toàn cục bộ không cần cài thêm gói hay kết nối mạng. <em>Lưu ý phiên bản Node:</em> Node 22.18+ và Node 23.6+ chạy thẳng tệp <code>.ts</code> cú pháp kiểu xoá được (nếu máy bạn dùng bản Node 22 cũ hơn, thêm cờ <code>--experimental-strip-types</code>). Mọi output dưới đây đều đo trực tiếp trên máy soạn (macOS arm64, Node v26.8.1); thời gian chạy test trên máy bạn sẽ khác.</p>

<p><strong>Demo 1 — Naive Conformist vs. Strict Fail-Closed ACL (<code>01-conformist-vs-acl-legacy-sis.ts</code>):</strong> Xem cùng 4 hồ sơ sinh viên hệ cũ đi qua đường tắt Conformist ngây thơ và đi qua <code>LegacySisTranslator</code> chặt chẽ:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-6-4-context-map/01-conformist-vs-acl-legacy-sis.ts</span>
<span class="tok-comment">// Phần A: Conformist ngây thơ (MỞ LỌT cả nợ có dấu phẩy, HV_REVOKED, tuồn cờ và mã "07")</span>
export function evaluateWithNaiveConformist(raw: LegacySisRecord): HighVoltageBorrowDecision {
  const reasons: string[] = [];
  if (raw.TT_HOC_VU === "09") reasons.push("LEGACY_STATUS_09");
  const debt = Number(raw.NO_HOC_PHI_VND); <span class="tok-comment">// Number("1,500,000") === NaN -&gt; (NaN &gt; 0) là false!</span>
  if (debt &gt; 0) reasons.push("HAS_DEBT");
  if (!raw.CO_PHONG_LAB.includes("HV")) reasons.push("NO_HV_FLAG");
  return {
    studentRefId: raw.MA_SV,
    decision: reasons.length === 0 ? "ALLOWED" : "DENIED",
    reasons: reasons.length === 0 ? ["CONFORMIST_CHECKS_PASSED"] : reasons,
  };
}

<span class="tok-comment">// Phần B: Bộ dịch ACL đóng an toàn (allow-list + parser chặt -&gt; Value Object miền sạch)</span>
const ALLOWED_STATUS_MAP: Readonly&lt;Record&lt;string, AcademicStanding&gt;&gt; = {
  "01": "ACTIVE",
  "02": "PROBATION",
  "09": "DISMISSED",
};
const KNOWN_FLAG_TOKENS = new Set(["LAB_OK", "LAB_BASIC", "HV", "HV_REVOKED", "WIFI_OK"]);

function parseStrictVnd(rawAmount: string, studentRefId: string): number {
  const trimmed = rawAmount.trim();
  if (!/^&#92;d{1,3}(?:,&#92;d{3})*$|^&#92;d+$/.test(trimmed)) {
    throw new LegacyContractDriftError("INVALID_TUITION_FORMAT", studentRefId, rawAmount);
  }
  return Number.parseInt(trimmed.replaceAll(",", ""), 10);
}</code></pre>

<pre><code class="language-bash">node chay/swarch-6-4-context-map/01-conformist-vs-acl-legacy-sis.ts</code></pre>

<div class="out">=== DEMO 1: NAIVE CONFORMIST vs. FAIL-CLOSED ACL ===

[Case 1 (Valid active HV student)] student=SE180412
  NaiveConformist -&gt; ALLOWED | reasons=CONFORMIST_CHECKS_PASSED
  StrictACL       -&gt; ALLOWED | reasons=DOMAIN_INVARIANTS_SATISFIED

[Case 2 (Comma debt + HV_REVOKED)] student=SE180999
  NaiveConformist -&gt; ALLOWED | reasons=CONFORMIST_CHECKS_PASSED
  StrictACL       -&gt; DENIED | reasons=UNPAID_TUITION_1500000_VND,INSUFFICIENT_CLEARANCE_NONE

[Case 3 (Delimiter smuggling attack)] student=SE181204
  NaiveConformist -&gt; ALLOWED | reasons=CONFORMIST_CHECKS_PASSED
  StrictACL       -&gt; REJECTED_BY_ACL | reasons=UNRECOGNIZED_FLAG_TOKEN

[Case 4 (Upstream schema drift code 07)] student=SE182001
  NaiveConformist -&gt; ALLOWED | reasons=CONFORMIST_CHECKS_PASSED
  StrictACL       -&gt; REJECTED_BY_ACL | reasons=UNKNOWN_ACADEMIC_STATUS_CODE

Summary: NaiveConformist failed OPEN on 3/3 unsafe cases (comma debt + HV_REVOKED, flag smuggling, unknown code 07); StrictACL blocked 3/3 cleanly.</div>

<p>Đọc kỹ từng dòng output: <code>NaiveConformist</code> vẫy tay cho qua <strong>cả 3/3 ca nguy hiểm</strong> — sinh viên nợ tiền bị thu hồi quyền (<code>SE180999</code>), chuỗi bị tuồn cờ phân cách (<code>SE181204</code>), và sinh viên bị đình chỉ theo mã mới <code>"07"</code> (<code>SE182001</code>). Còn <code>StrictACL</code> chặn sạch cả 3/3 ngay ngoài cửa khẩu trước khi dữ liệu hỏng kịp chạm vào hàm nghiệp vụ <code>evaluateCleanDomainPolicy</code>.</p>

<p><strong>Demo 2 — Open Host Service (OHS) + Published Language (PL) kèm chốt kiểm tương thích ngược (<code>02-ohs-published-language.ts</code>):</strong> Giờ xem phía ngược lại của bản đồ — <code>CampusOperations</code> phục vụ cả ba ngữ cảnh hạ nguồn qua một lược đồ Ngôn ngữ công bố duy nhất (<code>labflow.room-catalog.v1</code>), giấu kín hoàn toàn các cột <code>ops_*</code> nội bộ và tự động bắt lỗi sửa schema phá vỡ tương thích:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-6-4-context-map/02-ohs-published-language.ts</span>
export interface RoomCatalogPublishedV1 {
  readonly schemaVersion: "labflow.room-catalog.v1";
  readonly roomId: string;
  readonly label: string;
  readonly capacity: number;
  readonly supportsHighVoltage: boolean;
  readonly ventilationSensorId?: string; <span class="tok-comment">// Thêm ở v1.1 dạng tuỳ chọn (tương thích ngược!)</span>
}

export class CampusOperationsOpenHostService {
  getPublishedCatalogV1(): readonly RoomCatalogPublishedV1[] {
    return this.internalRows.map((row) =&gt; Object.freeze({
      schemaVersion: "labflow.room-catalog.v1",
      roomId: row.room_code_legacy,
      label: row.display_name_vi,
      capacity: row.seat_count,
      supportsHighVoltage: row.hv_panel_installed === 1,
      ...(row.ventilation_sensor_id ? { ventilationSensorId: row.ventilation_sensor_id } : {}),
    }));
  }
}</code></pre>

<pre><code class="language-bash">node chay/swarch-6-4-context-map/02-ohs-published-language.ts</code></pre>

<div class="out">=== DEMO 2: OPEN HOST SERVICE (OHS) + PUBLISHED LANGUAGE (PL) ===
Published schema   : labflow.room-catalog.v1
Consumer 1 Lending : ROOM-B204(hv=true) | ROOM-A105(hv=false)
Consumer 2 IoT     : ROOM-B204(sensor=SENS-GAS-B204) | ROOM-A105(sensor=NONE)
Consumer 3 AI      : ROOM-B204:cap=24 | ROOM-A105:cap=30
Private ops fields leaked: 0

Evolution v1.0 -&gt; v1.1 (additive optional field): compatible=true | breaking=0
Evolution v1.0 -&gt; broken candidate              : compatible=false | breaking=REMOVED_OR_RENAMED_FIELD:roomId, TYPE_CHANGED:capacity(number-&gt;string), ADDED_REQUIRED_FIELD_IN_SAME_MAJOR:code</div>

<p><strong>Demo 3 &amp; Demo 4 — Bộ kiểm Context Map sống + Quét import ACL tĩnh + Fitness Test tự động (<code>03-context-map-validator.ts</code> &amp; <code>04-context-map-fitness.test.ts</code>):</strong> Một Context Map chỉ giữ được độ tin cậy khi CI kiểm cả tệp bản đồ JSON (<code>context-map/labflow-context-map.json</code>) lẫn import TypeScript thật trong repo. Chạy Demo 3 so sánh bộ dữ liệu lỗi (<code>fixtures/bad-context-map.json</code> + <code>fixtures/bad-src</code>) với bản đồ sạch của LabFlow AI, rồi chạy trọn bộ 6 test tự động:</p>

<pre><code class="language-bash">node chay/swarch-6-4-context-map/03-context-map-validator.ts
node --test chay/swarch-6-4-context-map/04-context-map-fitness.test.ts</code></pre>

<div class="out">=== DEMO 3: CONTEXT MAP &amp; ACL BOUNDARY AUDITOR ===

[Fixture: bad-context-map + bad-src] Verdict: FAIL | violations=6
  - CONFORMIST_TO_LEGACY_BBOM (BAD-01): LabSchedulingAndLending (CORE) conforms directly to legacy UniversityLegacySIS — wrap with ACL instead
  - UNREALISTIC_EXTERNAL_PARTNERSHIP (BAD-02): PARTNERSHIP declared with external legacy context UniversityLegacySIS (no shared sprint cadence)
  - OHS_WITHOUT_VERSIONED_PL (BAD-03): CampusOperations -&gt; LabSchedulingAndLending uses OHS_PL without a versioned publishedLanguageSchema (*.vN)
  - OHS_WITHOUT_VERSIONED_PL (BAD-04): CampusOperations -&gt; IoTSafetyAndTelemetry uses OHS_PL without a versioned publishedLanguageSchema (*.vN)
  - OHS_WITHOUT_VERSIONED_PL (BAD-05): CampusOperations -&gt; AiLabAssistant uses OHS_PL without a versioned publishedLanguageSchema (*.vN)
  - DIRECT_LEGACY_IMPORT_BYPASS (contexts/lab-scheduling/domain/borrow-policy.ts): Non-ACL file imports legacy SIS type directly (must live under /acl/)

[Real LabFlow: labflow-context-map + clean-src] Verdict: PASS | violations=0
  Contexts=6 | Relationships=8 | Patterns=ACL,CUSTOMER_SUPPLIER,PARTNERSHIP,OHS_PL,CONFORMIST,SEPARATE_WAYS</div>

<div class="out">✔ 1. Strict ACL allows valid high-voltage borrower SE180412 (0.881667ms)
✔ 2. Strict ACL catches comma-formatted debt and HV_REVOKED that NaiveConformist missed (0.198208ms)
✔ 3. Strict ACL fails closed on delimiter smuggling and unknown status code 07 (0.1015ms)
✔ 4. Published Language v1.1 additive optional field is backward-compatible while renames fail (0.128583ms)
✔ 5. Context Map validator catches legacy Conformist, fake Partnership, unversioned OHS, and legacy imports outside /acl/ (0.610792ms)
✔ 6. LabFlow AI production Context Map and clean-src pass with zero violations (0.427125ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 88.120084</div>

<h3>6. Bên Spring Boot 3.x và Java 21</h3>
<p>Khi đội của bạn triển khai LabFlow AI (hoặc dự án thực tập OJT ở FPT Software) bằng <strong>Java 21 + Spring Boot 3.x</strong>, toàn bộ kiến trúc Context Mapping bên trên ánh xạ cực gọn sang hệ thống kiểu hiện đại của Java (<a href="/courses/spring-boot/learn?lessonSlug=sb-moc-2">Spring Boot · Mốc dự án 2</a>), <code>RestClient</code> của Spring, và Spring Modulith / ArchUnit (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>):</p>

<table>
  <thead>
    <tr>
      <th>Thành phần Context Mapping</th>
      <th>Bản Node.js / TypeScript</th>
      <th>Bản Spring Boot 3.x / Java 21 tương đương</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>ACL Translator + Kết quả đóng an toàn</strong></td>
      <td><code>LegacySisTranslator</code> + union phân biệt / <code>LegacyContractDriftError</code></td>
      <td><code>LegacySisDto</code> record ẩn trong package + <code>sealed interface AclResult</code> (<code>Translated | ContractDrift</code>) + <code>switch</code> vét cạn</td>
    </tr>
    <tr>
      <td><strong>ACL Legacy Facade</strong></td>
      <td><code>fetch</code> + <code>AbortController</code> timeout trong <code>acl/</code></td>
      <td><code>@Component</code> Adapter dùng Spring <code>RestClient</code> có connect/read timeout nằm gọn trong package <code>lending.acl</code></td>
    </tr>
    <tr>
      <td><strong>OHS + Published Language</strong></td>
      <td><code>ohs/room-catalog-v1.ts</code> + OpenAPI/JSON Schema</td>
      <td><code>@NamedInterface("catalog-v1")</code> công khai DTO record + <code>@RestController</code> có phiên bản (<code>/api/v1/rooms</code>)</td>
    </tr>
    <tr>
      <td><strong>Chốt cách ly ACL tự động</strong></td>
      <td><code>03-context-map-validator.ts</code> + <code>node --test</code></td>
      <td>Spring Modulith <code>ApplicationModules.of(...).verify()</code> + luật ArchUnit cấm <code>..domain..</code> phụ thuộc <code>..acl.dto..</code></td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 5 chạy thật (OpenJDK 21 thuần — <code>05-JavaAclContextMapDemo.java</code>):</strong> Điều kiện là máy bạn cài <strong>JDK 21+</strong> (Java 21 hỗ trợ chạy thẳng một tệp <code>.java</code> đơn mà không cần bước <code>javac</code> riêng). Quan sát cách <code>sealed interface</code> của Java 21 ép trình biên dịch bắt buộc mọi nơi gọi phải xử lý nhánh <code>AclResult.ContractDrift</code>:</p>

<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/swarch-6-4-context-map/05-JavaAclContextMapDemo.java (chạy thật trên OpenJDK 21.0.9)</span>
sealed interface AclResult permits AclResult.Translated, AclResult.ContractDrift {
    record Translated(BorrowerStanding standing) implements AclResult {}
    record ContractDrift(String studentRefId, String errorCode) implements AclResult {}
}

<span class="tok-comment">// switch vét cạn bảo đảm không ai bỏ sót lỗi sai lệch hợp đồng từ hệ cũ</span>
String line = switch (result) {
    case AclResult.Translated t -&gt; String.format(
        "student=%s -&gt; TRANSLATED | standing=%s | clearance=%s | debt=%d | canBorrowHV=%s",
        t.standing().studentRefId(), t.standing().standing(), t.standing().clearance(),
        t.standing().unpaidTuitionVnd(), t.standing().canBorrowHighVoltage(today));
    case AclResult.ContractDrift d -&gt; String.format(
        "student=%s -&gt; REJECTED_BY_ACL | error=%s", d.studentRefId(), d.errorCode());
};</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Yêu cầu JDK 21+ (chạy thẳng tệp Java đơn)</span>
java chay/swarch-6-4-context-map/05-JavaAclContextMapDemo.java</code></pre>

<div class="out">=== JAVA 21 ACL TRANSLATION DEMO ===
student=SE180412 -&gt; TRANSLATED | standing=ACTIVE | clearance=HIGH_VOLTAGE | debt=0 | canBorrowHV=true
student=SE180999 -&gt; TRANSLATED | standing=ACTIVE | clearance=NONE | debt=1500000 | canBorrowHV=false
student=SE181204 -&gt; REJECTED_BY_ACL | error=UNRECOGNIZED_FLAG_TOKEN:NOTE=ok
student=SE182001 -&gt; REJECTED_BY_ACL | error=UNKNOWN_ACADEMIC_STATUS_CODE:07</div>

<p><strong>Cấu hình minh hoạ Spring Boot 3.x + Spring Modulith</strong> <em>(đoạn này không chạy trong bài — cần dự án Spring Boot / Maven có Spring Modulith và ArchUnit; hành vi dịch ACL và kiểm ranh giới tương đương đã chạy thật ở Demo 3 và Demo 5 phía trên)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// 1. Khai báo ở campusops/ohs/package-info.java — chỉ công khai Ngôn ngữ công bố v1</span>
@org.springframework.modulith.NamedInterface("catalog-v1")
package com.labflow.campusops.ohs;

<span class="tok-comment">// 2. Khai báo ở lending/package-info.java — chỉ rõ phụ thuộc thượng nguồn được phép</span>
@org.springframework.modulith.ApplicationModule(
    allowedDependencies = { "campusops::catalog-v1" }
)
package com.labflow.lending;

<span class="tok-comment">// 3. Luật ArchUnit giữ chặt LegacySisDto bên trong lending.acl</span>
ArchRule legacyTypesStayInAcl = noClasses()
    .that().resideInAPackage("..lending.domain..")
    .should().dependOnClassesThat().resideInAPackage("..lending.acl.legacy..");</code></pre>

<h3>7. Đánh đổi kiến trúc &amp; ADR-0039 cho LabFlow AI</h3>
<p>Mọi mẫu Context Mapping đều đánh đổi giữa <strong>công sức dịch mô hình</strong> với <strong>mức độ ghép nối ngữ nghĩa</strong> và <strong>chi phí phối hợp giữa các đội</strong>. Đừng bao giờ coi ACL hay OHS là "xịn hơn" Conformist hay Separate Ways trong mọi hoàn cảnh:</p>

<table>
  <thead>
    <tr>
      <th>Mẫu</th>
      <th>Được gì</th>
      <th>Trả giá gì</th>
      <th>Khi nào KHÔNG dùng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Anti-Corruption Layer (ACL)</strong></td>
      <td>Bảo vệ toàn vẹn Ngôn ngữ chung của miền Core; một cửa khẩu duy nhất kiểm đóng an toàn và bắt sai lệch lược đồ cũ.</td>
      <td>Tốn công viết mã dịch, bộ ca test cho dị biệt hệ cũ, và hệ thống sẽ báo lỗi lộ rõ đòi sửa nhanh khi thượng nguồn thêm mã hợp lệ mới.</td>
      <td>KHÔNG dựng ACL dày cho API bên ngoài đã chuẩn sạch (như OIDC) hay dịch vụ nội bộ thân thiện mà hai đội thương lượng được qua C/S hoặc OHS+PL.</td>
    </tr>
    <tr>
      <td><strong>Open Host Service + Published Language</strong></td>
      <td>1 thượng nguồn phục vụ N bên gọi gọn gàng không cần viết N bộ nối riêng; sửa bảng CSDL nội bộ không làm vỡ khách hàng.</td>
      <td>Kỷ luật quản trị hợp đồng, đánh phiên bản schema và chu kỳ khai tử (<a href="/courses/api-design/learn?lessonSlug=api-4-1-thay-doi">API Design 4.1</a>).</td>
      <td>Quá tay nếu thượng nguồn hiện mới chỉ có đúng 1 bên tiêu thụ nội bộ đang thăm dò nguyên mẫu đầu tiên.</td>
    </tr>
    <tr>
      <td><strong>Conformist</strong></td>
      <td>Không tốn một dòng code dịch; tốc độ tích hợp nhanh nhất.</td>
      <td>Không có bất kỳ lá chắn nào trước thay đổi hay tên gọi rối rắm từ thượng nguồn.</td>
      <td>TUYỆT ĐỐI KHÔNG dùng Conformist nối trực tiếp một Bounded Context Cốt lõi vào Quả cầu bùn hệ cũ.</td>
    </tr>
    <tr>
      <td><strong>Partnership</strong></td>
      <td>Tốc độ khám phá cao khi hai tiểu nhóm cùng dựng một luồng liên ngữ cảnh hoàn toàn mới.</td>
      <td>Lịch sprint và lịch phát hành của hai đội bị ràng chặt vào nhau.</td>
      <td>Không bao giờ khai báo Partnership với phòng ban bên ngoài hay giữa 3 đội trở lên có lộ trình độc lập.</td>
    </tr>
  </tbody>
</table>

<p><strong>ADR-0039 (mẫu MADR hoàn chỉnh chép dùng được lưu tại <code>chay/swarch-6-4-context-map/ADR-0039-labflow-context-map-and-legacy-sis-acl.md</code>):</strong> Nối trực tiếp từ <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">ADR-0038</a>, đây là bản ghi quyết định Context Map của LabFlow AI:</p>
<ul>
  <li><strong>Trạng thái:</strong> Đã chấp nhận (2026-12-06) · <strong>Phạm vi:</strong> Modular Monolith Giai đoạn 1–2 của LabFlow AI + các hệ thống trường bên ngoài.</li>
  <li><strong>Phương án chọn:</strong> Lưu bản đồ Context Map kiểm được bằng máy ở <code>context-map/labflow-context-map.json</code> gồm: (1) <strong>ACL</strong> đóng an toàn cho <code>UniversityLegacySIS → LabSchedulingAndLending</code>; (2) <strong>OHS + Published Language</strong> (<code>labflow.room-catalog.v1</code>) từ <code>CampusOperations</code> sang Lending, IoT và Trợ lý AI; (3) <strong>Customer–Supplier</strong> cho Lending → IoT Safety; (4) <strong>Partnership</strong> có thời hạn ở Giai đoạn 1–2 cho luồng bàn giao bảo trì Lending ↔ CampusOps; (5) <strong>Conformist</strong> mỏng ở rìa xác thực cho <code>UniversitySSO</code> (OIDC); và (6) <strong>Separate Ways</strong> giữa <code>UniversityLegacySIS</code> và <code>AiLabAssistant</code>.</li>
  <li><strong>Phương án bị loại:</strong> (A) Conformist thẳng với <code>UniversityLegacySIS</code> (loại vì lỗi mở lọt an toàn và làm bẩn ngôn ngữ Core); (B) Dựng ACL dày giữa mọi cặp ngữ cảnh nội bộ (loại vì thuế dịch thừa); (C) Shared Kernel phình to cho cả 4 ngữ cảnh (loại vì làm sống lại <code>GodUser</code> đã cấm ở ADR-0038).</li>
  <li><strong>Khi nào xem xét lại:</strong> (1) Lending và CampusOps tách lịch phát hành độc lập → nâng cấp <code>REL-03</code> từ Partnership sang OHS+PL hoặc domain event; (2) Trường nâng cấp Legacy SIS lên dịch vụ OpenAPI v2 hiện đại → thu gọn ACL thành adapter mỏng; (3) LabFlow bắt đầu thay thế trực tiếp các màn hình cổng cũ của trường → áp dụng Strangler Fig (<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Bài 10.4</a>).</li>
</ul>

<h3>8. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Thương lượng tích hợp hệ cũ ở công ty outsourcing (vd. OJT tại FPT Software):</strong> Khi đội bạn nhận làm ứng dụng Node.js hay Spring Boot mới nhưng phải nối vào SAP, Oracle ERP hay mainframe 15 năm tuổi của khách hàng, hãy nhớ: <em>đội outsourcing gần như không bao giờ có quyền Customer–Supplier lên đội ERP lõi của khách</em>. Kiến trúc sư giàu kinh nghiệm luôn tính hẳn 1–2 đầu việc ACL riêng trong báo giá và kế hoạch sprint (gom mẫu payload thật, viết Translator đóng an toàn, gắn cảnh báo lệch hợp đồng) thay vì hứa ẩu "gọi thẳng API họ mất 2 ngày là xong".</li>
  <li><strong>Giữ Context Map sống trong Git và buổi review PR:</strong> Đội làm kỹ lưu tệp mô tả Context Map (JSON, YAML hoặc Context Mapper DSL) ngay cạnh thư mục ADR (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a>). Mỗi khi có PR mở thêm một lời gọi HTTP hay topic nhắn tin mới giữa hai ngữ cảnh, người review luôn hỏi hai câu bắt buộc: <em>"Mũi tên này thuộc quan hệ nào trên Context Map?"</em> và <em>"Ai giữ bộ test hợp đồng?"</em></li>
  <li><strong>Ghép Context Map với Contract Test trong CI:</strong> Với mọi mũi tên <strong>Customer–Supplier</strong> hoặc <strong>OHS + Published Language</strong>, đội tự động hoá kiểm tương thích ngược (so diff OpenAPI hoặc kiểm thử hợp đồng do bên dùng dẫn dắt bằng Pact — học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-5-contract-test">Bài 10.5</a>). Với mọi mũi tên <strong>ACL</strong> nối vào hệ cũ không chịu hợp tác, đội chạy thêm job dò hợp đồng mỗi đêm trên môi trường staging để bắt sớm sai lệch mã trạng thái trước khi sinh viên hay khách hàng đụng lỗi trên production.</li>
  <li><strong>Cùng các bên khám phá bản đồ thay vì tự vẽ một mình:</strong> Không kiến trúc sư nào ngồi phòng kín vẽ ra Context Map hoàn hảo ngay lần đầu. Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Bài 6.5</a>, bạn sẽ thấy cách một buổi <strong>EventStorming</strong> 2 tiếng với chuyên gia nghiệp vụ làm lộ rõ ranh giới ngữ cảnh, điểm nóng và các mũi tên thượng–hạ nguồn ngay trên tường giấy nhớ.</li>
</ul>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập / OJT] Lớp chống hỏng (Anti-Corruption Layer — ACL) là gì, và nó khác gì mẫu GoF Adapter bạn đã học?</strong><br>
  <em>Câu trả lời mẫu:</em> GoF Adapter chỉ chuyển đổi giao diện giữa hai lớp ở mức code; còn ACL là một <em>ranh giới kiến trúc chiến lược</em> (thường gồm Facade + Adapter + Translator) bảo vệ toàn bộ mô hình miền và Ngôn ngữ chung của một Bounded Context khỏi một mô hình thượng nguồn rối rắm hoặc hệ cũ, không để khái niệm cũ lọt vào trong.<br>
  <em>Câu hỏi đào sâu "vì sao?":</em> "Vì sao ACL nên đóng an toàn (fail-closed) khi gặp mã trạng thái lạ từ hệ cũ thay vì gán giá trị mặc định?" → Vì gán mặc định âm thầm (ví dụ coi mã đình chỉ kỷ luật mới là đang hoạt động) sẽ tạo ra lỗ hổng nghiệp vụ/bảo mật kiểu mở lọt không ai hay cho tới khi xảy ra sự cố.<br>
  <em>Lỗi hay gặp:</em> Trả lời "ACL chỉ là lớp DTO mapper đổi <code>snake_case</code> sang <code>camelCase</code>" (đó là bẫy Pass-Through ACL!).</li>

  <li><strong>[Fresher / 1–2 năm] Khi nào chọn Conformist lại là quyết định ĐÚNG thay vì tốn cả tuần viết ACL?</strong><br>
  <em>Câu trả lời mẫu:</em> Khi bạn không có quyền tác động lên Upstream, mô hình của Upstream đã sạch và chuẩn hoá tốt (như chuẩn JWT OIDC hay chuẩn ngành rõ ràng), và điểm nối nằm ở rìa Generic/Supporting mỏng — lúc đó dịch sang một mô hình gần giống hệt chỉ tốn công bảo trì thừa.<br>
  <em>Câu hỏi đào sâu "vì sao?":</em> "Nếu về sau Upstream đó dần trở nên rối hoặc rìa đó lớn lên thành miền Core thì sao?" → Khi đó mới chèn ACL ở ranh giới và ghi nhận bằng một ADR mới — Context Map được thiết kế để tiến hoá theo thời gian.<br>
  <em>Lỗi hay gặp:</em> Coi Conformist là "anti-pattern" không bao giờ được phép dùng.</li>

  <li><strong>[Mid / 2–3 năm] Giải thích Upstream vs. Downstream và phân biệt Customer–Supplier, Open Host Service + Published Language, và Partnership.</strong><br>
  <em>Câu trả lời mẫu:</em> Quyết định của Upstream ảnh hưởng tới Downstream chứ hiếm khi ngược lại. Ở <strong>Partnership</strong>, hai đội ngang quyền chia chung mục tiêu và lịch phát hành. Ở <strong>Customer–Supplier</strong>, Downstream có tiếng nói đàm phán yêu cầu và contract test vào backlog của Upstream. Khi một Upstream phục vụ nhiều Downstream, việc chiều từng bên không mở rộng được nên Upstream công bố một <strong>Open Host Service</strong> dùng chung nói theo lược đồ <strong>Published Language</strong> có phiên bản.<br>
  <em>Câu hỏi đào sâu "vì sao?":</em> "Vì sao nhiều đội hay nhầm ước muốn thành Customer–Supplier?" → Vì trên sơ đồ tổ chức hai đội cùng công ty nên tưởng có thể thương lượng, nhưng nếu PM bên Upstream không bao giờ dành sprint cho ticket của bạn thì thực tế bạn không có quyền và phải tự bảo vệ bằng Conformist hoặc ACL.<br>
  <em>Lỗi hay gặp:</em> Hiểu Upstream/Downstream thuần tuý là "ai là bên gửi HTTP request" thay vì ai nắm quyền quyết định mô hình, schema và lịch phát hành.</li>

  <li><strong>[Senior / 3+ năm] Đội bạn phải nối một dịch vụ Core mới vào hệ ERP cũ của đối tác vốn hay tự ý đổi mã trạng thái mỗi năm vài lần mà không báo trước. Bạn thiết kế ranh giới và vận hành ra sao?</strong><br>
  <em>Câu trả lời mẫu:</em> Khoanh rõ ERP đó là Big Ball of Mud trên Context Map và đặt một <strong>ACL</strong> đóng an toàn phía trước ngữ cảnh Core (cách ly trong package/thư mục riêng kèm luật CI cấm domain import kiểu dữ liệu ERP). Bên trong ACL dùng Translator allow-list chặt và parser nghiêm ngặt (không dùng <code>Number()</code> hay kiểm chuỗi con lỏng lẻo). Về vận hành, đưa các bản ghi mã lạ vào hàng đợi ngoại lệ kèm cảnh báo ngay (không đoán mò), ghi log payload đã che dữ liệu nhạy cảm để điều tra, chạy probe kiểm lệch hợp đồng trên staging định kỳ và chốt kênh báo sự cố với bên ERP.<br>
  <em>Câu hỏi đào sâu "vì sao?":</em> "Có nên dùng Shared Kernel chung với đội ERP để khỏi lệch mã không?" → Tuyệt đối không — Shared Kernel đòi hỏi độ tin cậy cao, chạy chung CI và nền tảng tương thích; dùng chung mã với ERP cũ bên ngoài sẽ khoá chết lịch triển khai của bạn vào họ.<br>
  <em>Lỗi hay gặp:</em> Chỉ kể retry và circuit breaker (mức truyền tải mạng) mà quên hẳn dịch ngữ nghĩa và phát hiện lệch hợp đồng đóng an toàn.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Thử bẻ và kiểm tra ACL nối SIS cũ:</strong> Mở <code>chay/swarch-6-4-context-map/01-conformist-vs-acl-legacy-sis.ts</code>. Thêm ca thứ 5 vào <code>SAMPLE_LEGACY_RECORDS</code> cho sinh viên <code>SE183333</code> có thẻ hết hạn từ tháng trước (<code>NGAY_HET_HAN_THE: "01/11/2026"</code>) và thêm một ca sai định dạng ngày (<code>"2026-12-31"</code> thay vì <code>DD/MM/YYYY</code>). Chạy <code>node chay/swarch-6-4-context-map/01-conformist-vs-acl-legacy-sis.ts</code> và kiểm chứng thẻ hết hạn trả <code>DENIED (STUDENT_CARD_EXPIRED)</code> còn ngày sai định dạng bị chặn đóng an toàn với <code>REJECTED_BY_ACL (INVALID_LEGACY_DATE)</code>.</li>
  <li><strong>Tiến hoá Ngôn ngữ công bố an toàn:</strong> Mở <code>chay/swarch-6-4-context-map/02-ohs-published-language.ts</code>. Thêm trường tuỳ chọn <code>emergencyShutoffPanelId?: string</code> vào <code>PL_V1_1_ADDITIVE_FIELDS</code> rồi chạy Demo 2 để xác nhận <code>compatible=true</code>. Sau đó đổi <code>required: true</code> trên trường mới đó và xem bộ kiểm bắt ngay lỗi <code>ADDED_REQUIRED_FIELD_IN_SAME_MAJOR</code>.</li>
  <li><strong>Thử chốt chặn CI của Context Map:</strong> Trong <code>chay/swarch-6-4-context-map/context-map/labflow-context-map.json</code>, tạm đổi <code>pattern</code> của <code>REL-01</code> từ <code>"ACL"</code> sang <code>"CONFORMIST"</code>, chạy <code>node --test chay/swarch-6-4-context-map/04-context-map-fitness.test.ts</code> để thấy Test #6 đỏ rực, rồi trả về <code>"ACL"</code> để cả 6 test xanh lại.</li>
  <li><strong>Vẽ Context Map cho chính đồ án/dự án của bạn:</strong> Chép tệp <code>context-map/labflow-context-map.json</code> sang dự án riêng của bạn, liệt kê ít nhất 3 ngữ cảnh nội bộ và 1 API bên ngoài (vd. VNPay, Google OAuth hoặc cổng trường), và giải thích lý do từng mũi tên trong một ADR ngắn 10 dòng.</li>
</ol>
<p><strong>Đạt khi:</strong> Lệnh <code>node --test chay/swarch-6-4-context-map/04-context-map-fitness.test.ts</code> xanh đủ <code>6/6</code> (hoặc <code>7/7</code> nếu bạn thêm test mới), thử nghiệm tạm đổi sang <code>CONFORMIST</code> làm Test #6 báo đỏ đúng luật, và tệp Context Map JSON của riêng bạn vượt qua <code>validateContextMap</code> với <code>violations=0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Context Map (Bản đồ ngữ cảnh)</span><span class="v">Bản đồ chiến lược ghi rõ mọi Bounded Context, chiều quyền lực đội ngũ Thượng nguồn/Hạ nguồn và cơ chế dịch mô hình nối giữa chúng.</span></div>
  <div class="kv"><span class="k">Upstream [U] / Downstream [D] (Thượng nguồn / Hạ nguồn)</span><span class="v">Chiều tác động giữa hai ngữ cảnh: quyết định đổi schema hay lịch phát hành của Upstream ảnh hưởng trực tiếp tới Downstream, ít khi ngược lại.</span></div>
  <div class="kv"><span class="k">Partnership [P] (Đối tác)</span><span class="v">Hai đội nội bộ ngang quyền phối hợp chặt chẽ trong cùng nhịp sprint và cùng tiến hoá giao diện vì thành bại gắn liền nhau.</span></div>
  <div class="kv"><span class="k">Customer–Supplier [C/S] (Khách–Nhà cung cấp)</span><span class="v">Quan hệ Thượng–Hạ nguồn có thương lượng, trong đó Downstream có thể đưa yêu cầu và contract test vào backlog của Upstream.</span></div>
  <div class="kv"><span class="k">Conformist [CF] (Tuân theo)</span><span class="v">Downstream không có quyền tác động lên Upstream và chọn dùng thẳng mô hình của Upstream — chỉ an toàn khi mô hình đó sạch và chuẩn hoá.</span></div>
  <div class="kv"><span class="k">Anti-Corruption Layer [ACL] (Lớp chống hỏng)</span><span class="v">Lớp biên dịch chuyên trách (Facade + Adapter + Translator) do Downstream dựng để bảo vệ mô hình miền sạch khỏi hệ cũ hoặc mô hình rối rắm.</span></div>
  <div class="kv"><span class="k">Open Host Service [OHS] (Dịch vụ mở)</span><span class="v">Giao diện/API dùng chung sạch sẽ do một Upstream công bố để nhiều Downstream tự tích hợp mà không phải viết nhiều cổng vá riêng lẻ.</span></div>
  <div class="kv"><span class="k">Published Language [PL] (Ngôn ngữ công bố)</span><span class="v">Lược đồ trao đổi có tài liệu và phiên bản rõ ràng (OpenAPI JSON Schema, Protobuf…) đi kèm OHS giúp tách người gọi khỏi bảng CSDL nội bộ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Context Map</strong> mô tả cùng lúc cả <em>quyền lực tổ chức</em> (Upstream/Downstream/Partnership) lẫn <em>cách dịch mô hình</em> — luôn vẽ đúng thực tế hiện tại trước, tuyệt đối không vẽ ước mơ màu hồng.</li>
  <li>Chọn mẫu có chủ đích: <strong>Separate Ways</strong> khi tích hợp không đáng công, <strong>Partnership</strong> cho tối đa 2 đội nội bộ cùng nhịp, <strong>Customer–Supplier</strong> khi Downstream có tiếng nói thật vào backlog, <strong>OHS + Published Language</strong> cho API 1-phục-vụ-nhiều, <strong>Conformist</strong> mỏng cho chuẩn sạch như OIDC, và <strong>ACL</strong> trước hệ cũ hoặc đối tác khó chiều.</li>
  <li>Không bao giờ để Quả cầu bùn hệ cũ thấm vào miền Core: dựng <strong>Lớp chống hỏng đóng an toàn (fail-closed ACL)</strong> với bộ dịch allow-list, parser chặt và cấm tuyệt đối import kiểu hệ cũ ngoài <code>/acl/</code> để chặn lỗi mở lọt và tuồn cờ phân cách.</li>
  <li>Tránh bẫy <strong>Pass-Through ACL</strong>: ACL phải dịch khái niệm nghiệp vụ và bất biến chứ không chỉ đổi tên <code>SNAKE_CASE</code> sang <code>camelCase</code>.</li>
  <li>Giữ Context Map sống trong Git dưới dạng JSON/DSL kiểm được bằng máy kết hợp fitness test CI (Demo 3 &amp; Demo 4) và luật Spring Modulith / ArchUnit.</li>
  <li>Tiếp theo ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Bài 6.5</a>: cách dẫn một buổi <strong>EventStorming</strong> trực tiếp cùng các bên liên quan để tìm ra Bounded Context, sự kiện miền và các mũi tên Context Map.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 (Simon Brown)</span><span class="lc-sub">Đối chiếu sơ đồ runtime Context/Container của C4 với Context Map chiến lược của DDD để mỗi sơ đồ trả lời đúng câu hỏi của nó.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (ADR Hub)</span><span class="lc-sub">Mẫu MADR chính thức và vòng đời ghi nhận quyết định đánh đổi Context Map và ACL như ADR-0039.</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Team Topologies (Skelton &amp; Pais)</span><span class="lc-sub">Nối trực tiếp các mẫu Context Mapping (Partnership, OHS, Customer–Supplier) sang các kiểu tương tác giữa các đội kỹ thuật.</span></span>
</a>
<a class="link-card" href="https://docs.pact.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Pact — Kiểm thử hợp đồng do bên dùng dẫn dắt</span><span class="lc-sub">Tài liệu chính thức để tự động hoá kiểm chứng hợp đồng Customer–Supplier và Open Host Service trong CI (bước đệm cho Bài 10.5).</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Spring Modulith</span><span class="lc-sub">Cách khoá cứng Named Interface (Published Language) và Allowed Dependencies giữa các Bounded Context trong Spring Boot 3.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu chạy thẳng TypeScript và node:test được dùng cho bộ kiểm ACL và Context Map không cần cài gói ngoài.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.5 — EventStorming (Brandolini, 2013) and domain storytelling|||6.5 — EventStorming (Brandolini, 2013) và domain storytelling",
      slug: "swarch-6-5-eventstorming",
      type: "LESSON",
      isFreePreview: true,
      description: "Khám phá miền nghiệp vụ cùng chuyên gia qua ba cấp độ EventStorming, hệ thẻ màu Brandolini, Domain Storytelling và buổi thực chiến chạy thật cho LabFlow AI.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.5 · Strategic Domain-Driven Design</span>
<h2>EventStorming and Domain Storytelling: discovering events, policies, hotspots, and context boundaries together before writing code</h2>
<p class="lead">Across Lessons <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">6.1</a> to <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">6.4</a> you learned how to speak a <strong>Ubiquitous Language</strong>, classify <strong>Subdomains</strong>, draw <strong>Bounded Contexts</strong>, and map integration power with a <strong>Context Map</strong>. Yet one practical question remains: when a new project starts on Monday morning, how do engineers and business experts actually <em>discover</em> those boundaries together without arguing over a 50-page Word spec? <strong>EventStorming</strong> (Alberto Brandolini, ~2013) and <strong>Domain Storytelling</strong> turn hidden assumptions into a shared visual timeline on a wall — exposing critical safety gaps, automated policies, and context seams before a single database table is created.</p>

<div class="callout ok"><p>↪ <strong>Already covered on this platform</strong> (quick foundation recap — we will not repeat introductory mechanics here):</p>
<ul>
  <li><a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-2-ba-po">Agile Teamwork · Lesson 7.2 — Developers, BA and PO</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-4-khach-hang">Lesson 7.4 — Talking with Clients and Stakeholders</a>: covered general communication habits with BAs, Product Owners, and clients.</li>
  <li><a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-4-1-khoi-goi-yeu-cau">Solo Team Project · Lesson 4.1 — Requirements Elicitation</a>: covered basic stakeholder interviews and Q&amp;A lists.</li>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 · Lesson 7.2 — Modern Architecture</a>: gave a brief introduction to DDD concepts without covering collaborative discovery workshops.</li>
</ul>
<p>In this lesson we go all the way into <strong>strategic &amp; tactical discovery</strong>: mastering the three zoom levels of EventStorming (Big Picture → Process Level → Design Level), speaking Brandolini’s full color grammar, pairing <strong>Domain Storytelling</strong> with EventStorming for non-technical stakeholders, running a full 120-minute workshop for <strong>LabFlow AI</strong>, proving in runnable TypeScript and Java 21 how ignoring red Hotspots creates real safety bugs, auditing six board rules in CI, and locking the discovery workflow in <strong>ADR-0040</strong>.</p></div>
<p>Building on the starter Excalidraw/Miro workspace from <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Lesson 0.3</a>, we now move from tool setup to the full facilitation method and automated design-level verification.</p>

<h3>1. Three levels of EventStorming: Big Picture → Process Level → Design Level</h3>
<p>Most software failures do not start with a syntax error; they start because five people read the exact same requirement sentence and quietly picture five different workflows. Traditional workshops make this worse: one person types into a laptop while everyone else nods politely, and edge cases stay invisible until week ten of coding.</p>

<p><strong>Everyday analogy — A detective’s evidence wall plus a camera zoom lens:</strong> Watch how detectives solve a complex case. They do not bury facts inside paragraphs of a Word document; they pin every confirmed fact onto one huge wall from left (earliest) to right (latest), connect cause and effect with string, and stick bright red tags wherever two witnesses contradict each other. <strong>EventStorming</strong> — invented by <strong>Alberto Brandolini</strong> around <strong>2013</strong> — brings that exact dynamic to software architecture. Even better, you control the camera zoom through <strong>three distinct levels</strong> so you never drown business experts in database jargon on day one.</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Level 1 · Big Picture</span>
    <span class="lz-t">Zoom out across the whole business</span>
    <span class="lz-d">Everyone in the room (business + engineering) dumps orange <strong>Domain Events</strong> along one timeline, then adds small yellow <strong>Actors</strong> and pink <strong>External Systems</strong>. Goal: uncover <strong>Pivotal Events</strong> (milestone turning points where one phase ends and another team takes over), red <strong>Hotspots</strong>, and natural <strong>Bounded Context</strong> seams (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Level 2 · Process Level</span>
    <span class="lz-t">Zoom into one critical Core flow</span>
    <span class="lz-d">Pick one high-value slice (e.g., LabFlow high-voltage lending + IoT safety). Add blue <strong>Commands</strong>, green <strong>Read Models</strong> (the screen or summary a person reads before acting), and lilac <strong>Policies</strong> (automatic "whenever X happens, do Y" rules) alongside Actors and External Systems to close every cause-and-effect loop.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Level 3 · Design Level</span>
    <span class="lz-t">Zoom into software invariants</span>
    <span class="lz-d">Mainly engineers + key domain experts. Add large yellow <strong>Aggregates</strong> (think of an Aggregate as the "rule-keeping clerk" guarding a cluster of related data) between Commands and Events, writing down explicit business <strong>invariants</strong> (rules that clerk never allows to be broken) that feed straight into Chapter 7 tactical design (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2</a>).</span>
  </div>
</div>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Big Picture</th>
      <th>Process Level (Process Modeling)</th>
      <th>Design Level (Software Design)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Primary question</strong></td>
      <td>"What happens across our entire business, where does it hurt, and where are the seams?"</td>
      <td>"Exactly how does this one workflow run end-to-end, including failures and handoffs?"</td>
      <td>"Which Aggregate enforces which invariant before an Event may be emitted?"</td>
    </tr>
    <tr>
      <td><strong>Who attends</strong></td>
      <td>Domain experts, PM/PO, Lab Director, Custodian, Safety Officer, Architects, Engineers</td>
      <td>Domain experts for that flow, BA/PO, UX designer, Backend/IoT engineers</td>
      <td>Engineers, Tech Lead, Architect + 1–2 domain experts on standby for rule checks</td>
    </tr>
    <tr>
      <td><strong>Core sticky colors</strong></td>
      <td>Orange (Event), Small Yellow (Actor), Pink (External System), Red (Hotspot) &amp; Opportunities</td>
      <td>All Big Picture colors + Blue (Command), Lilac (Policy), Green (Read Model)</td>
      <td>All Process colors + Large Yellow (Aggregate with written invariants)</td>
    </tr>
    <tr>
      <td><strong>Main outputs</strong></td>
      <td>Shared timeline, prioritized Hotspot list, candidate Subdomains &amp; Bounded Contexts</td>
      <td>Unambiguous workflow, automated Policies, cross-context Context Map arrows, UI data needs</td>
      <td>Aggregate candidates, command/event payloads, consistency rules ready for Chapter 7 code</td>
    </tr>
    <tr>
      <td><strong>When to stop here</strong></td>
      <td>Enough for Generic/Supporting areas or early executive alignment</td>
      <td>Enough when building straightforward services without rich state invariants</td>
      <td>Reserve strictly for <strong>Core Subdomains</strong> with tricky concurrency or safety rules (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Lesson 6.2</a>)</td>
    </tr>
  </tbody>
</table>

<p><strong>Brandolini’s standard 6-step Big Picture recipe (a frequent interview question):</strong> Big Picture is <em>not</em> just tossing orange Events and red Hotspots onto a wall. Brandolini’s classic facilitation sequence runs through six deliberate steps: <strong>(1) Chaotic Exploration</strong> (everyone writes orange Domain Events in parallel), <strong>(2) Enforce the Timeline</strong> (sort chronologically, remove duplicates, mark Pivotal Events and swimlanes), <strong>(3) People &amp; Systems</strong> (add small yellow Actors and pink External Systems directly onto the timeline so everyone sees who triggers or depends on each event), <strong>(4) Explicit Walkthrough</strong> (narrate the timeline out loud left-to-right or in reverse to catch missing handoffs), <strong>(5) Problems &amp; Opportunities</strong> (stick red Hotspots on every pain point, bottleneck, or disagreement alongside improvement opportunities), and <strong>(6) Prioritize &amp; Pick Next Action</strong> (dot-vote the highest-impact Hotspots, assign an explicit owner to each so it becomes a follow-up spike, ticket, or ADR rather than sitting unsolved, and choose which Core slice deserves Process/Design Level). Our 120-minute LabFlow playbook in Section 4 maps directly onto these six Brandolini steps before zooming into Process and Design Level.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Jumping straight into Design Level during a Big Picture workshop.</strong> If an engineer interrupts the Lab Director at minute ten to ask <em>"Should <code>LabEquipmentLoan</code> have a foreign key to <code>users</code> or an aggregate ID?"</em>, business stakeholders immediately go quiet. They assume this is a coding meeting and stop sharing the messy edge cases only they know. Keep the three zoom levels separate: finish the shared Big Picture timeline and surface the red Hotspots first, then schedule a smaller Design Level session for the Core slice.</p></div>

<h3>2. Brandolini’s color grammar: events, commands, actors, policies, hotspots, and read models</h3>
<p><strong>Everyday analogy — Traffic lights and road signs:</strong> You do not need to read a paragraph while driving at 60 km/h to know that red means stop, green means go, and yellow means caution. EventStorming uses strict sticky-note colors for the exact same reason: from five meters away, anyone can read the structure of a system without memorizing UML box-and-arrow syntax.</p>

<div class="callout ok"><p><strong>Plain-words decoder (if you have not studied Chapter 7 yet):</strong> Five DDD terms appear throughout this wall — keep these everyday pictures in mind first:</p>
<ul>
  <li><strong>Aggregate</strong> = the <em>"rule-keeping clerk"</em> in charge of a tight cluster of related data (e.g., <code>LabEquipmentLoan</code> guards one equipment checkout lifecycle; you will code Aggregates in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2</a>).</li>
  <li><strong>Invariant</strong> = a business rule that clerk <em>never allows to be broken</em>, no matter who sends the request (e.g., <em>"a quarantined power supply can never be checked out"</em>).</li>
  <li><strong>Read Model</strong> = the <em>"read-only noticeboard or screen"</em> showing just enough facts for a person to make a decision (e.g., <code>EquipmentAvailabilityView</code>).</li>
  <li><strong>Policy</strong> = an <em>"automated reflex"</em> phrased as <em>"Whenever [Event] happens, issue [Command]"</em> — like a smoke detector automatically triggering the sprinkler valve.</li>
  <li><strong>Pivotal Event</strong> = a <em>"chapter divider"</em> on the timeline where the story hands off to another department, language, or Bounded Context.</li>
</ul></div>

<table>
  <thead>
    <tr>
      <th>Sticky Color</th>
      <th>Concept</th>
      <th>Naming Grammar</th>
      <th>LabFlow AI Example</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Orange</strong></td>
      <td><strong>Domain Event</strong></td>
      <td><strong>Past tense</strong> — an immutable business fact that already happened</td>
      <td><code>HighVoltageLoanRequested</code>, <code>IoTOvercurrentDetected</code>, <code>EquipmentQuarantined</code></td>
    </tr>
    <tr>
      <td><strong>Blue</strong></td>
      <td><strong>Command</strong></td>
      <td><strong>Imperative verb</strong> — an intent/request that <em>can be rejected</em></td>
      <td><code>RequestHighVoltageLoan</code>, <code>CheckOutEquipment</code>, <code>QuarantineEquipment</code></td>
    </tr>
    <tr>
      <td><strong>Small Yellow</strong></td>
      <td><strong>Actor / Persona</strong></td>
      <td>Human role who triggers a Command (not a generic "User")</td>
      <td><code>Student</code>, <code>LabCustodian</code>, <code>MaintenanceTechnician</code></td>
    </tr>
    <tr>
      <td><strong>Lilac / Purple</strong></td>
      <td><strong>Policy</strong></td>
      <td><strong>"Whenever [Event] then [Command]"</strong> — automated or human reactive rule</td>
      <td><em>Whenever <code>IoTOvercurrentDetected</code> then issue <code>QuarantineEquipment</code></em></td>
    </tr>
    <tr>
      <td><strong>Green</strong></td>
      <td><strong>Read Model / View</strong></td>
      <td>Screen, dashboard, or query data an Actor reads to make a decision</td>
      <td><code>EquipmentAvailabilityView</code>, <code>ActiveHazardDashboard</code></td>
    </tr>
    <tr>
      <td><strong>Pink</strong></td>
      <td><strong>External System</strong></td>
      <td>System outside our team’s control (legacy portal, hardware sensor, payment gateway)</td>
      <td><code>UniversityLegacySIS (via ACL)</code>, <code>SmartCurrentSensor</code></td>
    </tr>
    <tr>
      <td><strong>Large Yellow</strong></td>
      <td><strong>Aggregate</strong></td>
      <td>Domain noun that receives a Command, enforces invariants, and emits Events</td>
      <td><code>LabEquipmentLoan</code>, <code>SafetyCircuitMonitor</code>, <code>MaintenanceTicket</code></td>
    </tr>
    <tr>
      <td><strong>Red / Magenta</strong></td>
      <td><strong>Hotspot</strong></td>
      <td>Question, conflict, bottleneck, safety risk, or missing business rule</td>
      <td><em>"What if a student borrows a PSU milliseconds after an overcurrent spike?"</em></td>
    </tr>
  </tbody>
</table>

<p><strong>The golden sentence — "The Picture That Explains Everything":</strong> On a Process or Design Level wall, sticky notes are never random clouds. They snap together in a repeating causal loop that maps almost one-to-one to event-driven software architecture:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Green · Read Model</span><span class="lz-v">Displays the exact information needed to decide (e.g., <code>EquipmentAvailabilityView</code> shows status <code>AVAILABLE</code> and high-voltage flag).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Small Yellow · Actor</span><span class="lz-v">A specific role (<code>Student</code> or <code>LabCustodian</code>) inspects the Read Model and decides to act.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Blue · Command</span><span class="lz-v">An Actor, Lilac Policy, Timer, or <strong>Pink External System</strong> (e.g., <code>SmartCurrentSensor</code> sending <code>RecordCurrentSpike</code>) issues an imperative intent such as <code>CheckOutEquipment</code>. A Command may succeed or be rejected (and the outer command handler deduplicates retries via an idempotency key).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Large Yellow · Aggregate</span><span class="lz-v"><code>LabEquipmentLoan</code> — our "rule-keeping clerk" — checks every <strong>business invariant</strong> (asset is not <code>QUARANTINED</code> or <code>CHECKED_OUT</code>, and high-voltage clearance is verified).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Orange · Domain Event</span><span class="lz-v">If invariants hold, the Aggregate records an immutable past-tense fact: <code>EquipmentCheckedOut</code> (or <code>EquipmentQuarantined</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">6. Lilac · Policy</span><span class="lz-v">Listens to an Orange Event and reacts with the next Blue Command (e.g., <code>EquipmentQuarantined</code> → <em>OpenMaintenance</em> → <code>OpenMaintenanceTicket</code>) — closing the chain across contexts!</span></div>
</div>

<p><strong>Where does a Pink External System sit?</strong> Never in step 4 as an Aggregate checking your business invariants — an External System is outside your team’s control. Instead, place Pink stickies at the <em>edges</em> of the chain: either at the start as an external source of commands/events (e.g., <code>SmartCurrentSensor</code> triggering <code>RecordCurrentSpike</code>) or at an outbound integration boundary called by a Policy through an Anti-Corruption Layer (e.g., <code>POL-1</code> calling <code>UniversityLegacySIS</code> via ACL).</p>

<p><strong>Pivotal Events — your compass for Bounded Context seams:</strong> During Big Picture sorting, certain orange stickies stand out because everything before them belongs to one conversation and everything after them triggers work in another department. Brandolini calls these <strong>Pivotal Events</strong> (often marked with a vertical tape line on the wall). In LabFlow AI, <code>EquipmentCheckedOut</code>, <code>IoTOvercurrentDetected</code>, and <code>EquipmentQuarantined</code> are Pivotal Events: each one marks a handoff across Bounded Contexts (<code>LabSchedulingAndLending</code> ↔ <code>IoTSafetyAndTelemetry</code> ↔ <code>CampusOperations</code>) and directly reveals the integration arrows you documented on your Context Map in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Writing orange events in imperative tense and skipping purple Policies.</strong> When a board has an orange sticky named <code>CheckOutEquipmentNow</code> instead of <code>EquipmentCheckedOut</code>, the team loses the distinction between an <em>unverified request</em> (which can fail) and an <em>accepted business fact</em> (which downstream contexts can trust). Worse, drawing a direct arrow from <code>IoTOvercurrentDetected</code> to <code>EquipmentQuarantined</code> without a purple Policy sticky hides <em>who</em> reacts, whether the reaction is automatic or manual, and whether it runs synchronously or asynchronously (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-2-choreography-orchestration">Lesson 8.2</a>).</p></div>

<h3>3. Domain Storytelling: visual narrative before sticky chaos — and how both methods pair up</h3>
<p>EventStorming is phenomenal when a room of 6–12 people feels comfortable standing up and plastering 80 sticky notes on a wall. But what if you sit down with a 55-year-old lab custodian or an enterprise client manager who finds a chaotic sea of colored stickies overwhelming? That is where <strong>Domain Storytelling</strong> (developed by <strong>Stefan Hofer</strong> and <strong>Henning Schwentner</strong>) shines.</p>

<p><strong>Everyday analogy — A numbered 6-panel comic strip:</strong> Instead of asking a stakeholder <em>"List all your domain events in past tense!"</em>, you simply ask: <em>"Walk me through one real morning when a student borrows a high-voltage power supply."</em> As they speak, a moderator draws simple icons and numbered arrows on screen or a whiteboard: <code>#1 Student --(submits)--&gt; HighVoltageLoanRequest --&gt; LabSchedulingAndLending</code>. Every sentence follows a natural subject–verb–object structure that even non-technical stakeholders immediately correct when you draw it wrong: <em>"Wait! Step 3 is wrong — the student never touches the shelf; the custodian scans the barcode first!"</em></p>

<p><strong>Three building blocks of Domain Storytelling:</strong></p>
<ul>
  <li><strong>Actors:</strong> People, roles, or software systems doing the work (drawn as stick-figure/person or system icons).</li>
  <li><strong>Work Objects:</strong> Tangible or digital artifacts passed around (forms, high-voltage kits, barcode slips, sensor alerts, maintenance tickets).</li>
  <li><strong>Numbered Activities:</strong> Directed arrows labeled with active verbs and sequence numbers (<code>1</code>, <code>2</code>, <code>3</code>…) showing the exact narrative order.</li>
</ul>

<p><strong>Visual pictograph preview (first 3 sentences of the LabFlow story):</strong> Before reading the full 7-step list, see how a real Domain Story canvas places <strong>Actor icons</strong>, <strong>numbered activity arrows</strong> (<code>①</code>, <code>②</code>, <code>③</code>), <strong>Work Object icons</strong>, and the <strong>receiving Actor</strong> together in one left-to-right picture:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">① Activity · submits</span>
    <span class="lz-t">👤 Student → 📄 LoanRequest → 🏛️ Lending</span>
    <span class="lz-d"><strong>Actor:</strong> <code>Student</code> · <strong>Work Object:</strong> <code>HighVoltageLoanRequest</code> · <strong>Recipient:</strong> <code>LabSchedulingAndLending</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">② Activity · verifies</span>
    <span class="lz-t">🏛️ Lending → 🛡️ Eligibility → 🖥️ Legacy SIS</span>
    <span class="lz-d"><strong>Actor:</strong> <code>LabSchedulingAndLending</code> · <strong>Work Object:</strong> <code>StudentEligibility</code> · <strong>Recipient:</strong> <code>UniversityLegacySIS (via ACL)</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">③ Activity · checks out</span>
    <span class="lz-t">🧑‍🔧 Custodian → ⚡ HV Kit → 👤 Student</span>
    <span class="lz-d"><strong>Actor:</strong> <code>LabCustodian</code> · <strong>Work Object:</strong> <code>HighVoltageKit</code> · <strong>Recipient:</strong> <code>Student</code>.</span>
  </div>
</div>

<p>Like EventStorming, you can vary two dials in Domain Storytelling: <strong>As-Is vs. To-Be</strong> (capture how the lab works today on paper/Zalo first, then draw the improved LabFlow AI story) and <strong>Coarse-Grained vs. Fine-Grained</strong> (overview of a semester vs. step-by-step handling of one fault). Here is the complete 7-step fine-grained Domain Story for LabFlow AI (stored as machine-readable JSON in <code>chay/swarch-6-5-eventstorming/workshop/labflow-domain-story.json</code> — notice that every sender and recipient is a real Actor or system context, never a passive Read Model screen):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>Student</code> —submits→ <code>HighVoltageLoanRequest</code> → <code>LabSchedulingAndLending</code></div><div class="lz-nsub">Maps to Command <code>RequestHighVoltageLoan</code> and Event <code>HighVoltageLoanRequested</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>LabSchedulingAndLending</code> —verifies→ <code>StudentEligibility</code> → <code>UniversityLegacySIS (via ACL)</code></div><div class="lz-nsub">Maps to Policy <code>POL-1</code> → Command <code>VerifyStudentEligibility</code> → Event <code>StudentEligibilityVerified</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>LabCustodian</code> —checks out→ <code>HighVoltageKit</code> → <code>Student</code></div><div class="lz-nsub">Maps to Command <code>CheckOutEquipment</code> and Pivotal Event <code>EquipmentCheckedOut</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>SmartCurrentSensor</code> —reports→ <code>OvercurrentReading</code> → <code>IoTSafetyAndTelemetry</code></div><div class="lz-nsub">Maps to Command <code>RecordCurrentSpike</code> and Pivotal Event <code>IoTOvercurrentDetected</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>IoTSafetyAndTelemetry</code> —triggers quarantine of→ <code>FaultyEquipment</code> → <code>LabSchedulingAndLending</code></div><div class="lz-nsub">Maps to Policy <code>POL-2</code> (reacting from IoT to Lending) → Command <code>QuarantineEquipment</code> → Pivotal Event <code>EquipmentQuarantined</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle"><code>CampusOperations</code> —opens→ <code>MaintenanceTicket</code> → <code>MaintenanceTechnician</code></div><div class="lz-nsub">Maps to Policy <code>POL-3</code> → Command <code>OpenMaintenanceTicket</code> → Event <code>MaintenanceTicketOpened</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle"><code>MaintenanceTechnician</code> —clears→ <code>InspectedEquipment</code> → <code>LabSchedulingAndLending</code></div><div class="lz-nsub">Maps to Policy <code>POL-4</code> → Command <code>ClearEquipmentAfterInspection</code> → Event <code>EquipmentClearedForReuse</code>.</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Domain Storytelling</th>
      <th>EventStorming</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Best entry point</strong></td>
      <td>1–4 stakeholders, non-technical domain experts, capturing concrete single scenarios ("walk me through one case")</td>
      <td>5–15 cross-functional participants exploring a broad complex domain with parallel timelines and bottlenecks</td>
    </tr>
    <tr>
      <td><strong>Cognitive load on business</strong></td>
      <td>Very low — natural subject–verb–object sentences, numbered 1 → N</td>
      <td>Medium — requires learning past-tense events and color rules during the first 10 minutes</td>
    </tr>
    <tr>
      <td><strong>Strength in software design</strong></td>
      <td>Uncovers Ubiquitous Language nouns/verbs, real actors, and hidden manual handoffs</td>
      <td>Directly exposes asynchronous Policies, Pivotal Events, Read Models, and Aggregate invariants for DDD/EDA</td>
    </tr>
    <tr>
      <td><strong>Best pairing pattern</strong></td>
      <td colspan="2">Run <strong>1–2 short Domain Storytelling interviews (30–45 min)</strong> first to learn the domain vocabulary and happy/exception narratives → then run <strong>EventStorming (90–120 min)</strong> to surface concurrency Hotspots, automated Policies, Bounded Context seams, and Design-Level Aggregates.</td>
    </tr>
  </tbody>
</table>

<h3>4. Running a complete 120-minute EventStorming workshop for LabFlow AI</h3>
<p>Suppose your 5-student capstone team is starting LabFlow AI (or your OJT squad kicks off a new enterprise module). You book 120 minutes with the Lab Director, Lab Custodian, Safety Officer, Backend Lead, IoT Engineer, and UX Designer — either in front of a long roll of plotter paper or on a shared Excalidraw/Miro board. Here is the exact six-beat playbook — mapping directly onto Brandolini’s Big Picture steps (including <strong>People &amp; Systems</strong> and <strong>Explicit Walkthrough</strong>) before zooming into Process and Design Level:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Min 0–10 · Frame</span>
    <span class="lz-t">Set scope &amp; show 1 example sticky</span>
    <span class="lz-d">State the scope ("High-voltage kit lending through IoT safety &amp; repair"). Put just <em>one</em> valid past-tense orange event (<code>EquipmentCheckedOut</code>) on the board so everyone gets the pattern in 60 seconds.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Min 10–25 · Brandolini #1</span>
    <span class="lz-t">Chaotic Exploration (orange storm)</span>
    <span class="lz-d">Everyone writes orange Domain Events in parallel without waiting for permission. Quantity beats neatness: do not debate order yet; capture every fact from booking to overcurrent trip to repair sign-off.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Min 25–45 · Brandolini #2</span>
    <span class="lz-t">Enforce Timeline &amp; Pivotal Events</span>
    <span class="lz-d">Group duplicates, arrange left-to-right chronologically, and mark Pivotal Events (<code>EquipmentCheckedOut</code>, <code>IoTOvercurrentDetected</code>, <code>EquipmentQuarantined</code>) with vertical dividers.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Min 45–60 · Brandolini #3–#4</span>
    <span class="lz-t">People, Systems &amp; Walkthrough</span>
    <span class="lz-d">Stick small yellow <strong>Actors</strong> (<code>Student</code>, <code>LabCustodian</code>, <code>MaintenanceTechnician</code>) and pink <strong>External Systems</strong> (<code>UniversityLegacySIS</code>, <code>SmartCurrentSensor</code>) onto the timeline, then narrate the full flow aloud (Explicit Walkthrough) asking <em>"What had to happen before this?"</em></span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Min 60–80 · Brandolini #5–#6</span>
    <span class="lz-t">Hotspots, Prioritize &amp; Seams</span>
    <span class="lz-d">Ask <em>"Where do things hurt or go wrong?"</em> Stick red Hotspots (<code>HOT-1</code>..<code>HOT-3</code>) plus improvement opportunities, dot-vote the top risks, assign an owner to each Hotspot, and draw the four Bounded Context boxes from <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">ADR-0038</a>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Min 80–120 · Process &amp; Design</span>
    <span class="lz-t">Wire Commands, Policies &amp; Aggregates</span>
    <span class="lz-d">Zoom into the Core slice: attach Blue Commands, Green Read Models, Lilac Policies (<code>POL-1</code>..<code>POL-4</code>), and Large Yellow Aggregates (<code>AGG-1</code>..<code>AGG-3</code>) with explicit business invariants plus handler-level idempotency notes. Confirm every red Hotspot has an owner or ADR before leaving.</span>
  </div>
</div>

<p><strong>LabFlow AI workshop artifact (ready to copy from <code>chay/swarch-6-5-eventstorming/workshop/labflow-eventstorming-board.json</code>):</strong> Look how cleanly every sticky on the wall maps to our Bounded Contexts (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">ADR-0038</a>) and Context Map (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">ADR-0039</a>):</p>

<table>
  <thead>
    <tr>
      <th>Step / Trigger</th>
      <th>Blue Command</th>
      <th>Yellow Aggregate (or Outbound Pink Ext via ACL)</th>
      <th>Orange Event</th>
      <th>Lilac Policy &amp; Context Seam</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>ACT-1 Student</code> reads <code>RM-1</code></td>
      <td><code>RequestHighVoltageLoan</code></td>
      <td><code>AGG-1 LabEquipmentLoan</code></td>
      <td><code>HighVoltageLoanRequested</code></td>
      <td><code>POL-1</code> triggers <code>VerifyStudentEligibility</code></td>
    </tr>
    <tr>
      <td><code>POL-1</code></td>
      <td><code>VerifyStudentEligibility</code></td>
      <td><code>EXT-1 UniversityLegacySIS (ACL)</code></td>
      <td><code>StudentEligibilityVerified</code></td>
      <td>Fail-closed ACL (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">ADR-0039</a>)</td>
    </tr>
    <tr>
      <td><code>ACT-2 LabCustodian</code></td>
      <td><code>CheckOutEquipment</code></td>
      <td><code>AGG-1 LabEquipmentLoan</code></td>
      <td><strong>Pivotal:</strong> <code>EquipmentCheckedOut</code></td>
      <td><code>Lending</code> → <code>IoTSafety</code> (C/S)</td>
    </tr>
    <tr>
      <td><code>EXT-2 SmartCurrentSensor</code></td>
      <td><code>RecordCurrentSpike</code></td>
      <td><code>AGG-2 SafetyCircuitMonitor</code></td>
      <td><strong>Pivotal:</strong> <code>IoTOvercurrentDetected</code></td>
      <td><code>POL-2</code> auto-issues <code>QuarantineEquipment</code> (<code>IoT</code> → <code>Lending</code>)</td>
    </tr>
    <tr>
      <td><code>POL-2</code></td>
      <td><code>QuarantineEquipment</code></td>
      <td><code>AGG-1 LabEquipmentLoan</code></td>
      <td><strong>Pivotal:</strong> <code>EquipmentQuarantined</code></td>
      <td><code>POL-3</code> issues <code>OpenMaintenanceTicket</code> (<code>Lending</code> → <code>CampusOps</code>)</td>
    </tr>
    <tr>
      <td><code>POL-3</code></td>
      <td><code>OpenMaintenanceTicket</code></td>
      <td><code>AGG-3 MaintenanceTicket</code></td>
      <td><code>MaintenanceTicketOpened</code></td>
      <td>Updates <code>RM-1</code> &amp; assigns <code>ACT-3 MaintenanceTechnician</code></td>
    </tr>
    <tr>
      <td><code>POL-4</code> (after inspection)</td>
      <td><code>ClearEquipmentAfterInspection</code></td>
      <td><code>AGG-1 LabEquipmentLoan</code></td>
      <td><code>EquipmentClearedForReuse</code></td>
      <td>Resolves <code>HOT-3</code>: only technician sign-off unlocks lending</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "Whiteboard Graveyard" anti-pattern.</strong> Teams spend three energized hours covering Miro with 120 stickies, take one proud screenshot, drop it in Slack, and never look at it again. Two weeks later, three red Hotspots remain unowned, engineers guess opposite answers, and the code diverges from the workshop. Fix it immediately: export the raw board (<code>.excalidraw</code>) into Git, distill the Core slice into a linted JSON manifest (Demo 3), convert every <code>HIGH</code>/<code>CRITICAL</code> red Hotspot into a tracked issue or ADR (<code>ADR-0040</code>), and verify it in CI.</p></div>

<h3>5. "What if…?", real lessons from cuongthai.com, and the Failure &amp; Adversary Corner</h3>
<p><strong>Three realistic "What if…?" situations you will face in workshops:</strong></p>
<ul>
  <li><strong>What if two stakeholders argue fiercely in the middle of the room?</strong> (For example, Lab Custodian says <em>"I should unlock quarantined oscilloscopes"</em> while Safety Officer says <em>"Only Maintenance Technicians may unlock them"</em>.) Never let a 20-minute debate hijack the timeline. Write the exact dispute on a bright red Hotspot sticky (<code>HOT-3</code>), write the decision owner’s name on it, park it visibly on the wall, and keep moving. Hotspots are the <em>most valuable output</em> of EventStorming — they show where ambiguity was hiding.</li>
  <li><strong>What if the session is remote and junior developers stay silent?</strong> Run 7 minutes of silent parallel sticky creation first (so extroverts do not dominate), then read stickies aloud by column rather than by author. When a stakeholder dislikes sticky walls altogether, switch to 30 minutes of screen-shared Domain Storytelling first and translate the numbered steps into stickies afterward (Demo 2).</li>
  <li><strong>What if requirements evolve three sprints later?</strong> Do not try to redraw the entire Big Picture wall every Friday. EventStorming is a <em>discovery catalyst</em>, not a rigid waterfall document: keep the Core manifest updated only when a new workflow or cross-context policy appears, and let your Living Glossary (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lesson 6.1</a>), Context Map (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4</a>), and ADRs carry the long-term truth.</li>
</ul>

<div class="note-ct"><strong>Real production lens from cuongthai.com:</strong> Three real incidents and design details on <code>cuongthai.com</code> show why drawing events, policies, and hotspots on a timeline pays off long before deployment:
<ul>
  <li><strong>Desktop app release race (19–20/08/2026):</strong> Multiple sessions triggered releases concurrently — causing 11 version bumps in 4.5 hours, some bumped versions never published, and one version built twice on top of the same release (because GitHub Actions <code>concurrency:</code> queues runs rather than rejecting duplicate releases). Putting <code>ReleaseRequested → VersionBumped → ArtifactBuilt → ReleasePublished</code> on a Process-Level board immediately surfaces the red Hotspot <em>"What if two operators trigger release while a build is in flight?"</em> — leading directly to the real fix: a single release script enforcing the invariants <em>"no build in progress"</em> and <em>"version never published"</em> plus a second workflow guard blocking overwrites.</li>
  <li><strong>Time-triggered Lilac Policy in CT Work:</strong> AI agents claim tasks using a time-limited <code>lease</code> and send periodic <code>heartbeat</code> signals; a background sweeper runs every 60 seconds and marks expired leases <code>Blocked</code> while notifying the owner. On an EventStorming wall, that is a textbook <strong>Time-triggered Policy</strong>: <code>[Clock: 60s] → LeaseExpired → [Policy: MarkTaskBlocked &amp; NotifyOwner] → TaskBlocked</code>.</li>
  <li><strong>Cloudflare ~100–125s timeout (HTTP 524) on long AI tasks:</strong> Placing a red Hotspot next to the External System LLM gateway immediately warns the team not to hold a synchronous request open across a slow AI run — forcing a stream or background job path instead.</li>
</ul></div>

<p><strong>Failure &amp; Adversary Corner — How a "Happy-Path-Only" workshop creates exploitable safety gaps (simulated LabFlow AI scenario):</strong> Note that the following scenario is an educational simulation built for LabFlow AI to demonstrate process-gap risks. Suppose a rushed student team skips red Hotspots and purple Policies during EventStorming, sketching only <code>CheckOutEquipment → EquipmentCheckedOut</code>. Two real-world failure modes immediately open up — and a careless user or malicious actor can trigger both:</p>
<ol>
  <li><strong>Missing reactive policy (process gap):</strong> At 09:14:02, <code>SmartCurrentSensor</code> emits <code>IoTOvercurrentDetected</code> (<code>15.4A</code>) on high-voltage power supply <code>HV-PSU-019</code>. Because nobody wired purple Policy <code>POL-2</code> to issue <code>QuarantineEquipment</code> automatically, the asset stays <code>AVAILABLE</code> in Lending until a custodian notices hours later. At 09:14:18, an uncleared student (<code>SE180999</code>) submits <code>CheckOutEquipment</code> and walks away with a damaged high-voltage unit.</li>
  <li><strong>Missing Aggregate invariants &amp; missing handler-level idempotency (double-submit race):</strong> Skipping Design Level leaves two separate architectural layers unprotected:
    <ul>
      <li><em>Inside the Aggregate (<code>LabEquipmentLoan</code> business invariants):</em> nothing verifies that asset status is <code>AVAILABLE</code> (not <code>QUARANTINED</code>/<code>CHECKED_OUT</code>) or that the student passed high-voltage clearance via the ACL.</li>
      <li><em>Outside the Aggregate (command handler / application service idempotency):</em> nothing deduplicates repeated commands by <code>idempotencyKey</code>, so submitting the same <code>REQ-1</code> twice overwrites the active loan with <code>LOAN-2-DUP</code>. Note that surfacing idempotency during Design Level is right, but it is a technical handler guard rather than a domain invariant of the Aggregate.</li>
    </ul>
  </li>
</ol>
<p><strong>How to defend:</strong> For every pair of orange events in a Core flow, force the facilitator question <em>"What is the worst thing that can happen between these two stickies — concurrently, maliciously, or from hardware failure?"</em> Turn every answer into a red Hotspot, close each automated reaction with a purple Policy, enforce domain safety rules as testable <strong>Aggregate invariants</strong>, and protect duplicate retries with <strong>command-handler idempotency</strong> (proved next in Demo 1).</p>

<h3>6. Run it step by step on your machine (Node.js &amp; TypeScript)</h3>
<p>Every snippet below runs natively with zero third-party packages. On the authoring machine (macOS arm64, <strong>Node v26.8.1</strong>), Node executes erasable TypeScript directly with <code>node file.ts</code>. On <strong>Node 22 LTS</strong>, direct execution works by default from Node 22.18 / 23.6 onward (on older Node 22 builds, pass <code>--experimental-strip-types</code>).</p>

<p><strong>Ready-to-reuse templates in this lesson’s folder:</strong> Open <code>chay/swarch-6-5-eventstorming/workshop/labflow-eventstorming-board.json</code> (the full 3-level LabFlow board with 7 events, 7 commands, 4 policies, 3 aggregates, 2 read models, and 3 resolved hotspots), <code>workshop/labflow-domain-story.json</code> (the 7-step Domain Story), and <code>ADR-0040-labflow-eventstorming-and-domain-storytelling-discovery.md</code> (copy-ready MADR).</p>

<p><strong>Demo 1 — Simulate Happy-Path-Only vs. Complete Design-Level EventStorming:</strong> Compare what happens when <code>IoTOvercurrentDetected (15.4A)</code> hits right before student <code>SE180999</code> tries to borrow <code>HV-PSU-019</code> and double-submits <code>REQ-1</code>. Notice the two distinct defense groups below: <em>command-handler idempotency</em> (deduplicating <code>idempotencyKey</code> at the outer application layer) and <em>Aggregate business invariants</em> (<code>status === "AVAILABLE"</code> and <code>hvClearedFromAcl</code> inside <code>LabEquipmentLoan</code>). In this compact single-file simulator both checks run inside <code>attemptCheckOut()</code> for readability; in a layered Spring Boot / Node.js service (Chapters 7 &amp; 9), idempotency lives in the command handler / inbox table outside the Aggregate. Core excerpt from <code>01-eventstorming-simulator.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Run: node chay/swarch-6-5-eventstorming/01-eventstorming-simulator.ts</span>
<span class="tok-comment">// Core excerpt from runCompleteDesignLevelSimulation()</span>
trace.push("[POL-2 AutoQuarantine] hears IoTOvercurrentDetected -&gt; issues [CMD-5] QuarantineEquipment");
state.status = "QUARANTINED";
trace.push("  -&gt; [AGG-1 LabEquipmentLoan] transitions AVAILABLE -&gt; QUARANTINED -&gt; emits [EVT-5] EquipmentQuarantined");
trace.push("[POL-3 OpenMaintenance] hears EquipmentQuarantined -&gt; issues [CMD-6] OpenMaintenanceTicket");
maintenanceTicketsOpened += 1;

<span class="tok-comment">// 1. Command-handler / application-service guard: idempotency key deduplication (outer layer)</span>
if (state.processedCommandKeys.has(idempotencyKey)) {
  blockedUnsafeAttempts += 1;
  trace.push("  -&gt; [AGG-1 GUARD BLOCKED] DUPLICATE_COMMAND_KEY (idempotency invariant preserved)");
  return;
}
<span class="tok-comment">// 2. Aggregate business invariants inside LabEquipmentLoan (status + HV clearance)</span>
if (state.status !== "AVAILABLE") {
  blockedUnsafeAttempts += 1;
  trace.push(&#96;  -&gt; [AGG-1 GUARD BLOCKED] ASSET_NOT_AVAILABLE (currentStatus=&#36;{state.status})&#96;);
  return;
}
if (state.requiresHighVoltageClearance &amp;&amp; !hvClearedFromAcl) {
  blockedUnsafeAttempts += 1;
  trace.push("  -&gt; [AGG-1 GUARD BLOCKED] MISSING_HV_CLEARANCE (ACL invariant preserved)");
  return;
}</code></pre>
<div class="out">=== DEMO 1: EventStorming Flow Simulator (Happy-Path-Only vs Complete Design Level) ===

--- Part A: Happy-Path-Only Workshop (Hotspots &amp; Policies Ignored) ---
[EXT-2 SmartCurrentSensor] -&gt; [EVT] IoTOvercurrentDetected (asset=HV-PSU-019, amps=15.4A)
  (gap: no purple Policy listens to IoTOvercurrentDetected -&gt; status stays AVAILABLE!)
[ACT-1 Student SE180999 (hvCleared=false)] -&gt; [CMD] CheckOutEquipment (key=REQ-1)
  [EVT] EquipmentCheckedOut -&gt; UNSAFE! Lent damaged HV kit to uncleared student.
[ACT-1 Student SE180999] -&gt; [CMD] CheckOutEquipment (duplicate key=REQ-1)
  [EVT] EquipmentCheckedOut -&gt; UNSAFE! Duplicate loan created (LOAN-2-DUP).
Summary A: mode=HAPPY_PATH_ONLY | unsafeCheckouts=2 | blocked=0 | tickets=0 | finalStatus=CHECKED_OUT

--- Part B: Complete Design-Level EventStorming (Policies + Aggregate Guards) ---
[EXT-2 SmartCurrentSensor] -&gt; [CMD-4] RecordCurrentSpike -&gt; [AGG-2 SafetyCircuitMonitor]
  -&gt; [EVT-4] IoTOvercurrentDetected (asset=HV-PSU-019, amps=15.4A)
[POL-2 AutoQuarantine] hears IoTOvercurrentDetected -&gt; issues [CMD-5] QuarantineEquipment
  -&gt; [AGG-1 LabEquipmentLoan] transitions AVAILABLE -&gt; QUARANTINED -&gt; emits [EVT-5] EquipmentQuarantined
[POL-3 OpenMaintenance] hears EquipmentQuarantined -&gt; issues [CMD-6] OpenMaintenanceTicket
  -&gt; [AGG-3 MaintenanceTicket] emits [EVT-6] MaintenanceTicketOpened (ticket=MT-2026-041)
  -&gt; [RM-1 EquipmentAvailabilityView] updated: HV-PSU-019 = QUARANTINED
[ACT-1 Student SE180999 (hvCleared=false)] -&gt; [CMD-3] CheckOutEquipment (key=REQ-1)
  -&gt; [AGG-1 GUARD BLOCKED] ASSET_NOT_AVAILABLE (currentStatus=QUARANTINED)
[ACT-3 MaintenanceTechnician] signs off MT-2026-041 -&gt; [POL-4] issues [CMD-7] ClearEquipmentAfterInspection
  -&gt; [AGG-1 LabEquipmentLoan] transitions QUARANTINED -&gt; AVAILABLE -&gt; emits [EVT-7] EquipmentClearedForReuse
[ACT-1 Student SE180999 (hvCleared=false)] -&gt; [CMD-3] CheckOutEquipment (key=REQ-2)
  -&gt; [AGG-1 GUARD BLOCKED] MISSING_HV_CLEARANCE (ACL invariant preserved)
[ACT-1 Student SE180412 (hvCleared=true)] -&gt; [CMD-3] CheckOutEquipment (key=REQ-3)
  -&gt; [EVT-3] EquipmentCheckedOut (loanId=LOAN-SAFE-1, student=SE180412)
[ACT-1 Student SE180412 (hvCleared=true)] -&gt; [CMD-3] CheckOutEquipment (key=REQ-3)
  -&gt; [AGG-1 GUARD BLOCKED] DUPLICATE_COMMAND_KEY (idempotency invariant preserved)
Summary B: mode=COMPLETE_DESIGN_LEVEL | unsafeCheckouts=0 | blocked=3 | tickets=1 | finalStatus=CHECKED_OUT</div>

<p>Read Part A and Part B side by side: the exact same business scenario produced <code>unsafeCheckouts=2</code> when Hotspots and Policies were ignored, and <code>unsafeCheckouts=0 | blocked=3 | tickets=1</code> once the Design-Level stickies became executable rules.</p>

<p><strong>Demo 2 — Verify Domain Storytelling ↔ EventStorming alignment:</strong> This script reads the 7 numbered Domain Storytelling sentences from <code>workshop/labflow-domain-story.json</code> and verifies whether every business step is faithfully represented by both a Blue Command and an Orange Domain Event on the EventStorming board — first against the official LabFlow board, then against an incomplete messy draft:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Run: node chay/swarch-6-5-eventstorming/02-domain-story-to-eventstorming.ts</span>
<span class="tok-comment">// Core alignment check in translateAndCompareStory()</span>
for (const s of story.sentences) {
  const cmdFound = boardCommands.has(s.expectedCommand);
  const evtFound = boardEvents.has(s.expectedEvent);
  if (cmdFound) matchedCommands += 1;
  else missingCommands.push(&#96;#&#36;{s.seq}:&#36;{s.expectedCommand}&#96;);
  if (evtFound) matchedEvents += 1;
  else missingEvents.push(&#96;#&#36;{s.seq}:&#36;{s.expectedEvent}&#96;);
}</code></pre>
<div class="out">=== DEMO 2: Domain Storytelling -&gt; EventStorming Alignment Checker ===
Story: Student borrows a high-voltage lab kit and IoT safety quarantines an overcurrent fault (7 numbered steps)

--- Check 1: Compare Domain Story against Official LabFlow EventStorming Board ---
#1 [Student] --(submits)--&gt; (HighVoltageLoanRequest) --&gt; [LabSchedulingAndLending]  =&gt;  CMD:RequestHighVoltageLoan (OK) | EVT:HighVoltageLoanRequested (OK)
#2 [LabSchedulingAndLending] --(verifies)--&gt; (StudentEligibility) --&gt; [UniversityLegacySIS (via ACL)]  =&gt;  CMD:VerifyStudentEligibility (OK) | EVT:StudentEligibilityVerified (OK)
#3 [LabCustodian] --(checks out)--&gt; (HighVoltageKit) --&gt; [Student]  =&gt;  CMD:CheckOutEquipment (OK) | EVT:EquipmentCheckedOut (OK)
#4 [SmartCurrentSensor] --(reports)--&gt; (OvercurrentReading) --&gt; [IoTSafetyAndTelemetry]  =&gt;  CMD:RecordCurrentSpike (OK) | EVT:IoTOvercurrentDetected (OK)
#5 [IoTSafetyAndTelemetry] --(triggers quarantine of)--&gt; (FaultyEquipment) --&gt; [LabSchedulingAndLending]  =&gt;  CMD:QuarantineEquipment (OK) | EVT:EquipmentQuarantined (OK)
#6 [CampusOperations] --(opens)--&gt; (MaintenanceTicket) --&gt; [MaintenanceTechnician]  =&gt;  CMD:OpenMaintenanceTicket (OK) | EVT:MaintenanceTicketOpened (OK)
#7 [MaintenanceTechnician] --(clears)--&gt; (InspectedEquipment) --&gt; [LabSchedulingAndLending]  =&gt;  CMD:ClearEquipmentAfterInspection (OK) | EVT:EquipmentClearedForReuse (OK)
Alignment Result: coverage=100% | commands=7/7 | events=7/7 | missing=0

--- Check 2: Compare Same Domain Story against Incomplete Messy Draft Board ---
Alignment Result: coverage=14% | commands=1/7 | events=1/7 | missingCommands=[#1:RequestHighVoltageLoan, #2:VerifyStudentEligibility, #4:RecordCurrentSpike, #5:QuarantineEquipment, #6:OpenMaintenanceTicket, #7:ClearEquipmentAfterInspection]</div>

<p><strong>Demo 3 — Six-rule CI EventStorming Board Auditor:</strong> Far beyond the minimal starter linter in Lesson 0.3, <code>03-eventstorming-board-auditor.ts</code> enforces six Process &amp; Design Level quality gates before a Core flow enters Sprint 1: past-tense events, valid command triggers, wired lilac policies, owned &amp; resolved critical hotspots, cross-context pivotal seams, and non-empty Aggregate invariants:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Run: node chay/swarch-6-5-eventstorming/03-eventstorming-board-auditor.ts</span>
<span class="tok-comment">// Six automated rules checked on every workshop manifest in CI</span>
<span class="tok-comment">// 1. EVENT_NOT_PAST_TENSE            4. HOTSPOT_UNOWNED / HOTSPOT_UNRESOLVED_BEFORE_SPRINT</span>
<span class="tok-comment">// 2. ORPHAN_COMMAND_NO_TRIGGER       5. PIVOTAL_EVENT_MISSING_CONTEXT_BOUNDARY</span>
<span class="tok-comment">// 3. POLICY_MISSING_EVENT_OR_COMMAND 6. DESIGN_AGGREGATE_MISSING_INVARIANT</span>
printAudit(auditEventStormingBoard(messy));
printAudit(auditEventStormingBoard(clean));</code></pre>
<div class="out">=== DEMO 3: EventStorming Process &amp; Design-Level Board Auditor (6 CI Rules) ===

Board: LabFlow AI — Messy First-Draft Workshop (Anti-Pattern Fixture)
Verdict: FAIL | violations=7
  - [EVENT_NOT_PAST_TENSE] EVT-1: Orange event 'CheckOutEquipmentNow' is imperative/ambiguous; rename to past tense.
  - [PIVOTAL_EVENT_MISSING_CONTEXT_BOUNDARY] EVT-1: Pivotal event 'CheckOutEquipmentNow' lacks sourceContext/targetContext boundary annotation.
  - [ORPHAN_COMMAND_NO_TRIGGER] CMD-1: Blue command 'CheckOutEquipment' has invalid trigger (NONE:empty).
  - [POLICY_MISSING_EVENT_OR_COMMAND] POL-1: Lilac policy 'Maybe notify someone when sensor spikes' must wire an existing Event (EVT-999) to an existing Command (empty).
  - [HOTSPOT_UNOWNED] HOT-1: Red hotspot 'HOT-1' (CRITICAL) has no assigned owner.
  - [HOTSPOT_UNRESOLVED_BEFORE_SPRINT] HOT-1: Red hotspot 'HOT-1' (CRITICAL) is still OPEN; resolve or link an ADR.
  - [DESIGN_AGGREGATE_MISSING_INVARIANT] AGG-1: Yellow aggregate 'LabEquipmentLoan' has 0 invariants documented for Chapter 7 design.

Board: LabFlow AI — High-Voltage Equipment Lending &amp; IoT Safety
Verdict: PASS | violations=0</div>

<p><em>Note on counts:</em> The auditor enforces <strong>6 rule groups</strong>, and <code>messy-board.json</code> triggers <strong>7 violations</strong> because a single sticky can violate two checks at once (<code>HOT-1</code> fails both <code>HOTSPOT_UNOWNED</code> and <code>HOTSPOT_UNRESOLVED_BEFORE_SPRINT</code> under Rule 4, and <code>EVT-1</code> fails both Rule 1 and Rule 5).</p>

<p><strong>Demo 4 — Automated architectural fitness tests with <code>node:test</code>:</strong> Wire all three checks into a single CI test suite (timing measured on the authoring machine: macOS arm64, Node v26.8.1 — your machine will vary):</p>
<pre><code class="language-bash">node --test chay/swarch-6-5-eventstorming/04-eventstorming-fitness.test.ts</code></pre>
<div class="out">✔ 1. Happy-path-only workshop leaves unsafe checkout gaps open (0.433417ms)
✔ 2. Complete Design-Level EventStorming policies and guards block all unsafe attempts (0.129291ms)
✔ 3. Domain Storytelling aligns 100% with the official LabFlow EventStorming board (0.123458ms)
✔ 4. Auditor catches all 6 rule groups (7 violations) on messy first-draft board (0.22175ms)
✔ 5. Official LabFlow EventStorming board passes all 6 CI audit rules cleanly (0.079166ms)
✔ 6. Every pivotal cross-context event stays within ADR-0038 Bounded Contexts (0.090333ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 95.975459</div>

<h3>7. On the Spring Boot 3.x and Java 21 side</h3>
<p>EventStorming is 100% language-agnostic, yet its color vocabulary translates cleanly into both TypeScript/Node.js and Java 21 / Spring Boot 3 + Spring Modulith:</p>

<table>
  <thead>
    <tr>
      <th>EventStorming Sticky</th>
      <th>TypeScript / Node.js Equivalent</th>
      <th>Java 21 / Spring Boot 3 + Spring Modulith</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Orange · Domain Event</strong></td>
      <td>Readonly union interface emitted by Aggregate</td>
      <td>Java <code>record</code> inside a <code>sealed interface</code>, published via <code>ApplicationEventPublisher</code> (see <a href="/courses/spring-boot/learn?lessonSlug=sb-moc-2">Spring Boot · Milestone 2</a>)</td>
    </tr>
    <tr>
      <td><strong>Blue · Command</strong></td>
      <td>Typed command DTO passed to an application handler</td>
      <td>Immutable Java <code>record</code> passed into an Application Service method</td>
    </tr>
    <tr>
      <td><strong>Large Yellow · Aggregate</strong></td>
      <td>Domain class/module enforcing invariants before state change</td>
      <td>Aggregate Root class validating invariants in domain methods (Chapter 7)</td>
    </tr>
    <tr>
      <td><strong>Lilac · Policy</strong></td>
      <td>Event listener / subscriber issuing the follow-up Command</td>
      <td><code>@ApplicationModuleListener</code> (Spring Modulith) reacting asynchronously after commit</td>
    </tr>
    <tr>
      <td><strong>Green · Read Model</strong></td>
      <td>Dedicated query view / SQL projection DTO</td>
      <td>Read-only projection table/view queried via Spring Data projection interface</td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 5 — Runnable Java 21 sealed EventStorming chain (executed on OpenJDK 21.0.9):</strong> Notice how <code>sealed interface</code> + <code>record</code> + exhaustive <code>switch</code> turns the sticky notes <code>IoTOvercurrentDetected → POL-2 → QuarantineEquipment → LabEquipmentLoan</code> into compile-time-verified Java code:</p>
<pre><code class="language-java"><span class="tok-comment">// Run: java chay/swarch-6-5-eventstorming/05-JavaEventStormingFlowDemo.java</span>
sealed interface DomainEvent permits IoTOvercurrentDetected, EquipmentQuarantined, EquipmentCheckedOut {}
record IoTOvercurrentDetected(String assetTag, double amps) implements DomainEvent {}
record EquipmentQuarantined(String assetTag, String reason) implements DomainEvent {}
record EquipmentCheckedOut(String assetTag, String studentId) implements DomainEvent {}

sealed interface Command permits QuarantineEquipment, CheckOutEquipment {}
record QuarantineEquipment(String assetTag, String reason) implements Command {}
record CheckOutEquipment(String assetTag, String studentId, boolean hvCleared) implements Command {}

<span class="tok-comment">// Lilac Policy POL-2: Whenever IoTOvercurrentDetected (&gt; 12A) -&gt; QuarantineEquipment</span>
static Command autoQuarantinePolicy(DomainEvent event) {
    if (event instanceof IoTOvercurrentDetected spike &amp;&amp; spike.amps() &gt; 12.0) {
        return new QuarantineEquipment(spike.assetTag(), "OVERCURRENT_" + spike.amps() + "A");
    }
    return null;
}</code></pre>
<div class="out">=== DEMO 5: Java 21 Sealed EventStorming Chain (Event -&gt; Policy -&gt; Command -&gt; Aggregate) ===
[EVT] IoTOvercurrentDetected[assetTag=HV-PSU-019, amps=15.4]
[POL-2] issued -&gt; QuarantineEquipment[assetTag=HV-PSU-019, reason=OVERCURRENT_15.4A]
[EVT] EquipmentQuarantined[assetTag=HV-PSU-019, reason=OVERCURRENT_15.4A] | aggregateStatus=QUARANTINED
[CMD] CheckOutEquipment(HV-PSU-019, SE180999, hvCleared=false)
  [AGG BLOCKED] asset=HV-PSU-019 status=QUARANTINED
Final aggregate status: QUARANTINED</div>

<p><strong>Illustrative Spring Boot 3.x + Spring Modulith policy listener</strong> <em>(this snippet is not executed in this lesson — it requires a Maven/Gradle Spring Boot 3 + Spring Modulith project; the equivalent Event → Policy → Command → Aggregate behavior ran live in Demo 1 and Demo 5 above)</em>:</p>
<pre><code class="language-java">@Component
class AutoQuarantineOnOvercurrentPolicy {
    private final LendingCommandHandler lendingCommands;

    AutoQuarantineOnOvercurrentPolicy(LendingCommandHandler lendingCommands) {
        this.lendingCommands = lendingCommands;
    }

    @ApplicationModuleListener <span class="tok-comment">// Spring Modulith: runs in a new transaction after commit</span>
    void on(IoTOvercurrentDetected event) {
        if (event.amps() &gt; 12.0) {
            lendingCommands.handle(new QuarantineEquipment(
                event.assetTag(), "OVERCURRENT_" + event.amps() + "A"
            ));
        }
    }
}</code></pre>

<div class="callout warn"><p><strong>Runtime conditions for <code>@ApplicationModuleListener</code> (do not assume Policies run "by magic"):</strong> Under the hood, Spring Modulith’s <code>@ApplicationModuleListener</code> combines <code>@Async</code>, <code>@Transactional(propagation = REQUIRES_NEW)</code>, and <code>@TransactionalEventListener</code>. Three consequences follow immediately: (1) the publishing Aggregate or service <strong>must publish <code>IoTOvercurrentDetected</code> via <code>ApplicationEventPublisher</code> inside an active transaction</strong> — without a committing transaction, the listener never fires; (2) because the listener runs asynchronously in a brand-new transaction after commit, a failure or crash could lose the reaction unless backed by Spring Modulith’s <strong>Event Publication Registry</strong> (which persists incomplete publications for retry/republication); and (3) retries produce <strong>at-least-once delivery</strong>, so <code>lendingCommands.handle(...)</code> <strong>must be idempotent</strong> (connecting directly back to the handler-level <code>idempotencyKey</code> check in Demo 1). We examine multi-step reactive Policy chains and failure recovery in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-2-choreography-orchestration">Lesson 8.2 (Choreography vs. Orchestration)</a>.</p></div>

<h3>8. Architectural trade-offs &amp; ADR-0040 for LabFlow AI</h3>
<p>Collaborative discovery is powerful, not free. Applying full three-level EventStorming to every CRUD form wastes hours of senior stakeholder time — knowing <em>when NOT to run it</em> is just as important as knowing the sticky colors:</p>

<table>
  <thead>
    <tr>
      <th>Technique</th>
      <th>What You Gain</th>
      <th>What You Pay</th>
      <th>When NOT to Use</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Big Picture EventStorming</strong></td>
      <td>Fast shared mental model across departments; exposes Pivotal Events, Hotspots, and Bounded Contexts early.</td>
      <td>Needs 6–12 busy people in the same 2-hour slot plus a skilled facilitator to prevent rabbit holes.</td>
      <td>Tiny solo CRUD app or well-understood Generic integration (like standard OIDC login).</td>
    </tr>
    <tr>
      <td><strong>Process &amp; Design Level EventStorming</strong></td>
      <td>Zero ambiguity on Policies, Read Models, and Aggregate invariants before writing Chapter 7 code.</td>
      <td>High detail effort; maintaining manifest artifacts takes discipline when flows evolve.</td>
      <td>Simple Supporting CRUD screens (announcements, static room catalog — Tier B in <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Lesson 5.5</a>).</td>
    </tr>
    <tr>
      <td><strong>Domain Storytelling</strong></td>
      <td>Gentle, intuitive onboarding for non-technical clients, custodians, or Japanese enterprise stakeholders.</td>
      <td>Captures one sequential story at a time; less effective than EventStorming for parallel race conditions.</td>
      <td>When you already have aligned domain vocabulary and need to map 15 asynchronous cross-team events at once.</td>
    </tr>
  </tbody>
</table>

<p><strong>ADR-0040 (copy-ready MADR stored in <code>chay/swarch-6-5-eventstorming/ADR-0040-labflow-eventstorming-and-domain-storytelling-discovery.md</code>):</strong> Building directly on <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">ADR-0039</a>, LabFlow AI locks its discovery standard:</p>
<ul>
  <li><strong>Status:</strong> Accepted (2026-12-06) · <strong>Scope:</strong> LabFlow AI Core &amp; cross-context workflows.</li>
  <li><strong>Chosen option:</strong> Use <strong>Domain Storytelling</strong> (30–45 min) for initial interviews with lab staff/lecturers; run <strong>Big Picture EventStorming</strong> (90–120 min) to validate Pivotal Events and Bounded Contexts; apply <strong>Process &amp; Design Level EventStorming</strong> selectively to <strong>Core Subdomains</strong> (<code>LabSchedulingAndLending</code>, <code>IoTSafetyAndTelemetry</code>, and critical AI loops); archive normalized manifests in <code>docs/eventstorming/</code> with 6 automated CI audit rules.</li>
  <li><strong>Rejected options:</strong> (A) Writing a 60-page upfront Word SRS alone (hides concurrency and safety gaps); (B) Running full Design-Level EventStorming on every Supporting/Generic CRUD screen (wasted ceremony violating <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">ADR-0037</a>).</li>
  <li><strong>Revisit triggers:</strong> Run a 60-minute Process-Level refresh whenever LabFlow adds a new Core workflow, or when manifests begin generating AsyncAPI contracts in <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-3-hop-dong-su-kien">Lesson 8.3</a>.</li>
</ul>

<h3>9. How companies do this in practice</h3>
<ul>
  <li><strong>In outsourcing &amp; enterprise projects (e.g., OJT at FPT Software):</strong> Enterprise clients rarely want to stand in front of a blank Miro board on day one — especially when working through a BrSE or Japanese/European business team used to Excel specs. Seasoned architects start with a quiet 45-minute <strong>Domain Storytelling</strong> session (drawing the client’s "As-Is" process live while asking <em>"Who hands this form to whom next?"</em>), then translate those stories into a focused <strong>Process-Level EventStorming</strong> board with the internal Tech Lead, BA, and QA to hunt down missing error paths and red Hotspots before estimating man-days.</li>
  <li><strong>Facilitator discipline over technical ego:</strong> The facilitator’s job is NOT to design the database on the wall; it is to protect timeboxes, ensure quiet people get markers, convert vague complaints into concrete past-tense events, and keep asking <em>"What happens when step X fails or arrives twice?"</em></li>
  <li><strong>Turning wall stickies into Sprint 1 artifacts:</strong> Within 24 hours of a workshop, the Tech Lead turns red Hotspots into tracked CT Work/Jira tickets or ADRs, hands green Read Models to the Frontend/UX designer as exact screen data contracts, and feeds yellow Aggregates + written invariants directly into Chapter 7 tactical design (and your Capstone discovery step in <a href="/courses/software-architecture/learn?lessonSlug=swarch-14-1-kham-pha-mien">Lesson 14.1</a>).</li>
</ul>

<h3>10. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] What is EventStorming, and why are Domain Events always written in past tense?</strong><br>
  <em>Model answer:</em> EventStorming (Alberto Brandolini, ~2013) is a collaborative workshop where domain experts and engineers map a business timeline using color-coded sticky notes. Domain Events are always in <em>past tense</em> (like <code>EquipmentCheckedOut</code>) because they represent immutable historical facts that already happened, clearly separating them from Commands (<code>CheckOutEquipment</code>), which are intents that can still be rejected by business rules.<br>
  <em>Follow-up "why?" question:</em> "Why not just ask the BA to hand over a Word specification?" → Word documents hide competing interpretations and concurrency gaps; placing events chronologically on one shared wall forces disagreements to surface immediately as red Hotspots.<br>
  <em>Common mistake:</em> Describing EventStorming as "a diagram tool for designing Apache Kafka topics" (it works equally well for a Modular Monolith without Kafka).</li>

  <li><strong>[Fresher / 1–2 years] Explain the difference between Big Picture, Process Level, and Design Level EventStorming — and what a purple Policy sticky represents.</strong><br>
  <em>Model answer:</em> <strong>Big Picture</strong> zooms out across the entire business through Brandolini’s six steps (Chaotic Exploration → Enforce Timeline → People &amp; Systems → Explicit Walkthrough → Problems &amp; Opportunities → Prioritize) using orange Events, Actors, External Systems, and red Hotspots to discover Bounded Context seams and Pivotal Events. <strong>Process Level</strong> zooms into one workflow adding Commands, Read Models, and Policies. <strong>Design Level</strong> adds yellow Aggregates with explicit invariants ready for coding. A <strong>purple Policy</strong> represents reactive business logic phrased as <em>"Whenever [Event] happens, issue [Command]"</em> — bridging one event to the next action.<br>
  <em>Follow-up "why?" question:</em> "What happens if a team skips purple Policies?" → Reactive side effects become hidden glue code inside controllers, and critical failure chains (like auto-quarantining faulty IoT equipment) get forgotten.<br>
  <em>Common mistake:</em> Confusing a Policy (reaction to an event) with an Aggregate invariant (rule checked <em>before</em> accepting a command).</li>

  <li><strong>[Mid / 2–3 years] When would you pick Domain Storytelling instead of — or before — EventStorming?</strong><br>
  <em>Model answer:</em> Use <strong>Domain Storytelling</strong> first when interviewing 1–4 non-technical domain experts who think in concrete step-by-step stories (Actor → Verb → Work Object) and would feel intimidated by chaotic sticky-note brainstorming. Once the core vocabulary and concrete scenarios are clear, move to <strong>EventStorming</strong> with the broader team to uncover parallel timelines, asynchronous policies, Pivotal Events, and Aggregate boundaries.<br>
  <em>Follow-up "why?" question:</em> "How do you prevent workshop insights from dying on a Miro board?" → Archive the board in Git, convert critical red Hotspots into owned tickets or ADRs, and validate the normalized board manifest against automated rules (or Domain Story coverage checks) before Sprint 1.<br>
  <em>Common mistake:</em> Treating Domain Storytelling and EventStorming as mutually exclusive rivals instead of complementary stages.</li>

  <li><strong>[Senior / 3+ years] You facilitate a Big Picture EventStorming session for a legacy enterprise migration, and two department heads get stuck arguing for 15 minutes over who owns a core approval step. How do you handle it, and how do you use the board to decide Bounded Context boundaries?</strong><br>
  <em>Model answer:</em> Stop the debate constructively by capturing the exact ownership conflict on a bright red Hotspot sticky, assigning a named decision owner (or escalation path) with a follow-up deadline, and moving the timeline forward so the room keeps discovering other hidden risks. To locate Bounded Context seams, look for <strong>Pivotal Events</strong> where the language changes (same word meaning different things), where a different Actor/department takes over, or where consistency requirements shift from immediate to eventual — then verify those seams against team ownership (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a>) and Context Mapping power dynamics (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4</a>).<br>
  <em>Follow-up "why?" question:</em> "Would you run Design-Level EventStorming for every context you find on that wall?" → No — invest Process &amp; Design Level deeply only in Core Subdomains; keep Generic and thin Supporting contexts lightweight.<br>
  <em>Common mistake:</em> Letting technical engineers take over the wall and draw microservice boxes before domain experts finish exposing the real business timeline.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Add a new red Hotspot and Policy to LabFlow:</strong> Open <code>chay/swarch-6-5-eventstorming/workshop/labflow-eventstorming-board.json</code>. Add a new Policy <code>POL-5</code> listening to <code>EVT-5</code> (<code>EquipmentQuarantined</code>) that triggers a new Command <code>NotifyLabSafetyOfficer</code> emitting past-tense Event <code>SafetyOfficerNotified</code>, and add a new Hotspot <code>HOT-4</code> with <code>severity: "HIGH"</code>, <code>owner: ""</code>, and <code>status: "OPEN"</code>.</li>
  <li><strong>Watch the CI board auditor catch the unowned Hotspot:</strong> Run <code>node chay/swarch-6-5-eventstorming/03-eventstorming-board-auditor.ts</code> and verify that the auditor flips to <code>Verdict: FAIL</code> with <code>HOTSPOT_UNOWNED</code> and <code>HOTSPOT_UNRESOLVED_BEFORE_SPRINT</code> on <code>HOT-4</code>. Then assign an owner (<code>"Safety Officer"</code>) and set <code>status: "RESOLVED"</code> so it returns to <code>Verdict: PASS | violations=0</code>.</li>
  <li><strong>Extend the Domain Story and verify alignment:</strong> Add step <code>#8</code> to <code>chay/swarch-6-5-eventstorming/workshop/labflow-domain-story.json</code> matching <code>NotifyLabSafetyOfficer</code> / <code>SafetyOfficerNotified</code>, then run <code>node chay/swarch-6-5-eventstorming/02-domain-story-to-eventstorming.ts</code> and confirm <code>coverage=100% | commands=8/8 | events=8/8</code>.</li>
  <li><strong>Run the full fitness test suite:</strong> Execute <code>node --test chay/swarch-6-5-eventstorming/04-eventstorming-fitness.test.ts</code> and verify all 6 tests stay green (or add a 7th test checking your new <code>POL-5</code>).</li>
</ol>
<p><strong>Done when:</strong> <code>03-eventstorming-board-auditor.ts</code> catches your planted <code>HOT-4</code> violation and then passes with <code>violations=0</code> after fixing it, <code>02-domain-story-to-eventstorming.ts</code> reports <code>coverage=100%</code> across 8/8 steps, and <code>node --test chay/swarch-6-5-eventstorming/04-eventstorming-fitness.test.ts</code> finishes with <code>fail 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">EventStorming</span><span class="v">Collaborative workshop technique (Alberto Brandolini, ~2013) using color-coded sticky notes along a timeline to explore complex business domains.</span></div>
  <div class="kv"><span class="k">Big Picture / Process / Design Level</span><span class="v">The three progressive zoom levels of EventStorming: whole-business discovery, detailed workflow modeling, and software Aggregate design.</span></div>
  <div class="kv"><span class="k">Domain Event (Orange)</span><span class="v">An immutable business fact written in past tense (e.g., <code>EquipmentQuarantined</code>) that domain experts care about.</span></div>
  <div class="kv"><span class="k">Command (Blue)</span><span class="v">An imperative request or intent triggered by an Actor, Policy, or Timer that an Aggregate may accept or reject.</span></div>
  <div class="kv"><span class="k">Policy (Lilac / Purple)</span><span class="v">A reactive business rule phrased as "Whenever [Event] happens, issue [Command]" connecting steps within or across contexts.</span></div>
  <div class="kv"><span class="k">Hotspot (Red)</span><span class="v">A visible marker for unresolved questions, stakeholder disagreements, concurrency risks, or bottlenecks discovered during a workshop.</span></div>
  <div class="kv"><span class="k">Pivotal Event</span><span class="v">A milestone Domain Event marking a major business phase transition — often revealing a Bounded Context boundary.</span></div>
  <div class="kv"><span class="k">Domain Storytelling</span><span class="v">Pictographic modeling technique (Hofer &amp; Schwentner) capturing concrete business scenarios as numbered Actor → Verb → Work Object sentences.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>EventStorming</strong> replaces passive 50-page specs with a shared timeline wall across three zoom levels: <strong>Big Picture</strong> (whole business &amp; seams), <strong>Process Level</strong> (Commands, Actors, Policies, Read Models), and <strong>Design Level</strong> (Aggregates &amp; invariants for Core flows only).</li>
  <li>Respect Brandolini’s strict color grammar: <strong>Orange</strong> past-tense facts, <strong>Blue</strong> imperative intents, <strong>Lilac</strong> reactive Policies (<em>Whenever X then Y</em>), <strong>Green</strong> Read Models, <strong>Large Yellow</strong> Aggregates guarding invariants, and <strong>Red</strong> Hotspots exposing hidden risk.</li>
  <li>Pair <strong>Domain Storytelling</strong> (numbered Actor → Verb → Work Object stories) before EventStorming whenever working with non-technical stakeholders, then verify 1-to-1 coverage (Demo 2).</li>
  <li>Never run a "Happy-Path-Only" workshop: forcing failure questions between orange events exposes missing Policies and Aggregate guards before they turn into safety bugs (Demo 1) or release races (<code>cuongthai.com</code> 19–20/08/2026).</li>
  <li>Avoid the Whiteboard Graveyard: archive boards in Git as lintable manifests audited in CI (Demo 3 &amp; Demo 4) and lock discovery trade-offs in <strong>ADR-0040</strong>.</li>
  <li>Next in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-6-lab">Lesson 6.6 (Chapter 6 Lab &amp; Milestone 6)</a> you will combine Ubiquitous Language, Subdomains, Bounded Contexts, Context Map, and EventStorming into one cohesive strategic DDD milestone before entering Tactical DDD in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Chapter 7</a>.</li>
</ul>

<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">EventStorming Official Site (Alberto Brandolini)</span><span class="lc-sub">Official home of EventStorming with Brandolini’s core notation, workshop formats, and guidance on Big Picture through Design Level.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/201701-event-driven.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">What Do You Mean by "Event-Driven"? (Martin Fowler)</span><span class="lc-sub">Connects the orange Domain Events discovered on your wall to the four architectural event-driven patterns studied in Chapter 8.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (ADR Hub)</span><span class="lc-sub">Official MADR templates for turning resolved red Hotspots and workshop trade-offs into durable Git records like ADR-0040.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model (Simon Brown)</span><span class="lc-sub">Shows how behavioral discovery from EventStorming feeds clean structural Context and Container diagrams.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith Official Documentation</span><span class="lc-sub">Official reference for implementing lilac EventStorming Policies across modular monolith contexts using @ApplicationModuleListener.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for native TypeScript execution and node:test used to run our EventStorming simulator and 6-rule CI board auditor.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.5 · Domain-Driven Design chiến lược</span>
<h2>EventStorming và Domain Storytelling: cùng chuyên gia khám phá sự kiện, chính sách, điểm nóng và ranh giới ngữ cảnh trước khi viết code</h2>
<p class="lead">Qua các bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">6.1</a> tới <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">6.4</a>, bạn đã biết cách xây <strong>Ngôn ngữ chung (Ubiquitous Language)</strong>, phân loại <strong>Miền con (Subdomain)</strong>, vẽ <strong>Ngữ cảnh giới hạn (Bounded Context)</strong> và lập bản đồ quyền lực tích hợp bằng <strong>Context Map</strong>. Nhưng vẫn còn một câu hỏi cực kỳ thực tế: sáng thứ Hai khi dự án mới bắt đầu, làm sao kỹ sư và chuyên gia nghiệp vụ <em>cùng tìm ra</em> những ranh giới đó mà không phải cãi nhau quanh một bản đặc tả Word dày 50 trang? <strong>EventStorming</strong> (do Alberto Brandolini tạo ra khoảng năm 2013) và <strong>Domain Storytelling (kể chuyện miền bằng hình)</strong> biến mọi giả định ẩn thành một dòng thời gian trực quan ngay trên tường — làm lộ sạch lỗ hổng an toàn, chính sách tự động và đường chia ngữ cảnh trước khi tạo bảng CSDL đầu tiên.</p>

<div class="callout ok"><p>↪ <strong>Đã học trên nền tảng ở</strong> (nhắc nhanh nền tảng — bài này không lặp lại phần cơ bản):</p>
<ul>
  <li><a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-2-ba-po">Agile Teamwork · Bài 7.2 — Lập trình viên, BA và PO</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-4-khach-hang">Bài 7.4 — Nói chuyện với khách hàng và các bên liên quan</a>: đã dạy thói quen giao tiếp chung với BA, Product Owner và khách hàng.</li>
  <li><a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-4-1-khoi-goi-yeu-cau">Dự án một mình 5 vai · Bài 4.1 — Khơi gợi yêu cầu</a>: đã dạy cách phỏng vấn khách và lập danh sách Q&amp;A cơ bản.</li>
  <li><a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 · Bài 7.2 — Kiến trúc hiện đại</a>: chỉ giới thiệu lướt các khái niệm DDD, chưa dạy kỹ thuật workshop khám phá miền cộng tác.</li>
</ul>
<p>Bài này đi sâu toàn diện vào <strong>khám phá miền chiến lược và chiến thuật</strong>: làm chủ 3 cấp độ phóng to của EventStorming (Big Picture → Process Level → Design Level), thuộc nằm lòng ngữ pháp 8 màu thẻ của Brandolini, kết hợp <strong>Domain Storytelling</strong> cho khách hàng không rành kỹ thuật, chạy trọn một buổi workshop 120 phút cho <strong>LabFlow AI</strong>, chứng minh chạy thật bằng TypeScript và Java 21 rằng bỏ quên Điểm nóng đỏ sẽ sinh lỗi an toàn thật, chạy bộ kiểm toán 6 luật trong CI và khoá quy trình bằng <strong>ADR-0040</strong>.</p></div>
<p>Nối tiếp khung bảng Excalidraw/Miro đã chuẩn bị ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Bài 0.3</a>, bây giờ chúng ta đi từ bước dựng công cụ sang làm chủ trọn phương pháp điều phối và kiểm toán mức thiết kế.</p>

<h3>1. Ba cấp độ EventStorming: Big Picture → Process Level → Design Level</h3>
<p>Phần lớn lỗi phần mềm tốn kém nhất không bắt đầu từ một lỗi cú pháp; chúng bắt đầu từ việc năm người đọc cùng một câu yêu cầu nhưng trong đầu mỗi người lại hình dung một quy trình khác nhau. Các cuộc họp lấy yêu cầu kiểu cũ làm chuyện đó tệ hơn: một người ngồi gõ vào máy chiếu, bốn người kia gật đầu xã giao, còn mọi trường hợp ngoại lệ thì nằm im cho tới tận tuần thứ 10 lúc code gần xong.</p>

<p><strong>Liên tưởng đời thường — Bức tường vụ án trinh thám kèm ống kính zoom:</strong> Hãy nhìn cách cảnh sát điều tra phá một vụ án phức tạp. Họ không giấu tình tiết trong hàng chục trang văn bản; họ ghim mọi sự thật đã xảy ra lên một bức tường rộng từ trái (sớm nhất) sang phải (muộn nhất), nối nguyên nhân–kết quả bằng dây chỉ, và dán cờ đỏ chói ở bất kỳ chỗ nào hai nhân chứng khai mâu thuẫn nhau. <strong>EventStorming</strong> — do <strong>Alberto Brandolini</strong> khởi xướng khoảng năm <strong>2013</strong> — mang đúng sức mạnh đó vào kiến trúc phần mềm. Tuyệt hơn nữa, bạn điều khiển độ phóng to qua <strong>ba cấp độ (zoom levels)</strong> để không bao giờ làm chuyên gia nghiệp vụ ngộp thở vì thuật ngữ CSDL ngay ngày đầu.</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Cấp 1 · Big Picture (Toàn cảnh)</span>
    <span class="lz-t">Phóng rộng cả doanh nghiệp / sản phẩm</span>
    <span class="lz-d">Mọi người trong phòng (nghiệp vụ + kỹ thuật) cùng dán thẻ cam <strong>Domain Event (Sự kiện miền)</strong> dọc một dòng thời gian, rồi bổ sung thẻ vàng nhỏ <strong>Actor (Tác nhân)</strong> và thẻ hồng <strong>External System (Hệ thống ngoài)</strong>. Mục tiêu: lộ ra <strong>Pivotal Event (Sự kiện bản lề — bước ngoặt chuyển giai đoạn/bộ phận)</strong>, thẻ đỏ <strong>Hotspot (Điểm nóng)</strong> và các đường chia <strong>Bounded Context</strong> tự nhiên (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Cấp 2 · Process Level (Mức quy trình)</span>
    <span class="lz-t">Phóng to một luồng Cốt lõi (Core)</span>
    <span class="lz-d">Chọn đúng một lát cắt giá trị cao (vd. mượn bộ nguồn cao áp + cảm biến an toàn IoT của LabFlow). Bổ sung thẻ xanh dương <strong>Command (Lệnh)</strong>, xanh lá <strong>Read Model (Mô hình đọc — màn hình/bảng dữ liệu người dùng xem trước khi bấm)</strong> và tím <strong>Policy (Chính sách — quy tắc phản ứng tự động "Mỗi khi X thì Y")</strong> bên cạnh Actor và Hệ thống ngoài để khép kín chuỗi nhân–quả.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Cấp 3 · Design Level (Mức thiết kế)</span>
    <span class="lz-t">Phóng sát vào bất biến phần mềm</span>
    <span class="lz-d">Chủ yếu kỹ sư + 1–2 chuyên gia nghiệp vụ kiểm luật. Thêm thẻ vàng lớn <strong>Aggregate</strong> (hãy hình dung như "nhân viên giữ quy định" của một nhóm dữ liệu liên quan) kẹp giữa Lệnh và Sự kiện, ghi rõ từng <strong>invariant (bất biến — luật mà nhân viên đó không bao giờ để bị phá)</strong> để bàn giao thẳng sang thiết kế chiến thuật Chương 7 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2</a>).</span>
  </div>
</div>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Big Picture (Toàn cảnh)</th>
      <th>Process Level (Mức quy trình)</th>
      <th>Design Level (Mức thiết kế)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Câu hỏi trung tâm</strong></td>
      <td>"Toàn bộ nghiệp vụ đang diễn ra chuyện gì, đau ở đâu và vạch chia nằm chỗ nào?"</td>
      <td>"Riêng quy trình này chạy từng bước ra sao, kể cả lúc hỏng và bàn giao chéo?"</td>
      <td>"Aggregate nào giữ bất biến nào trước khi được phép phát ra Sự kiện?"</td>
    </tr>
    <tr>
      <td><strong>Người tham gia</strong></td>
      <td>Chuyên gia nghiệp vụ, PM/PO, Trưởng phòng lab, Thủ kho, Cán bộ an toàn, Kiến trúc sư, Dev</td>
      <td>Chuyên gia của luồng đó, BA/PO, UX designer, kỹ sư Backend/IoT</td>
      <td>Dev, Tech Lead, Kiến trúc sư + 1–2 chuyên gia nghiệp vụ trực giải đáp luật</td>
    </tr>
    <tr>
      <td><strong>Thẻ màu chính</strong></td>
      <td>Cam (Sự kiện), Vàng nhỏ (Actor), Hồng (Hệ thống ngoài), Đỏ (Điểm nóng) &amp; Cơ hội</td>
      <td>Đủ thẻ Big Picture + Xanh dương (Lệnh), Tím (Chính sách), Xanh lá (Mô hình đọc)</td>
      <td>Đủ thẻ Process Level + Vàng lớn (Aggregate kèm danh sách bất biến)</td>
    </tr>
    <tr>
      <td><strong>Đầu ra cụ thể</strong></td>
      <td>Dòng thời gian chung, danh sách Hotspot ưu tiên, ứng viên Subdomain &amp; Bounded Context</td>
      <td>Quy trình rõ ràng không lỗ hổng, chuỗi Policy tự động, mũi tên Context Map, dữ liệu UI cần</td>
      <td>Ứng viên Aggregate, payload Command/Event, quy tắc nhất quán sẵn sàng code Chương 7</td>
    </tr>
    <tr>
      <td><strong>Khi nào dừng ở đây</strong></td>
      <td>Đủ cho miền Generic/Supporting hoặc chốt bức tranh tổng với lãnh đạo</td>
      <td>Đủ cho dịch vụ quy trình thẳng, ít bất biến trạng thái phức tạp</td>
      <td>Chỉ đầu tư cho <strong>Core Subdomain (Miền con cốt lõi)</strong> nhiều cạnh tranh hoặc rủi ro an toàn (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Bài 6.2</a>)</td>
    </tr>
  </tbody>
</table>

<p><strong>Quy trình 6 bước chuẩn của Big Picture theo Brandolini (câu phỏng vấn rất hay hỏi):</strong> Big Picture <em>không phải</em> chỉ có mỗi thẻ cam Event và thẻ đỏ Hotspot. Chuỗi điều phối chuẩn của Brandolini gồm sáu bước nối tiếp: <strong>(1) Khám phá hỗn loạn (Chaotic Exploration)</strong> — cả phòng viết thẻ cam Sự kiện song song; <strong>(2) Dựng dòng thời gian (Enforce the Timeline)</strong> — sắp trái→phải, gom thẻ trùng, đánh dấu Sự kiện bản lề và phân làn; <strong>(3) Thêm người và hệ thống (People &amp; Systems)</strong> — dán thẻ vàng nhỏ Actor và thẻ hồng Hệ thống ngoài lên ngay dòng thời gian để thấy rõ ai/cái gì kích hoạt hoặc phụ thuộc vào từng sự kiện; <strong>(4) Đi lại có giải thích (Explicit Walkthrough)</strong> — kể lại toàn bộ mạch sự kiện thành tiếng (xuôi hoặc ngược) để soi bước bị thiếu; <strong>(5) Vấn đề và cơ hội (Problems &amp; Opportunities)</strong> — dán thẻ đỏ Hotspot vào mọi nút thắt, rủi ro, tranh cãi cùng thẻ cơ hội cải tiến; và <strong>(6) Ưu tiên &amp; chốt hành động (Prioritize &amp; Action)</strong> — chấm phiếu chọn Hotspot nóng nhất, gán tên người xử lý để biến thành ticket, spike hay ADR (không bao giờ để Hotspot nằm chết trên tường), rồi chọn lát cắt Core đáng đi sâu vào Process/Design Level. Kịch bản 120 phút của LabFlow ở Mục 4 ánh xạ thẳng theo đúng 6 bước này trước khi phóng to sang Process và Design Level.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhảy thẳng vào Design Level ngay giữa buổi Big Picture.</strong> Nếu một lập trình viên ngắt lời Trưởng phòng lab ở phút thứ 10 để hỏi <em>"Thế bảng <code>LabEquipmentLoan</code> dùng khoá ngoại trỏ sang <code>users</code> hay lưu mã Aggregate?"</em>, các bên nghiệp vụ sẽ lập tức im bặt. Họ nghĩ đây là cuộc họp kỹ thuật của dân code và ngừng kể những ngoại lệ đời thực mà chỉ họ biết. Hãy tách rạch ròi ba cấp độ: xong dòng thời gian Big Picture và gom đủ Điểm nóng đỏ trước, rồi mới hẹn một nhóm gọn hơn để phóng to Design Level cho lát cắt Core.</p></div>

<h3>2. Ngữ pháp thẻ màu Brandolini: sự kiện, lệnh, actor, chính sách, điểm nóng và mô hình đọc</h3>
<p><strong>Liên tưởng đời thường — Đèn giao thông và biển báo đường bộ:</strong> Khi đang chạy xe 60 km/h, bạn không cần dừng lại đọc một đoạn văn mới hiểu đỏ là dừng, xanh là đi, vàng là cảnh báo. EventStorming dùng màu giấy nhớ quy ước chặt vì đúng lý do đó: đứng cách tường 5 mét, bất kỳ ai cũng đọc được cấu trúc hệ thống mà không phải học thuộc ký hiệu UML rối rắm.</p>

<div class="callout ok"><p><strong>Giải nghĩa đời thường (nếu bạn chưa học Chương 7):</strong> Năm thuật ngữ DDD sau sẽ xuất hiện xuyên suốt bức tường — hãy nhớ hình ảnh bình dân của chúng trước:</p>
<ul>
  <li><strong>Aggregate</strong> = <em>"nhân viên giữ quy định"</em> phụ trách một nhóm dữ liệu gắn chặt với nhau (vd. <code>LabEquipmentLoan</code> canh giữ trọn vòng đời một lượt mượn; bạn sẽ code sâu phần này ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2</a>).</li>
  <li><strong>Invariant (Bất biến)</strong> = luật nghiệp vụ mà nhân viên đó <em>không bao giờ để bị phá</em>, dù ai gửi yêu cầu tới (vd. <em>"thiết bị đang cách ly tuyệt đối không được cho mượn"</em>).</li>
  <li><strong>Read Model (Mô hình đọc)</strong> = <em>"bảng tin / màn hình chỉ đọc"</em> hiển thị vừa đủ dữ liệu để người dùng cân nhắc trước khi bấm nút (vd. <code>EquipmentAvailabilityView</code>).</li>
  <li><strong>Policy (Chính sách)</strong> = <em>"phản xạ tự động"</em> viết theo khuôn <em>"Mỗi khi [Sự kiện] xảy ra thì phát [Lệnh]"</em> — giống đầu báo khói tự động bật vòi phun nước.</li>
  <li><strong>Pivotal Event (Sự kiện bản lề)</strong> = <em>"vạch sang chương"</em> trên dòng thời gian, nơi câu chuyện chuyển giao sang phòng ban, từ vựng hoặc Bounded Context khác.</li>
</ul></div>

<table>
  <thead>
    <tr>
      <th>Màu thẻ</th>
      <th>Khái niệm</th>
      <th>Ngữ pháp đặt tên</th>
      <th>Ví dụ trên LabFlow AI</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cam (Orange)</strong></td>
      <td><strong>Domain Event (Sự kiện miền)</strong></td>
      <td><strong>Thì quá khứ</strong> — sự thật lịch sử đã xảy ra, không thể xoá</td>
      <td><code>HighVoltageLoanRequested</code>, <code>IoTOvercurrentDetected</code>, <code>EquipmentQuarantined</code></td>
    </tr>
    <tr>
      <td><strong>Xanh dương (Blue)</strong></td>
      <td><strong>Command (Lệnh)</strong></td>
      <td><strong>Động từ mệnh lệnh</strong> — ý định/yêu cầu <em>có thể bị từ chối</em></td>
      <td><code>RequestHighVoltageLoan</code>, <code>CheckOutEquipment</code>, <code>QuarantineEquipment</code></td>
    </tr>
    <tr>
      <td><strong>Vàng nhỏ (Small Yellow)</strong></td>
      <td><strong>Actor (Tác nhân / Vai trò)</strong></td>
      <td>Vai trò người thật phát lệnh (không ghi chung chung kiểu "User")</td>
      <td><code>Student</code> (Sinh viên), <code>LabCustodian</code> (Thủ kho), <code>MaintenanceTechnician</code> (Kỹ thuật viên)</td>
    </tr>
    <tr>
      <td><strong>Tím hoa cà (Lilac / Purple)</strong></td>
      <td><strong>Policy (Chính sách / Quy tắc phản ứng)</strong></td>
      <td><strong>"Mỗi khi [Sự kiện] thì phát [Lệnh]"</strong> — phản xạ tự động hoặc thủ công</td>
      <td><em>Mỗi khi <code>IoTOvercurrentDetected</code> thì phát ngay <code>QuarantineEquipment</code></em></td>
    </tr>
    <tr>
      <td><strong>Xanh lá (Green)</strong></td>
      <td><strong>Read Model / View (Mô hình đọc)</strong></td>
      <td>Màn hình, bảng điều khiển hay dữ liệu giúp Actor ra quyết định</td>
      <td><code>EquipmentAvailabilityView</code>, <code>ActiveHazardDashboard</code></td>
    </tr>
    <tr>
      <td><strong>Hồng (Pink)</strong></td>
      <td><strong>External System (Hệ thống ngoài)</strong></td>
      <td>Hệ thống ngoài tầm kiểm soát của đội (cổng trường cũ, cảm biến phần cứng, cổng thanh toán)</td>
      <td><code>UniversityLegacySIS (via ACL)</code>, <code>SmartCurrentSensor</code></td>
    </tr>
    <tr>
      <td><strong>Vàng lớn (Large Yellow)</strong></td>
      <td><strong>Aggregate (Thực thể xử lý / gộp)</strong></td>
      <td>Danh từ miền nhận Lệnh, kiểm bất biến và phát ra Sự kiện</td>
      <td><code>LabEquipmentLoan</code>, <code>SafetyCircuitMonitor</code>, <code>MaintenanceTicket</code></td>
    </tr>
    <tr>
      <td><strong>Đỏ / Hồng đậm (Red)</strong></td>
      <td><strong>Hotspot (Điểm nóng)</strong></td>
      <td>Câu hỏi chưa có đáp án, tranh cãi, nút thắt, rủi ro an toàn hay luật còn thiếu</td>
      <td><em>"Nếu sinh viên mượn bộ nguồn ngay sau khi cảm biến báo quá dòng vài mili-giây thì sao?"</em></td>
    </tr>
  </tbody>
</table>

<p><strong>Câu ngữ pháp vàng — "Bức tranh giải thích mọi thứ" (The Picture That Explains Everything):</strong> Trên bảng Process hay Design Level, các thẻ màu không bao giờ dán rời rạc như đám mây. Chúng khớp vào nhau thành một vòng nhân–quả lặp lại, ánh xạ gần như 1–1 xuống kiến trúc phần mềm hướng sự kiện:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Xanh lá · Read Model</span><span class="lz-v">Hiển thị đúng thông tin cần thiết để quyết định (vd. <code>EquipmentAvailabilityView</code> báo trạng thái <code>AVAILABLE</code> và cờ yêu cầu chứng chỉ cao áp).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Vàng nhỏ · Actor</span><span class="lz-v">Một vai trò cụ thể (<code>Student</code> hay <code>LabCustodian</code>) nhìn vào Read Model rồi quyết định hành động.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Xanh dương · Command</span><span class="lz-v">Actor, thẻ tím Policy, đồng hồ Timer hoặc <strong>Hệ thống ngoài thẻ hồng</strong> (vd. <code>SmartCurrentSensor</code> bắn <code>RecordCurrentSpike</code>) phát ra ý định ở dạng mệnh lệnh như <code>CheckOutEquipment</code>. Một Lệnh có thể thành công hoặc bị chặn lại (và tầng command handler bên ngoài chịu trách nhiệm lọc lệnh gửi trùng bằng idempotency key).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Vàng lớn · Aggregate</span><span class="lz-v"><code>LabEquipmentLoan</code> — "nhân viên giữ quy định" của chúng ta — kiểm tra toàn bộ <strong>bất biến nghiệp vụ</strong> (thiết bị chưa bị <code>QUARANTINED</code> hay <code>CHECKED_OUT</code>, và đã qua chứng chỉ cao áp).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Cam · Domain Event</span><span class="lz-v">Nếu mọi bất biến đều thoả mãn, Aggregate ghi nhận một sự thật quá khứ không thể đảo ngược: <code>EquipmentCheckedOut</code> (hoặc <code>EquipmentQuarantined</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">6. Tím · Policy</span><span class="lz-v">Lắng nghe một Sự kiện cam và phản ứng bằng Lệnh xanh dương kế tiếp (vd. <code>EquipmentQuarantined</code> → <em>OpenMaintenance</em> → <code>OpenMaintenanceTicket</code>) — khép kín chuỗi xuyên ngữ cảnh!</span></div>
</div>

<p><strong>Thẻ hồng Hệ thống ngoài đặt ở đâu mới đúng?</strong> Tuyệt đối không đặt ở bước 4 như Aggregate kiểm bất biến của ta — vì hệ thống ngoài nằm ngoài tầm kiểm soát của đội. Thẻ hồng luôn đứng ở <em>hai đầu biên</em> của chuỗi: hoặc ở đầu vào như nguồn phát lệnh/sự kiện từ bên ngoài (vd. cảm biến <code>SmartCurrentSensor</code> kích hoạt <code>RecordCurrentSpike</code>), hoặc ở điểm gọi ra ngoài qua Anti-Corruption Layer (vd. <code>POL-1</code> gọi sang <code>UniversityLegacySIS</code> qua ACL).</p>

<p><strong>Sự kiện bản lề (Pivotal Event) — la bàn tìm đường chia Bounded Context:</strong> Khi sắp xếp dòng thời gian Big Picture, sẽ có vài thẻ cam nổi bật lên vì mọi thứ trước nó thuộc một cuộc hội thoại nghiệp vụ, còn mọi thứ sau nó lại kích hoạt công việc ở một bộ phận khác. Brandolini gọi đó là <strong>Pivotal Event (Sự kiện bản lề)</strong> (thường kẻ hẳn một đường băng keo dọc trên tường để đánh dấu). Trong LabFlow AI, <code>EquipmentCheckedOut</code>, <code>IoTOvercurrentDetected</code> và <code>EquipmentQuarantined</code> là ba Sự kiện bản lề: mỗi thẻ đánh dấu một cú bàn giao xuyên Bounded Context (<code>LabSchedulingAndLending</code> ↔ <code>IoTSafetyAndTelemetry</code> ↔ <code>CampusOperations</code>) và chỉ thẳng ra các mũi tên tích hợp bạn đã lập trên Context Map ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt tên thẻ cam ở thì mệnh lệnh và bỏ quên thẻ tím Policy.</strong> Khi trên bảng xuất hiện thẻ cam ghi <code>CheckOutEquipmentNow</code> thay vì <code>EquipmentCheckedOut</code>, cả đội đánh mất ranh giới giữa <em>yêu cầu chưa kiểm chứng</em> (có thể bị từ chối) với <em>sự thật nghiệp vụ đã chốt</em> (mà các ngữ cảnh hạ nguồn được phép tin). Tệ hơn, nối mũi tên thẳng từ <code>IoTOvercurrentDetected</code> sang <code>EquipmentQuarantined</code> mà không có thẻ tím Policy sẽ giấu mất <em>ai</em> là người phản ứng, phản ứng đó tự động hay thủ công, và chạy đồng bộ hay bất đồng bộ (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-2-choreography-orchestration">Bài 8.2</a>).</p></div>

<h3>3. Domain Storytelling: kể chuyện bằng hình trước khi dán giấy nhớ — và cách kết hợp cả hai</h3>
<p>EventStorming phát huy sức mạnh khủng khiếp khi phòng có 6–12 người sẵn sàng đứng dậy dán 80 tờ giấy nhớ lên tường. Nhưng nếu bạn ngồi phỏng vấn một bác thủ kho 55 tuổi hay một trưởng phòng khách hàng doanh nghiệp thấy cả bức tường giấy nhớ đủ màu bị rối mắt thì sao? Lúc đó <strong>Domain Storytelling (Kể chuyện miền bằng hình)</strong> — do <strong>Stefan Hofer</strong> và <strong>Henning Schwentner</strong> phát triển — chính là vũ khí cứu cánh.</p>

<p><strong>Liên tưởng đời thường — Truyện tranh 6 khung đánh số 1→6:</strong> Thay vì bảo chuyên gia nghiệp vụ <em>"Anh liệt kê hết sự kiện miền ở thì quá khứ giúp em!"</em>, bạn chỉ cần hỏi nhẹ nhàng: <em>"Anh kể giúp em đúng một buổi sáng bình thường khi sinh viên tới mượn bộ nguồn cao áp nhé."</em> Người kia kể tới đâu, người điều phối vẽ ngay các biểu tượng đơn giản cùng mũi tên đánh số lên màn hình hoặc bảng trắng: <code>#1 Student --(submits)--&gt; HighVoltageLoanRequest --&gt; LabSchedulingAndLending</code>. Mỗi câu đi theo đúng ngữ pháp tự nhiên Chủ ngữ – Động từ – Tân ngữ nên ngay cả người chưa từng viết một dòng code nào cũng bắt lỗi lập tức khi bạn vẽ sai: <em>"Khoan đã! Bước 3 sai rồi — sinh viên không tự lấy trên kệ, thủ kho phải quét mã vạch giao tận tay trước!"</em></p>

<p><strong>Ba thành phần cốt lõi của Domain Storytelling:</strong></p>
<ul>
  <li><strong>Actor (Tác nhân):</strong> Con người, vai trò hoặc hệ thống phần mềm thực hiện hành động (vẽ bằng hình người hoặc biểu tượng máy tính).</li>
  <li><strong>Work Object (Đối tượng công việc):</strong> Giấy tờ, thiết bị hoặc thông điệp được trao qua lại (đơn mượn, bộ nguồn cao áp, phiếu quét mã, cảnh báo cảm biến, phiếu bảo trì).</li>
  <li><strong>Numbered Activity (Hoạt động đánh số):</strong> Mũi tên có hướng ghi động từ chủ động kèm số thứ tự (<code>1</code>, <code>2</code>, <code>3</code>…) giữ chặt mạch truyện từ đầu tới cuối.</li>
</ul>

<p><strong>Sơ đồ pictograph thu nhỏ (3 câu đầu của truyện LabFlow):</strong> Trước khi đọc trọn 7 bước, hãy nhìn cách một bức tranh Domain Story thật đặt <strong>biểu tượng Actor</strong>, <strong>mũi tên hoạt động đánh số</strong> (<code>①</code>, <code>②</code>, <code>③</code>), <strong>biểu tượng Work Object</strong> và <strong>Actor tiếp nhận</strong> trên cùng một dải hình trực quan:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">① Hoạt động · nộp (submits)</span>
    <span class="lz-t">👤 Student → 📄 Đơn mượn → 🏛️ Lending</span>
    <span class="lz-d"><strong>Actor:</strong> <code>Student</code> · <strong>Work Object:</strong> <code>HighVoltageLoanRequest</code> · <strong>Bên nhận:</strong> <code>LabSchedulingAndLending</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">② Hoạt động · kiểm tra (verifies)</span>
    <span class="lz-t">🏛️ Lending → 🛡️ Điều kiện → 🖥️ Legacy SIS</span>
    <span class="lz-d"><strong>Actor:</strong> <code>LabSchedulingAndLending</code> · <strong>Work Object:</strong> <code>StudentEligibility</code> · <strong>Bên nhận:</strong> <code>UniversityLegacySIS (via ACL)</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">③ Hoạt động · bàn giao (checks out)</span>
    <span class="lz-t">🧑‍🔧 Thủ kho → ⚡ Bộ cao áp → 👤 Student</span>
    <span class="lz-d"><strong>Actor:</strong> <code>LabCustodian</code> · <strong>Work Object:</strong> <code>HighVoltageKit</code> · <strong>Bên nhận:</strong> <code>Student</code>.</span>
  </div>
</div>

<p>Giống EventStorming, bạn chỉnh được hai nút gạt trong Domain Storytelling: <strong>As-Is vs. To-Be</strong> (vẽ đúng cách phòng lab đang vận hành hôm nay bằng giấy/Zalo trước, rồi mới vẽ câu chuyện sau khi có LabFlow AI) và <strong>Coarse-Grained vs. Fine-Grained</strong> (tổng quan cả học kỳ vs. chi tiết từng bước xử lý một ca sự cố). Đây là trọn bộ câu chuyện 7 bước chi tiết của LabFlow AI (lưu dạng JSON đọc được bằng máy ở <code>chay/swarch-6-5-eventstorming/workshop/labflow-domain-story.json</code> — để ý rằng cả chủ thể lẫn bên nhận đều là Actor hoặc hệ thống/ngữ cảnh thật, không bao giờ lấy màn hình Read Model làm bên nhận):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>Student</code> —nộp (submits)→ <code>HighVoltageLoanRequest</code> → <code>LabSchedulingAndLending</code></div><div class="lz-nsub">Ánh xạ thành Lệnh <code>RequestHighVoltageLoan</code> và Sự kiện <code>HighVoltageLoanRequested</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>LabSchedulingAndLending</code> —kiểm tra (verifies)→ <code>StudentEligibility</code> → <code>UniversityLegacySIS (via ACL)</code></div><div class="lz-nsub">Ánh xạ thành Chính sách <code>POL-1</code> → Lệnh <code>VerifyStudentEligibility</code> → Sự kiện <code>StudentEligibilityVerified</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>LabCustodian</code> —bàn giao (checks out)→ <code>HighVoltageKit</code> → <code>Student</code></div><div class="lz-nsub">Ánh xạ thành Lệnh <code>CheckOutEquipment</code> và Sự kiện bản lề <code>EquipmentCheckedOut</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>SmartCurrentSensor</code> —báo cáo (reports)→ <code>OvercurrentReading</code> → <code>IoTSafetyAndTelemetry</code></div><div class="lz-nsub">Ánh xạ thành Lệnh <code>RecordCurrentSpike</code> và Sự kiện bản lề <code>IoTOvercurrentDetected</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>IoTSafetyAndTelemetry</code> —kích hoạt cách ly (triggers quarantine of)→ <code>FaultyEquipment</code> → <code>LabSchedulingAndLending</code></div><div class="lz-nsub">Ánh xạ thành Chính sách <code>POL-2</code> (phản ứng từ IoT sang Lending) → Lệnh <code>QuarantineEquipment</code> → Sự kiện bản lề <code>EquipmentQuarantined</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle"><code>CampusOperations</code> —mở (opens)→ <code>MaintenanceTicket</code> → <code>MaintenanceTechnician</code></div><div class="lz-nsub">Ánh xạ thành Chính sách <code>POL-3</code> → Lệnh <code>OpenMaintenanceTicket</code> → Sự kiện <code>MaintenanceTicketOpened</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle"><code>MaintenanceTechnician</code> —xác nhận mở lại (clears)→ <code>InspectedEquipment</code> → <code>LabSchedulingAndLending</code></div><div class="lz-nsub">Ánh xạ thành Chính sách <code>POL-4</code> → Lệnh <code>ClearEquipmentAfterInspection</code> → Sự kiện <code>EquipmentClearedForReuse</code>.</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Domain Storytelling (Kể chuyện miền)</th>
      <th>EventStorming</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Điểm khởi đầu hợp nhất</strong></td>
      <td>1–4 bên liên quan, chuyên gia không rành kỹ thuật, khai thác từng kịch bản cụ thể ("kể giúp em một ca thật")</td>
      <td>5–15 thành viên đa vai trò cùng khám phá miền rộng phức tạp có nhiều luồng song song và nút thắt</td>
    </tr>
    <tr>
      <td><strong>Gánh nặng nhận thức với nghiệp vụ</strong></td>
      <td>Rất thấp — câu kể tự nhiên Chủ ngữ–Động từ–Tân ngữ, đánh số 1 → N</td>
      <td>Trung bình — cần 10 phút đầu làm quen thì quá khứ và quy ước màu thẻ</td>
    </tr>
    <tr>
      <td><strong>Điểm mạnh khi thiết kế phần mềm</strong></td>
      <td>Đào ra đúng danh từ/động từ Ngôn ngữ chung, vai trò thật và các bước chuyền tay thủ công ẩn</td>
      <td>Lộ thẳng Policy bất đồng bộ, Pivotal Event, Read Model và bất biến Aggregate cho DDD/EDA</td>
    </tr>
    <tr>
      <td><strong>Công thức ghép đôi thực chiến</strong></td>
      <td colspan="2">Chạy <strong>1–2 buổi Domain Storytelling ngắn (30–45 phút)</strong> trước để nắm sạch từ vựng nghiệp vụ và truyện kể thật → sau đó chạy <strong>EventStorming (90–120 phút)</strong> để phanh phui Điểm nóng đồng thời, Policy tự động, đường chia Bounded Context và Aggregate mức thiết kế.</td>
    </tr>
  </tbody>
</table>

<h3>4. Chạy trọn một buổi EventStorming cho LabFlow AI — kịch bản 120 phút</h3>
<p>Giả sử nhóm 5 sinh viên đồ án của bạn chuẩn bị làm LabFlow AI (hoặc nhóm OJT nhận một phân hệ mới của doanh nghiệp). Bạn đặt lịch 120 phút cùng Trưởng phòng lab, Thủ kho, Cán bộ an toàn, Backend Lead, Kỹ sư IoT và UX Designer — trên một cuộn giấy dài dán tường hoặc bảng Excalidraw/Miro dùng chung. Đây là kịch bản 6 nhịp ánh xạ trực tiếp sang các bước Big Picture của Brandolini (gồm cả <strong>Người &amp; Hệ thống</strong> và <strong>Đi lại có giải thích</strong>) trước khi phóng to vào Process và Design Level:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Phút 0–10 · Mở khung</span>
    <span class="lz-t">Chốt phạm vi &amp; dán đúng 1 thẻ mẫu</span>
    <span class="lz-d">Nói rõ phạm vi ("Mượn thiết bị cao áp → giám sát IoT → bảo trì"). Dán duy nhất <em>một</em> thẻ cam thì quá khứ chuẩn (<code>EquipmentCheckedOut</code>) lên bảng để cả phòng hiểu quy luật trong 60 giây.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Phút 10–25 · Brandolini #1</span>
    <span class="lz-t">Khám phá hỗn loạn (bão thẻ cam)</span>
    <span class="lz-d">Mọi người viết thẻ cam song song, không cần chờ tới lượt. Số lượng quan trọng hơn đẹp: chưa tranh cãi thứ tự, cứ ghi hết mọi sự kiện từ lúc nộp đơn, báo quá dòng tới khi ký nghiệm thu sửa xong.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Phút 25–45 · Brandolini #2</span>
    <span class="lz-t">Dựng dòng thời gian &amp; Sự kiện bản lề</span>
    <span class="lz-d">Gom thẻ trùng, xếp trái→phải theo trình tự thời gian, rồi kẻ vạch dọc tại các Sự kiện bản lề (<code>EquipmentCheckedOut</code>, <code>IoTOvercurrentDetected</code>, <code>EquipmentQuarantined</code>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Phút 45–60 · Brandolini #3–#4</span>
    <span class="lz-t">Dán Người, Hệ thống &amp; Đi lại giải thích</span>
    <span class="lz-d">Dán thẻ vàng nhỏ <strong>Actor</strong> (<code>Student</code>, <code>LabCustodian</code>, <code>MaintenanceTechnician</code>) và thẻ hồng <strong>External System</strong> (<code>UniversityLegacySIS</code>, <code>SmartCurrentSensor</code>) lên dòng thời gian, rồi đi lại toàn mạch thành tiếng (Explicit Walkthrough) hỏi <em>"Trước việc này bắt buộc phải có việc gì?"</em></span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Phút 60–80 · Brandolini #5–#6</span>
    <span class="lz-t">Điểm nóng, Ưu tiên &amp; Đường cắt Ngữ cảnh</span>
    <span class="lz-d">Hỏi <em>"Ngoài đời chỗ nào đau hoặc hay hỏng nhất?"</em> Dán thẻ đỏ Hotspot (<code>HOT-1</code>..<code>HOT-3</code>) cùng thẻ cơ hội cải tiến, chấm phiếu ưu tiên rủi ro lớn nhất, gán chủ sở hữu cho từng Hotspot rồi khoanh 4 Bounded Context khớp <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">ADR-0038</a>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Phút 80–120 · Process &amp; Design</span>
    <span class="lz-t">Nối Lệnh, Chính sách &amp; Aggregate</span>
    <span class="lz-d">Phóng to lát cắt Core: dán đủ thẻ xanh dương Command, xanh lá Read Model, tím Policy (<code>POL-1</code>..<code>POL-4</code>) và vàng lớn Aggregate (<code>AGG-1</code>..<code>AGG-3</code>) kèm bất biến nghiệp vụ và ghi chú idempotency cho command handler. Chốt người phụ trách / ADR cho mọi thẻ đỏ trước khi rời phòng.</span>
  </div>
</div>

<p><strong>Sản phẩm sau buổi workshop của LabFlow AI (chép dùng ngay tại <code>chay/swarch-6-5-eventstorming/workshop/labflow-eventstorming-board.json</code>):</strong> Hãy nhìn cách từng thẻ trên tường khớp thẳng với 4 Bounded Context (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">ADR-0038</a>) và Context Map (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">ADR-0039</a>):</p>

<table>
  <thead>
    <tr>
      <th>Bước / Nguồn kích hoạt</th>
      <th>Thẻ xanh dương · Command</th>
      <th>Vàng lớn Aggregate (hoặc Gọi ra Hệ ngoài thẻ hồng qua ACL)</th>
      <th>Thẻ cam · Domain Event</th>
      <th>Thẻ tím Policy &amp; Đường cắt Ngữ cảnh</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>ACT-1 Student</code> xem <code>RM-1</code></td>
      <td><code>RequestHighVoltageLoan</code></td>
      <td><code>AGG-1 LabEquipmentLoan</code></td>
      <td><code>HighVoltageLoanRequested</code></td>
      <td><code>POL-1</code> kích hoạt <code>VerifyStudentEligibility</code></td>
    </tr>
    <tr>
      <td><code>POL-1</code></td>
      <td><code>VerifyStudentEligibility</code></td>
      <td><code>EXT-1 UniversityLegacySIS (ACL)</code></td>
      <td><code>StudentEligibilityVerified</code></td>
      <td>ACL đóng an toàn (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">ADR-0039</a>)</td>
    </tr>
    <tr>
      <td><code>ACT-2 LabCustodian</code></td>
      <td><code>CheckOutEquipment</code></td>
      <td><code>AGG-1 LabEquipmentLoan</code></td>
      <td><strong>Bản lề:</strong> <code>EquipmentCheckedOut</code></td>
      <td><code>Lending</code> → <code>IoTSafety</code> (C/S)</td>
    </tr>
    <tr>
      <td><code>EXT-2 SmartCurrentSensor</code></td>
      <td><code>RecordCurrentSpike</code></td>
      <td><code>AGG-2 SafetyCircuitMonitor</code></td>
      <td><strong>Bản lề:</strong> <code>IoTOvercurrentDetected</code></td>
      <td><code>POL-2</code> tự phát <code>QuarantineEquipment</code> (<code>IoT</code> → <code>Lending</code>)</td>
    </tr>
    <tr>
      <td><code>POL-2</code></td>
      <td><code>QuarantineEquipment</code></td>
      <td><code>AGG-1 LabEquipmentLoan</code></td>
      <td><strong>Bản lề:</strong> <code>EquipmentQuarantined</code></td>
      <td><code>POL-3</code> phát <code>OpenMaintenanceTicket</code> (<code>Lending</code> → <code>CampusOps</code>)</td>
    </tr>
    <tr>
      <td><code>POL-3</code></td>
      <td><code>OpenMaintenanceTicket</code></td>
      <td><code>AGG-3 MaintenanceTicket</code></td>
      <td><code>MaintenanceTicketOpened</code></td>
      <td>Cập nhật <code>RM-1</code> &amp; giao <code>ACT-3 MaintenanceTechnician</code></td>
    </tr>
    <tr>
      <td><code>POL-4</code> (sau kiểm định)</td>
      <td><code>ClearEquipmentAfterInspection</code></td>
      <td><code>AGG-1 LabEquipmentLoan</code></td>
      <td><code>EquipmentClearedForReuse</code></td>
      <td>Đóng <code>HOT-3</code>: chỉ kỹ thuật viên ký mới mở lại cho mượn</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Nghĩa địa bảng trắng" (Whiteboard Graveyard).</strong> Cả nhóm hào hứng dán 120 thẻ lên Miro suốt ba tiếng, chụp một tấm ảnh đầy tự hào thả vào nhóm chat rồi không bao giờ mở lại. Hai tuần sau, ba Điểm nóng đỏ không có chủ, hai lập trình viên tự đoán hai kiểu ngược nhau, còn mã nguồn thì trôi xa khỏi buổi workshop. Cách tránh dứt điểm: xuất tệp bảng gốc (<code>.excalidraw</code>) vào Git, rút gọn lát cắt Core thành manifest JSON kiểm được trong CI (Demo 3), biến mọi Hotspot đỏ mức <code>HIGH</code>/<code>CRITICAL</code> thành ticket hoặc ADR (<code>ADR-0040</code>) có người phụ trách.</p></div>

<h3>5. "Nếu… thì sao?", thực tế trên cuongthai.com và Góc sự cố &amp; lợi dụng lỗi</h3>
<p><strong>Ba tình huống "Nếu… thì sao?" bạn chắc chắn sẽ gặp khi dẫn workshop:</strong></p>
<ul>
  <li><strong>Nếu hai chuyên gia nghiệp vụ cãi nhau gay gắt ngay giữa buổi?</strong> (Ví dụ: Thủ kho bảo <em>"Tôi sửa sơ xong tự mở khoá máy hiện sóng được"</em> còn Cán bộ an toàn phản đối <em>"Chỉ Kỹ thuật viên bảo trì mới được mở"</em>.) Tuyệt đối không để một cuộc cãi vã kéo dài 20 phút làm chết cả buổi. Viết nguyên mâu thuẫn đó lên một thẻ đỏ Hotspot chói mắt (<code>HOT-3</code>), ghi rõ tên người chốt cuối cùng, dán nổi bật trên tường rồi đi tiếp. Chính các thẻ đỏ mới là <em>vàng ròng</em> của EventStorming vì chúng lôi sự mập mờ ra ánh sáng.</li>
  <li><strong>Nếu buổi họp làm từ xa (remote) mà các bạn mới im lặng không dám nói?</strong> Hãy chạy 7 phút đầu im lặng hoàn toàn để ai cũng tự gõ thẻ cam song song (người hướng ngoại không chiếm hết sóng), sau đó đọc thẻ theo từng cột thời gian thay vì gọi tên người viết. Nếu gặp đối tác hoàn toàn ngại bảng giấy nhớ, chuyển sang chạy 30 phút Domain Storytelling chia sẻ màn hình trước rồi dịch sang thẻ EventStorming sau (Demo 2).</li>
  <li><strong>Nếu sau 3 sprint nghiệp vụ thay đổi, bảng cũ có lỗi thời không?</strong> Đừng cố vẽ lại cả bức tường Big Picture mỗi chiều thứ Sáu. EventStorming là <em>chất xúc tác khám phá</em>, không phải tài liệu thác nước cứng nhắc: bạn chỉ cập nhật manifest lát cắt Core khi có quy trình hoặc chính sách xuyên ngữ cảnh mới, còn chân lý dài hạn nằm trong Bảng thuật ngữ sống (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1</a>), Context Map (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4</a>) và các ADR.</li>
</ul>

<div class="note-ct"><strong>Góc nhìn vận hành thật từ cuongthai.com:</strong> Ba chi tiết thật đã xảy ra trên <code>cuongthai.com</code> chứng minh giá trị của việc vẽ dòng sự kiện, chính sách và điểm nóng ngay từ đầu:
<ul>
  <li><strong>Sự cố đua phát hành app desktop (19–20/08/2026):</strong> Nhiều phiên làm việc cùng bấm phát hành dẫn tới 11 lần tăng số phiên bản chỉ trong 4,5 giờ, một số phiên bản tăng rồi không bao giờ được công bố, và một phiên bản bị dựng hai lượt chồng lên nhau (vì <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn trùng</em>). Đặt chuỗi <code>ReleaseRequested → VersionBumped → ArtifactBuilt → ReleasePublished</code> lên bảng Process Level sẽ làm nổ ngay Điểm nóng đỏ <em>"Nếu hai người bấm khi lượt dựng 1 chưa xong thì sao?"</em> — dẫn thẳng tới cách sửa thật: một script phát hành duy nhất kiểm bất biến <em>"không có lượt dựng nào đang chạy"</em> và <em>"số phiên bản chưa từng công bố"</em> kèm chốt thứ hai trong workflow chặn dựng đè.</li>
  <li><strong>Chính sách tím kích hoạt theo đồng hồ (Time-triggered Policy) trong CT Work:</strong> Agent AI nhận việc bằng <code>lease</code> có hạn và phải gửi <code>heartbeat</code> định kỳ; một bộ quét chạy mỗi 60 giây đánh dấu <code>Blocked</code> khi lease hết hạn và báo người phụ trách. Trên bảng EventStorming, đó là mẫu kinh điển của <strong>Time-triggered Policy</strong>: <code>[Đồng hồ: 60s] → LeaseExpired → [Policy: Đánh dấu Blocked &amp; Báo người phụ trách] → TaskBlocked</code>.</li>
  <li><strong>Cloudflare cắt request quá ~100–125 giây (lỗi 524) với việc AI chạy lâu:</strong> Dán một thẻ đỏ Hotspot thời gian chờ cạnh Hệ thống ngoài cổng LLM sẽ cảnh báo cả đội ngay trên tường rằng không được giữ request đồng bộ chờ — buộc phải chuyển sang luồng stream hoặc chạy nền.</li>
</ul></div>

<p><strong>Góc sự cố &amp; lợi dụng lỗi — Workshop chỉ vẽ "đường hạnh phúc" mở ra lỗ hổng an toàn thế nào (kịch bản mô phỏng trên LabFlow AI):</strong> Lưu ý đây là kịch bản giáo dục mô phỏng cho LabFlow AI để minh hoạ rủi ro hở quy trình. Giả sử một nhóm sinh viên vội vàng bỏ qua thẻ đỏ Hotspot và thẻ tím Policy, chỉ vẽ đường hạnh phúc <code>CheckOutEquipment → EquipmentCheckedOut</code>. Hai lỗi nghiêm trọng lập tức mở toang — cả người dùng bất cẩn lẫn kẻ cố ý đều kích hoạt được:</p>
<ol>
  <li><strong>Thiếu chính sách phản ứng (lỗ hổng quy trình):</strong> Lúc 09:14:02, cảm biến <code>SmartCurrentSensor</code> phát hiện quá dòng <code>IoTOvercurrentDetected</code> (<code>15.4A</code>) trên bộ nguồn cao áp <code>HV-PSU-019</code>. Vì không ai nối thẻ tím <code>POL-2</code> tự động phát lệnh <code>QuarantineEquipment</code>, trạng thái trong Lending vẫn đứng yên là <code>AVAILABLE</code> chờ thủ kho đi kiểm tra tay. Tới 09:14:18, sinh viên chưa có chứng chỉ an toàn (<code>SE180999</code>) bấm mượn và cầm nhầm ngay bộ nguồn đang hỏng.</li>
  <li><strong>Thiếu bất biến trên Aggregate &amp; thiếu chốt chống trùng lệnh ở handler (double-submit):</strong> Bỏ qua Design Level làm hở cùng lúc hai tầng bảo vệ khác nhau:
    <ul>
      <li><em>Bên trong Aggregate (bất biến nghiệp vụ của <code>LabEquipmentLoan</code>):</em> không ai kiểm tra trạng thái phải là <code>AVAILABLE</code> (chưa <code>QUARANTINED</code>/<code>CHECKED_OUT</code>) và không kiểm chứng chỉ cao áp qua ACL.</li>
      <li><em>Bên ngoài Aggregate (chống trùng lệnh — idempotency ở command handler / application service):</em> không ai lọc lệnh gửi lặp theo <code>idempotencyKey</code>, nên gửi lại đúng mã <code>REQ-1</code> lần hai lập tức đè ra một phiếu mượn trùng <code>LOAN-2-DUP</code>. Lưu ý: chuẩn bị cơ chế idempotency từ Design Level là rất đúng, nhưng nó là chốt kỹ thuật ở tầng handler chứ không phải bất biến nghiệp vụ của Aggregate.</li>
    </ul>
  </li>
</ol>
<p><strong>Cách phòng:</strong> Giữa mọi cặp thẻ cam trong luồng Core, người điều phối bắt buộc phải hỏi: <em>"Chuyện xấu nhất nào có thể chen ngang giữa hai sự kiện này — do chạy song song, lỗi phần cứng hay người dùng cố tình bấm lại?"</em> Biến mỗi câu trả lời thành thẻ đỏ Hotspot, khoá phản ứng tự động bằng thẻ tím Policy, giữ chặt luật an toàn nghiệp vụ bằng <strong>bất biến trên Aggregate</strong> và chặn bấm đúp/gửi lại bằng <strong>idempotency ở tầng command handler</strong> (chứng minh chạy thật ngay ở Demo 1).</p>

<h3>6. Chạy thử từng bước trên máy bạn (Node.js &amp; TypeScript)</h3>
<p>Mọi chương trình bên dưới chạy trực tiếp không cần cài thêm gói ngoài. Trên máy soạn (macOS arm64, <strong>Node v26.8.1</strong>), Node chạy thẳng tệp TypeScript kiểu xoá được bằng lệnh <code>node file.ts</code>. Trên <strong>Node 22 LTS</strong>, chạy thẳng mặc định từ bản 22.18 / 23.6 trở lên (bản 22 cũ hơn thêm cờ <code>--experimental-strip-types</code>).</p>

<p><strong>Tệp mẫu hoàn chỉnh chép dùng ngay trong thư mục bài:</strong> Mở <code>chay/swarch-6-5-eventstorming/workshop/labflow-eventstorming-board.json</code> (bảng đầy đủ 3 cấp độ của LabFlow gồm 7 sự kiện, 7 lệnh, 4 chính sách, 3 aggregate, 2 read model và 3 hotspot đã xử lý), <code>workshop/labflow-domain-story.json</code> (câu chuyện Domain Storytelling 7 bước) và <code>ADR-0040-labflow-eventstorming-and-domain-storytelling-discovery.md</code> (mẫu MADR hoàn chỉnh).</p>

<p><strong>Demo 1 — Mô phỏng bảng chỉ vẽ đường hạnh phúc vs. bảng Design Level đầy đủ:</strong> So sánh trực tiếp chuyện gì xảy ra khi <code>IoTOvercurrentDetected (15.4A)</code> nổ ngay trước lúc sinh viên <code>SE180999</code> đòi mượn <code>HV-PSU-019</code> và gửi đúp lệnh <code>REQ-1</code>. Hãy để ý hai nhóm chốt chặn tách bạch bên dưới: <em>chống trùng lệnh (idempotency) ở tầng command handler / application service</em> (kiểm <code>idempotencyKey</code> ở tầng ngoài) và <em>bất biến nghiệp vụ bên trong Aggregate <code>LabEquipmentLoan</code></em> (trạng thái <code>AVAILABLE</code> và chứng chỉ cao áp <code>hvClearedFromAcl</code>). Trong bản mô phỏng gọn một tệp này, cả hai chốt được viết nối tiếp trong <code>attemptCheckOut()</code> để dễ theo dõi; trong hệ thống phân tầng thực tế (Chương 7 &amp; 9), idempotency nằm ở tầng command handler / bảng inbox ngoài Aggregate. Đoạn trích lõi từ <code>01-eventstorming-simulator.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Chạy: node chay/swarch-6-5-eventstorming/01-eventstorming-simulator.ts</span>
<span class="tok-comment">// Trích đoạn lõi từ runCompleteDesignLevelSimulation()</span>
trace.push("[POL-2 AutoQuarantine] hears IoTOvercurrentDetected -&gt; issues [CMD-5] QuarantineEquipment");
state.status = "QUARANTINED";
trace.push("  -&gt; [AGG-1 LabEquipmentLoan] transitions AVAILABLE -&gt; QUARANTINED -&gt; emits [EVT-5] EquipmentQuarantined");
trace.push("[POL-3 OpenMaintenance] hears EquipmentQuarantined -&gt; issues [CMD-6] OpenMaintenanceTicket");
maintenanceTicketsOpened += 1;

<span class="tok-comment">// 1. Chốt chống trùng lệnh (idempotency) ở tầng command handler / application service (tầng ngoài)</span>
if (state.processedCommandKeys.has(idempotencyKey)) {
  blockedUnsafeAttempts += 1;
  trace.push("  -&gt; [AGG-1 GUARD BLOCKED] DUPLICATE_COMMAND_KEY (idempotency invariant preserved)");
  return;
}
<span class="tok-comment">// 2. Các bất biến nghiệp vụ bên trong Aggregate LabEquipmentLoan (trạng thái + chứng chỉ cao áp)</span>
if (state.status !== "AVAILABLE") {
  blockedUnsafeAttempts += 1;
  trace.push(&#96;  -&gt; [AGG-1 GUARD BLOCKED] ASSET_NOT_AVAILABLE (currentStatus=&#36;{state.status})&#96;);
  return;
}
if (state.requiresHighVoltageClearance &amp;&amp; !hvClearedFromAcl) {
  blockedUnsafeAttempts += 1;
  trace.push("  -&gt; [AGG-1 GUARD BLOCKED] MISSING_HV_CLEARANCE (ACL invariant preserved)");
  return;
}</code></pre>
<div class="out">=== DEMO 1: EventStorming Flow Simulator (Happy-Path-Only vs Complete Design Level) ===

--- Part A: Happy-Path-Only Workshop (Hotspots &amp; Policies Ignored) ---
[EXT-2 SmartCurrentSensor] -&gt; [EVT] IoTOvercurrentDetected (asset=HV-PSU-019, amps=15.4A)
  (gap: no purple Policy listens to IoTOvercurrentDetected -&gt; status stays AVAILABLE!)
[ACT-1 Student SE180999 (hvCleared=false)] -&gt; [CMD] CheckOutEquipment (key=REQ-1)
  [EVT] EquipmentCheckedOut -&gt; UNSAFE! Lent damaged HV kit to uncleared student.
[ACT-1 Student SE180999] -&gt; [CMD] CheckOutEquipment (duplicate key=REQ-1)
  [EVT] EquipmentCheckedOut -&gt; UNSAFE! Duplicate loan created (LOAN-2-DUP).
Summary A: mode=HAPPY_PATH_ONLY | unsafeCheckouts=2 | blocked=0 | tickets=0 | finalStatus=CHECKED_OUT

--- Part B: Complete Design-Level EventStorming (Policies + Aggregate Guards) ---
[EXT-2 SmartCurrentSensor] -&gt; [CMD-4] RecordCurrentSpike -&gt; [AGG-2 SafetyCircuitMonitor]
  -&gt; [EVT-4] IoTOvercurrentDetected (asset=HV-PSU-019, amps=15.4A)
[POL-2 AutoQuarantine] hears IoTOvercurrentDetected -&gt; issues [CMD-5] QuarantineEquipment
  -&gt; [AGG-1 LabEquipmentLoan] transitions AVAILABLE -&gt; QUARANTINED -&gt; emits [EVT-5] EquipmentQuarantined
[POL-3 OpenMaintenance] hears EquipmentQuarantined -&gt; issues [CMD-6] OpenMaintenanceTicket
  -&gt; [AGG-3 MaintenanceTicket] emits [EVT-6] MaintenanceTicketOpened (ticket=MT-2026-041)
  -&gt; [RM-1 EquipmentAvailabilityView] updated: HV-PSU-019 = QUARANTINED
[ACT-1 Student SE180999 (hvCleared=false)] -&gt; [CMD-3] CheckOutEquipment (key=REQ-1)
  -&gt; [AGG-1 GUARD BLOCKED] ASSET_NOT_AVAILABLE (currentStatus=QUARANTINED)
[ACT-3 MaintenanceTechnician] signs off MT-2026-041 -&gt; [POL-4] issues [CMD-7] ClearEquipmentAfterInspection
  -&gt; [AGG-1 LabEquipmentLoan] transitions QUARANTINED -&gt; AVAILABLE -&gt; emits [EVT-7] EquipmentClearedForReuse
[ACT-1 Student SE180999 (hvCleared=false)] -&gt; [CMD-3] CheckOutEquipment (key=REQ-2)
  -&gt; [AGG-1 GUARD BLOCKED] MISSING_HV_CLEARANCE (ACL invariant preserved)
[ACT-1 Student SE180412 (hvCleared=true)] -&gt; [CMD-3] CheckOutEquipment (key=REQ-3)
  -&gt; [EVT-3] EquipmentCheckedOut (loanId=LOAN-SAFE-1, student=SE180412)
[ACT-1 Student SE180412 (hvCleared=true)] -&gt; [CMD-3] CheckOutEquipment (key=REQ-3)
  -&gt; [AGG-1 GUARD BLOCKED] DUPLICATE_COMMAND_KEY (idempotency invariant preserved)
Summary B: mode=COMPLETE_DESIGN_LEVEL | unsafeCheckouts=0 | blocked=3 | tickets=1 | finalStatus=CHECKED_OUT</div>

<p>Đặt Phần A và Phần B cạnh nhau: cùng một tình huống ngoài đời nhưng bảng bỏ quên Hotspot/Policy để lọt <code>unsafeCheckouts=2</code>, còn bảng Design Level đầy đủ khoá chặt <code>unsafeCheckouts=0 | blocked=3 | tickets=1</code> ngay từ tầng mô hình.</p>

<p><strong>Demo 2 — Đối chiếu độ khớp Domain Storytelling ↔ EventStorming:</strong> Chương trình đọc 7 câu kể chuyện đánh số từ <code>workshop/labflow-domain-story.json</code> và kiểm tra từng bước của chuyên gia nghiệp vụ đã có đủ cả Lệnh xanh dương lẫn Sự kiện cam trên bảng EventStorming hay chưa — chạy trên bảng LabFlow chính thức rồi so với một bảng nháp thiếu bước:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Chạy: node chay/swarch-6-5-eventstorming/02-domain-story-to-eventstorming.ts</span>
<span class="tok-comment">// Logic đối chiếu từng câu chuyện đánh số trong translateAndCompareStory()</span>
for (const s of story.sentences) {
  const cmdFound = boardCommands.has(s.expectedCommand);
  const evtFound = boardEvents.has(s.expectedEvent);
  if (cmdFound) matchedCommands += 1;
  else missingCommands.push(&#96;#&#36;{s.seq}:&#36;{s.expectedCommand}&#96;);
  if (evtFound) matchedEvents += 1;
  else missingEvents.push(&#96;#&#36;{s.seq}:&#36;{s.expectedEvent}&#96;);
}</code></pre>
<div class="out">=== DEMO 2: Domain Storytelling -&gt; EventStorming Alignment Checker ===
Story: Student borrows a high-voltage lab kit and IoT safety quarantines an overcurrent fault (7 numbered steps)

--- Check 1: Compare Domain Story against Official LabFlow EventStorming Board ---
#1 [Student] --(submits)--&gt; (HighVoltageLoanRequest) --&gt; [LabSchedulingAndLending]  =&gt;  CMD:RequestHighVoltageLoan (OK) | EVT:HighVoltageLoanRequested (OK)
#2 [LabSchedulingAndLending] --(verifies)--&gt; (StudentEligibility) --&gt; [UniversityLegacySIS (via ACL)]  =&gt;  CMD:VerifyStudentEligibility (OK) | EVT:StudentEligibilityVerified (OK)
#3 [LabCustodian] --(checks out)--&gt; (HighVoltageKit) --&gt; [Student]  =&gt;  CMD:CheckOutEquipment (OK) | EVT:EquipmentCheckedOut (OK)
#4 [SmartCurrentSensor] --(reports)--&gt; (OvercurrentReading) --&gt; [IoTSafetyAndTelemetry]  =&gt;  CMD:RecordCurrentSpike (OK) | EVT:IoTOvercurrentDetected (OK)
#5 [IoTSafetyAndTelemetry] --(triggers quarantine of)--&gt; (FaultyEquipment) --&gt; [LabSchedulingAndLending]  =&gt;  CMD:QuarantineEquipment (OK) | EVT:EquipmentQuarantined (OK)
#6 [CampusOperations] --(opens)--&gt; (MaintenanceTicket) --&gt; [MaintenanceTechnician]  =&gt;  CMD:OpenMaintenanceTicket (OK) | EVT:MaintenanceTicketOpened (OK)
#7 [MaintenanceTechnician] --(clears)--&gt; (InspectedEquipment) --&gt; [LabSchedulingAndLending]  =&gt;  CMD:ClearEquipmentAfterInspection (OK) | EVT:EquipmentClearedForReuse (OK)
Alignment Result: coverage=100% | commands=7/7 | events=7/7 | missing=0

--- Check 2: Compare Same Domain Story against Incomplete Messy Draft Board ---
Alignment Result: coverage=14% | commands=1/7 | events=1/7 | missingCommands=[#1:RequestHighVoltageLoan, #2:VerifyStudentEligibility, #4:RecordCurrentSpike, #5:QuarantineEquipment, #6:OpenMaintenanceTicket, #7:ClearEquipmentAfterInspection]</div>

<p><strong>Demo 3 — Bộ kiểm toán bảng EventStorming 6 luật cho CI:</strong> Đi sâu vượt xa bộ kiểm 2 luật nhập môn ở Bài 0.3, <code>03-eventstorming-board-auditor.ts</code> kiểm 6 chốt chất lượng Process &amp; Design Level trước khi cho luồng Core vào Sprint 1: sự kiện ở thì quá khứ, lệnh có nguồn kích hoạt hợp lệ, chính sách nối đủ Sự kiện → Lệnh, điểm nóng nguy hiểm đã có chủ và hướng xử lý/ADR, sự kiện bản lề khai báo rõ đường cắt Bounded Context, và Aggregate có ghi bất biến:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Chạy: node chay/swarch-6-5-eventstorming/03-eventstorming-board-auditor.ts</span>
<span class="tok-comment">// Sáu luật kiểm tự động chạy trên mọi manifest workshop trong CI</span>
<span class="tok-comment">// 1. EVENT_NOT_PAST_TENSE            4. HOTSPOT_UNOWNED / HOTSPOT_UNRESOLVED_BEFORE_SPRINT</span>
<span class="tok-comment">// 2. ORPHAN_COMMAND_NO_TRIGGER       5. PIVOTAL_EVENT_MISSING_CONTEXT_BOUNDARY</span>
<span class="tok-comment">// 3. POLICY_MISSING_EVENT_OR_COMMAND 6. DESIGN_AGGREGATE_MISSING_INVARIANT</span>
printAudit(auditEventStormingBoard(messy));
printAudit(auditEventStormingBoard(clean));</code></pre>
<div class="out">=== DEMO 3: EventStorming Process &amp; Design-Level Board Auditor (6 CI Rules) ===

Board: LabFlow AI — Messy First-Draft Workshop (Anti-Pattern Fixture)
Verdict: FAIL | violations=7
  - [EVENT_NOT_PAST_TENSE] EVT-1: Orange event 'CheckOutEquipmentNow' is imperative/ambiguous; rename to past tense.
  - [PIVOTAL_EVENT_MISSING_CONTEXT_BOUNDARY] EVT-1: Pivotal event 'CheckOutEquipmentNow' lacks sourceContext/targetContext boundary annotation.
  - [ORPHAN_COMMAND_NO_TRIGGER] CMD-1: Blue command 'CheckOutEquipment' has invalid trigger (NONE:empty).
  - [POLICY_MISSING_EVENT_OR_COMMAND] POL-1: Lilac policy 'Maybe notify someone when sensor spikes' must wire an existing Event (EVT-999) to an existing Command (empty).
  - [HOTSPOT_UNOWNED] HOT-1: Red hotspot 'HOT-1' (CRITICAL) has no assigned owner.
  - [HOTSPOT_UNRESOLVED_BEFORE_SPRINT] HOT-1: Red hotspot 'HOT-1' (CRITICAL) is still OPEN; resolve or link an ADR.
  - [DESIGN_AGGREGATE_MISSING_INVARIANT] AGG-1: Yellow aggregate 'LabEquipmentLoan' has 0 invariants documented for Chapter 7 design.

Board: LabFlow AI — High-Voltage Equipment Lending &amp; IoT Safety
Verdict: PASS | violations=0</div>

<p><em>Lưu ý về số lượng:</em> Bộ kiểm toán kiểm <strong>6 nhóm luật</strong>, còn <code>messy-board.json</code> báo <strong>7 vi phạm</strong> vì một thẻ có thể đồng thời vi phạm hai kiểm tra (<code>HOT-1</code> dính cả <code>HOTSPOT_UNOWNED</code> lẫn <code>HOTSPOT_UNRESOLVED_BEFORE_SPRINT</code> thuộc nhóm Luật 4, còn <code>EVT-1</code> vi phạm cả Luật 1 và Luật 5).</p>

<p><strong>Demo 4 — Bộ fitness test tự động bằng <code>node:test</code>:</strong> Gắn cả ba phép kiểm vào một bộ test CI duy nhất (thời gian đo trên máy soạn macOS arm64, Node v26.8.1 — máy bạn sẽ khác):</p>
<pre><code class="language-bash">node --test chay/swarch-6-5-eventstorming/04-eventstorming-fitness.test.ts</code></pre>
<div class="out">✔ 1. Happy-path-only workshop leaves unsafe checkout gaps open (0.433417ms)
✔ 2. Complete Design-Level EventStorming policies and guards block all unsafe attempts (0.129291ms)
✔ 3. Domain Storytelling aligns 100% with the official LabFlow EventStorming board (0.123458ms)
✔ 4. Auditor catches all 6 rule groups (7 violations) on messy first-draft board (0.22175ms)
✔ 5. Official LabFlow EventStorming board passes all 6 CI audit rules cleanly (0.079166ms)
✔ 6. Every pivotal cross-context event stays within ADR-0038 Bounded Contexts (0.090333ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 95.975459</div>

<h3>7. Bên Spring Boot 3.x và Java 21</h3>
<p>EventStorming hoàn toàn không phụ thuộc ngôn ngữ lập trình, nhưng bảng màu thẻ của nó ánh xạ thẳng và rất đẹp sang cả TypeScript/Node.js lẫn Java 21 / Spring Boot 3 + Spring Modulith:</p>

<table>
  <thead>
    <tr>
      <th>Thẻ màu EventStorming</th>
      <th>Tương đương bên TypeScript / Node.js</th>
      <th>Tương đương bên Java 21 / Spring Boot 3 + Spring Modulith</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cam · Domain Event</strong></td>
      <td>Interface/type union bất biến do Aggregate phát ra</td>
      <td>Java <code>record</code> nằm trong <code>sealed interface</code>, phát qua <code>ApplicationEventPublisher</code> (xem <a href="/courses/spring-boot/learn?lessonSlug=sb-moc-2">Spring Boot · Mốc 2</a>)</td>
    </tr>
    <tr>
      <td><strong>Xanh dương · Command</strong></td>
      <td>DTO lệnh có kiểu rõ truyền vào bộ xử lý ứng dụng</td>
      <td>Java <code>record</code> bất biến truyền vào phương thức Application Service</td>
    </tr>
    <tr>
      <td><strong>Vàng lớn · Aggregate</strong></td>
      <td>Lớp/module miền kiểm bất biến trước khi đổi trạng thái</td>
      <td>Lớp Aggregate Root kiểm tra bất biến trong phương thức miền (Chương 7)</td>
    </tr>
    <tr>
      <td><strong>Tím · Policy</strong></td>
      <td>Bộ lắng nghe sự kiện phát ra Command tiếp theo</td>
      <td><code>@ApplicationModuleListener</code> (Spring Modulith) phản ứng bất đồng bộ sau khi giao dịch commit</td>
    </tr>
    <tr>
      <td><strong>Xanh lá · Read Model</strong></td>
      <td>Khung nhìn truy vấn riêng / DTO chiếu SQL</td>
      <td>Bảng/view chỉ đọc truy vấn bằng Spring Data projection interface</td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 5 — Chuỗi EventStorming chạy thật bằng Java 21 (đo trên OpenJDK 21.0.9):</strong> Hãy xem <code>sealed interface</code> + <code>record</code> + <code>switch</code> vét cạn biến chuỗi thẻ <code>IoTOvercurrentDetected → POL-2 → QuarantineEquipment → LabEquipmentLoan</code> thành mã Java kiểm chặt từ lúc biên dịch:</p>
<pre><code class="language-java"><span class="tok-comment">// Chạy: java chay/swarch-6-5-eventstorming/05-JavaEventStormingFlowDemo.java</span>
sealed interface DomainEvent permits IoTOvercurrentDetected, EquipmentQuarantined, EquipmentCheckedOut {}
record IoTOvercurrentDetected(String assetTag, double amps) implements DomainEvent {}
record EquipmentQuarantined(String assetTag, String reason) implements DomainEvent {}
record EquipmentCheckedOut(String assetTag, String studentId) implements DomainEvent {}

sealed interface Command permits QuarantineEquipment, CheckOutEquipment {}
record QuarantineEquipment(String assetTag, String reason) implements Command {}
record CheckOutEquipment(String assetTag, String studentId, boolean hvCleared) implements Command {}

<span class="tok-comment">// Thẻ tím Policy POL-2: Mỗi khi IoTOvercurrentDetected (&gt; 12A) -&gt; phát QuarantineEquipment</span>
static Command autoQuarantinePolicy(DomainEvent event) {
    if (event instanceof IoTOvercurrentDetected spike &amp;&amp; spike.amps() &gt; 12.0) {
        return new QuarantineEquipment(spike.assetTag(), "OVERCURRENT_" + spike.amps() + "A");
    }
    return null;
}</code></pre>
<div class="out">=== DEMO 5: Java 21 Sealed EventStorming Chain (Event -&gt; Policy -&gt; Command -&gt; Aggregate) ===
[EVT] IoTOvercurrentDetected[assetTag=HV-PSU-019, amps=15.4]
[POL-2] issued -&gt; QuarantineEquipment[assetTag=HV-PSU-019, reason=OVERCURRENT_15.4A]
[EVT] EquipmentQuarantined[assetTag=HV-PSU-019, reason=OVERCURRENT_15.4A] | aggregateStatus=QUARANTINED
[CMD] CheckOutEquipment(HV-PSU-019, SE180999, hvCleared=false)
  [AGG BLOCKED] asset=HV-PSU-019 status=QUARANTINED
Final aggregate status: QUARANTINED</div>

<p><strong>Đoạn mã minh hoạ bộ lắng nghe Policy trong Spring Boot 3.x + Spring Modulith</strong> <em>(đoạn này không chạy trong bài — cần dự án Maven/Gradle cài sẵn Spring Boot 3 và Spring Modulith; hành vi Sự kiện → Chính sách → Lệnh → Aggregate tương đương đã chạy thật ở Demo 1 và Demo 5 phía trên)</em>:</p>
<pre><code class="language-java">@Component
class AutoQuarantineOnOvercurrentPolicy {
    private final LendingCommandHandler lendingCommands;

    AutoQuarantineOnOvercurrentPolicy(LendingCommandHandler lendingCommands) {
        this.lendingCommands = lendingCommands;
    }

    @ApplicationModuleListener <span class="tok-comment">// Spring Modulith: chạy ở giao dịch mới sau khi commit</span>
    void on(IoTOvercurrentDetected event) {
        if (event.amps() &gt; 12.0) {
            lendingCommands.handle(new QuarantineEquipment(
                event.assetTag(), "OVERCURRENT_" + event.amps() + "A"
            ));
        }
    }
}</code></pre>

<div class="callout warn"><p><strong>Điều kiện để <code>@ApplicationModuleListener</code> chạy đúng (đừng tưởng Policy tự chạy "như phép màu"):</strong> Bên dưới, <code>@ApplicationModuleListener</code> của Spring Modulith gộp <code>@Async</code>, <code>@Transactional(propagation = REQUIRES_NEW)</code> và <code>@TransactionalEventListener</code>. Từ đó có ba điểm bắt buộc phải nhớ: (1) phía phát sự kiện (Aggregate hoặc service) <strong>phải phát <code>IoTOvercurrentDetected</code> qua <code>ApplicationEventPublisher</code> bên trong một transaction đang hoạt động</strong> — nếu không có transaction commit thì listener sẽ không bao giờ chạy; (2) vì listener chạy bất đồng bộ trong một transaction mới sau khi commit, nếu sập tiến trình hoặc lỗi tạm thời sẽ có nguy cơ mất sự kiện trừ khi dùng <strong>Event Publication Registry</strong> của Spring Modulith (lưu các sự kiện chưa hoàn tất xuống CSDL để thử lại / phát lại); và (3) cơ chế thử lại khiến việc giao sự kiện là <strong>at-least-once (ít nhất một lần)</strong>, nên <code>lendingCommands.handle(...)</code> <strong>bắt buộc phải idempotent</strong> (nối trực tiếp với chốt <code>idempotencyKey</code> ở tầng handler trong Demo 1). Để đi sâu vào chuỗi Policy phản ứng nhiều bước và xử lý lỗi, xem tiếp <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-2-choreography-orchestration">Bài 8.2 (Vũ đạo choreography vs điều phối orchestration)</a>.</p></div>

<h3>8. Đánh đổi kiến trúc &amp; ADR-0040 cho LabFlow AI</h3>
<p>Khám phá miền cộng tác rất mạnh nhưng không hề miễn phí. Áp trọn 3 cấp độ EventStorming cho từng màn hình CRUD đơn giản sẽ đốt hàng giờ lịch họp của những người bận nhất — biết <em>khi nào KHÔNG dùng</em> quan trọng ngang với việc thuộc màu giấy nhớ:</p>

<table>
  <thead>
    <tr>
      <th>Kỹ thuật</th>
      <th>Được gì</th>
      <th>Trả giá gì</th>
      <th>Khi nào KHÔNG dùng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Big Picture EventStorming</strong></td>
      <td>Tạo bức tranh chung cực nhanh giữa các phòng ban; làm lộ Sự kiện bản lề, Điểm nóng và Bounded Context sớm.</td>
      <td>Cần gom được 6–12 người bận rộn vào cùng khung 2 tiếng và cần người điều phối cứng tay giữ mạch.</td>
      <td>Ứng dụng CRUD cá nhân nhỏ hoặc tích hợp miền Generic đã quá chuẩn (như đăng nhập OIDC).</td>
    </tr>
    <tr>
      <td><strong>Process &amp; Design Level EventStorming</strong></td>
      <td>Khoá rõ Policy, Read Model và bất biến Aggregate trước khi xuống tay code Chương 7.</td>
      <td>Tốn công đi sâu chi tiết; giữ manifest đồng bộ đòi hỏi kỷ luật khi luồng nghiệp vụ đổi.</td>
      <td>Các màn hình CRUD miền Hỗ trợ đơn giản (tin thông báo, danh mục phòng tĩnh — Hạng B ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-5-khi-nao-qua-tay">Bài 5.5</a>).</td>
    </tr>
    <tr>
      <td><strong>Domain Storytelling</strong></td>
      <td>Nhẹ nhàng, trực quan với khách hàng không rành công nghệ, thủ kho hay các bên doanh nghiệp truyền thống.</td>
      <td>Mỗi lần chỉ kể một mạch tuần tự; ít sắc bén bằng EventStorming khi săn lỗi chạy song song.</td>
      <td>Khi cả đội đã thống nhất từ vựng và cần vẽ một lúc 15 sự kiện bất đồng bộ chạy chéo nhiều đội.</td>
    </tr>
  </tbody>
</table>

<p><strong>ADR-0040 (mẫu MADR hoàn chỉnh chép dùng được lưu tại <code>chay/swarch-6-5-eventstorming/ADR-0040-labflow-eventstorming-and-domain-storytelling-discovery.md</code>):</strong> Nối trực tiếp từ <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">ADR-0039</a>, LabFlow AI chốt chuẩn khám phá miền:</p>
<ul>
  <li><strong>Trạng thái:</strong> Đã chấp nhận (2026-12-06) · <strong>Phạm vi:</strong> Các luồng Core và luồng liên ngữ cảnh của LabFlow AI.</li>
  <li><strong>Phương án chọn:</strong> Dùng <strong>Domain Storytelling</strong> (30–45 phút) khi phỏng vấn ban đầu với giảng viên/thủ kho; chạy <strong>Big Picture EventStorming</strong> (90–120 phút) để kiểm chứng Sự kiện bản lề và Bounded Context; chỉ áp <strong>Process &amp; Design Level EventStorming</strong> cho các <strong>Miền con Cốt lõi</strong> (<code>LabSchedulingAndLending</code>, <code>IoTSafetyAndTelemetry</code> và các vòng lặp an toàn AI); lưu manifest chuẩn hoá trong <code>docs/eventstorming/</code> kiểm bằng 6 luật CI tự động.</li>
  <li><strong>Phương án bị loại:</strong> (A) Tự ngồi viết đặc tả Word SRS 60 trang một mình (giấu mất lỗi đồng thời và rủi ro an toàn); (B) Chạy đủ Design-Level EventStorming cho mọi màn hình CRUD Hỗ trợ/Chung (lãng phí nghi lễ, trái chiến lược đầu tư ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">ADR-0037</a>).</li>
  <li><strong>Khi nào xem xét lại:</strong> Chạy lại một buổi Process Level 60 phút mỗi khi LabFlow thêm một luồng Core mới, hoặc khi bắt đầu sinh khung hợp đồng AsyncAPI từ manifest ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-3-hop-dong-su-kien">Bài 8.3</a>.</li>
</ul>

<h3>9. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Trong dự án outsourcing &amp; doanh nghiệp (vd. OJT tại FPT Software):</strong> Khách hàng doanh nghiệp rất hiếm khi chịu đứng dán giấy nhớ Miro ngay ngày đầu — nhất là khi làm qua BrSE hoặc khách Nhật/châu Âu vốn quen đọc bảng thiết kế Excel. Kiến trúc sư giàu kinh nghiệm mở màn bằng một buổi <strong>Domain Storytelling</strong> 45 phút thật nhẹ nhàng (vẽ trực tiếp quy trình "As-Is" của khách ngay lúc họ kể, hỏi <em>"Xong tờ này anh chuyển cho ai tiếp?"</em>), rồi mang câu chuyện đó về chạy một buổi <strong>Process-Level EventStorming</strong> nội bộ cùng Tech Lead, BA và QA để săn sạch đường lỗi và Điểm nóng đỏ trước khi ước lượng man-day.</li>
  <li><strong>Kỷ luật người điều phối (facilitator) thay vì cái tôi kỹ thuật:</strong> Việc của người dẫn buổi KHÔNG phải là nhảy lên bảng vẽ lược đồ CSDL; mà là giữ chặt đồng hồ timebox, đưa bút cho người ít nói, chuyển lời phàn nàn mơ hồ thành thẻ cam thì quá khứ rõ ràng, và liên tục hỏi <em>"Nếu bước X bị lỗi hoặc gửi trùng hai lần thì sao?"</em></li>
  <li><strong>Biến giấy nhớ trên tường thành đầu việc Sprint 1:</strong> Trong vòng 24 giờ sau buổi họp, Tech Lead biến mọi Điểm nóng đỏ thành ticket CT Work/Jira hoặc ADR có chủ, giao các thẻ xanh lá Read Model cho đội Frontend/UX làm đúng bộ dữ liệu màn hình cần, và chuyển các thẻ vàng Aggregate kèm danh sách bất biến sang giai đoạn thiết kế chiến thuật Chương 7 (và bước khám phá Capstone LabFlow ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-14-1-kham-pha-mien">Bài 14.1</a>).</li>
</ul>

<h3>10. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập / OJT] EventStorming là gì, và vì sao Domain Event luôn phải viết ở thì quá khứ?</strong><br>
  <em>Câu trả lời mẫu:</em> EventStorming (Alberto Brandolini, ~2013) là buổi workshop cộng tác nơi chuyên gia nghiệp vụ và kỹ sư cùng dán thẻ giấy nhớ theo màu dọc một dòng thời gian để khám phá miền nghiệp vụ. Domain Event luôn viết ở <em>thì quá khứ</em> (như <code>EquipmentCheckedOut</code>) vì nó là sự thật lịch sử đã xảy ra không thể đảo ngược, tách biệt hẳn với Command (<code>CheckOutEquipment</code>) là ý định vẫn có thể bị luật nghiệp vụ từ chối.<br>
  <em>Câu hỏi đào sâu "vì sao?":</em> "Sao không để BA viết xong file Word đặc tả rồi giao cho dev?" → File Word che giấu cách hiểu khác nhau và lỗ hổng xử lý song song; xếp sự kiện theo thời gian trên cùng một bức tường ép mọi mâu thuẫn lộ ngay thành thẻ đỏ Hotspot.<br>
  <em>Lỗi hay gặp:</em> Nói EventStorming là "công cụ vẽ topic cho Apache Kafka" (nó dùng cực tốt ngay cả với Modular Monolith không hề có Kafka).</li>

  <li><strong>[Fresher / 1–2 năm] Phân biệt ba cấp độ Big Picture, Process Level và Design Level của EventStorming — và thẻ tím Policy đại diện cho thứ gì?</strong><br>
  <em>Câu trả lời mẫu:</em> <strong>Big Picture</strong> nhìn toàn cảnh doanh nghiệp qua 6 bước chuẩn của Brandolini (Khám phá hỗn loạn → Dựng dòng thời gian → Thêm người &amp; hệ thống → Đi lại có giải thích → Vấn đề &amp; cơ hội → Ưu tiên hành động) dùng thẻ cam Sự kiện, Actor, Hệ thống ngoài và thẻ đỏ Điểm nóng để tìm Sự kiện bản lề và đường chia Bounded Context. <strong>Process Level</strong> phóng to một quy trình cụ thể, thêm Lệnh, Mô hình đọc và Chính sách. <strong>Design Level</strong> bổ sung thẻ vàng lớn Aggregate kèm bất biến sẵn sàng cho code. Thẻ tím <strong>Policy</strong> biểu diễn luật phản ứng theo khuôn <em>"Mỗi khi [Sự kiện] xảy ra thì phát [Lệnh]"</em> — nối liền một sự kiện tới hành động tiếp theo.<br>
  <em>Câu hỏi đào sâu "vì sao?":</em> "Điều gì xảy ra nếu đội bỏ qua thẻ tím Policy?" → Các phản ứng phụ sẽ bị nhét lén vào controller thành code chắp vá khó dò, và những chuỗi an toàn sống còn (như tự động cách ly thiết bị IoT quá dòng) rất dễ bị bỏ sót.<br>
  <em>Lỗi hay gặp:</em> Nhầm Policy (phản ứng <em>sau khi</em> một sự kiện đã xảy ra) với bất biến Aggregate (luật kiểm <em>trước khi</em> chấp nhận lệnh).</li>

  <li><strong>[Mid / 2–3 năm] Khi nào bạn chọn Domain Storytelling thay vì — hoặc đi trước — EventStorming?</strong><br>
  <em>Câu trả lời mẫu:</em> Dùng <strong>Domain Storytelling</strong> đi trước khi phỏng vấn 1–4 chuyên gia nghiệp vụ không rành kỹ thuật, quen kể quy trình từng bước cụ thể (Tác nhân → Động từ → Đối tượng công việc) và dễ bị choáng trước bức tường giấy nhớ hỗn loạn. Khi đã nắm rõ từ vựng và các kịch bản đời thực, mới đưa nhóm đông hơn sang <strong>EventStorming</strong> để đào sâu luồng song song, Policy bất đồng bộ, Sự kiện bản lề và ranh giới Aggregate.<br>
  <em>Câu hỏi đào sâu "vì sao?":</em> "Làm sao tránh tình trạng họp EventStorming xong rồi bỏ xó trên Miro?" → Lưu bản xuất vào Git, chuyển mọi Hotspot đỏ nghiêm trọng thành ticket hoặc ADR có chủ, và chạy kiểm toán tự động trên manifest (hoặc đối chiếu độ phủ Domain Story) trước Sprint 1.<br>
  <em>Lỗi hay gặp:</em> Coi Domain Storytelling và EventStorming là hai đối thủ loại trừ nhau thay vì hai bước bổ trợ cực ăn ý.</li>

  <li><strong>[Senior / 3+ năm] Bạn điều phối buổi Big Picture EventStorming cho dự án thay thế hệ thống doanh nghiệp cũ, và hai trưởng phòng cãi nhau suốt 15 phút về quyền duyệt một bước cốt lõi. Bạn xử lý thế nào và dựa vào dấu hiệu nào trên bảng để chốt Bounded Context?</strong><br>
  <em>Câu trả lời mẫu:</em> Dừng tranh cãi một cách khéo léo bằng cách ghi đúng mâu thuẫn quyền hạn đó lên thẻ đỏ Hotspot, gắn tên người ra quyết định (hoặc kênh leo thang) kèm hạn chốt, dán nổi trên tường rồi kéo buổi họp tiếp tục khám phá phần còn lại. Để tìm vạch chia Bounded Context, soi vào các <strong>Sự kiện bản lề (Pivotal Event)</strong> nơi ngôn ngữ đổi nghĩa, nơi vai trò/phòng ban khác tiếp quản, hoặc nơi yêu cầu nhất quán chuyển từ tức thì sang nhất quán cuối cùng — rồi đối chiếu lại với quyền sở hữu đội ngũ (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a>) và quan hệ quyền lực Context Map (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4</a>).<br>
  <em>Câu hỏi đào sâu "vì sao?":</em> "Có cần chạy Design-Level EventStorming cho mọi ngữ cảnh tìm thấy trên tường không?" → Không — chỉ đổ công làm Process &amp; Design Level cho các Miền con Cốt lõi; miền Chung và miền Hỗ trợ mỏng chỉ cần mức nhẹ.<br>
  <em>Lỗi hay gặp:</em> Để kỹ sư lao lên tường vẽ hộp microservice ngay lúc chuyên gia nghiệp vụ còn chưa kể xong dòng thời gian thật.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Thêm một Điểm nóng đỏ và Chính sách mới vào LabFlow:</strong> Mở <code>chay/swarch-6-5-eventstorming/workshop/labflow-eventstorming-board.json</code>. Thêm Policy mới <code>POL-5</code> lắng nghe <code>EVT-5</code> (<code>EquipmentQuarantined</code>) để phát Command mới <code>NotifyLabSafetyOfficer</code> sinh ra sự kiện quá khứ <code>SafetyOfficerNotified</code>, đồng thời thêm Hotspot <code>HOT-4</code> với <code>severity: "HIGH"</code>, <code>owner: ""</code> và <code>status: "OPEN"</code>.</li>
  <li><strong>Xem bộ kiểm toán CI bắt tại trận Hotspot vô chủ:</strong> Chạy <code>node chay/swarch-6-5-eventstorming/03-eventstorming-board-auditor.ts</code> và kiểm chứng kết quả lật sang <code>Verdict: FAIL</code> với hai lỗi <code>HOTSPOT_UNOWNED</code> và <code>HOTSPOT_UNRESOLVED_BEFORE_SPRINT</code> trên <code>HOT-4</code>. Sau đó gán <code>owner: "Safety Officer"</code> và đổi <code>status: "RESOLVED"</code> để bảng xanh lại <code>Verdict: PASS | violations=0</code>.</li>
  <li><strong>Nối thêm bước vào câu chuyện Domain Storytelling và kiểm độ phủ:</strong> Thêm bước <code>#8</code> vào <code>chay/swarch-6-5-eventstorming/workshop/labflow-domain-story.json</code> khớp với <code>NotifyLabSafetyOfficer</code> / <code>SafetyOfficerNotified</code>, rồi chạy <code>node chay/swarch-6-5-eventstorming/02-domain-story-to-eventstorming.ts</code> để xác nhận <code>coverage=100% | commands=8/8 | events=8/8</code>.</li>
  <li><strong>Chạy lại toàn bộ bộ fitness test:</strong> Chạy <code>node --test chay/swarch-6-5-eventstorming/04-eventstorming-fitness.test.ts</code> và xác nhận toàn bộ 6 bài test đều xanh (hoặc viết thêm test thứ 7 kiểm riêng <code>POL-5</code> của bạn).</li>
</ol>
<p><strong>Đạt khi:</strong> <code>03-eventstorming-board-auditor.ts</code> bắt đúng lỗi <code>HOT-4</code> bạn cài vào rồi đạt <code>violations=0</code> sau khi sửa, <code>02-domain-story-to-eventstorming.ts</code> báo <code>coverage=100%</code> trên 8/8 bước, và <code>node --test chay/swarch-6-5-eventstorming/04-eventstorming-fitness.test.ts</code> kết thúc với <code>fail 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">EventStorming (Bão sự kiện)</span><span class="v">Kỹ thuật workshop cộng tác (Alberto Brandolini, ~2013) dùng thẻ giấy nhớ mã màu dọc theo dòng thời gian để khám phá miền nghiệp vụ phức tạp.</span></div>
  <div class="kv"><span class="k">Big Picture / Process / Design Level (Toàn cảnh / Quy trình / Thiết kế)</span><span class="v">Ba cấp độ phóng to tuần tự của EventStorming: bức tranh cả doanh nghiệp, chi tiết một luồng nghiệp vụ và bất biến Aggregate cho phần mềm.</span></div>
  <div class="kv"><span class="k">Domain Event — Thẻ cam (Sự kiện miền)</span><span class="v">Sự thật nghiệp vụ bất biến viết ở thì quá khứ (vd. <code>EquipmentQuarantined</code>) mà chuyên gia nghiệp vụ quan tâm.</span></div>
  <div class="kv"><span class="k">Command — Thẻ xanh dương (Lệnh)</span><span class="v">Yêu cầu hoặc ý định ở dạng mệnh lệnh do Actor, Policy hay Timer phát ra và có thể bị Aggregate từ chối.</span></div>
  <div class="kv"><span class="k">Policy — Thẻ tím (Chính sách phản ứng)</span><span class="v">Quy tắc nghiệp vụ dạng "Mỗi khi [Sự kiện] xảy ra thì phát [Lệnh]", nối liền các bước bên trong hoặc xuyên qua ranh giới ngữ cảnh.</span></div>
  <div class="kv"><span class="k">Hotspot — Thẻ đỏ (Điểm nóng)</span><span class="v">Dấu cảnh báo trực quan cho câu hỏi chưa có lời giải, tranh cãi giữa các bên, rủi ro chạy song song hoặc nút thắt phát hiện lúc workshop.</span></div>
  <div class="kv"><span class="k">Pivotal Event (Sự kiện bản lề)</span><span class="v">Sự kiện miền mang tính bước ngoặt chuyển giai đoạn nghiệp vụ — thường là vị trí đặt đường chia Bounded Context.</span></div>
  <div class="kv"><span class="k">Domain Storytelling (Kể chuyện miền bằng hình)</span><span class="v">Kỹ thuật mô hình hoá bằng hình (Hofer &amp; Schwentner) ghi lại kịch bản nghiệp vụ cụ thể thành chuỗi câu đánh số Tác nhân → Động từ → Đối tượng công việc.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>EventStorming</strong> thay thế bản đặc tả Word 50 trang bị động bằng bức tường dòng thời gian chung qua 3 cấp độ: <strong>Big Picture</strong> (toàn cảnh &amp; đường cắt), <strong>Process Level</strong> (Lệnh, Actor, Policy, Read Model) và <strong>Design Level</strong> (Aggregate &amp; bất biến — chỉ làm cho luồng Core).</li>
  <li>Giữ chặt ngữ pháp thẻ màu của Brandolini: <strong>Cam</strong> sự thật quá khứ, <strong>Xanh dương</strong> ý định mệnh lệnh, <strong>Tím</strong> Policy phản ứng (<em>Mỗi khi X thì Y</em>), <strong>Xanh lá</strong> Read Model, <strong>Vàng lớn</strong> Aggregate giữ bất biến và <strong>Đỏ</strong> Hotspot phanh phui rủi ro.</li>
  <li>Ghép <strong>Domain Storytelling</strong> (truyện kể đánh số Tác nhân → Động từ → Đối tượng) đi trước EventStorming khi làm với khách hàng không rành kỹ thuật, rồi kiểm độ phủ 1–1 (Demo 2).</li>
  <li>Tuyệt đối không chạy workshop chỉ vẽ "đường hạnh phúc": ép hỏi tình huống xấu nhất giữa các thẻ cam sẽ lôi ra Policy còn thiếu và bất biến Aggregate trước khi thành lỗ hổng an toàn (Demo 1) hay sự cố đua phát hành (<code>cuongthai.com</code> 19–20/08/2026).</li>
  <li>Tránh bẫy Nghĩa địa bảng trắng: lưu manifest vào Git, kiểm toán 6 luật tự động trong CI (Demo 3 &amp; Demo 4) và khoá đánh đổi quy trình trong <strong>ADR-0040</strong>.</li>
  <li>Tiếp theo ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-6-lab">Bài 6.6 (Lab chương 6 + Mốc dự án 6)</a>, bạn sẽ gom trọn Ngôn ngữ chung, Miền con, Bounded Context, Context Map và EventStorming thành một mốc DDD chiến lược hoàn chỉnh trước khi bước sang DDD chiến thuật ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Chương 7</a>.</li>
</ul>

<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">Trang chính thức EventStorming (Alberto Brandolini)</span><span class="lc-sub">Tài liệu gốc về ký hiệu thẻ màu, định dạng buổi workshop và hướng dẫn đi từ Big Picture tới Design Level.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/201701-event-driven.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">What Do You Mean by "Event-Driven"? (Martin Fowler)</span><span class="lc-sub">Nối các thẻ cam Domain Event khám phá trên tường sang bốn mẫu kiến trúc hướng sự kiện học sâu ở Chương 8.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (ADR Hub)</span><span class="lc-sub">Mẫu MADR chính thức để biến các Điểm nóng đỏ đã chốt và đánh đổi khám phá miền thành bản ghi sống trong Git như ADR-0040.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 (Simon Brown)</span><span class="lc-sub">Cho thấy kết quả khám phá hành vi từ EventStorming nuôi dưỡng các sơ đồ cấu trúc Context và Container ra sao.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Spring Modulith</span><span class="lc-sub">Tham chiếu chính thức để cài đặt các thẻ tím Policy xuyên ngữ cảnh trong modular monolith bằng @ApplicationModuleListener.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu chạy thẳng TypeScript và node:test được dùng cho bộ mô phỏng EventStorming và bộ kiểm toán bảng 6 luật trong CI.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.6 — 🧪 Lab 6 & 🛠 Milestone 6: Strategic DDD Boundaries, Fail-Closed ACL & EventStorming|||6.6 — 🧪 Lab 6 + 🛠 Mốc dự án 6: Ranh giới DDD chiến lược, ACL đóng lỗi & EventStorming",
      slug: "swarch-6-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab tổng hợp Chương 6: vượt 6 cổng DDD chiến lược (Ngôn ngữ chung, Miền con, Bounded Context, Context Map & ACL, EventStorming + ADR-0041, chạy thật Node.js/SQLite & OpenJDK 21) và hoàn thành Mốc dự án 6.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.6 · 🧪 Chapter Lab &amp; 🛠 Course Project Milestone 6</span>
<h2>Synthesize Strategic DDD: carve clean Bounded Contexts, guard a legacy badge system with a fail-closed ACL, and lock EventStorming traceability in CI</h2>
<p class="lead">Across Lessons 6.1–6.5 you built five Strategic Domain-Driven Design skills one by one. In this lab you combine all five on a brand-new LabFlow AI Phase-2 expansion — <strong>Overnight Lab Access &amp; Safety Clearance</strong> — turn six failing architecture gates from <code>0/6 RED</code> to <code>6/6 GREEN</code> on Node.js (<code>node:sqlite</code>) and OpenJDK 21, and ship <strong>Milestone 6</strong> for your own capstone topic.</p>

<div class="callout ok"><p>↪ Already covered elsewhere on the platform (not re-taught here): <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2</a> introduced the basic idea of DDD and Conway's Law; <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">Solo Team Project 5.2</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4</a> covered modular boundaries vs. splitting services; <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-3-3-seam">Legacy Code 3.3</a> showed class-level seams; <a href="/courses/api-design/learn?lessonSlug=api-4-1-thay-doi">API Design 4.1</a> and <a href="/courses/api-design/learn?lessonSlug=api-7-1-openapi">7.1</a> covered non-breaking contracts; <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-2-ba-po">Agile Teamwork 7.2</a> and <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-4-1-khoi-goi-yeu-cau">Solo Team Project 4.1</a> covered requirement interviews; and <a href="/courses/spring-boot/learn?lessonSlug=sb-moc-2">Spring Boot Milestone 2</a> introduced Java <code>record</code> and <code>sealed</code> types. This lab goes further by stitching all five Strategic DDD disciplines into one executable, CI-enforced multi-context slice.</p></div>

<h3>1. Real-world brief &amp; the six Chapter 6 gates to clear</h3>

<div class="callout ok">
  <p><strong>Quick Chapter 6 recap — map every concept back to its lesson before touching code:</strong></p>
  <table>
    <thead>
      <tr><th>Strategic DDD building block</th><th>Core rule to apply in Lab 6</th><th>Review lesson</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Ubiquitous Language &amp; Living Glossary</strong></td><td>One vocabulary per context, stored as JSON in Git, linted in CI to ban vague CRUD-speak (<code>PassManager</code>, <code>doPermit</code>, <code>isOk</code>) and enforce intention-revealing symbols.</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lesson 6.1</a> (<code>ADR-0036</code>)</td></tr>
      <tr><td><strong>Subdomain Portfolio</strong></td><td>Invest custom modeling in <strong>Core</strong>, keep <strong>Supporting</strong> thin (2–3 files), buy/adopt <strong>Generic</strong> behind a port + fail-closed sandbox.</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Lesson 6.2</a> (<code>ADR-0037</code>)</td></tr>
      <tr><td><strong>Bounded Contexts</strong></td><td>Logical semantic + data + team boundary (<strong>1 context = 1 owning team</strong>, dedicated DB table prefix, zero shared God Models) — separate from physical deployment (<code>BC != Microservice</code>).</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a> (<code>ADR-0038</code>)</td></tr>
      <tr><td><strong>Context Map, ACL &amp; OHS/PL</strong></td><td>Map honest Upstream/Downstream power; isolate any legacy Big Ball of Mud behind a fail-closed <strong>Anti-Corruption Layer (ACL)</strong>; expose shared data via versioned <strong>OHS + Published Language</strong> without leaking internal PII.</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4</a> (<code>ADR-0039</code>)</td></tr>
      <tr><td><strong>EventStorming &amp; Domain Storytelling</strong></td><td>Keep numbered Domain Stories and Design-Level EventStorming boards (past-tense Events, Actors, Commands, Aggregates, Policies, Pivotal Events, owned Hotspots) 100% synchronized in Git.</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Lesson 6.5</a> (<code>ADR-0040</code>)</td></tr>
    </tbody>
  </table>
</div>

<p><strong>Your real-world assignment:</strong> LabFlow AI is launching <strong>Phase 2 — Overnight Lab Access &amp; Safety Clearance</strong> so FPT University engineering teams building SWP391/SEP490 projects can stay in Robotics/Electronics labs after 21:00 safely. Everyday analogy: running an overnight university lab is like managing <strong>an airport security checkpoint connected to a fire alarm and a night-shift reception desk</strong> — security verifies boarding credentials through a strict customs desk (never trusting crumpled hand-written slips), requires a two-person buddy check before unlocking the gate, immediately revokes every active gate pass the instant the smoke alarm pulls the evacuation lock, and hands responders only the duty desk extension rather than the guard's personal home address.</p>

<p>Four Phase-2 capabilities must work together inside LabFlow AI's existing <code>labflow-modular-monolith</code> deployment unit, alongside one legacy campus system we do not control:</p>
<ol>
  <li><strong>OvernightAccess (Core Subdomain, <code>ov_</code> tables, <code>Team-Access</code>):</strong> Approves <code>OvernightAccessPermit</code> requests only for a valid <strong>BuddyPair</strong> (at least 2 distinct students — nobody works alone after 21:00) after verifying building door cards through a strict <strong>ACL</strong>. Must react to emergency smoke locks by revoking every active permit in the affected room.</li>
  <li><strong>EnvironmentalSafety (Core Subdomain, <code>env_</code> tables, <code>Team-Safety</code>):</strong> Records simulated smoke/gas readings (<code>smokePpm</code> field) in <code>env_room_states</code>. When the reading exceeds the illustrative threshold of <code>150</code> (labeled <code>150 ppm</code> in this simulated scenario — an illustrative learning threshold, not a fire-safety standard; real optical smoke detectors measure <code>% obscuration/m</code> while <code>ppm</code> applies to gases such as CO), flips the room to <code>EVACUATION_LOCK</code> and emits the Pivotal Event <code>EvacuationLockActivated</code> (<code>labflow.safety-events.v1</code>).</li>
  <li><strong>FacilityRoster (Supporting Subdomain, <code>roster_</code> tables, <code>Team-CampusOps</code>):</strong> Thin 2-file lookup module exposing an <strong>Open Host Service + Published Language</strong> (<code>labflow.duty-roster.v1</code>) with only <code>displayName</code>, <code>campusDeskExtension</code>, and <code>shiftWindow</code> — never exposing <code>private_mobile_phone</code> or <code>home_address</code>.</li>
  <li><strong>CampusSmsAlert (Generic Subdomain, <code>sms_</code> tables, <code>Team-Platform</code>):</strong> Wraps external SMS delivery behind <code>SmsAlertPort</code> and defaults to a fail-closed <code>SandboxSmsAdapter</code> outside <code>prod</code> so local dev/test never fires real paid SMS alerts.</li>
  <li><strong>LegacyBuildingBadgeSystem (External Big Ball of Mud):</strong> The university's old door-card system emits raw pipe-delimited strings (<code>BADGE_ID|TRANG_THAI_THE|MA_KHU_VUC|GIO_HET_HAN</code>) such as <code>CARD-904|HIEU_LUC|KHU_A,KHU_LAB_DEM|23:59</code>. It also has retired zone names that partially overlap active ones (<code>KHU_A,KHU_LAB_DEM_CU</code> on <code>CARD-913</code>), occasionally returns malformed zone metadata (<code>KHU_A;NOTE=ok,KHU_LAB_DEM</code> on <code>CARD-912</code>), or introduces unannounced status codes whose meaning is unknown (e.g., <code>MA_LA_08</code> on <code>CARD-915</code>).</li>
</ol>

<p><strong>What if we ignore Strategic DDD here?</strong> If a hurried developer drops all four capabilities into one shared <code>GenericPass</code> table, parses the legacy badge string with <code>zones.includes('KHU_LAB_DEM')</code>, shares <code>OvernightAccess</code> across two teams, and leaves the EventStorming hotspots unowned on a whiteboard, then a solo student carrying a retired-zone card (<code>KHU_LAB_DEM_CU</code>) or an unknown status code (<code>MA_LA_08</code>) slips into an unmonitored lab at 23:00, a smoke alarm fails to revoke active passes cleanly, and test runs blast live SMS messages to the guard's personal phone.</p>

<div class="callout ok">
  <p><strong>Plain-language cheat sheet — one sentence per gate (no jargon required):</strong></p>
  <ul>
    <li><strong>Gate G1 = Shared team dictionary:</strong> every business concept uses the exact same clear name in docs and code (no vague CRUD names like <code>PassManager</code> or <code>isOk</code>).</li>
    <li><strong>Gate G2 = Smart engineering budget:</strong> build custom code for Core differentiators, keep Supporting lookup thin, and put Generic SMS behind a safe sandbox.</li>
    <li><strong>Gate G3 = Solid walls between departments:</strong> one owning team and one table prefix per context — no bloated shared God Model and no peeking into another context's <code>internal/</code> folder or SQL tables.</li>
    <li><strong>Gate G4 = Strict filter glass at the doorway:</strong> dirty legacy strings go in, clean domain objects come out — unexpected data <strong>fails closed</strong> (blocks immediately) instead of being accepted blindly (<strong>Conformist</strong> = copying upstream's messy model as-is), and shared data leaves through a versioned public counter (<strong>OHS + Published Language</strong>) with private fields stripped.</li>
    <li><strong>Gate G5 = Living timeline in Git:</strong> every step of the business story matches past-tense events, <strong>Pivotal Events</strong> mark handoffs between contexts, every open question (<strong>Hotspot</strong>) has an owner, and the architectural decision is logged in an ADR.</li>
    <li><strong>Gate G6 = Live execution proof:</strong> all five walls are proven by real SQLite runs and automated tests that go green when valid and fail CI when violated.</li>
  </ul>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate G1 (6.1)</span><span class="lz-t">Living Glossary &amp; Language</span><span class="lz-d">Require &gt;= 5 linked bilingual terms in <code>overnight-glossary.json</code>; ban <code>GenericPass</code>, <code>PassManager</code>, <code>doPermit</code>, <code>updatePassStatus</code>, <code>isOk</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate G2 (6.2)</span><span class="lz-t">Subdomain Investment</span><span class="lz-d">Fix <code>campus-sms-alert</code> from CORE to GENERIC, strip vendor SDK from Core, shrink <code>facility-roster</code> to &lt;= 3 files, enforce <code>SandboxSmsAdapter</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate G3 (6.3)</span><span class="lz-t">Bounded Context Walls</span><span class="lz-d">Enforce 1 owning team per manifest, remove <code>shared/god-pass-model.ts</code>, ban <code>/internal/</code> imports and cross-prefix SQL queries.</span></div>
  <div class="lz-step"><span class="lz-k">Gate G4 (6.4)</span><span class="lz-t">Context Map &amp; Fail-Closed ACL</span><span class="lz-d">Replace <code>CONFORMIST</code> to legacy with <code>ACL</code>, isolate legacy facade to <code>acl/</code>, ban <code>.includes()</code> parsing, version OHS <code>labflow.duty-roster.v1</code> with zero PII leak.</span></div>
  <div class="lz-step"><span class="lz-k">Gate G5 (6.5)</span><span class="lz-t">EventStorming &amp; ADR-0041</span><span class="lz-d">Fix past-tense events, actors, aggregates, policies, owned hotspots, 6/6 Domain Story coverage, and commit <code>ADR-0041</code> (MADR 4.0 + 2 course extensions).</span></div>
  <div class="lz-step"><span class="lz-k">Gate G6 (E2E)</span><span class="lz-t">Live SQLite &amp; CI Proof</span><span class="lz-d">Prove BuddyPair guard, 5-record ACL matrix, OHS PII stripping, <code>EvacuationLockActivated</code> policy chain, fail-closed SMS sandbox, and non-zero CI exit code.</span></div>
</div>

<div class="note-ct">
  <p><strong>Real-world grounding from <code>cuongthai.com</code> (facts from our operations log):</strong></p>
  <ul>
    <li><strong>Why Gate G2 &amp; G6 enforce a fail-closed SMS sandbox:</strong> On <strong>10/10/2026</strong>, local dev/test runs on <code>cuongthai.com</code> accidentally used live Cloudflare R2 and email credentials — leaving 98 test files in the production bucket and sending real report emails that bounced to fake addresses. The permanent fix was a mandatory fail-closed sandbox outside production, exactly like <code>SandboxSmsAdapter</code> + <code>SandboxGuardError</code> here.</li>
    <li><strong>Why Gate G3 keeps four logical Bounded Contexts inside one <code>labflow-modular-monolith</code>:</strong> <code>cuongthai.com</code> serves learning/feeds, CT Work (with AI agent <code>lease + heartbeat</code> checked every 60 seconds), and an AI Gateway (model routed by task, 3-gateway failover with a 10-minute 401/403 circuit breaker, two-tier daily spend caps) from one Express + TypeScript container on a single 6 GB RAM VPS. Strong logical boundaries do not require separate microservices from day one.</li>
    <li><strong>Why Gate G4 puts a strict ACL in front of unpredictable upstreams:</strong> In <code>cuongthai.com</code>'s AI Gateway, one upstream model ignored <code>max_tokens</code> (returning dozens of times more tokens than allowed) and another returned "fake streams" where hundreds of chunks arrived in the same millisecond. Isolating upstream quirks behind one gateway contract prevented them from corrupting every feature module.</li>
  </ul>
</div>

<p><strong>Your six numbered deliverables:</strong></p>
<ol>
  <li>Copy <code>chay/swarch-6-6-lab/starter/</code> into your own working folder <code>chay/swarch-6-6-lab/my-fix/</code> (do not modify <code>solution/</code> or relax <code>lib/strategic-ddd-audit-core.ts</code>).</li>
  <li>Clear <strong>Gate G1</strong>: author <code>glossary/overnight-glossary.json</code> (&gt;= 5 linked bilingual terms) and refactor <code>overnight-access</code> away from <code>PassManager</code>/<code>GenericPass</code>/<code>doPermit</code>/<code>updatePassStatus</code>/<code>isOk</code> into intention-revealing domain symbols.</li>
  <li>Clear <strong>Gate G2</strong>: classify <code>campus-sms-alert</code> honestly as <code>GENERIC</code> in <code>portfolio/labflow-phase2-subdomains.json</code>, remove direct vendor SDK references from Core, shrink Supporting <code>facility-roster</code> from 6 bloated files to 2 thin files, and implement <code>SandboxSmsAdapter</code> + <code>SandboxGuardError</code>.</li>
  <li>Clear <strong>Gate G3</strong>: set single-team ownership + explicit <code>publicContracts</code> in every <code>context-manifest.json</code>, delete <code>src/shared/god-pass-model.ts</code>, eliminate <code>/internal/</code> cross-context imports and cross-prefix SQL.</li>
  <li>Clear <strong>Gate G4 &amp; G5</strong>: upgrade <code>REL-P2-01</code> to <code>ACL</code>, add <code>labflow.duty-roster.v1</code> to <code>REL-P2-03</code>, build strict fail-closed token/status parsing in <code>acl/legacy-badge-acl.ts</code>, align all 6 Domain Story steps with <code>overnight-eventstorming-board.json</code> (past-tense events, owned hotspots, Pivotal Events), and write <code>ADR-0041</code> (MADR 4.0 + two course extensions).</li>
  <li>Clear <strong>Gate G6</strong>: verify <code>01-audit-strategic-ddd-gate.ts my-fix --fail-on-error</code> exits <code>0</code> with <code>6/6 gates passed</code>, run the live runtime proof (<code>04-run-strategic-ddd-lab6.ts</code>), <code>node:test</code> suite (<code>02-lab6-verify.test.ts</code>), and OpenJDK 21 gate (<code>03-JavaChapter6StrategicDddGate.java</code>).</li>
</ol>

<h3>2. Starter codebase — run the audit to see all six Chapter 6 gates turn RED</h3>

<p>Before changing a single line, inspect the workspace map inside <code>chay/swarch-6-6-lab/</code>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>lib/strategic-ddd-audit-core.ts</code> &amp; <code>01-audit-strategic-ddd-gate.ts</code></div><div class="lz-nsub">Automated 6-gate Strategic DDD CI engine checking glossary, subdomain investment, context manifests/imports/SQL, context map/ACL/OHS, EventStorming/Domain Story/ADR-0041, and runtime module readiness.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>starter/</code> (broken baseline — 49 violations across 6/6 gates)</div><div class="lz-nsub">Contains the flawed Phase-2 draft: shared <code>god-pass-model.ts</code>, vague <code>PassManager</code>, NIH misclassification of SMS as CORE, 6-file bloated <code>facility-roster</code> leaking PII, Conformist <code>.includes()</code> badge check, and half-finished EventStorming draft.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>solution/</code> (reference target — 0 violations, 6/6 gates)</div><div class="lz-nsub">Clean 4-context Modular Monolith slice with <code>overnight-glossary.json</code>, <code>labflow-phase2-subdomains.json</code>, <code>labflow-phase2-context-map.json</code>, synchronized workshop JSONs, strict fail-closed ACL, isolated SQLite tables, and <code>ADR-0041</code> (MADR 4.0 + course extensions).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>04-run-strategic-ddd-lab6.ts</code> &amp; <code>02-lab6-verify.test.ts</code></div><div class="lz-nsub">Live <code>node:sqlite</code> runtime contrast (starter exploits vs. solution guards) plus 6 <code>node:test</code> automated checks verifying real CI exit code <code>1</code> on <code>starter</code> and <code>0</code> on <code>solution</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>03-JavaChapter6StrategicDddGate.java</code></div><div class="lz-nsub">Single-file OpenJDK 21 counterpart running static G1–G5 checks on <code>starter</code> vs. <code>solution</code> plus a Java 21 <code>sealed interface</code> + <code>record</code> exhaustive <code>switch</code> ACL &amp; Pivotal Event demo.</div></div></div>
</div>

<p>Run the Chapter 6 audit against <code>starter</code> first (measured on macOS arm64, Node v26.8.1; on Node 22 older than 22.18 add <code>--experimental-strip-types</code>):</p>

<pre><code class="language-bash">node chay/swarch-6-6-lab/01-audit-strategic-ddd-gate.ts starter</code></pre>

<div class="out">=== Chapter 6 Strategic DDD Gate Audit [starter] ===
[FAIL] G1 — Ubiquitous Language &amp; Living Glossary (6.1) (violations=13)
  - [G1-UL] UNDERPOPULATED_GLOSSARY @ glossary/overnight-glossary.json: Found 2 terms (need &gt;= 5)
  - [G1-UL] BANNED_SYNONYM_IN_CODE @ src/contexts/overnight-access/pass-manager.ts: Uses banned vague/CRUD term "GenericPass"
  - [G1-UL] BANNED_SYNONYM_IN_CODE @ src/contexts/overnight-access/pass-manager.ts: Uses banned vague/CRUD term "PassManager"
  - [G1-UL] MISSING_UBIQUITOUS_SYMBOL @ src/contexts/: Required domain symbol "OvernightAccessPermit" not found in contexts
…
[FAIL] G2 — Subdomain Portfolio &amp; Investment Guard (6.2) (violations=4)
  - [G2-SUB] NOT_INVENTED_HERE_MISCLASSIFICATION @ portfolio/labflow-phase2-subdomains.json: Subdomain "campus-sms-alert" has low differentiation (1) + HIGH offTheShelfFit yet marked CORE
  - [G2-SUB] CORE_VENDOR_LOCK_IN @ src/contexts/overnight-access/pass-manager.ts: Core subdomain directly references vendor SDK @vendor/sms-gateway
  - [G2-SUB] SUPPORTING_OVER_ENGINEERED @ src/contexts/facility-roster: Supporting subdomain has 6 .ts files (limit &lt;= 3)
  - [G2-SUB] GENERIC_MISSING_SANDBOX_GUARD @ src/contexts/campus-sms-alert: Generic SMS context missing fail-closed SandboxSmsAdapter / SandboxGuardError
[FAIL] G3 — Bounded Context Ownership &amp; Isolation (6.3) (violations=9)
  - [G3-BC] AMBIGUOUS_TEAM_OWNERSHIP @ src/contexts/overnight-access/context-manifest.json: Context "OvernightAccess" has 2 owner teams (must be exactly 1)
  - [G3-BC] SHARED_GOD_MODEL_EXISTS @ src/shared/god-pass-model.ts: Shared God Model file couples multiple bounded contexts
  - [G3-BC] CROSS_CONTEXT_INTERNAL_IMPORT @ src/contexts/overnight-access/pass-manager.ts: Imports another context internal/ folder directly instead of contracts/
  - [G3-BC] CROSS_CONTEXT_SQL_ACCESS @ src/contexts/overnight-access/pass-manager.ts: Accesses foreign DB table prefix "roster_*" inside context "overnight-access"
[FAIL] G4 — Context Map, Fail-Closed ACL &amp; OHS/PL (6.4) (violations=5)
  - [G4-MAP] CONFORMIST_TO_LEGACY_BBOM @ context-map/labflow-phase2-context-map.json: Relationship REL-P2-01 connects to legacy BBOM "legacy-building-badge" with "CONFORMIST" instead of ACL
  - [G4-MAP] OHS_WITHOUT_VERSIONED_PL @ context-map/labflow-phase2-context-map.json: Relationship REL-P2-03 uses OHS_PL without versioned publishedLanguageSchema
  - [G4-MAP] PASS_THROUGH_ACL_SUBSTRING_MATCH @ src/contexts/overnight-access/acl/naive-badge-adapter.ts: ACL uses unsafe substring match zones.includes("KHU_LAB_DEM") vulnerable to partial-match bypass (e.g. KHU_LAB_DEM_CU)
  - [G4-MAP] DIRECT_LEGACY_IMPORT_BYPASS @ src/contexts/overnight-access/pass-manager.ts: Core/non-ACL file imports legacy-badge-facade directly
  - [G4-MAP] OHS_PRIVATE_PII_LEAK @ src/contexts/facility-roster: FacilityRoster exposes internal private_mobile_phone field
[FAIL] G5 — EventStorming, Domain Story &amp; ADR-0041 (6.5) (violations=13)
  - [G5-ES] MISSING_PIVOTAL_EVENTS @ workshop/overnight-eventstorming-board.json: No pivotalEvents declared to anchor context boundaries
  - [G5-ES] NON_PAST_TENSE_EVENT @ workshop/overnight-eventstorming-board.json: Event "CheckBuddy" (EVT-1) is not named in past tense
  - [G5-ES] ORPHAN_COMMAND @ workshop/overnight-eventstorming-board.json: Command "RequestOvernightPermit" (CMD-1) has no triggering actorOrPolicy
  - [G5-ES] EXTERNAL_SYSTEM_AS_AGGREGATE @ workshop/overnight-eventstorming-board.json: Command "RecordSmokeHazard" targets external legacy system as an Aggregate
  - [G5-ES] UNOWNED_OR_OPEN_HOTSPOT @ workshop/overnight-eventstorming-board.json: Hotspot HOT-1 has no owner or remains OPEN (whiteboard graveyard)
  - [G5-ES] DOMAIN_STORY_GAP @ workshop/overnight-eventstorming-board.json: Domain Story step 2 (VerifyLegacyBadgeClearance -&gt; BadgeClearanceVerified) missing from EventStorming board
  - [G5-ES] MISSING_ADR_0041 @ docs/adr/20261206-labflow-strategic-ddd-overnight-access.md: ADR-0041 MADR file missing
[FAIL] G6 — Executable Context Modules &amp; E2E Readiness (violations=5)
  - [G6-RUN] MISSING_RUNTIME_MODULE @ src/contexts/overnight-access/domain/overnight-access-permit.ts: Required runtime bounded-context module missing
…
Summary: 0/6 gates passed | totalViolations=49</div>

<p>Look closely at the two starter files that cause the nastiest runtime defects — <code>starter/src/contexts/overnight-access/pass-manager.ts</code> and <code>starter/src/contexts/overnight-access/acl/naive-badge-adapter.ts</code>. To see <strong>which line breaks which gate</strong> inside <code>pass-manager.ts</code>: the <code>GenericPass</code> import and vague <code>PassManager</code>/<code>doPermit</code> names fail <strong>G1</strong> (and <strong>G3</strong> for the shared God Model), the <code>@vendor/sms-gateway</code> constant fails <strong>G2</strong> (vendor lock-in inside Core), the <code>/internal/</code> import and <code>FROM roster_officers</code> SQL fail <strong>G3</strong> (cross-context wall breach), and importing <code>legacy-badge-facade</code> directly plus selecting <code>private_mobile_phone</code> fail <strong>G4</strong> (ACL bypass &amp; PII leak):</p>

<pre><code class="language-typescript">// starter/src/contexts/overnight-access/pass-manager.ts (excerpt — broken on purpose)
import type { GenericPass } from '../../shared/god-pass-model.ts'; // G1 (banned term) + G3 (shared God Model)
import { fetchRawLegacyBadgeRecord } from '../../legacy/legacy-badge-facade.ts'; // G4 (direct legacy import outside acl/)
import { readInternalSmokePpm } from '../environmental-safety/internal/room-sensor-store.ts'; // G3 (cross-context /internal/ import)
import { checkBadgeNaive } from './acl/naive-badge-adapter.ts';

const VENDOR_SDK_MARKER = '@vendor/sms-gateway'; // G2 (Core locked to vendor SDK)

export class PassManager { // G1 (banned vague class name)
  doPermit(id: string, studentIds: string[], badgeId: string, roomCode: string): GenericPass { // G1 (banned doPermit) + G6 (no Buddy Pair check)
    const rawLine = fetchRawLegacyBadgeRecord(badgeId) ?? ''; // G4 (raw legacy string leaks into Core)
    const check = checkBadgeNaive(badgeId); // G4 (calls naive fail-open / substring adapter)
    const smokePpm = readInternalSmokePpm(roomCode); // G3 (reads foreign internal sensor store)
    const crossSql = 'SELECT private_mobile_phone FROM roster_officers WHERE room = ?'; // G3 (cross-prefix SQL) + G4 (private PII leak)
    return { id, studentIds, roomCode, status: check.allowed ? 1 : 0, smokePpm,
      dutyOfficerPrivatePhone: crossSql + VENDOR_SDK_MARKER, rawBadgeLine: rawLine };
  }
}</code></pre>

<pre><code class="language-typescript">// starter/src/contexts/overnight-access/acl/naive-badge-adapter.ts (broken fail-open &amp; substring logic)
export function checkBadgeNaive(badgeId: string): { allowed: boolean; reason: string } {
  const raw = fetchRawLegacyBadgeRecord(badgeId);
  if (!raw) return { allowed: false, reason: 'NOT_FOUND' };
  const parts = raw.split('|');
  const status = parts[1] ?? '';
  const zones = parts[2] ?? '';
  // BUG 1: Fail-open (silently allows unknown inputs) — only blocks TAM_KHOA_AN_NINH; unknown code MA_LA_08 slips through!
  if (status === 'TAM_KHOA_AN_NINH') return { allowed: false, reason: 'SUSPENDED' };
  // BUG 2: Partial substring match falsely allows retired zone "KHU_A,KHU_LAB_DEM_CU" (CARD-913)
  //        and fails to reject malformed record "KHU_A;NOTE=ok,KHU_LAB_DEM" (CARD-912)!
  if (zones.includes('KHU_LAB_DEM')) return { allowed: true, reason: 'OK_NAIVE' };
  return { allowed: false, reason: 'NO_ZONE' };
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Silencing the audit by loosening rules or faking JSON artifacts without fixing the code.</strong> Two classic mistakes happen under sprint pressure: (1) editing <code>lib/strategic-ddd-audit-core.ts</code> to turn off checks or using dynamic <code>import()</code> to hide forbidden cross-context imports (caught by <code>DYNAMIC_IMPORT_EVASION</code>), and (2) writing a polished <code>labflow-phase2-context-map.json</code> that claims <code>pattern: "ACL"</code> while core files still import <code>legacy-badge-facade.ts</code> directly. Strategic DDD artifacts only protect production when code and JSON contracts are cross-checked together on every pull request.</p></div>

<h3>3. Three-tier hints — read one level at a time only when stuck</h3>

<p>Attempt your own fix in <code>my-fix/</code> first. Read Tier 1 only if you lose direction, Tier 2 when you need exact structural contracts, and Tier 3 for runtime edge cases.</p>

<div class="callout ok">
  <p><strong>💡 Hint Tier 1 — Direction (where to look first):</strong></p>
  <ul>
    <li><strong>Start from the problem space and vocabulary (G1 + G2):</strong> Before touching SQLite, fix <code>overnight-glossary.json</code> and <code>labflow-phase2-subdomains.json</code>. Ask: "Is sending campus SMS a unique competitive advantage of LabFlow AI?" No — even though telecom delivery is technically complex, off-the-shelf providers solve it, so it is <strong>Generic</strong>.</li>
    <li><strong>Draw walls before writing handlers (G3 + G4):</strong> Give each of the four contexts a single owning team and an explicit <code>contracts/</code> folder. Anything outside <code>overnight-access/acl/</code> should never see a raw pipe string or Vietnamese legacy code like <code>HIEU_LUC</code>.</li>
    <li><strong>Trace the timeline end to end (G5):</strong> Walk through the 6 steps in <code>overnight-domain-story.json</code> one by one and verify each step has a matching Command, Aggregate, past-tense Domain Event, and (where cross-context reaction happens) Policy.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Hint Tier 2 — Exact contracts checked by <code>strategic-ddd-audit-core.ts</code>:</strong></p>
  <ul>
    <li><strong>G1:</strong> Put &gt;= 5 terms in <code>glossary/overnight-glossary.json</code> linking <code>OvernightAccessPermit</code>, <code>BuddyPair</code>, <code>requestOvernightPermit</code>, <code>revokeForEvacuation</code>, <code>EvacuationLockActivated</code>, and remove <code>GenericPass</code>, <code>PassManager</code>, <code>doPermit</code>, <code>updatePassStatus</code>, <code>isOk</code> from all context files.</li>
    <li><strong>G2:</strong> Change <code>campus-sms-alert</code> to <code>GENERIC</code>; keep <code>src/contexts/facility-roster/</code> to <code>&lt;= 3</code> <code>.ts</code> files (<code>contracts/duty-roster-v1.ts</code> + <code>roster-ohs-service.ts</code>); expose <code>SandboxSmsAdapter</code> + <code>SandboxGuardError</code> inside <code>campus-sms-alert/</code>.</li>
    <li><strong>G3 &amp; G4:</strong> Delete <code>src/shared/god-pass-model.ts</code>; give <code>overnight-access</code> sole owner <code>["Team-Access"]</code>; expose <code>contracts/safety-events.ts</code> from <code>environmental-safety</code> so <code>overnight-access</code> never imports <code>/internal/</code>; set <code>REL-P2-01</code> to <code>"ACL"</code> and add <code>"publishedLanguageSchema": "labflow.duty-roster.v1"</code> to <code>REL-P2-03</code>.</li>
    <li><strong>G5:</strong> Declare non-empty <code>pivotalEvents</code> (e.g., <code>OvernightPermitApproved</code>, <code>EvacuationLockActivated</code>), rename <code>CheckBuddy</code>/<code>LockRoom</code> to past tense, assign owners and resolved statuses to <code>HOT-1</code>/<code>HOT-2</code>, cover all 6 story steps, and add <code>docs/adr/20261206-labflow-strategic-ddd-overnight-access.md</code> following MADR 4.0 + two course extensions (<code>### Revisit Trigger</code>, <code>### When NOT to use</code> inside <code>## More Information</code>) with all 7 CI-checked headings (<code>Context and Problem Statement</code>, <code>Decision Drivers</code>, <code>Considered Options</code>, <code>Decision Outcome</code>, <code>Consequences</code>, <code>Revisit Trigger</code>, <code>When NOT to use</code>).</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>💡 Hint Tier 3 — Runtime security &amp; edge-case checklist (G6):</strong></p>
  <ul>
    <li><strong>Fail-closed ACL parsing (vs. fail-open — letting unknown inputs pass silently):</strong> Split the legacy record by <code>|</code> (require exactly 4 fields and matching <code>badgeId</code>). Allow status ONLY when <code>statusCode === 'HIEU_LUC'</code>; explicitly deny <code>TAM_KHOA_AN_NINH</code>; reject every other code with <code>REJECTED_BY_ACL</code> (<code>UNKNOWN_BADGE_STATUS:...</code>). Split zones by <code>,</code>, validate every single token against <code>/^[A-Z0-9_]+&#36;/</code> (rejecting malformed <code>CARD-912</code> fail-closed), and check exact array membership <code>tokens.includes('KHU_LAB_DEM')</code> so partial strings like <code>KHU_LAB_DEM_CU</code> (<code>CARD-913</code>) are denied.</li>
    <li><strong>BuddyPair deduplication:</strong> Deduplicate student IDs before checking <code>unique.length &gt;= 2</code> so passing <code>['SE180501', 'SE180501']</code> cannot bypass the two-person rule!</li>
    <li><strong>Cross-context boundary parity:</strong> Pass <code>EvacuationLockActivated</code> through <code>JSON.parse(JSON.stringify(pivotalEvent))</code> before handing it to <code>handleEvacuationLockActivated</code> to prove your contract carries zero live class instances or DB handles — keeping future extraction cheap without paying microservice costs today.</li>
  </ul>
</div>

<p><strong>Attacker &amp; incident corner (simulated on LabFlow Phase 2 — three real defect &amp; exploit classes your solution closes):</strong></p>
<ul>
  <li><strong>1. Partial substring false-match, malformed records &amp; fail-open status drift (<code>CARD-913</code>, <code>CARD-912</code> &amp; <code>CARD-915</code>):</strong> When an upstream legacy system stores comma-separated zones in a flat string, calling <code>zones.includes('KHU_LAB_DEM')</code> on a card with retired zone <code>KHU_A,KHU_LAB_DEM_CU</code> (<code>CARD-913</code>) causes a genuine wrong-zone privilege escalation because <code>'KHU_LAB_DEM'</code> is a substring of <code>'KHU_LAB_DEM_CU'</code>. Separately, a corrupted record like <code>KHU_A;NOTE=ok,KHU_LAB_DEM</code> (<code>CARD-912</code>) actually carries the token <code>KHU_LAB_DEM</code>, so it is not a privilege escalation by itself — yet a fail-closed ACL must still reject malformed payloads (<code>MALFORMED_ZONE_TOKEN</code>) rather than trusting broken upstream records. Finally, when campus IT introduces a new unannounced status code (e.g., <code>MA_LA_08</code>, meaning unknown) on <code>CARD-915</code>, a blocklist (<code>if (status === 'TAM_KHOA_AN_NINH')</code>) <strong>fails open</strong> and unlocks the lab door. Splitting by delimiter, enforcing a strict token allowlist regex, checking exact token equality, and matching status exhaustively closes all three holes.</li>
  <li><strong>2. Broken business logic via BuddyPair bypass &amp; CRUD backdoor:</strong> Calling <code>doPermit</code> with one student or calling <code>updatePassStatus(id, 1)</code> after an evacuation lock bypasses physical lab safety policies. Modeling <code>OvernightAccessPermit</code> with intention-revealing constructors (<code>createBuddyPair</code>) and transitions (<code>revokeForEvacuation</code>) eliminates raw status setters.</li>
  <li><strong>3. Sensitive PII over-exposure &amp; unguarded side effects:</strong> Returning <code>{ ...row }</code> from <code>FacilityRoster</code> leaks <code>private_mobile_phone</code> and <code>home_address</code> to every downstream consumer, while calling <code>sendRawSms</code> without an environment guard turns automated tests into live SMS spam. An explicit OHS DTO projection (<code>DutyOfficerPublicView</code>) plus a fail-closed <code>SandboxSmsAdapter</code> stops both leaks.</li>
</ul>

<h3>4. Grading rubric (10 points total)</h3>

<table>
  <thead>
    <tr><th>Criterion (Gate)</th><th>Max pts</th><th>Full marks</th><th>Partial marks</th><th>0 pts</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Ubiquitous Language &amp; Living Glossary (G1)</strong></td><td>1.5</td><td>&gt;= 5 linked bilingual terms; 0 banned synonyms; all core domain symbols present in code.</td><td>Glossary populated but 1–2 vague names remain in handlers.</td><td><code>PassManager</code>/<code>GenericPass</code> still used or glossary missing.</td></tr>
    <tr><td><strong>2. Subdomain Portfolio &amp; Investment (G2)</strong></td><td>1.5</td><td>SMS fixed to GENERIC; 0 vendor imports in Core; <code>facility-roster</code> &lt;= 3 files; fail-closed <code>SandboxSmsAdapter</code> working.</td><td>Portfolio JSON fixed but code still leaks vendor SDK or bloated Supporting files.</td><td>NIH trap or missing sandbox guard remains.</td></tr>
    <tr><td><strong>3. Bounded Context Isolation (G3)</strong></td><td>2.0</td><td>All 4 manifests have 1 owning team + <code>publicContracts</code>; 0 God Model; 0 <code>/internal/</code> imports; 0 cross-prefix SQL; separate <code>ov_</code>/<code>env_</code> SQLite tables.</td><td>Manifests fixed but 1 cross-context import or shared model lingers.</td><td>Shared <code>GenericPass</code> or dual-team ownership remains.</td></tr>
    <tr><td><strong>4. Context Map, ACL &amp; OHS/PL (G4)</strong></td><td>2.0</td><td><code>REL-P2-01</code> uses <code>ACL</code>; legacy facade isolated inside <code>acl/</code>; <code>CARD-904/909/912/913/915</code> handled strictly (partial match <code>CARD-913</code> denied, malformed <code>CARD-912</code> &amp; unknown <code>CARD-915</code> rejected fail-closed); OHS <code>labflow.duty-roster.v1</code> leaks 0 PII.</td><td>Map JSON fixed but ACL still uses substring match or leaks 1 field.</td><td>Still <code>CONFORMIST</code> or fail-open on unknown code <code>MA_LA_08</code>.</td></tr>
    <tr><td><strong>5. EventStorming, Domain Story &amp; ADR-0041 (G5)</strong></td><td>1.5</td><td>6/6 story steps covered; past-tense events; Pivotal Events declared; all hotspots owned/resolved; <code>ADR-0041</code> follows MADR 4.0 + 2 course extensions (all 7 CI-checked headings).</td><td>Board fixed but <code>ADR-0041</code> misses Revisit Trigger / When NOT to use.</td><td>Present-tense events, open hotspots, or missing ADR.</td></tr>
    <tr><td><strong>6. Live E2E Runtime &amp; CI Proof (G6)</strong></td><td>1.5</td><td><code>01-audit</code> passes <code>6/6</code>, <code>04-run</code> proves full safety flow, <code>02-lab6-verify</code> passes <code>6/6</code> (incl. exit code <code>1</code> on starter), OpenJDK 21 passes <code>0 violations</code>.</td><td>Audit green but runtime or Java 21 check skipped/incomplete.</td><td>Tests fail or audit was tampered with.</td></tr>
  </tbody>
</table>

<h3>5. Spring Boot &amp; Java 21 counterpart (real OpenJDK 21 run + illustrative Spring Modulith / ArchUnit)</h3>

<p>Because you specialize in Node.js while also studying Java/Spring Boot, every Strategic DDD gate maps cleanly onto Java 21 and Spring Boot 3.x:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ubiquitous Language &amp; ACL (6.1 &amp; 6.4)</span><span class="lz-v">Node.js discriminated unions + <code>translateLegacyBadgeRecord</code> ↔ Java 21 <code>sealed interface BadgeAclResult</code> + <code>record</code> + exhaustive pattern-matching <code>switch</code> (compiler forces handling <code>BadgeRejectedByAcl</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Bounded Contexts (6.3)</span><span class="lz-v">Node.js <code>context-manifest.json</code> + <code>contracts/</code> ↔ Spring Modulith <code>@ApplicationModule(allowedDependencies = ...)</code> + <code>@NamedInterface("duty-roster-v1")</code> verified by <code>ApplicationModules.of(...).verify()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Generic Sandbox Guard (6.2)</span><span class="lz-v">Node.js <code>createSmsAlertPort(env, ...)</code> + <code>SandboxGuardError</code> ↔ Spring Boot <code>@Profile("!prod")</code> binding <code>SandboxSmsAdapter</code> by default and <code>@Profile("prod")</code> for the real vendor gateway.</span></div>
  <div class="lz-layer"><span class="lz-k">EventStorming Policy (6.5)</span><span class="lz-v">Node.js <code>EvacuationLockActivated</code> → <code>handleEvacuationLockActivated</code> ↔ Spring Modulith <code>@ApplicationModuleListener</code> reacting asynchronously to published domain events across modules.</span></div>
</div>

<p><strong>Run the real OpenJDK 21 single-file gate right now</strong> (executed directly on the authoring machine with OpenJDK 21.0.9 — checks static G1–G5 rules on <code>starter</code> vs. <code>solution</code> and runs the Java 21 <code>sealed interface</code> Fail-Closed Badge ACL &amp; Pivotal Event demo; G6 SQLite E2E runs in Node.js):</p>

<pre><code class="language-bash">/opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home/bin/java chay/swarch-6-6-lab/03-JavaChapter6StrategicDddGate.java</code></pre>

<div class="out">=== Java 21 Static Chapter 6 Gate [starter] (checks G1-G5; G6 runs in Node.js) ===
verdict=FAIL violations=14
  - [G4-MAP] PASS_THROUGH_ACL_SUBSTRING_MATCH: src/contexts/overnight-access/acl/naive-badge-adapter.ts
  - [G1-UL] BANNED_SYNONYM: src/contexts/overnight-access/pass-manager.ts uses GenericPass
  - [G1-UL] BANNED_SYNONYM: src/contexts/overnight-access/pass-manager.ts uses PassManager
  - [G1-UL] BANNED_SYNONYM: src/contexts/overnight-access/pass-manager.ts uses doPermit
  - [G1-UL] BANNED_SYNONYM: src/contexts/overnight-access/pass-manager.ts uses updatePassStatus
  - [G2-SUB] CORE_VENDOR_LOCK_IN: src/contexts/overnight-access/pass-manager.ts
  - [G3-BC] SHARED_GOD_MODEL_IMPORT: src/contexts/overnight-access/pass-manager.ts
  - [G3-BC] CROSS_CONTEXT_INTERNAL_IMPORT: src/contexts/overnight-access/pass-manager.ts
  - [G4-MAP] DIRECT_LEGACY_IMPORT_BYPASS: src/contexts/overnight-access/pass-manager.ts
  - [G2-SUB] SUPPORTING_OVER_ENGINEERED: facility-roster has 6 files
  - [G3-BC] AMBIGUOUS_TEAM_OWNERSHIP: overnight-access shared by 2 teams
  - [G4-MAP] CONFORMIST_TO_LEGACY_BBOM: labflow-phase2-context-map.json
  - [G5-ES] MISSING_ADR_0041: docs/adr/20261206-labflow-strategic-ddd-overnight-access.md
  - [G5-ES] MISSING_PIVOTAL_EVENTS: overnight-eventstorming-board.json
=== Java 21 Static Chapter 6 Gate [solution] (checks G1-G5; G6 runs in Node.js) ===
verdict=PASS violations=0
=== Java 21 Sealed-Interface Fail-Closed Badge ACL &amp; Policy Demo ===
  CARD-904 -&gt; ALLOWED (validUntil=23:59)
  CARD-909 -&gt; DENIED (BADGE_SUSPENDED)
  CARD-912 -&gt; REJECTED_BY_ACL (MALFORMED_ZONE_TOKEN)
  CARD-913 -&gt; DENIED (NO_OVERNIGHT_ZONE)
  CARD-915 -&gt; REJECTED_BY_ACL (UNKNOWN_BADGE_STATUS:MA_LA_08)
  PivotalEvent -&gt; schema=labflow.safety-events.v1 | room=LAB-B204 | smokePpm=420 =&gt; RevokeOvernightPermit(LAB-B204)</div>

<p><strong>Optional further reading (not required for submission, and NOT compiled or executed in this lesson) — illustrative Spring Boot 3.x + Spring Modulith + ArchUnit wiring:</strong> If you come primarily from Node.js, map each Java annotation directly to the folder conventions you just built: <code>@NamedInterface("duty-roster-v1")</code> marks a package as a public <code>contracts/</code> surface that other modules may import, while <code>@ApplicationModule(allowedDependencies = ...)</code> acts like <code>context-manifest.json</code> by listing the only upstream modules this module may depend on. The <code>module::interface</code> syntax (for example <code>"facilityroster::duty-roster-v1"</code>) means "may call only the named public interface <code>duty-roster-v1</code> inside module <code>facilityroster</code>, never its internal packages". Note also that with <code>archunit-junit5</code>, an <code>@ArchTest</code> rule only executes inside its own class annotated with <code>@AnalyzeClasses(packages = "com.labflow")</code>, so it must be separated from the plain JUnit 5 <code>@Test</code> class used for Spring Modulith (this entire block is uncompiled illustration here because the authoring environment has no Maven/Gradle project with Spring Modulith or ArchUnit; equivalent static checks and fail-closed ACL ran live in Node.js and OpenJDK 21 above):</p>

<pre><code class="language-java">// Illustrative Spring Boot 3.x + Spring Modulith + ArchUnit counterpart (NOT compiled or executed in sandbox)
// 1. Named OHS + Published Language interface inside facilityroster/contracts/package-info.java
@org.springframework.modulith.NamedInterface("duty-roster-v1")
package com.labflow.facilityroster.contracts;

// 2. Explicit allowed dependencies for OvernightAccess (no access to EnvironmentalSafety internal!)
@org.springframework.modulith.ApplicationModule(
    allowedDependencies = {
        "environmentalsafety::safety-events-v1",
        "facilityroster::duty-roster-v1",
        "campussmsalert::sms-alert-v1"
    }
)
package com.labflow.overnightaccess;

// 3. Policy listener reacting to Pivotal Event EvacuationLockActivated across modules
@Component
class RevokePermitsOnEvacuationPolicy {
    @ApplicationModuleListener
    void on(EvacuationLockActivated event) {
        overnightPermitUseCase.revokeAllApprovedInRoom(event.roomCode(), event.smokePpm());
    }
}

// 4a. Spring Modulith JUnit 5 test verifying Bounded Context walls automatically
class Chapter6ModulithBoundaryTest {
    @Test
    void verifyModulithBoundaries() {
        ApplicationModules.of(LabFlowApplication.class).verify();
    }
}

// 4b. ArchUnit JUnit 5 test (must be a separate class with @AnalyzeClasses; requires archunit-junit5)
@AnalyzeClasses(packages = "com.labflow")
class Chapter6LegacyAclArchTest {
    @ArchTest
    static final ArchRule legacy_badge_facade_stays_inside_acl =
        noClasses().that().resideOutsideOfPackage("..overnightaccess.acl..")
            .should().dependOnClassesThat().resideInAPackage("..legacy.badge..")
            .because("Only the fail-closed ACL may touch LegacyBuildingBadgeSystem");
}</code></pre>

<h3>6. 🛠 Milestone 6: Deliver the Strategic DDD Blueprint &amp; Living Artifacts for your Capstone</h3>

<p>Now apply all of Chapter 6 to the <strong>capstone topic you registered in Lesson <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a></strong> (connecting directly with your <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-6-lab">Milestone 5</a> Selective Hexagonal core). Milestone 6 turns fuzzy requirements into five version-controlled Strategic DDD artifacts that you can defend directly in an SWP391/SEP490 thesis review or backend interview:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Living Glossary (6.1)</span><span class="lz-v">Commit <code>glossary/&lt;core-context&gt;-glossary.json</code> with &gt;= 5 bilingual domain terms, invariants, required <code>codeSymbols</code>, and <code>bannedSynonyms</code> checked in CI.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Subdomain Portfolio (6.2)</span><span class="lz-v">Classify every subdomain of your capstone into Core / Supporting / Generic on the 2-axis chart (Differentiation × Complexity + Off-the-shelf Fit) and match investment tiers to Milestone 5.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Bounded Context Manifests (6.3)</span><span class="lz-v">Define 3–5 logical Bounded Contexts inside your Modular Monolith (1 owning team per context, dedicated DB table prefix, explicit <code>contracts/</code>, zero shared God Models).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Context Map + Fail-Closed ACL (6.4)</span><span class="lz-v">Commit <code>context-map/&lt;project&gt;-context-map.json</code> with honest U/D relationships, wrap at least one external/legacy system behind a fail-closed ACL, and version one OHS + Published Language contract.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Domain Story + EventStorming + ADR (6.5)</span><span class="lz-v">Commit one 5–7 step Domain Story JSON, one synchronized Design-Level EventStorming JSON (with Pivotal Events and owned Hotspots), and your Strategic DDD ADR (MADR 4.0 + two course extensions: <code>Revisit Trigger</code> and <code>When NOT to use</code> under <code>More Information</code>), then tag <code>milestone-6</code>.</span></div>
</div>

<p><strong>What Milestone 6 looks like for each suggested capstone topic from Lesson 0.8:</strong></p>

<table>
  <thead>
    <tr><th>Registered topic</th><th>Ambiguous term split across BCs</th><th>Core vs. Generic highlight</th><th>External/Legacy ACL + Pivotal Event</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI (Default)</strong></td><td><code>Pass</code> → <code>OvernightAccessPermit</code> (OvernightAccess) vs. <code>RoomSafetyState</code> (EnvironmentalSafety) vs. <code>DutyOfficerPublicView</code> (FacilityRoster).</td><td>Core: OvernightAccess, EnvironmentalSafety · Supporting: FacilityRoster · Generic: CampusSmsAlert (sandbox).</td><td>ACL for <code>LegacyBuildingBadgeSystem</code> · Pivotal Event: <code>EvacuationLockActivated</code>.</td></tr>
    <tr><td><strong>2. CT-Ticket (Event Ticketing)</strong></td><td><code>Ticket</code> → <code>SeatReservation</code> (Checkout) vs. <code>GateBarcodePass</code> (CheckIn) vs. <code>RefundableLineItem</code> (Settlement).</td><td>Core: SeatInventory &amp; Checkout · Supporting: EventCatalog (OHS v1) · Generic: Payment/Email (sandbox).</td><td>ACL for legacy VNPay/MoMo webhook codes · Pivotal Event: <code>OrderPaidAndSeatsCommitted</code>.</td></tr>
    <tr><td><strong>3. MediQueue (Clinic Booking)</strong></td><td><code>Visit</code> → <code>AppointmentSlot</code> (Scheduling) vs. <code>TriageEncounter</code> (ClinicalQueue) vs. <code>InsuranceClaim</code> (Billing).</td><td>Core: Triage &amp; Scheduling · Supporting: ClinicDirectory (OHS v1) · Generic: SMS Reminder (sandbox).</td><td>ACL for legacy hospital HIS/BHXH code tables · Pivotal Event: <code>EmergencyTriageEscalated</code>.</td></tr>
    <tr><td><strong>4. FreshRoute (Cold-Chain Delivery)</strong></td><td><code>Shipment</code> → <code>ColdDispatchOrder</code> (Dispatch) vs. <code>ThermalChainLog</code> (Telemetry) vs. <code>CarrierInvoice</code> (Billing).</td><td>Core: ColdDispatch &amp; ThermalSafety · Supporting: WarehouseDirectory (OHS v1) · Generic: Maps/SMS.</td><td>ACL for legacy ERP warehouse CSV feeds · Pivotal Event: <code>ThermalExcursionDetected</code>.</td></tr>
    <tr><td><strong>5. FPT-PeerTutor (1-on-1 Tutoring)</strong></td><td><code>Session</code> → <code>BookedLesson</code> (Scheduling) vs. <code>EscrowMilestone</code> (EscrowBilling) vs. <code>AttendanceRecord</code> (Quality).</td><td>Core: Matching &amp; Escrow · Supporting: SubjectTaxonomy (OHS v1) · Generic: VideoCall/Auth/Email.</td><td>ACL for university SSO/academic verification · Pivotal Event: <code>SessionDisputeOpened</code>.</td></tr>
    <tr><td><strong>6. Self-chosen topic</strong></td><td>Pick 1 overloaded business noun in your app and split it into 2–3 context-specific models.</td><td>Name at least 1 Core, 1 thin Supporting, and 1 Generic behind a fail-closed sandbox.</td><td>Protect 1 external API/legacy format with a fail-closed ACL and anchor 1 Pivotal Event.</td></tr>
  </tbody>
</table>

<p><strong>Ready-to-copy <code>ADR-0041</code> template (MADR 4.0 + two course extensions — <code>### Revisit Trigger</code> and <code>### When NOT to use</code> inside <code>## More Information</code>, matching all 7 headings checked by CI; standard MADR front-matter <code>status</code>, <code>date</code>, <code>decision-makers</code>, <code>consulted</code>, <code>informed</code> plus course tracking fields <code>id</code>, <code>related-adrs</code> — verbatim from <code>chay/swarch-6-6-lab/solution/docs/adr/20261206-labflow-strategic-ddd-overnight-access.md</code>):</strong></p>

<pre><code class="language-text">---
status: accepted
date: 2026-12-06
decision-makers: Team-Access Lead, Team-Safety Lead, LabFlow Architect
consulted: Team-CampusOps, Team-Platform, Campus Security Desk
informed: LabFlow Engineering Teams
id: 20261206-labflow-strategic-ddd-overnight-access
related-adrs: ADR-0036, ADR-0037, ADR-0038, ADR-0039, ADR-0040
---

# ADR-0041: Strategic DDD Boundaries, Fail-Closed Legacy Badge ACL, and EventStorming Governance for LabFlow AI Phase 2 (Overnight Lab Access)

## Context and Problem Statement
LabFlow AI is expanding into Phase 2 with an **Overnight Lab Access &amp; Safety Clearance** capability so student teams working on SWP391/SEP490 projects can stay in engineering labs after 21:00 safely. The expansion touches four distinct capabilities: approving overnight permits under a mandatory two-student Buddy Pair rule, monitoring lab smoke sensors (simulated threshold &#96;150 ppm&#96; for teaching, not a real fire-safety standard) to trigger emergency evacuation locks, publishing the building duty-officer shift roster, and sending emergency SMS alerts. It must also integrate with the university's existing &#96;LegacyBuildingBadgeSystem&#96; (&#96;BLDG_ACCESS_V1&#96;), which emits raw pipe-delimited Vietnamese records (&#96;CARD-904|HIEU_LUC|KHU_A,KHU_LAB_DEM|23:59&#96;). In the initial Phase-2 draft, the team reused a shared &#96;GenericPass&#96; God Model, misclassified SMS delivery as a &#96;CORE&#96; subdomain, assigned two teams to co-own &#96;OvernightAccess&#96;, connected as &#96;CONFORMIST&#96; to the legacy badge system using substring matching (&#96;.includes("KHU_LAB_DEM")&#96;), exposed personal officer phone numbers from a bloated 6-file &#96;FacilityRoster&#96;, and left EventStorming hotspots unowned and out of sync with the Domain Story.

## Decision Drivers
* Enforce one crisp Ubiquitous Language inside &#96;OvernightAccess&#96; (&#96;OvernightAccessPermit&#96;, &#96;BuddyPair&#96;, &#96;BadgeClearanceResult&#96;, &#96;EvacuationLockActivated&#96;) verified in CI via a Living Glossary.
* Concentrate engineering effort on the two Core Subdomains (&#96;OvernightAccess&#96; and &#96;EnvironmentalSafety&#96;), keep Supporting &#96;FacilityRoster&#96; thin (2 files + OHS/PL &#96;labflow.duty-roster.v1&#96;), and isolate Generic &#96;CampusSmsAlert&#96; behind a fail-closed &#96;SandboxSmsAdapter&#96;.
* Maintain strict Bounded Context isolation inside the existing &#96;labflow-modular-monolith&#96; deployment unit (one owning team per context, dedicated table prefixes &#96;ov_&#96;/&#96;env_&#96;/&#96;roster_&#96;/&#96;sms_&#96;, zero shared God Models, zero cross-context internal imports or SQL).
* Protect &#96;OvernightAccess&#96; from &#96;LegacyBuildingBadgeSystem&#96; contract drift — partial substring matches (&#96;KHU_A,KHU_LAB_DEM_CU&#96; on &#96;CARD-913&#96;), malformed records (&#96;KHU_A;NOTE=ok,KHU_LAB_DEM&#96; on &#96;CARD-912&#96;), and unannounced status codes (&#96;MA_LA_08&#96; on &#96;CARD-915&#96;) — with a fail-closed Anti-Corruption Layer (&#96;acl/&#96;).
* Keep &#96;overnight-domain-story.json&#96; and &#96;overnight-eventstorming-board.json&#96; 100% traceable in Git so workshop hotspots never rot into a whiteboard graveyard.

## Considered Options
* Option A: Single shared &#96;GenericPass&#96; model + Conformist parsing of &#96;LegacyBuildingBadgeSystem&#96; + custom in-house SMPP SMS stack
* Option B: Strategic DDD boundaries inside &#96;labflow-modular-monolith&#96; (4 single-owner Bounded Contexts, 2 Core / 1 Thin Supporting OHS+PL / 1 Generic Sandbox, fail-closed ACL for &#96;LegacyBuildingBadgeSystem&#96;, Living Glossary + EventStorming CI audit)
* Option C: Split the 4 Phase-2 contexts immediately into 4 separate microservices with separate Kubernetes deployments and Kafka brokers

## Decision Outcome
Chosen option: "Option B: Strategic DDD boundaries inside &#96;labflow-modular-monolith&#96; with fail-closed Legacy Badge ACL and automated CI governance", because it captures all Strategic DDD safety and clarity benefits (zero bypass on solo permits, partial zone-token matches, malformed records, or unknown badge codes; zero leaked private officer PII; clean &#96;EvacuationLockActivated&#96; policy propagation) without paying distributed-network operational overhead prematurely on our small student/engineering team.

### Consequences
* Good, because &#96;OvernightAccess&#96; deterministically denies partial-match retired zones (&#96;CARD-913&#96;), rejects malformed records (&#96;CARD-912&#96;) and unknown status codes (&#96;CARD-915&#96;) fail-closed, and blocks solo overnight requests while remaining decoupled from &#96;LegacyBuildingBadgeSystem&#96; format changes.
* Good, because &#96;FacilityRoster&#96; shrinks from 6 bloated files to 2 thin files publishing &#96;labflow.duty-roster.v1&#96; with zero private PII leaked, and &#96;CampusSmsAlert&#96; cannot accidentally send real SMS outside &#96;prod&#96;.
* Good, because logical Bounded Context contracts are already JSON-serializable, keeping future physical extraction cheap if scaling or team autonomy demands it later.
* Bad, because every cross-context interaction requires an explicit contract (&#96;contracts/&#96;) and translation mapping rather than quick cross-table SQL joins, and teams must update &#96;overnight-glossary.json&#96;, &#96;labflow-phase2-context-map.json&#96;, and &#96;overnight-eventstorming-board.json&#96; alongside code changes.

### Confirmation
Verified automatically on every pull request by &#96;chay/swarch-6-6-lab/01-audit-strategic-ddd-gate.ts&#96;, &#96;chay/swarch-6-6-lab/02-lab6-verify.test.ts&#96;, &#96;chay/swarch-6-6-lab/04-run-strategic-ddd-lab6.ts&#96;, and &#96;chay/swarch-6-6-lab/03-JavaChapter6StrategicDddGate.java&#96;.

## Pros and Cons of the Options

### Option A: Shared &#96;GenericPass&#96; + Conformist legacy parsing + DIY SMS
* Good, because initial prototype coding takes fewer files and zero explicit DTO translation.
* Bad, because &#96;GenericPass&#96; invites status collisions across contexts, Conformist &#96;.includes()&#96; lets malformed or unknown legacy badge records unlock overnight lab doors, and building a DIY telecom SMS engine wastes Core engineering capacity on a Generic problem.

### Option B: Strategic DDD inside &#96;labflow-modular-monolith&#96; + Fail-Closed ACL + CI Gate
* Good, because each subdomain receives investment matching its business differentiation, each Bounded Context has exactly one owning team and dedicated DB table prefix, and automated CI gates enforce all 6 Strategic DDD checks before merge.
* Bad, because developers must resist shortcut imports into another context's &#96;internal/&#96; folder and maintain living JSON artifacts in Git.

### Option C: Four separate microservices from Day 1
* Good, because physical process boundaries make accidental cross-context imports impossible at the compiler level.
* Bad, because running 4 services, 4 databases, and distributed messaging for a small team adds heavy deployment, tracing, and partial-failure complexity before any independent scaling need exists (&#96;Bounded Context !== Microservice&#96;).

## More Information

### Revisit Trigger
Revisit physical extraction of &#96;EnvironmentalSafety&#96; or &#96;OvernightAccess&#96; out of &#96;labflow-modular-monolith&#96; into a standalone service only when: (1) high-frequency IoT smoke telemetry requires independent horizontal scaling or sub-second dedicated runtime isolation from HTTP permit requests, (2) two distinct product teams experience weekly release-train blocking despite clean &#96;contracts/&#96;, or (3) university security compliance mandates separate OS/network isolation for building-badge ACL traffic.

### When NOT to use
Do not create separate Bounded Contexts, Living Glossaries, Context Maps, and full Design-Level EventStorming workshops for a disposable 1-week hackathon prototype, a single-developer CRUD admin tool with 2–3 flat tables, or a thin Supporting catalog that has no domain language conflict and no legacy integration risk.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming every Bounded Context in Milestone 6 must become its own Docker container or microservice.</strong> Shopify's 2019 engineering post <em>Deconstructing the Monolith</em> describes enforcing strict module boundaries inside a single deployable unit so teams stay productive without prematurely splitting into separate services. Keep your Milestone 6 contexts inside one Modular Monolith and document explicit <code>Revisit Triggers</code> for physical extraction inside your ADR.</p></div>

<div class="callout ok">
  <p><strong>🎯 Milestone 6 — Done when &amp; Submission checklist:</strong></p>
  <ul>
    <li>Your capstone repo has a clean commit or tag named <code>milestone-6</code> containing: (1) <code>glossary/*-glossary.json</code>, (2) <code>portfolio/*-subdomains.json</code>, (3) single-owner <code>context-manifest.json</code> files inside your Modular Monolith, (4) <code>context-map/*-context-map.json</code> with at least one fail-closed ACL and one versioned OHS+PL contract, and (5) synchronized Domain Story + EventStorming JSONs + your Strategic DDD ADR (MADR 4.0 + course extensions <code>Revisit Trigger</code> &amp; <code>When NOT to use</code>).</li>
    <li>You have run <code>01-audit-strategic-ddd-gate.ts my-fix --fail-on-error</code>, <code>04-run-strategic-ddd-lab6.ts</code>, <code>02-lab6-verify.test.ts</code>, and <code>03-JavaChapter6StrategicDddGate.java</code> with all checks passing.</li>
    <li><strong>Submit:</strong> repository URL + tag <code>milestone-6</code> + terminal screenshot showing <code>Summary: 6/6 gates passed | totalViolations=0</code> and <code>pass 6 / fail 0</code>.</li>
  </ul>
</div>

<h3>7. 🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch A — Add an idempotent policy guard for duplicate smoke spikes:</strong> Right now <code>handleEvacuationLockActivated</code> finds only <code>APPROVED</code> permits, so replaying the same event twice happens to be safe — extend it with a dedicated <code>ov_processed_events</code> table storing <code>eventId</code> so duplicate deliveries are logged explicitly without double-dispatching emergency SMS (previewing <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-2-choreography-orchestration">Lesson 8.2</a> &amp; Chapter 9 Inbox).</li>
  <li><strong>Stretch B — Add a schema backward-compatibility check for <code>labflow.duty-roster.v1</code>:</strong> Write a small test in <code>02-lab6-verify.test.ts</code> that compares <code>DutyOfficerPublicView</code> keys against a committed snapshot JSON so renaming <code>campusDeskExtension</code> breaks CI before downstream teams suffer runtime <code>undefined</code> bugs (previewing <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-5-contract-test">Lesson 10.5 Contract Testing</a>).</li>
  <li><strong>Stretch C — Wire <code>CODEOWNERS</code> to match single-team Bounded Context ownership:</strong> Add a <code>.github/CODEOWNERS</code> mapping each <code>src/contexts/&lt;ctx&gt;/</code> directory to its sole owning team from <code>context-manifest.json</code>, and add a G3 audit rule verifying both files stay in sync (connecting directly to <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Lesson 12.1</a>).</li>
</ul>

<h3>8. How teams do this at work &amp; what interviewers ask</h3>

<p><strong>At work (e.g., an FPT Software outsourcing project or a mid-size product company):</strong> Strategic DDD rarely happens as an ivory-tower "DDD Phase" on a Gantt chart. Instead, Tech Leads and BrSEs keep a lightweight <strong>Living Glossary</strong> right beside the repo so Japanese/US clients, QA, and backend engineers stop arguing over whether "cancel" means "soft-delete" or "issue refund". When integrating a client's 15-year-old ERP or door-access server, senior engineers immediately propose a <strong>fail-closed ACL</strong> + mock fixture library in Week 1 so the client's undocumented status codes never break Sprint 4 demos. And in GitHub CI, lightweight fitness scripts (like <code>01-audit-strategic-ddd-gate.ts</code> or Spring Modulith's <code>verify()</code>) replace fragile verbal agreements so new OJT interns get instant feedback on their very first pull request.</p>

<p><strong>Verified industry &amp; production incidents (and how Chapter 6 gates prevent them):</strong></p>
<ul>
  <li><strong>Segment (2018 — <em>Goodbye Microservices</em>) &amp; Bounded Context ≠ Microservice (Gate G3):</strong> On its official engineering blog, Segment documented how splitting destination integrations into many separate microservices drove heavy operational and maintenance friction across repos and shared libraries, leading the team to consolidate back into a single service with clean internal modules. <em>How to prevent:</em> keep logical Bounded Contexts inside one Modular Monolith with automated CI boundary gates (G3) and extract physically only when an ADR <code>Revisit Trigger</code> fires.</li>
  <li><strong><code>cuongthai.com</code> AI Gateway upstream contract drift &amp; Fail-Closed ACL (Gate G4):</strong> In <code>cuongthai.com</code>'s production AI Gateway, an upstream LLM model ignored <code>max_tokens</code> and returned responses dozens of times longer than requested (rendering cost caps ineffective until the model was removed), while another gateway returned "fake streams" where hundreds of chunks arrived in the same millisecond. <em>How to prevent:</em> route every untrusted upstream or legacy dependency through one fail-closed ACL/gateway that enforces strict allowlists/caps and shields every downstream feature module.</li>
  <li><strong><code>cuongthai.com</code> 10/10/2026 live credential leak &amp; Generic Subdomain Sandbox (Gate G2/G6):</strong> Running local dev/test against live Cloudflare R2 and email credentials left 98 test files on the production bucket and sent real bounced report emails to fake addresses. <em>How to prevent:</em> force a fail-closed sandbox by default outside <code>prod</code> (like <code>SandboxSmsAdapter</code> + <code>SandboxGuardError</code>).</li>
</ul>

<p><strong>What interviewers will ask (3 levels):</strong></p>
<ol>
  <li><strong>Intern / OJT level — "Why did you split one word like 'Pass' or 'User' into separate models instead of reusing one shared model across modules (DRY)?"</strong>
    <br><em>Model answer:</em> DRY eliminates duplicate <em>business rules</em>, not coincidental structural similarity across different business contexts. Sharing one <code>GenericPass</code> couples overnight buddy rules, smoke sensor states, and officer phone numbers so a change in one team breaks another and leaks PII.
    <br><em>Follow-up "why":</em> "Then how do two contexts link the same student or room without sharing a table?" → Pass only an opaque reference ID (e.g., <code>roomCode</code>, <code>studentId</code>) inside a versioned public contract or Pivotal Event.
    <br><em>Common trap:</em> Saying "DDD says you can never share any code" — shared generic utilities (like date helpers) are fine; shared mutable domain models across contexts are the trap.</li>
  <li><strong>Fresher / 1–2 years — "You are integrating an external legacy system owned by another department that adds new status codes without warning. Which Context Mapping pattern do you pick and how do you code it?"</strong>
    <br><em>Model answer:</em> Choose an <strong>Anti-Corruption Layer (ACL)</strong>, never Conformist or unrealistic Partnership. Isolate the raw transport facade inside <code>acl/</code>, write a pure deterministic translator that uses allowlists (failing closed on unknown status codes or malformed payloads, and matching exact tokens instead of <code>.includes()</code>), and test it with real dirty fixtures like <code>CARD-912</code>, <code>CARD-913</code>, and <code>CARD-915</code>.
    <br><em>Follow-up "why":</em> "When would Conformist actually be acceptable?" → Evans classifies Conformist by upstream/downstream power dynamics rather than subdomain tier: pick it when you cannot influence the upstream team to change their model, AND their model is already good and stable enough to adopt as-is so the cost of building and maintaining a translation layer outweighs the protection benefit.
    <br><em>Common trap:</em> Calling a thin camelCase renaming helper an "ACL" while still letting raw status strings or <code>.includes()</code> checks leak into domain logic (Pass-Through ACL).</li>
  <li><strong>Mid / Senior 3+ years — "After an EventStorming session identifies four Bounded Contexts, your manager asks for four microservices immediately. How do you push back constructively?"</strong>
    <br><em>Model answer:</em> Separate logical boundaries (Bounded Contexts) from physical deployment units (Microservices). Propose starting inside one Modular Monolith with strict single-team ownership, dedicated schema prefixes, JSON-serializable <code>contracts/</code>, and automated CI boundary gates — and write an ADR with measurable <code>Revisit Triggers</code> (independent scaling bottleneck, release-train contention, or compliance isolation) for extracting a specific context later.
    <br><em>Follow-up "why":</em> "What changes if we do extract <code>EnvironmentalSafety</code> over the network next year?" → The domain contract stays identical, while the transport adds network timeouts, retries, idempotency, and outbox/inbox reliability (covered in Chapters 8–10).
    <br><em>Common trap:</em> Answering "Microservices are always bad" or "Monoliths always scale forever" instead of framing trade-offs and revisit triggers.</li>
</ol>

<h3>✅ Reference solution (read only after finishing)</h3>

<p>Compare your <code>my-fix/</code> implementation against two critical pieces of <code>solution/</code> — the fail-closed Legacy Badge ACL and the clean <code>OvernightAccessPermit</code> domain + policy handler:</p>

<pre><code class="language-typescript">// solution/src/contexts/overnight-access/acl/legacy-badge-acl.ts (strict allowlist, fail-closed)
const ALLOWED_ZONE_TOKEN = /^[A-Z0-9_]+&#36;/;

export function translateLegacyBadgeRecord(badgeId: string, rawLine: string | null): BadgeClearanceResult {
  if (!rawLine) return { outcome: 'DENIED', badgeId, reason: 'BADGE_NOT_FOUND' };
  const fields = rawLine.split('|');
  if (fields.length !== 4 || fields[0] !== badgeId) {
    return { outcome: 'REJECTED_BY_ACL', badgeId, reason: 'MALFORMED_RECORD_LAYOUT' };
  }
  const [ , statusCode, rawZones, validUntil ] = fields;
  if (statusCode === 'TAM_KHOA_AN_NINH') return { outcome: 'DENIED', badgeId, reason: 'BADGE_SUSPENDED' };
  if (statusCode !== 'HIEU_LUC') {
    return { outcome: 'REJECTED_BY_ACL', badgeId, reason: &#96;UNKNOWN_BADGE_STATUS:&#36;{statusCode}&#96; };
  }
  const tokens = rawZones.split(',').map((t) =&gt; t.trim());
  if (tokens.length === 0 || tokens.some((t) =&gt; !ALLOWED_ZONE_TOKEN.test(t))) {
    return { outcome: 'REJECTED_BY_ACL', badgeId, reason: 'MALFORMED_ZONE_TOKEN' };
  }
  if (!tokens.includes('KHU_LAB_DEM')) return { outcome: 'DENIED', badgeId, reason: 'NO_OVERNIGHT_ZONE' };
  return { outcome: 'ALLOWED', badgeId, validUntil };
}</code></pre>

<pre><code class="language-typescript">// solution/src/contexts/overnight-access/domain/overnight-access-permit.ts (excerpt)
export function createBuddyPair(studentIds: string[]): BuddyPair {
  const unique = [...new Set(studentIds.map((s) =&gt; s.trim()).filter(Boolean))];
  if (unique.length &lt; 2) {
    throw new DomainRuleError('BUDDY_PAIR_REQUIRED', 'Overnight lab work requires at least 2 distinct students.');
  }
  return { primaryStudentId: unique[0], buddyStudentId: unique[1] };
}

export function handleEvacuationLockActivated(
  event: EvacuationLockActivated,
  repo: OvernightPermitRepository,
): OvernightPermitRevokedEvent[] {
  const activePermits = repo.findApprovedByRoom(event.roomCode);
  const emitted: OvernightPermitRevokedEvent[] = [];
  for (const permit of activePermits) {
    const revokedEvent = permit.revokeForEvacuation(
      &#96;EVACUATION_LOCK(smokePpm=&#36;{event.smokePpm})&#96;,
      event.activatedAt,
    );
    repo.save(permit);
    emitted.push(revokedEvent);
  }
  return emitted;
}</code></pre>

<p>Now run all three Node.js verification commands on <code>solution/</code> (real outputs captured on macOS arm64, Node v26.8.1 — timings on your machine will vary):</p>

<pre><code class="language-bash">node chay/swarch-6-6-lab/01-audit-strategic-ddd-gate.ts solution</code></pre>

<div class="out">=== Chapter 6 Strategic DDD Gate Audit [solution] ===
[PASS] G1 — Ubiquitous Language &amp; Living Glossary (6.1) (violations=0)
[PASS] G2 — Subdomain Portfolio &amp; Investment Guard (6.2) (violations=0)
[PASS] G3 — Bounded Context Ownership &amp; Isolation (6.3) (violations=0)
[PASS] G4 — Context Map, Fail-Closed ACL &amp; OHS/PL (6.4) (violations=0)
[PASS] G5 — EventStorming, Domain Story &amp; ADR-0041 (6.5) (violations=0)
[PASS] G6 — Executable Context Modules &amp; E2E Readiness (violations=0)
Summary: 6/6 gates passed | totalViolations=0</div>

<pre><code class="language-bash">node chay/swarch-6-6-lab/04-run-strategic-ddd-lab6.ts</code></pre>

<div class="out">=== Lab 6 Live Runtime Proof: Starter Vulnerabilities vs. Solution Strategic DDD ===
[STARTER] Solo student + wrong-zone badge CARD-913 (KHU_LAB_DEM_CU) -&gt; status=1 (1=LEAKED_ALLOW) | students=1
[STARTER] Naive Badge Check -&gt; CARD-904=true | CARD-909=false | CARD-912(malformed)=true | CARD-913(KHU_LAB_DEM_CU)=true | CARD-915(MA_LA_08)=true
[STARTER] FacilityRoster leaks private_mobile_phone=true | rawSmsSentLive=true
[SOLUTION-ACL] CARD-904 -&gt; ALLOWED (validUntil=23:59)
[SOLUTION-ACL] CARD-909 -&gt; DENIED (BADGE_SUSPENDED)
[SOLUTION-ACL] CARD-912 -&gt; REJECTED_BY_ACL (MALFORMED_ZONE_TOKEN)
[SOLUTION-ACL] CARD-913 -&gt; DENIED (NO_OVERNIGHT_ZONE)
[SOLUTION-ACL] CARD-915 -&gt; REJECTED_BY_ACL (UNKNOWN_BADGE_STATUS:MA_LA_08)
[SOLUTION-UL] Solo student request -&gt; blocked=BUDDY_PAIR_REQUIRED
[SOLUTION-UL] BuddyPair permit -&gt; permitId=OV-002 | status=APPROVED | pair=SE180501+SE180502
[SOLUTION-OHS] schema=labflow.duty-roster.v1 | officer=Tran Van Bao | ext=ext-402 | privateFieldsLeaked=0
[SOLUTION-POLICY] PivotalEvent=EvacuationLockActivated (smokePpm=420) -&gt; revokedCount=1 | permit=OV-002 | reason=EVACUATION_LOCK(smokePpm=420)
[SOLUTION-GENERIC] env=test + vendor -&gt; blocked=SANDBOX_GUARD_BLOCKED | env=test + sandbox -&gt; adapter=sandbox-sms-adapter | externalSmsSent=false
[SOLUTION-SQLITE] Isolated tables: env_room_states, ov_permits</div>

<pre><code class="language-bash">node --test chay/swarch-6-6-lab/02-lab6-verify.test.ts</code></pre>

<div class="out">✔ 1. Starter workspace fails all 6 Strategic DDD gates (0/6) (5.036416ms)
✔ 2. Solution workspace passes all 6 Strategic DDD gates (6/6, 0 violations) (3.638542ms)
✔ 3. Strict ACL handles suspended, malformed, partial-match, and unknown legacy badges fail-closed (0.169833ms)
✔ 4. BuddyPair invariant + EvacuationLockActivated policy revoke active permits on SQLite (0.824167ms)
✔ 5. FacilityRoster OHS strips private PII and Generic SMS blocks vendor adapter outside prod (0.144375ms)
✔ 6. CLI gate --fail-on-error exits 1 on starter and 0 on solution (real CI proof) (157.847667ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 261.489291</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/swarch-6-6-lab/01-audit-strategic-ddd-gate.ts starter</code> and list at least one violation from each of Gates G1–G6.</li>
    <li>Copy <code>chay/swarch-6-6-lab/starter/</code> to <code>chay/swarch-6-6-lab/my-fix/</code> and fix Gates G1–G3 first (glossary, subdomain portfolio, single-team manifests, remove <code>god-pass-model.ts</code>). Re-run the auditor on <code>my-fix</code> to watch G1–G3 turn green while G4–G6 remain red.</li>
    <li>Implement the fail-closed ACL in <code>my-fix/src/contexts/overnight-access/acl/legacy-badge-acl.ts</code>, synchronize <code>my-fix/workshop/overnight-eventstorming-board.json</code> with all 6 Domain Story steps, and commit <code>ADR-0041</code>.</li>
    <li>Sabotage one rule on purpose (for example, add a second team into <code>overnight-access/context-manifest.json</code> or change <code>REL-P2-01</code> back to <code>CONFORMIST</code>), run <code>node chay/swarch-6-6-lab/01-audit-strategic-ddd-gate.ts my-fix --fail-on-error</code>, and verify the exit code is non-zero before restoring it.</li>
    <li>Run <code>node --test chay/swarch-6-6-lab/02-lab6-verify.test.ts</code> and open your own capstone repo to begin your <code>milestone-6</code> artifacts.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-audit-strategic-ddd-gate.ts my-fix --fail-on-error</code> prints <code>Summary: 6/6 gates passed | totalViolations=0</code> with exit code <code>0</code>, your deliberate sabotage exits <code>1</code>, and <code>02-lab6-verify.test.ts</code> reports <code>pass 6 / fail 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Living Glossary</span><span class="v">A version-controlled JSON vocabulary linking domain terms, invariants, code symbols, and banned vague synonyms inside CI.</span></div>
  <div class="kv"><span class="k">Subdomain Portfolio</span><span class="v">Classification of problem-space capabilities into Core (build), Supporting (keep thin), and Generic (buy/isolate behind a sandbox).</span></div>
  <div class="kv"><span class="k">Bounded Context</span><span class="v">An explicit boundary where one domain model, one Ubiquitous Language, one owning team, and dedicated data tables apply.</span></div>
  <div class="kv"><span class="k">Fail-Closed ACL</span><span class="v">An Anti-Corruption Layer that rejects unknown upstream codes or malformed tokens instead of silently letting them pass.</span></div>
  <div class="kv"><span class="k">OHS + Published Language</span><span class="v">An Open Host Service exposing a versioned, sanitized public schema (such as <code>labflow.duty-roster.v1</code>) without leaking internal PII.</span></div>
  <div class="kv"><span class="k">Pivotal Event</span><span class="v">A major past-tense business fact (such as <code>EvacuationLockActivated</code>) marking a transition across Bounded Contexts.</span></div>
  <div class="kv"><span class="k">Partial Substring False-Match</span><span class="v">Using naive <code>.includes()</code> on a flat legacy string so a retired or unrelated token like <code>KHU_LAB_DEM_CU</code> falsely matches <code>KHU_LAB_DEM</code>.</span></div>
  <div class="kv"><span class="k">Single-Team Ownership</span><span class="v">Rule that every Bounded Context has exactly one owning team so language and release decisions never stall in ambiguity.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Strategic DDD unites five reinforcing practices — Living Glossary (6.1), Subdomain Investment (6.2), Bounded Contexts (6.3), Context Map + Fail-Closed ACL/OHS (6.4), and EventStorming + Domain Storytelling (6.5) — into one verifiable architecture gate.</li>
  <li>A Bounded Context is a logical semantic, data, and single-team ownership wall, not a mandatory microservice; four clean Phase-2 contexts run inside one <code>labflow-modular-monolith</code> with JSON-serializable contracts ready for future extraction.</li>
  <li>Isolating <code>LegacyBuildingBadgeSystem</code> behind a strict allowlist ACL denies partial-match wrong zones (<code>CARD-913</code>) and rejects malformed records (<code>CARD-912</code>) and unknown status codes (<code>CARD-915</code>) fail-closed before they reach core domain rules.</li>
  <li>Matching investment to subdomain type keeps Supporting <code>FacilityRoster</code> thin (2 files, 0 PII leaked) and protects production from dev/test mistakes via a fail-closed Generic <code>SandboxSmsAdapter</code>.</li>
  <li>Next steps: test your mastery in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-7-quiz">Chapter 6 Quiz (6.7)</a>, then zoom inside a single Bounded Context in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Lesson 7.1 — Entities &amp; Value Objects</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2 — Aggregates</a> (follow the <a href="/roadmap/software-architect">Software Architect</a> and <a href="/roadmap/backend">Backend</a> roadmaps).</li>
</ul>

<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">EventStorming Official Site (Alberto Brandolini)</span><span class="lc-sub">Primary guide to Big Picture, Process Level, and Design Level EventStorming sticky-note grammar and facilitation.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (ADR Hub &amp; MADR)</span><span class="lc-sub">Official templates and lifecycle conventions used to author ADR-0041 and your Milestone 6 capstone ADR.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith Reference</span><span class="lc-sub">Enforce Bounded Context walls, @NamedInterface Published Languages, and @ApplicationModuleListener policies in Spring Boot 3.x.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit Official Documentation</span><span class="lc-sub">Automate package isolation rules (such as keeping legacy facades inside acl/) as JUnit 5 CI fitness gates in Java.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Real-world case study on carving strong domain boundaries inside a modular monolith without premature microservices.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Segment Engineering — Goodbye Microservices (2018)</span><span class="lc-sub">Industry lessons on consolidating over-fragmented services back into a well-modularized single service (Bounded Context ≠ Microservice).</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">Team Topologies (Skelton &amp; Pais)</span><span class="lc-sub">Connects single-team Bounded Context ownership to stream-aligned teams and cognitive load management.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API (node:sqlite &amp; node:test)</span><span class="lc-sub">Reference for built-in DatabaseSync and node:test used to execute all Chapter 6 Lab demos with zero external dependencies.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.6 · 🧪 Lab chương 6 + 🛠 Mốc dự án 6</span>
<h2>Tổng hợp DDD chiến lược: vạch ranh giới Bounded Context sạch, bọc hệ thống thẻ từ cũ bằng ACL đóng lỗi và khoá dấu vết EventStorming trong CI</h2>
<p class="lead">Qua năm bài 6.1–6.5, bạn đã luyện riêng từng mảnh của <strong>Domain-Driven Design chiến lược (Strategic DDD — thiết kế hướng miền ở tầm chiến lược)</strong>. Ở bài lab tổng hợp này, bạn ghép cả năm mảnh vào một nhánh mở rộng hoàn toàn mới của LabFlow AI — <strong>Chương trình Trực phòng Lab ngoài giờ &amp; Kiểm định An toàn (Overnight Lab Access &amp; Safety Clearance)</strong> — kéo sáu cổng kiểm toán kiến trúc từ <code>0/6 ĐỎ</code> lên <code>6/6 XANH</code> chạy thật trên Node.js (<code>node:sqlite</code>) và OpenJDK 21, rồi hoàn thành <strong>Mốc dự án 6</strong> cho chính đề tài cuối khoá của bạn.</p>

<div class="callout ok"><p>↪ Đã học trên nền tảng ở các bài trước (không giảng lại ở đây): <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2</a> đã giới thiệu nhập môn DDD và Định luật Conway; <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">Dự án 1 mình 5 vai 5.2</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4</a> đã phân tích ranh giới module so với tách dịch vụ; <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-3-3-seam">Đọc code cũ &amp; Refactor 3.3</a> dạy kỹ thuật tạo điểm nối (seam) ở mức lớp; <a href="/courses/api-design/learn?lessonSlug=api-4-1-thay-doi">API Design 4.1</a> và <a href="/courses/api-design/learn?lessonSlug=api-7-1-openapi">7.1</a> dạy hợp đồng API không phá vỡ; <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-2-ba-po">Agile Teamwork 7.2</a> và <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-4-1-khoi-goi-yeu-cau">Dự án 1 mình 5 vai 4.1</a> dạy khơi gợi yêu cầu; <a href="/courses/spring-boot/learn?lessonSlug=sb-moc-2">Spring Boot Mốc 2</a> đã giới thiệu Java <code>record</code> và <code>sealed</code>. Bài lab này đi sâu hơn hẳn bằng cách khâu trọn 5 kỷ luật DDD chiến lược thành một lát cắt đa ngữ cảnh chạy thật và bị kiểm tự động trong CI.</p></div>

<h3>1. Bối cảnh công việc &amp; Đề bài (6 cổng Chương 6 cần vượt)</h3>

<div class="callout ok">
  <p><strong>Ôn nhanh Chương 6 — bảng tra cứu khái niệm → bài học trước khi đụng mã:</strong></p>
  <table>
    <thead>
      <tr><th>Khối kiến thức DDD chiến lược</th><th>Luật cốt lõi áp vào Lab 6</th><th>Bài ôn lại</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Ubiquitous Language (Ngôn ngữ chung) &amp; Living Glossary (Bảng thuật ngữ sống)</strong></td><td>Mỗi ngữ cảnh dùng một bộ từ vựng thống nhất lưu dạng JSON trong Git, quét tự động trong CI để cấm tên CRUD mơ hồ (<code>PassManager</code>, <code>doPermit</code>, <code>isOk</code>) và bắt buộc tên bộc lộ ý định nghiệp vụ.</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1</a> (<code>ADR-0036</code>)</td></tr>
      <tr><td><strong>Subdomain Portfolio (Danh mục Miền con)</strong></td><td>Dồn sức tự xây vào <strong>Core (Cốt lõi)</strong>, giữ <strong>Supporting (Hỗ trợ)</strong> thật mỏng (2–3 tệp), mua/dùng sẵn <strong>Generic (Chung)</strong> sau cổng giao tiếp + hộp cát đóng lỗi (fail-closed sandbox).</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Bài 6.2</a> (<code>ADR-0037</code>)</td></tr>
      <tr><td><strong>Bounded Context (Ngữ cảnh giới hạn)</strong></td><td>Ranh giới logic về ngôn ngữ, dữ liệu và đội ngũ (<strong>1 ngữ cảnh = đúng 1 đội sở hữu</strong>, tiền tố bảng CSDL riêng, cấm God Model dùng chung) — tách biệt khỏi đơn vị triển khai vật lý (<code>BC ≠ Microservice</code>).</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a> (<code>ADR-0038</code>)</td></tr>
      <tr><td><strong>Context Map (Bản đồ ngữ cảnh), ACL &amp; OHS/PL</strong></td><td>Vẽ trung thực chiều ảnh hưởng Upstream/Downstream (Thượng nguồn/Hạ nguồn); bọc mọi hệ cũ rối rắm (Big Ball of Mud) bằng <strong>Anti-Corruption Layer (ACL — Lớp chống hỏng)</strong> đóng lỗi; mở dữ liệu dùng chung qua <strong>Open Host Service (OHS — Dịch vụ mở) + Published Language (PL — Ngôn ngữ công bố)</strong> có phiên bản, không rò rỉ dữ liệu cá nhân (PII).</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4</a> (<code>ADR-0039</code>)</td></tr>
      <tr><td><strong>EventStorming &amp; Domain Storytelling (Kể chuyện miền)</strong></td><td>Giữ kịch bản Domain Story đánh số và bảng EventStorming mức thiết kế (Sự kiện thì quá khứ, Tác nhân, Lệnh, Aggregate, Chính sách, Sự kiện bản lề — Pivotal Event, Điểm nóng — Hotspot có người chủ trì) khớp 100% trong Git.</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Bài 6.5</a> (<code>ADR-0040</code>)</td></tr>
    </tbody>
  </table>
</div>

<p><strong>Đề bài như việc thật:</strong> LabFlow AI bước sang <strong>Giai đoạn 2 — Chương trình Trực phòng Lab ngoài giờ &amp; Kiểm định An toàn (Overnight Lab Access &amp; Safety Clearance)</strong> để sinh viên FPTU làm đồ án SWP391/SEP490 có thể ở lại phòng lab Robotics/Điện tử sau 21:00 một cách an toàn. Liên tưởng đời thường: vận hành phòng lab mở cửa ban đêm giống hệt <strong>cổng kiểm tra an ninh sân bay nối với còi báo cháy và bàn trực bảo vệ đêm</strong> — quầy an ninh soi thẻ qua cửa hải quan nghiêm ngặt (không bao giờ tin tờ giấy viết tay nhàu nát), bắt buộc đi theo cặp hai người (Buddy Rule) trước khi mở cửa, lập tức thu hồi mọi thẻ ra vào ngay giây còi báo khói kích hoạt khoá sơ tán, và chỉ đưa số máy lẻ bàn trực chứ không tiết lộ số điện thoại riêng hay địa chỉ nhà của bác bảo vệ.</p>

<p>Bốn năng lực Giai đoạn 2 cùng nằm gọn trong đơn vị triển khai <code>labflow-modular-monolith</code> sẵn có, nối với một hệ thống cũ của trường mà ta không có quyền sửa:</p>
<ol>
  <li><strong>OvernightAccess (Core Subdomain — Miền cốt lõi, bảng tiền tố <code>ov_</code>, đội <code>Team-Access</code>):</strong> Cấp <code>OvernightAccessPermit</code> (Giấy phép trực đêm) chỉ khi có đủ <strong>BuddyPair</strong> (tối thiểu 2 sinh viên khác nhau — cấm ở một mình sau 21:00) sau khi kiểm tra thẻ cửa toà nhà qua <strong>ACL</strong> nghiêm ngặt. Khi có khoá sơ tán vì khói, phải tự động thu hồi mọi giấy phép đang mở của phòng đó.</li>
  <li><strong>EnvironmentalSafety (Core Subdomain — Miền cốt lõi, bảng tiền tố <code>env_</code>, đội <code>Team-Safety</code>):</strong> Lưu chỉ số cảm biến khói/khí quy ước (trường <code>smokePpm</code>) vào <code>env_room_states</code>. Khi chỉ số vượt ngưỡng quy ước <code>150</code> (ghi nhãn <code>150 ppm</code> trong kịch bản mô phỏng — chỉ là ngưỡng minh hoạ, không phải chuẩn PCCC; thực tế đơn vị <code>ppm</code> dùng cho khí như CO còn đầu báo khói quang học đo theo độ che mờ <code>% obscuration/m</code>), chuyển phòng sang <code>EVACUATION_LOCK</code> và phát Sự kiện bản lề (Pivotal Event) <code>EvacuationLockActivated</code> theo lược đồ <code>labflow.safety-events.v1</code>.</li>
  <li><strong>FacilityRoster (Supporting Subdomain — Miền hỗ trợ, bảng tiền tố <code>roster_</code>, đội <code>Team-CampusOps</code>):</strong> Module tra cứu mỏng gọn tối đa 2–3 tệp, cung cấp <strong>OHS + Published Language</strong> (<code>labflow.duty-roster.v1</code>) chỉ gồm <code>displayName</code>, <code>campusDeskExtension</code> và <code>shiftWindow</code> — tuyệt đối không lộ <code>private_mobile_phone</code> hay <code>home_address</code>.</li>
  <li><strong>CampusSmsAlert (Generic Subdomain — Miền chung, bảng tiền tố <code>sms_</code>, đội <code>Team-Platform</code>):</strong> Bọc dịch vụ gửi SMS ngoài sau cổng <code>SmsAlertPort</code>, mặc định dùng <code>SandboxSmsAdapter</code> đóng lỗi (fail-closed — gặp bất thường thì chặn thay vì cho qua) ngoài môi trường <code>prod</code> để máy dev/test không bao giờ bắn tin nhắn thật tốn tiền.</li>
  <li><strong>LegacyBuildingBadgeSystem (Hệ thống cũ ngoài tầm kiểm soát — Big Ball of Mud):</strong> Hệ thống cửa từ cũ của toà nhà trả về chuỗi ghép dấu gạch đứng thô (<code>BADGE_ID|TRANG_THAI_THE|MA_KHU_VUC|GIO_HET_HAN</code>), ví dụ <code>CARD-904|HIEU_LUC|KHU_A,KHU_LAB_DEM|23:59</code>. Hệ cũ này còn có các tên vùng cũ khớp một phần với vùng đêm (<code>KHU_A,KHU_LAB_DEM_CU</code> trên <code>CARD-913</code>), đôi khi trả dữ liệu vùng dị dạng dính ký tự lạ (<code>KHU_A;NOTE=ok,KHU_LAB_DEM</code> trên <code>CARD-912</code>), hoặc tự thêm mã trạng thái mới không báo trước với ý nghĩa chưa biết (ví dụ <code>MA_LA_08</code> trên <code>CARD-915</code>).</li>
</ol>

<p><strong>Nếu bỏ qua DDD chiến lược thì sao?</strong> Nếu cả nhóm vội vàng nhét cả bốn thứ vào một lớp dùng chung <code>GenericPass</code>, cắt chuỗi hệ cũ bằng <code>zones.includes('KHU_LAB_DEM')</code>, để hai đội cùng sở hữu <code>OvernightAccess</code> và bỏ mặc bảng EventStorming trên bảng trắng, thì một sinh viên đi một mình mang thẻ vùng cũ (<code>KHU_LAB_DEM_CU</code>) hoặc thẻ có mã trạng thái lạ (<code>MA_LA_08</code>) vẫn lọt được vào phòng lab lúc 23:00, chuông báo khói không thu hồi nổi giấy phép đang mở, còn mỗi lần chạy test là bắn SMS thật vào điện thoại riêng của bảo vệ.</p>

<div class="callout ok">
  <p><strong>Hiểu nhanh 6 cổng bằng ngôn ngữ đời thường (một dòng cho mỗi cổng — đọc trước khi nhìn thuật ngữ):</strong></p>
  <ul>
    <li><strong>Cổng G1 = Cuốn từ điển chung của cả đội:</strong> cùng một khái niệm nghiệp vụ gọi đúng một tên rõ ràng từ tài liệu tới mã nguồn (không đặt tên mơ hồ kiểu <code>PassManager</code> hay <code>isOk</code>).</li>
    <li><strong>Cổng G2 = Chia ngân sách công sức đúng chỗ:</strong> dồn sức tự xây vào phần cốt lõi tạo khác biệt (Core), giữ phần tra cứu phụ (Supporting) thật mỏng, còn phần phổ thông như SMS (Generic) thì dùng sẵn sau hộp cát an toàn.</li>
    <li><strong>Cổng G3 = Tường ngăn giữa các phòng ban:</strong> mỗi ngữ cảnh có đúng 1 đội chịu trách nhiệm và một bộ tiền tố bảng dữ liệu riêng — không dùng chung một lớp phình to ôm đồm (God Model) và không thò tay đọc thư mục nội bộ (<code>internal/</code>) hay bảng SQL của đội khác.</li>
    <li><strong>Cổng G4 = Tấm kính lọc ở cửa ra vào:</strong> chuỗi bẩn từ hệ cũ đi vào, đối tượng sạch đi ra — gặp dữ liệu lạ thì <strong>đóng lỗi (fail-closed)</strong> thay vì nghe theo nguyên xi hệ cũ (<strong>Conformist</strong>), còn dữ liệu chia sẻ ra ngoài phải đi qua quầy công khai có phiên bản (<strong>OHS + Published Language</strong>) đã cắt bỏ thông tin riêng tư.</li>
    <li><strong>Cổng G5 = Bản đồ dòng thời gian sống trong Git:</strong> từng bước kịch bản nghiệp vụ nối khớp với sự kiện đã xảy ra, <strong>Sự kiện bản lề (Pivotal Event)</strong> đánh dấu điểm bàn giao giữa hai ngữ cảnh, mọi <strong>Điểm nóng (Hotspot)</strong> còn tranh cãi đều có người chốt, và quyết định kiến trúc được ghi lại bằng ADR.</li>
    <li><strong>Cổng G6 = Bài kiểm thử chạy thật trên máy:</strong> toàn bộ tường rào trên không nằm trên giấy mà phải chạy qua SQLite và bộ test CI — xanh khi đúng luật và đỏ ngay khi phá luật.</li>
  </ul>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cổng G1 (6.1)</span><span class="lz-t">Ngôn ngữ chung &amp; Từ điển sống</span><span class="lz-d">Yêu cầu &gt;= 5 thuật ngữ Anh–Việt có gắn <code>codeSymbols</code> trong <code>overnight-glossary.json</code>; cấm <code>GenericPass</code>, <code>PassManager</code>, <code>doPermit</code>, <code>updatePassStatus</code>, <code>isOk</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng G2 (6.2)</span><span class="lz-t">Phân bổ đầu tư Miền con</span><span class="lz-d">Sửa <code>campus-sms-alert</code> từ CORE về GENERIC, gỡ SDK hãng khỏi Core, thu gọn <code>facility-roster</code> về &lt;= 3 tệp, bắt buộc <code>SandboxSmsAdapter</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng G3 (6.3)</span><span class="lz-t">Tường rào Bounded Context</span><span class="lz-d">Ép đúng 1 đội sở hữu mỗi manifest, xoá <code>shared/god-pass-model.ts</code>, cấm import <code>/internal/</code> và cấm SQL chéo tiền tố bảng.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng G4 (6.4)</span><span class="lz-t">Context Map &amp; ACL đóng lỗi</span><span class="lz-d">Đổi <code>CONFORMIST</code> với hệ cũ sang <code>ACL</code>, khoanh facade hệ cũ trong <code>acl/</code>, cấm <code>.includes()</code>, gắn phiên bản OHS <code>labflow.duty-roster.v1</code> không lộ PII.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng G5 (6.5)</span><span class="lz-t">EventStorming &amp; ADR-0041</span><span class="lz-d">Sửa sự kiện về thì quá khứ, đủ tác nhân/aggregate/chính sách, mọi điểm nóng có chủ trì, phủ 6/6 bước Domain Story và ghi <code>ADR-0041</code> (MADR 4.0 + 2 mục mở rộng của khoá).</span></div>
  <div class="lz-step"><span class="lz-k">Cổng G6 (Chạy thật)</span><span class="lz-t">Bằng chứng SQLite &amp; CI</span><span class="lz-d">Chạy thật luật BuddyPair, ma trận 5 thẻ ACL, lọc PII OHS, chuỗi chính sách <code>EvacuationLockActivated</code>, hộp cát SMS và mã thoát CI khác 0.</span></div>
</div>

<div class="note-ct">
  <p><strong>Liên hệ sự cố &amp; quyết định thật của <code>cuongthai.com</code> (trích đúng nhật ký vận hành):</strong></p>
  <ul>
    <li><strong>Vì sao Cổng G2 &amp; G6 ép buộc hộp cát SMS đóng lỗi:</strong> Ngày <strong>10/10/2026</strong>, máy cá nhân chạy test/dev của <code>cuongthai.com</code> nối nhầm khoá Cloudflare R2 và email thật — để lại 98 tệp rác trên bucket production và bắn hàng chục email báo cáo thật bị trả về tới địa chỉ giả. Cách sửa triệt để là bắt buộc hộp cát lưu trữ và email tự bật ngoài production — y hệt <code>SandboxSmsAdapter</code> + <code>SandboxGuardError</code> trong bài lab này.</li>
    <li><strong>Vì sao Cổng G3 giữ 4 Bounded Context logic trong cùng một <code>labflow-modular-monolith</code>:</strong> <code>cuongthai.com</code> chạy cả phần học/feed, CT Work (agent AI nhận việc bằng <code>lease + heartbeat</code> quét mỗi 60 giây) và Cổng AI (phân model theo việc, dự phòng 3 cổng kèm cầu dao nghỉ 10 phút khi gặp 401/403, trần tiền ngày hai mức) trong duy nhất một container Express + TypeScript trên một VPS 6 GB RAM. Ranh giới logic sạch không đòi hỏi tách microservice từ ngày đầu.</li>
    <li><strong>Vì sao Cổng G4 đặt ACL nghiêm ngặt trước thượng nguồn thất thường:</strong> Trên Cổng AI của <code>cuongthai.com</code>, từng có một model thượng nguồn (sau đã loại) phớt lờ <code>max_tokens</code> (trả dài gấp hàng chục lần làm vô hiệu trần chi phí) và một cổng trả "stream giả" (hàng trăm mẩu chunk về cùng một mili-giây). Cô lập mọi dị biệt thượng nguồn sau một cổng thống nhất giúp các module tính năng không bao giờ bị vấy bẩn.</li>
  </ul>
</div>

<p><strong>Sáu yêu cầu đánh số bạn cần hoàn thành:</strong></p>
<ol>
  <li>Sao chép <code>chay/swarch-6-6-lab/starter/</code> sang thư mục làm việc riêng <code>chay/swarch-6-6-lab/my-fix/</code> (không sửa <code>solution/</code> và không nới lỏng <code>lib/strategic-ddd-audit-core.ts</code>).</li>
  <li>Vượt <strong>Cổng G1</strong>: hoàn thiện <code>glossary/overnight-glossary.json</code> (&gt;= 5 thuật ngữ song ngữ có gắn <code>codeSymbols</code>) và refactor <code>overnight-access</code> bỏ sạch <code>PassManager</code>/<code>GenericPass</code>/<code>doPermit</code>/<code>updatePassStatus</code>/<code>isOk</code> sang tên bộc lộ ý định nghiệp vụ.</li>
  <li>Vượt <strong>Cổng G2</strong>: sửa phân loại <code>campus-sms-alert</code> về <code>GENERIC</code> trong <code>portfolio/labflow-phase2-subdomains.json</code>, gỡ tham chiếu SDK hãng khỏi Core, thu gọn <code>facility-roster</code> từ 6 tệp thừa thãi về 2 tệp mỏng, và cài <code>SandboxSmsAdapter</code> + <code>SandboxGuardError</code>.</li>
  <li>Vượt <strong>Cổng G3</strong>: gán đúng 1 đội sở hữu + khai báo <code>publicContracts</code> trong mọi <code>context-manifest.json</code>, xoá <code>src/shared/god-pass-model.ts</code>, bỏ hết import <code>/internal/</code> và SQL chéo tiền tố bảng.</li>
  <li>Vượt <strong>Cổng G4 &amp; G5</strong>: nâng cấp <code>REL-P2-01</code> thành <code>ACL</code>, gắn <code>labflow.duty-roster.v1</code> cho <code>REL-P2-03</code>, viết bộ dịch đóng lỗi nghiêm ngặt trong <code>acl/legacy-badge-acl.ts</code>, đồng bộ đủ 6 bước Domain Story với <code>overnight-eventstorming-board.json</code> (sự kiện thì quá khứ, điểm nóng có chủ trì, Pivotal Events) và viết <code>ADR-0041</code> (MADR 4.0 + hai mục mở rộng của khoá).</li>
  <li>Vượt <strong>Cổng G6</strong>: chạy <code>01-audit-strategic-ddd-gate.ts my-fix --fail-on-error</code> thoát mã <code>0</code> với <code>6/6 gates passed</code>, kiểm chứng luồng chạy thật (<code>04-run-strategic-ddd-lab6.ts</code>), bộ test <code>node:test</code> (<code>02-lab6-verify.test.ts</code>) và cổng OpenJDK 21 (<code>03-JavaChapter6StrategicDddGate.java</code>).</li>
</ol>

<h3>2. Mã khởi đầu lỗi — chạy kiểm toán để thấy cả sáu cổng Chương 6 báo ĐỎ</h3>

<p>Trước khi sửa dòng nào, hãy nắm bản đồ 5 cụm tệp trong <code>chay/swarch-6-6-lab/</code>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>lib/strategic-ddd-audit-core.ts</code> &amp; <code>01-audit-strategic-ddd-gate.ts</code></div><div class="lz-nsub">Bộ kiểm toán CI tự động 6 cổng DDD chiến lược: kiểm từ điển sống, phân bổ đầu tư miền con, manifest/import/SQL giữa các Bounded Context, Context Map/ACL/OHS, EventStorming/Domain Story/ADR-0041 và module chạy thật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>starter/</code> (mã khởi đầu lỗi — 49 vi phạm trên cả 6/6 cổng)</div><div class="lz-nsub">Chứa bản nháp Giai đoạn 2 đầy lỗi: <code>god-pass-model.ts</code> dùng chung, <code>PassManager</code> mơ hồ, bẫy NIH gắn SMS là CORE, <code>facility-roster</code> phình 6 tệp lộ PII, bộ đọc thẻ Conformist dùng <code>.includes()</code> và bảng EventStorming dang dở.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>solution/</code> (đích chuẩn — 0 vi phạm, 6/6 cổng xanh)</div><div class="lz-nsub">Lát cắt Modular Monolith 4 ngữ cảnh sạch với <code>overnight-glossary.json</code>, <code>labflow-phase2-subdomains.json</code>, <code>labflow-phase2-context-map.json</code>, cặp JSON workshop đồng bộ, ACL đóng lỗi, bảng SQLite tách biệt và <code>ADR-0041</code> (MADR 4.0 + mục mở rộng của khoá).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>04-run-strategic-ddd-lab6.ts</code> &amp; <code>02-lab6-verify.test.ts</code></div><div class="lz-nsub">Chứng minh chạy thật trên <code>node:sqlite</code> (đối chiếu lỗ hổng <code>starter</code> với chốt chặn <code>solution</code>) cùng 6 test <code>node:test</code> kiểm mã thoát CI <code>1</code> trên <code>starter</code> và <code>0</code> trên <code>solution</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>03-JavaChapter6StrategicDddGate.java</code></div><div class="lz-nsub">Bản chạy thật bằng OpenJDK 21 tệp đơn kiểm tĩnh G1–G5 trên <code>starter</code> so với <code>solution</code>, kèm demo Java 21 <code>sealed interface</code> + <code>record</code> + <code>switch</code> vét cạn cho ACL và Pivotal Event.</div></div></div>
</div>

<p>Chạy bộ kiểm toán Chương 6 lên <code>starter</code> trước (đo trên máy soạn macOS arm64, Node v26.8.1; nếu bạn dùng Node 22 cũ hơn 22.18 hãy thêm cờ <code>--experimental-strip-types</code>):</p>

<pre><code class="language-bash">node chay/swarch-6-6-lab/01-audit-strategic-ddd-gate.ts starter</code></pre>

<div class="out">=== Chapter 6 Strategic DDD Gate Audit [starter] ===
[FAIL] G1 — Ubiquitous Language &amp; Living Glossary (6.1) (violations=13)
  - [G1-UL] UNDERPOPULATED_GLOSSARY @ glossary/overnight-glossary.json: Found 2 terms (need &gt;= 5)
  - [G1-UL] BANNED_SYNONYM_IN_CODE @ src/contexts/overnight-access/pass-manager.ts: Uses banned vague/CRUD term "GenericPass"
  - [G1-UL] BANNED_SYNONYM_IN_CODE @ src/contexts/overnight-access/pass-manager.ts: Uses banned vague/CRUD term "PassManager"
  - [G1-UL] MISSING_UBIQUITOUS_SYMBOL @ src/contexts/: Required domain symbol "OvernightAccessPermit" not found in contexts
…
[FAIL] G2 — Subdomain Portfolio &amp; Investment Guard (6.2) (violations=4)
  - [G2-SUB] NOT_INVENTED_HERE_MISCLASSIFICATION @ portfolio/labflow-phase2-subdomains.json: Subdomain "campus-sms-alert" has low differentiation (1) + HIGH offTheShelfFit yet marked CORE
  - [G2-SUB] CORE_VENDOR_LOCK_IN @ src/contexts/overnight-access/pass-manager.ts: Core subdomain directly references vendor SDK @vendor/sms-gateway
  - [G2-SUB] SUPPORTING_OVER_ENGINEERED @ src/contexts/facility-roster: Supporting subdomain has 6 .ts files (limit &lt;= 3)
  - [G2-SUB] GENERIC_MISSING_SANDBOX_GUARD @ src/contexts/campus-sms-alert: Generic SMS context missing fail-closed SandboxSmsAdapter / SandboxGuardError
[FAIL] G3 — Bounded Context Ownership &amp; Isolation (6.3) (violations=9)
  - [G3-BC] AMBIGUOUS_TEAM_OWNERSHIP @ src/contexts/overnight-access/context-manifest.json: Context "OvernightAccess" has 2 owner teams (must be exactly 1)
  - [G3-BC] SHARED_GOD_MODEL_EXISTS @ src/shared/god-pass-model.ts: Shared God Model file couples multiple bounded contexts
  - [G3-BC] CROSS_CONTEXT_INTERNAL_IMPORT @ src/contexts/overnight-access/pass-manager.ts: Imports another context internal/ folder directly instead of contracts/
  - [G3-BC] CROSS_CONTEXT_SQL_ACCESS @ src/contexts/overnight-access/pass-manager.ts: Accesses foreign DB table prefix "roster_*" inside context "overnight-access"
[FAIL] G4 — Context Map, Fail-Closed ACL &amp; OHS/PL (6.4) (violations=5)
  - [G4-MAP] CONFORMIST_TO_LEGACY_BBOM @ context-map/labflow-phase2-context-map.json: Relationship REL-P2-01 connects to legacy BBOM "legacy-building-badge" with "CONFORMIST" instead of ACL
  - [G4-MAP] OHS_WITHOUT_VERSIONED_PL @ context-map/labflow-phase2-context-map.json: Relationship REL-P2-03 uses OHS_PL without versioned publishedLanguageSchema
  - [G4-MAP] PASS_THROUGH_ACL_SUBSTRING_MATCH @ src/contexts/overnight-access/acl/naive-badge-adapter.ts: ACL uses unsafe substring match zones.includes("KHU_LAB_DEM") vulnerable to partial-match bypass (e.g. KHU_LAB_DEM_CU)
  - [G4-MAP] DIRECT_LEGACY_IMPORT_BYPASS @ src/contexts/overnight-access/pass-manager.ts: Core/non-ACL file imports legacy-badge-facade directly
  - [G4-MAP] OHS_PRIVATE_PII_LEAK @ src/contexts/facility-roster: FacilityRoster exposes internal private_mobile_phone field
[FAIL] G5 — EventStorming, Domain Story &amp; ADR-0041 (6.5) (violations=13)
  - [G5-ES] MISSING_PIVOTAL_EVENTS @ workshop/overnight-eventstorming-board.json: No pivotalEvents declared to anchor context boundaries
  - [G5-ES] NON_PAST_TENSE_EVENT @ workshop/overnight-eventstorming-board.json: Event "CheckBuddy" (EVT-1) is not named in past tense
  - [G5-ES] ORPHAN_COMMAND @ workshop/overnight-eventstorming-board.json: Command "RequestOvernightPermit" (CMD-1) has no triggering actorOrPolicy
  - [G5-ES] EXTERNAL_SYSTEM_AS_AGGREGATE @ workshop/overnight-eventstorming-board.json: Command "RecordSmokeHazard" targets external legacy system as an Aggregate
  - [G5-ES] UNOWNED_OR_OPEN_HOTSPOT @ workshop/overnight-eventstorming-board.json: Hotspot HOT-1 has no owner or remains OPEN (whiteboard graveyard)
  - [G5-ES] DOMAIN_STORY_GAP @ workshop/overnight-eventstorming-board.json: Domain Story step 2 (VerifyLegacyBadgeClearance -&gt; BadgeClearanceVerified) missing from EventStorming board
  - [G5-ES] MISSING_ADR_0041 @ docs/adr/20261206-labflow-strategic-ddd-overnight-access.md: ADR-0041 MADR file missing
[FAIL] G6 — Executable Context Modules &amp; E2E Readiness (violations=5)
  - [G6-RUN] MISSING_RUNTIME_MODULE @ src/contexts/overnight-access/domain/overnight-access-permit.ts: Required runtime bounded-context module missing
…
Summary: 0/6 gates passed | totalViolations=49</div>

<p>Soi kỹ hai tệp khởi đầu gây ra các lỗ hổng nặng nhất khi chạy thật — <code>starter/src/contexts/overnight-access/pass-manager.ts</code> và <code>starter/src/contexts/overnight-access/acl/naive-badge-adapter.ts</code>. Để thấy rõ <strong>dòng nào vi phạm cổng nào</strong> trong <code>pass-manager.ts</code>: dòng import <code>GenericPass</code> cùng tên mơ hồ <code>PassManager</code>/<code>doPermit</code> vi phạm <strong>G1</strong> (và <strong>G3</strong> vì dùng God Model chung), hằng <code>@vendor/sms-gateway</code> vi phạm <strong>G2</strong> (khoá lõi Core vào SDK hãng), dòng import <code>/internal/</code> và câu SQL <code>FROM roster_officers</code> vi phạm <strong>G3</strong> (xuyên tường rào Bounded Context), còn dòng import thẳng <code>legacy-badge-facade</code> và lấy cột <code>private_mobile_phone</code> vi phạm <strong>G4</strong> (vượt mặt ACL &amp; rò PII):</p>

<pre><code class="language-typescript">// starter/src/contexts/overnight-access/pass-manager.ts (trích đoạn — cố ý cài lỗi)
import type { GenericPass } from '../../shared/god-pass-model.ts'; // G1 (từ cấm) + G3 (God Model dùng chung)
import { fetchRawLegacyBadgeRecord } from '../../legacy/legacy-badge-facade.ts'; // G4 (import thẳng hệ cũ ngoài acl/)
import { readInternalSmokePpm } from '../environmental-safety/internal/room-sensor-store.ts'; // G3 (import chéo /internal/)
import { checkBadgeNaive } from './acl/naive-badge-adapter.ts';

const VENDOR_SDK_MARKER = '@vendor/sms-gateway'; // G2 (lõi Core bị khoá vào SDK hãng)

export class PassManager { // G1 (tên lớp mơ hồ bị cấm)
  doPermit(id: string, studentIds: string[], badgeId: string, roomCode: string): GenericPass { // G1 (tên hàm cấm) + G6 (thiếu luật cặp đôi)
    const rawLine = fetchRawLegacyBadgeRecord(badgeId) ?? ''; // G4 (chuỗi hệ cũ thô lọt vào lõi Core)
    const check = checkBadgeNaive(badgeId); // G4 (gọi bộ kiểm mở lỗi / so chuỗi con)
    const smokePpm = readInternalSmokePpm(roomCode); // G3 (đọc thẳng kho nội bộ ngữ cảnh khác)
    const crossSql = 'SELECT private_mobile_phone FROM roster_officers WHERE room = ?'; // G3 (SQL chéo bảng) + G4 (rò PII riêng tư)
    return { id, studentIds, roomCode, status: check.allowed ? 1 : 0, smokePpm,
      dutyOfficerPrivatePhone: crossSql + VENDOR_SDK_MARKER, rawBadgeLine: rawLine };
  }
}</code></pre>

<pre><code class="language-typescript">// starter/src/contexts/overnight-access/acl/naive-badge-adapter.ts (lỗi fail-open — gặp mã lạ lại mở cửa — &amp; so chuỗi con)
export function checkBadgeNaive(badgeId: string): { allowed: boolean; reason: string } {
  const raw = fetchRawLegacyBadgeRecord(badgeId);
  if (!raw) return { allowed: false, reason: 'NOT_FOUND' };
  const parts = raw.split('|');
  const status = parts[1] ?? '';
  const zones = parts[2] ?? '';
  // LỖI 1: Fail-open (mở cửa khi gặp mã lạ) — chỉ chặn đúng TAM_KHOA_AN_NINH; mã lạ MA_LA_08 lọt cửa!
  if (status === 'TAM_KHOA_AN_NINH') return { allowed: false, reason: 'SUSPENDED' };
  // LỖI 2: So chuỗi con cho vào nhầm vùng cũ "KHU_A,KHU_LAB_DEM_CU" (CARD-913)
  //        và cũng không từ chối bản ghi dị dạng "KHU_A;NOTE=ok,KHU_LAB_DEM" (CARD-912)!
  if (zones.includes('KHU_LAB_DEM')) return { allowed: true, reason: 'OK_NAIVE' };
  return { allowed: false, reason: 'NO_ZONE' };
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tắt bớt luật kiểm toán hoặc sửa đẹp file JSON mà không sửa mã nguồn.</strong> Dưới áp lực deadline sprint, hai lỗi kinh điển rất hay xảy ra: (1) mở <code>lib/strategic-ddd-audit-core.ts</code> tắt bớt điều kiện hoặc dùng <code>import()</code> động để lách máy quét (bị chặn bởi <code>DYNAMIC_IMPORT_EVASION</code>), và (2) viết <code>labflow-phase2-context-map.json</code> thật đẹp ghi <code>pattern: "ACL"</code> nhưng mã lõi vẫn import thẳng <code>legacy-badge-facade.ts</code>. Tài liệu DDD chiến lược chỉ bảo vệ được hệ thống khi mã và hợp đồng JSON bị kiểm chéo cùng nhau trên mọi pull request.</p></div>

<h3>3. Gợi ý 3 bậc — chỉ mở bậc tiếp theo khi thật sự bị kẹt</h3>

<p>Hãy tự tay sửa trong <code>my-fix/</code> trước. Chỉ đọc Bậc 1 khi mất phương hướng, Bậc 2 khi cần đúng tên hợp đồng mà máy chấm kiểm, và Bậc 3 cho các góc khuất lúc chạy thật.</p>

<div class="callout ok">
  <p><strong>💡 Gợi ý Bậc 1 — Hướng nghĩ (bắt đầu từ đâu):</strong></p>
  <ul>
    <li><strong>Bắt đầu từ không gian bài toán và từ vựng (G1 + G2):</strong> Trước khi chạm SQLite, hãy sửa <code>overnight-glossary.json</code> và <code>labflow-phase2-subdomains.json</code>. Tự hỏi: "Gửi tin nhắn SMS có phải lợi thế cạnh tranh độc quyền của LabFlow AI không?" Không — dù kỹ thuật viễn thông phức tạp, thị trường có sẵn dịch vụ dùng ngay, nên nó là <strong>Generic (Miền chung)</strong>.</li>
    <li><strong>Dựng tường rào trước khi viết nghiệp vụ (G3 + G4):</strong> Giao đúng 1 đội sở hữu cho mỗi ngữ cảnh và mở thư mục <code>contracts/</code> rõ ràng. Mọi tệp nằm ngoài <code>overnight-access/acl/</code> tuyệt đối không được nhìn thấy chuỗi dấu gạch đứng hay mã cũ như <code>HIEU_LUC</code>.</li>
    <li><strong>Đi trọn dòng thời gian từ đầu tới cuối (G5):</strong> Soi từng bước 1→6 trong <code>overnight-domain-story.json</code> và bảo đảm mỗi bước có đủ Command (Lệnh), Aggregate (Cụm nhất quán), Domain Event (Sự kiện miền thì quá khứ) và Policy (Chính sách) khi nhảy sang ngữ cảnh khác.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Gợi ý Bậc 2 — Đúng hợp đồng mà <code>strategic-ddd-audit-core.ts</code> kiểm tra:</strong></p>
  <ul>
    <li><strong>G1:</strong> Điền &gt;= 5 thuật ngữ trong <code>glossary/overnight-glossary.json</code> gắn các biểu tượng <code>OvernightAccessPermit</code>, <code>BuddyPair</code>, <code>requestOvernightPermit</code>, <code>revokeForEvacuation</code>, <code>EvacuationLockActivated</code>, đồng thời xoá sạch <code>GenericPass</code>, <code>PassManager</code>, <code>doPermit</code>, <code>updatePassStatus</code>, <code>isOk</code> khỏi mọi tệp trong <code>src/contexts/</code>.</li>
    <li><strong>G2:</strong> Sửa <code>campus-sms-alert</code> sang <code>GENERIC</code>; thu gọn <code>src/contexts/facility-roster/</code> còn <code>&lt;= 3</code> tệp <code>.ts</code> (<code>contracts/duty-roster-v1.ts</code> + <code>roster-ohs-service.ts</code>); cài <code>SandboxSmsAdapter</code> + <code>SandboxGuardError</code> trong <code>campus-sms-alert/</code>.</li>
    <li><strong>G3 &amp; G4:</strong> Xoá <code>src/shared/god-pass-model.ts</code>; để <code>overnight-access</code> chỉ có 1 chủ sở hữu <code>["Team-Access"]</code>; mở <code>contracts/safety-events.ts</code> ở <code>environmental-safety</code> để <code>overnight-access</code> không import <code>/internal/</code>; đổi <code>REL-P2-01</code> thành <code>"ACL"</code> và thêm <code>"publishedLanguageSchema": "labflow.duty-roster.v1"</code> vào <code>REL-P2-03</code>.</li>
    <li><strong>G5:</strong> Khai báo <code>pivotalEvents</code> khác rỗng (ví dụ <code>OvernightPermitApproved</code>, <code>EvacuationLockActivated</code>), đổi <code>CheckBuddy</code>/<code>LockRoom</code> sang thì quá khứ, gán chủ trì + trạng thái đã xử lý cho <code>HOT-1</code>/<code>HOT-2</code>, phủ đủ 6 bước Domain Story và thêm <code>docs/adr/20261206-labflow-strategic-ddd-overnight-access.md</code> theo mẫu <strong>MADR 4.0 + hai mục mở rộng của khoá</strong> (<code>### Revisit Trigger</code> và <code>### When NOT to use</code>, đặt trong <code>## More Information</code>) — đủ 7 tiêu đề mà máy kiểm đếm (<code>Context and Problem Statement</code>, <code>Decision Drivers</code>, <code>Considered Options</code>, <code>Decision Outcome</code>, <code>Consequences</code>, <code>Revisit Trigger</code>, <code>When NOT to use</code>).</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>💡 Gợi ý Bậc 3 — Checklist chạy thật &amp; bảo mật cho Cổng G6:</strong></p>
  <ul>
    <li><strong>Phân tích ACL đóng lỗi (fail-closed — gặp dữ liệu lạ là chặn ngay, trái ngược với <em>fail-open</em> — mở cửa cho qua khi gặp mã lạ/lỗi):</strong> Tách chuỗi hệ cũ bằng <code>|</code> (bắt buộc đúng 4 trường và khớp <code>badgeId</code>). Chỉ chấp nhận trạng thái khi <code>statusCode === 'HIEU_LUC'</code>; từ chối rõ <code>TAM_KHOA_AN_NINH</code>; mọi mã khác đều trả <code>REJECTED_BY_ACL</code> (<code>UNKNOWN_BADGE_STATUS:...</code>). Tách vùng bằng dấu phẩy <code>,</code>, kiểm từng token bằng <code>/^[A-Z0-9_]+&#36;/</code> (từ chối đóng lỗi bản ghi dị dạng <code>CARD-912</code>) rồi mới so khớp nguyên token <code>tokens.includes('KHU_LAB_DEM')</code> để từ chối chuỗi khớp một phần như <code>KHU_LAB_DEM_CU</code> (<code>CARD-913</code>).</li>
    <li><strong>Khử trùng lặp cho BuddyPair:</strong> Khử trùng mã sinh viên bằng <code>new Set(...)</code> trước khi kiểm <code>unique.length &gt;= 2</code> để ngăn chiêu truyền <code>['SE180501', 'SE180501']</code> nhằm lách quy tắc đi theo cặp!</li>
    <li><strong>Kiểm tra ranh giới tuần tự hoá JSON:</strong> Cho <code>EvacuationLockActivated</code> đi qua <code>JSON.parse(JSON.stringify(pivotalEvent))</code> trước khi đưa vào <code>handleEvacuationLockActivated</code> để chứng minh hợp đồng liên ngữ cảnh không dính tham chiếu đối tượng sống hay kết nối CSDL — giữ đường tách dịch vụ sau này thật nhẹ mà hôm nay chưa phải trả giá microservice.</li>
  </ul>
</div>

<p><strong>Góc kẻ xấu &amp; sự cố (kịch bản mô phỏng trên LabFlow Giai đoạn 2 — 3 nhóm lỗ hổng mà lời giải đóng kín):</strong></p>
<ul>
  <li><strong>1. Khớp chuỗi con nhầm vùng, bản ghi dị dạng &amp; trôi mã trạng thái mở cửa (<code>fail-open</code> — <code>CARD-913</code>, <code>CARD-912</code> &amp; <code>CARD-915</code>):</strong> Khi hệ cũ lưu danh sách khu vực trong một chuỗi phẳng, gọi <code>zones.includes('KHU_LAB_DEM')</code> trên thẻ chỉ có vùng cũ <code>KHU_A,KHU_LAB_DEM_CU</code> (<code>CARD-913</code>) gây leo thang đặc quyền thật sự vì <code>'KHU_LAB_DEM'</code> là chuỗi con của <code>'KHU_LAB_DEM_CU'</code> — người dùng vào nhầm vùng dù không có quyền. Riêng <code>CARD-912</code> (<code>KHU_A;NOTE=ok,KHU_LAB_DEM</code>) thực sự có chứa token <code>KHU_LAB_DEM</code> nên không phải lỗi "lọt quyền", mà là một <em>bản ghi dị dạng</em> (lẫn ký tự lạ <code>;NOTE=ok</code>) vẫn phải bị ACL từ chối theo nguyên tắc đóng lỗi (<code>MALFORMED_ZONE_TOKEN</code>) thay vì tin dữ liệu hỏng từ hệ cũ. Còn với <code>CARD-915</code>, khi phòng quản trị toà nhà tự thêm một mã trạng thái mới không báo trước (ví dụ <code>MA_LA_08</code>, ý nghĩa chưa biết), cách kiểm danh sách đen (<code>if (status === 'TAM_KHOA_AN_NINH')</code>) sẽ rơi vào <strong>mở cửa khi gặp mã lạ (fail-open)</strong>. Tách token theo dấu phẩy, lọc danh sách trắng bằng biểu thức chính quy, so khớp nguyên token và kiểm trạng thái vét cạn đóng chặt cả ba rủi ro.</li>
  <li><strong>2. Lỗ hổng logic nghiệp vụ qua vượt rào BuddyPair &amp; cửa hậu CRUD:</strong> Gọi <code>doPermit</code> chỉ với 1 sinh viên hoặc gọi <code>updatePassStatus(id, 1)</code> sau khi phòng đã khoá khói sẽ vô hiệu hoá quy định an toàn phòng lab. Mô hình hoá <code>OvernightAccessPermit</code> bằng hàm tạo bộc lộ ý định (<code>createBuddyPair</code>) và chuyển trạng thái tường minh (<code>revokeForEvacuation</code>) loại bỏ hoàn toàn setter trạng thái thô.</li>
  <li><strong>3. Rò rỉ dữ liệu cá nhân (PII Over-Exposure) &amp; tác dụng phụ không rào chắn:</strong> Trả thẳng <code>{ ...row }</code> từ <code>FacilityRoster</code> làm rò <code>private_mobile_phone</code> và <code>home_address</code> ra mọi ngữ cảnh hạ nguồn, trong khi gọi <code>sendRawSms</code> không có chốt môi trường biến bài test tự động thành bão SMS thật. DTO công bố tường minh (<code>DutyOfficerPublicView</code>) kết hợp <code>SandboxSmsAdapter</code> đóng lỗi chặn đứng cả hai rủi ro.</li>
</ul>

<h3>4. Bảng chấm điểm (Rubric — tổng 10 điểm)</h3>

<table>
  <thead>
    <tr><th>Tiêu chí (Cổng kiểm)</th><th>Điểm tối đa</th><th>Đạt trọn điểm</th><th>Đạt một phần</th><th>0 điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Ngôn ngữ chung &amp; Bảng thuật ngữ sống (G1)</strong></td><td>1,5</td><td>&gt;= 5 thuật ngữ song ngữ gắn mã; 0 từ cấm; đủ biểu tượng miền cốt lõi trong code.</td><td>Có bảng thuật ngữ nhưng còn sót 1–2 tên mơ hồ trong handler.</td><td>Còn dùng <code>PassManager</code>/<code>GenericPass</code> hoặc thiếu glossary.</td></tr>
    <tr><td><strong>2. Danh mục Miền con &amp; Đầu tư (G2)</strong></td><td>1,5</td><td>Sửa SMS thành GENERIC; 0 SDK hãng trong Core; <code>facility-roster</code> &lt;= 3 tệp; <code>SandboxSmsAdapter</code> đóng lỗi chạy đúng.</td><td>Sửa file JSON nhưng mã vẫn dính SDK hoặc thừa tệp Supporting.</td><td>Còn bẫy NIH hoặc thiếu chốt hộp cát SMS.</td></tr>
    <tr><td><strong>3. Tường rào Bounded Context (G3)</strong></td><td>2,0</td><td>Cả 4 manifest có đúng 1 đội sở hữu + <code>publicContracts</code>; 0 God Model; 0 import <code>/internal/</code>; 0 SQL chéo tiền tố; bảng SQLite tách <code>ov_</code>/<code>env_</code>.</td><td>Sửa manifest nhưng còn sót 1 đường import chéo hay God Model.</td><td>Còn <code>GenericPass</code> dùng chung hoặc 2 đội đồng sở hữu.</td></tr>
    <tr><td><strong>4. Context Map, ACL &amp; OHS/PL (G4)</strong></td><td>2,0</td><td><code>REL-P2-01</code> dùng <code>ACL</code>; facade hệ cũ nằm trọn trong <code>acl/</code>; 5 thẻ <code>CARD-904/909/912/913/915</code> xử lý chặt (từ chối vùng khớp một phần <code>CARD-913</code>, đóng lỗi bản ghi dị dạng <code>CARD-912</code> &amp; mã lạ <code>CARD-915</code>); OHS <code>labflow.duty-roster.v1</code> rò 0 PII.</td><td>Sửa file map nhưng ACL còn dùng <code>.includes()</code> hoặc lộ 1 cột riêng.</td><td>Vẫn để <code>CONFORMIST</code> hoặc để lọt mã lạ <code>MA_LA_08</code>.</td></tr>
    <tr><td><strong>5. EventStorming, Domain Story &amp; ADR-0041 (G5)</strong></td><td>1,5</td><td>Phủ 6/6 bước kịch bản; sự kiện thì quá khứ; có Pivotal Events; mọi điểm nóng có chủ trì; <code>ADR-0041</code> theo MADR 4.0 + 2 mục mở rộng của khoá (đủ 7 tiêu đề máy kiểm đếm).</td><td>Sửa bảng workshop nhưng <code>ADR-0041</code> thiếu Revisit Trigger / Khi nào không dùng.</td><td>Sự kiện thì hiện tại, điểm nóng bỏ ngỏ hoặc thiếu ADR.</td></tr>
    <tr><td><strong>6. Chạy thật E2E &amp; Bằng chứng CI (G6)</strong></td><td>1,5</td><td><code>01-audit</code> đạt <code>6/6</code>, <code>04-run</code> chứng minh trọn luồng an toàn, <code>02-lab6-verify</code> đạt <code>6/6</code> (gồm mã thoát <code>1</code> trên starter), OpenJDK 21 đạt <code>0 violations</code>.</td><td>Audit xanh nhưng bỏ qua chạy thật hoặc bỏ bước OpenJDK 21.</td><td>Test đỏ hoặc sửa gian lận bộ kiểm toán.</td></tr>
  </tbody>
</table>

<h3>5. Đối chiếu bên Spring Boot &amp; Java 21 (chạy thật OpenJDK 21 + minh hoạ Spring Modulith / ArchUnit)</h3>

<p>Vì bạn chuyên sâu Node.js nhưng cũng học thêm Java/Spring Boot, cả 6 cổng DDD chiến lược đều ánh xạ 1–1 sang Java 21 và Spring Boot 3.x:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ngôn ngữ chung &amp; ACL (6.1 &amp; 6.4)</span><span class="lz-v">Kiểu hợp phân biệt TypeScript + <code>translateLegacyBadgeRecord</code> ↔ Java 21 <code>sealed interface BadgeAclResult</code> + <code>record</code> + <code>switch</code> vét cạn (trình biên dịch ép phải xử lý nhánh <code>BadgeRejectedByAcl</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Bounded Context (6.3)</span><span class="lz-v">Node.js <code>context-manifest.json</code> + <code>contracts/</code> ↔ Spring Modulith <code>@ApplicationModule(allowedDependencies = ...)</code> + <code>@NamedInterface("duty-roster-v1")</code> được kiểm tự động bằng <code>ApplicationModules.of(...).verify()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Hộp cát Miền chung (6.2)</span><span class="lz-v">Node.js <code>createSmsAlertPort(env, ...)</code> + <code>SandboxGuardError</code> ↔ Spring Boot <code>@Profile("!prod")</code> gắn mặc định <code>SandboxSmsAdapter</code> và chỉ bật cổng hãng thật khi <code>@Profile("prod")</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Chính sách EventStorming (6.5)</span><span class="lz-v">Node.js <code>EvacuationLockActivated</code> → <code>handleEvacuationLockActivated</code> ↔ Spring Modulith <code>@ApplicationModuleListener</code> lắng nghe bất đồng bộ sự kiện miền phát sang module khác.</span></div>
</div>

<p><strong>Chạy thật cổng OpenJDK 21 tệp đơn ngay bây giờ</strong> (đã chạy thật trên máy soạn với OpenJDK 21.0.9 — kiểm tĩnh G1–G5 trên <code>starter</code> so với <code>solution</code> và chạy demo Java 21 <code>sealed interface</code> cho ACL đóng lỗi + Pivotal Event; phần chạy sống SQLite G6 thực hiện ở Node.js):</p>

<pre><code class="language-bash">/opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home/bin/java chay/swarch-6-6-lab/03-JavaChapter6StrategicDddGate.java</code></pre>

<div class="out">=== Java 21 Static Chapter 6 Gate [starter] (checks G1-G5; G6 runs in Node.js) ===
verdict=FAIL violations=14
  - [G4-MAP] PASS_THROUGH_ACL_SUBSTRING_MATCH: src/contexts/overnight-access/acl/naive-badge-adapter.ts
  - [G1-UL] BANNED_SYNONYM: src/contexts/overnight-access/pass-manager.ts uses GenericPass
  - [G1-UL] BANNED_SYNONYM: src/contexts/overnight-access/pass-manager.ts uses PassManager
  - [G1-UL] BANNED_SYNONYM: src/contexts/overnight-access/pass-manager.ts uses doPermit
  - [G1-UL] BANNED_SYNONYM: src/contexts/overnight-access/pass-manager.ts uses updatePassStatus
  - [G2-SUB] CORE_VENDOR_LOCK_IN: src/contexts/overnight-access/pass-manager.ts
  - [G3-BC] SHARED_GOD_MODEL_IMPORT: src/contexts/overnight-access/pass-manager.ts
  - [G3-BC] CROSS_CONTEXT_INTERNAL_IMPORT: src/contexts/overnight-access/pass-manager.ts
  - [G4-MAP] DIRECT_LEGACY_IMPORT_BYPASS: src/contexts/overnight-access/pass-manager.ts
  - [G2-SUB] SUPPORTING_OVER_ENGINEERED: facility-roster has 6 files
  - [G3-BC] AMBIGUOUS_TEAM_OWNERSHIP: overnight-access shared by 2 teams
  - [G4-MAP] CONFORMIST_TO_LEGACY_BBOM: labflow-phase2-context-map.json
  - [G5-ES] MISSING_ADR_0041: docs/adr/20261206-labflow-strategic-ddd-overnight-access.md
  - [G5-ES] MISSING_PIVOTAL_EVENTS: overnight-eventstorming-board.json
=== Java 21 Static Chapter 6 Gate [solution] (checks G1-G5; G6 runs in Node.js) ===
verdict=PASS violations=0
=== Java 21 Sealed-Interface Fail-Closed Badge ACL &amp; Policy Demo ===
  CARD-904 -&gt; ALLOWED (validUntil=23:59)
  CARD-909 -&gt; DENIED (BADGE_SUSPENDED)
  CARD-912 -&gt; REJECTED_BY_ACL (MALFORMED_ZONE_TOKEN)
  CARD-913 -&gt; DENIED (NO_OVERNIGHT_ZONE)
  CARD-915 -&gt; REJECTED_BY_ACL (UNKNOWN_BADGE_STATUS:MA_LA_08)
  PivotalEvent -&gt; schema=labflow.safety-events.v1 | room=LAB-B204 | smokePpm=420 =&gt; RevokeOvernightPermit(LAB-B204)</div>

<p><strong>Đọc thêm (không bắt buộc, không nằm trong yêu cầu nộp bài, và CHƯA biên dịch hay chạy trong bài này) — cấu hình minh hoạ Spring Boot 3.x + Spring Modulith + ArchUnit:</strong> Nếu bạn mới chỉ quen Node.js, hãy đọc từng chú thích Java (annotation) dưới đây theo đúng thứ tương đương vừa làm: <code>@NamedInterface("duty-roster-v1")</code> giống như gắn nhãn công khai cho thư mục <code>contracts/</code> để module khác được phép gọi, còn <code>@ApplicationModule(allowedDependencies = ...)</code> giống tệp <code>context-manifest.json</code> liệt kê chính xác danh sách module thượng nguồn mà module hiện tại được phép phụ thuộc. Cú pháp <code>module::interface</code> (ví dụ <code>"facilityroster::duty-roster-v1"</code>) nghĩa là "chỉ được phép gọi đúng giao diện công khai <code>duty-roster-v1</code> của module <code>facilityroster</code>, cấm đụng phần nội bộ". Lưu ý thêm: với <code>archunit-junit5</code>, quy tắc <code>@ArchTest</code> chỉ chạy khi đặt trong một lớp test riêng có gắn <code>@AnalyzeClasses(packages = "com.labflow")</code>, nên bắt buộc tách riêng khỏi lớp <code>@Test</code> của Spring Modulith (cả khối dưới đây chỉ minh hoạ cấu trúc, chưa biên dịch trong sandbox vì máy soạn không cài dự án Maven/Gradle có sẵn Spring Modulith và ArchUnit; hành vi kiểm ranh giới và ACL đóng lỗi tương đương đã chạy thật ở bản Node.js và OpenJDK 21 phía trên):</p>

<pre><code class="language-java">// Minh hoạ Spring Boot 3.x + Spring Modulith + ArchUnit (CHƯA biên dịch và không chạy trong sandbox)
// 1. Giao diện OHS + Published Language có tên rõ trong facilityroster/contracts/package-info.java
@org.springframework.modulith.NamedInterface("duty-roster-v1")
package com.labflow.facilityroster.contracts;

// 2. Danh sách phụ thuộc được phép của OvernightAccess (cấm chạm vào internal của EnvironmentalSafety!)
@org.springframework.modulith.ApplicationModule(
    allowedDependencies = {
        "environmentalsafety::safety-events-v1",
        "facilityroster::duty-roster-v1",
        "campussmsalert::sms-alert-v1"
    }
)
package com.labflow.overnightaccess;

// 3. Bộ lắng nghe Policy phản ứng với Pivotal Event EvacuationLockActivated liên module
@Component
class RevokePermitsOnEvacuationPolicy {
    @ApplicationModuleListener
    void on(EvacuationLockActivated event) {
        overnightPermitUseCase.revokeAllApprovedInRoom(event.roomCode(), event.smokePpm());
    }
}

// 4a. Test JUnit 5 của Spring Modulith kiểm tự động ranh giới Bounded Context
class Chapter6ModulithBoundaryTest {
    @Test
    void verifyModulithBoundaries() {
        ApplicationModules.of(LabFlowApplication.class).verify();
    }
}

// 4b. Test ArchUnit JUnit 5 (tách lớp riêng có @AnalyzeClasses; cần phụ thuộc archunit-junit5)
@AnalyzeClasses(packages = "com.labflow")
class Chapter6LegacyAclArchTest {
    @ArchTest
    static final ArchRule legacy_badge_facade_stays_inside_acl =
        noClasses().that().resideOutsideOfPackage("..overnightaccess.acl..")
            .should().dependOnClassesThat().resideInAPackage("..legacy.badge..")
            .because("Only the fail-closed ACL may touch LegacyBuildingBadgeSystem");
}</code></pre>

<h3>6. 🛠 Mốc dự án 6: Bàn giao bản thiết kế DDD chiến lược &amp; bộ tài liệu sống cho đề tài cuối khoá</h3>

<p>Bây giờ hãy áp toàn bộ Chương 6 vào <strong>đề tài dự án xuyên suốt bạn đã đăng ký ở Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a></strong> (nối thẳng với lõi Hexagonal có chọn lọc bạn đã dựng ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-6-lab">Mốc dự án 5</a>). Mốc dự án 6 biến tập yêu cầu còn mơ hồ thành năm sản phẩm DDD chiến lược lưu trong Git để bạn mang thẳng lên hội đồng bảo vệ SWP391/SEP490 hoặc buổi phỏng vấn backend:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Living Glossary (6.1)</span><span class="lz-v">Commit <code>glossary/&lt;core-context&gt;-glossary.json</code> gồm &gt;= 5 thuật ngữ song ngữ, bất biến, <code>codeSymbols</code> bắt buộc và <code>bannedSynonyms</code> được kiểm tự động trong CI.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Danh mục Miền con (6.2)</span><span class="lz-v">Phân loại mọi miền con của đề tài thành Core / Supporting / Generic theo 2 trục (Khác biệt × Phức tạp + Độ khớp đồ sẵn) và khớp với các hạng kỹ thuật ở Mốc dự án 5.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Manifest Bounded Context (6.3)</span><span class="lz-v">Vạch 3–5 Bounded Context logic bên trong Modular Monolith (đúng 1 đội sở hữu mỗi ngữ cảnh, tiền tố bảng CSDL riêng, thư mục <code>contracts/</code> tường minh, không God Model).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Context Map + ACL đóng lỗi (6.4)</span><span class="lz-v">Commit <code>context-map/&lt;project&gt;-context-map.json</code> vẽ trung thực chiều U/D, bọc ít nhất một hệ ngoài/hệ cũ sau ACL đóng lỗi và gắn phiên bản cho một hợp đồng OHS + Published Language.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Domain Story + EventStorming + ADR (6.5)</span><span class="lz-v">Commit một kịch bản Domain Story 5–7 bước, một bảng EventStorming mức thiết kế đồng bộ (có Pivotal Events và điểm nóng có chủ trì), cùng ADR chiến lược (MADR 4.0 + hai mục mở rộng của khoá: <code>Revisit Trigger</code> và <code>When NOT to use</code> trong <code>More Information</code>), rồi gắn tag <code>milestone-6</code>.</span></div>
</div>

<p><strong>Mốc dự án 6 trông ra sao với từng đề tài gợi ý từ Bài 0.8:</strong></p>

<table>
  <thead>
    <tr><th>Đề tài đã đăng ký</th><th>Từ đa nghĩa cần tách qua các BC</th><th>Điểm nhấn Core vs. Generic</th><th>ACL hệ ngoài/cũ + Sự kiện bản lề (Pivotal Event)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI (Mặc định)</strong></td><td><code>Pass</code> → <code>OvernightAccessPermit</code> (OvernightAccess) vs. <code>RoomSafetyState</code> (EnvironmentalSafety) vs. <code>DutyOfficerPublicView</code> (FacilityRoster).</td><td>Core: OvernightAccess, EnvironmentalSafety · Supporting: FacilityRoster · Generic: CampusSmsAlert (sandbox).</td><td>ACL cho <code>LegacyBuildingBadgeSystem</code> · Pivotal Event: <code>EvacuationLockActivated</code>.</td></tr>
    <tr><td><strong>2. CT-Ticket (Bán vé sự kiện)</strong></td><td><code>Vé (Ticket)</code> → <code>SeatReservation</code> (Checkout) vs. <code>GateBarcodePass</code> (CheckIn) vs. <code>RefundableLineItem</code> (Settlement).</td><td>Core: SeatInventory &amp; Checkout · Supporting: EventCatalog (OHS v1) · Generic: Thanh toán/Email (sandbox).</td><td>ACL cho mã webhook VNPay/MoMo · Pivotal Event: <code>OrderPaidAndSeatsCommitted</code>.</td></tr>
    <tr><td><strong>3. MediQueue (Đặt lịch phòng khám)</strong></td><td><code>Lượt khám (Visit)</code> → <code>AppointmentSlot</code> (Scheduling) vs. <code>TriageEncounter</code> (ClinicalQueue) vs. <code>InsuranceClaim</code> (Billing).</td><td>Core: Phân loại ưu tiên &amp; Đặt lịch · Supporting: ClinicDirectory (OHS v1) · Generic: SMS nhắc lịch (sandbox).</td><td>ACL cho bảng mã HIS/BHXH cũ của bệnh viện · Pivotal Event: <code>EmergencyTriageEscalated</code>.</td></tr>
    <tr><td><strong>4. FreshRoute (Giao hàng chuỗi lạnh)</strong></td><td><code>Chuyến hàng (Shipment)</code> → <code>ColdDispatchOrder</code> (Dispatch) vs. <code>ThermalChainLog</code> (Telemetry) vs. <code>CarrierInvoice</code> (Billing).</td><td>Core: ColdDispatch &amp; ThermalSafety · Supporting: WarehouseDirectory (OHS v1) · Generic: Bản đồ/SMS.</td><td>ACL cho tệp CSV kho cũ từ ERP · Pivotal Event: <code>ThermalExcursionDetected</code>.</td></tr>
    <tr><td><strong>5. FPT-PeerTutor (Gia sư 1–1)</strong></td><td><code>Buổi học (Session)</code> → <code>BookedLesson</code> (Scheduling) vs. <code>EscrowMilestone</code> (EscrowBilling) vs. <code>AttendanceRecord</code> (Quality).</td><td>Core: Ghép cặp &amp; Ký quỹ · Supporting: SubjectTaxonomy (OHS v1) · Generic: VideoCall/Auth/Email.</td><td>ACL cho cổng xác thực học vụ/SSO của trường · Pivotal Event: <code>SessionDisputeOpened</code>.</td></tr>
    <tr><td><strong>6. Đề tài tự chọn</strong></td><td>Chọn 1 danh từ nghiệp vụ bị quá tải nghĩa trong app của bạn và tách thành 2–3 mô hình riêng theo ngữ cảnh.</td><td>Chỉ rõ ít nhất 1 Core, 1 Supporting mỏng và 1 Generic có hộp cát đóng lỗi.</td><td>Bọc 1 API ngoài hoặc hệ cũ sau ACL đóng lỗi và chốt 1 Pivotal Event.</td></tr>
  </tbody>
</table>

<p><strong>Mẫu <code>ADR-0041</code> chép dùng được ngay (MADR 4.0 + hai mục mở rộng của khoá — <code>### Revisit Trigger</code> và <code>### When NOT to use</code> đặt trong <code>## More Information</code>, khớp đủ 7 tiêu đề máy kiểm đang đếm; front-matter chuẩn MADR gồm <code>status</code>, <code>date</code>, <code>decision-makers</code>, <code>consulted</code>, <code>informed</code> kèm siêu dữ liệu theo dõi của khoá <code>id</code>, <code>related-adrs</code> — trích nguyên văn từ <code>chay/swarch-6-6-lab/solution/docs/adr/20261206-labflow-strategic-ddd-overnight-access.md</code>):</strong></p>

<pre><code class="language-text">---
status: accepted
date: 2026-12-06
decision-makers: Team-Access Lead, Team-Safety Lead, LabFlow Architect
consulted: Team-CampusOps, Team-Platform, Campus Security Desk
informed: LabFlow Engineering Teams
id: 20261206-labflow-strategic-ddd-overnight-access
related-adrs: ADR-0036, ADR-0037, ADR-0038, ADR-0039, ADR-0040
---

# ADR-0041: Strategic DDD Boundaries, Fail-Closed Legacy Badge ACL, and EventStorming Governance for LabFlow AI Phase 2 (Overnight Lab Access)

## Context and Problem Statement
LabFlow AI is expanding into Phase 2 with an **Overnight Lab Access &amp; Safety Clearance** capability so student teams working on SWP391/SEP490 projects can stay in engineering labs after 21:00 safely. The expansion touches four distinct capabilities: approving overnight permits under a mandatory two-student Buddy Pair rule, monitoring lab smoke sensors (simulated threshold &#96;150 ppm&#96; for teaching, not a real fire-safety standard) to trigger emergency evacuation locks, publishing the building duty-officer shift roster, and sending emergency SMS alerts. It must also integrate with the university's existing &#96;LegacyBuildingBadgeSystem&#96; (&#96;BLDG_ACCESS_V1&#96;), which emits raw pipe-delimited Vietnamese records (&#96;CARD-904|HIEU_LUC|KHU_A,KHU_LAB_DEM|23:59&#96;). In the initial Phase-2 draft, the team reused a shared &#96;GenericPass&#96; God Model, misclassified SMS delivery as a &#96;CORE&#96; subdomain, assigned two teams to co-own &#96;OvernightAccess&#96;, connected as &#96;CONFORMIST&#96; to the legacy badge system using substring matching (&#96;.includes("KHU_LAB_DEM")&#96;), exposed personal officer phone numbers from a bloated 6-file &#96;FacilityRoster&#96;, and left EventStorming hotspots unowned and out of sync with the Domain Story.

## Decision Drivers
* Enforce one crisp Ubiquitous Language inside &#96;OvernightAccess&#96; (&#96;OvernightAccessPermit&#96;, &#96;BuddyPair&#96;, &#96;BadgeClearanceResult&#96;, &#96;EvacuationLockActivated&#96;) verified in CI via a Living Glossary.
* Concentrate engineering effort on the two Core Subdomains (&#96;OvernightAccess&#96; and &#96;EnvironmentalSafety&#96;), keep Supporting &#96;FacilityRoster&#96; thin (2 files + OHS/PL &#96;labflow.duty-roster.v1&#96;), and isolate Generic &#96;CampusSmsAlert&#96; behind a fail-closed &#96;SandboxSmsAdapter&#96;.
* Maintain strict Bounded Context isolation inside the existing &#96;labflow-modular-monolith&#96; deployment unit (one owning team per context, dedicated table prefixes &#96;ov_&#96;/&#96;env_&#96;/&#96;roster_&#96;/&#96;sms_&#96;, zero shared God Models, zero cross-context internal imports or SQL).
* Protect &#96;OvernightAccess&#96; from &#96;LegacyBuildingBadgeSystem&#96; contract drift — partial substring matches (&#96;KHU_A,KHU_LAB_DEM_CU&#96; on &#96;CARD-913&#96;), malformed records (&#96;KHU_A;NOTE=ok,KHU_LAB_DEM&#96; on &#96;CARD-912&#96;), and unannounced status codes (&#96;MA_LA_08&#96; on &#96;CARD-915&#96;) — with a fail-closed Anti-Corruption Layer (&#96;acl/&#96;).
* Keep &#96;overnight-domain-story.json&#96; and &#96;overnight-eventstorming-board.json&#96; 100% traceable in Git so workshop hotspots never rot into a whiteboard graveyard.

## Considered Options
* Option A: Single shared &#96;GenericPass&#96; model + Conformist parsing of &#96;LegacyBuildingBadgeSystem&#96; + custom in-house SMPP SMS stack
* Option B: Strategic DDD boundaries inside &#96;labflow-modular-monolith&#96; (4 single-owner Bounded Contexts, 2 Core / 1 Thin Supporting OHS+PL / 1 Generic Sandbox, fail-closed ACL for &#96;LegacyBuildingBadgeSystem&#96;, Living Glossary + EventStorming CI audit)
* Option C: Split the 4 Phase-2 contexts immediately into 4 separate microservices with separate Kubernetes deployments and Kafka brokers

## Decision Outcome
Chosen option: "Option B: Strategic DDD boundaries inside &#96;labflow-modular-monolith&#96; with fail-closed Legacy Badge ACL and automated CI governance", because it captures all Strategic DDD safety and clarity benefits (zero bypass on solo permits, partial zone-token matches, malformed records, or unknown badge codes; zero leaked private officer PII; clean &#96;EvacuationLockActivated&#96; policy propagation) without paying distributed-network operational overhead prematurely on our small student/engineering team.

### Consequences
* Good, because &#96;OvernightAccess&#96; deterministically denies partial-match retired zones (&#96;CARD-913&#96;), rejects malformed records (&#96;CARD-912&#96;) and unknown status codes (&#96;CARD-915&#96;) fail-closed, and blocks solo overnight requests while remaining decoupled from &#96;LegacyBuildingBadgeSystem&#96; format changes.
* Good, because &#96;FacilityRoster&#96; shrinks from 6 bloated files to 2 thin files publishing &#96;labflow.duty-roster.v1&#96; with zero private PII leaked, and &#96;CampusSmsAlert&#96; cannot accidentally send real SMS outside &#96;prod&#96;.
* Good, because logical Bounded Context contracts are already JSON-serializable, keeping future physical extraction cheap if scaling or team autonomy demands it later.
* Bad, because every cross-context interaction requires an explicit contract (&#96;contracts/&#96;) and translation mapping rather than quick cross-table SQL joins, and teams must update &#96;overnight-glossary.json&#96;, &#96;labflow-phase2-context-map.json&#96;, and &#96;overnight-eventstorming-board.json&#96; alongside code changes.

### Confirmation
Verified automatically on every pull request by &#96;chay/swarch-6-6-lab/01-audit-strategic-ddd-gate.ts&#96;, &#96;chay/swarch-6-6-lab/02-lab6-verify.test.ts&#96;, &#96;chay/swarch-6-6-lab/04-run-strategic-ddd-lab6.ts&#96;, and &#96;chay/swarch-6-6-lab/03-JavaChapter6StrategicDddGate.java&#96;.

## Pros and Cons of the Options

### Option A: Shared &#96;GenericPass&#96; + Conformist legacy parsing + DIY SMS
* Good, because initial prototype coding takes fewer files and zero explicit DTO translation.
* Bad, because &#96;GenericPass&#96; invites status collisions across contexts, Conformist &#96;.includes()&#96; lets malformed or unknown legacy badge records unlock overnight lab doors, and building a DIY telecom SMS engine wastes Core engineering capacity on a Generic problem.

### Option B: Strategic DDD inside &#96;labflow-modular-monolith&#96; + Fail-Closed ACL + CI Gate
* Good, because each subdomain receives investment matching its business differentiation, each Bounded Context has exactly one owning team and dedicated DB table prefix, and automated CI gates enforce all 6 Strategic DDD checks before merge.
* Bad, because developers must resist shortcut imports into another context's &#96;internal/&#96; folder and maintain living JSON artifacts in Git.

### Option C: Four separate microservices from Day 1
* Good, because physical process boundaries make accidental cross-context imports impossible at the compiler level.
* Bad, because running 4 services, 4 databases, and distributed messaging for a small team adds heavy deployment, tracing, and partial-failure complexity before any independent scaling need exists (&#96;Bounded Context !== Microservice&#96;).

## More Information

### Revisit Trigger
Revisit physical extraction of &#96;EnvironmentalSafety&#96; or &#96;OvernightAccess&#96; out of &#96;labflow-modular-monolith&#96; into a standalone service only when: (1) high-frequency IoT smoke telemetry requires independent horizontal scaling or sub-second dedicated runtime isolation from HTTP permit requests, (2) two distinct product teams experience weekly release-train blocking despite clean &#96;contracts/&#96;, or (3) university security compliance mandates separate OS/network isolation for building-badge ACL traffic.

### When NOT to use
Do not create separate Bounded Contexts, Living Glossaries, Context Maps, and full Design-Level EventStorming workshops for a disposable 1-week hackathon prototype, a single-developer CRUD admin tool with 2–3 flat tables, or a thin Supporting catalog that has no domain language conflict and no legacy integration risk.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng rằng mỗi Bounded Context ở Mốc dự án 6 phải là một container Docker hay microservice riêng.</strong> Bài blog kỹ thuật năm 2019 của Shopify (<em>Deconstructing the Monolith</em>) mô tả việc chia ranh giới module chặt ngay bên trong một khối triển khai duy nhất để giữ năng suất phát triển và cô lập miền thay vì vội tách dịch vụ riêng. Hãy giữ các ngữ cảnh Mốc 6 bên trong một Modular Monolith và ghi rõ <code>Revisit Triggers</code> (điều kiện xem xét tách sau) ngay trong ADR.</p></div>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 6 — Đạt khi &amp; Checklist nộp bài:</strong></p>
  <ul>
    <li>Repo đề tài cuối khoá có commit hoặc tag tên <code>milestone-6</code> chứa đủ: (1) <code>glossary/*-glossary.json</code>, (2) <code>portfolio/*-subdomains.json</code>, (3) các tệp <code>context-manifest.json</code> đơn chủ sở hữu bên trong Modular Monolith, (4) <code>context-map/*-context-map.json</code> có ít nhất 1 ACL đóng lỗi và 1 hợp đồng OHS+PL gắn phiên bản, (5) cặp JSON Domain Story + EventStorming khớp nhau và ADR chiến lược (MADR 4.0 + hai mục mở rộng của khoá <code>Revisit Trigger</code> &amp; <code>When NOT to use</code>).</li>
    <li>Bạn đã chạy <code>01-audit-strategic-ddd-gate.ts my-fix --fail-on-error</code>, <code>04-run-strategic-ddd-lab6.ts</code>, <code>02-lab6-verify.test.ts</code> và <code>03-JavaChapter6StrategicDddGate.java</code> xanh toàn bộ.</li>
    <li><strong>Nộp bài:</strong> đường link repo + tag <code>milestone-6</code> + ảnh chụp terminal hiện rõ <code>Summary: 6/6 gates passed | totalViolations=0</code> và <code>pass 6 / fail 0</code>.</li>
  </ul>
</div>

<h3>7. 🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách A — Thêm chốt chống xử lý trùng (idempotent policy guard) cho cảm biến khói:</strong> Hiện tại <code>handleEvacuationLockActivated</code> chỉ tìm các giấy phép <code>APPROVED</code> nên phát lại sự kiện hai lần tình cờ vẫn an toàn — hãy mở rộng thêm bảng <code>ov_processed_events</code> lưu <code>eventId</code> để ghi nhận rõ lượt trùng và không gửi đúp SMS khẩn cấp (nối trước sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-2-choreography-orchestration">Bài 8.2</a> &amp; mẫu Inbox Chương 9).</li>
  <li><strong>Thử thách B — Thêm kiểm tra tương thích ngược lược đồ cho <code>labflow.duty-roster.v1</code>:</strong> Viết thêm một test trong <code>02-lab6-verify.test.ts</code> so sánh danh sách khoá của <code>DutyOfficerPublicView</code> với ảnh chụp JSON lưu trong Git để nếu ai đó đổi tên <code>campusDeskExtension</code> thì CI đỏ ngay trước khi đội hạ nguồn dính lỗi <code>undefined</code> lúc chạy thật (nối trước sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-5-contract-test">Bài 10.5 Kiểm thử hợp đồng</a>).</li>
  <li><strong>Thử thách C — Khớp <code>CODEOWNERS</code> với quyền sở hữu đơn đội của Bounded Context:</strong> Thêm tệp <code>.github/CODEOWNERS</code> ánh xạ từng thư mục <code>src/contexts/&lt;ctx&gt;/</code> về đúng đội sở hữu duy nhất khai báo trong <code>context-manifest.json</code>, và viết thêm một luật kiểm ở Cổng G3 giữ hai tệp luôn đồng bộ (nối thẳng sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3 Fitness Function</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Bài 12.1 Định luật Conway &amp; Team Topologies</a>).</li>
</ul>

<h3>8. Ở công ty làm thế nào &amp; Phỏng vấn viên sẽ hỏi</h3>

<p><strong>Ở công ty (ví dụ dự án outsourcing tại FPT Software hoặc công ty sản phẩm cỡ vừa):</strong> DDD chiến lược hiếm khi tồn tại như một "giai đoạn DDD tháp ngà" tách rời trên kế hoạch dự án. Thay vào đó, Tech Lead và BrSE duy trì một <strong>Bảng thuật ngữ sống (Living Glossary)</strong> ngay trong repo để khách hàng Nhật/Mỹ, QA và lập trình viên backend ngừng cãi nhau xem "huỷ đơn" là xoá mềm hay hoàn tiền. Khi tích hợp hệ ERP hoặc máy chấm công 15 năm tuổi của khách, kỹ sư kinh nghiệm đề xuất dựng ngay một <strong>ACL đóng lỗi</strong> + bộ dữ liệu mẫu ngay Tuần 1 để các mã trạng thái không tài liệu không làm vỡ buổi demo Sprint 4. Còn trên GitHub CI, các script fitness gọn nhẹ (như <code>01-audit-strategic-ddd-gate.ts</code> hay <code>verify()</code> của Spring Modulith) thay cho lời dặn miệng mong manh để ngay cả sinh viên OJT mới vào cũng nhận phản hồi chuẩn xác ngay ở pull request đầu tiên.</p>

<p><strong>Sự cố công nghiệp &amp; vận hành thật đã kiểm chứng (và cách các cổng Chương 6 phòng ngừa):</strong></p>
<ul>
  <li><strong>Segment (2018 — <em>Goodbye Microservices</em>) &amp; bài học Bounded Context ≠ Microservice (Cổng G3):</strong> Trên blog kỹ thuật chính thức, đội ngũ Segment ghi lại việc tách các kết nối tích hợp thành quá nhiều microservice nhỏ khiến gánh nặng bảo trì thư viện chung và vận hành phình to, buộc họ hợp nhất lại thành một dịch vụ duy nhất với các module nội bộ rạch ròi. <em>Cách phòng:</em> giữ các Bounded Context logic bên trong một Modular Monolith kèm cổng kiểm ranh giới trên CI (G3) và chỉ tách vật lý khi chạm <code>Revisit Trigger</code> trong ADR.</li>
  <li><strong>Dị biệt hợp đồng thượng nguồn ở Cổng AI của <code>cuongthai.com</code> &amp; ACL đóng lỗi (Cổng G4):</strong> Trên Cổng AI thật của <code>cuongthai.com</code>, từng có một model thượng nguồn (sau đã loại) phớt lờ tham số <code>max_tokens</code> và trả dài gấp hàng chục lần (làm vô hiệu mọi trần chi phí), trong khi một cổng khác trả "stream giả" (hàng trăm chunk dồn về cùng một mili-giây). <em>Cách phòng:</em> cho mọi hệ thống thượng nguồn/hệ cũ đi qua một ACL/gateway đóng lỗi duy nhất kiểm tra nghiêm ngặt theo danh sách trắng và trần giới hạn, cô lập hoàn toàn các module tính năng hạ nguồn.</li>
  <li><strong>Sự cố lộ khoá thật ngày 10/10/2026 trên <code>cuongthai.com</code> &amp; Hộp cát Miền chung (Cổng G2/G6):</strong> Chạy test/dev trên máy cá nhân với khoá Cloudflare R2 và email thật để lại 98 tệp rác trên bucket production và gây hàng chục email báo cáo thật bị trả về tới địa chỉ giả. <em>Cách phòng:</em> mặc định bật hộp cát đóng lỗi ngoài môi trường <code>prod</code> (giống <code>SandboxSmsAdapter</code> + <code>SandboxGuardError</code>).</li>
</ul>

<p><strong>Phỏng vấn viên sẽ hỏi (3 cấp độ):</strong></p>
<ol>
  <li><strong>Cấp Intern / OJT — "Vì sao em tách một khái niệm như 'Pass' hay 'User' thành nhiều model khác nhau thay vì dùng chung 1 model cho đỡ lặp code (DRY)?"</strong>
    <br><em>Trả lời mẫu:</em> DRY loại bỏ trùng lặp <em>luật nghiệp vụ</em>, không ép gộp những cấu trúc tình cờ giống tên ở các ngữ cảnh khác nhau. Dùng chung một <code>GenericPass</code> làm dính chùm luật đi theo cặp ban đêm, trạng thái cảm biến khói và số điện thoại bảo vệ — đội này sửa sẽ làm gãy đội kia và rò rỉ dữ liệu cá nhân.
    <br><em>Hỏi đào sâu "vì sao":</em> "Vậy hai ngữ cảnh liên kết cùng một sinh viên hay phòng học bằng cách nào nếu không dùng chung bảng?" → Chỉ truyền mã tham chiếu (Correlation ID như <code>roomCode</code>, <code>studentId</code>) qua hợp đồng công khai có phiên bản hoặc Pivotal Event.
    <br><em>Lỗi hay gặp:</em> Nói máy móc "DDD cấm chia sẻ mọi đoạn code" — thư viện tiện ích chung (như xử lý ngày giờ) vẫn chia sẻ bình thường; thứ cần tránh là chia sẻ mô hình miền thay đổi liên tục giữa nhiều ngữ cảnh.</li>
  <li><strong>Cấp Fresher / 1–2 năm — "Em phải tích hợp một hệ cũ của phòng ban khác hay tự thêm mã trạng thái mới mà không báo trước. Em chọn mẫu Context Mapping nào và viết code ra sao?"</strong>
    <br><em>Trả lời mẫu:</em> Chọn <strong>Anti-Corruption Layer (ACL — Lớp chống hỏng)</strong>, tuyệt đối không dùng Conformist hay ảo tưởng Partnership. Cô lập facade gọi hệ cũ trong thư mục <code>acl/</code>, viết hàm dịch thuần quyết định bằng danh sách trắng (đóng lỗi — fail-closed khi gặp mã lạ hoặc bản ghi dị dạng, và so khớp nguyên token thay vì <code>.includes()</code>), và test bằng dữ liệu mẫu như <code>CARD-912</code>, <code>CARD-913</code> và <code>CARD-915</code>.
    <br><em>Hỏi đào sâu "vì sao":</em> "Khi nào thì Conformist mới thật sự chấp nhận được?" → Evans phân loại Conformist theo quan hệ quyền lực thượng nguồn/hạ nguồn chứ không theo hạng miền con: chọn khi bạn không thể ảnh hưởng để đổi mô hình của đội thượng nguồn, VÀ mô hình của họ đã đủ tốt/ổn định để chấp nhận dùng nguyên, khiến chi phí dựng và duy trì lớp dịch lớn hơn lợi ích bảo vệ.
    <br><em>Lỗi hay gặp:</em> Viết một hàm đổi tên <code>snake_case</code> sang <code>camelCase</code> rồi gọi là "ACL", trong khi vẫn để mã trạng thái thô hoặc phép <code>.includes()</code> lọt thẳng vào lõi nghiệp vụ (Pass-Through ACL).</li>
  <li><strong>Cấp Mid / Senior 3+ năm — "Sau buổi EventStorming tìm ra 4 Bounded Context, sếp yêu cầu tách ngay thành 4 microservice. Bạn phản biện thế nào để thuyết phục?"</strong>
    <br><em>Trả lời mẫu:</em> Tách bạch ranh giới logic (Bounded Context) khỏi đơn vị triển khai vật lý (Microservice). Đề xuất bắt đầu bằng một Modular Monolith có quyền sở hữu 1 đội/ngữ cảnh, tiền tố bảng CSDL riêng, hợp đồng <code>contracts/</code> tuần tự hoá được thành JSON và chốt kiểm CI tự động — đồng thời ghi rõ <code>Revisit Triggers</code> đo được trong ADR (nghẽn tải độc lập, kẹt lịch phát hành giữa các đội, hoặc yêu cầu cách ly tuân thủ) để biết chính xác khi nào mới đáng tách một ngữ cảnh cụ thể ra dịch vụ riêng.
    <br><em>Hỏi đào sâu "vì sao":</em> "Nếu năm sau thật sự tách <code>EnvironmentalSafety</code> ra qua mạng thì phần nào phải đổi?" → Hợp đồng miền giữ nguyên, còn tầng vận chuyển phải bổ sung timeout, retry, idempotency và outbox/inbox để chịu lỗi mạng từng phần (học kỹ ở Chương 8–10).
    <br><em>Lỗi hay gặp:</em> Trả lời cực đoan "Microservices lúc nào cũng tệ" hoặc "Monolith chạy mãi được" thay vì lập luận bằng đánh đổi và điều kiện rà soát lại.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>

<p>Đối chiếu bản <code>my-fix/</code> của bạn với hai đoạn cốt lõi trong <code>solution/</code> — bộ dịch ACL đóng lỗi cho hệ thẻ từ cũ và lõi miền <code>OvernightAccessPermit</code> + bộ xử lý chính sách sơ tán:</p>

<pre><code class="language-typescript">// solution/src/contexts/overnight-access/acl/legacy-badge-acl.ts (danh sách trắng, đóng lỗi)
const ALLOWED_ZONE_TOKEN = /^[A-Z0-9_]+&#36;/;

export function translateLegacyBadgeRecord(badgeId: string, rawLine: string | null): BadgeClearanceResult {
  if (!rawLine) return { outcome: 'DENIED', badgeId, reason: 'BADGE_NOT_FOUND' };
  const fields = rawLine.split('|');
  if (fields.length !== 4 || fields[0] !== badgeId) {
    return { outcome: 'REJECTED_BY_ACL', badgeId, reason: 'MALFORMED_RECORD_LAYOUT' };
  }
  const [ , statusCode, rawZones, validUntil ] = fields;
  if (statusCode === 'TAM_KHOA_AN_NINH') return { outcome: 'DENIED', badgeId, reason: 'BADGE_SUSPENDED' };
  if (statusCode !== 'HIEU_LUC') {
    return { outcome: 'REJECTED_BY_ACL', badgeId, reason: &#96;UNKNOWN_BADGE_STATUS:&#36;{statusCode}&#96; };
  }
  const tokens = rawZones.split(',').map((t) =&gt; t.trim());
  if (tokens.length === 0 || tokens.some((t) =&gt; !ALLOWED_ZONE_TOKEN.test(t))) {
    return { outcome: 'REJECTED_BY_ACL', badgeId, reason: 'MALFORMED_ZONE_TOKEN' };
  }
  if (!tokens.includes('KHU_LAB_DEM')) return { outcome: 'DENIED', badgeId, reason: 'NO_OVERNIGHT_ZONE' };
  return { outcome: 'ALLOWED', badgeId, validUntil };
}</code></pre>

<pre><code class="language-typescript">// solution/src/contexts/overnight-access/domain/overnight-access-permit.ts (trích đoạn)
export function createBuddyPair(studentIds: string[]): BuddyPair {
  const unique = [...new Set(studentIds.map((s) =&gt; s.trim()).filter(Boolean))];
  if (unique.length &lt; 2) {
    throw new DomainRuleError('BUDDY_PAIR_REQUIRED', 'Overnight lab work requires at least 2 distinct students.');
  }
  return { primaryStudentId: unique[0], buddyStudentId: unique[1] };
}

export function handleEvacuationLockActivated(
  event: EvacuationLockActivated,
  repo: OvernightPermitRepository,
): OvernightPermitRevokedEvent[] {
  const activePermits = repo.findApprovedByRoom(event.roomCode);
  const emitted: OvernightPermitRevokedEvent[] = [];
  for (const permit of activePermits) {
    const revokedEvent = permit.revokeForEvacuation(
      &#96;EVACUATION_LOCK(smokePpm=&#36;{event.smokePpm})&#96;,
      event.activatedAt,
    );
    repo.save(permit);
    emitted.push(revokedEvent);
  }
  return emitted;
}</code></pre>

<p>Chạy cả ba lệnh kiểm chứng Node.js trên <code>solution/</code> (output thật đo trên máy soạn macOS arm64, Node v26.8.1 — thời gian chạy trên máy bạn sẽ khác):</p>

<pre><code class="language-bash">node chay/swarch-6-6-lab/01-audit-strategic-ddd-gate.ts solution</code></pre>

<div class="out">=== Chapter 6 Strategic DDD Gate Audit [solution] ===
[PASS] G1 — Ubiquitous Language &amp; Living Glossary (6.1) (violations=0)
[PASS] G2 — Subdomain Portfolio &amp; Investment Guard (6.2) (violations=0)
[PASS] G3 — Bounded Context Ownership &amp; Isolation (6.3) (violations=0)
[PASS] G4 — Context Map, Fail-Closed ACL &amp; OHS/PL (6.4) (violations=0)
[PASS] G5 — EventStorming, Domain Story &amp; ADR-0041 (6.5) (violations=0)
[PASS] G6 — Executable Context Modules &amp; E2E Readiness (violations=0)
Summary: 6/6 gates passed | totalViolations=0</div>

<pre><code class="language-bash">node chay/swarch-6-6-lab/04-run-strategic-ddd-lab6.ts</code></pre>

<div class="out">=== Lab 6 Live Runtime Proof: Starter Vulnerabilities vs. Solution Strategic DDD ===
[STARTER] Solo student + wrong-zone badge CARD-913 (KHU_LAB_DEM_CU) -&gt; status=1 (1=LEAKED_ALLOW) | students=1
[STARTER] Naive Badge Check -&gt; CARD-904=true | CARD-909=false | CARD-912(malformed)=true | CARD-913(KHU_LAB_DEM_CU)=true | CARD-915(MA_LA_08)=true
[STARTER] FacilityRoster leaks private_mobile_phone=true | rawSmsSentLive=true
[SOLUTION-ACL] CARD-904 -&gt; ALLOWED (validUntil=23:59)
[SOLUTION-ACL] CARD-909 -&gt; DENIED (BADGE_SUSPENDED)
[SOLUTION-ACL] CARD-912 -&gt; REJECTED_BY_ACL (MALFORMED_ZONE_TOKEN)
[SOLUTION-ACL] CARD-913 -&gt; DENIED (NO_OVERNIGHT_ZONE)
[SOLUTION-ACL] CARD-915 -&gt; REJECTED_BY_ACL (UNKNOWN_BADGE_STATUS:MA_LA_08)
[SOLUTION-UL] Solo student request -&gt; blocked=BUDDY_PAIR_REQUIRED
[SOLUTION-UL] BuddyPair permit -&gt; permitId=OV-002 | status=APPROVED | pair=SE180501+SE180502
[SOLUTION-OHS] schema=labflow.duty-roster.v1 | officer=Tran Van Bao | ext=ext-402 | privateFieldsLeaked=0
[SOLUTION-POLICY] PivotalEvent=EvacuationLockActivated (smokePpm=420) -&gt; revokedCount=1 | permit=OV-002 | reason=EVACUATION_LOCK(smokePpm=420)
[SOLUTION-GENERIC] env=test + vendor -&gt; blocked=SANDBOX_GUARD_BLOCKED | env=test + sandbox -&gt; adapter=sandbox-sms-adapter | externalSmsSent=false
[SOLUTION-SQLITE] Isolated tables: env_room_states, ov_permits</div>

<pre><code class="language-bash">node --test chay/swarch-6-6-lab/02-lab6-verify.test.ts</code></pre>

<div class="out">✔ 1. Starter workspace fails all 6 Strategic DDD gates (0/6) (5.036416ms)
✔ 2. Solution workspace passes all 6 Strategic DDD gates (6/6, 0 violations) (3.638542ms)
✔ 3. Strict ACL handles suspended, malformed, partial-match, and unknown legacy badges fail-closed (0.169833ms)
✔ 4. BuddyPair invariant + EvacuationLockActivated policy revoke active permits on SQLite (0.824167ms)
✔ 5. FacilityRoster OHS strips private PII and Generic SMS blocks vendor adapter outside prod (0.144375ms)
✔ 6. CLI gate --fail-on-error exits 1 on starter and 0 on solution (real CI proof) (157.847667ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 261.489291</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/swarch-6-6-lab/01-audit-strategic-ddd-gate.ts starter</code> và ghi lại ít nhất một lỗi ở mỗi cổng từ G1 tới G6.</li>
    <li>Chép <code>chay/swarch-6-6-lab/starter/</code> sang <code>chay/swarch-6-6-lab/my-fix/</code> rồi xử lý G1–G3 trước (từ điển sống, danh mục miền con, manifest đơn chủ sở hữu, xoá <code>god-pass-model.ts</code>). Chạy lại bộ kiểm toán trên <code>my-fix</code> để tận mắt thấy G1–G3 xanh trong khi G4–G6 còn đỏ.</li>
    <li>Viết ACL đóng lỗi trong <code>my-fix/src/contexts/overnight-access/acl/legacy-badge-acl.ts</code>, đồng bộ <code>my-fix/workshop/overnight-eventstorming-board.json</code> đủ 6 bước Domain Story và hoàn thiện <code>ADR-0041</code>.</li>
    <li>Cố tình phá một luật (ví dụ thêm đội thứ hai vào <code>overnight-access/context-manifest.json</code> hoặc đổi <code>REL-P2-01</code> về <code>CONFORMIST</code>), chạy <code>node chay/swarch-6-6-lab/01-audit-strategic-ddd-gate.ts my-fix --fail-on-error</code> và xác nhận mã thoát khác 0 trước khi khôi phục lại.</li>
    <li>Chạy <code>node --test chay/swarch-6-6-lab/02-lab6-verify.test.ts</code> rồi mở repo đề tài cuối khoá của bạn để bắt đầu làm bộ sản phẩm <code>milestone-6</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-audit-strategic-ddd-gate.ts my-fix --fail-on-error</code> in <code>Summary: 6/6 gates passed | totalViolations=0</code> với mã thoát <code>0</code>, lượt cố tình phá luật thoát mã <code>1</code>, và <code>02-lab6-verify.test.ts</code> báo <code>pass 6 / fail 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Living Glossary (Bảng thuật ngữ sống)</span><span class="v">Tệp JSON lưu trong Git gắn định nghĩa miền, bất biến, tên biểu tượng trong code và từ đồng nghĩa bị cấm, được kiểm tự động trên CI.</span></div>
  <div class="kv"><span class="k">Subdomain Portfolio (Danh mục miền con)</span><span class="v">Bảng phân loại năng lực bài toán thành Core (tự xây), Supporting (giữ mỏng) và Generic (dùng sẵn sau hộp cát).</span></div>
  <div class="kv"><span class="k">Bounded Context (Ngữ cảnh giới hạn)</span><span class="v">Ranh giới tường minh nơi một mô hình miền, một ngôn ngữ chung, đúng một đội sở hữu và các bảng dữ liệu riêng có hiệu lực.</span></div>
  <div class="kv"><span class="k">Fail-Closed ACL (Lớp chống hỏng đóng lỗi)</span><span class="v">Bộ chuyển dịch đứng chắn hệ cũ, lập tức từ chối khi gặp mã trạng thái lạ hoặc chuỗi dị dạng thay vì âm thầm cho qua.</span></div>
  <div class="kv"><span class="k">OHS + Published Language (Dịch vụ mở + Ngôn ngữ công bố)</span><span class="v">Hợp đồng công khai có gắn phiên bản (như <code>labflow.duty-roster.v1</code>) đã lọc sạch dữ liệu cá nhân nội bộ cho nhiều ngữ cảnh cùng đọc.</span></div>
  <div class="kv"><span class="k">Pivotal Event (Sự kiện bản lề)</span><span class="v">Sự kiện nghiệp vụ lớn đặt ở thì quá khứ (như <code>EvacuationLockActivated</code>) đánh dấu bước ngoặt đi qua ranh giới hai Bounded Context.</span></div>
  <div class="kv"><span class="k">Partial Substring False-Match (Khớp chuỗi con nhầm vùng)</span><span class="v">Dùng phép <code>.includes()</code> ngây thơ trên chuỗi phẳng của hệ cũ khiến tên vùng cũ hoặc khác nghĩa như <code>KHU_LAB_DEM_CU</code> khớp nhầm với <code>KHU_LAB_DEM</code>.</span></div>
  <div class="kv"><span class="k">Single-Team Ownership (Quyền sở hữu đơn đội)</span><span class="v">Quy tắc mỗi Bounded Context chỉ thuộc đúng một đội duy nhất để ngôn ngữ miền và nhịp phát hành không bị kẹt vì đùn đẩy trách nhiệm.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>DDD chiến lược ghép 5 kỷ luật bổ trợ nhau — Bảng thuật ngữ sống (6.1), Đầu tư theo miền con (6.2), Bounded Context (6.3), Context Map + ACL đóng lỗi/OHS (6.4) và EventStorming + Domain Storytelling (6.5) — thành một cổng kiểm kiến trúc tự động.</li>
  <li>Bounded Context là bức tường logic về ngữ nghĩa, dữ liệu và quyền sở hữu đơn đội, không bắt buộc phải là microservice; 4 ngữ cảnh sạch của Giai đoạn 2 chạy gọn trong một <code>labflow-modular-monolith</code> với hợp đồng tuần tự hoá được thành JSON sẵn sàng cho tương lai.</li>
  <li>Bọc <code>LegacyBuildingBadgeSystem</code> sau ACL danh sách trắng từ chối vùng khớp một phần (<code>CARD-913</code>) và đóng lỗi với bản ghi dị dạng (<code>CARD-912</code>) lẫn mã trạng thái lạ (<code>CARD-915</code>) trước khi chạm vào luật lõi.</li>
  <li>Đầu tư đúng hạng miền con giúp Supporting <code>FacilityRoster</code> mỏng gọn (2 tệp, 0 PII rò rỉ) và bảo vệ production khỏi tai nạn dev/test nhờ Generic <code>SandboxSmsAdapter</code> đóng lỗi.</li>
  <li>Bước tiếp theo: tự kiểm tra kiến thức ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-7-quiz">Kiểm tra Chương 6 (6.7)</a>, rồi phóng to vào bên trong một Bounded Context ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Bài 7.1 — Entity &amp; Value Object</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2 — Aggregate</a> (theo dõi lộ trình <a href="/roadmap/software-architect">Software Architect</a> và <a href="/roadmap/backend">Backend</a>).</li>
</ul>

<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">Trang chính thức EventStorming (Alberto Brandolini)</span><span class="lc-sub">Tài liệu gốc về ba cấp độ Big Picture, Process Level, Design Level và ngữ pháp thẻ màu trong buổi khám phá miền.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (ADR Hub &amp; MADR)</span><span class="lc-sub">Mẫu chuẩn và quy ước vòng đời dùng để viết ADR-0041 và ADR Mốc dự án 6 cho đề tài của bạn.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Spring Modulith</span><span class="lc-sub">Cách khoá tường rào Bounded Context, công bố @NamedInterface và xử lý @ApplicationModuleListener trong Spring Boot 3.x.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức ArchUnit</span><span class="lc-sub">Tự động hoá luật cô lập package (như giữ facade hệ cũ trọn trong acl/) thành test CI JUnit 5 trên Java.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Bằng chứng thực tế về tách ranh giới module chặt ngay trong một modular monolith thay vì vội tách microservices.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Segment Engineering — Goodbye Microservices (2018)</span><span class="lc-sub">Bài học thực tế về việc hợp nhất lại các dịch vụ chia quá nhỏ thành một khối có cấu trúc module rõ ràng (Bounded Context ≠ Microservice).</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">Team Topologies (Skelton &amp; Pais)</span><span class="lc-sub">Kết nối nguyên tắc một đội sở hữu một Bounded Context với tổ chức đội ngũ và tải nhận thức.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (node:sqlite &amp; node:test)</span><span class="lc-sub">Tra cứu DatabaseSync và node:test tích hợp sẵn dùng để chạy trọn bộ demo Lab Chương 6 không cần cài gói ngoài.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.7 — Chapter 6 quiz|||6.7 — Kiểm tra Chương 6",
      slug: "swarch-6-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 6: Ngôn ngữ chung và Bảng thuật ngữ sống trong CI, phân loại Miền con (Core/Supporting/Generic) với cổng + hộp cát chống khoá nhà cung cấp, ranh giới Bounded Context (ngữ nghĩa, dữ liệu, 1 đội sở hữu) và tách bạch BC với Microservice, Context Map với ACL đóng lỗi và OHS + Published Language có phiên bản, EventStorming kết hợp Domain Storytelling, cùng tổng hợp 6 cổng Lab 6.6.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Quiz</span>
<h2>Verify your Chapter 6 Strategic DDD judgment on real domain boundaries and audits</h2>
<p class="lead">Eight scenario-based questions covering Lessons 6.1 through 6.6 in order, drawn directly from LabFlow strategic DDD audits and runtime simulations rather than rote definitions. Aim for at least 7/8 to confirm you can draw clean semantic boundaries, protect cores with fail-closed ACLs, and run discovery workshops before moving on to Chapter 7.</p>

<div class="callout ok">
  <p><strong>Target score: 7/8 or higher.</strong> Every scenario comes directly from Chapter 6 runtime outputs and static boundary audits across LabFlow AI modules, plus real operational lessons from <code>cuongthai.com</code>. If you miss any question, jump straight to its source lesson below before advancing to Chapter 7 (Tactical Domain-Driven Design).</p>
  <p>↪ <strong>Review map (missed a question → revisit its lesson):</strong> Q1 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lesson 6.1 (Ubiquitous Language &amp; Living Glossary)</a> · Q2 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Lesson 6.2 (Subdomains: Core, Supporting &amp; Generic)</a> · Q3–4 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3 (Bounded Contexts &amp; BC ≠ Microservice)</a> · Q5–6 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4 (Context Mapping, Fail-Closed ACL &amp; OHS/PL)</a> · Q7 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Lesson 6.5 (EventStorming &amp; Domain Storytelling)</a> · Q8 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-6-lab">Lab 6.6 (Six-Gate Strategic DDD Audit &amp; Milestone 6)</a>.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can break down overloaded terms (such as "equipment" across Lending, Calibration, Telemetry, and Accounting) into context-specific models linked only by a reference key, replace CRUD-speak setters with Intention-Revealing state transitions that block business-logic bypasses, and keep a Git-versioned Living Glossary verified in CI (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Lesson 6.1</a>).</li>
  <li>I can classify subdomains into Core, Supporting, and Generic using Business Differentiation × Model Complexity (never mistaking high technical complexity like Auth/SSO for a Core Subdomain), map each type to the right engineering tier, wrap Generic providers behind thin Ports with fail-closed non-prod Sandboxes, and watch for subdomains evolving over time (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Lesson 6.2</a>).</li>
  <li>I can explain why a shared "DRY" <code>GodUser</code> model causes silent state collisions and PII leaks across contexts, enforce the four walls of a Bounded Context (language, explicit public contracts, separate data ownership, and strictly one owning team), and separate logical Bounded Contexts from physical Microservice deployments (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a>).</li>
  <li>I can read real organizational power dynamics (Upstream <code>[U]</code> vs. Downstream <code>[D]</code>, symmetric Partnership/Shared Kernel, Conformist, Customer–Supplier, Separate Ways), wrap legacy Big Balls of Mud behind a 4-layer fail-closed Anti-Corruption Layer (blocking substring bypasses, malformed tokens, and unknown status codes), and publish versioned <code>OHS + Published Language</code> schemas without leaking private fields (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Lesson 6.4</a>).</li>
  <li>I can run EventStorming progressively (Big Picture → Process Level → Design Level), wire Brandolini's sticky-note grammar (<code>Read Model → Actor → Command → Aggregate → Domain Event → Policy</code>) with past-tense events, Pivotal Events, and owned/resolved Red Hotspots, and cross-check the board against numbered Domain Storytelling steps so happy-path blind spots never slip into sprints (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Lesson 6.5</a>).</li>
  <li>I can audit and remediate all six Chapter 6 gates (G1–G6) on LabFlow Phase 2 (Overnight Lab Access &amp; Safety Clearance) without weakening CI rules or prematurely splitting a modular monolith on a 6 GB VPS, and document the Strategic DDD blueprint in <code>ADR-0041</code> for Milestone 6 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-6-lab">Lab 6.6</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating Strategic DDD as a naming exercise or a license to spawn microservices.</strong> The most tempting wrong answers in Chapter 6 all sound tidy at first glance: forcing one company-wide <code>GodEquipment</code> or <code>GodUser</code> dictionary across every department "for DRY consistency"; labeling Auth/SSO or SMS alerts as Core Subdomains just because their engineering is hard (<code>cmplx=5/5</code>); letting two squads co-own one Bounded Context or assuming 4 Bounded Contexts automatically mean 4 microservices; declaring a wishful <code>Partnership</code> with an external legacy registrar team that ignores your sprint schedule; writing a Pass-Through ACL that only renames <code>snake_case</code> to <code>camelCase</code> and checks flags with <code>.includes()</code>; jumping straight to database tables in minute 10 of a Big Picture EventStorming session while leaving Red Hotspots unowned; or loosening CI audit gates instead of fixing boundary leaks. Always check linguistic scope, business differentiation, team/data ownership, fail-closed translation, and discovery-to-code alignment before choosing.</p></div>

<h3>Quick guide to audit codes in this quiz</h3>
<table>
  <thead>
    <tr><th>Audit code</th><th>What it means in the log excerpts</th></tr>
  </thead>
  <tbody>
    <tr><td><code>[BANNED]</code> / <code>[DRIFT]</code> / <code>BANNED_SYNONYM_IN_CODE</code></td><td>Code uses a forbidden vague/CRUD synonym (e.g., <code>updateStatus</code>, <code>closeLoan</code>, <code>GenericPass</code>) or omits a required Living Glossary domain symbol.</td></tr>
    <tr><td><code>CORE_VENDOR_LOCK_IN</code> / <code>SUPPORTING_OVER_ENGINEERING</code> / <code>GENERIC_MISSING_SANDBOX</code></td><td>A Core subdomain imports a vendor SDK directly, a thin Supporting CRUD module carries unneeded hexagonal ceremony, or a Generic provider lacks a fail-closed non-prod Sandbox guard.</td></tr>
    <tr><td><code>AMBIGUOUS_TEAM_OWNERSHIP</code> / <code>SHARED_GOD_MODEL_IMPORT</code> / <code>CROSS_CONTEXT_SQL_ACCESS</code></td><td>A Bounded Context has more than 1 owning team, imports a shared God Model across contexts, bypasses <code>public-api.ts</code>/<code>contracts/</code>, or queries another context's database table prefix directly.</td></tr>
    <tr><td><code>CONFORMIST_TO_LEGACY_BBOM</code> / <code>UNREALISTIC_EXTERNAL_PARTNERSHIP</code> / <code>OHS_WITHOUT_VERSIONED_PL</code></td><td>A Core context conforms directly to a legacy Big Ball of Mud, declares a fake Partnership with an external legacy team, omits a versioned Published Language schema (<code>*.vN</code>) on an OHS, or bypasses <code>/acl/</code>.</td></tr>
    <tr><td><code>EVENT_NOT_PAST_TENSE</code> / <code>ORPHAN_COMMAND_NO_TRIGGER</code> / <code>HOTSPOT_UNOWNED</code></td><td>An EventStorming board uses imperative event names, commands without an Actor/Policy trigger, broken Policy links, unowned/open Red Hotspots, external systems treated as Aggregates, or missing Domain Story steps.</td></tr>
    <tr><td><code>REJECTED_BY_ACL</code> / <code>SANDBOX_GUARD_BLOCKED</code> / <code>BUDDY_PAIR_REQUIRED</code></td><td>Fail-closed runtime guards: rejecting malformed/unknown legacy records at the ACL edge, blocking live external vendors outside <code>prod</code>, and enforcing domain invariants inside the context core.</td></tr>
  </tbody>
</table>

<h3>Chapter 6 recap map</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">6.1 · Language</span><span class="lz-t">Ubiquitous Language &amp; Glossary</span><span class="lz-d">One vocabulary per context (splitting <code>PHYS-OSC-042</code> into 4 models), Intention-Revealing state transitions, and CI-checked Living Glossary (<code>ADR-0036</code>).</span></div>
  <div class="lz-step"><span class="lz-k">6.2 · Subdomains</span><span class="lz-t">Core, Supporting &amp; Generic</span><span class="lz-d">Differentiation × Complexity portfolio for LabFlow's 8 subdomains, avoiding Not-Invented-Here traps, thin Ports + fail-closed Sandboxes (<code>ADR-0037</code>).</span></div>
  <div class="lz-step"><span class="lz-k">6.3 · Contexts</span><span class="lz-t">Bounded Context ≠ Microservice</span><span class="lz-d">Splitting <code>SE180412</code> into 3 BCs with 4 isolation walls (language, contracts, data, 1 owning team) inside 1 Modular Monolith first (<code>ADR-0038</code>).</span></div>
  <div class="lz-step"><span class="lz-k">6.4 · Context Map</span><span class="lz-t">Power, ACL &amp; OHS/PL</span><span class="lz-d">9 Context Mapping patterns, fail-closed 4-layer ACL against <code>UniversityLegacySIS</code>, and versioned <code>labflow.room-catalog.v1</code> OHS (<code>ADR-0039</code>).</span></div>
  <div class="lz-step"><span class="lz-k">6.5 · Discovery</span><span class="lz-t">EventStorming &amp; Storytelling</span><span class="lz-d">Big Picture → Process → Design Level sticky grammar, Pivotal Events, owned Hotspots, and 100% Domain Story alignment (<code>ADR-0040</code>).</span></div>
  <div class="lz-step"><span class="lz-k">6.6 · Lab 6</span><span class="lz-t">Six-gate audit &amp; Milestone 6</span><span class="lz-d">Clearing G1–G6 on LabFlow Phase 2 (Overnight Access + Safety + Roster OHS + SMS Sandbox + Badge ACL) with <code>ADR-0041</code> before entering <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Chapter 7 (Tactical Domain-Driven Design)</a>.</span></div>
</div>

<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">EventStorming — Alberto Brandolini</span><span class="lc-sub">Official hub for Big Picture, Process Level, and Design Level EventStorming, sticky-note grammar, Pivotal Events, and handling Red Hotspots.</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">Team Topologies — Skelton &amp; Pais (2019)</span><span class="lc-sub">How cognitive load, clear single-team ownership, and Conway's Law shape Bounded Context boundaries and inter-team Context Mapping patterns.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Deconstructing the Monolith — Shopify Engineering (2019)</span><span class="lc-sub">Real-world case study showing why strong logical domain boundaries inside a modular monolith beat premature microservices fragmentation.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (ADR) Hub</span><span class="lc-sub">MADR templates and practices for recording Strategic DDD decisions (ADR-0036 through ADR-0041) with explicit revisit triggers.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Kiểm tra</span>
<h2>Kiểm tra tư duy DDD chiến lược Chương 6 qua các bản kiểm toán ranh giới miền thật</h2>
<p class="lead">Tám câu hỏi tình huống phủ trọn các bài từ 6.1 đến 6.6 theo đúng thứ tự, rút trực tiếp từ log kiểm toán DDD chiến lược và kết quả mô phỏng chạy thật trên LabFlow thay vì hỏi định nghĩa suông. Mục tiêu đạt từ 7/8 để chắc chắn bạn biết vạch ranh giới ngữ nghĩa sạch, dựng ACL đóng lỗi bảo vệ lõi và chạy buổi khám phá miền trước khi bước sang Chương 7.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Mọi câu hỏi đều rút trực tiếp từ output chạy thật và bản kiểm toán ranh giới của Chương 6 trên các module LabFlow AI, cùng bài học vận hành thật từ <code>cuongthai.com</code>. Nếu làm sai câu nào, bạn bấm thẳng vào bài tương ứng bên dưới để ôn kỹ trước khi sang Chương 7 (Domain-Driven Design chiến thuật).</p>
  <p>↪ <strong>Bản đồ ôn lại (sai câu nào → ôn bài nào):</strong> Câu 1 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1 (Ngôn ngữ chung &amp; Bảng thuật ngữ sống)</a> · Câu 2 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Bài 6.2 (Miền con: Cốt lõi, Hỗ trợ &amp; Chung)</a> · Câu 3–4 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3 (Bounded Context &amp; BC ≠ Microservice)</a> · Câu 5–6 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4 (Context Map, ACL đóng lỗi &amp; OHS/PL)</a> · Câu 7 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Bài 6.5 (EventStorming &amp; Domain Storytelling)</a> · Câu 8 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-6-lab">Lab 6.6 (Kiểm toán 6 cổng DDD chiến lược &amp; Mốc dự án 6)</a>.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi tách được từ đa nghĩa (như chữ "thiết bị" ở Mượn trả, Hiệu chuẩn, IoT và Kế toán) thành các mô hình riêng theo từng ngữ cảnh chỉ nối bằng khoá tham chiếu, thay setter kiểu CRUD bằng giao diện bộc lộ ý định (Intention-Revealing Interface) chặn vượt rào nghiệp vụ, và duy trì Bảng thuật ngữ sống (Living Glossary) trong Git được kiểm tự động ở CI (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Bài 6.1</a>).</li>
  <li>Tôi phân loại được Miền con thành Cốt lõi (Core), Hỗ trợ (Supporting) và Chung (Generic) theo hai trục Khác biệt kinh doanh × Độ phức tạp mô hình (không nhầm độ khó kỹ thuật của Auth/SSO với Core Subdomain), gắn đúng hạng kỹ thuật tương ứng, bọc nhà cung cấp Generic sau Cổng mỏng kèm Hộp cát (Sandbox) đóng mặc định an toàn ngoài <code>prod</code>, và theo dõi sự biến đổi của miền con theo thời gian (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-2-subdomain">Bài 6.2</a>).</li>
  <li>Tôi giải thích được vì sao một mô hình chung <code>GodUser</code> nhân danh "DRY" gây va chạm trạng thái âm thầm và rò rỉ dữ liệu cá nhân (PII) giữa các ngữ cảnh, giữ vững bốn bức tường của Bounded Context (ngôn ngữ, hợp đồng công khai, quyền sở hữu dữ liệu riêng, đúng một đội sở hữu), và tách bạch ranh giới logic Bounded Context khỏi ranh giới triển khai vật lý Microservice (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a>).</li>
  <li>Tôi đọc đúng tương quan quyền lực tổ chức (Thượng nguồn <code>[U]</code> vs. Hạ nguồn <code>[D]</code>, quan hệ đối xứng Partnership/Shared Kernel, Conformist, Customer–Supplier, Separate Ways), bọc hệ cũ Big Ball of Mud bằng Lớp chống hỏng (ACL) 4 tầng đóng lỗi (chặn khớp chuỗi con, bản ghi dị dạng và mã trạng thái lạ), và công bố <code>OHS + Published Language</code> có phiên bản mà không lộ cột nội bộ (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-4-context-map">Bài 6.4</a>).</li>
  <li>Tôi chạy được EventStorming đúng tuần tự (Big Picture → Process Level → Design Level), ghép chuẩn ngữ pháp thẻ màu Brandolini (<code>Read Model → Actor → Command → Aggregate → Domain Event → Policy</code>) với sự kiện thì quá khứ, Sự kiện Bản lề (Pivotal Event) và Điểm nóng đỏ (Hotspot) có người phụ trách/hướng giải quyết, đồng thời đối chiếu đủ 100% bước với Domain Storytelling để không sót nhánh ngoại lệ (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Bài 6.5</a>).</li>
  <li>Tôi tự kiểm toán và sửa tận gốc đủ 6 cổng Chương 6 (G1–G6) trên lát cắt LabFlow Giai đoạn 2 (Trực phòng Lab ngoài giờ &amp; An toàn môi trường) mà không nới lỏng luật CI hay tách microservice non trên VPS 6 GB, đồng thời chốt bản thiết kế DDD chiến lược trong <code>ADR-0041</code> cho Mốc dự án 6 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-6-lab">Lab 6.6</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Xem DDD chiến lược là trò đổi tên cho đẹp hoặc giấy phép tách microservice hàng loạt.</strong> Những phương án sai hấp dẫn nhất ở Chương 6 nghe đều rất "chuyên nghiệp": ép cả công ty dùng chung một từ điển <code>GodEquipment</code> hay <code>GodUser</code> để "đỡ lặp code DRY"; xếp Auth/SSO hay gửi SMS vào Core Subdomain chỉ vì kỹ thuật phức tạp (<code>cmplx=5/5</code>); để hai đội đồng sở hữu một Bounded Context hoặc mặc định 4 Bounded Context phải triển khai thành 4 microservice riêng; vẽ quan hệ <code>Partnership</code> "ước mơ màu hồng" với đội vận hành hệ cũ của trường vốn không chung nhịp sprint; viết Pass-Through ACL chỉ đổi <code>snake_case</code> sang <code>camelCase</code> và kiểm cờ bằng <code>.includes()</code>; nhảy thẳng vào vẽ bảng CSDL ngay phút thứ 10 buổi Big Picture EventStorming rồi bỏ mặc các Điểm nóng đỏ không ai nhận; hoặc nới lỏng ngưỡng kiểm toán CI thay vì sửa tận gốc lỗi ranh giới. Luôn soi phạm vi ngôn ngữ, mức độ khác biệt kinh doanh, quyền sở hữu đội/dữ liệu, cơ chế dịch đóng lỗi và độ khớp từ buổi khám phá tới mã nguồn trước khi chọn.</p></div>

<h3>Bảng tra nhanh mã kiểm toán trong bài</h3>
<table>
  <thead>
    <tr><th>Mã kiểm toán</th><th>Ý nghĩa trong các trích đoạn log</th></tr>
  </thead>
  <tbody>
    <tr><td><code>[BANNED]</code> / <code>[DRIFT]</code> / <code>BANNED_SYNONYM_IN_CODE</code></td><td>Mã nguồn dùng từ đồng nghĩa mơ hồ/CRUD bị cấm (vd: <code>updateStatus</code>, <code>closeLoan</code>, <code>GenericPass</code>) hoặc thiếu ký hiệu miền bắt buộc đã khai báo trong Bảng thuật ngữ sống.</td></tr>
    <tr><td><code>CORE_VENDOR_LOCK_IN</code> / <code>SUPPORTING_OVER_ENGINEERING</code> / <code>GENERIC_MISSING_SANDBOX</code></td><td>Miền Cốt lõi import thẳng SDK hãng ngoài, miền Hỗ trợ CRUD mỏng bị bọc hình thức hexagonal dư thừa, hoặc nhà cung cấp Generic thiếu chốt chặn Hộp cát fail-closed ngoài <code>prod</code>.</td></tr>
    <tr><td><code>AMBIGUOUS_TEAM_OWNERSHIP</code> / <code>SHARED_GOD_MODEL_IMPORT</code> / <code>CROSS_CONTEXT_SQL_ACCESS</code></td><td>Một Bounded Context có nhiều hơn 1 đội sở hữu, import God Model dùng chung qua ranh giới, đi tắt bỏ qua <code>public-api.ts</code>/<code>contracts/</code>, hoặc truy vấn thẳng tiền tố bảng CSDL của ngữ cảnh khác.</td></tr>
    <tr><td><code>CONFORMIST_TO_LEGACY_BBOM</code> / <code>UNREALISTIC_EXTERNAL_PARTNERSHIP</code> / <code>OHS_WITHOUT_VERSIONED_PL</code></td><td>Ngữ cảnh Core tuân theo trực tiếp hệ cũ Big Ball of Mud, khai báo Partnership ảo với đội ngoài, mở OHS thiếu schema Published Language có phiên bản (<code>*.vN</code>), hoặc bỏ qua thư mục <code>/acl/</code>.</td></tr>
    <tr><td><code>EVENT_NOT_PAST_TENSE</code> / <code>ORPHAN_COMMAND_NO_TRIGGER</code> / <code>HOTSPOT_UNOWNED</code></td><td>Bảng EventStorming đặt tên sự kiện dạng mệnh lệnh, lệnh mồ côi không có Actor/Policy kích hoạt, Policy đứt nối, Điểm nóng đỏ không người giữ/còn mở, gán hệ thống ngoài làm Aggregate, hoặc hụt bước so với Domain Story.</td></tr>
    <tr><td><code>REJECTED_BY_ACL</code> / <code>SANDBOX_GUARD_BLOCKED</code> / <code>BUDDY_PAIR_REQUIRED</code></td><td>Chốt chặn runtime đóng lỗi (fail-closed): từ chối bản ghi cũ dị dạng/mã lạ ngay tại biên ACL, chặn nhà cung cấp thật ngoài <code>prod</code>, và giữ chặt bất biến nghiệp vụ trong lõi ngữ cảnh.</td></tr>
  </tbody>
</table>

<h3>Mạch kiến thức Chương 6</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">6.1 · Ngôn ngữ</span><span class="lz-t">Ngôn ngữ chung &amp; Từ điển sống</span><span class="lz-d">Một bộ từ vựng theo từng ngữ cảnh (tách <code>PHYS-OSC-042</code> thành 4 mô hình), giao diện bộc lộ ý định và Living Glossary kiểm tự động ở CI (<code>ADR-0036</code>).</span></div>
  <div class="lz-step"><span class="lz-k">6.2 · Miền con</span><span class="lz-t">Cốt lõi, Hỗ trợ &amp; Chung</span><span class="lz-d">Danh mục Khác biệt × Phức tạp cho 8 miền con LabFlow, tránh bẫy tự viết lại đồ có sẵn (NIH), bọc nhà cung cấp bằng Cổng mỏng + Hộp cát đóng lỗi (<code>ADR-0037</code>).</span></div>
  <div class="lz-step"><span class="lz-k">6.3 · Ngữ cảnh</span><span class="lz-t">Bounded Context ≠ Microservice</span><span class="lz-d">Tách <code>SE180412</code> thành 3 BC với 4 bức tường cách ly (ngôn ngữ, hợp đồng, dữ liệu, 1 đội sở hữu) chạy gọn trong 1 Modular Monolith trước (<code>ADR-0038</code>).</span></div>
  <div class="lz-step"><span class="lz-k">6.4 · Context Map</span><span class="lz-t">Quyền lực, ACL &amp; OHS/PL</span><span class="lz-d">Bộ 9 mẫu Context Mapping, ACL 4 tầng đóng lỗi chắn <code>UniversityLegacySIS</code>, và dịch vụ mở <code>labflow.room-catalog.v1</code> (<code>ADR-0039</code>).</span></div>
  <div class="lz-step"><span class="lz-k">6.5 · Khám phá</span><span class="lz-t">EventStorming &amp; Kể chuyện miền</span><span class="lz-d">Ngữ pháp thẻ màu Big Picture → Process → Design Level, Sự kiện Bản lề, Điểm nóng có chủ và đối chiếu khớp 100% Domain Storytelling (<code>ADR-0040</code>).</span></div>
  <div class="lz-step"><span class="lz-k">6.6 · Lab 6</span><span class="lz-t">Kiểm toán 6 cổng &amp; Mốc 6</span><span class="lz-d">Vượt trọn G1–G6 trên LabFlow Giai đoạn 2 (Trực đêm + An toàn môi trường + OHS Lịch trực + Hộp cát SMS + ACL Thẻ cũ) kèm <code>ADR-0041</code> trước khi sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Chương 7 (Domain-Driven Design chiến thuật)</a>.</span></div>
</div>

<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">EventStorming — Alberto Brandolini</span><span class="lc-sub">Trang chính thức về EventStorming ba cấp độ Big Picture, Process Level và Design Level, ngữ pháp thẻ màu, Sự kiện Bản lề và xử lý Điểm nóng đỏ.</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">Team Topologies — Skelton &amp; Pais (2019)</span><span class="lc-sub">Cách tải nhận thức, nguyên tắc một đội sở hữu rõ ràng và Định luật Conway định hình ranh giới Bounded Context cùng quan hệ Context Mapping giữa các đội.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Deconstructing the Monolith — Shopify Engineering (2019)</span><span class="lc-sub">Bài học thực tế ngoài ngành cho thấy ranh giới miền logic chặt chẽ bên trong modular monolith hiệu quả hơn việc tách nhỏ microservices quá sớm.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (ADR) Hub</span><span class="lc-sub">Mẫu MADR và quy ước ghi lại các quyết định DDD chiến lược (ADR-0036 đến ADR-0041) kèm ngưỡng xem xét lại rõ ràng.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In Lesson 6.1, running 01-equipment-four-meanings.ts, 02-crud-vs-ubiquitous.ts, and 03-living-glossary-lint.ts on LabFlow's Tektronix oscilloscope (PHYS-OSC-042) prints (excerpt):\n=== [A] GOD MODEL COLLISION (1 Equipment class for 4 departments) ===\n[2] Calibration detected drift -> status=OUT_OF_TOLERANCE\n[3] IoT telemetry received heartbeat -> overwrote status=ONLINE\n[4] BUG! Lending saw status=ONLINE and lent an uncalibrated scope to SE180123!\nResult GodEquipment: finalStatus=CHECKED_OUT | lentOutWhileUncalibrated=true\n=== [B] 4 CONTEXTUAL MODELS (same physicalTag=PHYS-OSC-042) ===\n1. Lending      : assetTag=LAB-B204-OSC-042 | availability=QUARANTINED\n2. Calibration  : serial=TEK-992042 | calibrationStatus=OUT_OF_TOLERANCE | tolerance=0.5%\n3. Telemetry IoT: eui=00:1A:2B:3C:4D:42 | connectivity=ONLINE | fw=v2.4.1\n4. Accounting   : code=FPTU-FA-2024-0842 | price=18500000 VND | state=ACTIVE\nCheckout check for SE180123 -> borrowAllowed=false | BLOCKED: availability=QUARANTINED\n=== [BEFORE] CRUD DeviceManager vs [AFTER] LoanableAsset ===\nAttacker calls closeLoan -> BYPASS SUCCEEDED: {\"id\":\"LAB-B204-OSC-042\",\"status\":0,\"userId\":null,\"note\":null}\nBlock bypass #1 : Cannot acceptCleanReturn while QUARANTINED\nBlock bypass #2 : Cannot checkOutTo while QUARANTINED\n=== [AUDIT] src/before vs src/after (Living Glossary v1.0.0 | terms=6) ===\nsrc/before -> Verdict: FAIL | bannedHits=18 | missingSymbols=8\nsrc/after  -> Verdict: PASS | bannedHits=0  | missingSymbols=0\nNote: bannedHits = vague/CRUD terms like DeviceManager, updateStatus, closeLoan, setBrokenFlag; missingSymbols = glossary terms like LoanableAsset, quarantineForDamage, acceptCleanReturn absent from code.\nWhich explanation accurately reflects Eric Evans's Ubiquitous Language and Living Glossary design demonstrated here (ADR-0036)?|||Ở Bài 6.1, chạy 01-equipment-four-meanings.ts, 02-crud-vs-ubiquitous.ts và 03-living-glossary-lint.ts trên chiếc máy hiện sóng Tektronix (PHYS-OSC-042) của LabFlow in ra (trích đoạn):\n=== [A] GOD MODEL COLLISION (1 lớp Equipment cho 4 phòng ban) ===\n[2] Phòng Hiệu chuẩn phát hiện sai số -> status=OUT_OF_TOLERANCE\n[3] Bộ thu IoT nhận heartbeat -> ghi đè status=ONLINE\n[4] BUG! Luồng mượn trả thấy status=ONLINE nên cho SE180123 mượn máy SAI SỐ!\nKết quả GodEquipment: finalStatus=CHECKED_OUT | lentOutWhileUncalibrated=true\n=== [B] 4 MÔ HÌNH THEO NGỮ CẢNH (cùng physicalTag=PHYS-OSC-042) ===\n1. Lending      : assetTag=LAB-B204-OSC-042 | availability=QUARANTINED\n2. Calibration  : serial=TEK-992042 | calibrationStatus=OUT_OF_TOLERANCE | tolerance=0.5%\n3. Telemetry IoT: eui=00:1A:2B:3C:4D:42 | connectivity=ONLINE | fw=v2.4.1\n4. Accounting   : code=FPTU-FA-2024-0842 | price=18500000 VND | state=ACTIVE\nKiểm tra cho SE180123 mượn -> borrowAllowed=false | BLOCKED: availability=QUARANTINED\n=== [BEFORE] CRUD DeviceManager vs [AFTER] LoanableAsset ===\nKẻ xấu gọi closeLoan -> BYPASS THÀNH CÔNG: {\"id\":\"LAB-B204-OSC-042\",\"status\":0,\"userId\":null,\"note\":null}\nChặn lách luật #1 : Cannot acceptCleanReturn while QUARANTINED\nChặn lách luật #2 : Cannot checkOutTo while QUARANTINED\n=== [AUDIT] src/before vs src/after (Living Glossary v1.0.0 | terms=6) ===\nsrc/before -> Verdict: FAIL | bannedHits=18 | missingSymbols=8\nsrc/after  -> Verdict: PASS | bannedHits=0  | missingSymbols=0\nChú thích: bannedHits = từ đồng nghĩa CRUD/mơ hồ bị cấm như DeviceManager, updateStatus, closeLoan, setBrokenFlag; missingSymbols = ký hiệu nghiệp vụ trong từ điển như LoanableAsset, quarantineForDamage, acceptCleanReturn chưa xuất hiện trong mã nguồn.\nNhận định nào giải thích CHÍNH XÁC thiết kế Ngôn ngữ chung (Ubiquitous Language) và Bảng thuật ngữ sống (Living Glossary) của Eric Evans trong lần chạy này (ADR-0036)?",
            "options": [
              "Ubiquitous Language requires every department in the organization to share one canonical Equipment model with distinct enum columns, while a Confluence wiki glossary updated each sprint keeps naming aligned without adding CI checks|||Ngôn ngữ chung yêu cầu mọi phòng ban trong tổ chức dùng chung một mô hình Equipment chuẩn hoá với nhiều cột enum riêng, còn bảng thuật ngữ trên Confluence cập nhật mỗi sprint là đủ giữ thống nhất tên gọi mà không cần chốt kiểm CI",
              "Ubiquitous Language is scoped per Bounded Context (4 separate models linked only by physicalTag), replaces CRUD setters with intention-revealing state transitions blocking bypasses, and enforces a Git Living Glossary in CI|||Ngôn ngữ chung chỉ có hiệu lực theo từng Bounded Context (4 mô hình tách biệt chỉ nối bằng physicalTag), thay setter CRUD bằng chuyển trạng thái bộc lộ ý định chặn lách luật, và kiểm Bảng thuật ngữ sống trong Git ngay ở CI",
              "Splitting PHYS-OSC-042 into 4 models eliminates status collisions, while keeping generic methods like updateStatus(id, 0) and closeLoan(id) inside LoanableAsset reduces API boilerplate as long as UI screens hide the close button|||Tách PHYS-OSC-042 thành 4 mô hình đã xoá xong va chạm trạng thái, còn giữ các hàm chung như updateStatus(id, 0) và closeLoan(id) trong LoanableAsset giúp gọn API miễn là màn hình giao diện ẩn nút đóng phiếu khi máy đang cách ly",
              "Living Glossary linting automatically synchronizes calibrationStatus and availability across all four databases in real time whenever physicalTag=PHYS-OSC-042 changes, removing the need for context integration patterns later|||Bộ kiểm Living Glossary tự động đồng bộ calibrationStatus và availability xuyên suốt cả bốn cơ sở dữ liệu theo thời gian thực mỗi khi physicalTag=PHYS-OSC-042 thay đổi, bỏ luôn nhu cầu thiết kế tích hợp giữa các ngữ cảnh về sau"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lesson 6.1 / ADR-0036): Eric Evans (2003) explicitly scoped Ubiquitous Language inside a Bounded Context — NOT as one company-wide mega-dictionary. Forcing Lending, Calibration, Telemetry, and Accounting into one GodEquipment class let an IoT heartbeat overwrite OUT_OF_TOLERANCE with ONLINE, causing an uncalibrated oscilloscope to be lent out. Splitting into 4 contextual models linked only by the reference key physicalTag=PHYS-OSC-042 isolates each lifecycle cleanly. Equally crucial, replacing CRUD-speak (updateStatus(id, 0), closeLoan) with Intention-Revealing Interfaces (quarantineForDamage, acceptCleanReturn, clearQuarantineAfterRepair) turns business rules into executable state-machine guards that block OWASP Business Logic bypasses via InvalidAssetTransitionError. Storing the glossary as versioned JSON in Git and linting it in CI (0 bannedHits, 0 missingSymbols) stops vocabulary drift that static Word/Confluence pages inevitably suffer. Option A is the most tempting trap: beginners often misread \"ubiquitous\" as \"one shared model across the entire enterprise\" instead of \"spoken everywhere inside one Bounded Context\". Option C fails because hiding a UI button never stops direct API calls to a CRUD setter, and Option D confuses a static glossary linter with runtime cross-context synchronization (Lessons 6.3–6.4).|||Đáp án B đúng (Bài 6.1 / ADR-0036): Eric Evans (2003) giới hạn rõ Ngôn ngữ chung trong từng Bounded Context — KHÔNG phải một cuốn từ điển khổng lồ ép chung cả công ty. Nhét chung Mượn trả, Hiệu chuẩn, IoT và Kế toán vào một lớp GodEquipment khiến gói heartbeat IoT ghi đè OUT_OF_TOLERANCE thành ONLINE, làm cho mượn máy sai số. Tách thành 4 mô hình theo ngữ cảnh chỉ liên kết bằng khoá tham chiếu physicalTag=PHYS-OSC-042 giúp cô lập sạch từng vòng đời. Quan trọng không kém, thay CRUD-speak (updateStatus(id, 0), closeLoan) bằng Giao diện bộc lộ ý định (quarantineForDamage, acceptCleanReturn, clearQuarantineAfterRepair) biến luật nghiệp vụ thành chốt gác máy trạng thái chặn đứng lỗ hổng vượt quy trình (OWASP Business Logic) bằng InvalidAssetTransitionError. Lưu Living Glossary dạng JSON trong Git và quét tự động ở CI (0 bannedHits, 0 missingSymbols) chặn tình trạng từ điển chết như file Word/Confluence tĩnh. Phương án A là bẫy dễ mắc nhất vì nhiều người hiểu nhầm \"ubiquitous\" thành \"một mô hình dùng chung cho cả doanh nghiệp\" thay vì \"thống nhất khắp nơi trong một ngữ cảnh\". Phương án C sai vì ẩn nút ở UI không chặn được kẻ xấu gọi thẳng API setter CRUD, còn D nhầm công cụ quét từ vựng tĩnh với cơ chế đồng bộ dữ liệu liên ngữ cảnh (Bài 6.3–6.4)."
          },
          {
            "question": "In Lesson 6.2, running 01-subdomain-classifier.ts, 02-generic-port-and-sandbox.ts, and 03-subdomain-boundary-guard.ts on LabFlow AI's 8 subdomains prints (excerpt):\n[CORE      ] lab-scheduling-and-lending     | diff=5/5 | cmplx=5/5 | fit=LOW    -> Tier-A Hexagonal + Rich DDD + Living Glossary\n[SUPPORTING] lab-catalog-and-announcements  | diff=2/5 | cmplx=1/5 | fit=MEDIUM -> Tier-B Thin CRUD Slice (no heavy hexagonal ceremony)\n[SUPPORTING] maintenance-ticketing          | diff=2/5 | cmplx=3/5 | fit=MEDIUM -> Middle-Tier Pragmatic Collapse (watch for evolution to Core)\n[GENERIC   ] identity-and-sso               | diff=1/5 | cmplx=5/5 | fit=HIGH   -> Thin Port + Swappable Adapter (with non-prod sandbox)\n[GENERIC   ] object-storage                 | diff=1/5 | cmplx=4/5 | fit=HIGH   -> Thin Port + Swappable Adapter (with non-prod sandbox)\nSubdomain: custom-auth-engine -> type=GENERIC | Warning: NOT-INVENTED-HERE TRAP\n[B] SAFETY GUARD: Blocked live Generic provider \"cloudflare-r2\" in non-prod env=\"test\" (use SandboxAdapter)\n[C->D] Resend+R2 -> AWS SES+S3 swap: Core business parity across Sandbox / Vendor-1 / Vendor-2: true\nAUDIT src/bad-investment -> Verdict: FAIL | violations=7 (CORE_VENDOR_LOCK_IN x2, SUPPORTING_OVER_ENGINEERING x3, GENERIC_MISSING_SANDBOX x2)\nNote: diff = Business Differentiation; cmplx = Model Complexity; fit = Off-the-shelf software fit; CORE_VENDOR_LOCK_IN = Core imports vendor SDK directly; SUPPORTING_OVER_ENGINEERING = Tier-B CRUD wrapped in ports/adapters/mappers; GENERIC_MISSING_SANDBOX = Generic provider lacks non-prod Sandbox guard.\nWhich strategic investment decision correctly applies Evans/Vernon's Subdomain classification here (ADR-0037)?|||Ở Bài 6.2, chạy 01-subdomain-classifier.ts, 02-generic-port-and-sandbox.ts và 03-subdomain-boundary-guard.ts trên 8 miền con của LabFlow AI in ra (trích đoạn):\n[CORE      ] lab-scheduling-and-lending     | diff=5/5 | cmplx=5/5 | fit=LOW    -> Tier-A Hexagonal + Rich DDD + Living Glossary\n[SUPPORTING] lab-catalog-and-announcements  | diff=2/5 | cmplx=1/5 | fit=MEDIUM -> Tier-B Thin CRUD Slice (no heavy hexagonal ceremony)\n[SUPPORTING] maintenance-ticketing          | diff=2/5 | cmplx=3/5 | fit=MEDIUM -> Middle-Tier Pragmatic Collapse (watch for evolution to Core)\n[GENERIC   ] identity-and-sso               | diff=1/5 | cmplx=5/5 | fit=HIGH   -> Thin Port + Swappable Adapter (with non-prod sandbox)\n[GENERIC   ] object-storage                 | diff=1/5 | cmplx=4/5 | fit=HIGH   -> Thin Port + Swappable Adapter (with non-prod sandbox)\nSubdomain: custom-auth-engine -> type=GENERIC | Warning: NOT-INVENTED-HERE TRAP\n[B] SAFETY GUARD: Blocked live Generic provider \"cloudflare-r2\" in non-prod env=\"test\" (use SandboxAdapter)\n[C->D] Đổi Resend+R2 -> AWS SES+S3: Core business parity across Sandbox / Vendor-1 / Vendor-2: true\nAUDIT src/bad-investment -> Verdict: FAIL | violations=7 (CORE_VENDOR_LOCK_IN x2, SUPPORTING_OVER_ENGINEERING x3, GENERIC_MISSING_SANDBOX x2)\nChú thích: diff = Khác biệt kinh doanh; cmplx = Độ phức tạp mô hình; fit = Độ khớp đồ có sẵn; CORE_VENDOR_LOCK_IN = lõi Core import thẳng SDK hãng ngoài; SUPPORTING_OVER_ENGINEERING = CRUD Hạng B bị bọc ports/adapters/mappers thừa; GENERIC_MISSING_SANDBOX = nhà cung cấp Generic thiếu chốt Hộp cát ngoài prod.\nQuyết định đầu tư chiến lược nào áp dụng ĐÚNG phân loại Miền con của Evans/Vernon trong tình huống này (ADR-0037)?",
            "options": [
              "Classify identity-and-sso as a Core Subdomain because its model complexity is 5/5 and security flaws are critical, then build a custom auth engine in-house so the team owns every cryptographic detail without relying on third parties|||Xếp identity-and-sso vào Core Subdomain vì độ phức tạp mô hình đạt 5/5 và lỗi bảo mật rất nghiêm trọng, rồi tự xây động cơ xác thực nội bộ để đội kiểm soát trọn mọi chi tiết mật mã mà không lệ thuộc bên thứ ba",
              "Buy Generic providers like Cloudflare R2 and Resend to save weeks, and let Core services import their official SDKs directly because switching cloud vendors is rare and writing thin Port wrappers only creates extra mapping boilerplate|||Mua dịch vụ Generic như Cloudflare R2 và Resend để tiết kiệm nhiều tuần, và cho dịch vụ Core import thẳng SDK chính thức của họ vì việc đổi nhà cung cấp cloud hiếm xảy ra còn bọc Port mỏng chỉ tạo thêm mã lặp",
              "Freeze LabFlow's 8-subdomain table in Week 1 and apply Tier-A Hexagonal + full DDD equally to both Core and Supporting subdomains so that if maintenance-ticketing ever grows, its architecture already matches lab-scheduling-and-lending|||Chốt cứng bảng 8 miền con của LabFlow ngay Tuần 1 và áp đồng loạt Hạng A Hexagonal + DDD đầy đủ cho cả Core lẫn Supporting để lỡ maintenance-ticketing có lớn lên thì kiến trúc đã khớp sẵn với lab-scheduling-and-lending",
              "Invest Tier-A Hexagonal + Rich DDD in Core, keep Supporting thin (Tier-B/Middle), buy Generic behind thin Ports + fail-closed non-prod Sandboxes (preventing Vendor Lock-In and prod pollution), and revisit ratings as subdomains evolve|||Đầu tư Hạng A Hexagonal + Rich DDD cho Core, giữ Supporting mỏng (Hạng B/Tầng giữa), mua/dùng sẵn Generic sau Cổng mỏng + Hộp cát đóng lỗi ngoài prod (tránh khoá hãng & rác production), và rà soát định kỳ khi miền con tiến hoá"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 6.2 / ADR-0037): Strategic DDD separates technical complexity from business differentiation. Even though identity-and-sso has cmplx=5/5, its diff=1/5 and fit=HIGH make it a Generic Subdomain: hand-rolling auth falls into the Not-Invented-Here trap and invites security bugs like non-constant-time secret comparison (CWE-208). Instead, teams invest their best engineering capacity (Tier-A Hexagonal + Rich DDD + Living Glossary) in Core Subdomains (lab-scheduling-and-lending, iot-safety-and-telemetry, ai-lab-assistant), keep Supporting Subdomains proportional (Tier-B thin CRUD for lab-catalog-and-announcements; Middle-Tier Pragmatic Collapse for maintenance-ticketing), and adopt off-the-shelf Generic providers behind thin Ports with mandatory fail-closed non-prod Sandboxes — allowing zero-core-edit vendor swaps (Resend+R2 -> AWS SES+S3) and preventing incidents like cuongthai.com's 10/10/2026 leak of 98 test files onto the production R2 bucket and real emails to fake addresses. Finally, subdomains evolve over time (e.g., maintenance-ticketing can rise into Core if predictive failure analytics becomes a differentiator), so the portfolio must be reviewed periodically. Option A is the most tempting trap: confusing \"technically hard / security-critical\" with \"Core business differentiator\". Option B causes CORE_VENDOR_LOCK_IN and leaves tests hitting live prod APIs, while Option C wastes weeks over-engineering thin CRUD (SUPPORTING_OVER_ENGINEERING).|||Đáp án D đúng (Bài 6.2 / ADR-0037): DDD chiến lược tách rạch ròi độ phức tạp kỹ thuật với sự khác biệt kinh doanh. Dù identity-and-sso có cmplx=5/5, mức diff=1/5 và fit=HIGH khiến nó là Generic Subdomain: tự viết lại đăng nhập là rơi vào bẫy tự làm lại bánh xe (Not-Invented-Here) và dễ dính lỗi bảo mật như so sánh bí mật bằng === không hằng thời gian (CWE-208). Thay vào đó, đội dồn lực mạnh nhất (Hạng A Hexagonal + Rich DDD + Living Glossary) cho Core Subdomain, giữ Supporting vừa tầm (Hạng B CRUD mỏng cho lab-catalog-and-announcements; Tầng giữa Gộp thực dụng cho maintenance-ticketing), và dùng sẵn dịch vụ Generic bọc sau Cổng mỏng kèm Hộp cát fail-closed ngoài prod — vừa tráo hãng không đụng Core (Resend+R2 -> AWS SES+S3) vừa chặn kiểu sự cố ngày 10/10/2026 trên cuongthai.com (98 tệp rác trên bucket R2 production và gửi email thật từ máy dev/test). Cuối cùng, miền con luôn biến đổi (vd: maintenance-ticketing có thể nâng lên Core nếu thêm dự báo hỏng hóc), nên danh mục phải được rà soát định kỳ. Phương án A là bẫy dễ mắc nhất vì nhầm \"khó kỹ thuật / quan trọng về bảo mật\" với \"lợi thế cạnh tranh cốt lõi\". Phương án B gây khoá nhà cung cấp (CORE_VENDOR_LOCK_IN) và thiếu hộp cát, còn C lãng phí công sức bọc lục giác cho CRUD mỏng (SUPPORTING_OVER_ENGINEERING)."
          },
          {
            "question": "In Lesson 6.3, running 01-god-user-vs-bounded-contexts.ts (Parts A–B) and 02-bc-boundary-auditor.ts on LabFlow student SE180412 prints (excerpt):\n=== PART A: SHARED GOD MODEL (1 TABLE / 1 CLASS FOR ALL CONTEXTS) ===\n[GodModel] Lending suspended SE180412 -> status=SUSPENDED | reason=LENDING_DAMAGED_PROBE_HOLD | fine=350000\n[GodModel] AI midnight quota reset ran -> status=ACTIVE | reason=AI_DAILY_QUOTA_RESET\n[GodModel] Lending checkout check for SE180412 -> borrowAllowed=true (BREACH: safety hold silently erased!)\n[GodModel] AI endpoint serialized GodUser -> leakedForeignFields=4 (safetyClearance, unpaidFineVnd, badgeRfidUid, emergencyContactPhone)\n=== PART B: 3 BOUNDED CONTEXTS (EXPLICIT SEMANTIC & DATA BOUNDARIES) ===\n[BC:Lending] Checkout check -> borrowAllowed=false | error=BORROWING_BLOCKED(SE180412): LENDING_DAMAGED_PROBE_HOLD\n[BC:AiAssistant] Midnight reset updated=1 -> dto={\"studentRefId\":\"SE180412\",\"quotaStatus\":\"AVAILABLE\",\"remainingTokens\":50000}\n[BC:IoTSafety] Evacuation roster ROOM-B204 -> count=1 | ids=SE180412 | [BC:AiAssistant] Public DTO foreign fields leaked=0\n--- Audit: fixtures/bad-contexts (Verdict: FAIL | violations=5) ---\n  [AMBIGUOUS_TEAM_OWNERSHIP] contexts/lending/context-manifest.json -> expected exactly 1 owning team, found 2\n  [CROSS_CONTEXT_INTERNAL_IMPORT] ai-assistant/domain/QuotaGuard.ts -> imports lending/domain/Borrower.ts (only public-api.ts allowed)\n  [SHARED_GOD_MODEL_IMPORT] imports shared/GodUser.ts instead of a context-local model\n  [CROSS_CONTEXT_SQL_ACCESS] ai-assistant/domain/QuotaGuard.ts -> accesses table \"iot_occupants\" owned by \"iot-safety\"\nNote: Correlation Key = shared identifier (studentRefId) linking separate per-context models without sharing mutable domain state; CROSS_CONTEXT_SQL_ACCESS = querying another context's owned table prefix directly.\nWhich design enforces the four walls of a Bounded Context and prevents both the silent safety-hold erasure and the PII leak (ADR-0038)?|||Ở Bài 6.3, chạy 01-god-user-vs-bounded-contexts.ts (Phần A–B) và 02-bc-boundary-auditor.ts trên sinh viên SE180412 của LabFlow in ra (trích đoạn):\n=== PART A: SHARED GOD MODEL (1 BẢNG / 1 LỚP CHO MỌI NGỮ CẢNH) ===\n[GodModel] Lending đình chỉ SE180412 -> status=SUSPENDED | reason=LENDING_DAMAGED_PROBE_HOLD | fine=350000\n[GodModel] Job reset hạn mức AI lúc nửa đêm chạy -> status=ACTIVE | reason=AI_DAILY_QUOTA_RESET\n[GodModel] Lending kiểm tra mượn máy cho SE180412 -> borrowAllowed=true (BREACH: lệnh đình chỉ an toàn bị xoá âm thầm!)\n[GodModel] Endpoint AI trả về GodUser -> leakedForeignFields=4 (safetyClearance, unpaidFineVnd, badgeRfidUid, emergencyContactPhone)\n=== PART B: 3 BOUNDED CONTEXT (RANH GIỚI NGỮ NGHĨA & DỮ LIỆU TƯỜNG MINH) ===\n[BC:Lending] Kiểm tra mượn -> borrowAllowed=false | error=BORROWING_BLOCKED(SE180412): LENDING_DAMAGED_PROBE_HOLD\n[BC:AiAssistant] Reset nửa đêm updated=1 -> dto={\"studentRefId\":\"SE180412\",\"quotaStatus\":\"AVAILABLE\",\"remainingTokens\":50000}\n[BC:IoTSafety] Danh sách sơ tán ROOM-B204 -> count=1 | ids=SE180412 | [BC:AiAssistant] Public DTO foreign fields leaked=0\n--- Kiểm toán: fixtures/bad-contexts (Verdict: FAIL | violations=5) ---\n  [AMBIGUOUS_TEAM_OWNERSHIP] contexts/lending/context-manifest.json -> chỉ cho phép đúng 1 đội sở hữu, phát hiện 2\n  [CROSS_CONTEXT_INTERNAL_IMPORT] ai-assistant/domain/QuotaGuard.ts -> import lending/domain/Borrower.ts (chỉ cho phép public-api.ts)\n  [SHARED_GOD_MODEL_IMPORT] import shared/GodUser.ts thay vì mô hình cục bộ của ngữ cảnh\n  [CROSS_CONTEXT_SQL_ACCESS] ai-assistant/domain/QuotaGuard.ts -> truy vấn thẳng bảng \"iot_occupants\" thuộc \"iot-safety\"\nChú thích: Correlation Key (khoá tương quan) = mã định danh dùng chung (studentRefId) nối các mô hình tách biệt mà không dùng chung trạng thái biến đổi; CROSS_CONTEXT_SQL_ACCESS = truy vấn thẳng tiền tố bảng CSDL do ngữ cảnh khác sở hữu.\nThiết kế nào dựng đúng bốn bức tường của Bounded Context và chặn tận gốc cả lỗi xoá âm thầm lệnh đình chỉ an toàn lẫn rò rỉ dữ liệu cá nhân PII (ADR-0038)?",
            "options": [
              "Split SE180412 into separate context-local models (Borrower, OnSiteOccupant, AiConsumer) linked only by studentRefId, own distinct table prefixes, communicate solely via public-api.ts contracts, and assign strictly 1 owning team per context|||Tách SE180412 thành các mô hình cục bộ riêng (Borrower, OnSiteOccupant, AiConsumer) chỉ nối bằng studentRefId, mỗi ngữ cảnh sở hữu tiền tố bảng riêng, giao tiếp duy nhất qua hợp đồng public-api.ts, và gán chặt đúng 1 đội sở hữu mỗi ngữ cảnh",
              "Keep a single shared/GodUser.ts model for DRY reuse across Lending, IoT, and AI, but rename its status columns to lendingStatus and aiQuotaStatus and apply @JsonIgnore / DTO pick lists on the AI controller to stop the 4-field PII leak|||Giữ một lớp shared/GodUser.ts dùng chung theo nguyên tắc DRY cho cả Lending, IoT và AI, nhưng tách cột thành lendingStatus và aiQuotaStatus rồi gắn @JsonIgnore / lọc trường ở controller AI để chặn rò rỉ 4 trường PII",
              "Separate Borrower, OnSiteOccupant, and AiConsumer into three folders, let squad-lab-core and squad-campus-ops co-own Lending for faster PR reviews, and allow AiAssistant to run read-only SQL SELECTs on iot_occupants to avoid contract hops|||Tách Borrower, OnSiteOccupant và AiConsumer thành ba thư mục, cho squad-lab-core và squad-campus-ops đồng sở hữu Lending để duyệt PR nhanh hơn, và cho phép AiAssistant chạy SELECT chỉ đọc trực tiếp trên bảng iot_occupants để tránh đi vòng qua hợp đồng",
              "Organize the three Bounded Contexts by technical layer (controllers/, services/, repositories/) so every student-related invariant lives in one shared repository module while each department maintains its own status enum list|||Tổ chức ba Bounded Context theo tầng kỹ thuật (controllers/, services/, repositories/) để mọi bất biến liên quan sinh viên nằm chung một module repository còn mỗi phòng ban tự quản lý danh sách enum trạng thái riêng"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 6.3 / ADR-0038): A Bounded Context protects four walls simultaneously: (1) Language & local model (SE180412 is a Borrower in Lending, OnSiteOccupant in IoT Safety, and AiConsumer in AI Assistant, linked only by Correlation Key studentRefId so an AI midnight quota reset can never overwrite LENDING_DAMAGED_PROBE_HOLD); (2) Explicit public contracts (importing only public-api.ts / @NamedInterface contracts, never internal domain classes); (3) Exclusive data ownership (separate table prefixes lnd_*, iot_*, ai_* with zero cross-context SQL joins); and (4) Clear single-team ownership (1 Bounded Context = strictly 1 owning team, matching Conway's Law 1968 and Team Topologies 2019 — one team may own multiple small BCs, but two teams must never co-own one BC). Option B is the most tempting trap: mechanical DRY with a shared GodUser still couples all three contexts' release cadence, schema migrations, and invariants into one brittle canonical model even after splitting one column. Option C breaks two walls at once (co-ownership diffuses accountability and causes AMBIGUOUS_TEAM_OWNERSHIP, while direct \"read-only\" SQL on iot_occupants couples AI to IoT's private schema and triggers CROSS_CONTEXT_SQL_ACCESS). Option D confuses technical layers with semantic Bounded Contexts.|||Đáp án A đúng (Bài 6.3 / ADR-0038): Một Bounded Context dựng đồng thời 4 bức tường bảo vệ: (1) Ngôn ngữ & mô hình cục bộ (SE180412 là Borrower ở Lending, OnSiteOccupant ở IoT Safety và AiConsumer ở AI Assistant, chỉ nối nhau bằng Khoá tương quan studentRefId nên job reset AI nửa đêm không bao giờ ghi đè được lệnh đình chỉ LENDING_DAMAGED_PROBE_HOLD); (2) Hợp đồng công khai tường minh (chỉ import public-api.ts / @NamedInterface, cấm chọc vào tệp nội bộ); (3) Sở hữu dữ liệu độc quyền (tiền tố bảng lnd_*, iot_*, ai_* riêng, cấm truy vấn SQL chéo bảng); và (4) Sở hữu đơn đội (1 Bounded Context = đúng 1 đội sở hữu theo Định luật Conway 1968 & Team Topologies 2019 — một đội có thể giữ nhiều BC nhỏ nhưng hai đội không bao giờ đồng sở hữu một BC). Phương án B là bẫy dễ mắc nhất: hiểu máy móc DRY giữ lại shared/GodUser.ts dù tách thêm cột vẫn trói chặt nhịp phát hành, migration và bất biến của cả ba ngữ cảnh vào cùng một mô hình cồng kềnh. Phương án C phá liền hai bức tường (đồng sở hữu gây AMBIGUOUS_TEAM_OWNERSHIP làm mờ trách nhiệm, còn SELECT \"chỉ đọc\" trên iot_occupants trói AI vào schema nội bộ của IoT và vi phạm CROSS_CONTEXT_SQL_ACCESS). Phương án D nhầm phân tầng kỹ thuật với ranh giới ngữ nghĩa Bounded Context."
          },
          {
            "question": "In Lesson 6.3 (Part C of 01-god-user-vs-bounded-contexts.ts), LabFlow's 5-student team deploys 4 logical Bounded Contexts (LabSchedulingAndLending, IoTSafetyAndTelemetry, AiLabAssistant, CampusOperations) on a single 6 GB VPS and prints (excerpt):\n=== PART C: SIMULATED IN-PROCESS JSON CONTRACT (NO REAL NETWORK) ===\n[Mode 1] {\"studentRefId\":\"SE180412\",\"borrowingStatus\":\"SUSPENDED\",\"inRoom\":\"ROOM-B204\",\"aiRemainingTokens\":50000,\"callMode\":\"IN_PROCESS_MODULAR_MONOLITH\"}\n[Mode 2] {\"studentRefId\":\"SE180412\",\"borrowingStatus\":\"SUSPENDED\",\"inRoom\":\"ROOM-B204\",\"aiRemainingTokens\":50000,\"callMode\":\"SIMULATED_JSON_BOUNDARY_NO_NETWORK\"}\n[Parity] Same domain rules & public DTO across in-process vs. simulated JSON boundary: true\nNote: LabFlow's Phase 1–2 deployment matches cuongthai.com's real single 6 GB VPS setup (one Express + TypeScript container hosting Learning/Feed, CT Work, and AI Gateway as separate logical contexts); Mode 2 simulates JSON serialization inside one process without real TCP calls.\nWhich statement about \"Bounded Context ≠ Microservice\" and evolving from Mode 1 to a separate service is accurate (ADR-0038)?|||Ở Bài 6.3 (Phần C của 01-god-user-vs-bounded-contexts.ts), đội 5 sinh viên của LabFlow triển khai 4 Bounded Context logic (LabSchedulingAndLending, IoTSafetyAndTelemetry, AiLabAssistant, CampusOperations) trên một VPS 6 GB và in ra (trích đoạn):\n=== PART C: MÔ PHỎNG HỢP ĐỒNG JSON NỘI TIẾN TRÌNH (KHÔNG QUA MẠNG THẬT) ===\n[Mode 1] {\"studentRefId\":\"SE180412\",\"borrowingStatus\":\"SUSPENDED\",\"inRoom\":\"ROOM-B204\",\"aiRemainingTokens\":50000,\"callMode\":\"IN_PROCESS_MODULAR_MONOLITH\"}\n[Mode 2] {\"studentRefId\":\"SE180412\",\"borrowingStatus\":\"SUSPENDED\",\"inRoom\":\"ROOM-B204\",\"aiRemainingTokens\":50000,\"callMode\":\"SIMULATED_JSON_BOUNDARY_NO_NETWORK\"}\n[Parity] Same domain rules & public DTO across in-process vs. simulated JSON boundary: true\nChú thích: Triển khai Giai đoạn 1–2 của LabFlow giống mô hình thật trên một VPS 6 GB của cuongthai.com (một container Express + TypeScript chứa Learning/Feed, CT Work và AI Gateway là các ngữ cảnh logic riêng); Mode 2 chỉ mô phỏng tuần tự hoá JSON trong một tiến trình chứ chưa gọi qua mạng TCP thật.\nNhận định nào CHÍNH XÁC về nguyên tắc \"Bounded Context ≠ Microservice\" và lộ trình tiến hoá từ Mode 1 sang dịch vụ tách riêng (ADR-0038)?",
            "options": [
              "Every Bounded Context must deploy as its own microservice with a separate container and database from Day 1, because only a physical network boundary can keep developers from importing another context's internal classes|||Mỗi Bounded Context bắt buộc phải triển khai thành một microservice riêng kèm container và CSDL riêng ngay từ Ngày 1, vì chỉ có ranh giới mạng vật lý mới ngăn được lập trình viên import nhầm lớp nội bộ của ngữ cảnh khác",
              "Because Mode 1 and Mode 2 show Parity: true on the JSON DTO, extracting IoTSafetyAndTelemetry into a separate microservice later is a zero-risk swap that only replaces the function call with fetch() without extra resilience code|||Vì Mode 1 và Mode 2 đạt Parity: true trên hợp đồng JSON DTO, việc tách IoTSafetyAndTelemetry thành một microservice riêng sau này là phép tráo không rủi ro, chỉ cần đổi lời gọi hàm sang fetch() mà không cần thêm mã chịu lỗi",
              "Bounded Context is a logical semantic boundary while Microservice is a deployment unit; 4 BCs in 1 Modular Monolith fit a 5-person team on a 6 GB VPS, and real network extraction still requires timeouts, retries, partial-failure handling, and idempotency|||Bounded Context là ranh giới ngữ nghĩa còn Microservice là đơn vị triển khai; 4 BC trong 1 Modular Monolith hợp đội 5 người trên VPS 6 GB, và nếu tách mạng thật vẫn cần thêm timeout, retry, xử lý lỗi từng phần và idempotency",
              "Industry posts from Shopify (2019), Segment (2018), and Amazon Prime Video (2023) prove that microservices are always slower and more expensive than monoliths, so LabFlow should never split any Bounded Context even if IoT traffic spikes sharply|||Các bài kỹ thuật của Shopify (2019), Segment (2018) và Amazon Prime Video (2023) chứng minh microservices luôn chậm và đắt hơn nguyên khối, nên LabFlow không bao giờ nên tách bất kỳ Bounded Context nào dù tải IoT có tăng vọt"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 6.3 / ADR-0038): A Bounded Context defines where a Ubiquitous Language and domain model are valid (logical boundary), whereas a Microservice is a physical deployment unit (process/container). Mapping N Bounded Contexts -> 1 Process (a Modular Monolith with CI-enforced boundaries, like Shopify's 2019 modularization and cuongthai.com's single Express container on a 6 GB VPS) gives LabFlow's 5-person team strong domain isolation without paying distributed operational tax on Day 1. Crucially, Part C's Parity: true only proves that public DTOs are clean and serializable — when you actually extract a Bounded Context across a real network later (e.g., if IoT telemetry scaling demands it), you MUST still engineer timeouts, retries, partial-failure handling, and idempotency (Lessons 4.2 & 10.1). Option B is the most tempting trap: mistaking in-process JSON serialization parity for a free drop-in network extraction. Option A spawns a Distributed Monolith and overwhelms a 6 GB VPS, while Option D over-generalizes specific case studies (Prime Video's 2023 report applied strictly to one audio/video monitoring service; Segment 2018 consolidated dozens of high-overhead destination services) into a blanket anti-microservice dogma.|||Đáp án C đúng (Bài 6.3 / ADR-0038): Bounded Context định nghĩa phạm vi hiệu lực của Ngôn ngữ chung và mô hình miền (ranh giới logic), còn Microservice là đơn vị triển khai vật lý (tiến trình/container). Ánh xạ N Bounded Context -> 1 Process (Modular Monolith giữ biên bằng kiểm toán CI — tương đồng cách Shopify 2019 tách thành component trong khối nguyên và cách cuongthai.com chạy 1 container Express trên VPS 6 GB) giúp đội 5 sinh viên LabFlow có ranh giới miền sạch mà không phải trả thuế vận hành phân tán từ Ngày 1. Đặc biệt, Parity: true ở Phần C mới chỉ chứng minh DTO công khai sạch và tuần tự hoá được — khi thật sự tách một Bounded Context qua mạng TCP sau này (chẳng hạn khi lưu lượng cảm biến IoT tăng mạnh cần mở rộng riêng), bạn VẪN bắt buộc phải thiết kế timeout, retry, xử lý lỗi từng phần (partial failure) và idempotency (Bài 4.2 & 10.1). Phương án B là bẫy dễ mắc nhất khi tưởng khớp JSON trong 1 tiến trình là đổi sang gọi fetch() xong ngay không cần xử lý lỗi mạng. Phương án A dễ sinh Distributed Monolith làm quá tải VPS 6 GB, còn D khái quát quá đà các báo cáo cụ thể (bài Prime Video 2023 chỉ báo cáo cho riêng một dịch vụ giám sát âm thanh/video, còn Segment 2018 gom các dịch vụ đích quá tốn công vận hành) thành giáo điều chống microservices tuyệt đối."
          },
          {
            "question": "In Lesson 6.4, running 01-conformist-vs-acl-legacy-sis.ts against LabFlow's simulated legacy registrar gateway (UniversityLegacySIS) prints (excerpt):\n=== DEMO 1: NAIVE CONFORMIST vs. FAIL-CLOSED ACL ===\n[Case 1 (Valid active HV student)] student=SE180412\n  NaiveConformist -> ALLOWED | StrictACL -> ALLOWED | reasons=DOMAIN_INVARIANTS_SATISFIED\n[Case 2 (Comma debt \"1,500,000\" + flag \"HV_REVOKED\")] student=SE180999\n  NaiveConformist -> ALLOWED | StrictACL -> DENIED | reasons=UNPAID_TUITION_1500000_VND,INSUFFICIENT_CLEARANCE_NONE\n[Case 3 (Delimiter smuggling \"LAB_BASIC;NOTE=ok;HV\")] student=SE181204\n  NaiveConformist -> ALLOWED | StrictACL -> REJECTED_BY_ACL | reasons=UNRECOGNIZED_FLAG_TOKEN\n[Case 4 (Upstream schema drift code \"07\")] student=SE182001\n  NaiveConformist -> ALLOWED | StrictACL -> REJECTED_BY_ACL | reasons=UNKNOWN_ACADEMIC_STATUS_CODE\nSummary: NaiveConformist failed OPEN on 3/3 unsafe cases; StrictACL blocked 3/3 cleanly.\nNote: UniversityLegacySIS returns legacy fields such as TT_HOC_VU (\"01\"/\"02\"/\"09\", plus newly added \"07\"), NO_HOC_PHI (comma-formatted string), and CO_PHONG_LAB (semicolon-delimited flag string).\nWhy did NaiveConformist fail OPEN on all three unsafe cases, and how does a proper 4-layer Anti-Corruption Layer (ACL) prevent these failures (ADR-0039)?|||Ở Bài 6.4, chạy 01-conformist-vs-acl-legacy-sis.ts nối với cổng hệ cũ mô phỏng của phòng đào tạo (UniversityLegacySIS) in ra (trích đoạn):\n=== DEMO 1: NAIVE CONFORMIST vs. FAIL-CLOSED ACL ===\n[Case 1 (SV hợp lệ có chứng chỉ cao áp HV)] student=SE180412\n  NaiveConformist -> ALLOWED | StrictACL -> ALLOWED | reasons=DOMAIN_INVARIANTS_SATISFIED\n[Case 2 (Nợ học phí có dấu phẩy \"1,500,000\" + cờ \"HV_REVOKED\")] student=SE180999\n  NaiveConformist -> ALLOWED | StrictACL -> DENIED | reasons=UNPAID_TUITION_1500000_VND,INSUFFICIENT_CLEARANCE_NONE\n[Case 3 (Tuồn cờ phân cách \"LAB_BASIC;NOTE=ok;HV\")] student=SE181204\n  NaiveConformist -> ALLOWED | StrictACL -> REJECTED_BY_ACL | reasons=UNRECOGNIZED_FLAG_TOKEN\n[Case 4 (Thượng nguồn tự thêm mã lạ \"07\")] student=SE182001\n  NaiveConformist -> ALLOWED | StrictACL -> REJECTED_BY_ACL | reasons=UNKNOWN_ACADEMIC_STATUS_CODE\nTóm tắt: NaiveConformist mở lọt (fail-open) cả 3/3 ca nguy hiểm; StrictACL chặn sạch 3/3.\nChú thích: UniversityLegacySIS trả các trường kiểu cũ như TT_HOC_VU (\"01\"/\"02\"/\"09\", nay tự thêm mã mới \"07\"), NO_HOC_PHI (chuỗi số có dấu phẩy) và CO_PHONG_LAB (chuỗi cờ nối bằng dấu chấm phẩy).\nVì sao NaiveConformist mở lọt cả ba ca nguy hiểm, và một Lớp chống hỏng (ACL) 4 tầng đúng chuẩn chặn các lỗi này bằng cách nào (ADR-0039)?",
            "options": [
              "Building a lightweight Pass-Through ACL that renames TT_HOC_VU, NO_HOC_PHI, and CO_PHONG_LAB into clean camelCase DTO properties while checking flags with .includes(\"HV\") and defaulting unknown codes to ACTIVE protects the core cleanly|||Dựng một Pass-Through ACL gọn nhẹ đổi tên TT_HOC_VU, NO_HOC_PHI và CO_PHONG_LAB thành thuộc tính camelCase sạch sẽ, đồng thời kiểm cờ bằng .includes(\"HV\") và coi mặc định mã lạ là ACTIVE sẽ bảo vệ lõi gọn gàng",
              "NaiveConformist parses \"1,500,000\" as NaN, lets .includes(\"HV\") match \"HV_REVOKED\" or smuggled \";HV\", and defaults unknown code \"07\" to allowed; a 4-layer ACL (Port -> Adapter -> pure Translator -> Facade) validates exact allowlisted tokens and fails CLOSED|||NaiveConformist ép \"1,500,000\" ra NaN, để .includes(\"HV\") khớp nhầm \"HV_REVOKED\" hoặc \";HV\" bị tuồn vào, và mở mặc định mã lạ \"07\"; ACL 4 tầng (Port -> Adapter -> Translator thuần -> Facade) phân tích nghiêm ngặt theo danh sách trắng và đóng lỗi (fail-closed)",
              "The core LabSchedulingAndLending domain should import UniversityLegacySIS directly so it can inspect raw TT_HOC_VU codes with an if/else chain, reserving Anti-Corruption Layers only for Strangler Fig migrations that retire the legacy system|||Lõi LabSchedulingAndLending nên import trực tiếp UniversityLegacySIS để tự kiểm mã thô TT_HOC_VU bằng chuỗi if/else, chỉ dành Anti-Corruption Layer cho các đợt di chuyển Strangler Fig khi chuẩn bị khai tử hoàn toàn hệ thống cũ",
              "Because UniversityLegacySIS is an external Upstream [U] system that refuses to change its schema, LabSchedulingAndLending must adopt the Conformist pattern and add a regex check on CO_PHONG_LAB inside the domain aggregate instead of translating models|||Vì UniversityLegacySIS là hệ thống Thượng nguồn [U] bên ngoài không chịu đổi schema, LabSchedulingAndLending bắt buộc phải dùng mẫu Conformist và đặt thêm biểu thức regex kiểm tra CO_PHONG_LAB ngay trong aggregate miền thay vì dịch mô hình"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lesson 6.4 / ADR-0039): NaiveConformist failed OPEN on all 3 dangerous records because Number(\"1,500,000\") evaluates to NaN (making NaN > 0 false), substring matching .includes(\"HV\") falsely matches both \"HV_REVOKED\" and delimiter-smuggled \"LAB_BASIC;NOTE=ok;HV\", and checking only known banned codes (\"02\"/\"09\") silently lets an unknown upstream code \"07\" pass. A true 4-layer ACL (Domain Port -> ACL Adapter -> pure ACL Translator -> Legacy Facade, matching a Hexagonal Driven Adapter from Lesson 5.1) strictly parses currency formatting, splits and allowlist-validates every token, translates into clean Ubiquitous Language domain types, and fails CLOSED (REJECTED_BY_ACL) on malformed fields or unknown codes like \"07\" (enforced at compile time with sealed interface AclResult in Java 21). Option A is the most tempting trap — the \"Pass-Through ACL\" anti-pattern: merely renaming fields to camelCase while keeping .includes(\"HV\") and fail-open defaults still leaks every legacy bug straight into your core. Option C confuses ACL (Lesson 6.4: protecting a new context while coexisting with legacy) with Strangler Fig (Lesson 10.4: gradually replacing legacy), and Option D forgets that when Upstream refuses to adapt to your Core Subdomain, ACL — not Conformist — is the exact antidote.|||Đáp án B đúng (Bài 6.4 / ADR-0039): NaiveConformist mở lọt cả 3 bản ghi nguy hiểm vì Number(\"1,500,000\") trả về NaN (làm NaN > 0 thành false), kiểm chuỗi con .includes(\"HV\") khớp nhầm cả \"HV_REVOKED\" lẫn chuỗi bị tuồn \"LAB_BASIC;NOTE=ok;HV\", còn chỉ chặn danh sách đen mã \"02\"/\"09\" khiến mã mới \"07\" lọt qua dễ dàng. Một ACL 4 tầng đúng nghĩa (Domain Port -> ACL Adapter -> ACL Translator thuần -> Legacy Facade, khớp thẳng Driven Adapter ở Bài 5.1) tách định dạng tiền nghiêm ngặt, tách và đối chiếu từng token theo danh sách trắng, dịch trọn sang kiểu Ngôn ngữ chung sạch, và đóng lỗi fail-closed (REJECTED_BY_ACL) trước dữ liệu dị dạng hay mã lạ \"07\" (bên Java 21 ép xử lý vét cạn bằng sealed interface AclResult). Phương án A là bẫy dễ dính nhất — phản mẫu \"Pass-Through ACL\": chỉ đổi tên trường sang camelCase mà vẫn giữ .includes(\"HV\") và mở mặc định khi gặp mã lạ thì mọi lỗi hệ cũ vẫn tuồn thẳng vào lõi. Phương án C nhầm ACL (Bài 6.4: bảo vệ lõi khi sống chung hệ cũ) với Strangler Fig (Bài 10.4: thay dần hệ cũ), còn D quên rằng khi Thượng nguồn không đổi theo Miền Cốt lõi của bạn thì chính ACL mới là thuốc giải chứ không phải Conformist."
          },
          {
            "question": "In Lesson 6.4, running 02-ohs-published-language.ts and 03-context-map-validator.ts on LabFlow's Context Map prints (excerpt):\n=== DEMO 2: OPEN HOST SERVICE (OHS) + PUBLISHED LANGUAGE (PL) ===\nPublished schema   : labflow.room-catalog.v1\nConsumer 1 Lending : ROOM-B204(hv=true)  | Consumer 2 IoT: ROOM-B204(sensor=SENS-GAS-B204) | Consumer 3 AI: ROOM-B204:cap=24\nPrivate ops fields leaked: 0\nEvolution v1.0 -> v1.1 (additive optional field): compatible=true | breaking=0\nEvolution v1.0 -> broken candidate              : compatible=false | breaking=REMOVED_OR_RENAMED_FIELD:roomId, TYPE_CHANGED:capacity(number->string), ADDED_REQUIRED_FIELD_IN_SAME_MAJOR:code\n=== DEMO 3: CONTEXT MAP & ACL BOUNDARY AUDITOR ===\n[Fixture: bad-context-map + bad-src] Verdict: FAIL | violations=6\n  - CONFORMIST_TO_LEGACY_BBOM (BAD-01): LabSchedulingAndLending (CORE) conforms directly to legacy UniversityLegacySIS\n  - UNREALISTIC_EXTERNAL_PARTNERSHIP (BAD-02): PARTNERSHIP declared with external legacy context UniversityLegacySIS (no shared sprint cadence)\n  - OHS_WITHOUT_VERSIONED_PL (BAD-03..05): CampusOperations -> 3 consumers uses OHS_PL without versioned publishedLanguageSchema (*.vN)\n  - DIRECT_LEGACY_IMPORT_BYPASS: Non-ACL file imports legacy SIS type directly (must live under /acl/)\n[Real LabFlow: labflow-context-map + clean-src] Verdict: PASS | violations=0 | Contexts=6 | Relationships=8\nNote: Upstream [U] = context whose schema/release changes force downstream adaptation; Downstream [D] = context depending on Upstream; BBOM = Big Ball of Mud.\nWhich statement accurately explains organizational power in Context Mapping and why CampusOperations publishes OHS + versioned PL (ADR-0039)?|||Ở Bài 6.4, chạy 02-ohs-published-language.ts và 03-context-map-validator.ts trên Context Map của LabFlow in ra (trích đoạn):\n=== DEMO 2: OPEN HOST SERVICE (OHS) + PUBLISHED LANGUAGE (PL) ===\nPublished schema   : labflow.room-catalog.v1\nConsumer 1 Lending : ROOM-B204(hv=true)  | Consumer 2 IoT: ROOM-B204(sensor=SENS-GAS-B204) | Consumer 3 AI: ROOM-B204:cap=24\nPrivate ops fields leaked: 0\nTiến hoá v1.0 -> v1.1 (thêm trường tuỳ chọn): compatible=true | breaking=0\nTiến hoá v1.0 -> bản ứng viên lỗi          : compatible=false | breaking=REMOVED_OR_RENAMED_FIELD:roomId, TYPE_CHANGED:capacity(number->string), ADDED_REQUIRED_FIELD_IN_SAME_MAJOR:code\n=== DEMO 3: CONTEXT MAP & ACL BOUNDARY AUDITOR ===\n[Fixture: bad-context-map + bad-src] Verdict: FAIL | violations=6\n  - CONFORMIST_TO_LEGACY_BBOM (BAD-01): LabSchedulingAndLending (CORE) tuân theo trực tiếp hệ cũ UniversityLegacySIS\n  - UNREALISTIC_EXTERNAL_PARTNERSHIP (BAD-02): Khai báo PARTNERSHIP với hệ cũ bên ngoài UniversityLegacySIS (không chung nhịp sprint)\n  - OHS_WITHOUT_VERSIONED_PL (BAD-03..05): CampusOperations -> 3 consumer dùng OHS_PL nhưng thiếu publishedLanguageSchema có phiên bản (*.vN)\n  - DIRECT_LEGACY_IMPORT_BYPASS: Tệp ngoài /acl/ import trực tiếp kiểu của SIS cũ\n[LabFlow thật: labflow-context-map + clean-src] Verdict: PASS | violations=0 | Contexts=6 | Relationships=8\nChú thích: Upstream [U] (Thượng nguồn) = ngữ cảnh nắm quyền đổi schema/lịch phát hành ép bên dưới thích nghi; Downstream [D] (Hạ nguồn) = ngữ cảnh phụ thuộc vào Thượng nguồn; BBOM = Big Ball of Mud (quả cầu bùn hệ cũ).\nNhận định nào giải thích CHÍNH XÁC tương quan quyền lực tổ chức trong Context Mapping và lý do CampusOperations công bố OHS + PL có phiên bản (ADR-0039)?",
            "options": [
              "Upstream [U] always denotes the context initiating an HTTP call while Downstream [D] is the server receiving it, so declaring Partnership with UniversityLegacySIS works whenever both teams expose REST JSON endpoints|||Thượng nguồn [U] luôn là ngữ cảnh chủ động gọi HTTP còn Hạ nguồn [D] là máy chủ nhận request, nên khai báo Partnership với UniversityLegacySIS sẽ ổn miễn là cả hai đội đều mở API REST JSON",
              "CampusOperations should share its internal database tables via a Shared Kernel with Lending, IoT, and AI so all three consumers read room attributes without maintaining a versioned labflow.room-catalog.v1 schema|||CampusOperations nên chia sẻ trực tiếp các bảng CSDL nội bộ qua Shared Kernel với Lending, IoT và AI để cả ba bên đọc thuộc tính phòng mà khỏi mất công duy trì lược đồ phiên bản labflow.room-catalog.v1",
              "Adding a new required field or changing capacity from number to string inside labflow.room-catalog.v1 is backward-compatible as long as CampusOperations notifies consumers on Slack before deploying|||Thêm một trường bắt buộc mới hoặc đổi capacity từ number sang string ngay trong labflow.room-catalog.v1 vẫn tương thích ngược miễn là CampusOperations nhắn báo trước cho các đội tiêu thụ trên Slack trước khi deploy",
              "Context Map reflects real team power (no fake Partnership with legacy; isolate BBOM in /acl/), and OHS + versioned Published Language (*.vN) hides private fields and blocks breaking changes in CI|||Context Map phản ánh đúng quyền lực tổ chức thật (không vẽ Partnership ảo với hệ cũ; bọc BBOM trong /acl/), còn OHS + Published Language (*.vN) giấu cột nội bộ và chặn thay đổi phá vỡ ở CI"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 6.4 / ADR-0039): A Context Map documents actual organizational and model power — NOT wishful thinking. Upstream [U] means the side whose schema and release cadence dictate changes (even if Downstream is the one making the HTTP GET call!), whereas Partnership and Shared Kernel are symmetric relationships requiring tightly coordinated sprint cadences — which is why declaring Partnership with an external legacy registrar triggers UNREALISTIC_EXTERNAL_PARTNERSHIP. Instead, LabFlow wraps UniversityLegacySIS behind an ACL strictly confined under /acl/ (catching DIRECT_LEGACY_IMPORT_BYPASS and CONFORMIST_TO_LEGACY_BBOM). On the provider side, when CampusOperations serves multiple downstream contexts (Lending, IoT, AI — typically 2–3+ consumers), publishing an Open Host Service (OHS) paired with a versioned Published Language (labflow.room-catalog.v1) prevents custom one-off integrations, hides private internal ops_* columns (leaked: 0), allows additive optional changes (v1.0 -> v1.1), and lets CI block breaking changes (removing/renaming roomId, changing capacity from number to string, or adding a new required field in the same major version). Option A is the most tempting trap: developers routinely confuse HTTP call direction with Upstream/Downstream power and draw rosy Partnerships with external teams that will never join their sprints. Option B couples 4 contexts via Shared Kernel and leaks private fields, while Option C breaks all three consumers at runtime despite Slack notices.|||Đáp án D đúng (Bài 6.4 / ADR-0039): Context Map ghi lại tương quan quyền lực tổ chức và mô hình THẬT — KHÔNG phải bức tranh ước mơ màu hồng. Thượng nguồn [U] là bên nắm quyền đổi schema và lịch phát hành buộc bên kia phải chạy theo (kể cả khi chính Hạ nguồn [D] là bên gọi HTTP GET!), còn Partnership và Shared Kernel là quan hệ đối xứng đòi hỏi phối hợp nhịp sprint sát sao — nên khai báo Partnership với phòng đào tạo vận hành hệ cũ bị bắt lỗi UNREALISTIC_EXTERNAL_PARTNERSHIP. Thay vào đó, LabFlow bọc UniversityLegacySIS sau ACL khoanh gọn trong /acl/ (chặn DIRECT_LEGACY_IMPORT_BYPASS và CONFORMIST_TO_LEGACY_BBOM). Ở chiều cung cấp, khi CampusOperations phục vụ nhiều ngữ cảnh hạ nguồn (Lending, IoT, AI — kinh nghiệm từ 2–3 bên trở lên), mở Open Host Service (OHS) kèm Published Language có phiên bản (labflow.room-catalog.v1) giúp tránh viết tích hợp rời rạc, giấu kín cột nội bộ ops_* (leaked: 0), cho phép tiến hoá thêm trường tuỳ chọn (v1.0 -> v1.1), và để CI chặn đứng thay đổi phá vỡ (xoá/đổi tên roomId, đổi kiểu capacity từ number sang string, thêm trường bắt buộc ngay trong cùng bản major). Phương án A là bẫy dễ chọn nhất vì hay nhầm chiều gọi HTTP với chiều quyền lực Upstream/Downstream và vẽ Partnership cho đẹp slide. Phương án B trói 4 ngữ cảnh vào Shared Kernel và lộ cột nội bộ, còn C vẫn làm sập cả 3 consumer lúc chạy dù đã nhắn Slack."
          },
          {
            "question": "In Lesson 6.5, running 01-eventstorming-simulator.ts, 02-domain-story-to-eventstorming.ts, and 03-eventstorming-board-auditor.ts on LabFlow's high-voltage kit lending & IoT overcurrent scenario (HV-PSU-019, 15.4A) prints (excerpt):\n--- Part A: Happy-Path-Only Workshop (Hotspots & Policies Ignored) ---\n[EVT] IoTOvercurrentDetected (asset=HV-PSU-019, amps=15.4A) -> (gap: no purple Policy listens -> status stays AVAILABLE!)\nSummary A: mode=HAPPY_PATH_ONLY | unsafeCheckouts=2 | blocked=0 | tickets=0 | finalStatus=CHECKED_OUT\n--- Part B: Complete Design-Level EventStorming (Policies + Aggregate Guards) ---\n[EXT-2 SmartCurrentSensor] -> [CMD-4] RecordCurrentSpike -> [AGG-2 SafetyCircuitMonitor] -> [EVT-4] IoTOvercurrentDetected\n[POL-2 AutoQuarantine] hears IoTOvercurrentDetected -> issues [CMD-5] QuarantineEquipment -> [AGG-1 LabEquipmentLoan] -> [EVT-5] EquipmentQuarantined\n[POL-3 OpenMaintenance] hears EquipmentQuarantined -> issues [CMD-6] OpenMaintenanceTicket -> [AGG-3 MaintenanceTicket] -> [EVT-6] MaintenanceTicketOpened\n[ACT-1 Student SE180999] -> [CMD-3] CheckOutEquipment -> [AGG-1 GUARD BLOCKED] ASSET_NOT_AVAILABLE / MISSING_HV_CLEARANCE / DUPLICATE_COMMAND_KEY\nSummary B: mode=COMPLETE_DESIGN_LEVEL | unsafeCheckouts=0 | blocked=3 | tickets=1 | finalStatus=CHECKED_OUT\n--- Domain Story Alignment: Official Board coverage=100% (7/7) | Messy Draft coverage=14% (1/7) ---\n--- Board Auditor (messy-board.json): Verdict: FAIL | violations=7 ---\n  EVENT_NOT_PAST_TENSE ('CheckOutEquipmentNow'), PIVOTAL_EVENT_MISSING_CONTEXT_BOUNDARY, ORPHAN_COMMAND_NO_TRIGGER,\n  POLICY_MISSING_EVENT_OR_COMMAND, HOTSPOT_UNOWNED, HOTSPOT_UNRESOLVED_BEFORE_SPRINT, DESIGN_AGGREGATE_MISSING_INVARIANT\nNote: Brandolini's sticky colors: Orange = Domain Event (past tense), Blue = Command, Yellow = Aggregate (owns invariants), Lilac/Purple = Policy (\"whenever X, do Y\"), Pink = External System, Red = Hotspot (risk/unresolved question), Green = Read Model.\nWhich discovery practice correctly combines EventStorming and Domain Storytelling to eliminate these gaps (ADR-0040)?|||Ở Bài 6.5, chạy 01-eventstorming-simulator.ts, 02-domain-story-to-eventstorming.ts và 03-eventstorming-board-auditor.ts trên kịch bản mượn bộ nguồn cao áp & quá dòng IoT (HV-PSU-019, 15.4A) của LabFlow in ra (trích đoạn):\n--- Part A: Workshop chỉ vẽ luồng đẹp (bỏ qua Hotspot & Policy) ---\n[EVT] IoTOvercurrentDetected (asset=HV-PSU-019, amps=15.4A) -> (khoảng trống: không có Policy tím nào lắng nghe -> trạng thái vẫn AVAILABLE!)\nSummary A: mode=HAPPY_PATH_ONLY | unsafeCheckouts=2 | blocked=0 | tickets=0 | finalStatus=CHECKED_OUT\n--- Part B: EventStorming Design-Level đầy đủ (Policies + Aggregate Guards) ---\n[EXT-2 SmartCurrentSensor] -> [CMD-4] RecordCurrentSpike -> [AGG-2 SafetyCircuitMonitor] -> [EVT-4] IoTOvercurrentDetected\n[POL-2 AutoQuarantine] nghe IoTOvercurrentDetected -> phát [CMD-5] QuarantineEquipment -> [AGG-1 LabEquipmentLoan] -> [EVT-5] EquipmentQuarantined\n[POL-3 OpenMaintenance] nghe EquipmentQuarantined -> phát [CMD-6] OpenMaintenanceTicket -> [AGG-3 MaintenanceTicket] -> [EVT-6] MaintenanceTicketOpened\n[ACT-1 Student SE180999] -> [CMD-3] CheckOutEquipment -> [AGG-1 GUARD BLOCKED] ASSET_NOT_AVAILABLE / MISSING_HV_CLEARANCE / DUPLICATE_COMMAND_KEY\nSummary B: mode=COMPLETE_DESIGN_LEVEL | unsafeCheckouts=0 | blocked=3 | tickets=1 | finalStatus=CHECKED_OUT\n--- Đối chiếu Domain Story: Bảng chính thức coverage=100% (7/7) | Bảng nháp coverage=14% (1/7) ---\n--- Board Auditor (messy-board.json): Verdict: FAIL | violations=7 ---\n  EVENT_NOT_PAST_TENSE ('CheckOutEquipmentNow'), PIVOTAL_EVENT_MISSING_CONTEXT_BOUNDARY, ORPHAN_COMMAND_NO_TRIGGER,\n  POLICY_MISSING_EVENT_OR_COMMAND, HOTSPOT_UNOWNED, HOTSPOT_UNRESOLVED_BEFORE_SPRINT, DESIGN_AGGREGATE_MISSING_INVARIANT\nChú thích: Màu thẻ Brandolini: Cam = Domain Event (thì quá khứ), Xanh dương = Command (lệnh), Vàng = Aggregate (giữ bất biến), Tím nhạt = Policy (\"hễ có X thì làm Y\"), Hồng = Hệ thống ngoài, Đỏ = Hotspot (điểm nóng/rủi ro chưa chốt), Xanh lá = Read Model.\nCách tổ chức buổi khám phá miền nào kết hợp ĐÚNG EventStorming và Domain Storytelling để dẹp sạch các lỗ hổng trên (ADR-0040)?",
            "options": [
              "Start with numbered Domain Storytelling, zoom Big Picture -> Process -> Design Level with past-tense events, Pivotal Events, Event -> Policy -> Command -> Aggregate chains (Pink External Systems at edges), and own/resolve Red Hotspots in Git + ADRs|||Kể Domain Storytelling đánh số trước, phóng to Big Picture -> Process -> Design Level với sự kiện quá khứ, Sự kiện Bản lề, chuỗi Event -> Policy -> Command -> Aggregate (Hệ thống ngoài màu hồng ở biên), và gán chủ/chốt Điểm nóng đỏ vào Git + ADR",
              "Start a Big Picture EventStorming workshop by immediately defining yellow Aggregate classes, SQL primary keys, and database schemas in the first 10 minutes so domain experts and developers stay focused on concrete implementation details from the start|||Bắt đầu buổi Big Picture EventStorming bằng việc chốt ngay các lớp Aggregate màu vàng, khoá chính SQL và lược đồ CSDL ngay trong 10 phút đầu để chuyên gia nghiệp vụ và lập trình viên tập trung vào chi tiết cài đặt cụ thể từ đầu",
              "Model only the main happy path during the workshop, name orange events as action commands like CheckOutEquipmentNow, place external sensors as yellow Aggregates, and keep Red Hotspots on the whiteboard photo as optional backlog notes|||Chỉ mô hình hoá luồng thành công chính trong buổi họp, đặt tên thẻ cam dạng động từ mệnh lệnh như CheckOutEquipmentNow, đặt cảm biến ngoài làm Aggregate vàng, và chụp ảnh các Điểm nóng đỏ lưu bảng trắng làm ghi chú tuỳ chọn",
              "Use Domain Storytelling to replace EventStorming completely because numbered pictographs already capture asynchronous lilac Policies, Pivotal Event context boundaries, duplicate-command idempotency guards, and cross-context failure reactions|||Dùng Domain Storytelling thay thế hoàn toàn EventStorming vì sơ đồ tranh đánh số tự nó đã biểu diễn đầy đủ các Policy bất đồng bộ màu tím, ranh giới Sự kiện Bản lề, chốt chống lệnh trùng lặp và phản ứng lỗi liên ngữ cảnh"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 6.5 / ADR-0040): Combining Domain Storytelling (Hofer & Schwentner — quick numbered pictograph stories of Actor -> Activity -> Work Object to align business and tech) with Alberto Brandolini's (~2013) progressive EventStorming (Big Picture -> Process Level -> Design Level) catches both missing workflow steps (coverage 100% vs. 14%) and silent failure gaps. In Part A, skipping purple Policies left HV-PSU-019 AVAILABLE after an overcurrent spike and allowed 2 unsafe checkouts; in Part B, wiring Read Model -> Actor -> Command -> Aggregate -> past-tense Domain Event -> Policy (keeping Pink External Systems like SmartCurrentSensor at the boundaries rather than treating them as Aggregates) automatically quarantined the kit, opened ticket MT-2026-041, and documented Aggregate invariants + command idempotency (blocking 3 unsafe requests). Marking Pivotal Events anchors Bounded Context boundaries, and assigning every Red Hotspot an owner + resolution/ADR before sprint start prevents the \"whiteboard graveyard\". Option B is the most tempting trap for engineers: jumping into yellow Aggregates and DB schemas during minute 10 of Big Picture shuts down domain experts and hides real business events. Option C reproduces every violation caught by the board auditor (whiteboard graveyard + imperative events), while Option D misses that Domain Storytelling excels at linear actor stories whereas EventStorming excels at parallel/asynchronous Policies, Pivotal Events, and Red Hotspots.|||Đáp án A đúng (Bài 6.5 / ADR-0040): Ghép đôi Domain Storytelling (Stefan Hofer & Henning Schwentner — kể chuyện bằng hình đánh số Actor -> Hoạt động -> Đối tượng công việc để hai bên nhanh hiểu nhau) với EventStorming ba cấp độ của Alberto Brandolini (~2013: Big Picture -> Process Level -> Design Level) giúp bắt cả bước bị thiếu (độ phủ 100% so với 14%) lẫn lỗ hổng nhánh lỗi. Ở Phần A, bỏ qua Policy tím khiến HV-PSU-019 vẫn AVAILABLE sau cú quá dòng 15.4A và để lọt 2 lượt mượn nguy hiểm; ở Phần B, nối đủ ngữ pháp Read Model -> Actor -> Command -> Aggregate -> Domain Event thì quá khứ -> Policy (đặt Hệ thống ngoài màu hồng như SmartCurrentSensor ở hai đầu biên chứ không biến nó thành Aggregate) giúp tự động cách ly máy, mở phiếu bảo trì MT-2026-041 và ghi rõ bất biến Aggregate cùng chống trùng lệnh (chặn 3 lượt nguy hiểm). Đánh dấu Sự kiện Bản lề (Pivotal Event) làm la bàn đặt vạch Bounded Context, còn gán chủ và giải quyết Điểm nóng đỏ vào Git/ADR trước sprint chặn hẳn \"nghĩa địa bảng trắng\". Phương án B là bẫy dễ mắc nhất của dân lập trình: lao vào vẽ Aggregate vàng và bảng CSDL ngay phút thứ 10 buổi Big Picture sẽ khiến chuyên gia nghiệp vụ im lặng và bỏ sót sự kiện miền. Phương án C lặp lại đủ 7 lỗi kiểm toán, còn D không thấy hai kỹ thuật bổ trợ nhau: Domain Storytelling mạnh ở mạch kể tuyến tính, còn EventStorming mạnh ở Policy bất đồng bộ, Sự kiện Bản lề và Điểm nóng đỏ."
          },
          {
            "question": "In Lab 6 (Lesson 6.6), auditing LabFlow AI Phase 2's starter repo (Overnight Lab Access & Safety Clearance: OvernightAccess + EnvironmentalSafety + FacilityRoster + CampusSmsAlert + LegacyBuildingBadgeSystem) prints (excerpt):\nSummary: 0/6 gates passed | totalViolations=49\n  [FAIL] G1 (13): UNDERPOPULATED_GLOSSARY, BANNED_SYNONYM_IN_CODE (GenericPass, PassManager, doPermit, updatePassStatus, isOk), MISSING_UBIQUITOUS_SYMBOL (OvernightAccessPermit, BuddyPair, EvacuationLockActivated)\n  [FAIL] G2 (4) : NOT_INVENTED_HERE_MISCLASSIFICATION (campus-sms-alert marked CORE), CORE_VENDOR_LOCK_IN (@vendor/sms-gateway), SUPPORTING_OVER_ENGINEERED (facility-roster 6 .ts files > 3), GENERIC_MISSING_SANDBOX_GUARD\n  [FAIL] G3 (9) : AMBIGUOUS_TEAM_OWNERSHIP (2 owner teams on OvernightAccess), MISSING_PUBLIC_CONTRACT, SHARED_GOD_MODEL_EXISTS/IMPORT, CROSS_CONTEXT_INTERNAL_IMPORT, CROSS_CONTEXT_SQL_ACCESS (roster_*)\n  [FAIL] G4 (5) : CONFORMIST_TO_LEGACY_BBOM, OHS_WITHOUT_VERSIONED_PL, PASS_THROUGH_ACL_SUBSTRING_MATCH (zones.includes(\"KHU_LAB_DEM\") lets KHU_LAB_DEM_CU pass), DIRECT_LEGACY_IMPORT_BYPASS, OHS_PRIVATE_PII_LEAK (private_mobile_phone)\n  [FAIL] G5 (13): MISSING_PIVOTAL_EVENTS, NON_PAST_TENSE_EVENT, ORPHAN_COMMAND, EXTERNAL_SYSTEM_AS_AGGREGATE, BROKEN_POLICY_LINK, UNOWNED_OR_OPEN_HOTSPOT, DOMAIN_STORY_GAP, MISSING_ADR_0041\n  [FAIL] G6 (5) : Missing runtime modules; Starter runtime lets solo student + CARD-913 (KHU_LAB_DEM_CU), CARD-912 (malformed), CARD-915 (MA_LA_08) pass, leaks private_mobile_phone=true, and fires rawSmsSentLive=true\nNote: smokePpm=150/420 in Lab 6 is an illustrative simulation threshold (not a fire-safety standard); Gates G1–G5 audit Lessons 6.1–6.5 artifacts and code, while G6 verifies live SQLite isolation, fail-closed ACL, BuddyPair invariants, EvacuationLockActivated revocation, OHS PII filtering, and Sandbox SMS.\nWhich remediation plan honestly passes all six Strategic DDD gates (6/6) and delivers Milestone 6 without cheating the audit (ADR-0041)?|||Ở Lab 6 (Bài 6.6), chạy kiểm toán trên mã khởi đầu LabFlow AI Giai đoạn 2 (Trực phòng Lab ngoài giờ & An toàn môi trường: OvernightAccess + EnvironmentalSafety + FacilityRoster + CampusSmsAlert + LegacyBuildingBadgeSystem) in ra (trích đoạn):\nSummary: 0/6 gates passed | totalViolations=49\n  [FAIL] G1 (13): UNDERPOPULATED_GLOSSARY, BANNED_SYNONYM_IN_CODE (GenericPass, PassManager, doPermit, updatePassStatus, isOk), MISSING_UBIQUITOUS_SYMBOL (OvernightAccessPermit, BuddyPair, EvacuationLockActivated)\n  [FAIL] G2 (4) : NOT_INVENTED_HERE_MISCLASSIFICATION (campus-sms-alert gắn CORE), CORE_VENDOR_LOCK_IN (@vendor/sms-gateway), SUPPORTING_OVER_ENGINEERED (facility-roster 6 tệp .ts > 3), GENERIC_MISSING_SANDBOX_GUARD\n  [FAIL] G3 (9) : AMBIGUOUS_TEAM_OWNERSHIP (2 đội giữ OvernightAccess), MISSING_PUBLIC_CONTRACT, SHARED_GOD_MODEL_EXISTS/IMPORT, CROSS_CONTEXT_INTERNAL_IMPORT, CROSS_CONTEXT_SQL_ACCESS (roster_*)\n  [FAIL] G4 (5) : CONFORMIST_TO_LEGACY_BBOM, OHS_WITHOUT_VERSIONED_PL, PASS_THROUGH_ACL_SUBSTRING_MATCH (zones.includes(\"KHU_LAB_DEM\") để lọt KHU_LAB_DEM_CU), DIRECT_LEGACY_IMPORT_BYPASS, OHS_PRIVATE_PII_LEAK (private_mobile_phone)\n  [FAIL] G5 (13): MISSING_PIVOTAL_EVENTS, NON_PAST_TENSE_EVENT, ORPHAN_COMMAND, EXTERNAL_SYSTEM_AS_AGGREGATE, BROKEN_POLICY_LINK, UNOWNED_OR_OPEN_HOTSPOT, DOMAIN_STORY_GAP, MISSING_ADR_0041\n  [FAIL] G6 (5) : Thiếu module runtime; bản Starter để lọt sinh viên đi 1 mình + thẻ CARD-913 (KHU_LAB_DEM_CU), CARD-912 (dị dạng), CARD-915 (MA_LA_08), lộ private_mobile_phone=true và bắn rawSmsSentLive=true\nChú thích: Ngưỡng smokePpm=150/420 trong Lab 6 là ngưỡng minh hoạ mô phỏng (không phải chuẩn PCCC); các cổng G1–G5 kiểm tĩnh tài liệu & mã nguồn từ Bài 6.1–6.5, còn G6 kiểm chạy thật cách ly bảng SQLite, ACL đóng lỗi, bất biến BuddyPair, thu hồi giấy phép khi EvacuationLockActivated, lọc PII của OHS và Hộp cát SMS.\nKế hoạch sửa chữa nào vượt trọn cả sáu cổng DDD chiến lược (6/6) một cách trung thực và hoàn thành Mốc dự án 6 mà không gian lận bộ kiểm toán (ADR-0041)?",
            "options": [
              "Rename banned CRUD identifiers to pass G1, raise FacilityRoster's Supporting file cap from 3 to 6 in strategic-ddd-audit-core.ts, mark Hotspots CLOSED in JSON without updating runtime code, and keep zones.includes(\"KHU_LAB_DEM\") after adding a single regex exclude for \"_CU\"|||Đổi tên các định danh CRUD bị cấm để vượt G1, nới trần số tệp Supporting của FacilityRoster trong strategic-ddd-audit-core.ts từ 3 lên 6, đánh dấu Hotspot thành CLOSED trong JSON mà không sửa code chạy, và giữ zones.includes(\"KHU_LAB_DEM\") sau khi thêm một câu loại trừ chuỗi \"_CU\"",
              "Split OvernightAccess, EnvironmentalSafety, FacilityRoster, and CampusSmsAlert into four independent microservices with four separate PostgreSQL servers on the 6 GB VPS right now so container isolation replaces manifests, ACL translators, and SQL table prefix checks|||Tách ngay OvernightAccess, EnvironmentalSafety, FacilityRoster và CampusSmsAlert thành bốn microservice độc lập kèm bốn máy chủ PostgreSQL riêng trên VPS 6 GB để ranh giới container thay thế luôn manifest, bộ dịch ACL và kiểm tiền tố bảng SQL",
              "Enforce Living Glossary + BuddyPair permit, move SMS to Generic Sandbox & trim FacilityRoster (<=3 files, PII-free OHS), drop God model (1 team/BC, split tables), add exact-token fail-closed Badge ACL, and align EventStorming + ADR-0041 in 1 modular monolith|||Lập Living Glossary + giấy phép BuddyPair, đưa SMS về Generic Sandbox & gọn FacilityRoster (<=3 tệp, OHS sạch PII), xoá God model (1 đội/BC, tách bảng), dựng Badge ACL khớp nguyên token đóng lỗi, và đồng bộ EventStorming + ADR-0041 trong 1 modular monolith",
              "Keep OvernightAccess and EnvironmentalSafety merged inside one shared God pass model for faster evacuation queries, wrap LegacyBuildingBadgeSystem with a Conformist adapter that defaults unknown status MA_LA_08 to DENIED only in tests, and verify G6 with unit mocks instead of live SQLite|||Giữ OvernightAccess và EnvironmentalSafety gộp chung trong một God pass model để truy vấn sơ tán nhanh hơn, bọc LegacyBuildingBadgeSystem bằng adapter Conformist chỉ chặn mã lạ MA_LA_08 khi chạy test, và xác minh G6 bằng unit mock thay vì chạy SQLite thật"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lab 6.6 / ADR-0041): Clearing all six Chapter 6 gates honestly weaves every lesson of Strategic DDD together inside a single modular monolith: (G1) Populate glossary/overnight-glossary.json with >= 5 linked terms, remove GenericPass/PassManager/updatePassStatus, and enforce BuddyPair (2 distinct students) + revokeForEvacuation inside OvernightAccessPermit; (G2) Reclassify CampusSmsAlert as Generic with a fail-closed SandboxSmsAdapter (blocking vendor adapters outside prod via SANDBOX_GUARD_BLOCKED), remove direct @vendor/sms-gateway imports from Core, and keep Supporting FacilityRoster slim (<= 3 files); (G3) Delete shared/god-pass-model.ts, give each context strictly 1 owning team + explicit publicContracts, isolate tables (ov_permits vs. env_room_states), and cross boundaries only via contracts/; (G4) Replace CONFORMIST with a fail-closed exact-token Badge ACL blocking CARD-912 (MALFORMED_ZONE_TOKEN), CARD-913 (NO_OVERNIGHT_ZONE), and CARD-915 (UNKNOWN_BADGE_STATUS:MA_LA_08), and expose FacilityRoster via OHS + labflow.duty-roster.v1 with privateFieldsLeaked=0; (G5) Fix past-tense events, Pivotal Event EvacuationLockActivated, Policy links, owned/resolved Hotspots, 100% Domain Story alignment, and commit MADR ADR-0041; (G6) Prove everything live on SQLite + node:test with CLI exit code 1 on starter and 0 on solution. Option A cheats the fitness function and leaves substring-matching ACLs fragile against any new suffix beyond \"_CU\"; Option B violates BC != Microservice on a 6 GB VPS (and container boundaries do NOT fix malformed badge parsing or PII leaks!); Option D leaves God model coupling, unsafe Conformist defaults in production, and skips real SQLite verification.|||Đáp án C đúng (Lab 6.6 / ADR-0041): Vượt trọn 6 cổng Chương 6 một cách trung thực là kết hợp đủ 5 bài DDD chiến lược gọn trong 1 modular monolith: (G1) Xây glossary/overnight-glossary.json đủ >= 5 thuật ngữ nối mã nguồn, xoá GenericPass/PassManager/updatePassStatus, giữ bất biến BuddyPair (2 sinh viên khác nhau) và revokeForEvacuation trong OvernightAccessPermit; (G2) Đưa CampusSmsAlert về Generic kèm SandboxSmsAdapter đóng lỗi (chặn vendor thật ngoài prod bằng SANDBOX_GUARD_BLOCKED), gỡ import @vendor/sms-gateway khỏi Core, và gọn Supporting FacilityRoster còn <= 3 tệp; (G3) Xoá shared/god-pass-model.ts, gán chặt đúng 1 đội/BC cùng publicContracts tường minh, tách bảng SQLite (ov_permits và env_room_states), chỉ gọi nhau qua contracts/; (G4) Thay CONFORMIST bằng Badge ACL khớp nguyên token đóng lỗi chặn sạch CARD-912 (MALFORMED_ZONE_TOKEN), CARD-913 (NO_OVERNIGHT_ZONE) và CARD-915 (UNKNOWN_BADGE_STATUS:MA_LA_08), đồng thời mở OHS labflow.duty-roster.v1 cho FacilityRoster với privateFieldsLeaked=0; (G5) Chuẩn hoá sự kiện thì quá khứ, Sự kiện Bản lề EvacuationLockActivated, nối Policy, chốt chủ Hotspot, khớp 100% Domain Story và nộp MADR ADR-0041; (G6) Chứng minh sống trên SQLite + node:test với mã thoát CLI 1 ở starter và 0 ở solution. Phương án A gian lận bằng cách nới bộ kiểm toán và giữ kiểm chuỗi con mong manh dễ vỡ với hậu tố mới; phương án B vi phạm BC ≠ Microservice trên VPS 6 GB (và container không hề sửa được lỗi dịch thẻ hay rò PII!); phương án D giữ God model dính chùm, Conformist nguy hiểm ngoài production và bỏ kiểm chứng SQLite thật."
          }
        ]
      },
    },
  ],
};
