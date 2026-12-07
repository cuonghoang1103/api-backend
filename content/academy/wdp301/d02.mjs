/**
 * WDP301 — chương 2 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-WDP301) 2026-12-06T22:46.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 2,
  lessons: [
    {
      title: "2.2 — Software design (SDS): architecture, modules and a MongoDB schema derived from the UI|||2.2 — Thiết kế phần mềm (SDS): kiến trúc, module và schema MongoDB suy ra từ giao diện",
      slug: "wdp301-d2-2-thiet-ke-sds-csdl",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Thiết kế tài liệu SDS, kiến trúc phân lớp MERN (route → controller → service → model), suy ra schema MongoDB từ giao diện, lập ma trận CRUD và kiểm toán tự động bằng Node.js.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 2 · Lesson 2.2 · Iteration 1 — Software Design &amp; Database Schema (FLM Sessions 7–16 · CLO2, CLO3, CLO4 · CQ3.2, CQ4.2, CQ4.3)</span>
<h2>Design the SDS before writing a single route: layered MERN architecture, UI-derived MongoDB schemas, and an audited CRUD matrix</h2>
<p class="lead">Having a solid SRS tells your team <em>what</em> the application must do, but it still leaves 3–5 developers guessing <em>how</em> to build it. Without a shared <strong>SDS (Software Design Specification)</strong>, one teammate embeds 10,000 appointments inside a doctor document, another writes MongoDB queries directly inside Express routes, and two people invent conflicting folder layouts. In this lesson you will learn every core section of an SDS, apply MVC and layered architecture (<code>route &rarr; controller &rarr; service &rarr; model</code>) cleanly for a MERN team, derive MongoDB collections straight from your UI screens, decide when to embed versus reference, build and verify a <strong>Screen &times; Collection &times; CRUD matrix</strong>, lock down folder and file naming conventions, and run real Node.js + Mongoose 9 scripts that catch orphan collections and schema bugs before anyone opens a feature branch.</p>

<div class="callout ok"><strong>Where this lesson fits in the WDP301 syllabus (FLM):</strong> This lesson maps directly to <strong>Sessions 7–16</strong> of FPT University syllabus <strong>sylID 12037</strong> (<strong>CONSTRUCTION — Iteration 1</strong>: clarifying requirements, designing software, coding, self-testing, and integrating). Your SDS is a living artifact graded at every <strong>On-going Assessment 1, 2, and 3</strong> (20% each, 45 minutes per team) and at the <strong>Final Project Presentation</strong> (40%, 45 minutes per team), alongside SRS, Codes, Tasks/Issues Log, and rated LOC. It directly satisfies <strong>CLO2</strong> (applying MVC and OOP principles to design code modules and derive database schemas from designed UI screens), prepares the foundation for <strong>CLO3</strong> and <strong>CLO4</strong>, and trains you to answer Constructive Questions <strong>CQ3.2</strong> (which tables/collections are needed), <strong>CQ4.2</strong> (which collections and CRUD transactions each screen touches), and <strong>CQ4.3</strong> (folder/package organization, module roles, and naming conventions).</div>

<p>You already reviewed the basic idea of layered folders in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-2-mvc-structure">Lesson 1.2</a>, minimum Express CRUD in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Lesson 2.1</a>, and Express/Mongoose fundamentals in <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> plus relational modeling in <a href="/academy/courses/introduction-to-databases">DBI202</a>. In <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Lesson 1.5</a>, we finalized the SRS for our running sample project <strong>ClinicBook (Team G03)</strong> with 4 actors, 11 screens (<code>SCR-01..SCR-11</code>), 8 use cases (<code>UC-01..UC-08</code>), and 10 business rules (<code>BR-01..BR-10</code>). Here we turn that SRS into an engineering blueprint your whole team can code against without stepping on each other&#39;s toes. For deeper theoretical architecture patterns, see <a href="/academy/courses/software-architecture-and-design">SWD392</a> and <a href="/courses/software-architecture">Software Architecture</a>; for deep MongoDB modeling beyond WDP301, see <a href="/courses/mongodb/learn?lessonSlug=mgo-3-1-nhung-hay-tham-chieu">MongoDB Lesson 3.1</a> and <a href="/courses/mongodb/learn?lessonSlug=mgo-3-2-quan-he">Lesson 3.2</a>.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d2-2-thiet-ke-sds-csdl-a1.webp" alt="Architectural blueprint showing UI wireframes on the left flowing through four layered MERN backend tiers into five interconnected MongoDB document collections on the right"></p>

<h3>1. What an SDS contains — and how it differs from an SRS</h3>
<p>Go back to the house-building analogy from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Lesson 1.5</a>. The <strong>SRS</strong> is the contract with the homeowner: "3 bedrooms, 2 bathrooms, kitchen with exhaust vent, front gate opens electronically." The <strong>SDS (Software Design Specification)</strong> is the structural, electrical, and plumbing engineering blueprint: beam load ratings, pipe diameters, circuit breaker groups, and exact wiring diagrams. The homeowner rarely reads the wiring diagram, yet without it the construction crew drills straight through load-bearing walls.</p>

<p>In WDP301, an SRS answers <strong>WHAT</strong> the system does (actors, use cases, business rules, screen fields). The SDS answers <strong>HOW</strong> your team structures the software so 3 to 5 developers (assigned by the lecturer per FLM) can build those features cleanly across 4 iterations.</p>

<div class="callout warn"><strong>Note on FPT University&#39;s official template:</strong> According to the WDP301 FLM syllabus, the official <em>Guides &amp; Templates (for Students &amp; Teachers)</em> are distributed by your lecturer or FU LMS. Exact heading numbers may vary slightly by class. This lesson teaches the <strong>6 core engineering blocks</strong> every FU-style and industry SDS requires — once you master them, placing them into your lecturer&#39;s exact Word/Docs template takes minutes.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. System Architecture</span><span class="lz-v">High-level diagram of how clients (React web SPA, optional React Native mobile app), Express REST API server, MongoDB database, and external services (storage/email) communicate over HTTP/JSON.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Component &amp; Module Map</span><span class="lz-v">How the codebase is split into packages/folders (<code>routes</code>, <code>controllers</code>, <code>services</code>, <code>models</code>, React <code>pages</code>/<code>components</code>) and what each layer owns (CLO2, CQ4.3).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Database Design</span><span class="lz-v">Entity relationships, MongoDB collection list (CQ3.2), schema field types, validation constraints, Embed vs. Reference rationale, and indexes (especially partial unique indexes for business rules).</span></div>
  <div class="lz-layer"><span class="lz-k">4. CRUD Matrix</span><span class="lz-v">A table mapping every UI screen (<code>SCR-01..SCR-11</code>) against every collection with exact Create/Read/Update/Delete transactions (CQ4.2).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Feature Detail Design</span><span class="lz-v">For core features (especially your "gem" feature): <strong>Sequence Diagram</strong> (step-by-step call flow across layers), <strong>Class/Module Specification</strong> (OOP methods &amp; signatures), and <strong>API Endpoint Summary</strong> (detailed contract in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">6. Conventions &amp; Change Log</span><span class="lz-v">File naming rules, code style, error format reference, and Revision History updated every iteration (<code>v1.0 &rarr; v2.0 &rarr; v3.0 &rarr; v4.0</code>) stored in OneDrive <code>02_SDS/</code>.</span></div>
</div>

<p><strong>What if a team skips the SDS and jumps straight to coding?</strong> During the first week it feels faster. By Week 4 (right before On-going Assessment 1), Dev A stores doctor specialty as a plain string <code>"Cardiology"</code> while Dev B stores <code>specialtyId: ObjectId</code>; Dev C names the appointment date field <code>bookingDate</code> while the React screen sends <code>slotDate</code>. Nobody can merge cleanly, integration breaks 24 hours before the 45-minute review, and the lecturer immediately flags a CLO2 failure because the code has no coherent design.</p>

<h3>2. MVC and layered architecture for MERN: route &rarr; controller &rarr; service &rarr; model (CLO2)</h3>
<p>In classic server-rendered frameworks like Spring MVC or JSP (which you may have seen in <a href="/academy/courses/software-development-project">SWP391</a>), the backend renders HTML Views directly. In a <strong>MERN</strong> application, <strong>React (or React Native) is the View (V)</strong> running in the browser or phone, communicating via JSON over HTTP. On the Express backend, we refine the <strong>Model (M)</strong> and <strong>Controller (C)</strong> into a crisp <strong>4-layer pipeline</strong> (plus cross-cutting <strong>Middlewares</strong> and <strong>Validators</strong>) so business rules never drown in HTTP plumbing.</p>

<p><strong>Everyday analogy:</strong> Think of a busy hospital clinic. The <strong>Reception Desk (Route)</strong> reads the sign on your ticket and directs you to the right room. The <strong>Nurse (Controller)</strong> checks your intake form, hands clean details to the doctor, and translates the doctor&#39;s conclusion into a printed slip for you. The <strong>Doctor (Service)</strong> makes all medical decisions and applies clinical rules — they never spend time printing parking tickets. The <strong>Medical Records Clerk (Model / Repository)</strong> fetches and files folders in the archive room (MongoDB) without making medical diagnoses. If the receptionist tried to diagnose patients AND dig through filing cabinets at the same time, the entire clinic would jam.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Middlewares &amp; Validators</span><span class="lz-v"><strong>Cross-cutting guards:</strong> parse JSON, verify the Bearer JWT and attach <code>req.user</code> (<code>requireAuth</code>), check allowed user roles (<code>requireRole</code> — built in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Lesson 3.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>), validate &amp; whitelist input into <code>req.validatedBody</code>, and catch all errors centrally.</span></div>
  <div class="lz-layer"><span class="lz-k">1. Route</span><span class="lz-v"><strong>Owns:</strong> mapping HTTP verb + URL path to middleware chain + controller handler. <strong>Forbidden:</strong> zero <code>if/else</code> business logic, zero database imports.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Controller</span><span class="lz-v"><strong>Owns:</strong> extracting <code>req.params</code>, <code>req.query</code>, <code>req.user</code>, <code>req.validatedBody</code>; calling one service method; sending HTTP status + JSON envelope. <strong>Forbidden:</strong> zero Mongoose model calls, zero business threshold math.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Service</span><span class="lz-v"><strong>Owns:</strong> all business rules (<code>BR-01..BR-10</code>), cross-collection orchestration, throwing custom domain errors via <code>AppError</code> (an <code>Error</code> subclass carrying HTTP <code>statusCode</code> and machine <code>code</code> — full <code>utils/app-error.js</code> implementation in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>). <strong>Forbidden:</strong> never touches <code>req</code> or <code>res</code> — stays 100% HTTP-agnostic so you can unit-test it directly in Node!</span></div>
  <div class="lz-layer"><span class="lz-k">4. Model (and Repository)</span><span class="lz-v"><strong>Owns:</strong> Mongoose schema structure, field validation, indexes, and persistence queries to MongoDB. A <strong>Repository</strong> is an optional thin wrapper around Model queries that isolates the Service from Mongoose so you can unit-test services against an in-memory <code>Map</code> (taught in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>).</span></div>
</div>

<p>Notice how cleanly OOP / modular encapsulation (CLO2) looks in real Express 5 + ESM code for ClinicBook&#39;s core feature <code>UC-03 — Book Appointment</code>. Read every layer&#39;s boundary carefully (note: <code>utils/app-error.js</code> and the centralized Express error handler that turns <code>AppError</code> into JSON are implemented in full in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>, while <code>requireAuth</code>/<code>requireRole</code> are implemented in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Lesson 3.1</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 1. server/src/routes/appointment.routes.js — ONLY wiring URLs to middlewares &amp; controller</span>
import { Router } from 'express';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';
import { validateCreateAppointment } from '../validators/appointment.validator.js';
import * as appointmentController from '../controllers/appointment.controller.js';

const router = Router();
router.get('/', requireAuth, appointmentController.listMine);
router.post(
  '/',
  requireAuth,
  requireRole('patient'),
  validateCreateAppointment,
  appointmentController.create
);
router.patch('/:id/cancel', requireAuth, appointmentController.cancel);
export default router;

<span class="tok-comment">// 2. server/src/controllers/appointment.controller.js — ONLY HTTP translation (req -&gt; service -&gt; res)</span>
import * as appointmentService from '../services/appointment.service.js';

export async function create(req, res) {
  const created = await appointmentService.bookAppointment({
    patientId: req.user.id,
    ...req.validatedBody,
  });
  return res
    .status(201)
    .location('/api/v1/appointments/' + created._id)
    .json({ success: true, data: created });
}

<span class="tok-comment">// 3. server/src/services/appointment.service.js — ALL business rules (BR-01..BR-03), ZERO req/res</span>
import Doctor from '../models/doctor.model.js';
import DoctorSchedule from '../models/doctor-schedule.model.js';
import Appointment from '../models/appointment.model.js';
import { AppError } from '../utils/app-error.js';

export async function bookAppointment({ patientId, doctorId, slotDate, slotTime, patientPhone, symptomNote }) {
  const doctor = await Doctor.findOne({ _id: doctorId, isActive: true });
  if (!doctor) {
    throw new AppError(404, 'DOCTOR_NOT_FOUND', 'Doctor is unavailable or does not exist');
  }

  <span class="tok-comment">// BR-02: slot must fall inside an active weekly shift AND be at least 30 minutes in the future</span>
  const slotStart = new Date(slotDate + 'T' + slotTime + ':00+07:00');
  if (Number.isNaN(slotStart.getTime()) || slotStart.getTime() - Date.now() &lt; 30 * 60 * 1000) {
    throw new AppError(422, 'BOOKING_CUTOFF_30M', 'Must book at least 30 minutes before the appointment slot');
  }
  const dayOfWeek = slotStart.getDay();
  const shift = await DoctorSchedule.findOne({
    doctorId,
    dayOfWeek,
    isActive: true,
    startTime: { $lte: slotTime },
    endTime: { $gt: slotTime },
  });
  if (!shift) {
    throw new AppError(422, 'OUTSIDE_DOCTOR_SCHEDULE', 'Selected time is outside the doctor schedule');
  }

  <span class="tok-comment">// BR-03: max 3 active appointments per patient (soft check — see race-condition note in Section 4)</span>
  const activeCount = await Appointment.countDocuments({
    patientId,
    status: { $in: ['PENDING', 'CONFIRMED'] },
  });
  if (activeCount &gt;= 3) {
    throw new AppError(409, 'MAX_ACTIVE_BOOKINGS', 'You already hold 3 active appointments');
  }

  try {
    <span class="tok-comment">// BR-01 enforced atomically by MongoDB partial unique index</span>
    return await Appointment.create({
      patientId,
      doctorId,
      slotDate,
      slotTime,
      patientPhone,
      symptomNote,
      status: 'PENDING',
      statusHistory: [{ status: 'PENDING', note: 'Booked via patient portal' }],
    });
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError(409, 'SLOT_ALREADY_BOOKED', 'This time slot was just booked by another patient');
    }
    throw err;
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "Fat Controller" (or querying MongoDB directly inside route handlers).</strong> When a student writes 90 lines of validation, <code>Doctor.findById</code>, <code>Appointment.countDocuments</code>, and <code>res.status(409).json(...)</code> inside <code>router.post('/', async (req, res) =&gt; { ... })</code>, three disasters happen at once: (1) you cannot reuse the booking rule when the Receptionist books a walk-in patient on <code>SCR-07</code>, so you copy-paste 90 lines and bugs diverge; (2) you cannot unit-test <code>BR-03</code> without spinning up HTTP requests; and (3) during code review or defense Q&amp;A, the lecturer asks "Where is your MVC separation for CLO2?" and your codebase has none. Keep controllers under ~15 lines per handler; push every rule into a service.</p></div>

<p>To explore layered boundaries at production scale (including a real case study of 28 files bypassing a layer), read <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-1-tang-va-trach-nhiem">Node.js Course Lesson 18.1</a>.</p>

<h3>3. Deriving your MongoDB schema straight from UI screens (CQ3.2)</h3>
<p>A common panic among first-time WDP301 teams: staring at a blank MongoDB Compass screen and guessing "How many collections should our project have? Five? Twelve?" Never invent collections from thin air. Look at the exact wording of <strong>CLO2</strong> in the FLM syllabus: <em>"design a database based on the designed UI"</em> — and <strong>CQ3.2</strong>: <em>"Which tables/collections does the system need?"</em></p>

<p>Follow this repeatable <strong>4-step UI-to-Schema pipeline</strong> for every screen in your SRS:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">List every field on every screen</span><span class="lz-d">Collect all inputs, table columns, badges, filters, and detail labels from <code>SCR-01..SCR-11</code> in your SRS.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Discard UI-only &amp; derived fields</span><span class="lz-d">Do NOT store <code>confirmPassword</code>, <code>searchKeyword</code>, <code>page</code>, <code>limit</code>, or computed counts like <code>availableSlotCount</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Group persisted fields into entities</span><span class="lz-d">Fields that describe the same real-world noun and share the same lifecycle belong together (e.g., User, Specialty, Doctor, DoctorSchedule, Appointment).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Shape documents, links &amp; indexes</span><span class="lz-d">Decide Embed vs. Reference, assign data types &amp; enums, add <code>timestamps</code>, and map <code>BR-xx</code> rules to indexes.</span></div>
</div>

<p>Let us walk through this exact transformation on <strong>ClinicBook (Team G03)</strong> so you see how every single field from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Lesson 1.5</a> lands in one of <strong>5 MongoDB collections</strong> — no missing columns, no phantom tables:</p>

<table>
<thead>
<tr><th>Screen (SRS)</th><th>Fields seen on the UI</th><th>UI-only / Derived (NOT stored)</th><th>Persisted Collection &amp; Mapped Fields</th></tr>
</thead>
<tbody>
<tr><td><code>SCR-01</code> Home &amp; Doctor List</td><td>Search box, specialty dropdown, date filter, doctor card (name, specialty, room, bio)</td><td><code>searchKeyword</code>, <code>specialtyFilter</code>, <code>dateFilter</code></td><td><code>specialties</code> (<code>name</code>, <code>slug</code>, <code>isActive</code>); <code>doctors</code> (<code>fullName</code>, <code>specialtyId</code>, <code>roomNumber</code>, <code>bio</code>, <code>isActive</code>)</td></tr>
<tr><td><code>SCR-02</code> Doctor Detail &amp; Slots</td><td>Doctor profile, date picker, list of 30-min open/taken slots</td><td><code>selectedDate</code>, computed <code>availableSlots[]</code></td><td><code>doctors</code>, <code>doctor_schedules</code> (<code>doctorId</code>, <code>dayOfWeek</code>, <code>startTime</code>, <code>endTime</code>, <code>slotMinutes</code>), <code>appointments</code> (<code>slotDate</code>, <code>slotTime</code>, <code>status</code>)</td></tr>
<tr><td><code>SCR-03</code> Login &amp; Register</td><td>Email, password, confirm password, full name, phone</td><td><code>password</code> (plain), <code>confirmPassword</code></td><td><code>users</code> (<code>email</code>, <code>passwordHash</code>, <code>fullName</code>, <code>phone</code>, <code>role</code>, <code>isLocked</code>)</td></tr>
<tr><td><code>SCR-04</code> Confirm Booking</td><td>Doctor info, date, time slot, patient phone, symptom note</td><td>Displayed doctor name/room (read-only)</td><td><code>appointments</code> (<code>patientId</code>, <code>doctorId</code>, <code>slotDate</code>, <code>slotTime</code>, <code>patientPhone</code>, <code>symptomNote</code>, <code>status</code>, <code>statusHistory</code>)</td></tr>
<tr><td><code>SCR-05</code> / <code>SCR-06</code> My Appointments &amp; Cancel</td><td>Status tab, pagination, appointment cards, cancel reason</td><td><code>statusFilter</code>, <code>page</code>, <code>limit</code></td><td><code>appointments</code> (<code>status</code>, <code>cancelReason</code>, <code>statusHistory</code>) + read linked <code>doctors</code></td></tr>
<tr><td><code>SCR-07</code> / <code>SCR-08</code> Staff Queue &amp; Check-in</td><td>Queue date, doctor/status filters, walk-in name &amp; phone, next status, staff note</td><td><code>queueDate</code>, <code>doctorFilter</code>, <code>statusFilter</code></td><td><code>appointments</code> (<code>walkInGuest: { fullName, phone }</code>, <code>status</code>, <code>staffNote</code>, <code>statusHistory</code>) + read <code>users</code>, <code>doctors</code></td></tr>
<tr><td><code>SCR-09</code> / <code>SCR-10</code> / <code>SCR-11</code> Admin Panels</td><td>CRUD doctors, specialties, weekly shifts, user roles &amp; lock toggle</td><td><code>searchEmail</code></td><td><code>specialties</code>, <code>doctors</code>, <code>doctor_schedules</code>, <code>users</code></td></tr>
</tbody>
</table>

<p><strong>Why did we separate <code>doctors</code> from <code>users</code>?</strong> Look at ClinicBook&#39;s 4 actors in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Lesson 1.4</a>: <code>guest</code>, <code>patient</code>, <code>receptionist</code>, <code>admin</code>. In Iteration 1–2, doctors do not log in themselves — the Admin manages their profiles and the Receptionist handles check-in. Keeping <code>doctors</code> as its own collection keeps <code>users</code> clean (no sparse <code>specialtyId</code>/<code>bio</code> fields on every patient) and still lets you add an optional <code>userId</code> reference later if Iteration 3 adds a Doctor portal.</p>

<h3>4. Embed vs. Reference, 1-N and N-N relationships — and the attacker&#39;s view of your schema</h3>
<p>Students coming fresh from <a href="/academy/courses/introduction-to-databases">DBI202</a> (SQL Server / relational normalization) often split MongoDB into 14 tiny normalized collections and then suffer slow, nested <code>.populate()</code> chains everywhere (<code>.populate()</code> is Mongoose&#39;s helper that runs extra queries to resolve referenced <code>ObjectId</code> fields — similar to a SQL <code>JOIN</code>, covered deeply in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>). Students who overreact to "NoSQL" dump everything into one giant JSON blob and crash when arrays grow forever. Both extremes fail.</p>

<p><strong>Everyday analogy:</strong> Think of your university backpack versus the campus library. Things you always need together and that are small and bounded (your ID card, pen, notebook) stay <strong>embedded</strong> inside your backpack — one grab and you have everything. Thousands of textbooks shared by 500 students stay in the <strong>library</strong> — your notebook only keeps a <strong>reference</strong> (call number / ObjectId) to the book instead of photocopying 800 pages into your bag.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">1-to-1 or 1-to-Few (bounded, read together) &rarr; EMBED</div><div class="lz-nsub">Example: <code>appointments.walkInGuest</code> (1 small object) and <code>appointments.statusHistory</code> (bounded to ~5 lifecycle transitions). Always shown on <code>SCR-06</code> and <code>SCR-08</code>, never queried independently.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">1-to-Many (unbounded growth) &rarr; REFERENCE on the "Many" side</div><div class="lz-nsub">Example: 1 doctor has thousands of appointments per year. Store <code>doctorId</code> inside <code>appointments</code> — NEVER embed an <code>appointments[]</code> array inside <code>doctors</code>. MongoDB enforces a hard <strong>16 MB BSON document size limit</strong> (documented at mongodb.com/docs).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">1-to-Many (edited/queried independently) &rarr; REFERENCE</div><div class="lz-nsub">Example: <code>specialties</code> &rarr; <code>doctors</code> (<code>doctors.specialtyId</code>) and <code>doctors</code> &rarr; <code>doctor_schedules</code> (<code>doctor_schedules.doctorId</code>). Admin edits shifts on <code>SCR-10</code> without locking or rewriting the doctor profile document.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Many-to-Many (N-N) &rarr; Bounded ID array OR Join Collection</div><div class="lz-nsub">If a doctor has 1–3 secondary specialties with no extra metadata, a small array <code>secondarySpecialtyIds: [ObjectId]</code> works cleanly. If the link itself carries data (e.g., <em>Patient &harr; Clinic</em> membership with <code>joinedAt</code>, <code>tier</code>, <code>notes</code> — or <em>Order &harr; Product</em> with quantity/price), create an explicit join collection or embedded line-item subdocuments.</div></div></div>
</div>

<p>Below are the key Mongoose 9 schemas for ClinicBook showing Reference, Embed, field-level security (<code>select: false</code>), and the <strong>partial unique index</strong> enforcing <code>BR-01</code> (anti-double-booking while still allowing cancelled slots to be re-booked per <code>BR-06</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// server/src/models/user.model.js — security baked into the schema</span>
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false }, <span class="tok-comment">// never returned unless explicitly selected</span>
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    phone: { type: String, match: /^0&#92;d{9}$/ },
    role: { type: String, enum: ['patient', 'receptionist', 'admin'], default: 'patient' },
    isLocked: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'users' }
);
userSchema.index({ email: 1 }, { unique: true });

<span class="tok-comment">// server/src/models/appointment.model.js — References + bounded Embeds + BR-01 partial unique index</span>
const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED'], required: true },
    changedAt: { type: Date, default: Date.now },
    note: { type: String, maxlength: 200 },
  },
  { _id: false }
);

const appointmentSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    slotDate: { type: String, match: /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/, required: true },
    slotTime: { type: String, match: /^([01]&#92;d|2[0-3]):(00|30)$/, required: true },
    patientPhone: { type: String, match: /^0&#92;d{9}$/, required: true },
    symptomNote: { type: String, trim: true, minlength: 5, maxlength: 500, required: true },
    walkInGuest: { fullName: String, phone: String }, <span class="tok-comment">// Embedded 1-1 subdocument for walk-ins</span>
    status: { type: String, enum: ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED'], default: 'PENDING' },
    cancelReason: { type: String, maxlength: 300 },
    staffNote: { type: String, maxlength: 500 },
    statusHistory: { type: [statusHistorySchema], default: [] }, <span class="tok-comment">// Bounded 1-few embed (~5 items max)</span>
  },
  { timestamps: true, collection: 'appointments' }
);

<span class="tok-comment">// BR-01 &amp; BR-06: only active bookings lock the slot (requires MongoDB 6.0+ for $in in partialFilterExpression)</span>
appointmentSchema.index(
  { doctorId: 1, slotDate: 1, slotTime: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['PENDING', 'CONFIRMED'] } },
  }
);
appointmentSchema.index({ patientId: 1, slotDate: -1 });</code></pre>

<p><strong>Data Dictionary for the remaining 3 collections (<code>specialties</code>, <code>doctors</code>, <code>doctor_schedules</code>):</strong> A real SDS documents every collection, not only the two largest ones. Copy this table straight into your SDS Database Design section (all 3 collections also enable <code>{ timestamps: true }</code> for automatic <code>createdAt</code>/<code>updatedAt</code> and MongoDB&#39;s primary key <code>_id: ObjectId</code>):</p>

<table>
<thead>
<tr><th>Collection</th><th>Field</th><th>Type</th><th>Required</th><th>Constraints / Default</th><th>Index / Reference</th></tr>
</thead>
<tbody>
<tr><td><code>specialties</code></td><td><code>name</code></td><td><code>String</code></td><td>Yes</td><td><code>trim</code>, length 2–100</td><td>—</td></tr>
<tr><td><code>specialties</code></td><td><code>slug</code></td><td><code>String</code></td><td>Yes</td><td><code>lowercase</code>, regex <code>^[a-z0-9-]+$</code></td><td><code>{ slug: 1 }</code> (<code>unique: true</code>)</td></tr>
<tr><td><code>specialties</code></td><td><code>description</code></td><td><code>String</code></td><td>No</td><td><code>trim</code>, max 500 chars</td><td>—</td></tr>
<tr><td><code>specialties</code></td><td><code>isActive</code></td><td><code>Boolean</code></td><td>Yes</td><td>Default <code>true</code></td><td>—</td></tr>
<tr><td><code>doctors</code></td><td><code>fullName</code></td><td><code>String</code></td><td>Yes</td><td><code>trim</code>, length 2–100</td><td>—</td></tr>
<tr><td><code>doctors</code></td><td><code>specialtyId</code></td><td><code>ObjectId</code></td><td>Yes</td><td>Valid specialty ID</td><td>Ref <code>Specialty</code>; <code>{ specialtyId: 1, isActive: 1 }</code></td></tr>
<tr><td><code>doctors</code></td><td><code>bio</code></td><td><code>String</code></td><td>No</td><td><code>trim</code>, max 1000 chars</td><td>—</td></tr>
<tr><td><code>doctors</code></td><td><code>roomNumber</code></td><td><code>String</code></td><td>Yes</td><td><code>trim</code>, max 20 chars (e.g. <code>"P204"</code>)</td><td>—</td></tr>
<tr><td><code>doctors</code></td><td><code>isActive</code></td><td><code>Boolean</code></td><td>Yes</td><td>Default <code>true</code></td><td>Part of <code>{ specialtyId: 1, isActive: 1 }</code></td></tr>
<tr><td><code>doctor_schedules</code></td><td><code>doctorId</code></td><td><code>ObjectId</code></td><td>Yes</td><td>Valid doctor ID</td><td>Ref <code>Doctor</code>; <code>{ doctorId: 1, dayOfWeek: 1 }</code></td></tr>
<tr><td><code>doctor_schedules</code></td><td><code>dayOfWeek</code></td><td><code>Number</code></td><td>Yes</td><td>Integer <code>0..6</code> (Sun..Sat)</td><td><code>{ doctorId: 1, dayOfWeek: 1, startTime: 1 }</code> (<code>unique: true</code>)</td></tr>
<tr><td><code>doctor_schedules</code></td><td><code>startTime</code></td><td><code>String</code></td><td>Yes</td><td><code>HH:mm</code> on 30-min grid (e.g. <code>"08:00"</code>)</td><td>Part of compound unique index above</td></tr>
<tr><td><code>doctor_schedules</code></td><td><code>endTime</code></td><td><code>String</code></td><td>Yes</td><td><code>HH:mm</code> strictly greater than <code>startTime</code></td><td>—</td></tr>
<tr><td><code>doctor_schedules</code></td><td><code>slotMinutes</code></td><td><code>Number</code></td><td>Yes</td><td><code>enum: [30]</code>, default <code>30</code></td><td>—</td></tr>
<tr><td><code>doctor_schedules</code></td><td><code>isActive</code></td><td><code>Boolean</code></td><td>Yes</td><td>Default <code>true</code></td><td>—</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Embedding an unbounded array (or copying SQL 3NF blindly into MongoDB).</strong> If you embed <code>appointments: [...]</code> inside <code>doctors</code>, a popular doctor accumulates thousands of records, document size balloons toward MongoDB&#39;s 16 MB BSON ceiling, every new booking rewrites a massive document on disk, and querying "My Appointments" for a patient forces scanning every doctor document! Conversely, if you split <code>statusHistory</code> into a separate <code>appointment_status_histories</code> collection, every detail page needs an extra query or <code>$lookup</code> (MongoDB&#39;s aggregation join stage, equivalent to SQL&#39;s <code>LEFT OUTER JOIN</code> — covered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>) for 3 tiny rows. Follow the rule: <em>bounded + read together = embed; unbounded or independently queried = reference</em>. See more anti-patterns in <a href="/courses/mongodb/learn?lessonSlug=mgo-3-5-anti-pattern">MongoDB Lesson 3.5</a>.</p></div>

<div class="callout danger"><strong>Attacker&#39;s perspective — 3 security holes created right inside your SDS &amp; schema design:</strong>
<ul>
  <li><strong>1. Mass Assignment (Over-posting):</strong> Your <code>users</code> schema has <code>role</code> and <code>isLocked</code>, and <code>appointments</code> has <code>status</code>. If your controller passes raw <code>req.body</code> into <code>User.create(req.body)</code>, an attacker registers with <code>{"email":"x@a.com","password":"...","role":"admin"}</code> and owns your entire clinic in one request. <em>Defense:</em> explicitly whitelist allowed fields per endpoint in your validator/service (see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>).</li>
  <li><strong>2. Excessive Data Exposure:</strong> If <code>users</code> returns <code>passwordHash</code> or <code>GET /doctors/:id/slots</code> returns full appointment documents (including other patients&#39; <code>patientPhone</code> and <code>symptomNote</code>) instead of just <code>["09:00", "09:30"]</code>, anyone leaks private medical notes just by opening DevTools Network tab. <em>Defense:</em> set <code>select: false</code> on secrets and specify strict <strong>projections</strong> (picking only allowed fields right in the MongoDB query via <code>.select(...)</code> — <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>) and <strong>DTOs (Data Transfer Objects</strong> — lean plain objects carrying only whitelisted fields between layers or out to JSON — <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>) for every Read query in the SDS.</li>
  <li><strong>3. Check-Then-Act Race Condition (Double Booking):</strong> Checking <code>const exists = await Appointment.findOne(...)</code> in JavaScript and then calling <code>Appointment.create(...)</code> fails when two patients click "Book" in the same millisecond — both reads see nothing and both inserts succeed! <em>Defense:</em> enforce uniqueness at the database layer using the partial unique index above (and handle <code>E11000 &rarr; 409</code>). <em>Honest limitation on <code>BR-03</code>:</em> notice that <code>BR-03</code> in Section 2 (<code>countDocuments</code> followed by <code>create</code>) is a <strong>soft check</strong> of this exact pattern — two simultaneous requests from the same patient could still slip past the 3-booking cap. Enforcing a cap strictly under concurrency requires a MongoDB multi-document transaction (on a Replica Set) or an atomic counter (<code>$inc</code> with a filter condition on a parent/counter document). Documenting this trade-off explicitly in your SDS — while locking <code>BR-01</code> strictly with the partial unique index — shows real engineering depth. Full API security is implemented in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>.</li>
</ul></div>

<h3>5. The Screen &times; Collection &times; CRUD Matrix (CQ4.2)</h3>
<p>In WDP301 Constructive Question <strong>CQ4.2</strong>, your lecturer asks: <em>"Which tables/collections does each screen access, and what transactions (query/insert/update/delete) happen on each?"</em> The cleanest way to answer this in your SDS — and prove your UI and database actually match — is a <strong>CRUD Matrix</strong> (<strong>C</strong> = Create/Insert, <strong>R</strong> = Read/Query, <strong>U</strong> = Update, <strong>D</strong> = Delete).</p>

<table>
<thead>
<tr><th>Screen ID</th><th>Screen Name</th><th><code>users</code></th><th><code>specialties</code></th><th><code>doctors</code></th><th><code>doctor_schedules</code></th><th><code>appointments</code></th></tr>
</thead>
<tbody>
<tr><td><code>SCR-01</code></td><td>Home &amp; Doctor List</td><td>-</td><td>R</td><td>R</td><td>-</td><td>-</td></tr>
<tr><td><code>SCR-02</code></td><td>Doctor Detail &amp; Open Slots</td><td>-</td><td>R</td><td>R</td><td>R</td><td>R</td></tr>
<tr><td><code>SCR-03</code></td><td>Login &amp; Register</td><td>CR</td><td>-</td><td>-</td><td>-</td><td>-</td></tr>
<tr><td><code>SCR-04</code></td><td>Confirm Booking</td><td>-</td><td>-</td><td>R</td><td>R</td><td>CR</td></tr>
<tr><td><code>SCR-05</code></td><td>My Appointments</td><td>-</td><td>-</td><td>R</td><td>-</td><td>R</td></tr>
<tr><td><code>SCR-06</code></td><td>Detail &amp; Cancel Appointment</td><td>-</td><td>-</td><td>R</td><td>-</td><td>RU</td></tr>
<tr><td><code>SCR-07</code></td><td>Staff Daily Queue &amp; Walk-in</td><td>R</td><td>-</td><td>R</td><td>-</td><td>CR</td></tr>
<tr><td><code>SCR-08</code></td><td>Staff Process &amp; Check-in</td><td>-</td><td>-</td><td>-</td><td>-</td><td>RU</td></tr>
<tr><td><code>SCR-09</code></td><td>Admin Doctors &amp; Specialties</td><td>-</td><td>CRUD</td><td>CRUD</td><td>-</td><td>-</td></tr>
<tr><td><code>SCR-10</code></td><td>Admin Weekly Schedules</td><td>-</td><td>-</td><td>R</td><td>CRUD</td><td>-</td></tr>
<tr><td><code>SCR-11</code></td><td>Admin Accounts &amp; Roles</td><td>CRUD</td><td>-</td><td>-</td><td>-</td><td>-</td></tr>
</tbody>
</table>

<p><strong>How to read a CRUD Matrix like a senior reviewer (4 instant red flags):</strong></p>
<ol>
  <li><strong>Blank column (Orphan Collection):</strong> A collection has <code>-</code> on every single row. Nobody creates, reads, updates, or deletes it &rarr; delete it from the SDS or add the missing screen!</li>
  <li><strong>Column with <code>R</code> but zero <code>C</code>:</strong> Screens read from a collection that no screen ever creates. Either you forgot an Admin/Creation screen, or it is static reference data that MUST be documented as a database seed script.</li>
  <li><strong>Column with <code>C</code> but zero <code>R</code>:</strong> Data is written into a black hole that no user ever sees &rarr; either cut the unused write or add the viewing screen.</li>
  <li><strong>Suspicious <code>D</code> (Hard Delete) on core business records:</strong> Notice <code>appointments</code> has <code>D = 0</code>! In real medical or financial apps, cancelled appointments are updated to <code>status: 'CANCELLED'</code> (preserving audit history and enforcing <code>BR-06</code>) rather than hard-deleted — we revisit soft delete in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>.</li>
</ol>

<h3>6. Feature-level design inside SDS: Sequence flow, Class/Module table, and API handoff</h3>
<p>Beyond high-level diagrams, lecturers grade whether your SDS designs <em>how your core features execute step by step</em>. You do not need 40 pages of repetitive UML for trivial CRUD screens — focus detailed feature designs on your 2–3 core features (starting with your "gem", <code>UC-03 — Book Appointment</code> on <code>SCR-04</code>).</p>

<p><strong>A. Sequence flow &amp; Mermaid Sequence Diagram for <code>UC-03 — Book Appointment (SCR-04)</code>:</strong> First review the 5-hop happy path, then include an actual UML Sequence Diagram with explicit <code>alt</code> branches for every error status (<code>401</code>, <code>403</code>, <code>404</code>, <code>422</code>, <code>409</code>) and the <code>201 Created</code> success path:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Client</span><span class="lz-t">React SCR-04</span><span class="lz-d">Submits <code>POST /api/v1/appointments</code> with Bearer JWT + 5 validated form fields; disables submit button to prevent double clicks.</span></div>
  <div class="lz-step"><span class="lz-k">2. Route &amp; MW</span><span class="lz-t">Auth + Validate</span><span class="lz-d"><code>requireAuth</code> decodes JWT (<code>401</code> if invalid), <code>requireRole('patient')</code> checks role (<code>403</code>), validator checks phone/date/note (<code>422</code>) &amp; sets <code>req.validatedBody</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Controller</span><span class="lz-t">AppointmentCtrl</span><span class="lz-d">Passes <code>{ patientId: req.user.id, ...req.validatedBody }</code> to <code>appointmentService.bookAppointment()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4. Service</span><span class="lz-t">AppointmentSvc</span><span class="lz-d">Checks active doctor (<code>404</code>), schedule window &amp; 30-min cutoff <code>BR-02</code> (<code>422</code>), active count &lt; 3 <code>BR-03</code> (<code>409</code>), then calls <code>Appointment.create()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">5. MongoDB</span><span class="lz-t">Partial Index</span><span class="lz-d">Atomically inserts doc (<code>201 Created</code>) OR rejects duplicate slot with <code>E11000</code> &rarr; service throws <code>409 SLOT_ALREADY_BOOKED</code>.</span></div>
</div>

<pre><code class="language-text">sequenceDiagram
  actor Patient as Patient (SCR-04)
  participant MW as Auth/Role/Validate MW
  participant Ctrl as AppointmentController
  participant Svc as AppointmentService
  participant DB as MongoDB

  Patient-&gt;&gt;MW: POST /api/v1/appointments (Bearer JWT + body)
  alt Missing or invalid JWT
    MW--&gt;&gt;Patient: 401 UNAUTHORIZED
  else Wrong role (not patient)
    MW--&gt;&gt;Patient: 403 FORBIDDEN
  else Invalid input fields (BR-04)
    MW--&gt;&gt;Patient: 422 VALIDATION_ERROR
  else Request valid
    MW-&gt;&gt;Ctrl: create(req, res)
    Ctrl-&gt;&gt;Svc: bookAppointment({ patientId, ...validatedBody })
    Svc-&gt;&gt;DB: Doctor.findOne({ _id, isActive: true })
    alt Doctor missing or inactive
      Svc--&gt;&gt;Patient: 404 DOCTOR_NOT_FOUND
    else Check shift &amp; 30-min cutoff (BR-02)
      Svc-&gt;&gt;DB: DoctorSchedule.findOne({ doctorId, dayOfWeek, isActive: true })
      alt Outside schedule or &lt; 30 min before slot (BR-02)
        Svc--&gt;&gt;Patient: 422 OUTSIDE_DOCTOR_SCHEDULE / BOOKING_CUTOFF_30M
      else Check cap (BR-03) &amp; insert (BR-01)
        Svc-&gt;&gt;DB: Appointment.countDocuments({ patientId, status })
        alt Active bookings &gt;= 3 (BR-03)
          Svc--&gt;&gt;Patient: 409 MAX_ACTIVE_BOOKINGS
        else Insert new appointment
          Svc-&gt;&gt;DB: Appointment.create(...)
          alt Partial unique index hit (E11000 - BR-01)
            DB--&gt;&gt;Svc: E11000 duplicate key
            Svc--&gt;&gt;Patient: 409 SLOT_ALREADY_BOOKED
          else Inserted cleanly
            DB--&gt;&gt;Svc: appointment doc
            Svc--&gt;&gt;Ctrl: appointment
            Ctrl--&gt;&gt;Patient: 201 Created { success: true, data }
          end
        end
      end
    end
  end</code></pre>

<p><strong>B. Class Diagram (Mermaid) &amp; Module Specification table (CLO2 OOP &amp; modular design):</strong> Pair the compact UML Class Diagram below with a method-signature table so reviewers see both relationships and exact signatures (note: <code>dto</code> = Data Transfer Object, a clean object containing only validated fields passed from Controller to Service):</p>

<pre><code class="language-text">classDiagram
  class AppointmentController {
    +create(req, res)
    +listMine(req, res)
    +cancel(req, res)
  }
  class AppointmentService {
    +bookAppointment(dto)
    +listByPatient(patientId, query)
    +cancelByPatient(id, patientId, reason)
  }
  class SlotGenerator {
    +generateHalfHourSlots(shift, bookedTimes, now)
  }
  class AppError {
    +statusCode: number
    +code: string
    +details: any
  }
  AppointmentController --&gt; AppointmentService : calls
  AppointmentService --&gt; DoctorModel : reads
  AppointmentService --&gt; DoctorScheduleModel : reads
  AppointmentService --&gt; AppointmentModel : creates/reads/updates
  AppointmentService ..&gt; AppError : throws
  AppointmentService ..&gt; SlotGenerator : uses</code></pre>

<table>
<thead>
<tr><th>Module / Class</th><th>Layer</th><th>Key Exported Methods / Signatures</th><th>Depends On</th></tr>
</thead>
<tbody>
<tr><td><code>AppointmentController</code></td><td>Controller</td><td><code>create(req, res)</code>, <code>listMine(req, res)</code>, <code>cancel(req, res)</code></td><td><code>AppointmentService</code></td></tr>
<tr><td><code>AppointmentService</code></td><td>Service</td><td><code>bookAppointment(dto)</code>, <code>listByPatient(patientId, query)</code>, <code>cancelByPatient(id, patientId, reason)</code></td><td><code>DoctorModel</code>, <code>DoctorScheduleModel</code>, <code>AppointmentModel</code>, <code>AppError</code></td></tr>
<tr><td><code>SlotGenerator</code></td><td>Utility</td><td><code>generateHalfHourSlots(shift, bookedTimes, now)</code> (pure function — zero DB, trivial to unit test!)</td><td>None (pure JS)</td></tr>
<tr><td><code>AppError</code></td><td>Utility (OOP)</td><td><code>class AppError extends Error</code> with <code>statusCode</code>, <code>code</code>, <code>details</code> (built in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>)</td><td>Native <code>Error</code></td></tr>
</tbody>
</table>

<div class="callout ok"><strong>Which diagramming tools should your WDP301 team use?</strong>
<ul>
  <li><strong>Mermaid (recommended for GitLab <code>docs/sds.md</code>):</strong> Wrap the code blocks above in a fenced <code>mermaid</code> Markdown block — GitLab renders Sequence and Class diagrams natively right in your repo, diffs stay text-based in Git, and you can preview or export PNG/SVG at <code>mermaid.live</code>.</li>
  <li><strong>draw.io / diagrams.net (recommended for OneDrive <code>.docx</code> SDS):</strong> Open <code>app.diagrams.net</code>, enable the <strong>UML</strong> shape library (Lifeline, Activation bar, <code>alt</code> Frame, Class box), save the editable <code>.drawio</code> source file in GitLab <code>docs/diagrams/</code>, and export crisp 2&times; PNG images to paste into your Word SDS.</li>
</ul></div>

<p><strong>C. API Summary Handoff:</strong> The SDS lists the high-level endpoints for each module (e.g., <code>POST /api/v1/appointments</code>, <code>GET /api/v1/doctors/:id/slots</code>) and links to your full <strong>API Contract</strong> (exact request/response JSON, all 10 HTTP status codes, and mock mode for parallel FE–BE work), which you will design in detail in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>.</p>

<h3>7. Folder structure and file naming conventions for the whole team (CQ4.3)</h3>
<p>In <strong>CQ4.3</strong>, the lecturer asks: <em>"How do you organize source code into folders/packages, what is each folder&#39;s role, and what are your naming conventions?"</em> Building on the monorepo setup from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a> and the MVC sketch from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-2-mvc-structure">Lesson 1.2</a>, here is the production-clean monorepo layout for a 3–5 member WDP301 team (React frontend layout is deepened in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Lesson 4.2</a>):</p>

<pre><code class="language-text">clinicbook/
├── client/                        # React SPA (View layer)
│   └── src/
│       ├── api/                   # axios instance, auth interceptor, endpoint wrappers
│       ├── components/common/     # reusable UI: Pagination.jsx, StatusBadge.jsx, ConfirmModal.jsx
│       ├── layouts/               # PublicLayout.jsx, PatientLayout.jsx, StaffLayout.jsx
│       ├── pages/                 # 1 folder per actor/area matching SCR-01..SCR-11
│       └── routes/                # AppRoutes.jsx, ProtectedRoute.jsx
├── server/                        # Express 5 REST API (Controller + Service + Model)
│   └── src/
│       ├── config/                # env.js (validate required env vars), db.js (Mongoose connect)
│       ├── middlewares/           # auth.middleware.js, role.middleware.js, error.middleware.js
│       ├── validators/            # appointment.validator.js, auth.validator.js
│       ├── routes/                # index.js, appointment.routes.js, doctor.routes.js
│       ├── controllers/           # appointment.controller.js, doctor.controller.js
│       ├── services/              # appointment.service.js, doctor.service.js
│       ├── models/                # appointment.model.js, doctor.model.js, user.model.js
│       ├── utils/                 # app-error.js, slot-generator.js
│       ├── app.js                 # creates &amp; exports Express app (no listen -&gt; testable!)
│       └── server.js              # connects MongoDB, calls app.listen(PORT)
└── docs/                          # sds.md, api-contract.md, srs-summary.md</code></pre>

<p><strong>Layer-based vs. Feature-based folders:</strong> For a 1-semester WDP301 team project (5–8 entities), <strong>by-layer</strong> (<code>routes/</code>, <code>controllers/</code>, <code>services/</code>, <code>models/</code>) is immediately recognizable to lecturers grading CLO2 and matches the FLM MVC mental model. When a backend grows past ~15–20 modules at a company, teams often switch to <strong>by-feature</strong> (<code>modules/appointments/{routes,controller,service,model}.js</code>) so related files sit side by side — see the deep comparison in <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-2-to-chuc-ma-nguon">Node.js Lesson 18.2</a>.</p>

<p>Lock down this exact <strong>Team Naming Convention Table</strong> inside your SDS before Iteration 1 coding begins:</p>

<table>
<thead>
<tr><th>Artifact</th><th>Convention</th><th>Good Example</th><th>Avoid</th></tr>
</thead>
<tbody>
<tr><td>Backend JS files</td><td><code>kebab-case</code> + role suffix</td><td><code>doctor-schedule.service.js</code></td><td><code>DoctorSchedule.js</code>, <code>doc_svc.js</code></td></tr>
<tr><td>React components / pages</td><td><code>PascalCase</code></td><td><code>BookingConfirmPage.jsx</code></td><td><code>bookingpage.jsx</code></td></tr>
<tr><td>MongoDB collections</td><td>Plural <code>snake_case</code> (explicit <code>collection</code> option)</td><td><code>doctor_schedules</code>, <code>appointments</code></td><td>Relying on implicit Mongoose pluralization (<code>doctorschedules</code>) or mixing singular/plural</td></tr>
<tr><td>Mongoose model names</td><td>Singular <code>PascalCase</code></td><td><code>mongoose.model('DoctorSchedule', ...)</code></td><td><code>'doctor_schedules'</code></td></tr>
<tr><td>JSON fields, JS variables &amp; functions</td><td><code>camelCase</code> (100% match with SRS Field Table)</td><td><code>patientPhone</code>, <code>bookAppointment()</code></td><td><code>patient_phone</code> in API while DB uses <code>patientPhone</code></td></tr>
<tr><td>Status enums &amp; env constants</td><td><code>UPPER_SNAKE_CASE</code></td><td><code>'CHECKED_IN'</code>, <code>MONGO_URI</code></td><td><code>'checkedIn'</code>, <code>'Checked In'</code></td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Case-mismatch file imports that work on your laptop and crash on GitLab CI or VPS.</strong> macOS (default APFS) and Windows NTFS are <em>case-insensitive</em>: if your file is <code>Appointment.model.js</code> and Dev B writes <code>import Appointment from '../models/appointment.model.js'</code>, it runs fine on both laptops. The night you push to GitLab CI or deploy to a Linux VPS (case-sensitive filesystem), Node crashes immediately with <code>ERR_MODULE_NOT_FOUND</code>! Enforcing strict lowercase <code>kebab-case</code> for every backend file eliminates this class of bug completely.</p></div>

<h3>8. Deliverable: Abbreviated SDS Template (ClinicBook G03) &amp; Lecturer Grading Checklist</h3>
<p>Copy the template below (the complete Markdown version is saved in <code>chay/wdp301-d2-2-thiet-ke-sds-csdl/mau-sds-clinicbook-g03.md</code>) into your team&#39;s OneDrive <code>02_SDS/G03_SDS_v1.0_YYYYMMDD.docx</code> or GitLab <code>docs/sds.md</code>, then adapt the headings to your lecturer&#39;s official template:</p>

<pre><code class="language-text"># Software Design Specification (SDS) — ClinicBook (Team G03)
Version: v1.0 (Iteration 1 Baseline) | Authors: 3–5 members (e.g., Dev A, Dev B, Dev C, Dev D)

## 1. System Architecture
- Client: React SPA (React-Bootstrap, React Router) -&gt; REST JSON /api/v1/*
- Server: Node.js + Express 5 (Route -&gt; Controller -&gt; Service -&gt; Model)
- Database: MongoDB + Mongoose (5 collections: users, specialties, doctors, doctor_schedules, appointments)

## 2. Folder &amp; Naming Conventions (CQ4.3)
- Backend files: kebab-case + role suffix (*.routes.js, *.controller.js, *.service.js, *.model.js)
- Collections: explicit plural snake_case; JSON &amp; JS fields: camelCase matching SRS Field Table

## 3. Database Collections, Data Dictionary &amp; Embed/Reference Rationale (CQ3.2)
- users: email (unique), passwordHash (select:false), fullName, phone, role, isLocked
- specialties: name (req, 2..100), slug (req, unique), description (max 500), isActive (default true)
- doctors: fullName (req, 2..100), specialtyId (Ref Specialty), bio (max 1000), roomNumber (req), isActive; index { specialtyId: 1, isActive: 1 }
- doctor_schedules: doctorId (Ref Doctor), dayOfWeek (0..6), startTime/endTime (HH:mm), slotMinutes (30), isActive; unique { doctorId: 1, dayOfWeek: 1, startTime: 1 }
- appointments: Ref patientId + doctorId; Embed walkInGuest (1:1) &amp; statusHistory (1:few, ~5 items)
- Partial Unique Index on (doctorId, slotDate, slotTime) where status in [PENDING, CONFIRMED] (BR-01)

## 4. Screen x Collection x CRUD Matrix (CQ4.2)
- Verified with zero orphan collections and zero never-created collections via automated Node script.

## 5. Core Feature Detail Design: UC-03 Book Appointment (SCR-04)
- Sequence (Mermaid alt branches): SCR-04 -&gt; Auth/Role/Validate MW -&gt; AppointmentController -&gt; AppointmentService -&gt; MongoDB
- Errors: 401 (no token), 403 (wrong role), 404 (inactive doctor), 409 (BR-01/BR-03), 422 (BR-02/BR-04)</code></pre>

<div class="callout ok"><strong>What your lecturer grades on SDS (On-going 1–3 &amp; Final Checklist):</strong>
<ol>
  <li><strong>Consistency with SRS:</strong> Every screen ID, field name, and business rule (<code>BR-xx</code>) in the SDS matches the SRS 1-to-1 — zero renamed fields.</li>
  <li><strong>Clean MVC / Layered separation (CLO2):</strong> Route, Controller, Service, and Model boundaries are clearly documented AND actually followed in the submitted GitLab code.</li>
  <li><strong>Justified MongoDB modeling (CQ3.2):</strong> You can explain in 2 sentences why each relationship is embedded or referenced, and where critical indexes live.</li>
  <li><strong>Complete CRUD Matrix (CQ4.2):</strong> Every screen and every collection appears; no orphan collections; hard deletes on audit-sensitive records are avoided.</li>
  <li><strong>Concrete folder &amp; naming conventions (CQ4.3):</strong> The repo tree in GitLab actually matches the diagram in the SDS.</li>
  <li><strong>Updated across iterations:</strong> SDS carries a Change Log (<code>v1.0 &rarr; v2.0 &rarr; v3.0 &rarr; v4.0</code>) reflecting new features added in later iterations.</li>
</ol></div>

<h3>9. Real Runnable Node.js Scripts: Auto-generate the CRUD Matrix, catch orphan collections, and validate Mongoose schemas</h3>
<p>Never check a 11-screen &times; 5-collection SDS by squinting at Word tables at 2 AM before review. Store a lightweight JSON description of your screens and collections in your repo (<code>clinic-sds-spec.json</code>), and let Node.js generate your CRUD Matrix and audit your design automatically.</p>

<p><strong>Input format — <code>clinic-sds-spec.json</code> (valid JSON excerpt: 2 of 5 collections &amp; 1 of 11 screens; full file in <code>chay/wdp301-d2-2-thiet-ke-sds-csdl/clinic-sds-spec.json</code>):</strong> Copy this exact JSON structure when creating <code>my-sds-spec.json</code> for your own project — top-level <code>project</code>, <code>sdsVersion</code>, <code>collections[]</code>, and <code>screens[].operations[]</code>:</p>

<pre><code class="language-json">{
  "project": "ClinicBook — Dat lich kham phong kham (Nhom G03)",
  "sdsVersion": "1.0",
  "collections": [
    {
      "name": "users",
      "purpose": "Tai khoan nguoi dung (patient, receptionist, admin) va thong tin xac thuc",
      "keyFields": ["_id", "email", "passwordHash", "fullName", "phone", "role", "isLocked", "createdAt", "updatedAt"]
    },
    {
      "name": "specialties",
      "purpose": "Danh muc chuyen khoa phong kham (Noi tong quat, Nhi, Da lieu...)",
      "keyFields": ["_id", "name", "slug", "description", "isActive", "createdAt", "updatedAt"]
    }
  ],
  "screens": [
    {
      "id": "SCR-01",
      "route": "/",
      "name": "Trang chu &amp; Danh sach bac si",
      "uiOnlyFields": ["searchKeyword", "specialtyFilter", "dateFilter"],
      "operations": [
        { "collection": "specialties", "ops": ["R"], "note": "Tai danh sach chuyen khoa cho bo loc" },
        { "collection": "doctors", "ops": ["R"], "note": "Tim kiem va loc bac si dang hoat dong" }
      ]
    }
  ]
}</code></pre>

<p><strong>Script 1 — Generate the CRUD Matrix and audit ClinicBook G03&#39;s clean SDS:</strong> Below are the exact full audit module (<code>crud-audit.mjs</code>, including both hard errors and <code>warnings</code> like <code>[EMPTY_SCREEN]</code> and <code>[NO_LIFECYCLE_CHANGE]</code>) and the CLI runner (<code>01-sinh-ma-tran-crud.mjs</code>, which accepts any spec path via <code>process.argv[2]</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-2-thiet-ke-sds-csdl/crud-audit.mjs (exact full file)</span>
const VALID_OPS = new Set(['C', 'R', 'U', 'D']);

export function buildCrudMatrix(spec) {
  const collectionNames = spec.collections.map((c) =&gt; c.name);
  const declaredSet = new Set(collectionNames);
  const matrix = {};
  const usage = {};

  for (const col of collectionNames) {
    usage[col] = { C: 0, R: 0, U: 0, D: 0, screens: new Set() };
  }

  for (const screen of spec.screens) {
    matrix[screen.id] = {};
    for (const col of collectionNames) {
      matrix[screen.id][col] = '-';
    }
    for (const entry of screen.operations) {
      if (!declaredSet.has(entry.collection)) continue;
      const normalized = ['C', 'R', 'U', 'D'].filter((op) =&gt; entry.ops.includes(op));
      matrix[screen.id][entry.collection] = normalized.length ? normalized.join('') : '-';
      for (const op of normalized) {
        usage[entry.collection][op] += 1;
        usage[entry.collection].screens.add(screen.id);
      }
    }
  }

  return { collectionNames, matrix, usage };
}

export function auditSdsSchema(spec) {
  const { collectionNames, matrix, usage } = buildCrudMatrix(spec);
  const declaredSet = new Set(collectionNames);
  const errors = [];
  const warnings = [];

  for (const screen of spec.screens) {
    if (!screen.operations || screen.operations.length === 0) {
      warnings.push(&#96;[EMPTY_SCREEN] &#36;{screen.id} (&#36;{screen.name}) khong truy cap collection nao.&#96;);
      continue;
    }
    for (const entry of screen.operations) {
      if (!declaredSet.has(entry.collection)) {
        errors.push(
          &#96;[UNDECLARED_COLLECTION] &#36;{screen.id} (&#36;{screen.route}) tham chieu collection "&#36;{entry.collection}" chua khai bao trong SDS.&#96;
        );
      }
      for (const op of entry.ops) {
        if (!VALID_OPS.has(op)) {
          errors.push(
            &#96;[INVALID_OP] &#36;{screen.id} dung thao tac khong hop le "&#36;{op}" tren "&#36;{entry.collection}".&#96;
          );
        }
      }
    }
  }

  for (const col of collectionNames) {
    const stat = usage[col];
    const total = stat.C + stat.R + stat.U + stat.D;
    if (total === 0) {
      errors.push(
        &#96;[ORPHAN_COLLECTION] Collection "&#36;{col}" duoc thiet ke trong SDS nhung KHONG man hinh nao su dung.&#96;
      );
      continue;
    }
    if (stat.C === 0) {
      errors.push(
        &#96;[NEVER_CREATED] Collection "&#36;{col}" co doc/sua nhung KHONG man hinh nao tao du lieu (C = 0) — can bo sung man tao hoac ghi ro seed script.&#96;
      );
    }
    if (stat.R === 0) {
      errors.push(
        &#96;[WRITE_ONLY] Collection "&#36;{col}" chi co ghi du lieu ma KHONG man hinh nao doc (R = 0).&#96;
      );
    }
    if (stat.U === 0 &amp;&amp; stat.D === 0) {
      warnings.push(
        &#96;[NO_LIFECYCLE_CHANGE] Collection "&#36;{col}" chua co thao tac Update/Delete — hay kiem tra xem co can sua hoac vo hieu hoa khong.&#96;
      );
    }
  }

  return { collectionNames, matrix, usage, errors, warnings };
}

export function formatCrudTable(spec, result) {
  const { collectionNames, matrix } = result;
  const colWidths = collectionNames.map((name) =&gt; Math.max(name.length, 6));
  const idWidth = 8;

  const pad = (text, width) =&gt; String(text).padEnd(width, ' ');
  const header = &#96;&#36;{pad('Screen', idWidth)} | &#36;{collectionNames.map((n, i) =&gt; pad(n, colWidths[i])).join(' | ')}&#96;;
  const sep = &#96;&#36;{'-'.repeat(idWidth)}-+-&#36;{colWidths.map((w) =&gt; '-'.repeat(w)).join('-+-')}&#96;;

  const rows = spec.screens.map((s) =&gt; {
    const cells = collectionNames.map((col, i) =&gt; pad(matrix[s.id][col], colWidths[i]));
    return &#96;&#36;{pad(s.id, idWidth)} | &#36;{cells.join(' | ')}&#96;;
  });

  return [header, sep, ...rows].join('&#92;n');
}</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-2-thiet-ke-sds-csdl/01-sinh-ma-tran-crud.mjs — accepts custom spec via process.argv[2]</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditSdsSchema, formatCrudTable } from './crud-audit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const specPath = process.argv[2]
  ? path.resolve(process.cwd(), process.argv[2])
  : path.join(__dirname, 'clinic-sds-spec.json');
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));

const result = auditSdsSchema(spec);

console.log(&#96;=== MA TRAN CRUD (CQ4.2) — &#36;{spec.project} (SDS v&#36;{spec.sdsVersion}) ===&#96;);
console.log(formatCrudTable(spec, result));
console.log('&#92;n=== TONG HOP SU DUNG TUNG COLLECTION (CQ3.2) ===');
for (const col of result.collectionNames) {
  const s = result.usage[col];
  console.log(
    &#96;- &#36;{col.padEnd(17, ' ')} | C:&#36;{s.C} R:&#36;{s.R} U:&#36;{s.U} D:&#36;{s.D} | dung o &#36;{s.screens.size} man: &#36;{[...s.screens].join(', ')}&#96;
  );
}

console.log('&#92;n=== KET QUA KIEM TOAN THIET KE ===');
console.log(&#96;Tong so loi nghiem trong : &#36;{result.errors.length}&#96;);
console.log(&#96;Tong so canh bao         : &#36;{result.warnings.length}&#96;);
console.log(result.errors.length === 0 ? 'TRANG THAI: DAT — moi collection deu co chu trinh CRUD hop le.' : 'TRANG THAI: CAN SUA');</code></pre>

<p>Run <code>node chay/wdp301-d2-2-thiet-ke-sds-csdl/01-sinh-ma-tran-crud.mjs</code> — exact verified output:</p>

<div class="out">=== MA TRAN CRUD (CQ4.2) — ClinicBook — Dat lich kham phong kham (Nhom G03) (SDS v1.0) ===
Screen   | users  | specialties | doctors | doctor_schedules | appointments
---------+--------+-------------+---------+------------------+-------------
SCR-01   | -      | R           | R       | -                | -
SCR-02   | -      | R           | R       | R                | R
SCR-03   | CR     | -           | -       | -                | -
SCR-04   | -      | -           | R       | R                | CR
SCR-05   | -      | -           | R       | -                | R
SCR-06   | -      | -           | R       | -                | RU
SCR-07   | R      | -           | R       | -                | CR
SCR-08   | -      | -           | -       | -                | RU
SCR-09   | -      | CRUD        | CRUD    | -                | -
SCR-10   | -      | -           | R       | CRUD             | -
SCR-11   | CRUD   | -           | -       | -                | -

=== TONG HOP SU DUNG TUNG COLLECTION (CQ3.2) ===
- users             | C:2 R:3 U:1 D:1 | dung o 3 man: SCR-03, SCR-07, SCR-11
- specialties       | C:1 R:3 U:1 D:1 | dung o 3 man: SCR-01, SCR-02, SCR-09
- doctors           | C:1 R:8 U:1 D:1 | dung o 8 man: SCR-01, SCR-02, SCR-04, SCR-05, SCR-06, SCR-07, SCR-09, SCR-10
- doctor_schedules  | C:1 R:3 U:1 D:1 | dung o 3 man: SCR-02, SCR-04, SCR-10
- appointments      | C:2 R:6 U:2 D:0 | dung o 6 man: SCR-02, SCR-04, SCR-05, SCR-06, SCR-07, SCR-08

=== KET QUA KIEM TOAN THIET KE ===
Tong so loi nghiem trong : 0
Tong so canh bao         : 0
TRANG THAI: DAT — moi collection deu co chu trinh CRUD hop le.</div>

<p><strong>Script 2 — Catching 3 classic SDS mistakes AND validating the Mongoose 9 schema offline (no MongoDB server needed):</strong> Notice how Part B uses <code>await doc.validate()</code> (preferred in Mongoose 9 over deprecated <code>validateSync()</code>) and inspects the exact MongoDB query filter/options built for <code>SCR-05</code> via <code>query.getFilter()</code> and <code>query.getOptions()</code> without awaiting a live server connection. <strong>Security rule:</strong> for personal screens like <code>SCR-05 My Appointments</code>, <em>always filter by the record owner</em> (<code>patientId</code> taken from verified <code>req.user.id</code>, never omitted and never trusted from <code>req.query</code>) — otherwise you expose every patient&#39;s bookings (IDOR vulnerability, covered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-2-thiet-ke-sds-csdl/02-kiem-collection-thua-va-sai-schema.mjs (excerpt)</span>
import mongoose from 'mongoose';
import { auditSdsSchema } from './crud-audit.mjs';

<span class="tok-comment">// Part A: inject 3 real student mistakes into a copy of the SDS spec</span>
const buggySpec = structuredClone(baseSpec);
buggySpec.collections.push(
  { name: 'notifications', purpose: 'Orphan collection — no screen uses it', keyFields: ['_id', 'userId', 'body'] },
  { name: 'audit_logs', purpose: 'Dead-read collection — read only, never created', keyFields: ['_id', 'action', 'createdAt'] }
);
buggySpec.screens[3].operations.push({ collection: 'doctor_slots', ops: ['U'], note: 'Typo in collection name' });
buggySpec.screens[10].operations.push({ collection: 'audit_logs', ops: ['R'], note: 'Read without Create' });

const audit = auditSdsSchema(buggySpec);

<span class="tok-comment">// Part B: validate Appointment schema derived from SCR-04 using Mongoose 9 offline</span>
const validDoc = new Appointment({
  patientId: new mongoose.Types.ObjectId(),
  doctorId: new mongoose.Types.ObjectId(),
  slotDate: '2026-12-20',
  slotTime: '09:30',
  patientPhone: '0912345678',
  symptomNote: 'Ho khan va dau hong 2 ngay',
  statusHistory: [{ status: 'PENDING', note: 'Benh nhan dat tren web' }]
});
await validDoc.validate();

const invalidDoc = new Appointment({
  patientId: new mongoose.Types.ObjectId(),
  doctorId: new mongoose.Types.ObjectId(),
  slotDate: '20-12-2026',      <span class="tok-comment">// wrong date format</span>
  slotTime: '09:15',           <span class="tok-comment">// not a 30-min slot</span>
  patientPhone: '12345',       <span class="tok-comment">// invalid phone</span>
  symptomNote: 'Ho',           <span class="tok-comment">// shorter than 5 chars</span>
  status: 'VIP_PRIORITY'       <span class="tok-comment">// not in enum</span>
});
try {
  await invalidDoc.validate();
} catch (err) {
  console.log(Object.keys(err.errors).sort().join(', ')); <span class="tok-comment">// catches all 5 failing fields</span>
}

<span class="tok-comment">// Always filter by owner (patientId from req.user.id) to prevent IDOR on SCR-05</span>
const patientId = new mongoose.Types.ObjectId('65f000000000000000000001');
const query = Appointment.find({ patientId, status: 'PENDING' })
  .select('doctorId slotDate slotTime status')
  .sort({ slotDate: 1, slotTime: 1 })
  .skip(0)
  .limit(10);
console.log(JSON.stringify(query.getFilter()), JSON.stringify(query.getOptions()));</code></pre>

<p>Run <code>node chay/wdp301-d2-2-thiet-ke-sds-csdl/02-kiem-collection-thua-va-sai-schema.mjs</code> — exact verified output:</p>

<div class="out">=== PHAN A: KIEM TOAN BAN NHAP SDS CO LOI ===
LOI: [UNDECLARED_COLLECTION] SCR-04 (/book/:doctorId) tham chieu collection "doctor_slots" chua khai bao trong SDS.
LOI: [ORPHAN_COLLECTION] Collection "notifications" duoc thiet ke trong SDS nhung KHONG man hinh nao su dung.
LOI: [NEVER_CREATED] Collection "audit_logs" co doc/sua nhung KHONG man hinh nao tao du lieu (C = 0) — can bo sung man tao hoac ghi ro seed script.
Tong ket ban nhap: 3 loi can sua truoc khi code.

=== PHAN B: KIEM CHUNG SCHEMA MONGOOSE SUY RA TU SCR-04 ===
1. Ban ghi hop le -&gt; PASS (status mac dinh: PENDING, so muc statusHistory nhung: 1)
2. Ban ghi sai -&gt; BI CHAN boi Mongoose (5 truong loi): patientPhone, slotDate, slotTime, status, symptomNote
3. Truy van SCR-05 filter : {"patientId":"65f000000000000000000001","status":"PENDING"}
4. Truy van SCR-05 options: {"sort":{"slotDate":1,"slotTime":1},"skip":0,"limit":10}</div>

<p>Notice the payoff: before setting up MongoDB Atlas or writing a single Express route, you proved mechanically that every collection is genuinely used, caught a mistyped collection name, and verified all 5 field constraints from <code>SCR-04</code> with real Mongoose 9 validation!</p>

<h3>🎯 What the lecturer asks</h3>
<p>During your 45-minute On-going Assessments and Final Presentation, lecturers love probing <strong>CLO2</strong> and Constructive Questions <strong>CQ3.2</strong>, <strong>CQ4.2</strong>, and <strong>CQ4.3</strong>. Practice answering these 4 questions concisely and backing them up with your SDS:</p>

<ol>
  <li><strong>Q1 (CQ3.2): "How did your team decide on these exact 5 MongoDB collections, and why did you reference <code>appointments</code> instead of embedding them inside <code>doctors</code>?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "We derived every collection directly from the 11 screens in our SRS, filtering out UI-only fields like <code>searchKeyword</code> and <code>confirmPassword</code>. We referenced <code>doctorId</code> inside <code>appointments</code> because one doctor can have thousands of appointments per year — embedding them would create an unbounded array approaching MongoDB&#39;s 16 MB document limit and make querying <code>SCR-05 My Appointments</code> slow. By contrast, we embedded <code>statusHistory</code> inside each appointment because it has at most ~5 transitions and is always read with the detail page."</li>
      <li><strong>Weak answer:</strong> "We made 5 collections because MongoDB is flexible, and we used reference because we learned foreign keys in DBI202."</li>
      <li><strong>Why:</strong> The strong answer proves UI-to-DB traceability (CLO2) AND demonstrates genuine NoSQL design reasoning instead of blind SQL habits.</li>
    </ul>
  </li>
  <li><strong>Q2 (CLO2): "Why did you create a separate <code>services/</code> folder instead of putting Mongoose calls straight into <code>controllers/</code>?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "Controllers only translate HTTP — reading <code>req.validatedBody</code>/<code>req.user</code> and sending status codes. Services own business rules like the 3-booking limit (<code>BR-03</code>) and slot validation without touching <code>req</code> or <code>res</code>. That lets both Patient booking (<code>SCR-04</code>) and Receptionist walk-in booking (<code>SCR-07</code>) reuse the same service logic, and lets us unit-test rules directly in Node without starting an HTTP server."</li>
      <li><strong>Weak answer:</strong> "Because the template had a <code>services/</code> folder, so we split the files to make the project look cleaner."</li>
      <li><strong>Why:</strong> Lecturers immediately spot copied boilerplate; explaining reuse and testability proves you actually understand layered architecture.</li>
    </ul>
  </li>
  <li><strong>Q3 (CQ4.2): "Looking at your CRUD Matrix, why does <code>appointments</code> have <code>D = 0</code> (no Delete) while <code>doctors</code> has CRUD?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "Appointments are clinical operational records tied to patient history and queue reporting. Cancelling an appointment on <code>SCR-06</code> performs an <code>Update</code> (<code>status = 'CANCELLED'</code> plus a new entry in <code>statusHistory</code>), which immediately releases the slot via our partial unique index (<code>BR-06</code>) without destroying the audit trail."</li>
      <li><strong>Weak answer:</strong> "We forgot to add a Delete button for appointments; we will add <code>DELETE</code> tonight."</li>
      <li><strong>Why:</strong> Understanding soft-state lifecycle vs. hard delete shows domain maturity rather than an incomplete CRUD screen.</li>
    </ul>
  </li>
  <li><strong>Q4 (CQ4.3): "How does your team prevent merge conflicts and naming chaos when 3–5 people code the backend at the same time?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "We froze our folder layout and naming rules in the SDS before Iteration 1: every backend file uses lowercase <code>kebab-case</code> with its layer suffix (<code>*.routes.js</code>, <code>*.controller.js</code>, <code>*.service.js</code>, <code>*.model.js</code>), which also prevents case-sensitivity crashes between macOS/Windows and Linux. We divide ownership by vertical slices matched to our 3–5 member FLM team: for a 3-member team, each person owns one slice (<code>Auth/Users</code>, <code>Doctors/Schedules</code>, <code>Appointments</code>); when a team has 4–5 members, we split <code>Appointments</code> into <code>Patient Booking &amp; My Appointments</code> vs. <code>Staff Queue &amp; Check-in</code>, and the 5th member owns <code>Admin Catalogs &amp; Shared UI/Integration Tests</code>. All merges go through GitLab Merge Requests."</li>
      <li><strong>Weak answer:</strong> "We just message each other on Zalo/Messenger before pushing to main."</li>
      <li><strong>Why:</strong> Concrete conventions + vertical slice ownership tailored to a 3–5 member team show real engineering discipline (CLO4).</li>
    </ul>
  </li>
</ol>

<div class="callout warn"><strong>Quick situational quiz:</strong> While auditing your team&#39;s SDS before Iteration 1, you notice <code>SCR-02</code> displays each doctor&#39;s average rating (e.g., <code>4.8 / 5 from 120 reviews</code>) and a list of all patient reviews. One teammate proposes embedding a <code>reviews: [...]</code> array directly inside the <code>doctors</code> document. What is the cleanest MongoDB design?<br>
<strong>A.</strong> Embed all reviews inside <code>doctors</code> because they appear on <code>SCR-02</code>.<br>
<strong>B.</strong> Keep reviews in a separate <code>reviews</code> collection referencing <code>doctorId</code> (avoiding unbounded growth), and optionally store only two small summary fields (<code>ratingAvg</code>, <code>ratingCount</code>) on <code>doctors</code> for fast card display on <code>SCR-01</code>.<br>
<strong>C.</strong> Store reviews inside <code>users</code> instead of <code>doctors</code>.<br>
<strong>Answer: B.</strong> Reviews grow without bound over time (risking bloated documents and slow updates), while storing a tiny pre-computed summary on <code>doctors</code> avoids scanning every review just to render the home page list!</div>

<h3>How real engineering teams do this</h3>
<ul>
  <li><strong>RFCs and Technical Design Docs (TDD) in product teams:</strong> At startups and product companies, engineers write a focused 2–5 page <strong>Design Doc / RFC</strong> (Request for Comments — see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-3-rfc">Agile Teamwork Lesson 5.3</a>) before building a new module, plus short <strong>ADRs (Architecture Decision Records</strong> — <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Lesson 5.2</a>) explaining <em>why</em> they chose MongoDB reference over embed so future teammates do not reverse the decision by accident.</li>
  <li><strong>BD / DD (Basic Design / Detailed Design) at FPT Software OJT:</strong> In outsourcing projects (especially Japanese enterprise projects), the equivalent of your SDS is split into <strong>Basic Design (BD)</strong> — screen transitions, ER/table definitions, CRUD matrix — and <strong>Detailed Design (DD)</strong> — class/method logic, validation rules, error codes, often maintained in structured Excel sheets (see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-3-tai-lieu-bd-dd">Agile Teamwork Lesson 9.3</a>). Mastering the CRUD matrix and UI-to-Schema derivation in WDP301 gives you a massive head start during OJT.</li>
  <li><strong>Real-world note from cuongthai.com:</strong> <div class="note-ct">On <strong>cuongthai.com</strong> (Next.js frontend, Node.js + Express + TypeScript backend, PostgreSQL via Prisma, tasks tracked on <strong>CT Work</strong>), every backend feature separates HTTP routing/controller handling from business service logic and strict schema models, and every shared contract field keeps one consistent name from database schema to React UI. Even on a compact team, that discipline prevents silent breakage when features evolve.</div></li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Walk me through how you designed the database for your university web project. Why MongoDB, and how did you decide between embedding and referencing?"</strong>
    <p><em>Sample answer:</em> "In our WDP301 MERN project ClinicBook, I derived 5 collections directly from 11 UI screens and verified coverage with a Screen &times; Collection CRUD matrix. For 1-to-many unbounded relationships like <code>doctors &rarr; appointments</code>, I used references (<code>doctorId</code>) plus a partial unique index to prevent double-booking under concurrent requests. For small bounded data always read together like <code>statusHistory</code> (~5 entries), I embedded subdocuments so detail pages load in a single query."</p>
  </li>
  <li><strong>"Tell me about a time poor architecture or mismatched design slowed your team down, and how you fixed it." (STAR format for OJT)</strong>
    <p><em>Sample answer (STAR):</em> <strong>Situation:</strong> Early in Iteration 1, two backend teammates used different field names and put Mongoose queries directly inside Express routes. <strong>Task:</strong> As backend lead, I needed to standardize our modules before On-going Assessment 1. <strong>Action:</strong> I documented a 4-layer rule (<code>route &rarr; controller &rarr; service &rarr; model</code>), froze a CRUD matrix + kebab-case naming table in the SDS, and wrote a small Node script that checks our SDS spec for orphan or mismatched collections. <strong>Result:</strong> Integration errors dropped sharply, everyone could test service rules offline, and we passed review cleanly.</p>
  </li>
  <li><strong>"What happens if two users book the exact same time slot at the exact same millisecond in Node.js + MongoDB?"</strong>
    <p><em>Sample answer:</em> "Because Node.js handles concurrent async requests, a naive <code>findOne</code>-then-<code>create</code> check has a race condition where both inserts succeed. The reliable fix is enforcing uniqueness in MongoDB with a partial unique index on <code>(doctorId, slotDate, slotTime)</code> for active statuses and catching duplicate-key error <code>E11000</code> in the service layer to return HTTP <code>409 Conflict</code>."</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Copy and inspect the runnable scripts:</strong> On your machine (Node 22+, VS Code), create a folder <code>sds-audit-practice/</code>, run <code>npm init -y</code>, add <code>"type": "module"</code> to <code>package.json</code>, and copy <code>crud-audit.mjs</code>, <code>clinic-sds-spec.json</code>, and <code>01-sinh-ma-tran-crud.mjs</code> from this lesson. Run <code>node 01-sinh-ma-tran-crud.mjs</code> and verify you get 0 errors.</li>
    <li><strong>Map your own capstone project (from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a>):</strong> Follow the JSON structure of <code>clinic-sds-spec.json</code> printed in Section 9 to create <code>my-sds-spec.json</code> listing your project&#39;s real screens (<code>SCR-01..</code>) and MongoDB collections derived from your SRS.</li>
    <li><strong>Audit your design automatically:</strong> Run <code>node 01-sinh-ma-tran-crud.mjs my-sds-spec.json</code> (the runner reads your file path from <code>process.argv[2]</code>). Fix every <code>[ORPHAN_COLLECTION]</code>, <code>[NEVER_CREATED]</code>, or <code>[UNDECLARED_COLLECTION]</code> error until it prints <code>TRANG THAI: DAT</code>.</li>
    <li><strong>Team vs. Solo workflow:</strong>
      <ul>
        <li><em>Team (3–5 members, per FLM):</em> Divide your screens into 3–5 vertical slices (for 3 members: Auth/Users, Catalog/Schedules, Core Transactions; for 5 members: split Core Transactions into Customer vs. Staff flows and assign Admin + QA/Integration to member 5). Each member fills in their CRUD rows, then the Tech Lead runs the audit script in a 15-minute alignment meeting and pastes the generated table into OneDrive <code>02_SDS/</code>.</li>
        <li><em>Solo self-learner (following <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project</a>):</em> Wear the <strong>Architect</strong> hat to write <code>my-sds-spec.json</code> and the Embed/Reference table, then switch to the <strong>Reviewer</strong> hat to deliberately inject 1 orphan collection and confirm the audit script catches it.</li>
      </ul>
    </li>
    <li><strong>Offline Mongoose check (optional bonus):</strong> Install Mongoose (<code>npm i mongoose</code>) and write a 20-line script using <code>await doc.validate()</code> to test 1 valid and 1 invalid document for your project&#39;s main collection before connecting to MongoDB Atlas.</li>
  </ol>
  <p><strong>Done when:</strong> Running your audit script on <code>my-sds-spec.json</code> outputs a complete Screen &times; Collection CRUD Matrix with <code>Tong so loi nghiem trong : 0</code>, and you have saved a draft <code>docs/sds.md</code> containing your 4-layer architecture, Embed vs. Reference rationale, and naming conventions table.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SDS (Software Design Specification)</span><span class="v">The technical blueprint describing HOW the team builds the system: architecture, modules, database schemas, CRUD matrix, and detailed feature flows.</span></div>
  <div class="kv"><span class="k">Layered Architecture</span><span class="v">Splitting backend code into strict horizontal tiers (Route &rarr; Controller &rarr; Service &rarr; Model) so HTTP handling, business rules, and DB queries never mix.</span></div>
  <div class="kv"><span class="k">Fat Controller</span><span class="v">Anti-pattern where business logic and database queries are stuffed directly inside route/controller handlers, hurting reuse and testability.</span></div>
  <div class="kv"><span class="k">Embed (Subdocument)</span><span class="v">Storing related data directly inside a parent MongoDB document — ideal for small, bounded 1-1 or 1-few data always read together.</span></div>
  <div class="kv"><span class="k">Reference (ObjectId Link)</span><span class="v">Storing another document&#39;s <code>_id</code> to connect separate collections — mandatory for unbounded 1-N relationships or independently updated entities.</span></div>
  <div class="kv"><span class="k">CRUD Matrix (CQ4.2)</span><span class="v">A grid crossing UI screens against database collections with Create/Read/Update/Delete flags to expose missing APIs or orphan collections.</span></div>
  <div class="kv"><span class="k">Orphan Collection</span><span class="v">A database collection designed on paper that zero UI screens ever create, read, update, or delete.</span></div>
  <div class="kv"><span class="k">Partial Unique Index</span><span class="v">A MongoDB unique index that only applies to documents matching a filter (e.g., active bookings), preventing double-booking while allowing cancelled slots to reopen.</span></div>
  <div class="kv"><span class="k">Sequence Flow / Diagram</span><span class="v">Step-by-step trace showing how a user action travels from UI across middlewares, controller, service, and database for both success and error paths.</span></div>
  <div class="kv"><span class="k">Mass Assignment</span><span class="v">Vulnerability where untrusted <code>req.body</code> fields (like <code>role</code> or <code>status</code>) are saved directly into a model without server-side whitelisting.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>An <strong>SDS</strong> translates the SRS&#39;s <em>WHAT</em> into an actionable team <em>HOW</em>: system architecture, layered modules, MongoDB schemas, CRUD matrix, core feature sequence/class designs, and coding conventions.</li>
  <li>For <strong>CLO2</strong> in MERN, enforce <code>Route &rarr; Controller &rarr; Service &rarr; Model</code>: controllers translate HTTP only, services own business rules with zero <code>req/res</code> coupling, and models own schemas and indexes.</li>
  <li>Derive MongoDB collections straight from your SRS UI screens (<strong>CQ3.2</strong>) by stripping UI-only/derived fields, grouping persisted fields into entities, and mapping business rules like <code>BR-01</code> to real database indexes.</li>
  <li>Choose <strong>Embed</strong> for small, bounded data read together (like <code>statusHistory</code>) and <strong>Reference</strong> for unbounded 1-N relationships (like <code>doctors &rarr; appointments</code>) to stay safely under MongoDB&#39;s 16 MB BSON limit.</li>
  <li>Always build and mechanically audit a <strong>Screen &times; Collection CRUD Matrix (CQ4.2)</strong> using a Node.js script so orphan collections, dead-read collections, and mistyped names are caught before coding starts.</li>
  <li>Freeze a strict folder layout and lowercase <code>kebab-case</code> backend naming convention (<strong>CQ4.3</strong>) on Day 1 to prevent merge chaos and Linux case-sensitivity crashes; next, freeze your REST API contract in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>.</li>
</ul>

<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">MongoDB Official Documentation — Data Modeling &amp; BSON Limits</span><span class="lc-sub">Reference guide for document modeling, Embed vs. Reference trade-offs, partial unique indexes, and the 16 MB BSON limit.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Mongoose Official Docs — Schemas, Validation &amp; Queries</span><span class="lc-sub">Learn schema types, subdocuments, select:false, offline doc.validate(), and index definitions in Mongoose.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Express Official Documentation — Routing &amp; Middleware</span><span class="lc-sub">Official guide to Express Router modularization, middleware pipelines, and Express 5 async error handling.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Practical checklist to prevent Mass Assignment, Excessive Data Exposure, and weak input validation in API schemas.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 2 · Bài 2.2 · Iteration 1 — Thiết kế phần mềm &amp; CSDL (Buổi 7–16 FLM · CLO2, CLO3, CLO4 · CQ3.2, CQ4.2, CQ4.3)</span>
<h2>Thiết kế SDS trước khi viết một dòng route nào: kiến trúc MERN phân lớp, schema MongoDB suy ra từ giao diện và ma trận CRUD kiểm tự động</h2>
<p class="lead">Một bản SRS tốt cho cả nhóm biết hệ thống phải làm <em>CÁI GÌ</em>, nhưng vẫn để 3–5 sinh viên tự đoán phải xây nó <em>NHƯ THẾ NÀO</em>. Không có <strong>SDS (Software Design Specification — Đặc tả thiết kế phần mềm)</strong> dùng chung, người thì nhúng 10.000 lịch hẹn vào trong tài liệu bác sĩ, người thì viết truy vấn MongoDB thẳng trong route Express, còn hai người khác tự đặt hai kiểu cây thư mục đánh nhau. Trong bài này, bạn sẽ nắm trọn cấu trúc một bộ SDS, áp dụng <strong>MVC / kiến trúc phân lớp</strong> (<code>route &rarr; controller &rarr; service &rarr; model</code>) cho nhóm MERN, suy ra từng <strong>collection (tập hợp tài liệu)</strong> MongoDB thẳng từ giao diện màn hình, biết chính xác khi nào nên <strong>nhúng (embed)</strong> hay <strong>tham chiếu (reference)</strong>, dựng <strong>ma trận Màn hình &times; Collection &times; CRUD</strong>, chốt quy ước thư mục &amp; đặt tên tệp, và chạy thật script Node.js + Mongoose 9 để bắt collection thừa và lỗi schema trước khi cả nhóm tách nhánh code.</p>

<div class="callout ok"><strong>Vị trí bài này trong giáo trình WDP301 (FLM):</strong> Bài này ứng trực tiếp với <strong>Buổi 7–16</strong> của syllabus Đại học FPT <strong>sylID 12037</strong> (Pha <strong>CONSTRUCTION — Iteration 1</strong>: làm rõ yêu cầu, thiết kế phần mềm, code, tự kiểm và tích hợp). Tài liệu <strong>SDS</strong> là sản phẩm sống được cập nhật và chấm ở cả <strong>3 lần On-going Assessment</strong> (20%/lần, 45 phút/nhóm) lẫn <strong>Thuyết trình cuối kỳ (Final Project Presentation</strong> — 40%, 45 phút/nhóm), đi cùng SRS, mã nguồn, nhật ký Task/Issue và LOC quy đổi. Bài trực tiếp phủ chuẩn đầu ra <strong>CLO2</strong> (hiểu và áp dụng mẫu MVC, tư duy OOP khi thiết kế module mã và thiết kế CSDL dựa trên UI đã thiết kế), đặt nền cho <strong>CLO3</strong> &amp; <strong>CLO4</strong>, và giúp bạn trả lời sắc nét 3 câu hỏi kiến tạo: <strong>CQ3.2</strong> (cần những bảng/collection nào?), <strong>CQ4.2</strong> (mỗi màn hình truy cập collection nào, thao tác query/insert/update/delete nào?) và <strong>CQ4.3</strong> (tổ chức mã thành thư mục/package ra sao, vai trò từng gói và quy ước đặt tên là gì?).</div>

<p>Bạn đã xem khái niệm chia thư mục ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-2-mvc-structure">Bài 1.2</a>, khung Express CRUD tối thiểu ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Bài 2.1</a>, nền Express/Mongoose ở <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> và thiết kế bảng quan hệ ở <a href="/academy/courses/introduction-to-databases">DBI202</a>. Ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Bài 1.5</a>, chúng ta đã chốt xong bộ SRS cho đề tài mẫu <strong>ClinicBook (Nhóm G03)</strong> gồm 4 tác nhân (actor), 11 màn hình (<code>SCR-01..SCR-11</code>), 8 use case (<code>UC-01..UC-08</code>) và 10 luật nghiệp vụ (<code>BR-01..BR-10</code>). Giờ ta chuyển thẳng bộ SRS đó thành bản thiết kế kỹ thuật để cả nhóm code song song không dẫm chân nhau. Muốn học sâu hơn về kiến trúc hệ thống, xem <a href="/academy/courses/software-architecture-and-design">SWD392</a> và khoá <a href="/courses/software-architecture">Software Architecture</a>; muốn đi thật sâu về mô hình dữ liệu MongoDB khi đi làm, học tiếp <a href="/courses/mongodb/learn?lessonSlug=mgo-3-1-nhung-hay-tham-chieu">MongoDB Bài 3.1</a> và <a href="/courses/mongodb/learn?lessonSlug=mgo-3-2-quan-he">Bài 3.2</a>.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d2-2-thiet-ke-sds-csdl-a1.webp" alt="Sơ đồ kiến trúc tổng quan từ các khung giao diện bên trái đi qua bốn tầng backend MERN phân lớp tới năm collection tài liệu MongoDB liên kết bên phải"></p>

<h3>1. SDS gồm những gì — và khác gì với SRS?</h3>
<p>Quay lại hình ảnh xây nhà ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Bài 1.5</a>. <strong>SRS (Đặc tả yêu cầu phần mềm)</strong> là bản hợp đồng với chủ nhà: "3 phòng ngủ, 2 nhà vệ sinh, bếp có quạt hút mùi, cổng mở tự động". Còn <strong>SDS (Software Design Specification — Đặc tả thiết kế phần mềm)</strong> là bản vẽ kết cấu, điện và cấp thoát nước của kỹ sư: dầm chịu lực bao nhiêu, ống nước đường kính mấy phân, chia mấy cầu dao, đường dây đi âm tường chỗ nào. Chủ nhà ít khi đọc sơ đồ đi dây điện, nhưng thợ thi công mà không có bản vẽ này sẽ khoan thủng luôn dầm chịu lực.</p>

<p>Trong WDP301, SRS trả lời <strong>CÁI GÌ (WHAT)</strong> hệ thống làm (tác nhân, use case, luật nghiệp vụ, các ô trên màn hình). SDS trả lời <strong>NHƯ THẾ NÀO (HOW)</strong> nhóm bạn tổ chức phần mềm để 3 đến 5 người (do giảng viên xếp theo FLM) cùng xây sạch sẽ qua 4 iteration.</p>

<div class="callout warn"><strong>Lưu ý về tệp mẫu chính thức của Đại học FPT:</strong> Theo syllabus FLM WDP301, bộ học liệu chính <em>Guides &amp; Templates (for Students &amp; Teachers)</em> do giảng viên lớp hoặc LMS trường phát trực tiếp. Thứ tự đánh số đề mục giữa các lớp có thể chênh nhẹ. Bài này dạy <strong>6 khối kỹ thuật cốt lõi</strong> mà mọi bộ SDS chuẩn FU và doanh nghiệp đều phải có — nắm chắc ruột rồi, bạn chỉ mất vài phút để ghép vào đúng tệp Word/Docs mà giảng viên lớp mình phát.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Kiến trúc tổng thể (System Architecture)</span><span class="lz-v">Sơ đồ cách các phía giao tiếp: trình duyệt React SPA (web), ứng dụng di động React Native (nếu có), máy chủ Express REST API, cơ sở dữ liệu MongoDB và dịch vụ ngoài (lưu tệp/email) nối nhau qua HTTP/JSON.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Sơ đồ thành phần &amp; Module (Component Design)</span><span class="lz-v">Chia mã nguồn thành các gói/thư mục nào (<code>routes</code>, <code>controllers</code>, <code>services</code>, <code>models</code>; phía React có <code>pages</code>/<code>components</code>) và ranh giới trách nhiệm từng tầng (CLO2, CQ4.3).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Thiết kế CSDL (Database Design)</span><span class="lz-v">Danh sách collection MongoDB suy ra từ UI (CQ3.2), kiểu dữ liệu từng trường, ràng buộc kiểm hợp lệ (validation), lý do chọn <strong>Embed (nhúng)</strong> hay <strong>Reference (tham chiếu)</strong> và danh sách <strong>Index (chỉ mục)</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Ma trận CRUD (CRUD Matrix)</span><span class="lz-v">Bảng đối chiếu từng màn hình (<code>SCR-01..SCR-11</code>) với từng collection cùng đúng thao tác Create/Read/Update/Delete (CQ4.2).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Thiết kế từng chức năng (Feature Detail)</span><span class="lz-v">Tập trung vào các chức năng cốt lõi ("viên ngọc"): <strong>Sequence Diagram (sơ đồ tuần tự)</strong> từng bước chạy qua các tầng, <strong>Class/Module Specification (bảng lớp/hàm)</strong> thể hiện OOP và <strong>bảng tóm tắt API</strong> (hợp đồng chi tiết xem <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">6. Quy ước &amp; Nhật ký đổi (Conventions &amp; Change Log)</span><span class="lz-v">Quy ước đặt tên tệp/biến/collection, khuôn lỗi chung, và bảng lịch sử phiên bản cập nhật qua từng iteration (<code>v1.0 &rarr; v2.0 &rarr; v3.0 &rarr; v4.0</code>) lưu trong thư mục OneDrive <code>02_SDS/</code>.</span></div>
</div>

<p><strong>Nếu nhóm bỏ qua SDS mà nhảy thẳng vào code thì sao?</strong> Tuần đầu trông có vẻ rất nhanh. Tới tuần 4 (sát ngày On-going Assessment 1), Dev A lưu chuyên khoa bác sĩ dạng chuỗi <code>"Nhi khoa"</code>, còn Dev B lại lưu <code>specialtyId: ObjectId</code>; Dev C đặt tên trường ngày khám là <code>bookingDate</code> trong khi màn React gửi lên <code>slotDate</code>. Đêm trước buổi review 45 phút cả nhóm không ghép nổi code, và giảng viên đánh trượt tiêu chí CLO2 ngay vì dự án không có thiết kế nhất quán.</p>

<h3>2. MVC và kiến trúc phân lớp cho MERN: route &rarr; controller &rarr; service &rarr; model (CLO2)</h3>
<p>Ở các môn web cổ điển như Spring MVC hay JSP (bạn từng gặp hoặc sẽ nghe ở <a href="/academy/courses/software-development-project">SWP391</a>), server tự vẽ luôn trang HTML (View). Trong ứng dụng <strong>MERN</strong>, <strong>React (hoặc React Native) đóng vai View (V)</strong> chạy trên trình duyệt/điện thoại và nói chuyện với backend bằng JSON qua HTTP. Ở phía backend Express, ta tinh chỉnh hai phần <strong>Model (M)</strong> và <strong>Controller (C)</strong> thành <strong>dây chuyền 4 tầng</strong> (kèm <strong>Middleware — phần mềm trung gian</strong> và <strong>Validator — bộ kiểm dữ liệu</strong>) để luật nghiệp vụ không bao giờ bị trộn lẫn với mã HTTP.</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung một phòng khám đông bệnh nhân. <strong>Quầy tiếp đón (Route)</strong> chỉ nhìn phiếu số thứ tự để chỉ bạn vào đúng phòng. <strong>Điều dưỡng (Controller)</strong> nhận tờ khai của bạn, kiểm tra đã điền đủ mục chưa, đưa thông tin gọn gàng cho bác sĩ rồi in kết quả ra giấy trả lại cho bạn. <strong>Bác sĩ (Service)</strong> chịu trách nhiệm toàn bộ quyết định chuyên môn và quy tắc khám — bác sĩ KHÔNG đi soát vé gửi xe hay in hoá đơn. <strong>Nhân viên lưu trữ hồ sơ (Model / Repository)</strong> chỉ rút sổ và cất sổ trong kho (MongoDB), tuyệt đối không tự kê đơn thuốc. Nếu cô tiếp tân vừa khám bệnh vừa chạy vào kho lục sổ, cả phòng khám lập tức tắc nghẽn.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Middlewares &amp; Validators</span><span class="lz-v"><strong>Hàng rào cắt ngang:</strong> đọc JSON, kiểm JWT để gắn thông tin người dùng vào <code>req.user</code> (<code>requireAuth</code>), chặn sai vai trò (<code>requireRole</code> — hai middleware xác thực/phân quyền sẽ cài đặt chi tiết ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Bài 3.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>), lọc &amp; kiểm đầu vào đổ vào <code>req.validatedBody</code>, và gom mọi lỗi về một chỗ.</span></div>
  <div class="lz-layer"><span class="lz-k">1. Route (Định tuyến)</span><span class="lz-v"><strong>Làm:</strong> nối động từ HTTP + đường dẫn URL tới chuỗi middleware và hàm controller. <strong>CẤM:</strong> không viết <code>if/else</code> nghiệp vụ, không import model CSDL.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Controller (Điều khiển HTTP)</span><span class="lz-v"><strong>Làm:</strong> lấy <code>req.params</code>, <code>req.query</code>, <code>req.user</code>, <code>req.validatedBody</code>; gọi đúng một hàm service; trả status code + JSON chuẩn. <strong>CẤM:</strong> không gọi Mongoose trực tiếp, không tính luật nghiệp vụ.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Service (Nghiệp vụ)</span><span class="lz-v"><strong>Làm:</strong> chứa toàn bộ luật nghiệp vụ (<code>BR-01..BR-10</code>), phối hợp nhiều collection, ném lỗi miền nghiệp vụ bằng <code>AppError</code> (lớp lỗi tự định nghĩa kế thừa <code>Error</code> mang kèm <code>statusCode</code> HTTP và mã <code>code</code> — mã đầy đủ của <code>utils/app-error.js</code> và error handler tập trung được dạy ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>). <strong>CẤM:</strong> không bao giờ chạm <code>req</code> hay <code>res</code> — nhờ vậy bạn chạy unit test thẳng bằng Node không cần HTTP!</span></div>
  <div class="lz-layer"><span class="lz-k">4. Model (và Repository)</span><span class="lz-v"><strong>Làm:</strong> định nghĩa schema Mongoose, kiểm dữ liệu tầng DB, chỉ mục và truy vấn MongoDB. <strong>Repository (Kho dữ liệu)</strong> là lớp trung gian mỏng tuỳ chọn bọc quanh các câu truy vấn Model để tách Service khỏi Mongoose, giúp test Service bằng <code>Map</code> trên RAM không cần bật DB (học sâu ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>).</span></div>
</div>

<p>Xem cách tư duy phân lớp và đóng gói theo tinh thần OOP (CLO2) hiện ra rõ mồn một trong mã Express 5 cho tính năng lõi <code>UC-03 — Đặt lịch khám</code> của ClinicBook (lưu ý: tệp <code>utils/app-error.js</code> cùng middleware gom lỗi tập trung biến <code>AppError</code> thành JSON sẽ được viết chi tiết ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>, còn <code>requireAuth</code>/<code>requireRole</code> ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-3-1-auth-jwt">Bài 3.1</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 1. server/src/routes/appointment.routes.js — CHỈ nối URL với middleware &amp; controller</span>
import { Router } from 'express';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';
import { validateCreateAppointment } from '../validators/appointment.validator.js';
import * as appointmentController from '../controllers/appointment.controller.js';

const router = Router();
router.get('/', requireAuth, appointmentController.listMine);
router.post(
  '/',
  requireAuth,
  requireRole('patient'),
  validateCreateAppointment,
  appointmentController.create
);
router.patch('/:id/cancel', requireAuth, appointmentController.cancel);
export default router;

<span class="tok-comment">// 2. server/src/controllers/appointment.controller.js — CHỈ dịch HTTP (req -&gt; service -&gt; res)</span>
import * as appointmentService from '../services/appointment.service.js';

export async function create(req, res) {
  const created = await appointmentService.bookAppointment({
    patientId: req.user.id,
    ...req.validatedBody,
  });
  return res
    .status(201)
    .location('/api/v1/appointments/' + created._id)
    .json({ success: true, data: created });
}

<span class="tok-comment">// 3. server/src/services/appointment.service.js — TOÀN BỘ luật nghiệp vụ (BR-01..BR-03), KHÔNG có req/res</span>
import Doctor from '../models/doctor.model.js';
import DoctorSchedule from '../models/doctor-schedule.model.js';
import Appointment from '../models/appointment.model.js';
import { AppError } from '../utils/app-error.js';

export async function bookAppointment({ patientId, doctorId, slotDate, slotTime, patientPhone, symptomNote }) {
  const doctor = await Doctor.findOne({ _id: doctorId, isActive: true });
  if (!doctor) {
    throw new AppError(404, 'DOCTOR_NOT_FOUND', 'Bác sĩ không tồn tại hoặc đang tạm ngưng');
  }

  <span class="tok-comment">// BR-02: khung giờ phải nằm trong ca trực đang bật VÀ cách hiện tại ít nhất 30 phút</span>
  const slotStart = new Date(slotDate + 'T' + slotTime + ':00+07:00');
  if (Number.isNaN(slotStart.getTime()) || slotStart.getTime() - Date.now() &lt; 30 * 60 * 1000) {
    throw new AppError(422, 'BOOKING_CUTOFF_30M', 'Phải đặt lịch trước giờ khám ít nhất 30 phút');
  }
  const dayOfWeek = slotStart.getDay();
  const shift = await DoctorSchedule.findOne({
    doctorId,
    dayOfWeek,
    isActive: true,
    startTime: { $lte: slotTime },
    endTime: { $gt: slotTime },
  });
  if (!shift) {
    throw new AppError(422, 'OUTSIDE_DOCTOR_SCHEDULE', 'Khung giờ chọn nằm ngoài ca trực của bác sĩ');
  }

  <span class="tok-comment">// BR-03: mỗi bệnh nhân giữ tối đa 3 lịch đang mở (kiểm mềm — xem giới hạn race condition ở Mục 4)</span>
  const activeCount = await Appointment.countDocuments({
    patientId,
    status: { $in: ['PENDING', 'CONFIRMED'] },
  });
  if (activeCount &gt;= 3) {
    throw new AppError(409, 'MAX_ACTIVE_BOOKINGS', 'Bạn đang giữ tối đa 3 lịch hẹn chưa hoàn thành');
  }

  try {
    <span class="tok-comment">// BR-01 được đảm bảo nguyên tử bằng partial unique index của MongoDB</span>
    return await Appointment.create({
      patientId,
      doctorId,
      slotDate,
      slotTime,
      patientPhone,
      symptomNote,
      status: 'PENDING',
      statusHistory: [{ status: 'PENDING', note: 'Bệnh nhân đặt trên web' }],
    });
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError(409, 'SLOT_ALREADY_BOOKED', 'Khung giờ này vừa có bệnh nhân khác đặt');
    }
    throw err;
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Controller béo phì" (Fat Controller) hoặc viết truy vấn MongoDB thẳng trong route.</strong> Khi sinh viên nhồi 90 dòng kiểm dữ liệu, <code>Doctor.findById</code>, <code>Appointment.countDocuments</code> và <code>res.status(409).json(...)</code> vào thẳng <code>router.post('/', async (req, res) =&gt; { ... })</code>, 3 tai hoạ xảy ra cùng lúc: (1) khi Lễ tân cần tạo lịch tại quầy ở <code>SCR-07</code>, bạn không tái dùng được luật đặt lịch mà phải copy-paste 90 dòng sang chỗ khác rồi sửa sót; (2) bạn không thể viết unit test cho <code>BR-03</code> nếu không dựng cả HTTP; và (3) tới buổi review, giảng viên hỏi "Phân lớp MVC cho CLO2 nằm đâu?" là cứng họng. Hãy giữ mỗi hàm controller gọn dưới ~15 dòng; đẩy hết luật nghiệp vụ vào service.</p></div>

<p>Muốn xem nghiên cứu thực tế về ranh giới các tầng trong dự án lớn (và hậu quả khi 28 tệp nhảy cóc bỏ qua tầng), đọc thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-1-tang-va-trach-nhiem">Khoá Node.js Bài 18.1</a>.</p>

<h3>3. Từ màn hình suy ra dữ liệu: liệt kê field mỗi màn &rarr; thực thể &rarr; collection (CQ3.2)</h3>
<p>Nỗi hoang mang kinh điển của nhóm WDP301 mới làm dự án lần đầu: nhìn màn hình MongoDB Compass trống trơn rồi đoán mò "Dự án mình cần mấy collection? 5 hay 12?". Đừng bao giờ ngồi nghĩ ra collection từ không khí! Hãy đọc kỹ đúng câu chữ của <strong>CLO2</strong> trong FLM: <em>"thiết kế CSDL dựa trên giao diện (UI) đã thiết kế"</em> — và câu hỏi <strong>CQ3.2</strong>: <em>"Hệ thống cần những bảng/collection nào?"</em></p>

<p>Cứ làm đúng <strong>quy trình 4 bước từ UI suy ra Schema</strong> này cho mọi màn hình trong SRS:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gom đủ mọi field trên từng màn</span><span class="lz-d">Liệt kê toàn bộ ô nhập liệu, cột bảng, nhãn trạng thái và bộ lọc từ <code>SCR-01..SCR-11</code> trong SRS.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Loại field chỉ thuộc UI / tính toán</span><span class="lz-d">KHÔNG lưu vào DB các ô như <code>confirmPassword</code>, <code>searchKeyword</code>, <code>page</code>, <code>limit</code> hay số khung giờ trống tính động (<code>availableSlotCount</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gom các field cần lưu thành Thực thể (Entity)</span><span class="lz-d">Những trường cùng mô tả một đối tượng thực và có cùng vòng đời sẽ gom về một nhóm (User, Specialty, Doctor, DoctorSchedule, Appointment).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chốt cấu trúc tài liệu, liên kết &amp; Index</span><span class="lz-d">Chọn Nhúng hay Tham chiếu, chốt kiểu dữ liệu &amp; <code>enum</code>, bật <code>timestamps</code> và biến luật <code>BR-xx</code> thành Index.</span></div>
</div>

<p>Hãy đi qua đúng bảng chuyển hoá đó cho <strong>ClinicBook (Nhóm G03)</strong> để thấy tận mắt từng trường từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Bài 1.5</a> hạ cánh chính xác vào <strong>5 collection MongoDB</strong> — không sót trường, không thừa bảng:</p>

<table>
<thead>
<tr><th>Màn hình (SRS)</th><th>Các field thấy trên giao diện</th><th>Field UI / tính động (KHÔNG lưu DB)</th><th>Collection lưu trữ &amp; các trường tương ứng</th></tr>
</thead>
<tbody>
<tr><td><code>SCR-01</code> Trang chủ &amp; Danh sách bác sĩ</td><td>Ô tìm kiếm, chọn chuyên khoa, chọn ngày, thẻ bác sĩ (tên, khoa, phòng, giới thiệu)</td><td><code>searchKeyword</code>, <code>specialtyFilter</code>, <code>dateFilter</code></td><td><code>specialties</code> (<code>name</code>, <code>slug</code>, <code>isActive</code>); <code>doctors</code> (<code>fullName</code>, <code>specialtyId</code>, <code>roomNumber</code>, <code>bio</code>, <code>isActive</code>)</td></tr>
<tr><td><code>SCR-02</code> Chi tiết bác sĩ &amp; Khung giờ</td><td>Hồ sơ bác sĩ, chọn ngày, lưới các khung giờ 30 phút trống/đã đặt</td><td><code>selectedDate</code>, mảng tính động <code>availableSlots[]</code></td><td><code>doctors</code>, <code>doctor_schedules</code> (<code>doctorId</code>, <code>dayOfWeek</code>, <code>startTime</code>, <code>endTime</code>, <code>slotMinutes</code>), <code>appointments</code> (<code>slotDate</code>, <code>slotTime</code>, <code>status</code>)</td></tr>
<tr><td><code>SCR-03</code> Đăng nhập &amp; Đăng ký</td><td>Email, mật khẩu, nhập lại mật khẩu, họ tên, số điện thoại</td><td><code>password</code> (chưa băm), <code>confirmPassword</code></td><td><code>users</code> (<code>email</code>, <code>passwordHash</code>, <code>fullName</code>, <code>phone</code>, <code>role</code>, <code>isLocked</code>)</td></tr>
<tr><td><code>SCR-04</code> Xác nhận đặt lịch khám</td><td>Thông tin bác sĩ, ngày, giờ, số điện thoại bệnh nhân, ghi chú triệu chứng</td><td>Tên/phòng bác sĩ hiển thị chỉ đọc</td><td><code>appointments</code> (<code>patientId</code>, <code>doctorId</code>, <code>slotDate</code>, <code>slotTime</code>, <code>patientPhone</code>, <code>symptomNote</code>, <code>status</code>, <code>statusHistory</code>)</td></tr>
<tr><td><code>SCR-05</code> / <code>SCR-06</code> Lịch hẹn của tôi &amp; Huỷ lịch</td><td>Tab lọc trạng thái, phân trang, thẻ lịch hẹn, lý do huỷ</td><td><code>statusFilter</code>, <code>page</code>, <code>limit</code></td><td><code>appointments</code> (<code>status</code>, <code>cancelReason</code>, <code>statusHistory</code>) + đọc kèm <code>doctors</code></td></tr>
<tr><td><code>SCR-07</code> / <code>SCR-08</code> Điều phối &amp; Check-in (Lễ tân)</td><td>Ngày khám, lọc bác sĩ/trạng thái, tên &amp; SĐT khách tại quầy, trạng thái tiếp theo, ghi chú lễ tân</td><td><code>queueDate</code>, <code>doctorFilter</code>, <code>statusFilter</code></td><td><code>appointments</code> (<code>walkInGuest: { fullName, phone }</code>, <code>status</code>, <code>staffNote</code>, <code>statusHistory</code>) + đọc <code>users</code>, <code>doctors</code></td></tr>
<tr><td><code>SCR-09</code> / <code>SCR-10</code> / <code>SCR-11</code> Trang Quản trị (Admin)</td><td>CRUD bác sĩ, chuyên khoa, ca trực tuần, vai trò &amp; khoá/mở tài khoản</td><td><code>searchEmail</code></td><td><code>specialties</code>, <code>doctors</code>, <code>doctor_schedules</code>, <code>users</code></td></tr>
</tbody>
</table>

<p><strong>Vì sao tách <code>doctors</code> khỏi <code>users</code>?</strong> Nhìn lại 4 actor của ClinicBook ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Bài 1.4</a>: <code>guest</code>, <code>patient</code>, <code>receptionist</code>, <code>admin</code>. Trong Iteration 1–2, bác sĩ không tự đăng nhập hệ thống — Admin quản lý hồ sơ bác sĩ và Lễ tân điều phối check-in. Tách riêng <code>doctors</code> giữ cho <code>users</code> sạch sẽ (không có các trường rỗng <code>bio</code>/<code>specialtyId</code> trên hàng nghìn tài khoản bệnh nhân), và nếu Iteration 3 mở thêm cổng đăng nhập cho bác sĩ, bạn chỉ cần thêm một trường tham chiếu tuỳ chọn <code>userId</code>.</p>

<h3>4. Embed (Nhúng) vs Reference (Tham chiếu), quan hệ 1-n / n-n — và góc nhìn kẻ xấu</h3>
<p>Sinh viên vừa học xong <a href="/academy/courses/introduction-to-databases">DBI202</a> (SQL chuẩn hoá 3NF) hay bê nguyên tư duy SQL sang MongoDB, xé nhỏ thành 14 collection rồi chỗ nào cũng phải <code>.populate()</code> chằng chịt (<code>.populate()</code> là hàm của Mongoose tự chạy truy vấn phụ để thay mã <code>ObjectId</code> tham chiếu bằng tài liệu thật ở collection kia — gần giống <code>JOIN</code> trong SQL, học kỹ ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>). Ngược lại, nhiều bạn nghĩ "NoSQL là gom hết vào một cục JSON" rồi nhúng mảng dài vô tận khiến tài liệu phình to và sập hiệu năng. Cả hai thái cực đều hỏng.</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy so sánh chiếc <strong>ba lô đi học</strong> của bạn với <strong>thư viện trường</strong>. Những thứ nhỏ gọn, số lượng cố định và ngày nào đi học cũng lấy ra cùng nhau (thẻ sinh viên, bút, sổ tay) thì <strong>nhúng (embed)</strong> luôn trong ba lô — mở một lần lấy đủ. Còn hàng nghìn cuốn giáo trình dùng chung cho cả trường thì để ở <strong>thư viện</strong> — trong sổ tay bạn chỉ ghi <strong>mã tham chiếu (reference / ObjectId)</strong> của cuốn sách chứ không ai photocopy 800 trang nhét vào ba lô cả.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Quan hệ 1-1 hoặc 1-vài (kích thước bị chặn, luôn đọc cùng nhau) &rarr; NHÚNG (EMBED)</div><div class="lz-nsub">Ví dụ: <code>appointments.walkInGuest</code> (1 đối tượng nhỏ) và <code>appointments.statusHistory</code> (tối đa khoảng 5 lần đổi trạng thái trong suốt vòng đời lịch hẹn). Luôn hiển thị cùng <code>SCR-06</code> và <code>SCR-08</code>, không ai truy vấn riêng lẻ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Quan hệ 1-nhiều tăng vô hạn &rarr; THAM CHIẾU (REFERENCE) ở phía "Nhiều"</div><div class="lz-nsub">Ví dụ: 1 bác sĩ có hàng nghìn lịch hẹn qua nhiều năm. Đặt <code>doctorId</code> trong <code>appointments</code> — TUYỆT ĐỐI KHÔNG nhúng mảng <code>appointments[]</code> vào trong <code>doctors</code>. MongoDB áp giới hạn cứng <strong>16 MB cho mỗi tài liệu BSON</strong> (tài liệu chính thức tại mongodb.com/docs).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Quan hệ 1-nhiều cần đọc/sửa độc lập &rarr; THAM CHIẾU (REFERENCE)</div><div class="lz-nsub">Ví dụ: <code>specialties</code> &rarr; <code>doctors</code> (<code>doctors.specialtyId</code>) và <code>doctors</code> &rarr; <code>doctor_schedules</code> (<code>doctor_schedules.doctorId</code>). Admin sửa ca trực trên <code>SCR-10</code> mà không phải đụng vào tài liệu hồ sơ bác sĩ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Quan hệ Nhiều-Nhiều (N-N) &rarr; Mảng ID bị chặn HOẶC Collection trung gian</div><div class="lz-nsub">Nếu một bác sĩ chỉ có 1–3 chuyên khoa phụ và không có thông tin đi kèm, mảng nhỏ <code>secondarySpecialtyIds: [ObjectId]</code> là đủ gọn. Nhưng nếu bản thân mối nối có thuộc tính riêng (vd <em>Bệnh nhân &harr; Gói khám</em> có ngày đăng ký, hạn dùng, giá; hay <em>Đơn hàng &harr; Sản phẩm</em> có số lượng, đơn giá), hãy tạo collection nối riêng hoặc mảng subdocument (tài liệu con) dòng hàng bị chặn.</div></div></div>
</div>

<p>Dưới đây là phần lõi schema Mongoose 9 cho ClinicBook thể hiện rõ cả Reference, Embed, bảo mật trường nhạy cảm (<code>select: false</code>) và <strong>Partial Unique Index (chỉ mục duy nhất từng phần)</strong> giữ luật <code>BR-01</code> (chống đặt trùng khung giờ nhưng vẫn cho phép đặt lại khung giờ đã huỷ theo <code>BR-06</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// server/src/models/user.model.js — nhúng sẵn bảo mật ngay từ schema</span>
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false }, <span class="tok-comment">// mặc định ẩn khỏi mọi câu find()</span>
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    phone: { type: String, match: /^0&#92;d{9}$/ },
    role: { type: String, enum: ['patient', 'receptionist', 'admin'], default: 'patient' },
    isLocked: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'users' }
);
userSchema.index({ email: 1 }, { unique: true });

<span class="tok-comment">// server/src/models/appointment.model.js — Reference + Embed có giới hạn + Partial Unique Index BR-01</span>
const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED'], required: true },
    changedAt: { type: Date, default: Date.now },
    note: { type: String, maxlength: 200 },
  },
  { _id: false }
);

const appointmentSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    slotDate: { type: String, match: /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/, required: true },
    slotTime: { type: String, match: /^([01]&#92;d|2[0-3]):(00|30)$/, required: true },
    patientPhone: { type: String, match: /^0&#92;d{9}$/, required: true },
    symptomNote: { type: String, trim: true, minlength: 5, maxlength: 500, required: true },
    walkInGuest: { fullName: String, phone: String }, <span class="tok-comment">// Embed 1-1 cho khách đặt trực tiếp tại quầy</span>
    status: { type: String, enum: ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED'], default: 'PENDING' },
    cancelReason: { type: String, maxlength: 300 },
    staffNote: { type: String, maxlength: 500 },
    statusHistory: { type: [statusHistorySchema], default: [] }, <span class="tok-comment">// Embed 1-vài bị chặn (~5 phần tử)</span>
  },
  { timestamps: true, collection: 'appointments' }
);

<span class="tok-comment">// BR-01 &amp; BR-06: chỉ các lịch đang mở mới giữ khung giờ (toán tử $in trong partialFilterExpression cần MongoDB 6.0+)</span>
appointmentSchema.index(
  { doctorId: 1, slotDate: 1, slotTime: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['PENDING', 'CONFIRMED'] } },
  }
);
appointmentSchema.index({ patientId: 1, slotDate: -1 });</code></pre>

<p><strong>Từ điển dữ liệu (Data Dictionary) cho 3 collection còn lại (<code>specialties</code>, <code>doctors</code>, <code>doctor_schedules</code>):</strong> Một bộ SDS đầy đủ không chỉ mô tả 2 collection lớn nhất mà phải ghi rõ kiểu dữ liệu, ràng buộc và chỉ mục của mọi collection. Bạn có thể chép thẳng bảng sau vào mục Thiết kế CSDL của SDS (cả 3 collection đều bật <code>{ timestamps: true }</code> sinh tự động <code>createdAt</code>/<code>updatedAt</code> và khoá chính <code>_id: ObjectId</code>):</p>

<table>
<thead>
<tr><th>Collection</th><th>Trường (Field)</th><th>Kiểu</th><th>Bắt buộc</th><th>Ràng buộc / Mặc định</th><th>Index / Tham chiếu</th></tr>
</thead>
<tbody>
<tr><td><code>specialties</code></td><td><code>name</code></td><td><code>String</code></td><td>Có</td><td><code>trim</code>, dài 2–100 ký tự</td><td>—</td></tr>
<tr><td><code>specialties</code></td><td><code>slug</code></td><td><code>String</code></td><td>Có</td><td><code>lowercase</code>, regex <code>^[a-z0-9-]+$</code></td><td><code>{ slug: 1 }</code> (<code>unique: true</code>)</td></tr>
<tr><td><code>specialties</code></td><td><code>description</code></td><td><code>String</code></td><td>Không</td><td><code>trim</code>, tối đa 500 ký tự</td><td>—</td></tr>
<tr><td><code>specialties</code></td><td><code>isActive</code></td><td><code>Boolean</code></td><td>Có</td><td>Mặc định <code>true</code></td><td>—</td></tr>
<tr><td><code>doctors</code></td><td><code>fullName</code></td><td><code>String</code></td><td>Có</td><td><code>trim</code>, dài 2–100 ký tự</td><td>—</td></tr>
<tr><td><code>doctors</code></td><td><code>specialtyId</code></td><td><code>ObjectId</code></td><td>Có</td><td>ID chuyên khoa hợp lệ</td><td>Ref <code>Specialty</code>; <code>{ specialtyId: 1, isActive: 1 }</code></td></tr>
<tr><td><code>doctors</code></td><td><code>bio</code></td><td><code>String</code></td><td>Không</td><td><code>trim</code>, tối đa 1000 ký tự</td><td>—</td></tr>
<tr><td><code>doctors</code></td><td><code>roomNumber</code></td><td><code>String</code></td><td>Có</td><td><code>trim</code>, tối đa 20 ký tự (vd <code>"P204"</code>)</td><td>—</td></tr>
<tr><td><code>doctors</code></td><td><code>isActive</code></td><td><code>Boolean</code></td><td>Có</td><td>Mặc định <code>true</code></td><td>Thuộc index <code>{ specialtyId: 1, isActive: 1 }</code></td></tr>
<tr><td><code>doctor_schedules</code></td><td><code>doctorId</code></td><td><code>ObjectId</code></td><td>Có</td><td>ID bác sĩ hợp lệ</td><td>Ref <code>Doctor</code>; <code>{ doctorId: 1, dayOfWeek: 1 }</code></td></tr>
<tr><td><code>doctor_schedules</code></td><td><code>dayOfWeek</code></td><td><code>Number</code></td><td>Có</td><td>Số nguyên <code>0..6</code> (Chủ Nhật..Thứ Bảy)</td><td><code>{ doctorId: 1, dayOfWeek: 1, startTime: 1 }</code> (<code>unique: true</code>)</td></tr>
<tr><td><code>doctor_schedules</code></td><td><code>startTime</code></td><td><code>String</code></td><td>Có</td><td><code>HH:mm</code> bước 30 phút (vd <code>"08:00"</code>)</td><td>Thuộc compound unique index trên</td></tr>
<tr><td><code>doctor_schedules</code></td><td><code>endTime</code></td><td><code>String</code></td><td>Có</td><td><code>HH:mm</code> lớn hơn hẳn <code>startTime</code></td><td>—</td></tr>
<tr><td><code>doctor_schedules</code></td><td><code>slotMinutes</code></td><td><code>Number</code></td><td>Có</td><td><code>enum: [30]</code>, mặc định <code>30</code></td><td>—</td></tr>
<tr><td><code>doctor_schedules</code></td><td><code>isActive</code></td><td><code>Boolean</code></td><td>Có</td><td>Mặc định <code>true</code></td><td>—</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhúng mảng phình vô hạn (Unbounded Array) hoặc bê nguyên chuẩn hoá SQL 3NF vào MongoDB.</strong> Nếu bạn nhúng <code>appointments: [...]</code> vào trong <code>doctors</code>, một bác sĩ đông khách sẽ tích lũy hàng nghìn lịch hẹn, tài liệu tiến dần tới trần 16 MB BSON của MongoDB, mỗi lần đặt thêm một lịch mới lại phải ghi đè cả tài liệu khổng lồ trên đĩa, và màn <code>SCR-05 Lịch hẹn của tôi</code> phải quét toàn bộ collection bác sĩ! Ngược lại, nếu tách <code>statusHistory</code> thành collection riêng <code>appointment_status_histories</code>, mỗi lần mở chi tiết lịch lại mất thêm một truy vấn hoặc <code>$lookup</code> (toán tử ghép nối collection trong Aggregation Pipeline của MongoDB, tương đương <code>LEFT OUTER JOIN</code> trong SQL — học ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>) chỉ cho 3 dòng nhỏ xíu. Nhớ đúng một câu: <em>nhỏ, bị chặn, đọc cùng nhau = Embed; lớn vô hạn hoặc truy vấn/sửa độc lập = Reference</em>. Xem thêm các anti-pattern (mẫu thiết kế sai) dễ sập production ở <a href="/courses/mongodb/learn?lessonSlug=mgo-3-5-anti-pattern">MongoDB Bài 3.5</a>.</p></div>

<div class="callout danger"><strong>Góc nhìn kẻ xấu — 3 lỗ hổng bảo mật sinh ra ngay từ khâu thiết kế SDS &amp; Schema:</strong>
<ul>
  <li><strong>1. Mass Assignment (Gán hàng loạt trái phép):</strong> Schema <code>users</code> có <code>role</code> và <code>isLocked</code>, còn <code>appointments</code> có <code>status</code>. Nếu controller truyền thẳng <code>req.body</code> vào <code>User.create(req.body)</code>, kẻ xấu chỉ cần gửi <code>{"email":"x@a.com","password":"...","role":"admin"}</code> lúc đăng ký là chiếm quyền Admin toàn phòng khám trong một cú request! <em>Cách phòng:</em> luôn lập danh sách trắng (whitelist) các trường được phép nhận ở validator/service (xem <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>).</li>
  <li><strong>2. Excessive Data Exposure (Lộ dữ liệu thừa):</strong> Nếu API trả cả <code>passwordHash</code> của <code>users</code>, hoặc <code>GET /doctors/:id/slots</code> trả nguyên cả document lịch hẹn (chứa <code>patientPhone</code> và <code>symptomNote</code> của bệnh nhân khác) thay vì chỉ trả mảng giờ <code>["09:00", "09:30"]</code>, bất kỳ ai mở tab Network của Chrome DevTools đều đọc trộm được bệnh án. <em>Cách phòng:</em> đặt <code>select: false</code> cho trường mật và ghi rõ <strong>projection</strong> (danh sách trường được chọn/ẩn ngay trong câu truy vấn MongoDB qua <code>.select(...)</code> — <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>) cùng <strong>DTO (Data Transfer Object — đối tượng truyền dữ liệu</strong> chỉ chứa đúng trường an toàn trao đổi giữa các tầng hoặc trả ra JSON — <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>) cho từng truy vấn Đọc ngay trong SDS.</li>
  <li><strong>3. Race Condition (Tranh chấp đồng thời gây đặt trùng lịch):</strong> Chỉ kiểm tra <code>const exists = await Appointment.findOne(...)</code> bằng JavaScript rồi mới gọi <code>Appointment.create(...)</code> sẽ thủng khi hai bệnh nhân bấm "Đặt lịch" cùng một mili-giây — cả hai lệnh đọc đều thấy trống và cả hai lệnh chèn đều thành công! <em>Cách phòng:</em> khoá tính duy nhất ngay ở tầng CSDL bằng Partial Unique Index như trên và bắt lỗi <code>E11000 &rarr; 409</code>. <em>Lưu ý thẳng thắn về giới hạn của <code>BR-03</code>:</em> chính bước kiểm <code>BR-03</code> ở Mục 2 (<code>countDocuments</code> rồi mới <code>create</code>) cũng là <strong>kiểm mềm (soft check)</strong> theo kiểu này — hai request song song từ cùng một bệnh nhân vẫn có thể vượt mốc 3 lịch đang mở. Muốn chặn tuyệt đối giới hạn đếm khi chạy song song, cần dùng MongoDB multi-document transaction (trên Replica Set) hoặc bộ đếm nguyên tử (<code>$inc</code> kèm điều kiện lọc trên một tài liệu đếm riêng). Ghi rõ giới hạn này trong SDS — trong khi vẫn khoá chặt <code>BR-01</code> bằng Partial Unique Index — thể hiện tư duy kỹ sư rất chín. Toàn bộ phần gia cố bảo mật JWT/RBAC/IDOR bạn sẽ làm sâu ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>.</li>
</ul></div>

<h3>5. Ma trận Màn hình &times; Collection &times; Thao tác CRUD (CQ4.2)</h3>
<p>Ở câu hỏi kiến tạo <strong>CQ4.2</strong> của FLM, giảng viên sẽ hỏi thẳng: <em>"Mỗi màn hình truy cập bảng/collection nào và thực hiện giao dịch gì (query/insert/update/delete)?"</em> Công cụ gọn nhất để trả lời trong SDS — đồng thời tự kiểm tra xem UI và CSDL có khớp nhau không — là <strong>Ma trận CRUD (CRUD Matrix)</strong> với 4 ký hiệu: <strong>C</strong> (Create — tạo mới), <strong>R</strong> (Read — đọc/truy vấn), <strong>U</strong> (Update — cập nhật), <strong>D</strong> (Delete — xoá).</p>

<table>
<thead>
<tr><th>Mã màn</th><th>Tên màn hình</th><th><code>users</code></th><th><code>specialties</code></th><th><code>doctors</code></th><th><code>doctor_schedules</code></th><th><code>appointments</code></th></tr>
</thead>
<tbody>
<tr><td><code>SCR-01</code></td><td>Trang chủ &amp; Danh sách bác sĩ</td><td>-</td><td>R</td><td>R</td><td>-</td><td>-</td></tr>
<tr><td><code>SCR-02</code></td><td>Chi tiết bác sĩ &amp; Khung giờ trống</td><td>-</td><td>R</td><td>R</td><td>R</td><td>R</td></tr>
<tr><td><code>SCR-03</code></td><td>Đăng nhập &amp; Đăng ký</td><td>CR</td><td>-</td><td>-</td><td>-</td><td>-</td></tr>
<tr><td><code>SCR-04</code></td><td>Xác nhận đặt lịch khám</td><td>-</td><td>-</td><td>R</td><td>R</td><td>CR</td></tr>
<tr><td><code>SCR-05</code></td><td>Lịch hẹn của tôi</td><td>-</td><td>-</td><td>R</td><td>-</td><td>R</td></tr>
<tr><td><code>SCR-06</code></td><td>Chi tiết &amp; Huỷ lịch hẹn</td><td>-</td><td>-</td><td>R</td><td>-</td><td>RU</td></tr>
<tr><td><code>SCR-07</code></td><td>Bảng điều phối &amp; Tạo lịch tại quầy</td><td>R</td><td>-</td><td>R</td><td>-</td><td>CR</td></tr>
<tr><td><code>SCR-08</code></td><td>Xử lý &amp; Check-in lịch hẹn</td><td>-</td><td>-</td><td>-</td><td>-</td><td>RU</td></tr>
<tr><td><code>SCR-09</code></td><td>Quản lý bác sĩ &amp; Chuyên khoa</td><td>-</td><td>CRUD</td><td>CRUD</td><td>-</td><td>-</td></tr>
<tr><td><code>SCR-10</code></td><td>Cấu hình ca trực &amp; Khung giờ</td><td>-</td><td>-</td><td>R</td><td>CRUD</td><td>-</td></tr>
<tr><td><code>SCR-11</code></td><td>Quản lý tài khoản &amp; Phân quyền</td><td>CRUD</td><td>-</td><td>-</td><td>-</td><td>-</td></tr>
</tbody>
</table>

<p><strong>Cách đọc Ma trận CRUD như một reviewer kỳ cựu (4 dấu hiệu báo động tức thì):</strong></p>
<ol>
  <li><strong>Cột trắng trơn (Orphan Collection — Collection mồ côi):</strong> Một collection chỉ toàn dấu <code>-</code> từ trên xuống dưới. Không màn hình nào dùng tới &rarr; xoá ngay khỏi SDS hoặc bổ sung màn hình bị quên!</li>
  <li><strong>Cột có <code>R</code> nhưng không có <code>C</code> (<code>C = 0</code>):</strong> Màn hình đọc dữ liệu từ một collection mà chẳng màn hình nào tạo ra. Hoặc bạn quên làm màn Admin tạo dữ liệu, hoặc đó là dữ liệu danh mục tĩnh bắt buộc phải ghi rõ sẽ tạo bằng <strong>seed script (kịch bản nạp dữ liệu mẫu)</strong>.</li>
  <li><strong>Cột có <code>C</code> nhưng không có <code>R</code> (<code>R = 0</code>):</strong> Dữ liệu được ghi vào một "hố đen" không người dùng nào đọc lại &rarr; hãy xem có nên bỏ tính năng ghi thừa hay thiếu màn hình xem.</li>
  <li><strong>Dấu <code>D</code> (Xoá cứng) trên dữ liệu nghiệp vụ quan trọng:</strong> Để ý <code>appointments</code> có <code>D = 0</code>! Trong ứng dụng y tế hay tài chính thật, huỷ lịch ở <code>SCR-06</code> là thao tác <code>Update</code> (chuyển <code>status = 'CANCELLED'</code>) để giữ vết kiểm toán và mở lại khung giờ (<code>BR-06</code>), chứ không xoá vĩnh viễn — phần xoá mềm (soft delete) bạn sẽ học kỹ hơn ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>.</li>
</ol>

<h3>6. Thiết kế chi tiết từng chức năng trong SDS: Sequence, Class/Module và bàn giao API</h3>
<p>Ngoài sơ đồ tổng quan, giảng viên chấm xem SDS của bạn có thiết kế <em>đường chạy từng bước của các chức năng chính</em> hay không. Bạn không cần vẽ 40 trang UML lặp đi lặp lại cho mấy màn danh sách đơn giản — hãy dồn công sức thiết kế chi tiết cho 2–3 chức năng cốt lõi (trước hết là "viên ngọc" <code>UC-03 — Đặt lịch khám</code> trên <code>SCR-04</code>).</p>

<p><strong>A. Luồng tuần tự &amp; Sơ đồ tuần tự Mermaid (Sequence Diagram) cho <code>UC-03 — Đặt lịch khám (SCR-04)</code>:</strong> Xem nhanh 5 chặng chính bên dưới, rồi đưa Sơ đồ tuần tự thật có đủ nhánh <code>alt</code> cho mọi mã lỗi (<code>401</code>, <code>403</code>, <code>404</code>, <code>422</code>, <code>409</code>) lẫn nhánh thành công <code>201 Created</code> vào SDS:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Client</span><span class="lz-t">React SCR-04</span><span class="lz-d">Gửi <code>POST /api/v1/appointments</code> kèm Bearer JWT và 5 trường đã kiểm sơ bộ; tạm khoá nút "Xác nhận" để tránh bấm đúp.</span></div>
  <div class="lz-step"><span class="lz-k">2. Route &amp; MW</span><span class="lz-t">Auth + Validate</span><span class="lz-d"><code>requireAuth</code> giải mã JWT (lỗi &rarr; <code>401</code>), <code>requireRole('patient')</code> kiểm quyền (sai &rarr; <code>403</code>), validator lọc 5 trường hợp lệ (sai &rarr; <code>422</code>) vào <code>req.validatedBody</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Controller</span><span class="lz-t">AppointmentCtrl</span><span class="lz-d">Truyền <code>{ patientId: req.user.id, ...req.validatedBody }</code> sang <code>appointmentService.bookAppointment()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4. Service</span><span class="lz-t">AppointmentSvc</span><span class="lz-d">Kiểm bác sĩ hoạt động (<code>404</code>), kiểm ca trực &amp; mốc trước 30 phút <code>BR-02</code> (<code>422</code>), đếm lịch đang mở &lt; 3 theo <code>BR-03</code> (<code>409</code>), rồi gọi <code>Appointment.create()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">5. MongoDB</span><span class="lz-t">Partial Index</span><span class="lz-d">Ghi nguyên tử bản ghi mới (<code>201 Created</code>) HOẶC từ chối trùng khung giờ bằng lỗi <code>E11000</code> &rarr; service ném <code>409 SLOT_ALREADY_BOOKED</code>.</span></div>
</div>

<pre><code class="language-text">sequenceDiagram
  actor Patient as Patient (SCR-04)
  participant MW as Auth/Role/Validate MW
  participant Ctrl as AppointmentController
  participant Svc as AppointmentService
  participant DB as MongoDB

  Patient-&gt;&gt;MW: POST /api/v1/appointments (Bearer JWT + body)
  alt Chưa đăng nhập / JWT hỏng
    MW--&gt;&gt;Patient: 401 UNAUTHORIZED
  else Sai vai trò (không phải patient)
    MW--&gt;&gt;Patient: 403 FORBIDDEN
  else Dữ liệu đầu vào sai định dạng (BR-04)
    MW--&gt;&gt;Patient: 422 VALIDATION_ERROR
  else Hợp lệ
    MW-&gt;&gt;Ctrl: create(req, res)
    Ctrl-&gt;&gt;Svc: bookAppointment({ patientId, ...validatedBody })
    Svc-&gt;&gt;DB: Doctor.findOne({ _id, isActive: true })
    alt Bác sĩ không tồn tại / tạm ngưng
      Svc--&gt;&gt;Patient: 404 DOCTOR_NOT_FOUND
    else Kiểm ca trực &amp; mốc 30 phút (BR-02)
      Svc-&gt;&gt;DB: DoctorSchedule.findOne({ doctorId, dayOfWeek, isActive: true })
      alt Ngoài ca trực hoặc &lt; 30 phút trước giờ khám (BR-02)
        Svc--&gt;&gt;Patient: 422 OUTSIDE_DOCTOR_SCHEDULE / BOOKING_CUTOFF_30M
      else Kiểm giới hạn (BR-03) &amp; ghi (BR-01)
        Svc-&gt;&gt;DB: Appointment.countDocuments({ patientId, status })
        alt Đã giữ &gt;= 3 lịch đang mở (BR-03)
          Svc--&gt;&gt;Patient: 409 MAX_ACTIVE_BOOKINGS
        else Ghi bản ghi mới
          Svc-&gt;&gt;DB: Appointment.create(...)
          alt Trùng Partial Unique Index (E11000 - BR-01)
            DB--&gt;&gt;Svc: E11000 duplicate key
            Svc--&gt;&gt;Patient: 409 SLOT_ALREADY_BOOKED
          else Thành công
            DB--&gt;&gt;Svc: appointment doc
            Svc--&gt;&gt;Ctrl: appointment
            Ctrl--&gt;&gt;Patient: 201 Created { success: true, data }
          end
        end
      end
    end
  end</code></pre>

<p><strong>B. Sơ đồ lớp rút gọn (Class Diagram — Mermaid) &amp; Bảng Đặc tả Lớp / Module (CLO2 OOP):</strong> Đặt sơ đồ lớp ngắn ngay trên bảng đặc tả để giảng viên thấy rõ cả quan hệ phụ thuộc lẫn chữ ký từng hàm (trong đó <code>dto</code> là <em>Data Transfer Object</em> — đối tượng dữ liệu sạch chỉ gồm các trường đã lọc truyền từ Controller xuống Service):</p>

<pre><code class="language-text">classDiagram
  class AppointmentController {
    +create(req, res)
    +listMine(req, res)
    +cancel(req, res)
  }
  class AppointmentService {
    +bookAppointment(dto)
    +listByPatient(patientId, query)
    +cancelByPatient(id, patientId, reason)
  }
  class SlotGenerator {
    +generateHalfHourSlots(shift, bookedTimes, now)
  }
  class AppError {
    +statusCode: number
    +code: string
    +details: any
  }
  AppointmentController --&gt; AppointmentService : calls
  AppointmentService --&gt; DoctorModel : reads
  AppointmentService --&gt; DoctorScheduleModel : reads
  AppointmentService --&gt; AppointmentModel : creates/reads/updates
  AppointmentService ..&gt; AppError : throws
  AppointmentService ..&gt; SlotGenerator : uses</code></pre>

<table>
<thead>
<tr><th>Module / Class</th><th>Thuộc tầng</th><th>Hàm / Phương thức chính (Signature)</th><th>Phụ thuộc vào</th></tr>
</thead>
<tbody>
<tr><td><code>AppointmentController</code></td><td>Controller</td><td><code>create(req, res)</code>, <code>listMine(req, res)</code>, <code>cancel(req, res)</code></td><td><code>AppointmentService</code></td></tr>
<tr><td><code>AppointmentService</code></td><td>Service</td><td><code>bookAppointment(dto)</code>, <code>listByPatient(patientId, query)</code>, <code>cancelByPatient(id, patientId, reason)</code></td><td><code>DoctorModel</code>, <code>DoctorScheduleModel</code>, <code>AppointmentModel</code>, <code>AppError</code></td></tr>
<tr><td><code>SlotGenerator</code></td><td>Utility (hàm thuần)</td><td><code>generateHalfHourSlots(shift, bookedTimes, now)</code> (không chạm DB — viết unit test siêu nhanh!)</td><td>Không (JS thuần)</td></tr>
<tr><td><code>AppError</code></td><td>Utility (OOP)</td><td><code>class AppError extends Error</code> gồm <code>statusCode</code>, <code>code</code>, <code>details</code> (cài đặt đầy đủ ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>)</td><td><code>Error</code> có sẵn</td></tr>
</tbody>
</table>

<div class="callout ok"><strong>Nên dùng công cụ nào để vẽ sơ đồ SDS trong WDP301?</strong>
<ul>
  <li><strong>Mermaid (khuyên dùng cho <code>docs/sds.md</code> trên GitLab):</strong> Đặt đoạn mã trên vào khối Markdown <code>mermaid</code> — GitLab tự dựng thành hình Sequence và Class Diagram ngay trong repo, dễ soát lịch sử sửa đổi bằng Git, và bạn có thể xem trước hoặc xuất PNG/SVG tại <code>mermaid.live</code>.</li>
  <li><strong>draw.io / diagrams.net (khuyên dùng khi nộp Word <code>.docx</code> trên OneDrive):</strong> Mở <code>app.diagrams.net</code>, bật thư viện hình <strong>UML</strong> (Lifeline, thanh Activation, khung <code>alt</code>, hộp Class), lưu tệp nguồn <code>.drawio</code> trong thư mục GitLab <code>docs/diagrams/</code> rồi xuất ảnh PNG độ phân giải 2&times; dán vào SDS.</li>
</ul></div>

<p><strong>C. Bàn giao sang hợp đồng API:</strong> Trong SDS, bạn liệt kê danh sách endpoint tóm tắt theo từng module (ví dụ <code>POST /api/v1/appointments</code>, <code>GET /api/v1/doctors/:id/slots</code>) rồi dẫn sang tài liệu <strong>Hợp đồng REST API</strong> chi tiết (đủ JSON request/response mẫu, 10 mã HTTP và cách giả lập mock để FE–BE làm song song) — nội dung trọng tâm của <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>.</p>

<h3>7. Quy ước thư mục và đặt tên tệp cho cả nhóm (CQ4.3)</h3>
<p>Ở câu hỏi kiến tạo <strong>CQ4.3</strong>, giảng viên hỏi: <em>"Nhóm tổ chức mã nguồn thành các thư mục/package ra sao, vai trò từng thư mục và quy ước đặt tên là gì?"</em> Kế thừa cấu trúc monorepo từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a> và khung MVC ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-2-mvc-structure">Bài 1.2</a>, đây là cây thư mục chuẩn cho nhóm 3–5 sinh viên WDP301 (phần cấu trúc React chi tiết hơn xem ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Bài 4.2</a>):</p>

<pre><code class="language-text">clinicbook/
├── client/                        # React SPA (tầng View)
│   └── src/
│       ├── api/                   # axios instance, interceptor token, các module gọi API
│       ├── components/common/     # component dùng chung: Pagination.jsx, StatusBadge.jsx, ConfirmModal.jsx
│       ├── layouts/               # PublicLayout.jsx, PatientLayout.jsx, StaffLayout.jsx
│       ├── pages/                 # chia thư mục theo vai trò/màn hình khớp SCR-01..SCR-11
│       └── routes/                # AppRoutes.jsx, ProtectedRoute.jsx
├── server/                        # Express 5 REST API (Controller + Service + Model)
│   └── src/
│       ├── config/                # env.js (kiểm biến môi trường bắt buộc), db.js (kết nối Mongoose)
│       ├── middlewares/           # auth.middleware.js, role.middleware.js, error.middleware.js
│       ├── validators/            # appointment.validator.js, auth.validator.js
│       ├── routes/                # index.js, appointment.routes.js, doctor.routes.js
│       ├── controllers/           # appointment.controller.js, doctor.controller.js
│       ├── services/              # appointment.service.js, doctor.service.js
│       ├── models/                # appointment.model.js, doctor.model.js, user.model.js
│       ├── utils/                 # app-error.js, slot-generator.js
│       ├── app.js                 # khởi tạo &amp; export Express app (KHÔNG listen -&gt; dễ test!)
│       └── server.js              # kết nối MongoDB rồi gọi app.listen(PORT)
└── docs/                          # sds.md, api-contract.md, srs-summary.md</code></pre>

<p><strong>Chia theo tầng (by-layer) hay theo tính năng (by-feature)?</strong> Với đồ án 1 học kỳ WDP301 (khoảng 5–8 thực thể), chia <strong>theo tầng</strong> (<code>routes/</code>, <code>controllers/</code>, <code>services/</code>, <code>models/</code>) giúp giảng viên chấm CLO2 nhìn cái hiểu ngay cấu trúc MVC. Khi đi làm ở công ty với dự án lớn trên 15–20 module, nhiều đội chuyển sang chia <strong>theo tính năng</strong> (<code>modules/appointments/{routes,controller,service,model}.js</code>) để sửa một chức năng không phải nhảy qua 4 thư mục — xem phân tích sâu ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-2-to-chuc-ma-nguon">Khoá Node.js Bài 18.2</a>.</p>

<p>Hãy chốt cứng <strong>Bảng Quy ước Đặt tên (Naming Convention)</strong> này ngay trong SDS trước khi mở nhánh code Iteration 1:</p>

<table>
<thead>
<tr><th>Thành phần</th><th>Quy ước bắt buộc</th><th>Ví dụ ĐÚNG</th><th>Tránh</th></tr>
</thead>
<tbody>
<tr><td>Tệp JS phía backend</td><td><code>kebab-case</code> (chữ thường gạch nối) + hậu tố vai trò</td><td><code>doctor-schedule.service.js</code></td><td><code>DoctorSchedule.js</code>, <code>doc_svc.js</code></td></tr>
<tr><td>Component / Page React</td><td><code>PascalCase</code> (viết hoa đầu mỗi từ)</td><td><code>BookingConfirmPage.jsx</code></td><td><code>bookingpage.jsx</code></td></tr>
<tr><td>Collection MongoDB</td><td>Số nhiều <code>snake_case</code> (ghi rõ bằng tùy chọn <code>collection</code>)</td><td><code>doctor_schedules</code>, <code>appointments</code></td><td>Để Mongoose tự chuyển tên (thành <code>doctorschedules</code>) hoặc lúc số ít lúc số nhiều</td></tr>
<tr><td>Tên Model Mongoose</td><td>Số ít <code>PascalCase</code></td><td><code>mongoose.model('DoctorSchedule', ...)</code></td><td><code>'doctor_schedules'</code></td></tr>
<tr><td>Trường JSON, biến &amp; hàm JS</td><td><code>camelCase</code> (khớp 100% với Bảng Field SRS)</td><td><code>patientPhone</code>, <code>bookAppointment()</code></td><td>API dùng <code>patient_phone</code> còn DB dùng <code>patientPhone</code></td></tr>
<tr><td>Hằng số trạng thái &amp; biến môi trường</td><td><code>UPPER_SNAKE_CASE</code></td><td><code>'CHECKED_IN'</code>, <code>MONGO_URI</code></td><td><code>'checkedIn'</code>, <code>'Checked In'</code></td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lệch chữ hoa/thường tên tệp: chạy êm trên máy mình, chết sập trên GitLab CI hoặc VPS Linux.</strong> macOS (APFS mặc định) và Windows (NTFS) <em>không phân biệt hoa/thường</em>: nếu tên tệp là <code>Appointment.model.js</code> mà Dev B viết <code>import Appointment from '../models/appointment.model.js'</code>, máy cả hai vẫn chạy ngon lành. Đêm trước hôm bảo vệ đẩy lên GitLab CI hoặc deploy sang máy chủ Linux (hệ thống tệp <em>phân biệt hoa/thường</em>), Node sập ngay với lỗi <code>ERR_MODULE_NOT_FOUND</code>! Chốt quy ước toàn bộ tệp backend đều viết chữ thường <code>kebab-case</code> sẽ triệt tiêu hẳn loại lỗi này.</p></div>

<h3>8. Sản phẩm nộp được: Mẫu SDS rút gọn điền sẵn (ClinicBook G03) &amp; Checklist chấm điểm</h3>
<p>Bạn có thể chép mẫu dưới đây (bản Markdown đầy đủ đã lưu sẵn tại <code>chay/wdp301-d2-2-thiet-ke-sds-csdl/mau-sds-clinicbook-g03.md</code>) sang thư mục OneDrive <code>02_SDS/G03_SDS_v1.0_YYYYMMDD.docx</code> hoặc GitLab <code>docs/sds.md</code>, rồi sắp xếp lại đề mục khớp template lớp của bạn:</p>

<pre><code class="language-text"># Software Design Specification (SDS) — ClinicBook (Nhóm G03)
Phiên bản: v1.0 (Chốt Iteration 1) | Tác giả: 3–5 thành viên (vd: Dev A, Dev B, Dev C, Dev D)

## 1. Kiến trúc tổng thể
- Client: React SPA (React-Bootstrap, React Router) -&gt; REST JSON /api/v1/*
- Server: Node.js + Express 5 (Route -&gt; Controller -&gt; Service -&gt; Model)
- Database: MongoDB + Mongoose (5 collection: users, specialties, doctors, doctor_schedules, appointments)

## 2. Quy ước thư mục &amp; Đặt tên (CQ4.3)
- Tệp backend: kebab-case + hậu tố vai trò (*.routes.js, *.controller.js, *.service.js, *.model.js)
- Collection: số nhiều snake_case ghi rõ; trường JSON &amp; JS: camelCase khớp 100% Bảng Field SRS

## 3. Collection MongoDB, Từ điển dữ liệu &amp; Lý do Embed/Reference (CQ3.2)
- users: email (unique), passwordHash (select:false), fullName, phone, role, isLocked
- specialties: name (bắt buộc, 2..100), slug (bắt buộc, unique), description (tối đa 500), isActive (mặc định true)
- doctors: fullName (bắt buộc, 2..100), specialtyId (Ref Specialty), bio (tối đa 1000), roomNumber (bắt buộc), isActive; index { specialtyId: 1, isActive: 1 }
- doctor_schedules: doctorId (Ref Doctor), dayOfWeek (0..6), startTime/endTime (HH:mm), slotMinutes (30), isActive; unique { doctorId: 1, dayOfWeek: 1, startTime: 1 }
- appointments: Ref patientId + doctorId; Embed walkInGuest (1:1) &amp; statusHistory (1:vài, tối đa ~5 mục)
- Partial Unique Index trên (doctorId, slotDate, slotTime) cho trạng thái [PENDING, CONFIRMED] (BR-01)

## 4. Ma trận Màn hình x Collection x CRUD (CQ4.2)
- Đã kiểm tự động bằng script Node: 0 collection mồ côi, 0 collection thiếu thao tác Create/Read.

## 5. Thiết kế chi tiết tính năng lõi: UC-03 Đặt lịch khám (SCR-04)
- Luồng tuần tự (Mermaid có đủ nhánh alt): SCR-04 -&gt; Auth/Role/Validate MW -&gt; AppointmentController -&gt; AppointmentService -&gt; MongoDB
- Mã lỗi: 401 (chưa đăng nhập), 403 (sai role), 404 (bác sĩ tạm ngưng), 409 (BR-01/BR-03), 422 (BR-02/BR-04)</code></pre>

<div class="callout ok"><strong>Checklist giảng viên chấm gì ở tài liệu SDS (On-going 1–3 &amp; Final):</strong>
<ol>
  <li><strong>Khớp tuyệt đối với SRS:</strong> Mã màn hình (<code>SCR-xx</code>), tên trường (field) và mã luật nghiệp vụ (<code>BR-xx</code>) khớp 1-1 với SRS — không tự đổi tên trường giữa chừng.</li>
  <li><strong>Phân lớp MVC sạch (CLO2):</strong> Ranh giới Route, Controller, Service, Model được mô tả rõ trong SDS VÀ được tuân thủ thật trong mã nguồn trên GitLab.</li>
  <li><strong>Thiết kế MongoDB có lý lẽ (CQ3.2):</strong> Giải thích được trong 2 câu vì sao mỗi quan hệ chọn Embed hay Reference, và luật nghiệp vụ nào được bảo vệ bằng Index.</li>
  <li><strong>Ma trận CRUD đầy đủ (CQ4.2):</strong> Đủ mọi màn hình và collection; không có collection mồ côi; không tuỳ tiện xoá cứng dữ liệu cần lịch sử.</li>
  <li><strong>Quy ước thư mục &amp; đặt tên nhất quán (CQ4.3):</strong> Cây thư mục trên GitLab khớp thật với cây vẽ trong SDS.</li>
  <li><strong>Cập nhật sống qua từng iteration:</strong> Có bảng Change Log (<code>v1.0 &rarr; v2.0 &rarr; v3.0 &rarr; v4.0</code>) ghi rõ những gì thêm mới sau mỗi mốc On-going.</li>
</ol></div>

<h3>9. Script Node chạy thật: Sinh ma trận CRUD, bắt collection không ai dùng và kiểm chứng schema Mongoose 9</h3>
<p>Đừng dò bằng mắt bảng Word 11 màn hình &times; 5 collection lúc 2 giờ sáng trước buổi review! Hãy lưu một tệp JSON gọn mô tả màn hình và collection ngay trong repo (<code>clinic-sds-spec.json</code>), rồi để Node.js tự sinh Ma trận CRUD và kiểm toán thiết kế cho cả nhóm.</p>

<p><strong>Định dạng tệp đầu vào — <code>clinic-sds-spec.json</code> (trích JSON hợp lệ: 2/5 collection và 1/11 màn hình; bản đầy đủ ở <code>chay/wdp301-d2-2-thiet-ke-sds-csdl/clinic-sds-spec.json</code>):</strong> Chép đúng cấu trúc JSON này khi tạo <code>my-sds-spec.json</code> cho đề tài của bạn — gồm <code>project</code>, <code>sdsVersion</code>, mảng <code>collections[]</code> và mảng <code>screens[].operations[]</code>:</p>

<pre><code class="language-json">{
  "project": "ClinicBook — Dat lich kham phong kham (Nhom G03)",
  "sdsVersion": "1.0",
  "collections": [
    {
      "name": "users",
      "purpose": "Tai khoan nguoi dung (patient, receptionist, admin) va thong tin xac thuc",
      "keyFields": ["_id", "email", "passwordHash", "fullName", "phone", "role", "isLocked", "createdAt", "updatedAt"]
    },
    {
      "name": "specialties",
      "purpose": "Danh muc chuyen khoa phong kham (Noi tong quat, Nhi, Da lieu...)",
      "keyFields": ["_id", "name", "slug", "description", "isActive", "createdAt", "updatedAt"]
    }
  ],
  "screens": [
    {
      "id": "SCR-01",
      "route": "/",
      "name": "Trang chu &amp; Danh sach bac si",
      "uiOnlyFields": ["searchKeyword", "specialtyFilter", "dateFilter"],
      "operations": [
        { "collection": "specialties", "ops": ["R"], "note": "Tai danh sach chuyen khoa cho bo loc" },
        { "collection": "doctors", "ops": ["R"], "note": "Tim kiem va loc bac si dang hoat dong" }
      ]
    }
  ]
}</code></pre>

<p><strong>Script 1 — Sinh Ma trận CRUD và kiểm toán bản SDS chuẩn của ClinicBook G03:</strong> Dưới đây là toàn văn tệp module kiểm toán thuần (<code>crud-audit.mjs</code> — đầy đủ cả nhánh lỗi nghiêm trọng lẫn nhánh sinh cảnh báo <code>[EMPTY_SCREEN]</code> và <code>[NO_LIFECYCLE_CHANGE]</code>) và tệp chạy CLI (<code>01-sinh-ma-tran-crud.mjs</code> — nhận đường dẫn tệp spec tuỳ chọn qua <code>process.argv[2]</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-2-thiet-ke-sds-csdl/crud-audit.mjs (toàn văn tệp thật)</span>
const VALID_OPS = new Set(['C', 'R', 'U', 'D']);

export function buildCrudMatrix(spec) {
  const collectionNames = spec.collections.map((c) =&gt; c.name);
  const declaredSet = new Set(collectionNames);
  const matrix = {};
  const usage = {};

  for (const col of collectionNames) {
    usage[col] = { C: 0, R: 0, U: 0, D: 0, screens: new Set() };
  }

  for (const screen of spec.screens) {
    matrix[screen.id] = {};
    for (const col of collectionNames) {
      matrix[screen.id][col] = '-';
    }
    for (const entry of screen.operations) {
      if (!declaredSet.has(entry.collection)) continue;
      const normalized = ['C', 'R', 'U', 'D'].filter((op) =&gt; entry.ops.includes(op));
      matrix[screen.id][entry.collection] = normalized.length ? normalized.join('') : '-';
      for (const op of normalized) {
        usage[entry.collection][op] += 1;
        usage[entry.collection].screens.add(screen.id);
      }
    }
  }

  return { collectionNames, matrix, usage };
}

export function auditSdsSchema(spec) {
  const { collectionNames, matrix, usage } = buildCrudMatrix(spec);
  const declaredSet = new Set(collectionNames);
  const errors = [];
  const warnings = [];

  for (const screen of spec.screens) {
    if (!screen.operations || screen.operations.length === 0) {
      warnings.push(&#96;[EMPTY_SCREEN] &#36;{screen.id} (&#36;{screen.name}) khong truy cap collection nao.&#96;);
      continue;
    }
    for (const entry of screen.operations) {
      if (!declaredSet.has(entry.collection)) {
        errors.push(
          &#96;[UNDECLARED_COLLECTION] &#36;{screen.id} (&#36;{screen.route}) tham chieu collection "&#36;{entry.collection}" chua khai bao trong SDS.&#96;
        );
      }
      for (const op of entry.ops) {
        if (!VALID_OPS.has(op)) {
          errors.push(
            &#96;[INVALID_OP] &#36;{screen.id} dung thao tac khong hop le "&#36;{op}" tren "&#36;{entry.collection}".&#96;
          );
        }
      }
    }
  }

  for (const col of collectionNames) {
    const stat = usage[col];
    const total = stat.C + stat.R + stat.U + stat.D;
    if (total === 0) {
      errors.push(
        &#96;[ORPHAN_COLLECTION] Collection "&#36;{col}" duoc thiet ke trong SDS nhung KHONG man hinh nao su dung.&#96;
      );
      continue;
    }
    if (stat.C === 0) {
      errors.push(
        &#96;[NEVER_CREATED] Collection "&#36;{col}" co doc/sua nhung KHONG man hinh nao tao du lieu (C = 0) — can bo sung man tao hoac ghi ro seed script.&#96;
      );
    }
    if (stat.R === 0) {
      errors.push(
        &#96;[WRITE_ONLY] Collection "&#36;{col}" chi co ghi du lieu ma KHONG man hinh nao doc (R = 0).&#96;
      );
    }
    if (stat.U === 0 &amp;&amp; stat.D === 0) {
      warnings.push(
        &#96;[NO_LIFECYCLE_CHANGE] Collection "&#36;{col}" chua co thao tac Update/Delete — hay kiem tra xem co can sua hoac vo hieu hoa khong.&#96;
      );
    }
  }

  return { collectionNames, matrix, usage, errors, warnings };
}

export function formatCrudTable(spec, result) {
  const { collectionNames, matrix } = result;
  const colWidths = collectionNames.map((name) =&gt; Math.max(name.length, 6));
  const idWidth = 8;

  const pad = (text, width) =&gt; String(text).padEnd(width, ' ');
  const header = &#96;&#36;{pad('Screen', idWidth)} | &#36;{collectionNames.map((n, i) =&gt; pad(n, colWidths[i])).join(' | ')}&#96;;
  const sep = &#96;&#36;{'-'.repeat(idWidth)}-+-&#36;{colWidths.map((w) =&gt; '-'.repeat(w)).join('-+-')}&#96;;

  const rows = spec.screens.map((s) =&gt; {
    const cells = collectionNames.map((col, i) =&gt; pad(matrix[s.id][col], colWidths[i]));
    return &#96;&#36;{pad(s.id, idWidth)} | &#36;{cells.join(' | ')}&#96;;
  });

  return [header, sep, ...rows].join('&#92;n');
}</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-2-thiet-ke-sds-csdl/01-sinh-ma-tran-crud.mjs — nhận đường dẫn spec qua process.argv[2]</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditSdsSchema, formatCrudTable } from './crud-audit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const specPath = process.argv[2]
  ? path.resolve(process.cwd(), process.argv[2])
  : path.join(__dirname, 'clinic-sds-spec.json');
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));

const result = auditSdsSchema(spec);

console.log(&#96;=== MA TRAN CRUD (CQ4.2) — &#36;{spec.project} (SDS v&#36;{spec.sdsVersion}) ===&#96;);
console.log(formatCrudTable(spec, result));
console.log('&#92;n=== TONG HOP SU DUNG TUNG COLLECTION (CQ3.2) ===');
for (const col of result.collectionNames) {
  const s = result.usage[col];
  console.log(
    &#96;- &#36;{col.padEnd(17, ' ')} | C:&#36;{s.C} R:&#36;{s.R} U:&#36;{s.U} D:&#36;{s.D} | dung o &#36;{s.screens.size} man: &#36;{[...s.screens].join(', ')}&#96;
  );
}

console.log('&#92;n=== KET QUA KIEM TOAN THIET KE ===');
console.log(&#96;Tong so loi nghiem trong : &#36;{result.errors.length}&#96;);
console.log(&#96;Tong so canh bao         : &#36;{result.warnings.length}&#96;);
console.log(result.errors.length === 0 ? 'TRANG THAI: DAT — moi collection deu co chu trinh CRUD hop le.' : 'TRANG THAI: CAN SUA');</code></pre>

<p>Chạy <code>node chay/wdp301-d2-2-thiet-ke-sds-csdl/01-sinh-ma-tran-crud.mjs</code> — kết quả chạy thật:</p>

<div class="out">=== MA TRAN CRUD (CQ4.2) — ClinicBook — Dat lich kham phong kham (Nhom G03) (SDS v1.0) ===
Screen   | users  | specialties | doctors | doctor_schedules | appointments
---------+--------+-------------+---------+------------------+-------------
SCR-01   | -      | R           | R       | -                | -
SCR-02   | -      | R           | R       | R                | R
SCR-03   | CR     | -           | -       | -                | -
SCR-04   | -      | -           | R       | R                | CR
SCR-05   | -      | -           | R       | -                | R
SCR-06   | -      | -           | R       | -                | RU
SCR-07   | R      | -           | R       | -                | CR
SCR-08   | -      | -           | -       | -                | RU
SCR-09   | -      | CRUD        | CRUD    | -                | -
SCR-10   | -      | -           | R       | CRUD             | -
SCR-11   | CRUD   | -           | -       | -                | -

=== TONG HOP SU DUNG TUNG COLLECTION (CQ3.2) ===
- users             | C:2 R:3 U:1 D:1 | dung o 3 man: SCR-03, SCR-07, SCR-11
- specialties       | C:1 R:3 U:1 D:1 | dung o 3 man: SCR-01, SCR-02, SCR-09
- doctors           | C:1 R:8 U:1 D:1 | dung o 8 man: SCR-01, SCR-02, SCR-04, SCR-05, SCR-06, SCR-07, SCR-09, SCR-10
- doctor_schedules  | C:1 R:3 U:1 D:1 | dung o 3 man: SCR-02, SCR-04, SCR-10
- appointments      | C:2 R:6 U:2 D:0 | dung o 6 man: SCR-02, SCR-04, SCR-05, SCR-06, SCR-07, SCR-08

=== KET QUA KIEM TOAN THIET KE ===
Tong so loi nghiem trong : 0
Tong so canh bao         : 0
TRANG THAI: DAT — moi collection deu co chu trinh CRUD hop le.</div>

<p><strong>Script 2 — Bắt 3 lỗi kinh điển trên bản nháp SDS VÀ kiểm chứng schema Mongoose 9 không cần bật MongoDB server:</strong> Lưu ý Phần B dùng <code>await doc.validate()</code> (cách chuẩn ở Mongoose 9 thay cho <code>validateSync()</code> đã cũ) và soi đúng bộ lọc + tùy chọn truy vấn của <code>SCR-05</code> bằng <code>query.getFilter()</code> và <code>query.getOptions()</code> mà không cần kết nối DB thật. <strong>Nguyên tắc bảo mật:</strong> với màn hình cá nhân như <code>SCR-05 Lịch hẹn của tôi</code>, <em>luôn lọc theo chủ sở hữu</em> (<code>patientId</code> lấy từ <code>req.user.id</code> sau middleware <code>requireAuth</code>, tuyệt đối không bỏ sót và không tin <code>patientId</code> client gửi lên) — nếu quên sẽ dính lỗ hổng IDOR làm lộ lịch khám của mọi bệnh nhân (xem sâu ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-2-thiet-ke-sds-csdl/02-kiem-collection-thua-va-sai-schema.mjs (trích đoạn chính)</span>
import mongoose from 'mongoose';
import { auditSdsSchema } from './crud-audit.mjs';

<span class="tok-comment">// Phần A: giả lập 3 lỗi thiết kế sinh viên hay mắc vào bản nháp SDS</span>
const buggySpec = structuredClone(baseSpec);
buggySpec.collections.push(
  { name: 'notifications', purpose: 'Collection thừa — không màn hình nào dùng', keyFields: ['_id', 'userId', 'body'] },
  { name: 'audit_logs', purpose: 'Chỉ có đọc, quên màn hình ghi log', keyFields: ['_id', 'action', 'createdAt'] }
);
buggySpec.screens[3].operations.push({ collection: 'doctor_slots', ops: ['U'], note: 'Ghi nhầm tên collection' });
buggySpec.screens[10].operations.push({ collection: 'audit_logs', ops: ['R'], note: 'Đọc mà không ai tạo' });

const audit = auditSdsSchema(buggySpec);

<span class="tok-comment">// Phần B: kiểm chứng schema Appointment suy ra từ SCR-04 bằng Mongoose 9 (không cần server DB)</span>
const validDoc = new Appointment({
  patientId: new mongoose.Types.ObjectId(),
  doctorId: new mongoose.Types.ObjectId(),
  slotDate: '2026-12-20',
  slotTime: '09:30',
  patientPhone: '0912345678',
  symptomNote: 'Ho khan va dau hong 2 ngay',
  statusHistory: [{ status: 'PENDING', note: 'Benh nhan dat tren web' }]
});
await validDoc.validate();

const invalidDoc = new Appointment({
  patientId: new mongoose.Types.ObjectId(),
  doctorId: new mongoose.Types.ObjectId(),
  slotDate: '20-12-2026',      <span class="tok-comment">// sai định dạng YYYY-MM-DD</span>
  slotTime: '09:15',           <span class="tok-comment">// không phải khung 30 phút</span>
  patientPhone: '12345',       <span class="tok-comment">// sai định dạng SĐT</span>
  symptomNote: 'Ho',           <span class="tok-comment">// ngắn hơn 5 ký tự</span>
  status: 'VIP_PRIORITY'       <span class="tok-comment">// nằm ngoài enum cho phép</span>
});
try {
  await invalidDoc.validate();
} catch (err) {
  console.log(Object.keys(err.errors).sort().join(', ')); <span class="tok-comment">// bắt trọn 5 trường sai</span>
}

<span class="tok-comment">// Luôn lọc theo chủ sở hữu (patientId lấy từ req.user.id) để chống IDOR trên SCR-05</span>
const patientId = new mongoose.Types.ObjectId('65f000000000000000000001');
const query = Appointment.find({ patientId, status: 'PENDING' })
  .select('doctorId slotDate slotTime status')
  .sort({ slotDate: 1, slotTime: 1 })
  .skip(0)
  .limit(10);
console.log(JSON.stringify(query.getFilter()), JSON.stringify(query.getOptions()));</code></pre>

<p>Chạy <code>node chay/wdp301-d2-2-thiet-ke-sds-csdl/02-kiem-collection-thua-va-sai-schema.mjs</code> — kết quả chạy thật:</p>

<div class="out">=== PHAN A: KIEM TOAN BAN NHAP SDS CO LOI ===
LOI: [UNDECLARED_COLLECTION] SCR-04 (/book/:doctorId) tham chieu collection "doctor_slots" chua khai bao trong SDS.
LOI: [ORPHAN_COLLECTION] Collection "notifications" duoc thiet ke trong SDS nhung KHONG man hinh nao su dung.
LOI: [NEVER_CREATED] Collection "audit_logs" co doc/sua nhung KHONG man hinh nao tao du lieu (C = 0) — can bo sung man tao hoac ghi ro seed script.
Tong ket ban nhap: 3 loi can sua truoc khi code.

=== PHAN B: KIEM CHUNG SCHEMA MONGOOSE SUY RA TU SCR-04 ===
1. Ban ghi hop le -&gt; PASS (status mac dinh: PENDING, so muc statusHistory nhung: 1)
2. Ban ghi sai -&gt; BI CHAN boi Mongoose (5 truong loi): patientPhone, slotDate, slotTime, status, symptomNote
3. Truy van SCR-05 filter : {"patientId":"65f000000000000000000001","status":"PENDING"}
4. Truy van SCR-05 options: {"sort":{"slotDate":1,"slotTime":1},"skip":0,"limit":10}</div>

<p>Nhìn giá trị thực tế của bước này: ngay cả trước khi mở MongoDB Atlas hay viết route Express đầu tiên, bạn đã chứng minh bằng máy rằng không có collection nào bị vẽ thừa, bắt gọn lỗi gõ nhầm tên collection, và kiểm nghiệm đủ 5 ràng buộc dữ liệu của <code>SCR-04</code> ngay trên Mongoose 9 thật!</p>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Trong các buổi On-going Assessment 45 phút và Thuyết trình cuối kỳ, giảng viên rất hay xoáy vào <strong>CLO2</strong> và 3 câu kiến tạo <strong>CQ3.2</strong>, <strong>CQ4.2</strong>, <strong>CQ4.3</strong>. Hãy luyện trả lời gọn, chắc 4 câu sau:</p>

<ol>
  <li><strong>Câu 1 (CQ3.2): "Làm sao nhóm chọn ra đúng 5 collection MongoDB này, và vì sao lại tham chiếu <code>appointments</code> thay vì nhúng thẳng vào <code>doctors</code>?"</strong>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Nhóm em suy ra 5 collection trực tiếp từ 11 màn hình trong SRS sau khi lọc bỏ các trường chỉ dùng trên giao diện như <code>searchKeyword</code> hay <code>confirmPassword</code>. Em dùng tham chiếu <code>doctorId</code> trong <code>appointments</code> vì một bác sĩ có thể có hàng nghìn lịch hẹn qua nhiều năm — nhúng vào <code>doctors</code> sẽ tạo mảng phình vô hạn chạm giới hạn BSON 16 MB của MongoDB và làm màn <code>SCR-05 Lịch hẹn của tôi</code> truy vấn chậm. Ngược lại, em nhúng <code>statusHistory</code> vào từng lịch hẹn vì vòng đời chỉ khoảng 5 trạng thái và luôn đọc kèm trang chi tiết."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Tại MongoDB linh hoạt nên nhóm em chia 5 bảng, còn em tham chiếu vì môn DBI202 thầy dạy dùng khoá ngoại."</li>
      <li><strong>Vì sao:</strong> Câu tốt chứng minh rõ năng lực suy CSDL từ UI (CLO2) và hiểu đúng bản chất NoSQL chứ không làm theo quán tính SQL.</li>
    </ul>
  </li>
  <li><strong>Câu 2 (CLO2): "Tại sao nhóm tách riêng thư mục <code>services/</code> mà không gọi Mongoose thẳng trong <code>controllers/</code> cho nhanh?"</strong>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Controller chỉ làm việc dịch HTTP: đọc <code>req.validatedBody</code>/<code>req.user</code> và gửi status code. Service giữ toàn bộ luật nghiệp vụ như giới hạn 3 lịch đang mở (<code>BR-03</code>) mà không phụ thuộc <code>req/res</code>. Nhờ đó, cả luồng bệnh nhân tự đặt (<code>SCR-04</code>) và lễ tân đặt tại quầy (<code>SCR-07</code>) tái dùng chung một logic, đồng thời em viết unit test chạy trực tiếp bằng Node mà không cần bật HTTP."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Vì xem mẫu trên mạng thấy có thư mục <code>services/</code> nên nhóm em tạo cho đẹp."</li>
      <li><strong>Vì sao:</strong> Giảng viên phát hiện ngay nhóm nào chép khung máy móc; nói rõ lợi ích tái dùng và khả năng test mới chứng minh hiểu thật.</li>
    </ul>
  </li>
  <li><strong>Câu 3 (CQ4.2): "Nhìn Ma trận CRUD của nhóm, sao <code>appointments</code> có <code>D = 0</code> (không có Delete) còn <code>doctors</code> lại có đủ CRUD?"</strong>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Lịch hẹn là hồ sơ vận hành phòng khám gắn với lịch sử bệnh nhân và báo cáo hàng đợi. Khi bệnh nhân huỷ lịch ở <code>SCR-06</code>, hệ thống thực hiện <code>Update</code> chuyển <code>status = 'CANCELLED'</code> và ghi thêm một mục vào <code>statusHistory</code>; khung giờ lập tức được mở lại nhờ Partial Unique Index (<code>BR-06</code>) mà không mất dấu vết lịch sử."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "À nhóm em quên làm nút Xoá lịch hẹn, tối nay về em bổ sung <code>DELETE</code> ngay ạ."</li>
      <li><strong>Vì sao:</strong> Hiểu khác biệt giữa đổi trạng thái nghiệp vụ (soft-state) với xoá cứng thể hiện tư duy làm sản phẩm thật.</li>
    </ul>
  </li>
  <li><strong>Câu 4 (CQ4.3): "Nhóm 3–5 người cùng code backend thì tránh xung đột và loạn tên tệp bằng cách nào?"</strong>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Nhóm em chốt sẵn cây thư mục và bảng quy ước đặt tên trong SDS từ đầu Iteration 1: mọi tệp backend đều dùng chữ thường <code>kebab-case</code> kèm hậu tố vai trò (<code>*.routes.js</code>, <code>*.controller.js</code>, <code>*.service.js</code>, <code>*.model.js</code>), tránh luôn lỗi hoa/thường khi chạy trên Linux. Nhóm chia quyền sở hữu theo lát dọc khớp sĩ số 3–5 người của FLM: với nhóm 3 người, mỗi người ôm 1 lát dọc (<code>Auth/Users</code>, <code>Doctors/Schedules</code>, <code>Appointments</code>); khi nhóm có 4–5 người, tách <code>Appointments</code> thành 2 lát độc lập (<code>Đặt lịch &amp; Lịch hẹn của tôi</code> và <code>Hàng đợi Lễ tân &amp; Check-in</code>) còn bạn thứ 5 phụ trách <code>Danh mục Admin &amp; UI dùng chung/Kiểm thử tích hợp</code>. Mọi thay đổi đều gộp qua Merge Request trên GitLab."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Tụi em nhắn tin trên Zalo báo nhau trước khi push lên main ạ."</li>
      <li><strong>Vì sao:</strong> Quy ước cụ thể + cách chia lát dọc khớp sĩ số 3–5 người chứng minh kỷ luật làm việc nhóm thực chất (CLO4).</li>
    </ul>
  </li>
</ol>

<div class="callout warn"><strong>Câu hỏi trắc nghiệm tình huống nhanh:</strong> Khi rà soát SDS trước Iteration 1, nhóm bạn thấy màn <code>SCR-02</code> cần hiển thị điểm đánh giá trung bình của bác sĩ (vd <code>4.8 / 5 từ 120 lượt đánh giá</code>) kèm danh sách toàn bộ nhận xét của bệnh nhân. Một bạn đề xuất nhúng mảng <code>reviews: [...]</code> thẳng vào tài liệu <code>doctors</code>. Phương án thiết kế MongoDB nào hợp lý nhất?<br>
<strong>A.</strong> Nhúng toàn bộ nhận xét vào <code>doctors</code> vì chúng cùng hiện ở <code>SCR-02</code>.<br>
<strong>B.</strong> Tách nhận xét sang collection riêng <code>reviews</code> tham chiếu <code>doctorId</code> (tránh mảng tăng vô hạn), đồng thời chỉ lưu thêm 2 trường tóm tắt nhỏ (<code>ratingAvg</code>, <code>ratingCount</code>) trong <code>doctors</code> để thẻ bác sĩ trên <code>SCR-01</code> hiển thị nhanh.<br>
<strong>C.</strong> Lưu nhận xét vào trong collection <code>users</code> thay vì <code>doctors</code>.<br>
<strong>Đáp án: B.</strong> Số lượt nhận xét tăng vô hạn theo thời gian nên phải tách collection tham chiếu; còn lưu kèm hai con số tóm tắt nhỏ trên <code>doctors</code> giúp trang chủ không phải quét toàn bộ collection <code>reviews</code> mỗi lần tải danh sách!</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Design Doc / RFC ở các công ty sản phẩm (Product):</strong> Trước khi code một module lớn, kỹ sư viết tài liệu thiết kế ngắn 2–5 trang gọi là <strong>RFC (Request for Comments — tài liệu xin góp ý kỹ thuật</strong>, xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-3-rfc">Agile Teamwork Bài 5.3</a>) và lưu các quyết định quan trọng thành <strong>ADR (Architecture Decision Record — biên bản quyết định kiến trúc</strong>, xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Bài 5.2</a>) để giải thích <em>vì sao</em> chọn Reference thay vì Embed, tránh người vào sau sửa ngược lại.</li>
  <li><strong>BD / DD (Basic Design / Detailed Design) khi đi OJT ở FPT Software:</strong> Ở các dự án gia công phần mềm (đặc biệt khách hàng Nhật), bộ SDS của bạn được tách làm hai tầng: <strong>Basic Design (BD — Thiết kế cơ bản)</strong> gồm luồng màn hình, thiết kế bảng CSDL, ma trận CRUD; và <strong>Detailed Design (DD — Thiết kế chi tiết)</strong> gồm luồng xử lý từng hàm, luật kiểm dữ liệu, mã lỗi — thường quản lý trên bộ tệp Excel chuẩn (xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-3-tai-lieu-bd-dd">Agile Teamwork Bài 9.3</a>). Làm quen với Ma trận CRUD và suy CSDL từ UI ngay từ WDP301 sẽ giúp bạn đỡ bỡ ngỡ rất nhiều khi bước vào kỳ OJT.</li>
  <li><strong>Ghi chú từ dự án thật cuongthai.com:</strong> <div class="note-ct">Trên chính <strong>cuongthai.com</strong> (frontend Next.js, backend Node.js + Express + TypeScript, PostgreSQL qua Prisma, theo dõi đầu việc trên <strong>CT Work</strong>), mọi module backend đều tách rạch ròi tầng tiếp nhận HTTP với tầng xử lý nghiệp vụ và mô hình dữ liệu, đồng thời giữ thống nhất một tên trường xuyên suốt từ lược đồ CSDL tới giao diện React. Dù nhóm gọn, chính kỷ luật này ngăn lỗi âm thầm mỗi khi mở rộng tính năng mới.</div></li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Hãy kể cách bạn thiết kế CSDL cho đồ án web ở trường. Vì sao dùng MongoDB và khi nào bạn chọn Embed thay vì Reference?"</strong>
    <p><em>Cách trả lời mẫu:</em> "Trong đồ án MERN ClinicBook môn WDP301, em suy ra 5 collection trực tiếp từ 11 màn hình giao diện và kiểm độ phủ bằng ma trận Màn hình &times; Collection CRUD. Với quan hệ 1-nhiều tăng vô hạn như <code>doctors &rarr; appointments</code>, em dùng Reference (<code>doctorId</code>) kết hợp Partial Unique Index để chống đặt trùng khung giờ khi nhiều request tới cùng lúc. Với dữ liệu nhỏ bị chặn luôn đọc cùng nhau như <code>statusHistory</code> (~5 mục), em chọn Embed để trang chi tiết chỉ cần 1 truy vấn."</p>
  </li>
  <li><strong>"Kể về một lần kiến trúc hoặc thiết kế không đồng nhất làm chậm nhóm bạn, và bạn xử lý thế nào?" (Khung STAR cho phỏng vấn OJT)</strong>
    <p><em>Cách trả lời mẫu (STAR):</em> <strong>Situation (Bối cảnh):</strong> Đầu Iteration 1, hai bạn backend đặt tên trường khác nhau và viết truy vấn Mongoose thẳng trong route Express. <strong>Task (Nhiệm vụ):</strong> Với vai trò phụ trách kỹ thuật backend, em cần thống nhất cấu trúc trước mốc On-going Assessment 1. <strong>Action (Hành động):</strong> Em chuẩn hoá quy tắc 4 tầng (<code>route &rarr; controller &rarr; service &rarr; model</code>), chốt ma trận CRUD cùng bảng đặt tên <code>kebab-case</code> trong SDS, và viết một script Node tự động kiểm phát hiện collection thừa hoặc lệch tên. <strong>Result (Kết quả):</strong> Lỗi ghép nối FE–BE giảm rõ rệt, luật nghiệp vụ viết được unit test độc lập và nhóm qua buổi review suôn sẻ.</p>
  </li>
  <li><strong>"Chuyện gì xảy ra nếu hai người bấm đặt đúng một khung giờ vào cùng một mili-giây trên Node.js + MongoDB?"</strong>
    <p><em>Cách trả lời mẫu:</em> "Vì Node.js xử lý bất đồng bộ nhiều request song song, nếu chỉ kiểm tra <code>findOne</code> rồi mới gọi <code>create</code> sẽ dính Race Condition khiến cả hai cùng tạo thành công. Cách xử lý chuẩn là đặt ràng buộc duy nhất ở tầng CSDL bằng Partial Unique Index trên <code>(doctorId, slotDate, slotTime)</code> cho các trạng thái đang mở và bắt mã lỗi <code>E11000</code> ở tầng service để trả HTTP <code>409 Conflict</code>."</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chép và chạy thử bộ script kiểm toán:</strong> Trên máy bạn (Node 22+, VS Code), tạo thư mục <code>sds-audit-practice/</code>, chạy <code>npm init -y</code>, thêm <code>"type": "module"</code> vào <code>package.json</code>, rồi chép <code>crud-audit.mjs</code>, <code>clinic-sds-spec.json</code> và <code>01-sinh-ma-tran-crud.mjs</code> của bài này. Chạy <code>node 01-sinh-ma-tran-crud.mjs</code> để thấy bảng ma trận và báo cáo 0 lỗi.</li>
    <li><strong>Áp vào đề tài dự án xuyên suốt của bạn (đã chọn ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a>):</strong> Dựa đúng định dạng <code>clinic-sds-spec.json</code> đã in ở Mục 9, tạo tệp <code>my-sds-spec.json</code> khai báo các màn hình thật (<code>SCR-01..</code>) và các collection MongoDB suy ra từ SRS của bạn.</li>
    <li><strong>Kiểm toán tự động thiết kế của chính mình:</strong> Chạy thẳng lệnh <code>node 01-sinh-ma-tran-crud.mjs my-sds-spec.json</code> (script nhận đường dẫn tệp qua <code>process.argv[2]</code>). Sửa toàn bộ lỗi <code>[ORPHAN_COLLECTION]</code>, <code>[NEVER_CREATED]</code> hoặc <code>[UNDECLARED_COLLECTION]</code> cho tới khi in ra <code>TRANG THAI: DAT</code>.</li>
    <li><strong>Cách làm theo nhóm vs. tự học một mình:</strong>
      <ul>
        <li><em>Làm cùng nhóm (3–5 thành viên, theo FLM):</em> Chia các màn hình thành 3–5 lát dọc (nhóm 3 người: Auth/Users, Danh mục/Lịch trực, Giao dịch lõi; nhóm 5 người: tách Giao dịch lõi thành luồng Khách hàng vs. Nhân viên và giao mục Quản trị + Kiểm thử tích hợp cho thành viên thứ 5). Mỗi người tự điền các dòng CRUD thuộc lát mình phụ trách, rồi trưởng nhóm chạy script kiểm toán trong buổi họp 15 phút và dán bảng kết quả vào OneDrive <code>02_SDS/</code>.</li>
        <li><em>Tự học một mình (theo quy trình <a href="/courses/du-an-mot-minh-5-vai">Dự án một mình 5 vai</a>):</em> Đóng vai <strong>Kiến trúc sư (Architect)</strong> viết <code>my-sds-spec.json</code> và bảng giải thích Embed/Reference, sau đó đổi sang vai <strong>Người rà soát (Reviewer)</strong> cố tình thêm 1 collection thừa và xác nhận script bắt đúng lỗi.</li>
      </ul>
    </li>
    <li><strong>Thử kiểm Mongoose không cần server (nâng cao):</strong> Cài <code>npm i mongoose</code> và viết một tệp 20 dòng dùng <code>await doc.validate()</code> để thử 1 bản ghi hợp lệ và 1 bản ghi sai cho collection chính của đề tài bạn trước khi nối MongoDB Atlas.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Chạy script trên <code>my-sds-spec.json</code> in ra đủ Ma trận Màn hình &times; Collection với dòng <code>Tong so loi nghiem trong : 0</code>, và bạn đã lưu xong bản nháp <code>docs/sds.md</code> gồm kiến trúc 4 tầng, giải thích Embed vs Reference và bảng quy ước đặt tên.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SDS (Đặc tả thiết kế phần mềm)</span><span class="v">Bản vẽ kỹ thuật mô tả CÁCH nhóm xây hệ thống: kiến trúc, phân lớp module, schema CSDL, ma trận CRUD và luồng chi tiết chức năng.</span></div>
  <div class="kv"><span class="k">Layered Architecture (Kiến trúc phân lớp)</span><span class="v">Tách backend thành các tầng rạch ròi (Route &rarr; Controller &rarr; Service &rarr; Model) để HTTP, luật nghiệp vụ và CSDL không trộn vào nhau.</span></div>
  <div class="kv"><span class="k">Fat Controller (Controller béo phì)</span><span class="v">Lỗi thiết kế nhồi toàn bộ luật nghiệp vụ và truy vấn DB thẳng vào hàm route/controller, làm mất khả năng tái dùng và khó viết test.</span></div>
  <div class="kv"><span class="k">Embed (Nhúng tài liệu con)</span><span class="v">Lưu dữ liệu liên quan trực tiếp bên trong tài liệu cha MongoDB — tối ưu cho dữ liệu 1-1 hoặc 1-vài nhỏ, kích thước bị chặn và luôn đọc cùng nhau.</span></div>
  <div class="kv"><span class="k">Reference (Tham chiếu bằng ObjectId)</span><span class="v">Lưu <code>_id</code> của tài liệu ở collection khác để liên kết — bắt buộc với quan hệ 1-nhiều tăng vô hạn hoặc dữ liệu sửa độc lập.</span></div>
  <div class="kv"><span class="k">CRUD Matrix (Ma trận CRUD — CQ4.2)</span><span class="v">Bảng giao giữa danh sách màn hình và danh sách collection cùng thao tác C/R/U/D giúp lộ ngay API thiếu hoặc collection thừa.</span></div>
  <div class="kv"><span class="k">Orphan Collection (Collection mồ côi)</span><span class="v">Collection được vẽ ra trong SDS nhưng không có bất kỳ màn hình nào tạo, đọc, sửa hay xoá.</span></div>
  <div class="kv"><span class="k">Partial Unique Index (Chỉ mục duy nhất từng phần)</span><span class="v">Chỉ mục MongoDB chỉ áp tính duy nhất cho tài liệu thoả điều kiện lọc (vd lịch đang mở), giúp chống đặt trùng mà vẫn mở lại được lịch đã huỷ.</span></div>
  <div class="kv"><span class="k">Sequence Diagram (Sơ đồ tuần tự)</span><span class="v">Mô tả từng bước gọi nhau theo thứ tự thời gian từ UI qua middleware, controller, service tới CSDL cho cả nhánh thành công và nhánh lỗi.</span></div>
  <div class="kv"><span class="k">Mass Assignment (Gán hàng loạt trái phép)</span><span class="v">Lỗ hổng truyền thẳng <code>req.body</code> chưa lọc vào Model khiến kẻ xấu tự chèn trường nhạy cảm như <code>role: 'admin'</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>SDS</strong> biến cái <em>CÁI GÌ</em> của SRS thành bản thiết kế <em>NHƯ THẾ NÀO</em> cho cả nhóm: kiến trúc tổng thể, phân lớp module, schema MongoDB, ma trận CRUD, thiết kế tuần tự/lớp và quy ước đặt tên.</li>
  <li>Để đạt chuẩn <strong>CLO2</strong> trong MERN, giữ kỷ luật <code>Route &rarr; Controller &rarr; Service &rarr; Model</code>: controller chỉ dịch HTTP, service giữ luật nghiệp vụ không chạm <code>req/res</code>, model quản lý schema và index.</li>
  <li>Suy ra collection MongoDB trực tiếp từ các màn hình SRS (<strong>CQ3.2</strong>) bằng cách lọc bỏ field UI/tính toán, gom field lưu trữ thành thực thể và ánh xạ luật nghiệp vụ (<code>BR-01</code>) thành Index thật.</li>
  <li>Dùng <strong>Embed</strong> cho dữ liệu nhỏ, bị chặn, đọc cùng nhau (<code>statusHistory</code>) và <strong>Reference</strong> cho quan hệ 1-nhiều tăng vô hạn (<code>doctors &rarr; appointments</code>) để không đụng trần 16 MB BSON của MongoDB.</li>
  <li>Luôn dựng và kiểm toán tự động <strong>Ma trận Màn hình &times; Collection CRUD (CQ4.2)</strong> bằng script Node.js để phát hiện collection mồ côi, collection thiếu thao tác Create hoặc gõ nhầm tên trước khi viết code.</li>
  <li>Chốt cây thư mục và quy ước đặt tên tệp backend chữ thường <code>kebab-case</code> (<strong>CQ4.3</strong>) ngay từ đầu để tránh loạn merge và lỗi phân biệt hoa/thường trên Linux; bước tiếp theo là chốt hợp đồng REST API ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>.</li>
</ul>

<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">MongoDB Official Documentation — Mô hình dữ liệu &amp; Giới hạn BSON</span><span class="lc-sub">Tài liệu chính thức về thiết kế schema MongoDB, chọn Embed vs Reference, Partial Unique Index và trần tài liệu 16 MB.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Mongoose Official Docs — Schema, Validation &amp; Truy vấn</span><span class="lc-sub">Hướng dẫn chính thức về kiểu Schema, tài liệu con (subdocument), ẩn trường bằng select:false, chạy doc.validate() và tạo Index.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Express Official Documentation — Router &amp; Middleware</span><span class="lc-sub">Tài liệu chính thức về tách Express Router theo module, chuỗi middleware và cơ chế xử lý lỗi bất đồng bộ trong Express 5.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Checklist bảo mật giúp phòng lỗ hổng Mass Assignment, lộ dữ liệu thừa và kiểm tra đầu vào chặt chẽ ngay từ tầng thiết kế API/Schema.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — Designing REST API contracts: resources, status codes, validation & one error format|||2.3 — Thiết kế hợp đồng REST API: resource, status code, validate & một định dạng lỗi",
      slug: "wdp301-d2-3-thiet-ke-rest-api",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Thiết kế hợp đồng REST API thống nhất cho nhóm MERN: đặt URL tài nguyên, chọn đúng 10 status code, validate phía server, error handler Express 5 và làm song song FE–BE.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 2 · Lesson 2.3 · Iteration 1 — Backend API Design (FLM Sessions 7–16 · CLO2, CLO3)</span>
<h2>Freeze the API contract first, or spend the night before review rewriting both ends</h2>
<p class="lead">A single-developer CRUD app works even if every route invents its own URL style and JSON shape. A 5-person WDP301 team breaks apart immediately without one shared <strong>API contract</strong>. This lesson teaches you how to design RESTful resources, choose all 10 essential HTTP status codes accurately, enforce server-side validation with a single error format in Express 5, and let frontend and backend teammates code in parallel using mocks.</p>

<div class="callout ok"><strong>Where this fits in the WDP301 syllabus (FLM):</strong> This lesson corresponds to <strong>Sessions 7–16</strong> (Iteration 1, Construction phase: requirements clarification, software design, coding, self-testing, and integration). It builds directly toward <strong>CLO2</strong> (consistent module and MVC design), <strong>CLO3</strong> (building a reliable Express backend), and prepares you to answer constructive questions <strong>CQ4.2</strong> (which data operations each screen performs) and <strong>CQ4.3</strong> (team module organization and naming conventions).</div>

<p>You already learned basic Express routing and Mongoose CRUD in <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> and reviewed the layered structure in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Lesson 2.1</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2 (SDS &amp; MongoDB schema)</a>. If you want to study REST theory and schema libraries like Zod in full depth from zero, see <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-1-tai-nguyen-phuong-thuc">Node.js Course Lesson 6.1</a> through <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-5-hop-dong-api">Lesson 6.5</a> and the <a href="/courses/api-design">API &amp; System Design</a> course. Here, we focus squarely on what makes a <strong>team project</strong> survive On-going Assessments and OJT.</p>

<h3>Why teams crash without an API contract</h3>
<p>Think of an <strong>API contract</strong> like a three-prong electrical outlet specification agreed upon before two factories start building. Factory A builds the wall sockets (backend); Factory B builds the power plugs (frontend). If both sides agree on exact pin spacing, voltage, and safety rules on Day 1, they can work in separate buildings all week and the plug clicks straight into the socket on Friday.</p>
<p>Now imagine what happens in a typical student team that skips the contract at the start of Iteration 1. Dev A writes <code>GET /api/getAllAppointments</code> returning a raw array <code>[...]</code>. Dev B writes <code>POST /api/appointment/add</code> returning <code>{ ok: true, item: {...} }</code>. Dev C writes <code>DELETE /api/deleteDoctor</code> returning HTTP <code>200</code> with <code>{ err: "not found" }</code>. Two nights before the Iteration 1 review / On-going Assessment (typically 45 minutes per team under the FLM syllabus), the React teammate connects the screens and discovers every endpoint has a different URL naming convention, a different wrapper object, and a different error structure. Half the UI breaks, nobody sleeps, and the lecturer spots the chaos within two minutes of live demo.</p>
<div class="note-ct">On <strong>cuongthai.com</strong>, the Next.js frontend and Express + TypeScript backend share one predictable response and validation error shape across modules. Even when one developer wears both hats, a single contract prevents silent UI bugs when a form submission fails.</div>

<h3>1. Resources, plural URLs, HTTP verbs, and idempotency</h3>
<p>In REST (Representational State Transfer), URLs identify <strong>resources</strong> (things — nouns), and HTTP methods express <strong>actions</strong> (verbs). Putting verbs into URLs duplicates what HTTP already provides and creates endless naming debates inside a team (<code>/createOrder</code> vs <code>/addOrder</code> vs <code>/newOrder</code>).</p>

<table>
<thead>
<tr><th>Design rule</th><th>Weak (avoid in team projects)</th><th>Clean REST contract</th><th>Why it matters for the team</th></tr>
</thead>
<tbody>
<tr><td>Plural noun collections</td><td><code>/api/v1/appointment</code></td><td><code>/api/v1/appointments</code></td><td>Consistent rule: collection is always plural; one item appends <code>/:id</code>.</td></tr>
<tr><td>Verbs live in HTTP method</td><td><code>POST /api/v1/deleteAppointment</code></td><td><code>DELETE /api/v1/appointments/:id</code></td><td>Any teammate or tool immediately knows the intent without reading controller code.</td></tr>
<tr><td>Nested sub-resource (max 2 levels)</td><td><code>/api/v1/getSlotsByDoctor?doc=12</code></td><td><code>GET /api/v1/doctors/doc-12/slots</code></td><td>Expresses clear ownership while keeping URLs short and readable.</td></tr>
<tr><td>Lowercase kebab-case</td><td><code>/api/v1/medicalRecords</code></td><td><code>/api/v1/medical-records</code></td><td>Avoids case-sensitivity bugs between macOS, Windows, and Linux reverse proxies.</td></tr>
<tr><td>State transition action</td><td><code>POST /api/v1/appointments/apt-1</code></td><td><code>PATCH /api/v1/appointments/apt-1/cancel</code></td><td>When an operation is a domain state transition rather than raw field editing, a clear sub-action prevents clients from arbitrarily setting <code>status</code>.</td></tr>
</tbody>
</table>

<p>Next comes a concept lecturers and interviewers love testing: <strong>Safe</strong> (does not change server state) vs <strong>Idempotent</strong> (sending the exact same request once or five times leaves the server resource in the exact same state, as defined in HTTP Semantics RFC 9110).</p>
<p><strong>Everyday analogy:</strong> Pressing an elevator call button is <strong>idempotent</strong>. Pressing it once or slamming it ten times while waiting still summons the elevator to your floor once — it does not send ten elevators. By contrast, clicking "Transfer 500,000 VND" without a guard is <strong>not idempotent</strong>: clicking twice sends 1,000,000 VND.</p>
<p><strong>What-if scenario:</strong> A patient on slow campus Wi-Fi clicks "Book Appointment" twice because the button lagged. Because <code>POST</code> is <strong>not idempotent</strong> by default, two requests arrive at Express. Without protection, your database creates two appointments! In our Clinic Appointment Booking project, we combine two defenses: (1) a business uniqueness rule on <code>(doctorId, slotId)</code> so the second request returns <code>409 Conflict</code> instead of creating a duplicate — because our app allows re-booking a slot once an old appointment is <code>CANCELLED</code>, a plain unique index on <code>(doctorId, slotId)</code> would wrongly block re-booking; in MongoDB you either define a <strong>partial unique index</strong> (applying uniqueness only to active statuses such as <code>PENDING</code>/<code>CONFIRMED</code>, excluding <code>CANCELLED</code> — see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>) and map duplicate-key error <code>E11000</code> to <code>409</code>, or drop the rule allowing re-booking of a cancelled slot; and (2) for payment or order endpoints in production, an <code>Idempotency-Key</code> request header (studied in <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-5-hop-dong-api">Node.js Lesson 6.5</a>).</p>

<table>
<thead>
<tr><th>HTTP Method</th><th>Meaning in CRUD</th><th>Safe?</th><th>Idempotent?</th><th>Clinic Booking example</th></tr>
</thead>
<tbody>
<tr><td><code>GET</code></td><td>Read resource(s)</td><td>Yes</td><td>Yes</td><td><code>GET /api/v1/appointments</code></td></tr>
<tr><td><code>POST</code></td><td>Create new resource</td><td>No</td><td><strong>No</strong></td><td><code>POST /api/v1/appointments</code></td></tr>
<tr><td><code>PUT</code></td><td>Replace entire resource</td><td>No</td><td>Yes</td><td><code>PUT /api/v1/doctors/doc-12/schedule</code></td></tr>
<tr><td><code>PATCH</code></td><td>Partial update / transition</td><td>No</td><td>Depends (make state transitions idempotent when possible)</td><td><code>PATCH /api/v1/appointments/apt-1/cancel</code></td></tr>
<tr><td><code>DELETE</code></td><td>Remove resource</td><td>No</td><td>Yes (server state stays absent)</td><td><code>DELETE /api/v1/appointments/apt-1</code></td></tr>
</tbody>
</table>

<h3>2. The 10 HTTP status codes your team must get right</h3>
<p>HTTP status codes are not decoration — browsers, axios interceptors, React Query, and monitoring tools branch their logic on these exact numbers. Stop returning <code>200 OK</code> for errors or <code>400 Bad Request</code> for everything.</p>

<table>
<thead>
<tr><th>Code</th><th>Standard Name</th><th>When your API returns it</th><th>Common student mistake</th></tr>
</thead>
<tbody>
<tr><td><code>200</code></td><td>OK</td><td><code>GET</code> succeeded, or <code>PUT</code>/<code>PATCH</code> updated and returned a body.</td><td>Returning <code>200</code> with <code>{ error: "Not found" }</code> so FE interceptors think the call succeeded.</td></tr>
<tr><td><code>201</code></td><td>Created</td><td><code>POST</code> created a new resource (include <code>Location</code> header pointing to the new URL).</td><td>Returning <code>200</code> on every <code>POST</code> creation.</td></tr>
<tr><td><code>204</code></td><td>No Content</td><td><code>DELETE</code> succeeded and there is intentionally <strong>no response body</strong>.</td><td>Sending <code>res.status(204).json({ ok: true })</code> — HTTP strips the body of 204!</td></tr>
<tr><td><code>400</code></td><td>Bad Request</td><td>The request itself is syntactically broken (malformed JSON, missing required header, wrong top-level type).</td><td>Using <code>400</code> for every error including missing IDs and auth failures.</td></tr>
<tr><td><code>401</code></td><td>Unauthorized</td><td>Client is <strong>unauthenticated</strong> (missing, expired, or invalid token). Literally means "Who are you?".</td><td>Confusing <code>401</code> with <code>403</code> — FE needs <code>401</code> specifically to trigger token refresh or redirect to Login!</td></tr>
<tr><td><code>403</code></td><td>Forbidden</td><td>Client is authenticated, but <strong>lacks permission</strong> (e.g., <code>PATIENT</code> tries to delete a record or edit another patient's booking).</td><td>Returning <code>401</code> here causes an infinite login-redirect loop on the frontend.</td></tr>
<tr><td><code>404</code></td><td>Not Found</td><td>The requested route or resource ID does not exist (<code>apt-999</code>).</td><td>Returning <code>200</code> with <code>null</code> or leaking <code>500</code> from an unhandled <code>CastError</code>.</td></tr>
<tr><td><code>409</code></td><td>Conflict</td><td>Request data is valid, but conflicts with current server state (duplicate email, slot already booked).</td><td>Returning <code>400</code> or <code>500</code> when MongoDB throws duplicate key error <code>E11000</code>.</td></tr>
<tr><td><code>422</code></td><td>Unprocessable Content</td><td>Valid JSON syntax, but field values fail validation rules (name too short, invalid <code>slotId</code> format).</td><td>Returning one vague string instead of a field-by-field <code>details</code> array for the UI form.</td></tr>
<tr><td><code>500</code></td><td>Internal Server Error</td><td>Unexpected server bug or infrastructure failure (DB down, null pointer).</td><td>Dumping <code>err.stack</code> or database connection URIs straight to the browser.</td></tr>
</tbody>
</table>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">400</span><div class="lz-nbody"><div class="lz-ntitle">Cannot even parse the request?</div><div class="lz-nsub">Broken JSON syntax or body is an array instead of an object &rarr; reject at parsing boundary.</div></div></div>
<div class="lz-node"><span class="lz-badge">401</span><div class="lz-nbody"><div class="lz-ntitle">Missing or invalid identity?</div><div class="lz-nsub">No token or expired JWT &rarr; client must authenticate (details in Lesson 3.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">403</span><div class="lz-nbody"><div class="lz-ntitle">Logged in, but not allowed?</div><div class="lz-nsub">Wrong role (PATIENT vs ADMIN) or attempting to touch someone else's resource (IDOR).</div></div></div>
<div class="lz-node"><span class="lz-badge">404</span><div class="lz-nbody"><div class="lz-ntitle">Target does not exist?</div><div class="lz-nsub">Unknown endpoint URL or unknown resource ID (<code>apt-999</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">422</span><div class="lz-nbody"><div class="lz-ntitle">Valid JSON, invalid field values?</div><div class="lz-nsub">Return structured <code>details: [{ field, issue }]</code> so React highlights the exact inputs.</div></div></div>
<div class="lz-node"><span class="lz-badge">409</span><div class="lz-nbody"><div class="lz-ntitle">Valid fields, clashes with current state?</div><div class="lz-nsub">Time slot already booked or email already registered &rarr; ask user to pick another value.</div></div></div>
<div class="lz-node"><span class="lz-badge">500</span><div class="lz-nbody"><div class="lz-ntitle">Unexpected bug or crash?</div><div class="lz-nsub">Log full stack privately on the server; return a generic safe error payload to the client.</div></div></div>
</div>

<p><strong>Note on <code>400</code> vs <code>422</code>:</strong> RFC 9110 defines the semantics of each status code, not one mandatory rule for every API. In practice, many teams return <code>400</code> for both malformed JSON and field validation, while others split <code>400</code> (broken syntax) and <code>422</code> (invalid field values) as we do here. <strong>This split is a convention your team chooses — either choice is valid as long as every endpoint uses it consistently and documents it in <code>docs/api-contract.md</code>.</strong></p>

<div class="callout ok"><strong>Quick glossary for terms in the table above:</strong>
<ul>
<li><strong>Interceptor:</strong> A hook in HTTP clients like axios that automatically intercepts every outgoing request (e.g., attaching auth tokens) or every incoming response (e.g., handling <code>401</code>/<code>500</code> errors in one central place).</li>
<li><strong>Refresh token:</strong> A longer-lived token the frontend sends to silently request a new short-lived access token when the API returns <code>401</code>, so the user stays signed in seamlessly (covered in Lesson 3.2).</li>
<li><strong>IDOR (Insecure Direct Object Reference):</strong> A security flaw where a logged-in user views or edits another person's record simply by changing <code>:id</code> in the URL (e.g., requesting <code>/appointments/apt-2</code> belonging to someone else).</li>
<li><strong><code>CastError</code>:</strong> The Mongoose error thrown when a URL parameter like <code>:id</code> does not match MongoDB's 24-hex-character <code>ObjectId</code> format; if uncaught, Express crashes with <code>500</code> instead of returning <code>400</code>/<code>404</code>.</li>
<li><strong><code>E11000</code>:</strong> MongoDB's error code for a duplicate-key violation on a unique index (e.g., inserting a duplicate email or active slot); map it to <code>409 Conflict</code> in your error handler.</li>
</ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — returning <code>200 OK</code> with <code>{ success: false, error: "..." }</code>.</strong> Many beginners wrap every failure inside HTTP <code>200</code> because "it is easier to read <code>res.data</code>". In reality, this breaks every standard HTTP client: <code>fetch</code> sees <code>res.ok === true</code>, axios skips its error interceptor (which you will build in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a>), caching layers may cache error payloads, and monitoring dashboards report zero server errors while users are completely blocked. Always pair the right HTTP status code with your JSON envelope.</p></div>

<h3>3. One response envelope and one error format for the whole team</h3>
<p>Before anyone writes their second route, the team agrees on <strong>exactly two JSON shapes</strong> — one for success, one for failure — and stores them in GitLab. Every module (Appointments, Doctors, Users, Reports) obeys them without exception:</p>
<ul>
<li><strong>Success:</strong> <code>{ "success": true, "data": ... }</code> (with optional <code>"meta": { "page": 1, "limit": 20, "total": 45 }</code> for paginated lists, covered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Lesson 3.3</a>). Exception: <code>204 No Content</code> has an empty body.</li>
<li><strong>Error:</strong> <code>{ "success": false, "error": { "code": "MACHINE_CODE", "message": "Human message", "details": [...] } }</code>. Why both <code>code</code> and <code>message</code>? Because <code>message</code> is displayed to the user (and wording may be edited later), while <code>code</code> (like <code>SLOT_ALREADY_BOOKED</code>) is a stable string the frontend can safely switch on.</li>
</ul>
<p>In industry, you will also encounter <strong>RFC 9457 (Problem Details for HTTP APIs)</strong>, which uses <code>Content-Type: application/problem+json</code> with fields like <code>type</code>, <code>title</code>, <code>status</code>, and <code>detail</code>. The underlying principle is identical: <strong>one predictable error contract across the entire API</strong>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · Client (React / RN)</span><span class="lz-v">Sends HTTP request to <code>/api/v1/...</code>; parses one uniform <code>{ success, data / error }</code> shape.</span></div>
<div class="lz-layer"><span class="lz-k">2 · Body Parser</span><span class="lz-v"><code>express.json({ limit: '100kb' })</code> parses JSON safely and caps body size; syntax errors jump straight to error handler (<code>400</code>), and bodies over 100KB return <code>413</code>.</span></div>
<div class="lz-layer"><span class="lz-k">3 · Validation Middleware</span><span class="lz-v">Checks types and formats, whitelists allowed fields into <code>req.validatedBody</code>, rejects bad data with <code>422</code>.</span></div>
<div class="lz-layer"><span class="lz-k">4 · Controller &amp; Service</span><span class="lz-v">Runs business rules (e.g., no double booking &rarr; throws <code>AppError(409)</code>), returns <code>200</code>/<code>201</code>/<code>204</code>.</span></div>
<div class="lz-layer"><span class="lz-k">5 · Centralized Error Handler</span><span class="lz-v">Single 4-argument middleware <code>(err, req, res, _next)</code> converts <code>AppError</code>, parser errors, and crashes into one JSON error shape.</span></div>
</div>

<h3>4. Server-side validation (never trust the client) &amp; the attacker's view</h3>
<p>A common student question is: "I already validated the form in React with HTML <code>required</code> and <code>minLength</code> — why repeat it in Express?" Because <strong>client-side validation is for user convenience, never for data integrity or security</strong>.</p>
<p><strong>The attacker's perspective (what happens if you skip server validation):</strong> Anyone can open a terminal, Postman, or browser DevTools and send a raw <code>POST /api/v1/appointments</code> bypassing your React UI completely:</p>
<ul>
<li><strong>Mass Assignment (injecting forbidden fields):</strong> If your controller blindly runs <code>Appointment.create(req.body)</code>, an attacker sends <code>{ "patientName": "An", "doctorId": "doc-12", "slotId": "2026-12-15T09:00", "status": "CONFIRMED", "role": "ADMIN" }</code> and skips approval or escalates privileges. (This is listed in the OWASP REST Security Cheat Sheet under mass assignment / property-level authorization.) <strong>Defense:</strong> Always <strong>whitelist</strong> explicitly allowed fields into <code>req.validatedBody</code> and let the server set <code>status: "PENDING"</code>.</li>
<li><strong>Type confusion &amp; NoSQL operator injection:</strong> Instead of a string, an attacker sends <code>"slotId": { "$ne": "" }</code>. Without strict <code>typeof value === 'string'</code> validation, MongoDB query objects can behave unexpectedly (you will harden this further in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>).</li>
<li><strong>Oversized payload (memory exhaustion):</strong> Sending a 50 MB JSON body to crash a small student VPS. <strong>Defense:</strong> Set <code>express.json({ limit: '100kb' })</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — passing <code>req.body</code> straight to Mongoose or your service.</strong> Writing <code>await Appointment.create(req.body)</code> saves two lines of typing and opens a Mass Assignment vulnerability on every single endpoint. Always pick only the validated fields you expect (<code>{ patientName, doctorId, slotId, note }</code>), and set server-owned fields like <code>status</code>, <code>createdBy</code>, or <code>price</code> exclusively on the server.</p></div>

<h3>5. Versioning with <code>/api/v1</code> from Day 1</h3>
<p>Putting <code>/api/v1</code> in front of every route costs five characters on Day 1 and saves your team from a painful migration later. Why? Because in WDP301 you may build both a React web app and a React Native mobile client (covered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Lesson 5.3</a>). You can force web users to refresh a browser tab, but you <strong>cannot</strong> force every mobile user to update their installed app instantly.</p>
<ul>
<li><strong>Non-breaking change (stays in <code>v1</code>):</strong> Adding a new optional field to a response (e.g., adding <code>doctorSpecialty</code> alongside <code>doctorId</code>) or adding a new optional query parameter. Old clients ignore fields they do not know.</li>
<li><strong>Breaking change (needs coordination or <code>v2</code>):</strong> Renaming <code>slotId</code> to <code>timeSlot</code>, changing a field's type from string to object, deleting a field, or changing a status code from <code>201</code> to <code>200</code>.</li>
</ul>

<h3>6. Running Express 5 for real: validation middleware + centralized error handler</h3>
<p>Notice an important architectural habit below: we separate <code>app.mjs</code> (which builds and exports the Express app) from <code>server.mjs</code> (which calls <code>app.listen(PORT)</code>). Separating them lets you test your entire HTTP contract in-process without opening a port, which is also how you will write automated API tests in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>. Notice also that in <strong>Express 5</strong> (released 2024; we run Express 5.3.0 here), rejected promises inside <code>async</code> route handlers are forwarded automatically to your error middleware without manual <code>try/catch</code> boilerplate (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-5-4-xu-ly-loi">Node.js Lesson 5.4</a> for the full Express 4 vs 5 comparison).</p>

<p>First, the shared error class (<code>errors.mjs</code>) and whitelist validation middleware (<code>validate.mjs</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// errors.mjs — Shared business error class for the whole team</span>
<span class="tok-keyword">export class</span> AppError <span class="tok-keyword">extends</span> Error {
  constructor(status, code, message, details = []) {
    <span class="tok-keyword">super</span>(message);
    <span class="tok-keyword">this</span>.name = <span class="tok-string">'AppError'</span>;
    <span class="tok-keyword">this</span>.status = status;
    <span class="tok-keyword">this</span>.code = code;
    <span class="tok-keyword">this</span>.details = details;
  }
}

<span class="tok-comment">// validate.mjs — Server-side validation + field whitelist (prevents Mass Assignment)</span>
<span class="tok-keyword">import</span> { AppError } <span class="tok-keyword">from</span> <span class="tok-string">'./errors.mjs'</span>;

<span class="tok-keyword">const</span> DOCTOR_ID_RE = /^doc-&#92;d+$/;
<span class="tok-keyword">const</span> SLOT_ID_RE = /^&#92;d{4}-&#92;d{2}-&#92;d{2}T&#92;d{2}:&#92;d{2}$/;

<span class="tok-keyword">export function</span> validateCreateAppointment(req, _res, next) {
  <span class="tok-keyword">const</span> body = req.body;
  <span class="tok-keyword">if</span> (!body || <span class="tok-keyword">typeof</span> body !== <span class="tok-string">'object'</span> || Array.isArray(body)) {
    <span class="tok-keyword">return</span> next(<span class="tok-keyword">new</span> AppError(<span class="tok-number">400</span>, <span class="tok-string">'INVALID_BODY'</span>, <span class="tok-string">'Body phải là một JSON object'</span>));
  }

  <span class="tok-keyword">const</span> details = [];
  <span class="tok-keyword">if</span> (<span class="tok-keyword">typeof</span> body.patientName !== <span class="tok-string">'string'</span> || body.patientName.trim().length &lt; <span class="tok-number">2</span>) {
    details.push({ field: <span class="tok-string">'patientName'</span>, issue: <span class="tok-string">'Bắt buộc, chuỗi tối thiểu 2 ký tự'</span> });
  }
  <span class="tok-keyword">if</span> (<span class="tok-keyword">typeof</span> body.doctorId !== <span class="tok-string">'string'</span> || !DOCTOR_ID_RE.test(body.doctorId)) {
    details.push({ field: <span class="tok-string">'doctorId'</span>, issue: <span class="tok-string">'Bắt buộc, đúng định dạng doc-&lt;số&gt; (vd: doc-12)'</span> });
  }
  <span class="tok-keyword">if</span> (<span class="tok-keyword">typeof</span> body.slotId !== <span class="tok-string">'string'</span> || !SLOT_ID_RE.test(body.slotId)) {
    details.push({ field: <span class="tok-string">'slotId'</span>, issue: <span class="tok-string">'Bắt buộc, đúng định dạng YYYY-MM-DDTHH:MM'</span> });
  }
  <span class="tok-keyword">if</span> (body.note !== <span class="tok-keyword">undefined</span> &amp;&amp; (<span class="tok-keyword">typeof</span> body.note !== <span class="tok-string">'string'</span> || body.note.length &gt; <span class="tok-number">200</span>)) {
    details.push({ field: <span class="tok-string">'note'</span>, issue: <span class="tok-string">'Nếu có, phải là chuỗi tối đa 200 ký tự'</span> });
  }

  <span class="tok-keyword">if</span> (details.length &gt; <span class="tok-number">0</span>) {
    <span class="tok-keyword">return</span> next(<span class="tok-keyword">new</span> AppError(<span class="tok-number">422</span>, <span class="tok-string">'VALIDATION_ERROR'</span>, <span class="tok-string">'Dữ liệu đầu vào không hợp lệ'</span>, details));
  }

  <span class="tok-comment">// Whitelist only the 4 allowed fields; drop status, role, price, etc.</span>
  req.validatedBody = {
    patientName: body.patientName.trim(),
    doctorId: body.doctorId,
    slotId: body.slotId,
    note: body.note ? body.note.trim() : <span class="tok-string">''</span>,
  };
  <span class="tok-keyword">return</span> next();
}</code></pre>

<p>Next, the Express 5 application (<code>app.mjs</code>) using an in-memory <code>Map</code> store (so it runs anywhere without a MongoDB server; Lesson 2.4 swaps in the Mongoose repository without changing a single line of the API contract):</p>
<pre><code class="language-javascript"><span class="tok-comment">// app.mjs — Express 5 app with /api/v1/appointments + centralized error handler</span>
<span class="tok-keyword">import</span> express <span class="tok-keyword">from</span> <span class="tok-string">'express'</span>;
<span class="tok-keyword">import</span> { AppError } <span class="tok-keyword">from</span> <span class="tok-string">'./errors.mjs'</span>;
<span class="tok-keyword">import</span> { validateCreateAppointment } <span class="tok-keyword">from</span> <span class="tok-string">'./validate.mjs'</span>;

<span class="tok-comment">// Minimal role stub to demonstrate 401 vs 403 (Lesson 3.2 replaces this with real JWT)</span>
<span class="tok-keyword">function</span> requireRole(allowedRoles) {
  <span class="tok-keyword">return</span> (req, _res, next) =&gt; {
    <span class="tok-keyword">const</span> role = req.headers[<span class="tok-string">'x-demo-role'</span>];
    <span class="tok-keyword">if</span> (!role) <span class="tok-keyword">return</span> next(<span class="tok-keyword">new</span> AppError(<span class="tok-number">401</span>, <span class="tok-string">'UNAUTHORIZED'</span>, <span class="tok-string">'Cần đăng nhập trước khi thực hiện thao tác này'</span>));
    <span class="tok-keyword">if</span> (!allowedRoles.includes(role)) <span class="tok-keyword">return</span> next(<span class="tok-keyword">new</span> AppError(<span class="tok-number">403</span>, <span class="tok-string">'FORBIDDEN'</span>, <span class="tok-string">'Bạn không có quyền thực hiện thao tác này'</span>));
    <span class="tok-keyword">return</span> next();
  };
}

<span class="tok-keyword">export function</span> createApp() {
  <span class="tok-keyword">const</span> app = express();
  app.use(express.json({ limit: <span class="tok-string">'100kb'</span> }));

  <span class="tok-keyword">const</span> store = <span class="tok-keyword">new</span> Map();
  <span class="tok-keyword">let</span> seq = <span class="tok-number">1</span>;
  <span class="tok-keyword">const</span> router = express.Router();

  router.get(<span class="tok-string">'/'</span>, (_req, res) =&gt; {
    res.status(<span class="tok-number">200</span>).json({ success: <span class="tok-keyword">true</span>, data: Array.from(store.values()) });
  });

  router.get(<span class="tok-string">'/:id'</span>, (req, res) =&gt; {
    <span class="tok-keyword">const</span> item = store.get(req.params.id);
    <span class="tok-keyword">if</span> (!item) <span class="tok-keyword">throw new</span> AppError(<span class="tok-number">404</span>, <span class="tok-string">'RESOURCE_NOT_FOUND'</span>, &#96;Không tìm thấy lịch hẹn &#36;{req.params.id}&#96;);
    res.status(<span class="tok-number">200</span>).json({ success: <span class="tok-keyword">true</span>, data: item });
  });

  router.post(<span class="tok-string">'/'</span>, validateCreateAppointment, (req, res) =&gt; {
    <span class="tok-keyword">const</span> { patientName, doctorId, slotId, note } = req.validatedBody;
    <span class="tok-comment">// Illustrative in-memory loop only; real MongoDB relies on a partial unique index + E11000 -&gt; 409</span>
    <span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> apt <span class="tok-keyword">of</span> store.values()) {
      <span class="tok-keyword">if</span> (apt.doctorId === doctorId &amp;&amp; apt.slotId === slotId &amp;&amp; apt.status !== <span class="tok-string">'CANCELLED'</span>) {
        <span class="tok-keyword">throw new</span> AppError(<span class="tok-number">409</span>, <span class="tok-string">'SLOT_ALREADY_BOOKED'</span>, <span class="tok-string">'Khung giờ này của bác sĩ đã có người đặt'</span>);
      }
    }
    <span class="tok-keyword">const</span> id = &#96;apt-&#36;{seq++}&#96;;
    <span class="tok-keyword">const</span> created = { id, patientName, doctorId, slotId, note, status: <span class="tok-string">'PENDING'</span> };
    store.set(id, created);
    res.status(<span class="tok-number">201</span>).location(&#96;/api/v1/appointments/&#36;{id}&#96;).json({ success: <span class="tok-keyword">true</span>, data: created });
  });

  router.patch(<span class="tok-string">'/:id/cancel'</span>, (req, res) =&gt; {
    <span class="tok-keyword">const</span> item = store.get(req.params.id);
    <span class="tok-keyword">if</span> (!item) <span class="tok-keyword">throw new</span> AppError(<span class="tok-number">404</span>, <span class="tok-string">'RESOURCE_NOT_FOUND'</span>, &#96;Không tìm thấy lịch hẹn &#36;{req.params.id}&#96;);
    <span class="tok-keyword">if</span> (item.status !== <span class="tok-string">'CANCELLED'</span>) item.status = <span class="tok-string">'CANCELLED'</span>;
    res.status(<span class="tok-number">200</span>).json({ success: <span class="tok-keyword">true</span>, data: item });
  });

  router.delete(<span class="tok-string">'/:id'</span>, requireRole([<span class="tok-string">'ADMIN'</span>]), (req, res) =&gt; {
    <span class="tok-keyword">if</span> (!store.has(req.params.id)) {
      <span class="tok-keyword">throw new</span> AppError(<span class="tok-number">404</span>, <span class="tok-string">'RESOURCE_NOT_FOUND'</span>, &#96;Không tìm thấy lịch hẹn &#36;{req.params.id}&#96;);
    }
    store.delete(req.params.id);
    res.status(<span class="tok-number">204</span>).end();
  });

  app.use(<span class="tok-string">'/api/v1/appointments'</span>, router);

  <span class="tok-comment">// DEMO ONLY — DELETE THIS ROUTE before merging to main or deploying!</span>
  <span class="tok-comment">// Async route throwing an unexpected error — Express 5 forwards it automatically</span>
  app.get(<span class="tok-string">'/api/v1/debug/crash'</span>, <span class="tok-keyword">async</span> () =&gt; {
    <span class="tok-keyword">throw new</span> Error(<span class="tok-string">'Secret DB URI: mongodb://admin:supersecret@10.0.0.5/clinic'</span>);
  });

  <span class="tok-comment">// Catch-all 404 for unknown URLs</span>
  app.use((req, _res, next) =&gt; {
    next(<span class="tok-keyword">new</span> AppError(<span class="tok-number">404</span>, <span class="tok-string">'ROUTE_NOT_FOUND'</span>, &#96;Không có endpoint &#36;{req.method} &#36;{req.originalUrl}&#96;));
  });

  <span class="tok-comment">// Centralized error handler — MUST keep all 4 parameters (err, req, res, _next)</span>
  app.use((err, _req, res, _next) =&gt; {
    <span class="tok-keyword">if</span> (err <span class="tok-keyword">instanceof</span> AppError) {
      <span class="tok-keyword">const</span> payload = { code: err.code, message: err.message };
      <span class="tok-keyword">if</span> (err.details.length &gt; <span class="tok-number">0</span>) payload.details = err.details;
      <span class="tok-keyword">return</span> res.status(err.status).json({ success: <span class="tok-keyword">false</span>, error: payload });
    }
    <span class="tok-keyword">if</span> (err.type === <span class="tok-string">'entity.parse.failed'</span>) {
      <span class="tok-keyword">return</span> res.status(<span class="tok-number">400</span>).json({
        success: <span class="tok-keyword">false</span>,
        error: { code: <span class="tok-string">'INVALID_JSON'</span>, message: <span class="tok-string">'JSON trong body không đúng cú pháp'</span> },
      });
    }
    <span class="tok-keyword">if</span> (err.type === <span class="tok-string">'entity.too.large'</span>) {
      <span class="tok-keyword">return</span> res.status(<span class="tok-number">413</span>).json({
        success: <span class="tok-keyword">false</span>,
        error: { code: <span class="tok-string">'PAYLOAD_TOO_LARGE'</span>, message: <span class="tok-string">'Dữ liệu gửi lên vượt quá giới hạn 100KB'</span> },
      });
    }
    <span class="tok-keyword">return</span> res.status(<span class="tok-number">500</span>).json({
      success: <span class="tok-keyword">false</span>,
      error: { code: <span class="tok-string">'INTERNAL_ERROR'</span>, message: <span class="tok-string">'Lỗi hệ thống, vui lòng thử lại sau'</span> },
    });
  });

  <span class="tok-keyword">return</span> app;
}</code></pre>

<p>Two important details in <code>app.mjs</code> above: (1) The <code>err.type === 'entity.too.large'</code> branch returns <code>413 Payload Too Large</code> when a client exceeds <code>express.json({ limit: '100kb' })</code> — note that <code>413</code> is an extra status code outside the core 10-code set in Section 2, and without this branch oversized requests would fall through to <code>500 INTERNAL_ERROR</code>. (2) The <code>for</code> loop inside <code>POST /</code> is <strong>strictly for illustrating the duplicate-slot rule on our in-memory <code>Map</code></strong>; a read-then-write loop in JavaScript cannot stop two concurrent requests arriving at the same millisecond (race condition). In a real MongoDB backend, you enforce uniqueness in the database with a <strong>partial unique index</strong> on <code>(doctorId, slotId)</code> (covering active statuses, excluding <code>CANCELLED</code> — or drop the re-booking rule) and catch MongoDB's <code>E11000</code> error in the error handler to return <code>409 Conflict</code>.</p>

<p>Now watch <strong>Demo 1</strong> send five real HTTP requests straight into Express 5 in-process (on your own machine, run <code>server.mjs</code> and send the exact same requests via Postman or <code>curl</code> — the output is identical):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-hop-dong-thanh-cong-va-loi.mjs — Verify 201, 409, 422, 400, 404</span>
<span class="tok-keyword">import</span> { goi } <span class="tok-keyword">from</span> <span class="tok-string">'../../cong-cu/goi-app.mjs'</span>;
<span class="tok-keyword">import</span> { createApp } <span class="tok-keyword">from</span> <span class="tok-string">'./app.mjs'</span>;

<span class="tok-keyword">const</span> app = createApp();
<span class="tok-comment">// 1. Valid POST — also attempts to inject status:'CONFIRMED' and role:'ADMIN'</span>
<span class="tok-keyword">const</span> r1 = <span class="tok-keyword">await</span> goi(app, {
  method: <span class="tok-string">'POST'</span>,
  url: <span class="tok-string">'/api/v1/appointments'</span>,
  body: {
    patientName: <span class="tok-string">'Nguyen Van An'</span>, doctorId: <span class="tok-string">'doc-12'</span>,
    slotId: <span class="tok-string">'2026-12-15T09:00'</span>, note: <span class="tok-string">'Kham tong quat'</span>,
    status: <span class="tok-string">'CONFIRMED'</span>, role: <span class="tok-string">'ADMIN'</span>,
  },
});
<span class="tok-comment">// 2. Duplicate slot -&gt; 409 | 3. Invalid types + object injection -&gt; 422</span>
<span class="tok-comment">// 4. Malformed JSON -&gt; 400 | 5. Missing ID apt-999 -&gt; 404</span></code></pre>
<div class="out">=== 1. POST hop le (status/role gia bi bo qua) -&gt; 201 ===
HTTP 201 | Location: /api/v1/appointments/apt-1
{
  "success": true,
  "data": {
    "id": "apt-1",
    "patientName": "Nguyen Van An",
    "doctorId": "doc-12",
    "slotId": "2026-12-15T09:00",
    "note": "Kham tong quat",
    "status": "PENDING"
  }
}
=== 2. POST trung khung gio -&gt; 409 Conflict ===
HTTP 409
{
  "success": false,
  "error": {
    "code": "SLOT_ALREADY_BOOKED",
    "message": "Khung giờ này của bác sĩ đã có người đặt"
  }
}
=== 3. POST sai du lieu / chen object -&gt; 422 Validation Error ===
HTTP 422
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu đầu vào không hợp lệ",
    "details": [
      {
        "field": "patientName",
        "issue": "Bắt buộc, chuỗi tối thiểu 2 ký tự"
      },
      {
        "field": "doctorId",
        "issue": "Bắt buộc, đúng định dạng doc-&lt;số&gt; (vd: doc-12)"
      },
      {
        "field": "slotId",
        "issue": "Bắt buộc, đúng định dạng YYYY-MM-DDTHH:MM"
      }
    ]
  }
}
=== 4. POST JSON hong cu phap -&gt; 400 Bad Request ===
HTTP 400
{
  "success": false,
  "error": {
    "code": "INVALID_JSON",
    "message": "JSON trong body không đúng cú pháp"
  }
}
=== 5. GET lich hen khong ton tai -&gt; 404 Not Found ===
HTTP 404
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Không tìm thấy lịch hẹn apt-999"
  }
}</div>

<p>Read Scenario 1 closely: the client tried to cheat by passing <code>status: "CONFIRMED"</code> and <code>role: "ADMIN"</code>, yet the saved record came back with <code>"status": "PENDING"</code> and no <code>role</code> field. Read Scenario 3 closely: sending <code>slotId: { "$ne": "" }</code> was stopped cleanly at the middleware boundary with <code>422</code> before it ever touched a database query.</p>

<p>Now watch <strong>Demo 2</strong> exercise the remaining status codes (<code>200</code>, <code>204</code>, <code>401</code>, <code>403</code>, <code>500</code>) along with idempotent cancel/delete and safe crash handling:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-idempotent-va-chong-loi-he-thong.mjs — Verify 200, PATCH idempotency, 401/403, 204, 500</span>
<span class="tok-keyword">import</span> { goi } <span class="tok-keyword">from</span> <span class="tok-string">'../../cong-cu/goi-app.mjs'</span>;
<span class="tok-keyword">import</span> { createApp } <span class="tok-keyword">from</span> <span class="tok-string">'./app.mjs'</span>;

<span class="tok-keyword">const</span> app = createApp();
<span class="tok-keyword">await</span> goi(app, {
  method: <span class="tok-string">'POST'</span>, url: <span class="tok-string">'/api/v1/appointments'</span>,
  body: { patientName: <span class="tok-string">'Le Minh Chau'</span>, doctorId: <span class="tok-string">'doc-05'</span>, slotId: <span class="tok-string">'2026-12-16T14:00'</span> },
});
<span class="tok-comment">// 1. GET list -&gt; 200 | 2a &amp; 2b. PATCH cancel twice -&gt; 200 both times (idempotent)</span>
<span class="tok-comment">// 3a. DELETE no auth -&gt; 401 | 3b. DELETE as PATIENT -&gt; 403</span>
<span class="tok-comment">// 4a. DELETE as ADMIN -&gt; 204 (empty body) | 4b. DELETE again -&gt; 404</span>
<span class="tok-comment">// 5. GET /api/v1/debug/crash -&gt; Express 5 catches async throw -&gt; 500 safe JSON</span></code></pre>
<div class="out">=== 1. GET danh sach -&gt; 200 OK ===
HTTP 200
{
  "success": true,
  "data": [
    {
      "id": "apt-1",
      "patientName": "Le Minh Chau",
      "doctorId": "doc-05",
      "slotId": "2026-12-16T14:00",
      "note": "",
      "status": "PENDING"
    }
  ]
}
=== 2a. PATCH cancel lan 1 -&gt; 200 OK ===
HTTP 200
{
  "success": true,
  "data": {
    "id": "apt-1",
    "patientName": "Le Minh Chau",
    "doctorId": "doc-05",
    "slotId": "2026-12-16T14:00",
    "note": "",
    "status": "CANCELLED"
  }
}
=== 2b. PATCH cancel lan 2 (bam nham 2 lan) -&gt; 200 OK ===
HTTP 200
{
  "success": true,
  "data": {
    "id": "apt-1",
    "patientName": "Le Minh Chau",
    "doctorId": "doc-05",
    "slotId": "2026-12-16T14:00",
    "note": "",
    "status": "CANCELLED"
  }
}
=== 3a. DELETE chua dang nhap -&gt; 401 Unauthorized ===
HTTP 401
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Cần đăng nhập trước khi thực hiện thao tác này"
  }
}
=== 3b. DELETE voi role PATIENT -&gt; 403 Forbidden ===
HTTP 403
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Bạn không có quyền thực hiện thao tác này"
  }
}
=== 4a. DELETE voi role ADMIN lan 1 -&gt; 204 No Content ===
HTTP 204
(empty body)
=== 4b. DELETE voi role ADMIN lan 2 -&gt; 404 Not Found ===
HTTP 404
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Không tìm thấy lịch hẹn apt-1"
  }
}
=== 5. Async throw ngoai le -&gt; 500 (khong lo chuoi ket noi DB) ===
HTTP 500
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Lỗi hệ thống, vui lòng thử lại sau"
  }
}</div>

<p>Notice Scenario 4a vs 4b: the first <code>DELETE</code> returned <code>204 No Content</code> (empty body), and the second returned <code>404 Not Found</code> — yet <code>DELETE</code> is <strong>still idempotent</strong>! Idempotency is defined by the <strong>resulting state on the server</strong> (the appointment is absent after 1 delete and still absent after 2 deletes), not by whether every retry receives the identical HTTP status code. And notice Scenario 5: the internal error message contained a fake MongoDB connection URI with credentials, yet the client only received <code>INTERNAL_ERROR</code>.</p>

<div class="callout warn"><strong>Warning about <code>/api/v1/debug/crash</code>:</strong> This route exists <strong>strictly for local demo purposes</strong> to prove that Express 5 catches async exceptions without leaking internal details. <strong>Delete it completely before merging into <code>main</code>, submitting your project, or deploying</strong> — never leave a deliberate crash route or fake credential string in a real backend.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting the 4th parameter <code>_next</code> in Express error middleware, or leaking <code>err.message</code> in <code>500</code> responses.</strong> Express identifies an error-handling middleware strictly by <code>fn.length === 4</code>: <code>(err, req, res, _next)</code>. If you delete <code>_next</code> because your linter complains it is unused, Express treats it as a normal middleware and your error handler silently stops running! Prefix it with an underscore (<code>_next</code>). Second, never send <code>err.message</code> or <code>err.stack</code> for unknown <code>500</code> errors — stack traces expose internal file paths, database drivers, and secret strings to attackers.</p></div>

<h3>7. API documentation for the frontend (endpoint table + OpenAPI)</h3>
<p>An API contract that only lives inside a backend developer's head is not a contract. Commit a file named <code>docs/api-contract.md</code> in your GitLab repository (and copy the relevant section into your OneDrive SDS document). Here is the exact minimum format that frontend teammates need — and lecturers love seeing in your SDS:</p>

<table>
<thead>
<tr><th>Method</th><th>Path</th><th>Target role</th><th>Request body</th><th>Success</th><th>Error codes</th></tr>
</thead>
<tbody>
<tr><td><code>GET</code></td><td><code>/api/v1/appointments</code></td><td>Signed-in</td><td>None (query filters in Lesson 3.3)</td><td><code>200</code></td><td><code>401</code></td></tr>
<tr><td><code>GET</code></td><td><code>/api/v1/appointments/:id</code></td><td>Owner / Doctor / Admin</td><td>None</td><td><code>200</code></td><td><code>401</code>, <code>403</code>, <code>404</code></td></tr>
<tr><td><code>POST</code></td><td><code>/api/v1/appointments</code></td><td><code>PATIENT</code></td><td><code>{ patientName, doctorId, slotId, note? }</code></td><td><code>201</code></td><td><code>400</code>, <code>401</code>, <code>409</code>, <code>422</code></td></tr>
<tr><td><code>PATCH</code></td><td><code>/api/v1/appointments/:id/cancel</code></td><td>Owner / Admin</td><td>None</td><td><code>200</code></td><td><code>401</code>, <code>403</code>, <code>404</code></td></tr>
<tr><td><code>DELETE</code></td><td><code>/api/v1/appointments/:id</code></td><td><code>ADMIN</code></td><td>None</td><td><code>204</code></td><td><code>401</code>, <code>403</code>, <code>404</code></td></tr>
</tbody>
</table>
<p><strong>Scope note (target design vs. Lesson 2.3 demo):</strong> The "Target role" column above shows the full authorization contract your team will finish in Iteration 2. In this lesson's demo (<code>app.mjs</code>), only <code>DELETE</code> uses the minimal <code>requireRole</code> stub to illustrate <code>401</code> vs <code>403</code> so you can test <code>POST</code>/<code>GET</code>/<code>PATCH</code> right away without setting up login; real JWT authentication, role checks on every route, and ownership verification (preventing IDOR) are built in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>.</p>

<p>Once your team gets comfortable with Markdown tables, the next step used across the software industry is <strong>OpenAPI</strong> (formerly Swagger): a machine-readable YAML or JSON file describing every path, schema, status code, and example. Tools like Swagger UI render interactive documentation directly from this file so teammates can click "Try it out" in the browser:</p>
<pre><code class="language-yaml"><span class="tok-comment"># docs/openapi.yaml (illustrative excerpt — OpenAPI 3.1)</span>
openapi: 3.1.0
info:
  title: Clinic Booking API
  version: 1.0.0
paths:
  /api/v1/appointments:
    post:
      summary: Create a new clinic appointment
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [patientName, doctorId, slotId]
              properties:
                patientName: { type: string, minLength: 2 }
                doctorId: { type: string, pattern: '^doc-&#92;d+$' }
                slotId: { type: string, example: '2026-12-15T09:00' }
                note: { type: string, maxLength: 200 }
      responses:
        '201': { description: Appointment created }
        '409': { description: Doctor slot already booked }
        '422': { description: Validation failed with field details }</code></pre>

<div class="callout ok"><strong>What lecturers check in SDS &amp; On-going review:</strong> (1) Does every screen in your SRS/UI map to concrete endpoints (CQ4.2)? (2) Are request/response examples explicit enough for another teammate to code against? (3) Do status codes and error payloads match what the live backend actually returns when tested in Postman?</div>

<h3>8. Parallel FE &amp; BE work with a contract + mock</h3>
<p>The biggest time-waster in student projects is the "waterfall trap" inside an iteration: frontend members sit idle for ten days saying "backend has not finished the API yet", then rush all React screens in the final 48 hours. An API contract kills that bottleneck completely:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Day 1</span><span class="lz-t">Freeze contract in GitLab</span><span class="lz-d">FE + BE spend 30 minutes agreeing on URLs, field names, status codes, and error shape in <code>docs/api-contract.md</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Days 2–7</span><span class="lz-t">Code in parallel</span><span class="lz-d">BE builds Express routes + MongoDB. Simultaneously, FE builds React forms, loading states, and 422/409 error banners using a mock module that returns the exact contract shape.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Day 8</span><span class="lz-t">Swap mock for real API</span><span class="lz-d">BE merges the working routes; FE sets <code>VITE_USE_MOCK=false</code> in <code>.env</code> (Vite only exposes env variables prefixed with <code>VITE_</code> to browser code) to call <code>http://localhost:19960/api/v1</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Days 9–10</span><span class="lz-t">Integration &amp; demo check</span><span class="lz-d">Both sides test happy path, 409 conflict, and 422 field errors end-to-end before the iteration review.</span></div>
</div>

<p>Here is how thin and clean a frontend mock adapter looks in your React service layer (illustrative — no extra libraries needed):</p>
<pre><code class="language-javascript"><span class="tok-comment">// client/src/api/appointments.api.js (illustrative FE service with toggleable mock)</span>
<span class="tok-keyword">const</span> USE_MOCK = import.meta.env.VITE_USE_MOCK === <span class="tok-string">'true'</span>;
<span class="tok-keyword">const</span> API_BASE = import.meta.env.VITE_API_URL || <span class="tok-string">'http://localhost:19960/api/v1'</span>;

<span class="tok-keyword">export async function</span> createAppointment(payload) {
  <span class="tok-keyword">if</span> (USE_MOCK) {
    <span class="tok-comment">// Returns the exact same envelope defined in docs/api-contract.md</span>
    <span class="tok-keyword">if</span> (payload.slotId === <span class="tok-string">'2026-12-15T09:00'</span>) {
      <span class="tok-keyword">return</span> {
        ok: <span class="tok-keyword">false</span>, status: <span class="tok-number">409</span>,
        body: { success: <span class="tok-keyword">false</span>, error: { code: <span class="tok-string">'SLOT_ALREADY_BOOKED'</span>, message: <span class="tok-string">'Khung giờ này của bác sĩ đã có người đặt'</span> } },
      };
    }
    <span class="tok-keyword">return</span> {
      ok: <span class="tok-keyword">true</span>, status: <span class="tok-number">201</span>,
      body: { success: <span class="tok-keyword">true</span>, data: { id: <span class="tok-string">'apt-mock-1'</span>, ...payload, status: <span class="tok-string">'PENDING'</span> } },
    };
  }

  <span class="tok-keyword">const</span> res = <span class="tok-keyword">await</span> fetch(&#96;&#36;{API_BASE}/appointments&#96;, {
    method: <span class="tok-string">'POST'</span>,
    headers: { <span class="tok-string">'Content-Type'</span>: <span class="tok-string">'application/json'</span> },
    body: JSON.stringify(payload),
  });
  <span class="tok-keyword">return</span> { ok: res.ok, status: res.status, body: <span class="tok-keyword">await</span> res.json() };
}</code></pre>

<div class="callout warn"><strong>Studying solo without a team?</strong> Split your own day into two hats: wear the <strong>Backend hat</strong> in the morning — write <code>docs/api-contract.md</code>, implement Express routes, and verify every status code via script or Postman. Put on the <strong>Frontend hat</strong> in the afternoon — build the React screen using ONLY what is written in <code>docs/api-contract.md</code>. Whenever you are tempted to peek at backend code to remember a field name, fix the contract doc instead!</div>

<h3>🎯 What the lecturer asks</h3>
<p>During iteration reviews / On-going Assessments and the final panel defense (in-class review format and duration are decided by your lecturer; under FLM, On-going Assessments and the final presentation are typically 45 minutes per team), lecturers routinely probe your API design (aligned with CQ4.2, CQ4.3, CLO2, and CLO3):</p>
<ol>
<li><strong>"Why did your team return <code>409</code> for double-booking and <code>422</code> for an invalid <code>slotId</code> instead of returning <code>400</code> for both?"</strong><br>
<strong>Good answer:</strong> "Splitting <code>400</code> and <code>422</code> is a convention our team agreed on and documented in <code>docs/api-contract.md</code> (using <code>400</code> for both is also common in industry as long as it is consistent). We separated them because the frontend reacts differently: <code>422</code> carries a field-by-field <code>details</code> array so the form highlights exact inputs, <code>409</code> signals valid input clashing with current database state so the UI prompts picking another slot, and <code>400</code> catches malformed JSON syntax before field validation runs."<br>
<strong>Weak answer:</strong> "We just picked 409 because a tutorial used it, any 4xx works." <em>Why weak:</em> Shows no understanding of how HTTP semantics drive frontend behavior.</li>
<li><strong>"Your React form already checks that <code>patientName</code> is required and hides the <code>status</code> field. Why validate again on the Express server?"</strong><br>
<strong>Good answer:</strong> "Anyone can call our Express endpoint directly with Postman or <code>curl</code> and bypass React completely. Without server-side validation and field whitelisting, an attacker can send <code>status: 'CONFIRMED'</code> (Mass Assignment) or inject a MongoDB operator object like <code>{ '$ne': '' }</code>."<br>
<strong>Weak answer:</strong> "To be double-sure in case React has a bug." <em>Why weak:</em> Misses the core security reality that the client is untrusted.</li>
<li><strong>"If a user calls <code>DELETE /api/v1/appointments/apt-1</code> twice and gets <code>204</code> then <code>404</code>, is <code>DELETE</code> still idempotent?"</strong><br>
<strong>Good answer:</strong> "Yes. Under RFC 9110, idempotency is about the resulting state on the server, not identical status codes. After 1 delete or 5 deletes, <code>apt-1</code> does not exist on the server."<br>
<strong>Weak answer:</strong> "No, because 204 and 404 are different." <em>Why weak:</em> Confuses response code equality with server state idempotency.</li>
<li><strong>"How did your frontend and backend members avoid blocking each other during Iteration 1?"</strong><br>
<strong>Good answer:</strong> "On Day 1 we merged <code>docs/api-contract.md</code> on GitLab with URLs, request/response examples, and error codes. Backend implemented Express routes while frontend built screens against a mock adapter returning the exact same JSON envelope, so integration only required flipping the mock switch (<code>VITE_USE_MOCK=false</code>) to hit the real backend."<br>
<strong>Weak answer:</strong> "Frontend waited until backend pushed code on Day 10, then we fixed field names overnight." <em>Why weak:</em> Signals poor team workflow (hurts CLO4).</li>
</ol>
<p><strong>Quick situational check:</strong> A logged-in user with role <code>PATIENT</code> sends <code>DELETE /api/v1/appointments/apt-1</code>, which requires <code>ADMIN</code>. Which status code should Express return? <strong>(A)</strong> <code>401 Unauthorized</code> · <strong>(B)</strong> <code>403 Forbidden</code> · <strong>(C)</strong> <code>404 Not Found</code> · <strong>(D)</strong> <code>422 Unprocessable Content</code>.<br>
<strong>Answer: (B) <code>403 Forbidden</code>.</strong> The server already knows who the user is (authenticated), so <code>401</code> is wrong and would mistakenly log them out on the frontend; they simply lack the required permission.</p>

<h3>How real engineering teams do this</h3>
<ul>
<li><strong>Contract-first (API-first) development</strong> — a workflow where teams write and review the OpenAPI YAML specification <em>before</em> writing any backend or frontend code, making the spec the single source of truth. Breaking changes require explicit approval from every consuming team.</li>
<li><strong>Auto-generated mocks &amp; client types:</strong> Instead of hand-coding mock functions, teams use <strong>Prism</strong> (an open-source mock server CLI that turns an OpenAPI file into live fake HTTP endpoints automatically) or <strong>MSW (Mock Service Worker)</strong> (a library that intercepts <code>fetch</code>/axios requests right inside the browser or tests to return fake contract-compliant responses). They also generate TypeScript types from OpenAPI so frontend cannot accidentally type <code>patient_name</code> instead of <code>patientName</code>.</li>
<li><strong>Schema validators &amp; traceable errors:</strong> Production Node.js teams replace hand-written <code>if</code> checks with schema validation libraries such as <strong>Zod</strong>, <strong>Joi</strong>, or <strong>Valibot</strong> (a lightweight, modular TypeScript/JS schema validator built for tiny bundle sizes). They also adopt RFC 9457 Problem Details alongside a <strong><code>requestId</code></strong> (a unique correlation ID attached to each incoming request, written to server logs and returned in the error JSON so engineers can find the exact <code>500</code> stack trace in seconds without exposing internals to users).</li>
</ul>

<h3>What interviewers will ask</h3>
<p>Expect these questions during FPT Software OJT and junior fullstack interviews:</p>
<ol>
<li><strong>"What is the difference between <code>401</code> and <code>403</code>, and between <code>PUT</code> and <code>PATCH</code>?"</strong><br>
<em>Concise answer:</em> <code>401</code> means unauthenticated (missing/invalid credentials); <code>403</code> means authenticated but lacking permission. <code>PUT</code> replaces the entire target resource (idempotent); <code>PATCH</code> applies a partial change or specific state transition.</li>
<li><strong>"Why do you separate <code>app.js</code> from <code>server.js</code> in Express?"</strong><br>
<em>Concise answer:</em> Importing <code>app</code> without calling <code>listen()</code> allows automated tests to invoke routes in-process without port conflicts or lingering sockets.</li>
<li><strong>(STAR behavioral) "Tell me about a time FE and BE disagreed or broke during integration in your team project."</strong><br>
<em>Concise STAR frame:</em> <strong>Situation:</strong> In our WDP301 MERN project, early endpoints had inconsistent error shapes. <strong>Task:</strong> I proposed standardizing the API contract before Iteration 1 integration. <strong>Action:</strong> Wrote <code>docs/api-contract.md</code>, built one shared <code>AppError</code> class and centralized Express error middleware, and gave FE a mock adapter matching the exact envelope. <strong>Result:</strong> FE finished screens in parallel, integration worked smoothly, and error banners rendered consistently across all forms.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p>Run the real Express 5 API on your own machine (Node 22 LTS + terminal or Postman) and test every contract rule:</p>
<ol>
<li>Create a small folder, initialize it with <code>npm init -y &amp;&amp; npm i express</code>, and add 4 files: <code>errors.mjs</code>, <code>validate.mjs</code>, <code>app.mjs</code> (from Section 6), and <code>server.mjs</code> below. Keep the <code>.mjs</code> extension (or add <code>"type": "module"</code> to <code>package.json</code> if you name them <code>.js</code>) so Node.js supports ES module <code>import</code>/<code>export</code>:
<pre><code class="language-javascript"><span class="tok-comment">// server.mjs — Entry point that listens on port 19960 (separated from app.mjs)</span>
<span class="tok-keyword">import</span> { createApp } <span class="tok-keyword">from</span> <span class="tok-string">'./app.mjs'</span>;

<span class="tok-keyword">const</span> PORT = Number(process.env.PORT || <span class="tok-number">19960</span>);
<span class="tok-keyword">const</span> app = createApp();

app.listen(PORT, () =&gt; {
  console.log(&#96;Clinic API v1 listening on http://localhost:&#36;{PORT}&#96;);
});</code></pre>
Start the server and test <code>POST</code> (works without a token here because this demo only guards <code>DELETE</code> with the role stub):
<pre><code class="language-bash">node server.mjs
<span class="tok-comment"># In a second terminal, test 201, 409, and 422 with curl:</span>
curl -i -X POST http://localhost:19960/api/v1/appointments &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"patientName":"An","doctorId":"doc-12","slotId":"2026-12-15T09:00","status":"CONFIRMED"}'</code></pre>
</li>
<li>Send the exact same <code>curl</code> command a second time and verify you get HTTP <code>409</code> with <code>SLOT_ALREADY_BOOKED</code>.</li>
<li>Add one new endpoint to your own chosen project topic from Lesson 0.7 (for example <code>PATCH /api/v1/appointments/:id/note</code>) with its own validation middleware that whitelists only <code>note</code>.</li>
<li>Write a 1-page <code>docs/api-contract.md</code> for your Iteration 1 module (copy the table template from this lesson) and share it on GitLab (if studying solo, commit it to your own repo before touching React).</li>
</ol>
<p><strong>Done when:</strong> Your local server returns <code>201</code> with <code>status: "PENDING"</code> (ignoring the injected <code>"CONFIRMED"</code>), returns <code>409</code> on duplicate submit, returns <code>422</code> with a structured <code>details</code> array on invalid input, and returns <code>500</code> without leaking any stack trace when you hit <code>/api/v1/debug/crash</code> (remember to delete <code>/api/v1/debug/crash</code> before committing to <code>main</code> or deploying).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">API Contract</span><span class="v">The agreed specification of URLs, HTTP methods, request/response JSON shapes, and status codes shared between FE and BE.</span></div>
<div class="kv"><span class="k">Resource</span><span class="v">A domain entity addressed by a plural noun URL (e.g., <code>/api/v1/appointments</code>) rather than an action verb.</span></div>
<div class="kv"><span class="k">Idempotent</span><span class="v">An operation whose repeated identical calls leave the server resource in the same state as a single call.</span></div>
<div class="kv"><span class="k">Partial Unique Index</span><span class="v">A MongoDB unique index applied only to documents matching a filter (e.g., active appointments excluding <code>CANCELLED</code>), preventing race-condition double bookings while still allowing cancelled slots to be re-booked.</span></div>
<div class="kv"><span class="k">Response Envelope</span><span class="v">A consistent outer JSON wrapper (<code>{ success, data / error }</code>) used by every endpoint in the project.</span></div>
<div class="kv"><span class="k">Mass Assignment</span><span class="v">An attack where a client injects extra fields (like <code>role</code> or <code>status</code>) that the server blindly saves.</span></div>
<div class="kv"><span class="k">Centralized Error Handler</span><span class="v">Express's single 4-argument middleware <code>(err, req, res, _next)</code> that formats all errors safely in one place.</span></div>
<div class="kv"><span class="k">OpenAPI</span><span class="v">An industry-standard YAML/JSON format for describing REST APIs so docs, mocks, and client types can be generated.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Design URLs around plural resource nouns under <code>/api/v1/...</code> and let HTTP verbs (<code>GET</code>, <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>) carry the action.</li>
<li>Protect non-idempotent <code>POST</code> actions (like booking a slot) against double-clicks using domain uniqueness checks (<code>409 Conflict</code>), and understand why <code>DELETE</code> remains idempotent even when a retry returns <code>404</code>.</li>
<li>Use exact HTTP status codes (<code>200</code>/<code>201</code>/<code>204</code>/<code>400</code>/<code>401</code>/<code>403</code>/<code>404</code>/<code>409</code>/<code>422</code>/<code>500</code>) — never wrap failures inside <code>200 OK</code>.</li>
<li>Enforce one response envelope and one error shape through a shared <code>AppError</code> class and a single 4-argument Express 5 error middleware that hides internal stack traces.</li>
<li>Never trust client validation: validate types and formats on the server, whitelist allowed fields to block Mass Assignment, and cap JSON body size.</li>
<li>Freeze <code>docs/api-contract.md</code> on Day 1 of every iteration so frontend and backend teammates build in parallel using mocks and integrate cleanly.</li>
</ul>

<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Express Official Guide — Error Handling</span><span class="lc-sub">How Express 4 and Express 5 catch synchronous and async errors in centralized 4-argument middleware.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/migrating-5.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Express Official Guide — Migrating to Express 5</span><span class="lc-sub">Official reference on Express 5 changes, including automatic forwarding of rejected async route promises.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Response Status Codes</span><span class="lc-sub">Complete reference for 2xx, 4xx, and 5xx semantics aligned with RFC 9110.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Industry checklist for input validation, status codes, content-type enforcement, and safe error handling.</span></span>
</a>
<a class="link-card" href="/courses/nodejs/learn?lessonSlug=nodejs-6-1-tai-nguyen-phuong-thuc">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Node.js Course — Chapter 6 (REST API Design)</span><span class="lc-sub">Deep-dive track on resources, status codes, Zod schema validation, pagination, ETag, and idempotency keys.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 2 · Bài 2.3 · Iteration 1 — Thiết kế API Backend (FLM Buổi 7–16 · CLO2, CLO3)</span>
<h2>Chốt hợp đồng API trước, hoặc thức trắng đêm trước buổi review để sửa cả hai đầu</h2>
<p class="lead">Một bài lab CRUD cá nhân vẫn chạy được dù mỗi route tự chế một kiểu URL và JSON. Nhưng một nhóm 5 người làm đồ án WDP301 sẽ vỡ trận ngay nếu không có chung một <strong>hợp đồng API (API contract)</strong>. Bài này dạy bạn cách đặt URL tài nguyên chuẩn REST, chọn đúng đủ 10 mã trạng thái HTTP, kiểm tra đầu vào ở server với một định dạng lỗi duy nhất trong Express 5, và giúp FE–BE làm việc song song bằng mock.</p>

<div class="callout ok"><strong>Vị trí trong giáo trình WDP301 (FLM):</strong> Phần này ứng với <strong>buổi 7–16 của FLM</strong> (Iteration 1, pha Construction: làm rõ yêu cầu, thiết kế phần mềm, code, tự kiểm và tích hợp). Bài gắn trực tiếp với <strong>CLO2</strong> (thiết kế module/MVC nhất quán), <strong>CLO3</strong> (xây backend Node.js/Express chắc tay), và giúp bạn trả lời gọn các câu hỏi kiến tạo <strong>CQ4.2</strong> (mỗi màn hình thực hiện giao dịch gì) cùng <strong>CQ4.3</strong> (tổ chức mã và quy ước đặt tên của cả nhóm).</div>

<p>Phần nền Express và Mongoose CRUD cơ bản bạn đã học ở <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> và ôn khung phân lớp ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Bài 2.1</a> cùng <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2 (Thiết kế SDS &amp; schema MongoDB)</a>. Nếu muốn học sâu phần thiết kế REST và kiểm tra lược đồ bằng thư viện (như Zod) từ gốc, xem thêm khoá Node.js từ <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-1-tai-nguyen-phuong-thuc">Bài 6.1</a> tới <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-5-hop-dong-api">Bài 6.5</a> và khoá <a href="/courses/api-design">API &amp; System Design</a>. Ở đây, ta tập trung trọn vào thứ quyết định <strong>dự án nhóm</strong> sống sót qua 3 lần On-going Assessment và kỳ OJT ở công ty.</p>

<h3>Vì sao nhóm không có hợp đồng API thường "vỡ trận" sát ngày chấm?</h3>
<p>Hãy tưởng tượng <strong>API contract (hợp đồng API)</strong> giống như <strong>bản vẽ ổ cắm 3 chấu</strong> hai xưởng thống nhất trước khi bắt tay sản xuất. Xưởng A làm ổ cắm âm tường (Backend); Xưởng B làm phích cắm (Frontend). Chỉ cần chốt trước khoảng cách chân, điện áp và quy tắc an toàn ngay ngày đầu, hai xưởng làm ở hai nơi khác nhau suốt tuần, đến thứ Sáu cắm vào là ăn khớp ngay.</p>
<p>Ngược lại, đây là kịch bản quen thuộc ở phòng lab FPTU khi nhóm bỏ qua bước chốt hợp đồng đầu Iteration 1: Bạn A viết <code>GET /api/getAllAppointments</code> trả thẳng mảng <code>[...]</code>. Bạn B viết <code>POST /api/appointment/add</code> trả <code>{ ok: true, item: {...} }</code>. Bạn C viết <code>DELETE /api/deleteDoctor</code> trả HTTP <code>200</code> kèm <code>{ err: "không thấy" }</code>. Hai tối trước buổi review/On-going Iteration 1 (thường 45 phút/nhóm theo FLM), bạn làm React ghép API vào giao diện và phát hiện mỗi endpoint một kiểu URL, một kiểu bọc dữ liệu, một kiểu báo lỗi. Nửa màn hình không hiện được thông báo lỗi, cả nhóm thức trắng sửa vội, lên demo gặp giảng viên hỏi hai câu là lộ hết.</p>
<div class="note-ct">Trên web thật <strong>cuongthai.com</strong>, frontend Next.js và backend Express + TypeScript dùng chung một định dạng phản hồi và một định dạng lỗi kiểm tra đầu vào cho toàn hệ thống. Kể cả khi một người tự làm cả hai đầu, có hợp đồng thống nhất giúp giao diện không bị lỗi ngầm mỗi khi form gửi dữ liệu sai.</div>

<h3>1. Tài nguyên (Resource), URL số nhiều, động từ HTTP và tính luỹ đẳng (Idempotent)</h3>
<p>Trong kiến trúc <strong>REST</strong> (Representational State Transfer — truyền tải trạng thái đại diện), URL chỉ định <strong>tài nguyên (resource)</strong> — tức là danh từ, còn <strong>động từ HTTP (HTTP method)</strong> diễn tả hành động. Nhét động từ vào URL vừa lặp lại việc HTTP đã làm sẵn, vừa khiến 5 người trong nhóm cãi nhau vô tận giữa <code>/createAppointment</code>, <code>/addBooking</code> và <code>/newAppointment</code>.</p>

<table>
<thead>
<tr><th>Quy tắc đặt URL</th><th>Cách viết rối (tránh trong đồ án nhóm)</th><th>Hợp đồng REST sạch</th><th>Vì sao có ích cho cả nhóm</th></tr>
</thead>
<tbody>
<tr><td>Danh từ số nhiều</td><td><code>/api/v1/appointment</code></td><td><code>/api/v1/appointments</code></td><td>Một luật duy nhất: tập hợp luôn số nhiều; một phần tử gắn thêm <code>/:id</code>.</td></tr>
<tr><td>Hành động nằm ở HTTP method</td><td><code>POST /api/v1/deleteAppointment</code></td><td><code>DELETE /api/v1/appointments/:id</code></td><td>Đồng đội nhìn bảng route biết ngay ý định mà không cần mở file controller.</td></tr>
<tr><td>Tài nguyên lồng nhau (tối đa 2 cấp)</td><td><code>/api/v1/getSlotsByDoctor?doc=12</code></td><td><code>GET /api/v1/doctors/doc-12/slots</code></td><td>Thể hiện rõ quan hệ sở hữu mà URL vẫn ngắn gọn, dễ đọc.</td></tr>
<tr><td>Chữ thường, nối gạch ngang (kebab-case)</td><td><code>/api/v1/medicalRecords</code></td><td><code>/api/v1/medical-records</code></td><td>Tránh lỗi phân biệt hoa/thường giữa máy Windows, macOS và server Linux.</td></tr>
<tr><td>Chuyển trạng thái nghiệp vụ</td><td><code>POST /api/v1/appointments/apt-1</code></td><td><code>PATCH /api/v1/appointments/apt-1/cancel</code></td><td>Khi thao tác là một bước chuyển trạng thái có luật riêng, tách sub-action rõ ràng giúp client không được tự ý sửa bừa trường <code>status</code>.</td></tr>
</tbody>
</table>

<p>Tiếp theo là hai khái niệm giảng viên và nhà tuyển dụng rất hay hỏi: <strong>Safe (an toàn)</strong> — không làm thay đổi dữ liệu trên server, và <strong>Idempotent (luỹ đẳng)</strong> — gửi y nguyên một request 1 lần hay 5 lần thì trạng thái tài nguyên trên server sau cùng vẫn y hệt nhau (theo chuẩn HTTP Semantics RFC 9110).</p>
<p><strong>Liên tưởng đời thường:</strong> Nút bấm gọi thang máy ở hành lang là thao tác <strong>luỹ đẳng (idempotent)</strong>. Bạn bấm 1 cái hay sốt ruột bấm 10 cái liên tiếp, thang máy cũng chỉ lên tầng bạn đứng đúng 1 lần chứ không gọi 10 cái thang. Ngược lại, nút "Chuyển 500.000đ" nếu không có cơ chế chống trùng thì <strong>không luỹ đẳng</strong>: bấm 2 lần mất 1.000.000đ.</p>
<p><strong>Tình huống giả định "nếu… thì sao":</strong> Bệnh nhân đứng ở sảnh trường mạng Wi-Fi chập chờn, bấm nút "Đặt lịch khám" hai lần liên tiếp vì thấy trang quay chậm. Vì <code>POST</code> mặc định <strong>không luỹ đẳng</strong>, hai request bay tới Express. Nếu backend không chặn, cơ sở dữ liệu tạo ra 2 lịch hẹn trùng nhau! Trong đề tài mẫu Đặt lịch khám phòng khám, ta chặn bằng hai lớp: (1) luật nghiệp vụ cấm trùng cặp <code>(doctorId, slotId)</code> nên request thứ hai bị trả về <code>409 Conflict</code> — nhưng vì luật phòng khám cho phép đặt lại khung giờ khi lịch cũ đã ở trạng thái <code>CANCELLED</code>, một unique index thường trên <code>(doctorId, slotId)</code> sẽ chặn nhầm cả trường hợp đặt lại đó; nên trong MongoDB bạn cần tạo <strong>partial unique index (chỉ mục duy nhất có điều kiện)</strong> chỉ áp dụng cho các trạng thái đang hiệu lực (như <code>PENDING</code>/<code>CONFIRMED</code>, loại trừ <code>CANCELLED</code> — xem <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>) và bắt mã lỗi trùng khoá <code>E11000</code> để trả <code>409</code>, hoặc bỏ luật cho đặt lại cùng khung giờ đã huỷ; và (2) với các API nhạy cảm như thanh toán ở hệ thống thật, dùng thêm header <code>Idempotency-Key</code> (học sâu ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-5-hop-dong-api">khoá Node.js Bài 6.5</a>).</p>

<table>
<thead>
<tr><th>Động từ HTTP</th><th>Ý nghĩa CRUD</th><th>An toàn (Safe)?</th><th>Luỹ đẳng (Idempotent)?</th><th>Ví dụ trong app Đặt lịch khám</th></tr>
</thead>
<tbody>
<tr><td><code>GET</code></td><td>Đọc tài nguyên</td><td>Có</td><td>Có</td><td><code>GET /api/v1/appointments</code></td></tr>
<tr><td><code>POST</code></td><td>Tạo tài nguyên mới</td><td>Không</td><td><strong>Không</strong></td><td><code>POST /api/v1/appointments</code></td></tr>
<tr><td><code>PUT</code></td><td>Thay thế toàn bộ tài nguyên</td><td>Không</td><td>Có</td><td><code>PUT /api/v1/doctors/doc-12/schedule</code></td></tr>
<tr><td><code>PATCH</code></td><td>Cập nhật một phần / chuyển trạng thái</td><td>Không</td><td>Tuỳ cách viết (nên làm luỹ đẳng với chuyển trạng thái)</td><td><code>PATCH /api/v1/appointments/apt-1/cancel</code></td></tr>
<tr><td><code>DELETE</code></td><td>Xoá tài nguyên</td><td>Không</td><td>Có (trạng thái server vẫn là "đã xoá")</td><td><code>DELETE /api/v1/appointments/apt-1</code></td></tr>
</tbody>
</table>

<h3>2. Đúng đủ 10 mã trạng thái HTTP (Status Code) cả nhóm phải thuộc</h3>
<p><strong>Status code (mã trạng thái HTTP)</strong> không phải con số cho đẹp — trình duyệt, interceptor của axios, React Query và công cụ giám sát đều rẽ nhánh logic dựa vào đúng con số này. Tuyệt đối bỏ thói quen trả <code>200 OK</code> cho lỗi hay dùng <code>400</code> cho mọi thứ.</p>

<table>
<thead>
<tr><th>Mã</th><th>Tên chuẩn</th><th>Khi nào backend trả mã này</th><th>Lỗi sinh viên hay mắc</th></tr>
</thead>
<tbody>
<tr><td><code>200</code></td><td>OK</td><td><code>GET</code> thành công, hoặc <code>PUT</code>/<code>PATCH</code> cập nhật xong có trả body.</td><td>Trả <code>200</code> kèm <code>{ error: "Không tìm thấy" }</code> làm FE tưởng gọi thành công.</td></tr>
<tr><td><code>201</code></td><td>Created</td><td><code>POST</code> tạo mới tài nguyên thành công (nên kèm header <code>Location</code> trỏ tới URL bản ghi mới).</td><td>Trả <code>200</code> cho mọi lệnh tạo mới.</td></tr>
<tr><td><code>204</code></td><td>No Content</td><td><code>DELETE</code> xoá thành công và chủ đích <strong>không trả body</strong>.</td><td>Viết <code>res.status(204).json({ ok: true })</code> — chuẩn HTTP cắt bỏ body của 204!</td></tr>
<tr><td><code>400</code></td><td>Bad Request</td><td>Request sai ngay từ cú pháp/giao thức (JSON vỡ cú pháp, thiếu header bắt buộc, body là mảng thay vì object).</td><td>Dùng <code>400</code> cho cả lỗi thiếu ID lẫn lỗi chưa đăng nhập.</td></tr>
<tr><td><code>401</code></td><td>Unauthorized</td><td><strong>Chưa xác thực danh tính</strong> (chưa gửi token, token hết hạn hoặc giả). Hiểu ngắn gọn: "Bạn là ai?".</td><td>Nhầm với <code>403</code> — FE dựa vào <code>401</code> để gọi refresh token hoặc đẩy về trang Đăng nhập!</td></tr>
<tr><td><code>403</code></td><td>Forbidden</td><td>Đã đăng nhập rồi, nhưng <strong>không đủ quyền</strong> (ví dụ vai <code>PATIENT</code> đòi xoá lịch hoặc sửa lịch của bệnh nhân khác).</td><td>Trả <code>401</code> ở đây sẽ khiến FE lặp vô tận việc đá người dùng ra trang Login.</td></tr>
<tr><td><code>404</code></td><td>Not Found</td><td>Không tìm thấy route hoặc không có bản ghi ứng với ID (<code>apt-999</code>).</td><td>Trả <code>200</code> kèm <code>null</code> hoặc để lộ lỗi <code>500</code> vì <code>CastError</code> chưa bắt.</td></tr>
<tr><td><code>409</code></td><td>Conflict</td><td>Dữ liệu gửi lên hợp lệ, nhưng <strong>xung đột trạng thái hiện tại</strong> trên server (trùng email, khung giờ đã có người đặt).</td><td>Trả <code>400</code> hoặc để lọt lỗi <code>500</code> khi MongoDB báo trùng khoá <code>E11000</code>.</td></tr>
<tr><td><code>422</code></td><td>Unprocessable Content</td><td>JSON đúng cú pháp, nhưng giá trị các trường sai luật kiểm tra (tên quá ngắn, <code>slotId</code> sai định dạng).</td><td>Chỉ trả một câu chữ chung chung, không trả mảng <code>details</code> theo từng field cho form tô đỏ.</td></tr>
<tr><td><code>500</code></td><td>Internal Server Error</td><td>Lỗi bất ngờ của server hoặc hạ tầng (rớt CSDL, lỗi code chưa lường trước).</td><td>Đổ thẳng <code>err.stack</code> hoặc chuỗi kết nối CSDL ra trình duyệt.</td></tr>
</tbody>
</table>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">400</span><div class="lz-nbody"><div class="lz-ntitle">Không đọc nổi cú pháp request?</div><div class="lz-nsub">JSON vỡ cú pháp hoặc sai kiểu gốc &rarr; chặn ngay ở lớp parse body.</div></div></div>
<div class="lz-node"><span class="lz-badge">401</span><div class="lz-nbody"><div class="lz-ntitle">Chưa biết người gọi là ai?</div><div class="lz-nsub">Thiếu token hoặc JWT hết hạn &rarr; client cần đăng nhập lại (chi tiết ở Bài 3.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">403</span><div class="lz-nbody"><div class="lz-ntitle">Biết là ai rồi, nhưng không được phép?</div><div class="lz-nsub">Sai vai trò (PATIENT thay vì ADMIN) hoặc cố đụng tài nguyên của người khác (IDOR).</div></div></div>
<div class="lz-node"><span class="lz-badge">404</span><div class="lz-nbody"><div class="lz-ntitle">Đích đến không tồn tại?</div><div class="lz-nsub">Sai đường dẫn URL hoặc không có bản ghi với ID đó (<code>apt-999</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">422</span><div class="lz-nbody"><div class="lz-ntitle">JSON hợp lệ, nhưng giá trị trường sai?</div><div class="lz-nsub">Trả mảng <code>details: [{ field, issue }]</code> để React tô đỏ đúng từng ô nhập.</div></div></div>
<div class="lz-node"><span class="lz-badge">409</span><div class="lz-nbody"><div class="lz-ntitle">Trường hợp lệ, nhưng đụng dữ liệu đang có?</div><div class="lz-nsub">Khung giờ đã có người đặt hoặc email đã tồn tại &rarr; giữ form, nhắc người dùng chọn lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">500</span><div class="lz-nbody"><div class="lz-ntitle">Lỗi code hoặc sự cố hạ tầng bất ngờ?</div><div class="lz-nsub">Ghi log chi tiết phía server; chỉ trả thông báo chung an toàn về client.</div></div></div>
</div>

<p><strong>Lưu ý về <code>400</code> so với <code>422</code>:</strong> Chuẩn RFC 9110 chỉ định nghĩa ngữ nghĩa của từng mã, chứ không áp đặt duy nhất một cách dùng cho mọi API. Thực tế nhiều đội dùng <code>400</code> cho cả lỗi cú pháp lẫn lỗi validate dữ liệu, còn cách tách <code>400</code> (lỗi cú pháp) và <code>422</code> (lỗi giá trị trường) như trong bài là <strong>quy ước cả nhóm chọn — cách nào cũng đúng miễn toàn bộ API dùng nhất quán và ghi rõ vào <code>docs/api-contract.md</code>.</strong></p>

<div class="callout ok"><strong>Giải thích nhanh các thuật ngữ vừa gặp ở bảng trên:</strong>
<ul>
<li><strong>Interceptor (bộ đánh chặn):</strong> Hàm móc tự động chạy trong thư viện gọi HTTP như axios cho mọi request gửi đi (vd tự gắn token) hoặc mọi response trả về (vd gom xử lý lỗi <code>401</code>/<code>500</code> về một chỗ).</li>
<li><strong>Refresh token (mã làm mới phiên):</strong> Token sống lâu hơn để FE âm thầm xin cấp access token mới khi API trả <code>401</code>, tránh đá người dùng ra trang đăng nhập đột ngột (học chi tiết ở Bài 3.2).</li>
<li><strong>IDOR (Insecure Direct Object Reference):</strong> Lỗi bảo mật cho phép người dùng đã đăng nhập xem hoặc sửa tài nguyên của người khác chỉ bằng cách tự đổi <code>:id</code> trên URL (vd đổi sang <code>/appointments/apt-2</code> của bệnh nhân khác).</li>
<li><strong><code>CastError</code>:</strong> Lỗi của Mongoose khi tham số <code>:id</code> gửi lên không đúng định dạng <code>ObjectId</code> 24 ký tự hex của MongoDB; nếu không bắt lỗi này, Express sẽ trả <code>500</code> thay vì <code>400</code>/<code>404</code>.</li>
<li><strong><code>E11000</code>:</strong> Mã lỗi trùng khoá (duplicate key) do MongoDB ném ra khi vi phạm unique index (vd trùng email hoặc trùng khung giờ đang mở); error handler nên ánh xạ mã này sang <code>409 Conflict</code>.</li>
</ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả <code>200 OK</code> kèm <code>{ success: false, error: "..." }</code>.</strong> Nhiều bạn mới học gói mọi lỗi vào HTTP <code>200</code> vì nghĩ "đọc <code>res.data</code> cho tiện". Thực tế cách này phá vỡ mọi công cụ HTTP chuẩn: <code>fetch</code> thấy <code>res.ok === true</code>, interceptor bắt lỗi của axios (bạn sẽ viết ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a>) bị bỏ qua, tầng cache có thể lưu nhầm trang lỗi, còn hệ thống giám sát báo 0 lỗi trong khi người dùng không đặt lịch được. Luôn đi đôi đúng mã HTTP với phong bì JSON.</p></div>

<h3>3. Một định dạng phản hồi và một định dạng lỗi thống nhất cho cả nhóm</h3>
<p>Trước khi bất kỳ thành viên nào viết route thứ hai, cả nhóm chốt <strong>đúng hai khuôn JSON (response envelope — phong bì phản hồi)</strong> — một cho thành công, một cho lỗi — rồi ghi lên GitLab. Mọi module (Lịch hẹn, Bác sĩ, Tài khoản, Báo cáo) đều phải tuân thủ tuyệt đối:</p>
<ul>
<li><strong>Thành công:</strong> <code>{ "success": true, "data": ... }</code> (có thể thêm <code>"meta": { "page": 1, "limit": 20, "total": 45 }</code> với danh sách phân trang — xem <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Bài 3.3</a>). Ngoại lệ duy nhất: <code>204 No Content</code> có body rỗng.</li>
<li><strong>Lỗi:</strong> <code>{ "success": false, "error": { "code": "MA_LOI", "message": "Câu hiển thị cho người dùng", "details": [...] } }</code>. Vì sao cần cả <code>code</code> lẫn <code>message</code>? Vì câu chữ <code>message</code> có thể sửa dấu hoặc đổi sang tiếng Anh sau này, còn <code>code</code> (như <code>SLOT_ALREADY_BOOKED</code>) là mã cố định để code FE so sánh an toàn mà không bị vỡ khi sửa lời nhắn.</li>
</ul>
<p>Khi đi làm ở công ty, bạn cũng sẽ gặp chuẩn <strong>RFC 9457 (Problem Details for HTTP APIs)</strong> dùng <code>Content-Type: application/problem+json</code> với các trường <code>type</code>, <code>title</code>, <code>status</code>, <code>detail</code>. Nguyên lý cốt lõi hoàn toàn giống nhau: <strong>một khuôn lỗi duy nhất, đoán trước được cho toàn bộ API</strong>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · Client (React / RN)</span><span class="lz-v">Gửi request tới <code>/api/v1/...</code>; chỉ cần viết một chỗ đọc chung khuôn <code>{ success, data / error }</code>.</span></div>
<div class="lz-layer"><span class="lz-k">2 · Lớp đọc Body</span><span class="lz-v"><code>express.json({ limit: '100kb' })</code> đọc JSON an toàn và chặn gói tin quá cỡ; JSON hỏng nhảy thẳng tới error handler (<code>400</code>), còn gói vượt 100KB trả <code>413</code>.</span></div>
<div class="lz-layer"><span class="lz-k">3 · Middleware Validate</span><span class="lz-v">Kiểm tra kiểu dữ liệu, định dạng, lọc danh sách trắng (whitelist) vào <code>req.validatedBody</code>, đẩy dữ liệu sai về <code>422</code>.</span></div>
<div class="lz-layer"><span class="lz-k">4 · Controller &amp; Service</span><span class="lz-v">Chạy luật nghiệp vụ (vd chống đặt trùng lịch &rarr; ném <code>AppError(409)</code>), trả <code>200</code>/<code>201</code>/<code>204</code>.</span></div>
<div class="lz-layer"><span class="lz-k">5 · Error Handler tập trung</span><span class="lz-v">Một middleware 4 tham số duy nhất <code>(err, req, res, _next)</code> gom mọi <code>AppError</code>, lỗi JSON và lỗi crash về một định dạng lỗi chuẩn.</span></div>
</div>

<h3>4. Validate đầu vào ở server (không bao giờ tin client) &amp; góc nhìn kẻ xấu</h3>
<p>Sinh viên rất hay hỏi: "Em đã gắn <code>required</code> và kiểm tra form trên React rồi, sao còn phải validate lại ở Express cho tốn công?" Câu trả lời ngắn gọn: <strong>validate ở client chỉ để trải nghiệm người dùng mượt hơn, KHÔNG BAO GIỜ là lớp bảo vệ dữ liệu hay bảo mật</strong>.</p>
<p><strong>Góc kẻ xấu (chuyện gì xảy ra nếu server bỏ qua validate):</strong> Bất kỳ ai cũng mở được Terminal, Postman hoặc DevTools để bắn thẳng request <code>POST /api/v1/appointments</code> bỏ qua hoàn toàn giao diện React của bạn:</p>
<ul>
<li><strong>Mass Assignment (gán hàng loạt trường nhạy cảm):</strong> Nếu controller viết ẩu <code>Appointment.create(req.body)</code>, kẻ xấu chỉ cần gửi thêm <code>"status": "CONFIRMED", "role": "ADMIN"</code> vào JSON là tự duyệt lịch hoặc tự nâng quyền. (Đây là lỗ hổng kinh điển được nêu trong OWASP REST Security Cheat Sheet.) <strong>Cách phòng:</strong> Luôn dùng <strong>whitelist (danh sách trắng)</strong> — chỉ nhặt đúng các trường cho phép sang <code>req.validatedBody</code>, còn <code>status: "PENDING"</code> phải do server tự gán.</li>
<li><strong>Gửi sai kiểu &amp; chèn toán tử NoSQL (NoSQL Injection):</strong> Thay vì gửi chuỗi, kẻ xấu gửi <code>"slotId": { "$ne": "" }</code>. Nếu không kiểm chặt <code>typeof value === 'string'</code>, đối tượng truy vấn MongoDB có thể bị bẻ lái (bạn sẽ học chặn sâu hơn ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>).</li>
<li><strong>Gói tin khổng lồ làm tràn RAM:</strong> Gửi body JSON nặng hàng chục MB để làm treo VPS nhỏ của nhóm. <strong>Cách phòng:</strong> Luôn đặt giới hạn <code>express.json({ limit: '100kb' })</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — truyền thẳng <code>req.body</code> vào Mongoose hoặc tầng service.</strong> Viết <code>await Appointment.create(req.body)</code> giúp tiết kiệm đúng hai dòng gõ phím nhưng mở toang lỗ hổng Mass Assignment trên mọi endpoint. Luôn nhặt tường minh các trường đã qua validate (<code>{ patientName, doctorId, slotId, note }</code>), và mọi trường thuộc quyền server như <code>status</code>, <code>createdBy</code> hay <code>price</code> chỉ được gán ở server.</p></div>

<h3>5. Đánh phiên bản <code>/api/v1</code> ngay từ ngày đầu</h3>
<p>Thêm tiền tố <code>/api/v1</code> trước mọi đường dẫn chỉ tốn đúng 5 ký tự từ ngày đầu nhưng cứu nhóm khỏi cảnh đập đi làm lại về sau. Lý do thực tế trong WDP301: nhóm bạn có thể làm thêm app di động React Native dùng chung API này (xem <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Bài 5.3</a>). Với web, người dùng nhấn F5 là nhận code frontend mới; nhưng với app cài trên điện thoại, bạn <strong>không thể ép mọi người cập nhật app cùng lúc</strong>.</p>
<ul>
<li><strong>Thay đổi không phá vỡ (non-breaking — giữ nguyên <code>v1</code>):</strong> Thêm một trường tuỳ chọn mới trong JSON trả về (ví dụ thêm <code>doctorSpecialty</code> cạnh <code>doctorId</code>) hoặc thêm tham số lọc tuỳ chọn. Client cũ tự bỏ qua trường nó chưa biết.</li>
<li><strong>Thay đổi phá vỡ (breaking — phải bàn cả nhóm hoặc lên <code>v2</code>):</strong> Đổi tên <code>slotId</code> thành <code>timeSlot</code>, đổi kiểu dữ liệu từ chuỗi sang object, xoá bớt trường, hoặc đổi mã trả về từ <code>201</code> sang <code>200</code>.</li>
</ul>

<h3>6. Chạy Express 5 thật: middleware validate + error handler tập trung</h3>
<p>Hãy để ý một thói quen kiến trúc rất đáng học ở mã bên dưới: ta tách riêng <code>app.mjs</code> (dựng và export app Express) khỏi <code>server.mjs</code> (chỉ gọi <code>app.listen(PORT)</code>). Tách như vậy giúp bạn gọi thử toàn bộ hợp đồng HTTP ngay trong tiến trình mà không cần mở cổng, và cũng là nền để viết test API tự động ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>. Ngoài ra, từ <strong>Express 5</strong> (phát hành bản chính thức năm 2024; bài này chạy Express 5.3.0), promise bị reject trong handler <code>async</code> sẽ tự động chuyển thẳng tới error handler mà không cần bọc <code>try/catch</code> thủ công (xem thêm chi tiết ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-5-4-xu-ly-loi">khoá Node.js Bài 5.4</a>).</p>

<p>Đầu tiên là lớp lỗi chung (<code>errors.mjs</code>) và middleware kiểm tra đầu vào theo danh sách trắng (<code>validate.mjs</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// errors.mjs — Lớp lỗi nghiệp vụ dùng chung cho cả nhóm</span>
<span class="tok-keyword">export class</span> AppError <span class="tok-keyword">extends</span> Error {
  constructor(status, code, message, details = []) {
    <span class="tok-keyword">super</span>(message);
    <span class="tok-keyword">this</span>.name = <span class="tok-string">'AppError'</span>;
    <span class="tok-keyword">this</span>.status = status;
    <span class="tok-keyword">this</span>.code = code;
    <span class="tok-keyword">this</span>.details = details;
  }
}

<span class="tok-comment">// validate.mjs — Validate phía server + whitelist trường hợp lệ (chống Mass Assignment)</span>
<span class="tok-keyword">import</span> { AppError } <span class="tok-keyword">from</span> <span class="tok-string">'./errors.mjs'</span>;

<span class="tok-keyword">const</span> DOCTOR_ID_RE = /^doc-&#92;d+$/;
<span class="tok-keyword">const</span> SLOT_ID_RE = /^&#92;d{4}-&#92;d{2}-&#92;d{2}T&#92;d{2}:&#92;d{2}$/;

<span class="tok-keyword">export function</span> validateCreateAppointment(req, _res, next) {
  <span class="tok-keyword">const</span> body = req.body;
  <span class="tok-keyword">if</span> (!body || <span class="tok-keyword">typeof</span> body !== <span class="tok-string">'object'</span> || Array.isArray(body)) {
    <span class="tok-keyword">return</span> next(<span class="tok-keyword">new</span> AppError(<span class="tok-number">400</span>, <span class="tok-string">'INVALID_BODY'</span>, <span class="tok-string">'Body phải là một JSON object'</span>));
  }

  <span class="tok-keyword">const</span> details = [];
  <span class="tok-keyword">if</span> (<span class="tok-keyword">typeof</span> body.patientName !== <span class="tok-string">'string'</span> || body.patientName.trim().length &lt; <span class="tok-number">2</span>) {
    details.push({ field: <span class="tok-string">'patientName'</span>, issue: <span class="tok-string">'Bắt buộc, chuỗi tối thiểu 2 ký tự'</span> });
  }
  <span class="tok-keyword">if</span> (<span class="tok-keyword">typeof</span> body.doctorId !== <span class="tok-string">'string'</span> || !DOCTOR_ID_RE.test(body.doctorId)) {
    details.push({ field: <span class="tok-string">'doctorId'</span>, issue: <span class="tok-string">'Bắt buộc, đúng định dạng doc-&lt;số&gt; (vd: doc-12)'</span> });
  }
  <span class="tok-keyword">if</span> (<span class="tok-keyword">typeof</span> body.slotId !== <span class="tok-string">'string'</span> || !SLOT_ID_RE.test(body.slotId)) {
    details.push({ field: <span class="tok-string">'slotId'</span>, issue: <span class="tok-string">'Bắt buộc, đúng định dạng YYYY-MM-DDTHH:MM'</span> });
  }
  <span class="tok-keyword">if</span> (body.note !== <span class="tok-keyword">undefined</span> &amp;&amp; (<span class="tok-keyword">typeof</span> body.note !== <span class="tok-string">'string'</span> || body.note.length &gt; <span class="tok-number">200</span>)) {
    details.push({ field: <span class="tok-string">'note'</span>, issue: <span class="tok-string">'Nếu có, phải là chuỗi tối đa 200 ký tự'</span> });
  }

  <span class="tok-keyword">if</span> (details.length &gt; <span class="tok-number">0</span>) {
    <span class="tok-keyword">return</span> next(<span class="tok-keyword">new</span> AppError(<span class="tok-number">422</span>, <span class="tok-string">'VALIDATION_ERROR'</span>, <span class="tok-string">'Dữ liệu đầu vào không hợp lệ'</span>, details));
  }

  <span class="tok-comment">// Chỉ giữ đúng 4 trường hợp lệ — mọi trường lạ như status, role, price đều bị bỏ qua</span>
  req.validatedBody = {
    patientName: body.patientName.trim(),
    doctorId: body.doctorId,
    slotId: body.slotId,
    note: body.note ? body.note.trim() : <span class="tok-string">''</span>,
  };
  <span class="tok-keyword">return</span> next();
}</code></pre>

<p>Tiếp theo là app Express 5 (<code>app.mjs</code>) dùng kho lưu bộ nhớ <code>Map</code> (để chạy được ở mọi máy không cần cài MongoDB trước; sang Bài 2.4 bạn thay kho lưu bằng tầng repository Mongoose mà không phải đổi một dòng hợp đồng API nào):</p>
<pre><code class="language-javascript"><span class="tok-comment">// app.mjs — Express 5 app với /api/v1/appointments + error handler tập trung</span>
<span class="tok-keyword">import</span> express <span class="tok-keyword">from</span> <span class="tok-string">'express'</span>;
<span class="tok-keyword">import</span> { AppError } <span class="tok-keyword">from</span> <span class="tok-string">'./errors.mjs'</span>;
<span class="tok-keyword">import</span> { validateCreateAppointment } <span class="tok-keyword">from</span> <span class="tok-string">'./validate.mjs'</span>;

<span class="tok-comment">// Stub phân quyền tối giản chỉ để minh hoạ 401 vs 403 (Bài 3.2 thay bằng JWT thật)</span>
<span class="tok-keyword">function</span> requireRole(allowedRoles) {
  <span class="tok-keyword">return</span> (req, _res, next) =&gt; {
    <span class="tok-keyword">const</span> role = req.headers[<span class="tok-string">'x-demo-role'</span>];
    <span class="tok-keyword">if</span> (!role) <span class="tok-keyword">return</span> next(<span class="tok-keyword">new</span> AppError(<span class="tok-number">401</span>, <span class="tok-string">'UNAUTHORIZED'</span>, <span class="tok-string">'Cần đăng nhập trước khi thực hiện thao tác này'</span>));
    <span class="tok-keyword">if</span> (!allowedRoles.includes(role)) <span class="tok-keyword">return</span> next(<span class="tok-keyword">new</span> AppError(<span class="tok-number">403</span>, <span class="tok-string">'FORBIDDEN'</span>, <span class="tok-string">'Bạn không có quyền thực hiện thao tác này'</span>));
    <span class="tok-keyword">return</span> next();
  };
}

<span class="tok-keyword">export function</span> createApp() {
  <span class="tok-keyword">const</span> app = express();
  app.use(express.json({ limit: <span class="tok-string">'100kb'</span> }));

  <span class="tok-keyword">const</span> store = <span class="tok-keyword">new</span> Map();
  <span class="tok-keyword">let</span> seq = <span class="tok-number">1</span>;
  <span class="tok-keyword">const</span> router = express.Router();

  router.get(<span class="tok-string">'/'</span>, (_req, res) =&gt; {
    res.status(<span class="tok-number">200</span>).json({ success: <span class="tok-keyword">true</span>, data: Array.from(store.values()) });
  });

  router.get(<span class="tok-string">'/:id'</span>, (req, res) =&gt; {
    <span class="tok-keyword">const</span> item = store.get(req.params.id);
    <span class="tok-keyword">if</span> (!item) <span class="tok-keyword">throw new</span> AppError(<span class="tok-number">404</span>, <span class="tok-string">'RESOURCE_NOT_FOUND'</span>, &#96;Không tìm thấy lịch hẹn &#36;{req.params.id}&#96;);
    res.status(<span class="tok-number">200</span>).json({ success: <span class="tok-keyword">true</span>, data: item });
  });

  router.post(<span class="tok-string">'/'</span>, validateCreateAppointment, (req, res) =&gt; {
    <span class="tok-keyword">const</span> { patientName, doctorId, slotId, note } = req.validatedBody;
    <span class="tok-comment">// Chỉ minh hoạ trên kho bộ nhớ; bản MongoDB thật dựa vào partial unique index + bắt E11000 -&gt; 409</span>
    <span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> apt <span class="tok-keyword">of</span> store.values()) {
      <span class="tok-keyword">if</span> (apt.doctorId === doctorId &amp;&amp; apt.slotId === slotId &amp;&amp; apt.status !== <span class="tok-string">'CANCELLED'</span>) {
        <span class="tok-keyword">throw new</span> AppError(<span class="tok-number">409</span>, <span class="tok-string">'SLOT_ALREADY_BOOKED'</span>, <span class="tok-string">'Khung giờ này của bác sĩ đã có người đặt'</span>);
      }
    }
    <span class="tok-keyword">const</span> id = &#96;apt-&#36;{seq++}&#96;;
    <span class="tok-keyword">const</span> created = { id, patientName, doctorId, slotId, note, status: <span class="tok-string">'PENDING'</span> };
    store.set(id, created);
    res.status(<span class="tok-number">201</span>).location(&#96;/api/v1/appointments/&#36;{id}&#96;).json({ success: <span class="tok-keyword">true</span>, data: created });
  });

  router.patch(<span class="tok-string">'/:id/cancel'</span>, (req, res) =&gt; {
    <span class="tok-keyword">const</span> item = store.get(req.params.id);
    <span class="tok-keyword">if</span> (!item) <span class="tok-keyword">throw new</span> AppError(<span class="tok-number">404</span>, <span class="tok-string">'RESOURCE_NOT_FOUND'</span>, &#96;Không tìm thấy lịch hẹn &#36;{req.params.id}&#96;);
    <span class="tok-keyword">if</span> (item.status !== <span class="tok-string">'CANCELLED'</span>) item.status = <span class="tok-string">'CANCELLED'</span>;
    res.status(<span class="tok-number">200</span>).json({ success: <span class="tok-keyword">true</span>, data: item });
  });

  router.delete(<span class="tok-string">'/:id'</span>, requireRole([<span class="tok-string">'ADMIN'</span>]), (req, res) =&gt; {
    <span class="tok-keyword">if</span> (!store.has(req.params.id)) {
      <span class="tok-keyword">throw new</span> AppError(<span class="tok-number">404</span>, <span class="tok-string">'RESOURCE_NOT_FOUND'</span>, &#96;Không tìm thấy lịch hẹn &#36;{req.params.id}&#96;);
    }
    store.delete(req.params.id);
    res.status(<span class="tok-number">204</span>).end();
  });

  app.use(<span class="tok-string">'/api/v1/appointments'</span>, router);

  <span class="tok-comment">// CHỈ ĐỂ DEMO — XOÁ ROUTE NÀY trước khi merge vào main hoặc deploy!</span>
  <span class="tok-comment">// Route async ném lỗi bất ngờ — Express 5 tự động chuyển tới error handler</span>
  app.get(<span class="tok-string">'/api/v1/debug/crash'</span>, <span class="tok-keyword">async</span> () =&gt; {
    <span class="tok-keyword">throw new</span> Error(<span class="tok-string">'Secret DB URI: mongodb://admin:supersecret@10.0.0.5/clinic'</span>);
  });

  <span class="tok-comment">// Bắt mọi đường dẫn không tồn tại</span>
  app.use((req, _res, next) =&gt; {
    next(<span class="tok-keyword">new</span> AppError(<span class="tok-number">404</span>, <span class="tok-string">'ROUTE_NOT_FOUND'</span>, &#96;Không có endpoint &#36;{req.method} &#36;{req.originalUrl}&#96;));
  });

  <span class="tok-comment">// Error handler tập trung — PHẢI giữ đủ 4 tham số (err, req, res, _next)</span>
  app.use((err, _req, res, _next) =&gt; {
    <span class="tok-keyword">if</span> (err <span class="tok-keyword">instanceof</span> AppError) {
      <span class="tok-keyword">const</span> payload = { code: err.code, message: err.message };
      <span class="tok-keyword">if</span> (err.details.length &gt; <span class="tok-number">0</span>) payload.details = err.details;
      <span class="tok-keyword">return</span> res.status(err.status).json({ success: <span class="tok-keyword">false</span>, error: payload });
    }
    <span class="tok-keyword">if</span> (err.type === <span class="tok-string">'entity.parse.failed'</span>) {
      <span class="tok-keyword">return</span> res.status(<span class="tok-number">400</span>).json({
        success: <span class="tok-keyword">false</span>,
        error: { code: <span class="tok-string">'INVALID_JSON'</span>, message: <span class="tok-string">'JSON trong body không đúng cú pháp'</span> },
      });
    }
    <span class="tok-keyword">if</span> (err.type === <span class="tok-string">'entity.too.large'</span>) {
      <span class="tok-keyword">return</span> res.status(<span class="tok-number">413</span>).json({
        success: <span class="tok-keyword">false</span>,
        error: { code: <span class="tok-string">'PAYLOAD_TOO_LARGE'</span>, message: <span class="tok-string">'Dữ liệu gửi lên vượt quá giới hạn 100KB'</span> },
      });
    }
    <span class="tok-keyword">return</span> res.status(<span class="tok-number">500</span>).json({
      success: <span class="tok-keyword">false</span>,
      error: { code: <span class="tok-string">'INTERNAL_ERROR'</span>, message: <span class="tok-string">'Lỗi hệ thống, vui lòng thử lại sau'</span> },
    });
  });

  <span class="tok-keyword">return</span> app;
}</code></pre>

<p>Hai điểm quan trọng cần nắm trong <code>app.mjs</code> ở trên: (1) Nhánh <code>err.type === 'entity.too.large'</code> trả <code>413 Payload Too Large</code> khi client gửi gói vượt quá <code>express.json({ limit: '100kb' })</code> — lưu ý <code>413</code> là mã bổ sung nằm ngoài bộ 10 mã cốt lõi ở mục 2, và nếu thiếu nhánh này gói quá cỡ sẽ rơi vào <code>500 INTERNAL_ERROR</code>. (2) Vòng <code>for</code> kiểm trùng trong <code>POST /</code> <strong>chỉ để minh hoạ luật chống đặt trùng trên kho bộ nhớ <code>Map</code></strong>; kiểu đọc-rồi-ghi bằng JavaScript không chống được tình huống hai request đến cùng một mili-giây (race condition). Trên backend MongoDB thật, bạn phải dựa vào <strong>partial unique index</strong> trên <code>(doctorId, slotId)</code> (chỉ áp dụng khi <code>status</code> khác <code>CANCELLED</code>, hoặc bỏ luật cho đặt lại khung giờ đã huỷ) và bắt mã lỗi <code>E11000</code> trong error handler để trả <code>409 Conflict</code>.</p>

<p>Giờ xem tận mắt <strong>Demo 1</strong> gửi 5 request HTTP thật vào Express 5 chạy trong tiến trình (trên máy bạn, chạy <code>server.mjs</code> rồi gọi bằng Postman hoặc <code>curl</code> — kết quả giống hệt từng dòng):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-hop-dong-thanh-cong-va-loi.mjs — Kiểm chứng 201, 409, 422, 400, 404</span>
<span class="tok-keyword">import</span> { goi } <span class="tok-keyword">from</span> <span class="tok-string">'../../cong-cu/goi-app.mjs'</span>;
<span class="tok-keyword">import</span> { createApp } <span class="tok-keyword">from</span> <span class="tok-string">'./app.mjs'</span>;

<span class="tok-keyword">const</span> app = createApp();
<span class="tok-comment">// 1. POST hợp lệ — cố tình chèn thêm status:'CONFIRMED' và role:'ADMIN'</span>
<span class="tok-keyword">const</span> r1 = <span class="tok-keyword">await</span> goi(app, {
  method: <span class="tok-string">'POST'</span>,
  url: <span class="tok-string">'/api/v1/appointments'</span>,
  body: {
    patientName: <span class="tok-string">'Nguyen Van An'</span>, doctorId: <span class="tok-string">'doc-12'</span>,
    slotId: <span class="tok-string">'2026-12-15T09:00'</span>, note: <span class="tok-string">'Kham tong quat'</span>,
    status: <span class="tok-string">'CONFIRMED'</span>, role: <span class="tok-string">'ADMIN'</span>,
  },
});
<span class="tok-comment">// 2. Đặt trùng khung giờ -&gt; 409 | 3. Sai định dạng + chèn object -&gt; 422</span>
<span class="tok-comment">// 4. JSON hỏng cú pháp -&gt; 400 | 5. Thiếu bản ghi apt-999 -&gt; 404</span></code></pre>
<div class="out">=== 1. POST hop le (status/role gia bi bo qua) -&gt; 201 ===
HTTP 201 | Location: /api/v1/appointments/apt-1
{
  "success": true,
  "data": {
    "id": "apt-1",
    "patientName": "Nguyen Van An",
    "doctorId": "doc-12",
    "slotId": "2026-12-15T09:00",
    "note": "Kham tong quat",
    "status": "PENDING"
  }
}
=== 2. POST trung khung gio -&gt; 409 Conflict ===
HTTP 409
{
  "success": false,
  "error": {
    "code": "SLOT_ALREADY_BOOKED",
    "message": "Khung giờ này của bác sĩ đã có người đặt"
  }
}
=== 3. POST sai du lieu / chen object -&gt; 422 Validation Error ===
HTTP 422
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu đầu vào không hợp lệ",
    "details": [
      {
        "field": "patientName",
        "issue": "Bắt buộc, chuỗi tối thiểu 2 ký tự"
      },
      {
        "field": "doctorId",
        "issue": "Bắt buộc, đúng định dạng doc-&lt;số&gt; (vd: doc-12)"
      },
      {
        "field": "slotId",
        "issue": "Bắt buộc, đúng định dạng YYYY-MM-DDTHH:MM"
      }
    ]
  }
}
=== 4. POST JSON hong cu phap -&gt; 400 Bad Request ===
HTTP 400
{
  "success": false,
  "error": {
    "code": "INVALID_JSON",
    "message": "JSON trong body không đúng cú pháp"
  }
}
=== 5. GET lich hen khong ton tai -&gt; 404 Not Found ===
HTTP 404
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Không tìm thấy lịch hẹn apt-999"
  }
}</div>

<p>Hãy đọc kỹ Ca 1: phía client cố tình gian lận gửi <code>status: "CONFIRMED"</code> và <code>role: "ADMIN"</code>, nhưng bản ghi tạo ra vẫn mang <code>"status": "PENDING"</code> và không hề có trường <code>role</code>. Đọc tiếp Ca 3: kẻ xấu gửi <code>slotId: { "$ne": "" }</code> đã bị middleware chặn sạch bằng mã <code>422</code> ngay ở cổng vào trước khi kịp chạm tới tầng CSDL.</p>

<p>Giờ xem <strong>Demo 2</strong> chạy trọn 5 mã trạng thái còn lại (<code>200</code>, <code>204</code>, <code>401</code>, <code>403</code>, <code>500</code>), kèm minh hoạ tính luỹ đẳng của huỷ/xoá và che giấu lỗi hệ thống:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-idempotent-va-chong-loi-he-thong.mjs — Kiểm chứng 200, PATCH luỹ đẳng, 401/403, 204, 500</span>
<span class="tok-keyword">import</span> { goi } <span class="tok-keyword">from</span> <span class="tok-string">'../../cong-cu/goi-app.mjs'</span>;
<span class="tok-keyword">import</span> { createApp } <span class="tok-keyword">from</span> <span class="tok-string">'./app.mjs'</span>;

<span class="tok-keyword">const</span> app = createApp();
<span class="tok-keyword">await</span> goi(app, {
  method: <span class="tok-string">'POST'</span>, url: <span class="tok-string">'/api/v1/appointments'</span>,
  body: { patientName: <span class="tok-string">'Le Minh Chau'</span>, doctorId: <span class="tok-string">'doc-05'</span>, slotId: <span class="tok-string">'2026-12-16T14:00'</span> },
});
<span class="tok-comment">// 1. GET danh sách -&gt; 200 | 2a &amp; 2b. PATCH cancel 2 lần -&gt; đều 200 (luỹ đẳng)</span>
<span class="tok-comment">// 3a. DELETE chưa đăng nhập -&gt; 401 | 3b. DELETE vai PATIENT -&gt; 403</span>
<span class="tok-comment">// 4a. DELETE vai ADMIN -&gt; 204 (body rỗng) | 4b. DELETE lần 2 -&gt; 404</span>
<span class="tok-comment">// 5. GET /api/v1/debug/crash -&gt; Express 5 tự bắt lỗi async -&gt; 500 an toàn</span></code></pre>
<div class="out">=== 1. GET danh sach -&gt; 200 OK ===
HTTP 200
{
  "success": true,
  "data": [
    {
      "id": "apt-1",
      "patientName": "Le Minh Chau",
      "doctorId": "doc-05",
      "slotId": "2026-12-16T14:00",
      "note": "",
      "status": "PENDING"
    }
  ]
}
=== 2a. PATCH cancel lan 1 -&gt; 200 OK ===
HTTP 200
{
  "success": true,
  "data": {
    "id": "apt-1",
    "patientName": "Le Minh Chau",
    "doctorId": "doc-05",
    "slotId": "2026-12-16T14:00",
    "note": "",
    "status": "CANCELLED"
  }
}
=== 2b. PATCH cancel lan 2 (bam nham 2 lan) -&gt; 200 OK ===
HTTP 200
{
  "success": true,
  "data": {
    "id": "apt-1",
    "patientName": "Le Minh Chau",
    "doctorId": "doc-05",
    "slotId": "2026-12-16T14:00",
    "note": "",
    "status": "CANCELLED"
  }
}
=== 3a. DELETE chua dang nhap -&gt; 401 Unauthorized ===
HTTP 401
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Cần đăng nhập trước khi thực hiện thao tác này"
  }
}
=== 3b. DELETE voi role PATIENT -&gt; 403 Forbidden ===
HTTP 403
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Bạn không có quyền thực hiện thao tác này"
  }
}
=== 4a. DELETE voi role ADMIN lan 1 -&gt; 204 No Content ===
HTTP 204
(empty body)
=== 4b. DELETE voi role ADMIN lan 2 -&gt; 404 Not Found ===
HTTP 404
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Không tìm thấy lịch hẹn apt-1"
  }
}
=== 5. Async throw ngoai le -&gt; 500 (khong lo chuoi ket noi DB) ===
HTTP 500
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Lỗi hệ thống, vui lòng thử lại sau"
  }
}</div>

<p>Chú ý Ca 4a và 4b: lần <code>DELETE</code> đầu trả <code>204 No Content</code> (body rỗng), lần thứ hai trả <code>404 Not Found</code> — nhưng <code>DELETE</code> <strong>vẫn là thao tác luỹ đẳng (idempotent)</strong>! Tính luỹ đẳng xét theo <strong>trạng thái kết quả trên server</strong> (lịch hẹn <code>apt-1</code> đã biến mất sau 1 lần xoá và vẫn biến mất sau 2 lần xoá), chứ không đòi mọi lần gọi lặp lại phải trả cùng một mã HTTP. Còn ở Ca 5: ngoại lệ nội bộ chứa chuỗi kết nối MongoDB giả có mật khẩu, nhưng client chỉ nhận đúng mã <code>INTERNAL_ERROR</code> an toàn.</p>

<div class="callout warn"><strong>Cảnh báo về <code>/api/v1/debug/crash</code>:</strong> Route này <strong>chỉ để demo cục bộ</strong> nhằm chứng minh Express 5 bắt lỗi async mà không làm lộ thông tin nội bộ. <strong>Hãy xoá bỏ hoàn toàn trước khi merge vào nhánh <code>main</code>, nộp đồ án hoặc deploy</strong> — tuyệt đối không để route cố ý gây crash hay chuỗi kết nối giả trong backend thật.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — xoá nhầm tham số thứ 4 <code>_next</code> trong error handler Express, hoặc trả thẳng <code>err.message</code> khi lỗi <code>500</code>.</strong> Express nhận diện middleware bắt lỗi dựa đúng vào số tham số <code>fn.length === 4</code>: <code>(err, req, res, _next)</code>. Nếu thấy trình báo lỗi nhắc biến <code>next</code> không dùng rồi bạn xoá đi còn 3 tham số, Express coi nó là middleware thường và không bao giờ chạy vào hàm bắt lỗi đó nữa! Hãy đặt tên <code>_next</code>. Thứ hai, tuyệt đối không gửi <code>err.message</code> hay <code>err.stack</code> của lỗi <code>500</code> ra ngoài — stack trace làm lộ đường dẫn máy chủ, thư viện đang dùng và đôi khi cả chuỗi bí mật cho kẻ tấn công.</p></div>

<h3>7. Tài liệu API cho FE (bảng endpoint, ví dụ và OpenAPI)</h3>
<p>Một bản hợp đồng API chỉ nằm trong đầu người code backend thì không phải hợp đồng. Hãy lưu thành tệp <code>docs/api-contract.md</code> trên GitLab (và chép phần liên quan vào tài liệu SDS trên OneDrive). Dưới đây là mẫu bảng endpoint chuẩn điền sẵn cho đề tài mẫu Đặt lịch khám phòng khám mà bạn có thể chép dùng ngay (bản đầy đủ dạng Markdown đã có sẵn để nhóm copy):</p>

<table>
<thead>
<tr><th>Method</th><th>Đường dẫn</th><th>Quyền (thiết kế đích)</th><th>Request body</th><th>Mã thành công</th><th>Mã lỗi</th></tr>
</thead>
<tbody>
<tr><td><code>GET</code></td><td><code>/api/v1/appointments</code></td><td>Đã đăng nhập</td><td>Không (lọc theo query xem Bài 3.3)</td><td><code>200</code></td><td><code>401</code></td></tr>
<tr><td><code>GET</code></td><td><code>/api/v1/appointments/:id</code></td><td>Chủ lịch / Bác sĩ / Admin</td><td>Không</td><td><code>200</code></td><td><code>401</code>, <code>403</code>, <code>404</code></td></tr>
<tr><td><code>POST</code></td><td><code>/api/v1/appointments</code></td><td><code>PATIENT</code></td><td><code>{ patientName, doctorId, slotId, note? }</code></td><td><code>201</code></td><td><code>400</code>, <code>401</code>, <code>409</code>, <code>422</code></td></tr>
<tr><td><code>PATCH</code></td><td><code>/api/v1/appointments/:id/cancel</code></td><td>Chủ lịch / Admin</td><td>Không</td><td><code>200</code></td><td><code>401</code>, <code>403</code>, <code>404</code></td></tr>
<tr><td><code>DELETE</code></td><td><code>/api/v1/appointments/:id</code></td><td><code>ADMIN</code></td><td>Không</td><td><code>204</code></td><td><code>401</code>, <code>403</code>, <code>404</code></td></tr>
</tbody>
</table>
<p><strong>Lưu ý phạm vi (thiết kế đích so với bản demo Bài 2.3):</strong> Cột "Quyền (thiết kế đích)" ở trên là bảng phân quyền hoàn chỉnh cho đồ án của nhóm. Trong mã demo của bài này (<code>app.mjs</code>), ta mới gắn stub phân quyền <code>requireRole</code> lên duy nhất <code>DELETE</code> để minh hoạ <code>401</code> so với <code>403</code> (giúp bạn test nhanh <code>POST</code>/<code>GET</code>/<code>PATCH</code> mà chưa cần dựng đăng nhập); xác thực JWT thật, gác quyền trên mọi endpoint và kiểm tra quyền sở hữu (chống IDOR) sẽ làm trọn vẹn ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>.</p>

<p>Khi nhóm đã quen viết bảng Markdown, bước chuyên nghiệp hơn mà doanh nghiệp sử dụng là <strong>OpenAPI</strong> (trước đây gọi là Swagger): tệp YAML hoặc JSON chuẩn máy đọc được, mô tả toàn bộ endpoint, lược đồ dữ liệu, mã trạng thái và ví dụ. Công cụ như Swagger UI đọc thẳng tệp này để dựng trang tài liệu tương tác, đồng đội bấm "Try it out" ngay trên trình duyệt:</p>
<pre><code class="language-yaml"><span class="tok-comment"># docs/openapi.yaml (trích đoạn minh hoạ — chuẩn OpenAPI 3.1)</span>
openapi: 3.1.0
info:
  title: Clinic Booking API
  version: 1.0.0
paths:
  /api/v1/appointments:
    post:
      summary: Create a new clinic appointment
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [patientName, doctorId, slotId]
              properties:
                patientName: { type: string, minLength: 2 }
                doctorId: { type: string, pattern: '^doc-&#92;d+$' }
                slotId: { type: string, example: '2026-12-15T09:00' }
                note: { type: string, maxLength: 200 }
      responses:
        '201': { description: Appointment created }
        '409': { description: Doctor slot already booked }
        '422': { description: Validation failed with field details }</code></pre>

<div class="callout ok"><strong>Giảng viên chấm gì trong tài liệu SDS &amp; buổi review On-going?</strong> (1) Mỗi màn hình trong SRS/giao diện có ánh xạ rõ sang endpoint cụ thể không (CQ4.2)? (2) Bảng endpoint có đủ ví dụ request/response để thành viên khác đọc vào làm được ngay không? (3) Khi mở Postman gọi thử backend thật, mã trạng thái và khuôn JSON lỗi có khớp 100% với tài liệu nộp không?</div>

<h3>8. Làm việc song song FE–BE bằng hợp đồng + mock</h3>
<p>Lý do số 1 khiến đồ án sinh viên trễ hạn là "bẫy chờ nhau" ngay trong một iteration: các bạn FE ngồi không 10 ngày vì "BE chưa code xong API", tới 2 ngày cuối mới lao vào làm giao diện React trong hoảng loạn. Hợp đồng API + dữ liệu giả lập (<strong>mock</strong>) tháo hoàn toàn nút thắt đó:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Ngày 1</span><span class="lz-t">Chốt hợp đồng lên GitLab</span><span class="lz-d">FE và BE ngồi cùng nhau 30 phút chốt URL, tên field, status code và khuôn lỗi vào <code>docs/api-contract.md</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Ngày 2–7</span><span class="lz-t">Hai bên code song song</span><span class="lz-d">BE dựng Express + MongoDB. Cùng lúc, FE dựng form React, trạng thái loading và khung báo lỗi 422/409 chạy trên một lớp mock trả đúng khuôn JSON đã chốt.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Ngày 8</span><span class="lz-t">Đổi mock sang API thật</span><span class="lz-d">BE merge xong endpoint; FE chỉ việc đặt biến môi trường trong <code>.env</code> thành <code>VITE_USE_MOCK=false</code> (Vite chỉ lộ ra trình duyệt các biến có tiền tố <code>VITE_</code>) để gọi thẳng sang <code>http://localhost:19960/api/v1</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Ngày 9–10</span><span class="lz-t">Kiểm tích hợp trước demo</span><span class="lz-d">Hai bên test đủ ca thành công, ca trùng lịch 409 và ca sai trường 422 từ đầu tới cuối trước buổi review.</span></div>
</div>

<p>Một lớp gọi API có công tắc mock ở phía React thực tế chỉ gọn chừng này (mã minh hoạ, chưa cần thư viện ngoài):</p>
<pre><code class="language-javascript"><span class="tok-comment">// client/src/api/appointments.api.js (minh hoạ lớp gọi API phía FE có công tắc mock)</span>
<span class="tok-keyword">const</span> USE_MOCK = import.meta.env.VITE_USE_MOCK === <span class="tok-string">'true'</span>;
<span class="tok-keyword">const</span> API_BASE = import.meta.env.VITE_API_URL || <span class="tok-string">'http://localhost:19960/api/v1'</span>;

<span class="tok-keyword">export async function</span> createAppointment(payload) {
  <span class="tok-keyword">if</span> (USE_MOCK) {
    <span class="tok-comment">// Trả đúng khuôn JSON đã chốt trong docs/api-contract.md</span>
    <span class="tok-keyword">if</span> (payload.slotId === <span class="tok-string">'2026-12-15T09:00'</span>) {
      <span class="tok-keyword">return</span> {
        ok: <span class="tok-keyword">false</span>, status: <span class="tok-number">409</span>,
        body: { success: <span class="tok-keyword">false</span>, error: { code: <span class="tok-string">'SLOT_ALREADY_BOOKED'</span>, message: <span class="tok-string">'Khung giờ này của bác sĩ đã có người đặt'</span> } },
      };
    }
    <span class="tok-keyword">return</span> {
      ok: <span class="tok-keyword">true</span>, status: <span class="tok-number">201</span>,
      body: { success: <span class="tok-keyword">true</span>, data: { id: <span class="tok-string">'apt-mock-1'</span>, ...payload, status: <span class="tok-string">'PENDING'</span> } },
    };
  }

  <span class="tok-keyword">const</span> res = <span class="tok-keyword">await</span> fetch(&#96;&#36;{API_BASE}/appointments&#96;, {
    method: <span class="tok-string">'POST'</span>,
    headers: { <span class="tok-string">'Content-Type'</span>: <span class="tok-string">'application/json'</span> },
    body: JSON.stringify(payload),
  });
  <span class="tok-keyword">return</span> { ok: res.ok, status: res.status, body: <span class="tok-keyword">await</span> res.json() };
}</code></pre>

<div class="callout warn"><strong>Bạn đang tự học một mình không có nhóm?</strong> Hãy tự đóng hai vai theo buổi: buổi sáng đội mũ <strong>Backend</strong> — viết <code>docs/api-contract.md</code>, dựng route Express và kiểm đủ mã trạng thái bằng script hoặc Postman. Buổi chiều đổi mũ <strong>Frontend</strong> — code giao diện React mà CHỈ nhìn vào <code>docs/api-contract.md</code>. Hễ thấy mình phải mở lại code backend để nhớ tên trường thì quay lại bổ sung ngay vào tài liệu hợp đồng!</div>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Trong các buổi review/On-going các iteration và thuyết trình cuối (hình thức, thời lượng buổi review trên lớp do giảng viên quyết định; theo FLM, On-going và thuyết trình cuối thường 45 phút/nhóm), giảng viên thường xoáy vào thiết kế API theo các câu hỏi sau (gắn với CQ4.2, CQ4.3, CLO2, CLO3):</p>
<ol>
<li><strong>"Vì sao nhóm em trả <code>409</code> khi đặt trùng khung giờ và <code>422</code> khi sai định dạng <code>slotId</code>, thay vì trả <code>400</code> cho cả hai?"</strong><br>
<strong>Trả lời tốt:</strong> "Tách <code>400</code> và <code>422</code> là quy ước cả nhóm em thống nhất và ghi rõ vào <code>docs/api-contract.md</code> (thực tế nhiều đội dùng chung <code>400</code> cho cả lỗi validate cũng hợp lệ miễn nhất quán ạ). Nhóm em chọn tách vì phía FE xử lý khác nhau: <code>422</code> kèm mảng <code>details</code> theo từng trường để form tô đỏ đúng ô nhập sai, <code>409</code> báo dữ liệu đúng định dạng nhưng xung đột trạng thái trong CSDL nên FE giữ form và nhắc chọn giờ khác, còn <code>400</code> chặn lỗi JSON hỏng cú pháp ngay tầng parse."<br>
<strong>Trả lời kém:</strong> "Em thấy bài mẫu trên mạng dùng 409 nên viết theo, miễn 4xx là được." <em>Vì sao kém:</em> Cho thấy không hiểu ý nghĩa HTTP ảnh hưởng tới logic FE thế nào.</li>
<li><strong>"Form React đã bắt buộc nhập <code>patientName</code> và ẩn ô <code>status</code> rồi, sao em còn phải validate lại ở server Express?"</strong><br>
<strong>Trả lời tốt:</strong> "Vì người dùng hoặc kẻ xấu có thể gọi thẳng API bằng Postman hoặc <code>curl</code> bỏ qua hoàn toàn React ạ. Nếu server không validate và lọc danh sách trắng, họ gửi <code>status: 'CONFIRMED'</code> (lỗi Mass Assignment) hoặc gửi object kiểu <code>{ '$ne': '' }</code> sẽ làm hỏng dữ liệu hoặc gây lỗ hổng bảo mật."<br>
<strong>Trả lời kém:</strong> "Để kiểm tra hai lần cho chắc phòng khi code React bị lỗi." <em>Vì sao kém:</em> Bỏ sót nguyên tắc cốt lõi là không bao giờ tin dữ liệu từ client.</li>
<li><strong>"Gọi <code>DELETE /api/v1/appointments/apt-1</code> hai lần: lần 1 trả <code>204</code>, lần 2 trả <code>404</code>. Vậy <code>DELETE</code> có còn luỹ đẳng (idempotent) không?"</strong><br>
<strong>Trả lời tốt:</strong> "Có ạ. Theo chuẩn HTTP (RFC 9110), tính luỹ đẳng xét theo trạng thái tài nguyên trên server chứ không bắt buộc mã trả về phải giống nhau. Xoá 1 lần hay 5 lần thì bản ghi <code>apt-1</code> trên server đều ở trạng thái không tồn tại."<br>
<strong>Trả lời kém:</strong> "Không ạ, vì 204 với 404 khác nhau." <em>Vì sao kém:</em> Nhầm giữa mã phản hồi và tác động lên trạng thái server.</li>
<li><strong>"Làm sao nhóm em không bị cảnh FE ngồi chờ BE code xong mới làm được giao diện trong Iteration 1?"</strong><br>
<strong>Trả lời tốt:</strong> "Ngay ngày đầu Iteration 1, FE và BE cùng chốt tệp <code>docs/api-contract.md</code> lên GitLab gồm bảng endpoint, ví dụ request/response và mã lỗi chuẩn. BE code Express + MongoDB, còn FE dựng giao diện trên hàm mock trả đúng khuôn JSON đó; lúc ghép chỉ cần tắt công tắc mock (<code>VITE_USE_MOCK=false</code>) để gọi thẳng sang backend thật."<br>
<strong>Trả lời kém:</strong> "FE chờ BE đẩy code ngày thứ 10 rồi thức đêm sửa lại tên field cho khớp." <em>Vì sao kém:</em> Tự phơi bày quy trình làm việc nhóm yếu (ảnh hưởng CLO4).</li>
</ol>
<p><strong>Câu trắc nghiệm tình huống nhanh:</strong> Một người dùng đã đăng nhập với vai trò <code>PATIENT</code> gửi request <code>DELETE /api/v1/appointments/apt-1</code> (yêu cầu vai trò <code>ADMIN</code>). Express nên trả mã nào? <strong>(A)</strong> <code>401 Unauthorized</code> · <strong>(B)</strong> <code>403 Forbidden</code> · <strong>(C)</strong> <code>404 Not Found</code> · <strong>(D)</strong> <code>422 Unprocessable Content</code>.<br>
<strong>Đáp án: (B) <code>403 Forbidden</code>.</strong> Server đã nhận diện được người dùng (đã đăng nhập), nên trả <code>401</code> là sai và sẽ làm FE tự động đá người dùng ra trang đăng nhập; họ chỉ không đủ quyền thực hiện thao tác đó.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Làm theo kiểu Contract-first (API-first — ưu tiên hợp đồng trước):</strong> Là quy trình viết và duyệt bản đặc tả OpenAPI YAML <em>trước khi</em> ai đó viết dòng code BE hay FE đầu tiên, biến tệp đặc tả thành nguồn sự thật duy nhất. Mọi thay đổi phá vỡ hợp đồng đều cần đồng thuận từ các đội gọi API.</li>
<li><strong>Tự sinh mock server và kiểu dữ liệu:</strong> Thay vì tự viết hàm giả bằng tay, doanh nghiệp dùng <strong>Prism</strong> (công cụ CLI mã nguồn mở đọc tệp OpenAPI để dựng ngay một mock HTTP server trả dữ liệu giả đúng hợp đồng) hoặc <strong>MSW — Mock Service Worker</strong> (thư viện chặn request <code>fetch</code>/axios ngay trong trình duyệt hoặc bài test để trả dữ liệu giả mà code FE vẫn gọi URL thật). Đồng thời họ sinh tự động kiểu TypeScript từ OpenAPI để tránh gõ nhầm <code>patient_name</code> thay vì <code>patientName</code>.</li>
<li><strong>Thư viện lược đồ &amp; truy vết lỗi:</strong> Ở dự án thực tế bằng Node.js, đội ngũ thay các câu lệnh <code>if</code> viết tay bằng thư viện kiểm tra lược đồ (schema validation) như <strong>Zod</strong>, <strong>Joi</strong>, hoặc <strong>Valibot</strong> (thư viện validate schema siêu nhẹ, tách nhỏ theo từng hàm để giảm kích thước bundle). Họ cũng thường áp dụng chuẩn RFC 9457 kèm <strong><code>requestId</code></strong> (mã định danh duy nhất gắn cho từng request, vừa ghi vào log server vừa trả về trong JSON lỗi để kỹ sư tra ra ngay đúng dòng stack trace của lỗi <code>500</code> mà không làm lộ chi tiết kỹ thuật ra người dùng).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Khi đi phỏng vấn OJT ở FPT Software hoặc vị trí Fresher/Junior Fullstack, bạn rất dễ gặp 3 câu này:</p>
<ol>
<li><strong>"Phân biệt <code>401</code> với <code>403</code>, và phân biệt <code>PUT</code> với <code>PATCH</code>?"</strong><br>
<em>Cách trả lời gọn:</em> <code>401</code> là chưa xác thực (chưa đăng nhập hoặc token hỏng/hết hạn); <code>403</code> là đã xác thực nhưng không có quyền. <code>PUT</code> thay thế toàn bộ tài nguyên (luỹ đẳng); <code>PATCH</code> chỉ cập nhật một phần hoặc chuyển một trạng thái cụ thể.</li>
<li><strong>"Vì sao trong Express nên tách file <code>app.js</code> riêng khỏi <code>server.js</code>?"</strong><br>
<em>Cách trả lời gọn:</em> Tách <code>app</code> khỏi lệnh <code>app.listen()</code> giúp import thẳng <code>app</code> vào test tự động để kiểm tra toàn bộ route trong bộ nhớ mà không đụng cổng hay để sót tiến trình chạy ngầm.</li>
<li><strong>(Câu hành vi theo khung STAR) "Kể một lần FE và BE trong dự án nhóm của em lệch nhau khi tích hợp, và em xử lý thế nào?"</strong><br>
<em>Khung trả lời STAR gọn:</em> <strong>Situation (Bối cảnh):</strong> Đầu đồ án MERN WDP301, mỗi thành viên trả một kiểu JSON lỗi khác nhau. <strong>Task (Nhiệm vụ):</strong> Em đề xuất chuẩn hoá hợp đồng API trước đợt tích hợp Iteration 1. <strong>Action (Hành động):</strong> Em soạn <code>docs/api-contract.md</code>, viết chung lớp <code>AppError</code> cùng error handler tập trung ở Express, và tạo adapter mock trả đúng khuôn để FE làm song song. <strong>Result (Kết quả):</strong> Hai bên ghép API suôn sẻ, thông báo lỗi form chạy nhất quán trên mọi màn hình.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p>Tự tay chạy server Express 5 trên máy của bạn (Node 22 LTS + terminal hoặc Postman) và kiểm đủ hợp đồng:</p>
<ol>
<li>Tạo một thư mục mới, khởi tạo và cài Express bằng <code>npm init -y &amp;&amp; npm i express</code>, rồi tạo 4 tệp: <code>errors.mjs</code>, <code>validate.mjs</code>, <code>app.mjs</code> (lấy ở mục 6) và <code>server.mjs</code> dưới đây. Giữ đuôi <code>.mjs</code> (hoặc thêm <code>"type": "module"</code> vào <code>package.json</code> nếu dùng đuôi <code>.js</code>) để Node.js hỗ trợ cú pháp ES Module <code>import</code>/<code>export</code>:
<pre><code class="language-javascript"><span class="tok-comment">// server.mjs — Điểm chạy mở cổng 19960 (tách riêng khỏi app.mjs)</span>
<span class="tok-keyword">import</span> { createApp } <span class="tok-keyword">from</span> <span class="tok-string">'./app.mjs'</span>;

<span class="tok-keyword">const</span> PORT = Number(process.env.PORT || <span class="tok-number">19960</span>);
<span class="tok-keyword">const</span> app = createApp();

app.listen(PORT, () =&gt; {
  console.log(&#96;Clinic API v1 listening on http://localhost:&#36;{PORT}&#96;);
});</code></pre>
Khởi chạy server và thử gọi <code>POST</code> (gọi được ngay không cần token vì demo này mới gắn stub phân quyền cho <code>DELETE</code>):
<pre><code class="language-bash">node server.mjs
<span class="tok-comment"># Mở cửa sổ terminal thứ hai, gọi thử 201, 409 và 422 bằng curl:</span>
curl -i -X POST http://localhost:19960/api/v1/appointments &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"patientName":"An","doctorId":"doc-12","slotId":"2026-12-15T09:00","status":"CONFIRMED"}'</code></pre>
</li>
<li>Chạy lại y nguyên lệnh <code>curl</code> trên lần thứ hai và kiểm tra server trả về HTTP <code>409</code> kèm mã <code>SLOT_ALREADY_BOOKED</code>.</li>
<li>Tự thêm một endpoint mới cho chính đề tài dự án xuyên suốt bạn đã chọn ở Bài 0.7 (ví dụ <code>PATCH /api/v1/appointments/:id/note</code>) kèm middleware validate chỉ whitelist đúng trường <code>note</code>.</li>
<li>Viết bản <code>docs/api-contract.md</code> dài 1 trang cho module Iteration 1 của nhóm (chép mẫu bảng trong bài này) rồi đẩy lên GitLab (nếu tự học một mình, commit lên repo cá nhân trước khi mở code React).</li>
</ol>
<p><strong>Đạt khi:</strong> Server cục bộ trả <code>201</code> với <code>status: "PENDING"</code> (bỏ qua <code>"CONFIRMED"</code> gửi chui), trả <code>409</code> khi gửi trùng khung giờ, trả <code>422</code> kèm mảng <code>details</code> khi gửi thiếu/sai trường, và trả <code>500</code> không lộ stack trace khi gọi <code>/api/v1/debug/crash</code> (nhớ xoá route <code>/api/v1/debug/crash</code> trước khi commit lên <code>main</code> hoặc deploy).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">API Contract (Hợp đồng API)</span><span class="v">Bản đặc tả thống nhất về URL, động từ HTTP, cấu trúc JSON gửi/nhận và mã trạng thái giữa FE và BE.</span></div>
<div class="kv"><span class="k">Resource (Tài nguyên)</span><span class="v">Thực thể nghiệp vụ được định danh bằng URL danh từ số nhiều (vd <code>/api/v1/appointments</code>) thay vì động từ.</span></div>
<div class="kv"><span class="k">Idempotent (Luỹ đẳng)</span><span class="v">Tính chất một thao tác khi gọi lặp lại y hệt nhiều lần vẫn để lại trạng thái server giống như gọi đúng một lần.</span></div>
<div class="kv"><span class="k">Partial Unique Index (Chỉ mục duy nhất có điều kiện)</span><span class="v">Unique index trong MongoDB chỉ áp dụng cho bản ghi thoả điều kiện lọc (vd lịch chưa <code>CANCELLED</code>), chống đặt trùng khi 2 request đến cùng lúc mà vẫn cho đặt lại giờ đã huỷ.</span></div>
<div class="kv"><span class="k">Response Envelope (Phong bì phản hồi)</span><span class="v">Khung JSON bọc ngoài cố định (<code>{ success, data / error }</code>) dùng chung cho mọi endpoint của nhóm.</span></div>
<div class="kv"><span class="k">Mass Assignment (Gán hàng loạt)</span><span class="v">Lỗi bảo mật xảy ra khi server lưu thẳng <code>req.body</code>, cho phép kẻ xấu tự chèn trường nhạy cảm như <code>role</code> hay <code>status</code>.</span></div>
<div class="kv"><span class="k">Error Handler (Bộ xử lý lỗi tập trung)</span><span class="v">Middleware 4 tham số duy nhất <code>(err, req, res, _next)</code> của Express gom mọi lỗi về một định dạng an toàn.</span></div>
<div class="kv"><span class="k">OpenAPI</span><span class="v">Chuẩn tệp YAML/JSON máy đọc được để mô tả REST API, từ đó sinh trang tài liệu tương tác, mock và kiểu dữ liệu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đặt URL theo danh từ số nhiều dưới tiền tố phiên bản <code>/api/v1/...</code> và để động từ HTTP (<code>GET</code>, <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>) thể hiện hành động.</li>
<li>Bảo vệ thao tác không luỹ đẳng <code>POST</code> khỏi bấm đúp bằng kiểm tra duy nhất nghiệp vụ (<code>409 Conflict</code>), và hiểu vì sao <code>DELETE</code> vẫn luỹ đẳng kể cả khi lần gọi thứ hai trả <code>404</code>.</li>
<li>Dùng đúng đủ 10 mã trạng thái HTTP (<code>200</code>/<code>201</code>/<code>204</code>/<code>400</code>/<code>401</code>/<code>403</code>/<code>404</code>/<code>409</code>/<code>422</code>/<code>500</code>) — không bao giờ nhét lỗi vào <code>200 OK</code>.</li>
<li>Thống nhất một khuôn phản hồi và một khuôn lỗi qua lớp <code>AppError</code> cùng middleware xử lý lỗi 4 tham số duy nhất trong Express 5, tuyệt đối ẩn stack trace lỗi <code>500</code>.</li>
<li>Không bao giờ tin validate phía client: kiểm tra kiểu và định dạng ở server, whitelist trường hợp lệ để chặn Mass Assignment và giới hạn kích thước JSON body.</li>
<li>Chốt tệp <code>docs/api-contract.md</code> từ ngày đầu iteration để FE và BE làm việc song song bằng mock rồi ghép nối mượt mà.</li>
</ul>

<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Express — Error Handling</span><span class="lc-sub">Cách Express 4 và Express 5 bắt lỗi đồng bộ và bất đồng bộ trong middleware 4 tham số tập trung.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/migrating-5.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Express — Migrating to Express 5</span><span class="lc-sub">Tổng hợp thay đổi chính thức của Express 5, gồm cơ chế tự đẩy lỗi promise từ async handler tới error handler.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Response Status Codes</span><span class="lc-sub">Tra cứu đầy đủ ngữ nghĩa các mã trạng thái 2xx, 4xx, 5xx theo chuẩn RFC 9110.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Danh sách kiểm tra bảo mật REST API chuẩn ngành: validate đầu vào, status code, giới hạn payload và xử lý lỗi an toàn.</span></span>
</a>
<a class="link-card" href="/courses/nodejs/learn?lessonSlug=nodejs-6-1-tai-nguyen-phuong-thuc">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn: Khoá Node.js — Chương 6 (Thiết kế REST API)</span><span class="lc-sub">Lộ trình chuyên sâu về tài nguyên, mã trạng thái, validate bằng Zod, phân trang, ETag và Idempotency-Key.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — Mongoose for teams: validation, indexes, populate, pagination & repositories|||2.4 — Mongoose cho cả nhóm: validate, index, populate, phân trang & tầng repository",
      slug: "wdp301-d2-4-mongoose-sau",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Làm chủ Mongoose cho mã nguồn nhóm MERN: validate schema, index & explain, populate vs $lookup, phân trang ổn định, soft delete, transaction và tầng repository dễ test.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 2 · Lesson 2.4 · Iteration 1 — Team-Grade Mongoose &amp; Data Access (FLM Sessions 7–16 · CLO2, CLO3 · CQ3.2, CQ4.2, CQ4.3)</span>
<h2>Make Mongoose safe for a 5-person codebase: strict schemas, indexes, lean queries, stable pagination, soft delete, and a testable repository layer</h2>
<p class="lead">Writing <code>Appointment.find()</code> inside an Express controller works for a one-person homework assignment, then silently collapses in a team project: duplicate bookings slip past <code>validate()</code>, an unchecked <code>.populate()</code> leaks user fields, page 2 repeats items from page 1, and nobody can unit-test business rules without a live MongoDB server. In this lesson, you will build a production-grade Mongoose 9 data layer for <strong>ClinicBook (Team G03)</strong> and verify schema validation, generated query filters/options, and an in-memory repository service with real Node.js runs.</p>

<div class="callout ok"><strong>Where this lesson fits in the WDP301 syllabus (FLM):</strong> This lesson corresponds to <strong>Sessions 7–16</strong> of FPT University syllabus <strong>sylID 12037</strong> (<strong>CONSTRUCTION — Iteration 1</strong>: designing, coding, self-testing, and integrating backend modules). It directly serves <strong>CLO2</strong> (clean MVC/layered module and database design) and <strong>CLO3</strong> (building reliable Node.js/Express/MongoDB features), supports <strong>CLO4</strong> (team code quality), and prepares you for Constructive Questions <strong>CQ3.2</strong> (collection design), <strong>CQ4.2</strong> (database transactions per screen), and <strong>CQ4.3</strong> (module organization and team conventions) graded across all three <strong>On-going Assessments</strong> (20% each, 45 minutes/team, 180 rated LOC/student) and the <strong>Final Project Presentation</strong> (40%, 45 minutes/team, 720 rated LOC/student).</div>

<p>You already covered Mongoose basics in <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a>, saw a minimal CRUD model in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Lesson 2.1</a>, designed ClinicBook&#39;s 5 collections in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>, and froze the REST API contract in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>. If you want to explore MongoDB internals, B-tree indexes, and multi-document transactions from scratch in full depth, read <a href="/courses/mongodb/learn?lessonSlug=mgo-8-2-mongoose">MongoDB Lesson 8.2 (Mongoose)</a>, <a href="/courses/mongodb/learn?lessonSlug=mgo-8-3-mongoose-nang-cao">Lesson 8.3 (Advanced Mongoose)</a>, and <a href="/courses/mongodb/learn?lessonSlug=mgo-4-1-index-la-gi">Lesson 4.1 (Indexes)</a>. Here, we focus on the exact Mongoose patterns that keep a <strong>3–5 person WDP301 codebase</strong> fast, bug-resistant, and easy to review.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d2-4-mongoose-sau-a1.webp" alt="Illustration of the Repository pattern: a business service module on the left plugging cleanly through one shared interface into either a production MongoDB database or a fast in-memory test store on the right"></p>

<h3>1. Schema validation for a team: built-in, custom, enum, timestamps — and why <code>unique</code> is NOT a validator</h3>
<p>MongoDB itself is flexible by default: it will happily store <code>{ slotDate: "tomorrow", status: "VIP_BOSS" }</code> in the <code>appointments</code> collection if nothing stops it. In a 5-person project, <strong>Express request validation</strong> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>) is the front-door guard checking incoming HTTP requests, while the <strong>Mongoose Schema</strong> is the vault lock right before data touches MongoDB. Even if a teammate runs a seed script, writes a background job, or forgets a middleware on a new route, the schema refuses corrupt data.</p>

<p><strong>Everyday analogy:</strong> Express validation is the receptionist checking your ID card at the hospital entrance. Mongoose schema validation is the medical chart system refusing to save a prescription if the dosage is negative or the date is February 30. Having both means one human slip cannot corrupt clinic records.</p>

<p>Every team schema in WDP301 should standardize six essentials:</p>
<ul>
  <li><strong>Built-in validators &amp; sanitizers:</strong> <code>required</code>, <code>trim</code>, <code>lowercase</code>/<code>uppercase</code>, <code>minlength</code>/<code>maxlength</code>, <code>min</code>/<code>max</code>, and <code>match</code> (regex). Always write clear custom messages so your error handler can return structured <code>422</code> field details.</li>
  <li><strong>Shared <code>enum</code> constants:</strong> Export status arrays like <code>APPOINTMENT_STATUSES</code> from one module instead of copying <code>[&#39;PENDING&#39;, &#39;CONFIRMED&#39;, ...]</code> into five files. When the team adds <code>CHECKED_IN</code> in Iteration 2, you edit one place.</li>
  <li><strong>Custom validators (<code>validate: { validator, message }</code>):</strong> Built-in regex cannot catch impossible dates like <code>2026-02-30</code>, nor cross-field rules like "when <code>status</code> becomes <code>CANCELLED</code>, <code>cancelReason</code> must have at least 5 characters." Inside a custom validator, writing <code>typeof this.get === &#39;function&#39; ? this.get(&#39;status&#39;) : this.status</code> lets the function read sibling fields on both <code>doc.save()</code> (where <code>this</code> is a Document) and <code>findOneAndUpdate(..., { runValidators: true })</code> (where <code>this</code> is a Query). <strong>Important caveat:</strong> Mongoose update validators ONLY run on paths that actually appear in the update command. If someone calls <code>findOneAndUpdate({ _id }, { $set: { status: &#39;CANCELLED&#39; } }, { runValidators: true })</code> without including <code>cancelReason</code>, Mongoose skips <code>cancelReason</code>&#39;s validator completely and the cross-field rule is bypassed! For cross-field invariants during updates, always validate in the <strong>Service layer</strong> (as <code>cancelAndSoftDelete</code> does in Section 7) or load the document and call <code>doc.save()</code>.</li>
  <li><strong><code>timestamps: true</code>:</strong> Automatically creates and maintains <code>createdAt</code> and <code>updatedAt</code> as real BSON <code>Date</code> values — never maintain them manually in controllers.</li>
  <li><strong><code>strict: &#39;throw&#39;</code> (or strict default + Express whitelist):</strong> By default Mongoose silently strips unknown fields. Setting <code>strict: &#39;throw&#39;</code> catches typos (e.g., teammate writes <code>symptonNote</code> instead of <code>symptomNote</code>) and flags stray injected fields immediately during development and tests.</li>
  <li><strong><code>select: false</code> on sensitive fields:</strong> On schemas like <code>User</code>, mark <code>passwordHash: { type: String, select: false }</code> so ordinary queries and <code>.populate()</code> never leak password hashes by accident.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1 · HTTP Validation</span><span class="lz-v">Express middleware checks request syntax, whitelists allowed body fields, and rejects bad requests with <code>422</code> before touching models.</span></div>
  <div class="lz-layer"><span class="lz-k">2 · Mongoose Schema</span><span class="lz-v">Casts types (e.g., string &rarr; <code>ObjectId</code>), applies <code>trim</code>/<code>uppercase</code>, runs built-in &amp; custom validators, enforces <code>enum</code> and <code>strict</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3 · MongoDB Indexes</span><span class="lz-v">Enforces <code>unique</code> and <strong>partial unique</strong> constraints atomically on the database server — throws duplicate-key error <code>E11000</code> on clash.</span></div>
  <div class="lz-layer"><span class="lz-k">4 · Repository Mapper</span><span class="lz-v">Translates raw <code>E11000</code> and <code>ValidationError</code> into the team&#39;s uniform <code>AppError(409)</code> or <code>AppError(422)</code> contract.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — believing <code>unique: true</code> is a Mongoose validator.</strong> It is <strong>NOT</strong> a validator! Setting <code>unique: true</code> on <code>bookingCode</code> only tells Mongoose to ask MongoDB to build a unique index on that field. Calling <code>await doc.validate()</code> NEVER queries the database, so two duplicate documents both pass <code>validate()</code> silently. Duplicate enforcement happens only when MongoDB writes the document and throws error code <code>11000</code> (<code>E11000</code>). Two team consequences: (1) always catch <code>err.code === 11000</code> and convert it into <code>409 Conflict</code> instead of leaking <code>500</code>; (2) if your collection already has duplicate dirty test rows, MongoDB will fail to build the unique index until you clean them up.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>runValidators: true</code> on update queries (and assuming update validators catch omitted fields).</strong> Mongoose runs schema validators automatically on <code>doc.save()</code> and <code>Model.create()</code>, but <strong>skips validators by default</strong> on <code>updateOne()</code>, <code>updateMany()</code>, and <code>findOneAndUpdate()</code>! If a teammate runs <code>Appointment.findOneAndUpdate({ _id }, { status: &#39;INVALID_STATE&#39; })</code> without <code>{ runValidators: true }</code>, MongoDB happily saves garbage into your collection. Always pass <code>{ returnDocument: &#39;after&#39;, runValidators: true }</code> (note: <code>returnDocument: &#39;after&#39;</code> is the modern Mongoose 9 / MongoDB driver option replacing the legacy <code>new: true</code>). Even with <code>runValidators: true</code>, remember that update validators only execute on paths present in the update payload — so enforce cross-field rules in your Service layer or via <code>doc.save()</code>.</p></div>

<p>Let us prove all of this right now on real <strong>Mongoose 9</strong> — without needing a running MongoDB server — using <code>await doc.validate()</code> (note: in Mongoose 9, prefer async <code>await doc.validate()</code> over deprecated synchronous validation patterns). First, here is ClinicBook&#39;s shared model file <code>appointment.model.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-4-mongoose-sau/appointment.model.mjs</span>
import mongoose from 'mongoose';

export const APPOINTMENT_STATUSES = [
  'PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED',
];
export const ACTIVE_STATUSES = ['PENDING', 'CONFIRMED'];

<span class="tok-comment">// Custom validator: reject impossible dates such as 2026-02-30</span>
export function isRealCalendarDate(value) {
  if (typeof value !== 'string' || !/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y &amp;&amp; dt.getUTCMonth() === m - 1 &amp;&amp; dt.getUTCDate() === d;
}

const appointmentSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: [true, 'bookingCode is required'],
      trim: true,
      uppercase: true,
      match: [/^CB-&#92;d{6}$/, 'bookingCode must follow CB-XXXXXX format'],
      unique: true, <span class="tok-comment">// Database unique index, NOT a schema validator</span>
    },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'patientId is required'] },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: [true, 'doctorId is required'] },
    slotDate: {
      type: String,
      required: [true, 'slotDate is required'],
      validate: {
        validator: isRealCalendarDate,
        message: 'slotDate must be a valid calendar date (YYYY-MM-DD)',
      },
    },
    slotTime: {
      type: String,
      required: [true, 'slotTime is required'],
      match: [/^([01]&#92;d|2[0-3]):(00|30)$/, 'slotTime must be on a 30-minute boundary (HH:00 or HH:30)'],
    },
    patientPhone: {
      type: String,
      required: [true, 'patientPhone is required'],
      match: [/^0&#92;d{9}$/, 'patientPhone must be a 10-digit Vietnamese phone number'],
    },
    symptomNote: {
      type: String,
      required: [true, 'symptomNote is required'],
      trim: true,
      minlength: [5, 'symptomNote must be at least 5 characters'],
      maxlength: [500, 'symptomNote must be at most 500 characters'],
    },
    status: {
      type: String,
      enum: { values: APPOINTMENT_STATUSES, message: 'status "{VALUE}" is not supported' },
      default: 'PENDING',
    },
    cancelReason: {
      type: String,
      trim: true,
      maxlength: [200, 'cancelReason must be at most 200 characters'],
      default: null,
      validate: {
        validator: function (val) {
          <span class="tok-comment">// Runs on Document (save/validate), and on Query ONLY when cancelReason is in the update payload</span>
          const currentStatus = typeof this.get === 'function' ? this.get('status') : this.status;
          if (currentStatus === 'CANCELLED') {
            return typeof val === 'string' &amp;&amp; val.trim().length &gt;= 5;
          }
          return true;
        },
        message: 'cancelReason (min 5 chars) is required when status is CANCELLED',
      },
    },
    deletedAt: { type: Date, default: null },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true, collection: 'appointments', strict: 'throw' }
);

<span class="tok-comment">// BR-01: Partial unique index — use { $type: 'null' } (MongoDB rejects equality with null in partialFilterExpression; verify on real MongoDB)</span>
appointmentSchema.index(
  { doctorId: 1, slotDate: 1, slotTime: 1 },
  {
    name: 'uniq_active_doctor_slot',
    unique: true,
    partialFilterExpression: { deletedAt: { $type: 'null' }, status: { $in: ACTIVE_STATUSES } },
  }
);
appointmentSchema.index(
  { doctorId: 1, deletedAt: 1, slotDate: 1, slotTime: 1, _id: 1 },
  { name: 'idx_doctor_active_schedule' }
);
appointmentSchema.index(
  { patientId: 1, deletedAt: 1, createdAt: -1, _id: -1 },
  { name: 'idx_patient_history_cursor' }
);
appointmentSchema.index(
  { doctorId: 1, deletedAt: 1, createdAt: -1, _id: -1 },
  { name: 'idx_doctor_feed_cursor' }
);

export const Appointment =
  mongoose.models.TeamAppointment || mongoose.model('TeamAppointment', appointmentSchema);
export { appointmentSchema };</code></pre>

<p>Now run Demo 1 (<code>node chay/wdp301-d2-4-mongoose-sau/01-validate-va-unique-khong-can-db.mjs</code>) to watch <code>await doc.validate()</code> catch invalid fields, see two duplicate documents BOTH pass <code>validate()</code>, verify <code>strict: &#39;throw&#39;</code>, and print the exact index definitions Mongoose registers:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-4-mongoose-sau/01-validate-va-unique-khong-can-db.mjs (key excerpt)</span>
const dupA = new Appointment({
  bookingCode: 'CB-999999', patientId: PATIENT_ID, doctorId: DOCTOR_ID,
  slotDate: '2026-12-21', slotTime: '10:00', patientPhone: '0912345678',
  symptomNote: 'Kham tai mui hong lan 1',
});
const dupB = new Appointment({
  bookingCode: 'CB-999999', patientId: PATIENT_ID, doctorId: DOCTOR_ID,
  slotDate: '2026-12-21', slotTime: '10:00', patientPhone: '0987654321',
  symptomNote: 'Kham tai mui hong lan 2',
});
await dupA.validate();
await dupB.validate();
console.log('dupA.validate() -&gt; PASS');
console.log('dupB.validate() -&gt; PASS (Mongoose validate() NEVER checks MongoDB for duplicates!)');</code></pre>

<div class="out">=== 1. VALID DOCUMENT (await doc.validate()) ===
PASS -&gt; bookingCode=CB-100201, status=PENDING, deletedAt=null, symptomNote="Sot nhe va dau hong 2 ngay"

=== 2. INVALID DOCUMENT -&gt; MAP TO TEAM 422 DETAILS ===
BLOCKED (6 errors):
  - bookingCode: bookingCode must follow CB-XXXXXX format
  - cancelReason: cancelReason (min 5 chars) is required when status is CANCELLED
  - patientPhone: patientPhone must be a 10-digit Vietnamese phone number
  - slotDate: slotDate must be a valid calendar date (YYYY-MM-DD)
  - slotTime: slotTime must be on a 30-minute boundary (HH:00 or HH:30)
  - symptomNote: symptomNote must be at least 5 characters

=== 3. PROOF: unique: true IS AN INDEX, NOT A VALIDATOR ===
dupA.validate() -&gt; PASS
dupB.validate() -&gt; PASS (Mongoose validate() NEVER checks MongoDB for duplicates!)

=== 4. STRICT MODE (strict: "throw") BLOCKS STRAY FIELDS ===
STRICT_THROW -&gt; StrictModeError: Field &#96;isVipBypass&#96; is not in schema and strict mode is set to throw.

=== 5. SCHEMA INDEX DEFINITIONS SENT TO MONGODB ===
INDEX (field-level): keys={"bookingCode":1} opts={"unique":true}
INDEX uniq_active_doctor_slot: keys={"doctorId":1,"slotDate":1,"slotTime":1} opts={"name":"uniq_active_doctor_slot","unique":true,"partialFilterExpression":{"deletedAt":{"$type":"null"},"status":{"$in":["PENDING","CONFIRMED"]}}}
INDEX idx_doctor_active_schedule: keys={"doctorId":1,"deletedAt":1,"slotDate":1,"slotTime":1,"_id":1} opts={"name":"idx_doctor_active_schedule"}
INDEX idx_patient_history_cursor: keys={"patientId":1,"deletedAt":1,"createdAt":-1,"_id":-1} opts={"name":"idx_patient_history_cursor"}
INDEX idx_doctor_feed_cursor: keys={"doctorId":1,"deletedAt":1,"createdAt":-1,"_id":-1} opts={"name":"idx_doctor_feed_cursor"}</div>

<p>Read sections 3 and 5 of that real output side by side. Section 3 proves beyond doubt that <code>doc.validate()</code> cannot stop duplicate <code>bookingCode</code> values. Section 5 shows the exact index blueprints Mongoose hands to MongoDB — remember that <code>appointmentSchema.indexes()</code> only inspects declarations in Node.js memory, so always verify index creation on a real MongoDB server (Atlas or local <code>mongod</code>) before finalizing your schema.</p>

<h3>2. Indexes and reading <code>explain()</code> qualitatively — before your demo freezes</h3>
<p><strong>Everyday analogy:</strong> Imagine searching a 600-page medical textbook for every mention of "ibuprofen". Without an index at the back of the book, you flip every single page from page 1 to page 600 — that is a <strong>COLLSCAN</strong> (Collection Scan). With an alphabetical index at the back, you jump straight to pages 42, 189, and 411 in two seconds — that is an <strong>IXSCAN</strong> (Index Scan).</p>

<p>In Iteration 1 with 15 seed documents, a <code>COLLSCAN</code> feels instantaneous, so student teams ignore indexes completely. Then right before the Final Presentation, someone seeds realistic sample data or runs a load demo and the "My Appointments" page stalls for seconds while MongoDB scans every document in the collection. Designing indexes straight from your <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2 CRUD Matrix</a> takes ten minutes and prevents that crash.</p>

<p>Four index tools cover almost every WDP301 project:</p>
<ul>
  <li><strong>Compound index with the ESR rule:</strong> When one query filters and sorts on multiple fields, order your index keys by <strong>Equality &rarr; Sort &rarr; Range</strong>. For ClinicBook&#39;s doctor schedule query (filter <code>doctorId = X</code> and <code>deletedAt = null</code>, sort by <code>slotDate, slotTime, _id</code>), note that <code>deletedAt: null</code> is an <strong>Equality</strong> filter just like <code>doctorId = X</code> (not a range filter), so the index <code>{ doctorId: 1, deletedAt: 1, slotDate: 1, slotTime: 1, _id: 1 }</code> puts both equality fields first and the sort keys right after, allowing MongoDB to return rows already sorted without an expensive in-memory <code>SORT</code> stage. (Study ESR in depth at <a href="/courses/mongodb/learn?lessonSlug=mgo-4-3-compound-esr">MongoDB Lesson 4.3</a>.)</li>
  <li><strong>Partial unique index:</strong> Enforces uniqueness only on documents matching <code>partialFilterExpression</code> — essential when combining uniqueness with <code>status</code> or soft delete (Section 5).</li>
  <li><strong>TTL (Time-To-Live) index:</strong> Automatically expires temporary documents after a set number of seconds (e.g., OTP codes or expired refresh-token records in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>).</li>
  <li><strong>The trade-off rule:</strong> Every extra index makes <code>find()</code> faster, but makes <code>insert</code>/<code>update</code>/<code>delete</code> slightly slower and consumes RAM and disk because MongoDB must update every <strong>B-tree</strong> (a balanced multi-way search tree that keeps index keys sorted so MongoDB jumps to matching entries in a few hops instead of scanning the whole collection) on every write. Never blindly add <code>index: true</code> to every field — add an index only when a real screen query or business uniqueness rule needs it.</li>
</ul>

<p>Before reading an <code>explain()</code> output, lock down four terms you will see repeatedly:</p>
<ul>
  <li><strong>B-tree:</strong> The sorted, self-balancing tree data structure MongoDB uses to store index entries so lookups and range walks stay fast even as collections grow.</li>
  <li><strong><code>totalKeysExamined</code>:</strong> The total number of index key entries inside the B-tree that MongoDB inspected to locate matching documents — ideally close to <code>nReturned</code>.</li>
  <li><strong>Covered index (covered query):</strong> A query where every filtered and <code>.select()</code>ed field already lives inside the index, letting MongoDB answer directly from the index without reading full documents from disk (<code>totalDocsExamined === 0</code>).</li>
  <li><strong>In-memory <code>SORT</code> stage:</strong> When the query&#39;s <code>.sort()</code> order does not match an index order, MongoDB must buffer matching documents into RAM and sort them before returning — consuming memory and risking MongoDB&#39;s sort-memory limit on large lists.</li>
</ul>

<p>How do you verify whether MongoDB actually used your index? Run <code>.explain(&#39;executionStats&#39;)</code> in <code>mongosh</code> or Mongoose (illustrative code below — requires a running MongoDB Atlas or local MongoDB server; see <a href="/courses/mongodb/learn?lessonSlug=mgo-4-2-explain">MongoDB Lesson 4.2</a> for full measurement labs):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative code (run against MongoDB Atlas or local MongoDB — not executed in offline sandbox)</span>
const plan = await Appointment.find({
  doctorId,
  deletedAt: null,
})
  .sort({ slotDate: 1, slotTime: 1, _id: 1 })
  .limit(10)
  .explain('executionStats');

console.log({
  stage: plan.queryPlanner.winningPlan.stage,
  nReturned: plan.executionStats.nReturned,
  totalKeysExamined: plan.executionStats.totalKeysExamined,
  totalDocsExamined: plan.executionStats.totalDocsExamined,
});</code></pre>

<table>
<thead>
<tr><th>Metric in <code>explain(&#39;executionStats&#39;)</code></th><th>Healthy (indexed query)</th><th>Warning sign (needs fixing)</th><th>What it means qualitatively</th></tr>
</thead>
<tbody>
<tr><td>Winning plan stage</td><td><code>IXSCAN</code> (followed by <code>FETCH</code>)</td><td><code>COLLSCAN</code></td><td><code>COLLSCAN</code> reads every single document in the collection; latency grows linearly as data grows.</td></tr>
<tr><td><code>totalKeysExamined</code> vs <code>nReturned</code></td><td>Close to 1:1</td><td>Examines far more index keys than returned</td><td>The index prefix is too broad (for example, a Range field was put before an Equality field, breaking ESR).</td></tr>
<tr><td><code>totalDocsExamined</code> vs <code>nReturned</code></td><td>Close to 1:1 (or <code>0</code> for a covered index)</td><td>Examines far more documents than returned</td><td>MongoDB is pulling irrelevant documents off disk only to throw them away in memory.</td></tr>
<tr><td>Explicit <code>SORT</code> stage</td><td>Absent (sort satisfied by index order)</td><td><code>SORT</code> appears in plan</td><td>MongoDB had to buffer and sort results in RAM — risks hitting MongoDB&#39;s memory cap on large lists.</td></tr>
</tbody>
</table>

<h3>3. <code>populate()</code> vs <code>$lookup</code>, field selection with <code>select()</code>, and <code>lean()</code></h3>
<p>In ClinicBook, each <code>Appointment</code> stores <code>patientId</code> and <code>doctorId</code> as <code>ObjectId</code> references (decided in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>). When the frontend loads "Doctor&#39;s Appointment List", it wants the patient&#39;s <code>fullName</code> and <code>avatarUrl</code>, not a cryptic 24-character hex string. Mongoose gives you <code>.populate()</code>, while MongoDB natively provides the Aggregation stage <code>$lookup</code> — and mixing them up causes painful bugs in team code.</p>

<p><strong>Everyday analogy:</strong> Using <code>.populate()</code> is like pulling 10 appointment slips from Drawer A, writing down the 10 patient IDs on a sticky note, and making a <strong>second trip</strong> to Drawer B (<code>users</code>) to fetch their names. Using <code>$lookup</code> is handing one instruction sheet to the archive manager (MongoDB server) to join Drawer A and Drawer B inside the vault and hand you back the combined report.</p>

<table>
<thead>
<tr><th>Criterion</th><th>Mongoose <code>.populate()</code></th><th>MongoDB Aggregation <code>$lookup</code></th></tr>
</thead>
<tbody>
<tr><td>How it executes</td><td>Mongoose runs a <strong>second query</strong> (<code>{ _id: { $in: [...] } }</code>) and stitches results in Node.js memory.</td><td>Runs <strong>inside MongoDB</strong> as one aggregation pipeline (deep dive in <a href="/courses/mongodb/learn?lessonSlug=mgo-5-2-unwind-lookup">MongoDB Lesson 5.2</a>).</td></tr>
<tr><td>Best use case in WDP301</td><td>Simple detail pages or small paginated lists (10–20 rows) where you just need display fields like <code>doctor.fullName</code>.</td><td>Filtering, searching, sorting, or grouping by fields inside the joined collection (e.g., "appointments where doctor&#39;s specialty is Cardiology, sorted by doctor name").</td></tr>
<tr><td>Pagination safety when filtering child</td><td><strong>Dangerous!</strong> <code>.populate({ path: &#39;doctorId&#39;, match: { specialty: &#39;Cardio&#39; } })</code> still returns all 10 appointments with <code>doctorId: null</code> for non-matches, breaking page counts!</td><td><strong>Safe:</strong> put <code>$match</code> after <code>$lookup</code> and <code>$unwind</code>, then <code>$sort</code>, <code>$skip</code>, and <code>$limit</code> inside the pipeline.</td></tr>
</tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Only showing 1–2 stable display fields (snapshot)?</div><div class="lz-nsub">Consider storing a small read-only snapshot (Extended Reference pattern) or simple <code>.populate(&#39;doctorId&#39;, &#39;fullName roomNumber&#39;)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Need fresh related fields on a small paginated list (no filtering by child)?</div><div class="lz-nsub">Use <code>.populate(&#39;patientId&#39;, &#39;fullName avatarUrl&#39;)</code> + <code>.select(...)</code> + <code>.lean()</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Need to filter, sort, or count by fields in another collection?</div><div class="lz-nsub">Switch to Aggregation Pipeline with <code>$lookup</code> + <code>$match</code> + <code>$project</code> (and keep indexes on the join keys).</div></div></div>
</div>

<p>Two lightweight modifiers make every read endpoint noticeably cleaner and faster:</p>
<ul>
  <li><strong><code>.select(&#39;bookingCode patientId slotDate slotTime status&#39;)</code> (Projection):</strong> Sends only the fields the React screen actually renders. Less data moves over the network from MongoDB Atlas, and you never accidentally ship internal metadata to the browser.</li>
  <li><strong><code>.lean()</code>:</strong> By default, Mongoose wraps every returned row in a heavy <code>MongooseDocument</code> object equipped with change tracking, getters, setters, virtuals, and <code>.save()</code>. For read-only <code>GET</code> endpoints, you immediately serialize that object to JSON and throw it away! Adding <code>.lean()</code> tells Mongoose to return plain JavaScript objects directly — reducing CPU work and memory usage. <em>Trade-off:</em> a <code>.lean()</code> result has no <code>.save()</code> method and skips virtuals by default, so do NOT use <code>.lean()</code> when you intend to modify the document and call <code>doc.save()</code>.</li>
</ul>

<div class="callout danger"><strong>The attacker&#39;s view — Excessive Data Exposure &amp; Unbounded Queries:</strong>
<ul>
  <li><strong>Leaking sensitive user fields through <code>.populate(&#39;patientId&#39;)</code>:</strong> Suppose Dev A writes <code>Appointment.find().populate(&#39;patientId&#39;)</code> without a second argument restricting fields. Every patient&#39;s <code>email</code>, <code>phone</code>, <code>address</code>, <code>refreshTokenHash</code> — and even <code>passwordHash</code> if someone forgot <code>select: false</code> on <code>User</code> — is now sent inside the JSON response! Even if the React UI only renders <code>patientId.fullName</code>, anyone opening Chrome DevTools Network tab sees the full payload (listed under Broken Object Property Level Authorization / Excessive Data Exposure in OWASP REST security guidance). <strong>Fix:</strong> Always pass an explicit field whitelist: <code>.populate(&#39;patientId&#39;, &#39;fullName avatarUrl&#39;)</code> AND set <code>select: false</code> on secrets in the schema.</li>
  <li><strong>Denial of Service via unbounded <code>find()</code>:</strong> Calling <code>Appointment.find({ deletedAt: null })</code> without <code>.limit()</code> lets a single <code>GET /api/v1/appointments</code> pull tens of thousands of documents into Node&#39;s heap and crash your student VPS. Always enforce a hard server-side ceiling (e.g., <code>Math.min(limit, 50)</code>).</li>
</ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>.populate({ match })</code> to filter a paginated list.</strong> Beginners try to list "appointments for Cardiologists, page 1 (10 items)" with <code>Appointment.find().limit(10).populate({ path: &#39;doctorId&#39;, match: { specialty: &#39;Cardiology&#39; } })</code>. Mongoose executes <code>.limit(10)</code> on <code>appointments</code> FIRST, then populates only matching doctors and sets <code>doctorId: null</code> for the rest — leaving you with 3 valid items and 7 broken nulls on page 1! Whenever you filter or sort by a referenced collection&#39;s field, use an Aggregation Pipeline with <code>$lookup</code> (illustrative snippet below) or denormalize the filter key (e.g., store <code>specialtyId</code> on <code>Appointment</code>).</p></div>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Aggregation $lookup (run against MongoDB Atlas / local MongoDB)</span>
const cardiologyPage = await Appointment.aggregate([
  { $match: { deletedAt: null, status: 'CONFIRMED' } },
  {
    $lookup: {
      from: 'doctors',
      localField: 'doctorId',
      foreignField: '_id',
      as: 'doctor',
    },
  },
  { $unwind: '$doctor' },
  { $match: { 'doctor.specialtyCode': 'CARDIOLOGY' } },
  { $sort: { slotDate: 1, slotTime: 1, _id: 1 } },
  { $limit: 10 },
  {
    $project: {
      bookingCode: 1, slotDate: 1, slotTime: 1, status: 1,
      doctorName: '$doctor.fullName',
    },
  },
]);</code></pre>

<h3>4. Pagination (<code>skip/limit</code> vs cursor) and stable sorting</h3>
<p>Every list screen in WDP301 — appointment history, doctor directory, admin table — needs pagination (which you will wire into shared query helpers in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Lesson 3.3</a>; see also <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-4-phan-trang">Node.js Lesson 6.4</a> and <a href="/courses/mongodb/learn?lessonSlug=mgo-2-6-sap-xep-phan-trang">MongoDB Lesson 2.6</a>). Teams choose between two pagination strategies:</p>

<table>
<thead>
<tr><th>Aspect</th><th>Offset pagination (<code>skip</code> + <code>limit</code>)</th><th>Cursor / Keyset pagination (<code>$lt</code> / <code>$gt</code> on last item)</th></tr>
</thead>
<tbody>
<tr><td>Everyday analogy</td><td>"Count past the first 200 names in the guestbook, then read the next 10."</td><td>"Open the bookmark right after the last guest you read, then read the next 10."</td></tr>
<tr><td>URL query shape</td><td><code>?page=3&amp;limit=10</code></td><td><code>?limit=10&amp;cursorCreatedAt=...&amp;cursorId=...</code> (or base64 token)</td></tr>
<tr><td>Deep-page speed</td><td>Degrades on deep pages: MongoDB still walks and discards all skipped keys.</td><td>Stays fast at any depth because the B-tree jumps straight to the cursor key.</td></tr>
<tr><td>Live inserts while browsing</td><td><strong>Drift bug:</strong> if a new booking arrives while user reads Page 1, the last item of Page 1 shifts down and appears again on Page 2!</td><td><strong>No duplicates / no skips:</strong> results stay anchored strictly after the cursor item.</td></tr>
<tr><td>Jump to Page 7?</td><td>Yes — great for admin tables with numbered page buttons.</td><td>No arbitrary page jump — ideal for "Load more" feeds and React Native infinite scroll (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Lesson 5.3</a>).</td></tr>
</tbody>
</table>

<p><strong>Why stable sorting (a deterministic tie-breaker) is mandatory for BOTH strategies:</strong> Suppose you sort only by <code>.sort({ createdAt: -1 })</code>. <em>What if two patients submit bookings in the exact same millisecond (or a seed script inserts 20 rows with identical timestamps)?</em> MongoDB does not guarantee a stable tie order across queries when sort keys are equal! Page 1 and Page 2 can randomly repeat or drop a tied row. <strong>The fix is one field:</strong> always end every <code>.sort(...)</code> with the unique <code>_id</code> field as a tie-breaker — e.g., <code>.sort({ slotDate: 1, slotTime: 1, _id: 1 })</code> or <code>.sort({ createdAt: -1, _id: -1 })</code>. For cursor pagination, pair that sort with a compound <code>$or</code> filter: <code>{ $or: [{ createdAt: { $lt: cursorDate } }, { createdAt: cursorDate, _id: { $lt: cursorId } }] }</code>, and fetch <code>limit + 1</code> rows to compute <code>hasMore</code> without paying for a second <code>countDocuments()</code> query! At the API boundary, encode the cursor as opaque <code>base64url</code> and validate both the timestamp and <code>mongoose.isValidObjectId(i)</code> when decoding so tampered or broken cursors return a clean <code>400</code>/<code>422</code> instead of crashing with a Mongoose <code>CastError</code> (<code>500</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Cursor encode/decode helper — validates at the API boundary (malformed cursor -&gt; 400/422)</span>
import mongoose from 'mongoose';
import { AppError } from './errors.mjs';

export function encodeCursor({ createdAt, _id }) {
  return Buffer.from(JSON.stringify({ c: new Date(createdAt).toISOString(), i: String(_id) })).toString('base64url');
}

export function decodeCursor(raw) {
  try {
    const { c, i } = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    const createdAt = new Date(c);
    if (!c || Number.isNaN(createdAt.getTime()) || typeof i !== 'string' || !mongoose.isValidObjectId(i)) {
      throw new Error();
    }
    return { createdAt, _id: new mongoose.Types.ObjectId(i) };
  } catch {
    throw new AppError(400, 'INVALID_CURSOR', 'Malformed pagination cursor');
  }
}</code></pre>

<p>Let us inspect the exact filters, projections, and options Mongoose 9 builds for offset pagination, cursor pagination, and safe vs unsafe updates — running live in Node without needing a MongoDB server (never <code>await</code> the query object; inspect it via <code>getFilter()</code>, <code>projection()</code>, <code>getOptions()</code>, <code>mongooseOptions()</code>, and <code>getPopulatedPaths()</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-4-mongoose-sau/02-soi-truy-van-query-options.mjs</span>
import mongoose from 'mongoose';
import { Appointment } from './appointment.model.mjs';

const DOCTOR_ID = new mongoose.Types.ObjectId('65f000000000000000000002');
const PATIENT_ID = new mongoose.Types.ObjectId('65f000000000000000000001');
const CURSOR_ID = new mongoose.Types.ObjectId('65f000000000000000000050');
const CURSOR_DATE = new Date('2026-12-10T02:00:00.000Z');

<span class="tok-comment">// 1. Offset pagination + soft delete + projection + scoped populate + lean</span>
const offsetQuery = Appointment.find({ doctorId: DOCTOR_ID, deletedAt: null })
  .select('bookingCode patientId slotDate slotTime status')
  .populate('patientId', 'fullName avatarUrl')
  .sort({ slotDate: 1, slotTime: 1, _id: 1 })
  .skip(10)
  .limit(10)
  .lean();

<span class="tok-comment">// 2. Cursor pagination with tie-breaker + limit+1 trick</span>
const cursorQuery = Appointment.find({
  patientId: PATIENT_ID,
  deletedAt: null,
  $or: [
    { createdAt: { $lt: CURSOR_DATE } },
    { createdAt: CURSOR_DATE, _id: { $lt: CURSOR_ID } },
  ],
})
  .select('bookingCode doctorId slotDate slotTime status createdAt')
  .sort({ createdAt: -1, _id: -1 })
  .limit(11)
  .lean();

<span class="tok-comment">// 3. Comparing unsafe vs safe findOneAndUpdate options</span>
const unsafeUpdate = Appointment.findOneAndUpdate(
  { _id: CURSOR_ID, deletedAt: null },
  { $set: { status: 'CANCELLED' } }
);
const safeUpdate = Appointment.findOneAndUpdate(
  { _id: CURSOR_ID, deletedAt: null },
  { $set: { status: 'CANCELLED', cancelReason: 'Benh nhan doi lich cong tac' } },
  { returnDocument: 'after', runValidators: true }
);</code></pre>

<div class="out">=== 1. OFFSET PAGINATION + SOFT DELETE + SELECT + POPULATE + LEAN ===
filter    : {"doctorId":"65f000000000000000000002","deletedAt":null}
projection: {"bookingCode":1,"patientId":1,"slotDate":1,"slotTime":1,"status":1}
options   : {"sort":{"slotDate":1,"slotTime":1,"_id":1},"skip":10,"limit":10}
lean      : true
populated : ["patientId"] select = fullName avatarUrl

=== 2. CURSOR (KEYSET) PAGINATION WITH STABLE TIE-BREAKER ===
filter    : {"$or":[{"createdAt":{"$lt":"2026-12-10T02:00:00.000Z"}},{"createdAt":"2026-12-10T02:00:00.000Z","_id":{"$lt":"65f000000000000000000050"}}],"patientId":"65f000000000000000000001","deletedAt":null}
projection: {"bookingCode":1,"doctorId":1,"slotDate":1,"slotTime":1,"status":1,"createdAt":1}
options   : {"sort":{"createdAt":-1,"_id":-1},"limit":11}
lean      : true

=== 3. UPDATE QUERY: WHY runValidators: true MATTERS ===
unsafeUpdate options: {}
safeUpdate options  : {"returnDocument":"after","runValidators":true}</div>

<p>Notice how inspecting a built query before execution verifies every single safeguard: <code>deletedAt: null</code> is present, <code>projection</code> restricts fields, <code>populate</code> whitelists only <code>fullName avatarUrl</code>, <code>lean</code> is <code>true</code>, <code>_id</code> breaks sort ties, and <code>safeUpdate</code> explicitly enables <code>runValidators: true</code>.</p>

<h3>5. Soft delete (<code>deletedAt</code>) without breaking queries or unique indexes</h3>
<p>Remember ClinicBook&#39;s CRUD Matrix in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>? The <code>appointments</code> collection intentionally had <strong>zero hard deletes (<code>D = 0</code>)</strong>. In real clinics, e-commerce stores, and school systems, running <code>Appointment.deleteOne()</code> permanently erases audit trails, breaks monthly cancellation reports, and leaves broken references in invoices or prescriptions. Instead, teams use <strong>soft delete</strong>: add <code>deletedAt: { type: Date, default: null }</code> and <code>deletedBy: { type: ObjectId, ref: &#39;User&#39;, default: null }</code>. A document is active when <code>deletedAt === null</code>, and "deleted" when <code>deletedAt</code> holds a timestamp.</p>

<p>Soft delete introduces two famous team bugs — and both have clean engineering solutions:</p>
<ol>
  <li><strong>Forgetting <code>deletedAt: null</code> in a query:</strong> If 4 developers write raw <code>Appointment.find(...)</code> across 12 files, someone will inevitably forget <code>deletedAt: null</code> and cancelled/deleted items reappear on a dashboard. While Mongoose supports <code>schema.pre(/^find/, ...)</code> middleware to inject <code>deletedAt: null</code> automatically, hidden hooks can surprise teammates writing Admin Audit screens or Aggregation Pipelines (remember: <code>pre(/^find/)</code> does <strong>not</strong> run on <code>aggregate()</code>!). In a team codebase, the cleaner pattern is putting default <code>deletedAt: null</code> filtering inside your <strong>Repository layer</strong> (Section 7) with an explicit opt-in flag <code>{ includeDeleted: true }</code> for audit views.</li>
  <li><strong>Soft delete colliding with a plain <code>unique</code> index:</strong> Imagine Patient A books Dr. Minh at <code>09:00</code>, then cancels (soft-deletes) the booking. Now Patient B tries to book Dr. Minh at <code>09:00</code>. If your index is a plain <code>{ doctorId: 1, slotDate: 1, slotTime: 1 }, { unique: true }</code>, MongoDB rejects Patient B with <code>E11000</code> because Patient A&#39;s soft-deleted document still sits in the collection!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — combining soft delete with a plain <code>unique: true</code> index (or writing <code>deletedAt: null</code> in a partial index).</strong> A plain unique index enforces uniqueness across ALL documents — including soft-deleted and cancelled ones. The fix is the <strong>Partial Unique Index</strong> from Section 1, with one critical MongoDB rule: real <code>mongod</code> does <strong>NOT</strong> accept equality with <code>null</code> (<code>{ deletedAt: null }</code>) inside <code>partialFilterExpression</code> and fails index creation with <code>Expression not supported in partial index</code>! Instead, write <code>partialFilterExpression: { deletedAt: { $type: &#39;null&#39; }, status: { $in: [&#39;PENDING&#39;, &#39;CONFIRMED&#39;] } }</code> (supported since our schema stores <code>default: null</code> as BSON <code>null</code>, and <code>$in</code> in partial indexes is supported from MongoDB 6.0+), OR add a boolean field <code>isDeleted: false</code> and filter <code>{ isDeleted: false, status: { $in: [&#39;PENDING&#39;, &#39;CONFIRMED&#39;] } }</code>. <strong>Always verify partial index creation on a real MongoDB server (Atlas or local <code>mongod</code>) before finalizing</strong> — printing <code>schema.indexes()</code> in memory never catches unsupported MongoDB expressions. Once active, soft-deleting or cancelling a booking moves it out of the partial index so another patient can immediately book that <code>09:00</code> slot while the clinic keeps the full audit record forever.</p></div>

<h3>6. Transactions in MongoDB &amp; Mongoose — when you need them and the Replica Set trap</h3>
<p>First, know when you do <strong>NOT</strong> need a transaction: in MongoDB, any write to a <strong>single document</strong> (e.g., updating one appointment&#39;s <code>status</code> and pushing an entry to its embedded <code>statusHistory</code> array) is already <strong>atomic</strong> out of the box. Do not wrap single-document updates in a transaction — it only adds latency and lock overhead.</p>

<p>You <strong>DO</strong> need a <strong>multi-document transaction</strong> when two or more documents (often across collections) must succeed together or fail together as one indivisible unit ("all or nothing"). Classic WDP301 "gem feature" examples: (1) deducting a clinic pre-paid package credit in <code>user_packages</code> AND inserting the new record in <code>appointments</code>; (2) decrementing product stock in <code>products</code> AND creating an order in <code>orders</code>; (3) transferring wallet balance between two accounts. (Study sessions, write concerns, and retries in depth at <a href="/courses/mongodb/learn?lessonSlug=mgo-6-2-transaction">MongoDB Lesson 6.2</a>.)</p>

<div class="callout warn"><strong>Critical WDP301 trap — Transactions REQUIRE a MongoDB Replica Set:</strong> If you run a plain standalone MongoDB server on your laptop (<code>mongod</code> with default settings) and call <code>session.withTransaction(...)</code>, MongoDB immediately throws <code>MongoServerError: Transaction numbers are only allowed on a replica set member or mongos</code>.
<ul>
  <li><strong>On MongoDB Atlas (cloud):</strong> Even a free cluster runs as a replica set automatically — transactions work out of the box.</li>
  <li><strong>On local machine / Docker:</strong> Start MongoDB with <code>--replSet rs0</code> and run <code>rs.initiate()</code> once in <code>mongosh</code> so your single local node acts as a 1-member replica set.</li>
</ul>
</div>

<p>Here is the exact Mongoose pattern (illustrative code — requires a MongoDB replica set / Atlas; remember two easy-to-miss rules: pass <code>{ session }</code> to <strong>every</strong> read and write inside the callback, and <code>Model.create()</code> requires an <strong>array</strong> <code>[payload]</code> as the first argument when passing options like <code>{ session }</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative code (requires MongoDB Replica Set or MongoDB Atlas)</span>
import mongoose from 'mongoose';
import { Appointment } from '../models/appointment.model.js';
import UserPackage from '../models/user-package.model.js';
import { AppError } from '../utils/app-error.js';

export async function bookWithPrepaidPackage({ packageId, appointmentData }) {
  const session = await mongoose.startSession();
  try {
    let createdAppointment;
    await session.withTransaction(async () =&gt; {
      <span class="tok-comment">// 1. Atomically decrement remaining visits ONLY if balance &gt; 0</span>
      const pkg = await UserPackage.findOneAndUpdate(
        { _id: packageId, remainingVisits: { $gt: 0 } },
        { $inc: { remainingVisits: -1 } },
        { returnDocument: 'after', session }
      );
      if (!pkg) {
        throw new AppError(409, 'PACKAGE_EXHAUSTED', 'No prepaid clinic visits remaining');
      }

      <span class="tok-comment">// 2. Create appointment in the SAME session (note the array [appointmentData]!)</span>
      const [created] = await Appointment.create([appointmentData], { session });
      createdAppointment = created.toObject();
    });
    return createdAppointment;
  } finally {
    await session.endSession();
  }
}</code></pre>

<p>If Step 2 fails (for instance, the time slot was just taken and MongoDB throws <code>E11000</code>), <code>session.withTransaction()</code> automatically aborts and rolls back Step 1 so the patient never loses a prepaid visit.</p>

<h3>7. The Repository + Service layer: unit-testing business rules with zero database</h3>
<p>In <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>, our Service imported Mongoose models directly. That is fine for a tiny prototype, but once a 5-person team enters Iteration 2 and starts self-testing (FLM Sessions 11–16) and writing unit tests (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>), coupling Services directly to Mongoose hurts in three ways:</p>
<ul>
  <li>Every Service file fills up with Mongoose boilerplate (<code>deletedAt: null</code>, <code>.lean()</code>, <code>.select()</code>, <code>err.code === 11000</code>).</li>
  <li>Testing a simple business rule like "a patient cannot hold more than 3 active bookings (<code>BR-03</code>)" forces every teammate to connect to a live MongoDB database — slow, flaky when campus Wi-Fi drops, and hard to run in GitLab CI.</li>
  <li>Changing a schema detail or query strategy forces edits across multiple business services instead of one file.</li>
</ul>

<p>The industry solution is a thin <strong>Repository layer</strong> paired with <strong>Dependency Injection</strong> — meaning instead of hard-coding <code>import { Appointment } from &#39;../models/...&#39;</code> inside the service, the caller passes the repository object into <code>createAppointmentService({ appointmentRepo, doctorRepo })</code> as a parameter (explored deeply in <a href="/courses/testing/learn?lessonSlug=tst-3-4-thiet-ke">Testing Lesson 3.4 — Designing Testable Code</a>). Think of a Repository like a universal power socket: the <strong>Service</strong> only knows what operations it needs (<code>create</code>, <code>findById</code>, <code>countActiveByPatient</code>, <code>softDeleteAndCancel</code>, <code>listByCursor</code>). In production, your Express app plugs in <code>createMongooseAppointmentRepo()</code> (talks to MongoDB Atlas). In unit tests, your test file plugs in <code>createInMemoryAppointmentRepo()</code> (backed by a plain JavaScript <code>Map</code>). The business logic inside <code>appointment.service.mjs</code> does not change by a single character.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Controller</span><span class="lz-t">HTTP translation</span><span class="lz-d">Extracts <code>req.user.id</code>, <code>req.validatedBody</code>, and query cursor; sends JSON envelope.</span></div>
  <div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">Pure business rules</span><span class="lz-d">Checks <code>BR-02</code> (30-min cutoff), <code>BR-03</code> (max 3 active), ownership (403); zero Mongoose imports.</span></div>
  <div class="lz-step"><span class="lz-k">Repository Interface</span><span class="lz-t">Swappable contract</span><span class="lz-d">One shared set of methods hiding <code>deletedAt: null</code>, <code>.lean()</code>, cursor query, and <code>E11000</code> mapping.</span></div>
  <div class="lz-step"><span class="lz-k">Adapter (Prod vs Test)</span><span class="lz-t">MongoDB or Memory</span><span class="lz-d">Production injects <code>MongooseAppointmentRepo</code>; unit tests inject <code>InMemoryAppointmentRepo</code> in milliseconds.</span></div>
</div>

<p>Look at the exact "socket swap" in code — the only difference between production wiring and unit-test wiring is which repository you pass into <code>createAppointmentService(...)</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Production wiring (server/src/app.js) — plugs into real MongoDB via Mongoose</span>
const prodService = createAppointmentService({
  appointmentRepo: createMongooseAppointmentRepo(),
  doctorRepo: createMongooseDoctorRepo(),
});

<span class="tok-comment">// Unit test wiring (tests/appointment.service.test.mjs) — swaps in RAM Map, ZERO edits to Service!</span>
const testService = createAppointmentService({
  appointmentRepo: createInMemoryAppointmentRepo(),
  doctorRepo: fakeDoctorRepo,
  now: () =&gt; new Date('2026-12-20T07:00:00+07:00'),
});</code></pre>

<div class="note-ct">On <strong>cuongthai.com</strong> (Node.js + Express + TypeScript backend with PostgreSQL via Prisma, including its internal project-tracking board <strong>CT Work</strong>), isolating database access from domain service logic follows this exact same principle: business rules stay clean, readable, and testable regardless of whether the underlying storage engine is MongoDB/Mongoose or PostgreSQL/Prisma.</div>

<p>First, look at the <strong>production Mongoose adapter</strong> (illustrative — copy into <code>server/src/repositories/appointment.repository.mongoose.mjs</code> when connecting to MongoDB Atlas):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-4-mongoose-sau/appointment.repository.mongoose.mjs (illustrative for real MongoDB)</span>
import { Appointment, ACTIVE_STATUSES } from './appointment.model.mjs';
import { AppError } from './errors.mjs';

function mapDuplicateKeyError(err) {
  if (err?.code !== 11000) return err;
  const keys = Object.keys(err.keyPattern ?? {});
  if (keys.includes('bookingCode')) {
    return new AppError(409, 'DUPLICATE_BOOKING_CODE', 'Booking code already exists');
  }
  return new AppError(409, 'SLOT_ALREADY_BOOKED', 'This doctor time slot is already booked');
}

export function createMongooseAppointmentRepo() {
  return {
    async create(data) {
      try {
        const doc = await Appointment.create(data);
        return doc.toObject();
      } catch (err) {
        throw mapDuplicateKeyError(err);
      }
    },
    async findById(id, { includeDeleted = false } = {}) {
      const filter = includeDeleted ? { _id: id } : { _id: id, deletedAt: null };
      return Appointment.findOne(filter).lean();
    },
    async countActiveByPatient(patientId) {
      return Appointment.countDocuments({
        patientId, deletedAt: null, status: { $in: ACTIVE_STATUSES },
      });
    },
    async softDeleteAndCancel(id, { deletedBy, cancelReason, deletedAt }) {
      return Appointment.findOneAndUpdate(
        { _id: id, deletedAt: null },
        { $set: { status: 'CANCELLED', cancelReason, deletedAt, deletedBy } },
        { returnDocument: 'after', runValidators: true }
      ).lean();
    },
    async listByCursor({ doctorId, limit = 10, cursor = null, includeDeleted = false } = {}) {
      const filter = {};
      if (doctorId) filter.doctorId = doctorId;
      if (!includeDeleted) filter.deletedAt = null;
      if (cursor) {
        const cursorDate = new Date(cursor.createdAt);
        filter.$or = [
          { createdAt: { $lt: cursorDate } },
          { createdAt: cursorDate, _id: { $lt: cursor._id } },
        ];
      }
      const rows = await Appointment.find(filter)
        .select('bookingCode patientId doctorId slotDate slotTime status createdAt')
        .populate('patientId', 'fullName avatarUrl')
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit + 1)
        .lean();
      const hasMore = rows.length &gt; limit;
      const items = hasMore ? rows.slice(0, limit) : rows;
      const last = items.at(-1);
      return {
        items,
        hasMore,
        nextCursor: hasMore &amp;&amp; last ? { createdAt: last.createdAt, _id: String(last._id) } : null,
      };
    },
  };
}</code></pre>

<p>Now watch <code>appointment.service.mjs</code> (zero Mongoose imports!) run live against <code>appointment.repository.memory.mjs</code> (a plain <code>Map</code> implementation in memory — explicitly marked as an in-memory test double) in Demo 3 (<code>node chay/wdp301-d2-4-mongoose-sau/03-service-repository-bo-nho.mjs</code>). It proves <code>BR-01</code>, <code>BR-03</code>, cursor pagination with equal timestamps (testing the <code>_id</code> tie-breaker!), soft delete audit preservation, and slot re-booking — all with zero database server:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-4-mongoose-sau/appointment.service.mjs (excerpt) + 03-service-repository-bo-nho.mjs</span>
export function createAppointmentService({ appointmentRepo, doctorRepo, now = () =&gt; new Date() }) {
  return {
    async bookAppointment({ bookingCode, patientId, doctorId, slotDate, slotTime, patientPhone, symptomNote, createdAt }) {
      const doctor = await doctorRepo.findActiveById(doctorId);
      if (!doctor) throw new AppError(404, 'DOCTOR_NOT_FOUND', 'Doctor is unavailable or does not exist');

      const slotStart = new Date(&#96;&#36;{slotDate}T&#36;{slotTime}:00+07:00&#96;);
      if (Number.isNaN(slotStart.getTime()) || slotStart.getTime() - now().getTime() &lt; 30 * 60 * 1000) {
        throw new AppError(422, 'BOOKING_CUTOFF_30M', 'Must book at least 30 minutes before the slot');
      }

      const activeCount = await appointmentRepo.countActiveByPatient(patientId);
      if (activeCount &gt;= 3) {
        throw new AppError(409, 'MAX_ACTIVE_BOOKINGS', 'Patient already has 3 active appointments');
      }
      return appointmentRepo.create({
        bookingCode, patientId, doctorId, slotDate, slotTime, patientPhone, symptomNote,
        createdAt: createdAt ?? now().toISOString(),
      });
    },
    async cancelAndSoftDelete({ appointmentId, actorId, cancelReason }) {
      if (typeof cancelReason !== 'string' || cancelReason.trim().length &lt; 5) {
        throw new AppError(422, 'INVALID_CANCEL_REASON', 'Cancel reason must be at least 5 characters');
      }
      const existing = await appointmentRepo.findById(appointmentId);
      if (!existing) throw new AppError(404, 'APPOINTMENT_NOT_FOUND', 'Appointment not found');
      if (existing.patientId !== actorId) {
        throw new AppError(403, 'FORBIDDEN_APPOINTMENT_ACCESS', 'You can only cancel your own appointment');
      }
      return appointmentRepo.softDeleteAndCancel(appointmentId, {
        deletedBy: actorId, cancelReason: cancelReason.trim(), deletedAt: now().toISOString(),
      });
    },
    async listDoctorFeed({ doctorId, limit = 2, cursor = null, includeDeleted = false }) {
      const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);
      return appointmentRepo.listByCursor({ doctorId, limit: safeLimit, cursor, includeDeleted });
    },
  };
}</code></pre>

<div class="out">=== 1. BOOK 3 VALID APPOINTMENTS FOR PATIENT P1 ===
Booked: CB-200001 (000000000000000000000001), CB-200002 (000000000000000000000002), CB-200003 (000000000000000000000003)

=== 2. BR-01 &amp; BR-03 GUARD CHECKS ===
BR-01 double slot -&gt; 409 SLOT_ALREADY_BOOKED: This doctor time slot is already booked
BR-03 max 3 active -&gt; 409 MAX_ACTIVE_BOOKINGS: Patient already has 3 active appointments

=== 3. CURSOR PAGINATION WITH TIE-BREAKER (limit=2) ===
Page 1 -&gt; items=[CB-200003, CB-200002], hasMore=true, nextCursor._id=000000000000000000000002
Page 2 -&gt; items=[CB-200001], hasMore=false, nextCursor=null

=== 4. SOFT DELETE FREES THE SLOT FOR RE-BOOKING WHILE KEEPING AUDIT ===
Soft-deleted: CB-200001, status=CANCELLED, deletedAt=2026-12-20T00:00:00.000Z
Normal list count=2; Audit list (includeDeleted=true) count=3
Re-booked 09:00 slot -&gt; PASS: CB-200006 for pat-02

ALL ASSERTIONS PASSED (0 MongoDB servers required).</div>

<div class="callout warn"><strong>Honest engineering boundary:</strong> An in-memory repository gives you instant, rock-solid unit tests for <strong>business rules</strong>, but it does <em>not</em> verify real MongoDB index creation, BSON type casting, or <code>$lookup</code> pipelines. Always pair fast in-memory service tests with integration verification against real MongoDB (Atlas or local) before merging a feature — you will build full API &amp; test checklists in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a> (and can dive deeper in <a href="/courses/testing/learn?lessonSlug=tst-4-1-vi-sao">Testing Lesson 4.1</a>).</div>

<h3>🎯 What the lecturer asks</h3>
<p>During your 45-minute On-going Assessment or Final Presentation, lecturers inspect your Mongoose models and queries directly (aligned with <strong>CLO2, CLO3, CQ3.2, CQ4.2, CQ4.3</strong>). Prepare for these four questions:</p>

<ol>
  <li><strong>Q1 (CLO2 / CQ3.2): "You put <code>unique: true</code> on <code>slotDate + slotTime + doctorId</code>. What happens if a patient cancels their appointment and another patient wants that slot? And why didn&#39;t <code>doc.validate()</code> catch a duplicate?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "<code>unique: true</code> creates a MongoDB index, not a Mongoose validator, so <code>doc.validate()</code> never queries the database — duplicates throw <code>E11000</code> on write and our repository maps it to <code>409 Conflict</code>. To allow re-booking cancelled or soft-deleted slots, we replaced the plain unique index with a <strong>partial unique index</strong> filtered on <code>deletedAt: { $type: &#39;null&#39; }</code> (or a boolean <code>isDeleted: false</code>, because MongoDB rejects <code>deletedAt: null</code> in partial indexes) and <code>status: { $in: [&#39;PENDING&#39;, &#39;CONFIRMED&#39;] }</code>, verified directly on a real MongoDB instance."</li>
      <li><strong>Weak answer:</strong> "Mongoose checks <code>unique: true</code> automatically before saving, and if someone cancels we just delete the row from the database."</li>
      <li><strong>Why it fails:</strong> Proves the student misunderstands how MongoDB enforces uniqueness AND destroys audit history by hard-deleting clinical records.</li>
    </ul>
  </li>
  <li><strong>Q2 (CLO3 / CQ4.2): "Your list endpoint uses <code>.populate(&#39;patientId&#39;)</code>. How do you know it isn&#39;t leaking private fields, and why didn&#39;t you use <code>$lookup</code> here?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "We always pass an explicit projection to <code>.populate(&#39;patientId&#39;, &#39;fullName avatarUrl&#39;)</code> plus <code>.select(...)</code> and <code>.lean()</code>, and sensitive fields like <code>passwordHash</code> have <code>select: false</code> in the <code>User</code> schema. We chose <code>.populate()</code> here because the doctor&#39;s list only displays 10 items per page and does not filter or sort by patient fields; for screens that filter by doctor specialty, we switch to an Aggregation Pipeline with <code>$lookup</code> so pagination counts remain accurate."</li>
      <li><strong>Weak answer:</strong> "React only displays <code>patientId.fullName</code> on screen so the extra fields don&#39;t matter, and <code>populate</code> is just shorter than <code>$lookup</code>."</li>
      <li><strong>Why it fails:</strong> Ignores Excessive Data Exposure (visible in DevTools Network tab) and shows no awareness of how <code>populate</code> executes a second query.</li>
    </ul>
  </li>
  <li><strong>Q3 (CLO3 / CQ4.2): "What happens to your pagination if two appointments are created in the same second, or if the user scrolls to page 50?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "Sorting only by <code>createdAt</code> is unstable on ties, so we always append <code>_id</code> as a tie-breaker (<code>{ createdAt: -1, _id: -1 }</code>) backed by a matching compound ESR index — <code>idx_doctor_feed_cursor</code> (<code>{ doctorId: 1, deletedAt: 1, createdAt: -1, _id: -1 }</code>) for the doctor feed and <code>idx_patient_history_cursor</code> (<code>{ patientId: 1, deletedAt: 1, createdAt: -1, _id: -1 }</code>) for patient history. For admin tables with numbered pages we use offset <code>skip/limit</code> capped at 50 items, and for infinite-scroll feeds we use cursor pagination with <code>$or</code> on <code>(createdAt, _id)</code> plus <code>limit + 1</code> and API-boundary cursor validation so performance stays constant without duplicates on live inserts."</li>
      <li><strong>Weak answer:</strong> "We just use <code>.skip((page - 1) * 10).limit(10)</code> sorted by <code>createdAt</code>; MongoDB handles the order."</li>
      <li><strong>Why it fails:</strong> Misses tie-breaker instability and deep-skip performance degradation.</li>
    </ul>
  </li>
  <li><strong>Q4 (CLO2 / CQ4.3): "Why did your team create a <code>repositories/</code> folder instead of calling <code>Appointment.find()</code> directly in <code>appointment.service.js</code>?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "Keeping Mongoose queries inside <code>repositories/</code> guarantees that <code>deletedAt: null</code>, <code>.lean()</code>, projections, and <code>E11000 &rarr; 409</code> error mapping live in one place instead of being duplicated across services. It also lets us inject an in-memory repository to unit-test all business rules (<code>BR-01..BR-03</code>) in milliseconds without requiring a live MongoDB server."</li>
      <li><strong>Weak answer:</strong> "We saw it in a template online so we copied the folder structure."</li>
      <li><strong>Why it fails:</strong> Lecturers immediately probe deeper when they hear "copied a template" — you must explain the concrete testing and maintainability payoff.</li>
    </ul>
  </li>
</ol>

<p><strong>Quick scenario self-check (2 questions):</strong></p>
<ul>
  <li><strong>MCQ 1:</strong> A teammate runs <code>await Appointment.findOneAndUpdate({ _id }, { status: &#39;SUPER_VIP&#39; })</code> and wonders why Mongoose saved an invalid enum value without throwing an error. What is the cause?<br>
    <em>A.</em> <code>enum</code> only works with numbers · <em>B.</em> <code>findOneAndUpdate</code> skips schema validators unless <code>runValidators: true</code> is passed · <em>C.</em> MongoDB ignores enums when <code>timestamps: true</code> is set · <em>D.</em> <code>strict</code> mode disabled validation.<br>
    <strong>Answer: B.</strong> Mongoose update operations do not run schema validators by default; always pass <code>{ returnDocument: &#39;after&#39;, runValidators: true }</code>.</li>
  <li><strong>MCQ 2:</strong> Your transaction code works on MongoDB Atlas, then crashes on a teammate&#39;s freshly installed local MongoDB with <code>Transaction numbers are only allowed on a replica set member or mongos</code>. What is the root cause?<br>
    <em>A.</em> Mongoose 9 removed transaction support · <em>B.</em> The teammate forgot <code>.lean()</code> · <em>C.</em> Local <code>mongod</code> is running in standalone mode instead of a replica set · <em>D.</em> <code>session.endSession()</code> was called too late.<br>
    <strong>Answer: C.</strong> Multi-document transactions require a replica set (or sharded cluster); start local MongoDB with <code>--replSet rs0</code> and run <code>rs.initiate()</code>.</li>
</ul>

<h3>How teams do this at work</h3>
<ul>
  <li><strong>Disable <code>autoIndex</code> in production:</strong> Mongoose builds declared indexes automatically at startup by default (<code>autoIndex: true</code>), which is super convenient in local dev and WDP301 demos. On busy production databases, many engineering teams set <code>autoIndex: false</code> in production and apply index changes via controlled migration scripts so an unexpected index build never slows live traffic.</li>
  <li><strong>Index &amp; query review in every Merge Request:</strong> Reviewers run every new Mongoose schema or repository diff against a concrete checklist before approving.</li>
  <li><strong>Query timeouts (<code>maxTimeMS</code>):</strong> Production repositories attach a sensible <code>.maxTimeMS(...)</code> guard so a runaway regex or unindexed query aborts safely instead of pinning MongoDB CPU indefinitely.</li>
  <li><strong>Repository unit tests + Real-DB integration tests:</strong> Teams run fast in-memory repository unit tests on every save, and run a smaller suite of real MongoDB integration tests in CI (testing real partial unique indexes, <code>$lookup</code>, and transactions) before merging to <code>main</code>.</li>
</ul>

<p><strong>Merge Request Review Checklist (copy into your team&#39;s MR description / review record):</strong></p>
<table>
<thead>
<tr><th>#</th><th>Review item</th><th>What to verify in the diff</th><th>Status</th><th>Evidence / Reviewer note</th></tr>
</thead>
<tbody>
<tr><td>1</td><td><strong>Index (ESR &amp; Partial)</strong></td><td>Query matches a compound ESR index (equality fields including <code>deletedAt</code> first, then sort); partial unique index uses <code>{ $type: &#39;null&#39; }</code> or <code>isDeleted: false</code> and was verified on real MongoDB.</td><td>☐ Pass / ☐ Fix</td><td>Index name / <code>explain()</code> stage</td></tr>
<tr><td>2</td><td><strong><code>.select()</code> &amp; scoped <code>.populate()</code></strong></td><td>Read queries project only UI-needed fields; every <code>.populate()</code> whitelists safe fields; secrets have <code>select: false</code>.</td><td>☐ Pass / ☐ Fix</td><td>File &amp; line checked</td></tr>
<tr><td>3</td><td><strong><code>.limit()</code> &amp; stable sort</strong></td><td>List endpoints enforce a hard ceiling (e.g. <code>&lt;= 50</code>), end <code>.sort()</code> with <code>_id</code>, and validate cursor input (<code>400</code>/<code>422</code>).</td><td>☐ Pass / ☐ Fix</td><td>Ceiling value / test case</td></tr>
<tr><td>4</td><td><strong>Soft delete (<code>deletedAt</code>)</strong></td><td>Queries live in <code>repositories/</code> and default to <code>deletedAt: null</code> (with explicit <code>includeDeleted: true</code> only for audit).</td><td>☐ Pass / ☐ Fix</td><td>Repository method checked</td></tr>
<tr><td>5</td><td><strong><code>runValidators</code> &amp; cross-field rules</strong></td><td>Update queries pass <code>{ returnDocument: &#39;after&#39;, runValidators: true }</code>; cross-field invariants on update are checked in Service or via <code>doc.save()</code>.</td><td>☐ Pass / ☐ Fix</td><td>Service / repo method</td></tr>
<tr><td>6</td><td><strong><code>E11000 &rarr; 409</code> &amp; <code>.lean()</code></strong></td><td>Duplicate-key errors map to HTTP <code>409</code> instead of <code>500</code>; read-only queries chain <code>.lean()</code>.</td><td>☐ Pass / ☐ Fix</td><td>Error mapper &amp; test output</td></tr>
</tbody>
</table>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"In Mongoose, what is the difference between <code>doc.save()</code> and <code>findOneAndUpdate()</code>, and what traps should a backend developer watch for?"</strong><br>
    <em>Short strong answer:</em> <code>save()</code> runs all validators, pre/post <code>save</code> hooks, and optimistic version checks on a full Document instance, whereas <code>findOneAndUpdate()</code> sends an atomic update directly to MongoDB and skips validators and <code>save</code> middleware by default — so you must pass <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code>. Even then, update validators only execute on paths present in the update payload (so <code>{ $set: { status: &#39;CANCELLED&#39; } }</code> without <code>cancelReason</code> skips <code>cancelReason</code>&#39;s validator); therefore cross-field rules on updates must be enforced in the Service layer or by loading the document and calling <code>doc.save()</code>.</li>
  <li><strong>"When would you choose cursor pagination over <code>skip/limit</code>, and why include <code>_id</code> in the sort?"</strong><br>
    <em>Short strong answer:</em> Use <code>skip/limit</code> for small admin tables needing arbitrary page jumps, and cursor pagination for deep lists or live feeds where deep skips degrade performance and live inserts cause duplicate items across pages. Appending <code>_id</code> guarantees a deterministic total order when two rows share the same timestamp.</li>
  <li><strong>"Tell me about a tricky database or data-integrity bug your team prevented in your university project." (STAR format for OJT interviews)</strong><br>
    <em>Model STAR outline:</em> <strong>Situation:</strong> In our 5-person WDP301 clinic booking app, we needed soft delete for medical audit trails while still preventing double-booked doctor slots (<code>BR-01</code>). <strong>Task:</strong> Guarantee zero double bookings under concurrent clicks while allowing cancelled slots to be re-booked. <strong>Action:</strong> I replaced a plain unique index with a MongoDB partial unique index on <code>(doctorId, slotDate, slotTime)</code> scoped to <code>deletedAt: { $type: &#39;null&#39; }</code> (since MongoDB rejects equality with <code>null</code> in partial indexes) and active statuses, verified index creation on a real MongoDB instance, mapped <code>E11000</code> to HTTP <code>409</code> inside a dedicated repository layer, and wrote automated tests against an in-memory repository. <strong>Result:</strong> Double-booking attempts returned clean <code>409</code> errors, cancelled slots reopened immediately without losing audit rows, and our service test suite ran offline in milliseconds during CI and Iteration reviews.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p>Run and extend the real Mongoose 9 scripts on your own machine (Node 22 LTS + VS Code; no MongoDB installation required for Steps 1–4, optional MongoDB Atlas for Step 5):</p>
  <ol>
    <li><strong>Run all three scripts and inspect every output line:</strong> From the project root (or a fresh folder with <code>npm init -y &amp;&amp; npm i mongoose</code> and <code>"type": "module"</code> in <code>package.json</code>), run:<br>
    <code>node chay/wdp301-d2-4-mongoose-sau/01-validate-va-unique-khong-can-db.mjs</code><br>
    <code>node chay/wdp301-d2-4-mongoose-sau/02-soi-truy-van-query-options.mjs</code><br>
    <code>node chay/wdp301-d2-4-mongoose-sau/03-service-repository-bo-nho.mjs</code></li>
    <li><strong>Add one custom validator for your own WDP301 project:</strong> Pick your team&#39;s main collection from Lesson 2.2 (e.g., <code>Order</code>, <code>RoomBooking</code>, <code>Task</code>). Add a cross-field custom validator using <code>this.get(...)</code> (for example, <code>checkOutDate</code> must be strictly after <code>checkInDate</code>) and verify both a valid and invalid document with <code>await doc.validate()</code>.</li>
    <li><strong>Design and inspect two queries:</strong> Write one offset query (with <code>deletedAt: null</code>, <code>.select()</code>, scoped <code>.populate()</code>, <code>_id</code> tie-breaker, <code>.lean()</code>) and one cursor query (<code>limit + 1</code>). Print <code>getFilter()</code>, <code>projection()</code>, <code>getOptions()</code>, and <code>mongooseOptions().lean</code> without calling <code>await</code>.</li>
    <li><strong>Test one new business rule in memory:</strong> Add a rule to <code>appointment.service.mjs</code> (e.g., disallow cancelling an appointment less than 2 hours before <code>slotStart</code>, throwing <code>AppError(409, &#39;CANCEL_WINDOW_CLOSED&#39;, ...)</code>) and prove it passes with <code>node:assert/strict</code> using <code>createInMemoryAppointmentRepo()</code>.</li>
    <li><strong>Team mode vs. Solo mode (with submittable MR review record):</strong> In a <strong>3–5 person team</strong>, have Backend Dev A own <code>models/</code> + indexes and Backend Dev B own <code>repositories/</code> + <code>services/</code>, then copy and fill out all 6 rows of the <strong>Merge Request Review Checklist table</strong> above as your formal review record before merging. <strong>Studying solo?</strong> Act as Backend Dev to write the code on a feature branch, wait 10 minutes, then switch hats to Reviewer and fill out that same 6-row checklist table on your own diff. (Optional: plug <code>createMongooseAppointmentRepo()</code> into your free MongoDB Atlas URI to verify real partial index creation and run <code>explain(&#39;executionStats&#39;)</code> to watch <code>IXSCAN</code> live.)</li>
  </ol>
  <p><strong>Done when:</strong> All three scripts exit with code <code>0</code>, your custom validator rejects invalid cross-field input in <code>await doc.validate()</code>, your query inspection prints <code>deletedAt: null</code> + <code>_id</code> tie-breaker + <code>lean: true</code>, your new in-memory service assertion passes cleanly, and all 6 rows of your MR Review Checklist table are ticked with evidence.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Schema validation</span><span class="v">Rules declared on a Mongoose schema (built-in and custom) that reject invalid field values before writing to MongoDB.</span></div>
  <div class="kv"><span class="k">Partial unique index</span><span class="v">A MongoDB unique index applied only to documents matching a filter (e.g., non-deleted active bookings), letting cancelled slots be re-booked.</span></div>
  <div class="kv"><span class="k">ESR rule</span><span class="v">Compound index key ordering guideline: Equality fields first, Sort fields next, Range fields last.</span></div>
  <div class="kv"><span class="k">COLLSCAN vs IXSCAN</span><span class="v">Full collection scan (reads every document) versus index scan (jumps directly to matching keys via a B-tree index).</span></div>
  <div class="kv"><span class="k">populate() vs $lookup</span><span class="v">Mongoose&#39;s extra follow-up query for simple reference display versus MongoDB&#39;s server-side aggregation join for filtering/sorting across collections.</span></div>
  <div class="kv"><span class="k">lean()</span><span class="v">Mongoose query option that skips Document hydration and returns plain JavaScript objects for faster, lower-memory reads.</span></div>
  <div class="kv"><span class="k">Cursor pagination</span><span class="v">Pagination anchored on the last seen item&#39;s deterministic sort keys (e.g., <code>createdAt</code> + <code>_id</code>) instead of <code>skip()</code>, preventing drift and deep-page slowdowns.</span></div>
  <div class="kv"><span class="k">Repository layer</span><span class="v">A thin data-access boundary between Services and Mongoose Models that centralizes query conventions and allows swapping in an in-memory store for fast unit tests.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Schema validation is your team&#39;s last safety gate before disk: standardize shared <code>enum</code> arrays, <code>timestamps: true</code>, <code>strict: &#39;throw&#39;</code>, and <code>runValidators: true</code> on update queries — and enforce cross-field update rules in the Service layer or via <code>doc.save()</code> because update validators skip omitted paths.</li>
  <li><code>unique: true</code> is a MongoDB index, <strong>not</strong> a Mongoose validator — <code>doc.validate()</code> will pass duplicates, so always catch <code>E11000</code> and map it to HTTP <code>409 Conflict</code>.</li>
  <li>Design compound indexes with the <strong>ESR rule</strong> (Equality &rarr; Sort &rarr; Range) and check <code>explain(&#39;executionStats&#39;)</code> to confirm <code>IXSCAN</code> rather than <code>COLLSCAN</code>.</li>
  <li>Use <code>.select()</code>, <code>.lean()</code>, and scoped <code>.populate(&#39;field&#39;, &#39;safeFields&#39;)</code> on read-only routes to prevent Excessive Data Exposure; switch to Aggregation <code>$lookup</code> whenever you must filter or sort by a referenced collection.</li>
  <li>Always append <code>_id</code> as a tie-breaker in <code>.sort()</code> and validate cursors at the API boundary, combine soft delete (<code>deletedAt</code>) with a <strong>partial unique index</strong> using <code>deletedAt: { $type: &#39;null&#39; }</code> (or <code>isDeleted: false</code>, verified on real MongoDB) so cancelled slots reopen, and remember MongoDB transactions require a <strong>Replica Set</strong>.</li>
  <li>Put a thin <strong>Repository layer</strong> between your Services and Mongoose so you can unit-test business rules offline in milliseconds using an in-memory <code>Map</code>, then verify real indexes and queries against MongoDB before merging.</li>
</ul>

<a class="link-card" href="https://mongoosejs.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mongoose Official Documentation</span><span class="lc-sub">Full reference for Schema validation, populate, lean, queries, middleware, and transactions in Mongoose 9.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">MongoDB Official Manual</span><span class="lc-sub">Authoritative guides on compound indexes (ESR), partial unique indexes, explain(), $lookup aggregation, and replica-set transactions.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in node:assert and node:test modules used to unit-test your repository-backed services with zero external test frameworks.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Practical defenses against Mass Assignment, Excessive Data Exposure, and input-handling bugs in team APIs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 2 · Bài 2.4 · Iteration 1 — Mongoose &amp; Tầng dữ liệu cho mã nhóm (Buổi 7–16 FLM · CLO2, CLO3 · CQ3.2, CQ4.2, CQ4.3)</span>
<h2>Làm Mongoose an toàn cho mã nguồn nhóm 5 người: validate schema chặt, index, truy vấn lean, phân trang ổn định, soft delete và tầng repository dễ test</h2>
<p class="lead">Viết thẳng <code>Appointment.find()</code> trong controller (bộ điều khiển) thì bài lab cá nhân vẫn chạy, nhưng sang đồ án nhóm là vỡ âm thầm: lịch hẹn trùng vẫn lọt qua <code>validate()</code>, một dòng <code>.populate()</code> quên chọn trường làm lộ thông tin người dùng, trang 2 lặp lại bản ghi của trang 1, và không ai viết được unit test (kiểm thử đơn vị) cho luật nghiệp vụ nếu thiếu máy chủ MongoDB. Trong bài này, bạn sẽ xây tầng dữ liệu <strong>Mongoose 9</strong> đúng chuẩn đi làm cho đề tài mẫu <strong>ClinicBook (Nhóm G03)</strong> và tự tay chạy thật kiểm chứng validate, soi bộ lọc/tuỳ chọn truy vấn và chạy service trên repository bộ nhớ bằng Node.js.</p>

<div class="callout ok"><strong>Vị trí bài này trong giáo trình WDP301 (FLM):</strong> Bài này ứng với <strong>Buổi 7–16</strong> của syllabus Đại học FPT <strong>sylID 12037</strong> (Pha <strong>CONSTRUCTION — Iteration 1</strong>: thiết kế chi tiết, lập trình, tự kiểm thử và tích hợp module backend). Nội dung phục vụ trực tiếp <strong>CLO2</strong> (áp dụng kiến trúc MVC/phân lớp sạch khi thiết kế module mã và CSDL) và <strong>CLO3</strong> (lập trình backend Node.js/Express/MongoDB vững chắc), bổ trợ <strong>CLO4</strong> (kỷ luật chất lượng mã nhóm), đồng thời giúp bạn trả lời sắc bén các câu hỏi kiến tạo <strong>CQ3.2</strong> (thiết kế collection), <strong>CQ4.2</strong> (giao dịch CSDL theo từng màn hình) và <strong>CQ4.3</strong> (tổ chức module và quy ước cả nhóm) trong cả 3 kỳ <strong>On-going Assessment</strong> (20%/lần, 45 phút/nhóm, 180 LOC quy đổi/sinh viên) và <strong>Thuyết trình cuối kỳ</strong> (40%, 45 phút/nhóm, 720 LOC quy đổi/sinh viên).</div>

<p>Phần nền Mongoose cơ bản bạn đã học ở môn <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a>, xem khung CRUD tối thiểu ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Bài 2.1</a>, thiết kế 5 collection của ClinicBook ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a> và chốt hợp đồng REST API ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>. Nếu sau này muốn học sâu từ gốc về bên trong MongoDB, cây B-tree của index và giao dịch nhiều tài liệu, bạn xem thêm khoá MongoDB tại <a href="/courses/mongodb/learn?lessonSlug=mgo-8-2-mongoose">Bài 8.2 (Mongoose)</a>, <a href="/courses/mongodb/learn?lessonSlug=mgo-8-3-mongoose-nang-cao">Bài 8.3 (Mongoose khi chạy thật)</a> và <a href="/courses/mongodb/learn?lessonSlug=mgo-4-1-index-la-gi">Bài 4.1 (Index hoạt động thế nào)</a>. Ở đây, ta tập trung đúng những kỹ thuật Mongoose giúp <strong>mã nguồn nhóm 3–5 người</strong> chạy nhanh, ít lỗi ngầm và dễ review.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d2-4-mongoose-sau-a1.webp" alt="Minh hoạ mẫu tầng Repository: khối Service nghiệp vụ bên trái cắm qua một cổng giao diện chung vào cơ sở dữ liệu MongoDB chạy thật hoặc kho bộ nhớ chạy test nhanh bên phải"></p>

<h3>1. Validate schema cho mã nguồn cả nhóm: built-in, custom, enum, timestamps — và vì sao <code>unique</code> KHÔNG phải validator</h3>
<p>Bản thân MongoDB mặc định rất linh hoạt: nếu không có rào chắn, nó sẵn sàng lưu <code>{ slotDate: "ngay mai", status: "VIP_BOSS" }</code> vào collection <code>appointments</code>. Trong dự án 5 người, <strong>validate đầu vào ở Express</strong> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>) là cổng bảo vệ ngoài cùng kiểm tra request HTTP gửi lên, còn <strong>Schema validation (kiểm tra hợp lệ theo lược đồ) của Mongoose</strong> là khoá két sắt ngay trước khi dữ liệu chạm đĩa MongoDB. Nhờ có cả hai lớp, dù một thành viên viết script tạo dữ liệu mẫu (seed script), chạy tác vụ nền hay quên gắn middleware ở một route mới, schema vẫn chặn dữ liệu rác lại ngay lập tức.</p>

<p><strong>Liên tưởng đời thường:</strong> Middleware Express giống lễ tân kiểm tra thẻ căn cước ở cổng bệnh viện. Còn Mongoose schema giống phần mềm bệnh án điện tử: bác sĩ có lỡ gõ nhầm liều thuốc âm hay ngày khám "30 tháng 2" thì máy cũng kiên quyết không cho bấm Lưu. Có đủ 2 chốt, một sơ suất nhỏ của một người không làm hỏng sổ sách cả phòng khám.</p>

<p>Mọi schema dùng chung của nhóm WDP301 nên thống nhất 6 quy ước sau:</p>
<ul>
  <li><strong>Built-in validator &amp; sanitizer (bộ kiểm tra và làm sạch dựng sẵn):</strong> <code>required</code> (bắt buộc), <code>trim</code> (cắt khoảng trắng đầu cuối), <code>lowercase</code>/<code>uppercase</code> (chuẩn hoá chữ thường/hoa), <code>minlength</code>/<code>maxlength</code>, <code>min</code>/<code>max</code> và <code>match</code> (khớp biểu thức chính quy regex). Luôn viết thông báo lỗi rõ ràng để tầng xử lý lỗi trả về mảng <code>details</code> cho mã <code>422</code>.</li>
  <li><strong>Hằng <code>enum</code> (danh sách giá trị cố định) dùng chung:</strong> Export mảng trạng thái như <code>APPOINTMENT_STATUSES</code> từ một file duy nhất thay vì chép <code>[&#39;PENDING&#39;, &#39;CONFIRMED&#39;, ...]</code> ra 5 chỗ. Sang Iteration 2 khi nhóm thêm trạng thái <code>CHECKED_IN</code>, bạn chỉ sửa đúng một nơi.</li>
  <li><strong>Custom validator (bộ kiểm tra tự viết <code>validate: { validator, message }</code>):</strong> Regex không phát hiện được ngày vô lý như <code>2026-02-30</code>, cũng không kiểm được luật chéo giữa hai trường như "khi <code>status</code> là <code>CANCELLED</code> thì bắt buộc có <code>cancelReason</code> ít nhất 5 ký tự". Bên trong custom validator, viết <code>typeof this.get === &#39;function&#39; ? this.get(&#39;status&#39;) : this.status</code> giúp hàm đọc được trường cùng cấp trên cả <code>doc.save()</code> (khi <code>this</code> là Document) lẫn <code>findOneAndUpdate(..., { runValidators: true })</code> (khi <code>this</code> là Query). <strong>Cảnh báo quan trọng:</strong> Update validator của Mongoose CHỈ chạy cho các đường dẫn (field) có mặt trong lệnh update! Nếu đồng đội gọi <code>findOneAndUpdate({ _id }, { $set: { status: &#39;CANCELLED&#39; } }, { runValidators: true })</code> mà không truyền <code>cancelReason</code>, validator của <code>cancelReason</code> sẽ bị bỏ qua hoàn toàn và luật chéo trường không chặn được. Vì vậy, luật chéo trường khi cập nhật bắt buộc phải kiểm ở <strong>tầng Service</strong> (như <code>cancelAndSoftDelete</code> ở Mục 7 đã làm) hoặc tải tài liệu lên rồi dùng <code>doc.save()</code>.</li>
  <li><strong><code>timestamps: true</code> (dấu thời gian tự động):</strong> Tự sinh và tự cập nhật <code>createdAt</code> và <code>updatedAt</code> kiểu <code>Date</code> chuẩn BSON — tuyệt đối không tự gán tay trong controller.</li>
  <li><strong><code>strict: &#39;throw&#39;</code> (chế độ nghiêm ngặt báo lỗi):</strong> Mặc định Mongoose âm thầm cắt bỏ trường lạ. Bật <code>strict: &#39;throw&#39;</code> giúp bắt ngay lỗi gõ nhầm tên trường của đồng đội (ví dụ gõ <code>symptonNote</code> thay vì <code>symptomNote</code>) và chặn trường lén chèn thêm ngay lúc dev và test.</li>
  <li><strong><code>select: false</code> cho trường nhạy cảm:</strong> Ở các schema như <code>User</code>, đặt <code>passwordHash: { type: String, select: false }</code> để các truy vấn thông thường và <code>.populate()</code> không vô tình kéo mật khẩu băm ra ngoài.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1 · Validate HTTP</span><span class="lz-v">Middleware Express kiểm tra cú pháp request, chỉ lọc danh sách trường cho phép (whitelist) và chặn dữ liệu sai bằng mã <code>422</code> trước khi gọi model.</span></div>
  <div class="lz-layer"><span class="lz-k">2 · Schema Mongoose</span><span class="lz-v">Ép kiểu (vd chuỗi &rarr; <code>ObjectId</code>), áp dụng <code>trim</code>/<code>uppercase</code>, chạy built-in &amp; custom validator, giữ chặt <code>enum</code> và <code>strict</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3 · Index MongoDB</span><span class="lz-v">Áp ràng buộc <code>unique</code> (duy nhất) và <strong>partial unique</strong> (duy nhất có điều kiện) nguyên tử ngay trên máy chủ CSDL — trùng sẽ ném mã lỗi <code>E11000</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4 · Repository đổi lỗi</span><span class="lz-v">Dịch lỗi thô <code>E11000</code> và <code>ValidationError</code> thành lớp lỗi thống nhất <code>AppError(409)</code> hoặc <code>AppError(422)</code> của cả nhóm.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng rằng <code>unique: true</code> là một validator của Mongoose.</strong> Nó <strong>KHÔNG</strong> phải validator! Viết <code>unique: true</code> trên trường <code>bookingCode</code> chỉ bảo Mongoose nhờ MongoDB tạo một <strong>index duy nhất</strong> (unique index) trên trường đó. Khi bạn gọi <code>await doc.validate()</code>, Mongoose KHÔNG BAO GIỜ hỏi cơ sở dữ liệu, nên hai tài liệu trùng hệt mã đặt lịch đều vượt qua <code>validate()</code> êm ru! Việc chặn trùng chỉ xảy ra khi ghi thật xuống MongoDB và máy chủ ném lỗi mã <code>11000</code> (<code>E11000</code>). Hệ quả cho cả nhóm: (1) luôn bắt <code>err.code === 11000</code> để chuyển thành HTTP <code>409 Conflict</code> thay vì để văng <code>500</code>; (2) nếu collection đã có sẵn dữ liệu test bị trùng từ trước, MongoDB sẽ báo lỗi không dựng được unique index cho đến khi bạn dọn sạch bản ghi trùng.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên <code>runValidators: true</code> khi chạy lệnh cập nhật (và tưởng update validator chặn được cả trường bị bỏ trống).</strong> Mongoose tự chạy schema validator khi bạn gọi <code>doc.save()</code> hoặc <code>Model.create()</code>, nhưng <strong>MẶC ĐỊNH BỎ QUA validator</strong> ở <code>updateOne()</code>, <code>updateMany()</code> và <code>findOneAndUpdate()</code>! Nếu đồng đội viết <code>Appointment.findOneAndUpdate({ _id }, { status: &#39;INVALID_STATE&#39; })</code> mà thiếu <code>{ runValidators: true }</code>, MongoDB sẽ lưu thẳng giá trị rác vào CSDL. Luôn truyền <code>{ returnDocument: &#39;after&#39;, runValidators: true }</code> (lưu ý: <code>returnDocument: &#39;after&#39;</code> là tuỳ chọn chuẩn trên Mongoose 9 / MongoDB driver thay cho cách cũ <code>new: true</code>). Và ngay cả khi đã bật <code>runValidators: true</code>, nhớ rằng update validator chỉ chạy cho những trường có mặt trong lệnh update — nên luật chéo trường khi sửa phải kiểm trong tầng Service hoặc dùng <code>doc.save()</code>.</p></div>

<p>Hãy chứng minh tận mắt trên <strong>Mongoose 9 thật</strong> — không cần máy chủ MongoDB đang chạy — bằng hàm bất đồng bộ <code>await doc.validate()</code> (lưu ý: từ Mongoose 9 hãy dùng <code>await doc.validate()</code> thay vì kiểu đồng bộ cũ đã bị đánh dấu lỗi thời). Trước tiên là file model dùng chung của ClinicBook <code>appointment.model.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-4-mongoose-sau/appointment.model.mjs</span>
import mongoose from 'mongoose';

export const APPOINTMENT_STATUSES = [
  'PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED',
];
export const ACTIVE_STATUSES = ['PENDING', 'CONFIRMED'];

<span class="tok-comment">// Custom validator: chặn ngày không có thật trên lịch như 2026-02-30</span>
export function isRealCalendarDate(value) {
  if (typeof value !== 'string' || !/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y &amp;&amp; dt.getUTCMonth() === m - 1 &amp;&amp; dt.getUTCDate() === d;
}

const appointmentSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: [true, 'bookingCode is required'],
      trim: true,
      uppercase: true,
      match: [/^CB-&#92;d{6}$/, 'bookingCode must follow CB-XXXXXX format'],
      unique: true, <span class="tok-comment">// Tạo unique index ở MongoDB, KHÔNG phải schema validator</span>
    },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'patientId is required'] },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: [true, 'doctorId is required'] },
    slotDate: {
      type: String,
      required: [true, 'slotDate is required'],
      validate: {
        validator: isRealCalendarDate,
        message: 'slotDate must be a valid calendar date (YYYY-MM-DD)',
      },
    },
    slotTime: {
      type: String,
      required: [true, 'slotTime is required'],
      match: [/^([01]&#92;d|2[0-3]):(00|30)$/, 'slotTime must be on a 30-minute boundary (HH:00 or HH:30)'],
    },
    patientPhone: {
      type: String,
      required: [true, 'patientPhone is required'],
      match: [/^0&#92;d{9}$/, 'patientPhone must be a 10-digit Vietnamese phone number'],
    },
    symptomNote: {
      type: String,
      required: [true, 'symptomNote is required'],
      trim: true,
      minlength: [5, 'symptomNote must be at least 5 characters'],
      maxlength: [500, 'symptomNote must be at most 500 characters'],
    },
    status: {
      type: String,
      enum: { values: APPOINTMENT_STATUSES, message: 'status "{VALUE}" is not supported' },
      default: 'PENDING',
    },
    cancelReason: {
      type: String,
      trim: true,
      maxlength: [200, 'cancelReason must be at most 200 characters'],
      default: null,
      validate: {
        validator: function (val) {
          <span class="tok-comment">// Chạy trên Document (save/validate), và trên Query CHỈ KHI cancelReason có trong lệnh update</span>
          const currentStatus = typeof this.get === 'function' ? this.get('status') : this.status;
          if (currentStatus === 'CANCELLED') {
            return typeof val === 'string' &amp;&amp; val.trim().length &gt;= 5;
          }
          return true;
        },
        message: 'cancelReason (min 5 chars) is required when status is CANCELLED',
      },
    },
    deletedAt: { type: Date, default: null },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true, collection: 'appointments', strict: 'throw' }
);

<span class="tok-comment">// BR-01: Partial unique index — dùng { $type: 'null' } (MongoDB cấm so sánh bằng null trong partialFilterExpression; kiểm trên MongoDB thật trước khi chốt)</span>
appointmentSchema.index(
  { doctorId: 1, slotDate: 1, slotTime: 1 },
  {
    name: 'uniq_active_doctor_slot',
    unique: true,
    partialFilterExpression: { deletedAt: { $type: 'null' }, status: { $in: ACTIVE_STATUSES } },
  }
);
appointmentSchema.index(
  { doctorId: 1, deletedAt: 1, slotDate: 1, slotTime: 1, _id: 1 },
  { name: 'idx_doctor_active_schedule' }
);
appointmentSchema.index(
  { patientId: 1, deletedAt: 1, createdAt: -1, _id: -1 },
  { name: 'idx_patient_history_cursor' }
);
appointmentSchema.index(
  { doctorId: 1, deletedAt: 1, createdAt: -1, _id: -1 },
  { name: 'idx_doctor_feed_cursor' }
);

export const Appointment =
  mongoose.models.TeamAppointment || mongoose.model('TeamAppointment', appointmentSchema);
export { appointmentSchema };</code></pre>

<p>Giờ chạy Demo 1 (<code>node chay/wdp301-d2-4-mongoose-sau/01-validate-va-unique-khong-can-db.mjs</code>) để thấy <code>await doc.validate()</code> chặn 6 trường sai, chứng minh hai bản ghi trùng hệt nhau VẪN qua <code>validate()</code>, xem <code>strict: &#39;throw&#39;</code> bắt trường lạ, và in ra toàn bộ định nghĩa index mà Mongoose đăng ký:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-4-mongoose-sau/01-validate-va-unique-khong-can-db.mjs (đoạn chứng minh unique)</span>
const dupA = new Appointment({
  bookingCode: 'CB-999999', patientId: PATIENT_ID, doctorId: DOCTOR_ID,
  slotDate: '2026-12-21', slotTime: '10:00', patientPhone: '0912345678',
  symptomNote: 'Kham tai mui hong lan 1',
});
const dupB = new Appointment({
  bookingCode: 'CB-999999', patientId: PATIENT_ID, doctorId: DOCTOR_ID,
  slotDate: '2026-12-21', slotTime: '10:00', patientPhone: '0987654321',
  symptomNote: 'Kham tai mui hong lan 2',
});
await dupA.validate();
await dupB.validate();
console.log('dupA.validate() -&gt; PASS');
console.log('dupB.validate() -&gt; PASS (Mongoose validate() NEVER checks MongoDB for duplicates!)');</code></pre>

<div class="out">=== 1. VALID DOCUMENT (await doc.validate()) ===
PASS -&gt; bookingCode=CB-100201, status=PENDING, deletedAt=null, symptomNote="Sot nhe va dau hong 2 ngay"

=== 2. INVALID DOCUMENT -&gt; MAP TO TEAM 422 DETAILS ===
BLOCKED (6 errors):
  - bookingCode: bookingCode must follow CB-XXXXXX format
  - cancelReason: cancelReason (min 5 chars) is required when status is CANCELLED
  - patientPhone: patientPhone must be a 10-digit Vietnamese phone number
  - slotDate: slotDate must be a valid calendar date (YYYY-MM-DD)
  - slotTime: slotTime must be on a 30-minute boundary (HH:00 or HH:30)
  - symptomNote: symptomNote must be at least 5 characters

=== 3. PROOF: unique: true IS AN INDEX, NOT A VALIDATOR ===
dupA.validate() -&gt; PASS
dupB.validate() -&gt; PASS (Mongoose validate() NEVER checks MongoDB for duplicates!)

=== 4. STRICT MODE (strict: "throw") BLOCKS STRAY FIELDS ===
STRICT_THROW -&gt; StrictModeError: Field &#96;isVipBypass&#96; is not in schema and strict mode is set to throw.

=== 5. SCHEMA INDEX DEFINITIONS SENT TO MONGODB ===
INDEX (field-level): keys={"bookingCode":1} opts={"unique":true}
INDEX uniq_active_doctor_slot: keys={"doctorId":1,"slotDate":1,"slotTime":1} opts={"name":"uniq_active_doctor_slot","unique":true,"partialFilterExpression":{"deletedAt":{"$type":"null"},"status":{"$in":["PENDING","CONFIRMED"]}}}
INDEX idx_doctor_active_schedule: keys={"doctorId":1,"deletedAt":1,"slotDate":1,"slotTime":1,"_id":1} opts={"name":"idx_doctor_active_schedule"}
INDEX idx_patient_history_cursor: keys={"patientId":1,"deletedAt":1,"createdAt":-1,"_id":-1} opts={"name":"idx_patient_history_cursor"}
INDEX idx_doctor_feed_cursor: keys={"doctorId":1,"deletedAt":1,"createdAt":-1,"_id":-1} opts={"name":"idx_doctor_feed_cursor"}</div>

<p>Đặt mục 3 và mục 5 của kết quả chạy thật cạnh nhau: mục 3 khẳng định chắc chắn <code>doc.validate()</code> không hề chặn trùng mã <code>bookingCode</code>; còn mục 5 cho thấy đúng những chỉ mục Mongoose sẽ gửi lên máy chủ MongoDB — lưu ý <code>appointmentSchema.indexes()</code> chỉ in định nghĩa trong RAM Node.js, nên luôn kiểm tra tạo index trên MongoDB thật (Atlas hoặc <code>mongod</code> cục bộ) trước khi chốt schema.</p>

<h3>2. Index (chỉ mục) và đọc <code>explain()</code> định tính — trước khi buổi demo bị đứng hình</h3>
<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng bạn cần tìm mọi chỗ nhắc tới "ibuprofen" trong một cuốn giáo trình y khoa dày 600 trang. Nếu không có mục lục tra cứu ở cuối sách, bạn phải lật từng trang từ trang 1 tới trang 600 — trong MongoDB đó là <strong>COLLSCAN</strong> (Collection Scan — quét toàn bộ collection). Còn nếu mở bảng mục lục cuối sách theo vần A–Z, bạn nhảy thẳng tới trang 42, 189 và 411 trong 2 giây — đó là <strong>IXSCAN</strong> (Index Scan — quét qua chỉ mục).</p>

<p>Ở Iteration 1 khi CSDL mới có 15 bản ghi mẫu, <code>COLLSCAN</code> vẫn trả về tức thì nên nhiều nhóm bỏ qua hẳn chuyện index. Đến sát ngày Thuyết trình cuối, một bạn tạo dữ liệu mẫu nhiều hơn hoặc thầy bấm lọc lịch sử và màn "Lịch hẹn của tôi" khựng lại vì MongoDB phải đọc sạch từng tài liệu. Thiết kế index ngay từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Ma trận CRUD ở Bài 2.2</a> chỉ tốn mười phút nhưng cứu cả buổi bảo vệ.</p>

<p>Bốn loại index đủ dùng cho gần như mọi đồ án WDP301:</p>
<ul>
  <li><strong>Compound index (chỉ mục phức hợp) theo luật ESR:</strong> Khi một truy vấn vừa lọc vừa sắp xếp trên nhiều trường, hãy sắp thứ tự trường trong index theo quy tắc <strong>Equality (so sánh bằng) &rarr; Sort (sắp xếp) &rarr; Range (so sánh khoảng <code>$gt/$lt</code>)</strong>. Với màn lịch khám bác sĩ của ClinicBook (lọc bằng <code>doctorId = X</code> và <code>deletedAt = null</code>, sắp theo <code>slotDate, slotTime, _id</code>), cần lưu ý <code>deletedAt: null</code> cũng được tính là điều kiện <strong>Equality</strong> (so sánh bằng giá trị <code>null</code>, không phải so sánh khoảng) giống như <code>doctorId = X</code>; vì vậy chỉ mục <code>{ doctorId: 1, deletedAt: 1, slotDate: 1, slotTime: 1, _id: 1 }</code> đặt cả hai trường so sánh bằng lên đầu rồi nối tiếp bằng các trường sắp xếp, giúp MongoDB trả kết quả đã sắp sẵn mà không cần bước <code>SORT</code> tốn RAM. (Xem sâu về luật ESR ở <a href="/courses/mongodb/learn?lessonSlug=mgo-4-3-compound-esr">MongoDB Bài 4.3</a>.)</li>
  <li><strong>Partial unique index (chỉ mục duy nhất có điều kiện):</strong> Chỉ áp duy nhất cho các bản ghi thoả <code>partialFilterExpression</code> — không thể thiếu khi kết hợp tính duy nhất với trạng thái <code>status</code> hoặc soft delete (Mục 5).</li>
  <li><strong>TTL index (Time-To-Live — tự huỷ sau thời gian sống):</strong> Tự động xoá bản ghi tạm sau số giây định trước (ví dụ mã OTP hoặc refresh token hết hạn ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>).</li>
  <li><strong>Đánh đổi cần nhớ:</strong> Thêm index giúp đọc (<code>find</code>) nhanh hơn, nhưng làm lệnh ghi (<code>insert</code>/<code>update</code>/<code>delete</code>) chậm đi đôi chút và tốn thêm RAM/ổ cứng vì mỗi lần ghi MongoDB phải cập nhật mọi cây chỉ mục <strong>B-tree</strong> (cấu trúc cây tìm kiếm cân bằng nhiều nhánh giúp giữ khoá sắp sẵn thứ tự để nhảy nhanh tới bản ghi thay vì duyệt cả bảng). Đừng bao giờ gắn <code>index: true</code> bừa bãi lên mọi trường — chỉ đánh index cho truy vấn màn hình thật hoặc luật duy nhất thật.</li>
</ul>

<p>Trước khi đọc kết quả <code>explain()</code>, hãy nắm gọn 4 thuật ngữ hay gặp nhất:</p>
<ul>
  <li><strong>B-tree (cây tìm kiếm cân bằng nhiều nhánh):</strong> Cấu trúc dữ liệu sắp xếp sẵn các khoá theo thứ tự mà MongoDB dùng lưu index, giúp định vị bản ghi khớp chỉ qua vài bước nhảy ngay cả khi collection có hàng trăm nghìn dòng.</li>
  <li><strong><code>totalKeysExamined</code> (tổng số khoá index đã duyệt):</strong> Số mục khoá trong cây B-tree mà MongoDB phải đọc qua để tìm bản ghi khớp — đẹp nhất là xấp xỉ <code>nReturned</code>.</li>
  <li><strong>Covered index (truy vấn phủ hoàn toàn bởi index):</strong> Trường hợp mọi trường bạn lọc và chọn qua <code>.select()</code> đều nằm sẵn trong index nên MongoDB trả kết quả thẳng từ index mà không phải đọc tài liệu gốc từ đĩa (<code>totalDocsExamined === 0</code>).</li>
  <li><strong>Bước <code>SORT</code> trong RAM (in-memory sort):</strong> Khi thứ tự sắp xếp không khớp sẵn với index, MongoDB phải gom toàn bộ bản ghi khớp vào bộ nhớ RAM để tự sắp lại trước khi trả về — tốn RAM và dễ báo lỗi vượt trần bộ nhớ khi danh sách dài.</li>
</ul>

<p>Làm sao biết MongoDB có thật sự dùng index bạn tạo hay không? Hãy gọi <code>.explain(&#39;executionStats&#39;)</code> (giải thích kế hoạch thực thi) trong <code>mongosh</code> hoặc Mongoose (đoạn mã dưới đây chỉ minh hoạ — cần chạy trên máy chủ MongoDB Atlas hoặc MongoDB cục bộ vì máy soạn không có MongoDB; xem bài đo thật ở <a href="/courses/mongodb/learn?lessonSlug=mgo-4-2-explain">MongoDB Bài 4.2</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Mã minh hoạ chạy trên MongoDB Atlas hoặc MongoDB cục bộ (không chạy trong sandbox ngoại tuyến)</span>
const plan = await Appointment.find({
  doctorId,
  deletedAt: null,
})
  .sort({ slotDate: 1, slotTime: 1, _id: 1 })
  .limit(10)
  .explain('executionStats');

console.log({
  stage: plan.queryPlanner.winningPlan.stage,
  nReturned: plan.executionStats.nReturned,
  totalKeysExamined: plan.executionStats.totalKeysExamined,
  totalDocsExamined: plan.executionStats.totalDocsExamined,
});</code></pre>

<table>
<thead>
<tr><th>Chỉ số trong <code>explain(&#39;executionStats&#39;)</code></th><th>Tốt (dùng được index)</th><th>Cảnh báo (cần sửa)</th><th>Ý nghĩa định tính</th></tr>
</thead>
<tbody>
<tr><td>Bước thực thi (<code>stage</code>)</td><td><code>IXSCAN</code> (kèm <code>FETCH</code>)</td><td><code>COLLSCAN</code></td><td><code>COLLSCAN</code> đọc từng tài liệu trong cả collection; dữ liệu càng phình thì càng chậm tuyến tính.</td></tr>
<tr><td><code>totalKeysExamined</code> so với <code>nReturned</code></td><td>Gần tỷ lệ 1:1</td><td>Duyệt nhiều khoá index hơn gấp bội số dòng trả về</td><td>Tiền tố index quá rộng (ví dụ đặt nhầm trường Range trước trường Equality làm vỡ luật ESR).</td></tr>
<tr><td><code>totalDocsExamined</code> so với <code>nReturned</code></td><td>Gần tỷ lệ 1:1 (hoặc <code>0</code> nếu là covered index)</td><td>Quét nhiều hơn gấp bội số dòng trả về</td><td>MongoDB phải đọc rất nhiều bản ghi thừa từ đĩa chỉ để lọc bỏ trong RAM.</td></tr>
<tr><td>Bước <code>SORT</code> tách riêng</td><td>Không xuất hiện (đã sắp sẵn nhờ index)</td><td>Có bước <code>SORT</code> trong kế hoạch</td><td>MongoDB phải gom dữ liệu vào bộ nhớ để tự sắp xếp — dễ đụng trần bộ nhớ khi danh sách dài.</td></tr>
</tbody>
</table>

<h3>3. <code>populate()</code> so với <code>$lookup</code>, chọn trường bằng <code>select()</code> và <code>lean()</code></h3>
<p>Trong ClinicBook, mỗi <code>Appointment</code> lưu <code>patientId</code> và <code>doctorId</code> dạng khoá tham chiếu <code>ObjectId</code> (đã chốt ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>). Khi giao diện hiển thị "Danh sách lịch hẹn của bác sĩ", React cần <code>fullName</code> và <code>avatarUrl</code> của bệnh nhân chứ không phải chuỗi hex 24 ký tự vô nghĩa. Mongoose cho ta <code>.populate()</code> (điền dữ liệu tham chiếu), còn bản thân MongoDB có bước <code>$lookup</code> trong Aggregation Pipeline (đường ống tổng hợp) — nhầm hai cách này là nguồn cơn của hàng loạt lỗi phân trang.</p>

<p><strong>Liên tưởng đời thường:</strong> Dùng <code>.populate()</code> giống việc bạn rút 10 phiếu khám từ Tủ A, chép 10 mã bệnh nhân ra giấy nháp, rồi đi thêm <strong>chuyến thứ hai</strong> sang Tủ B (<code>users</code>) để lấy tên từng người. Dùng <code>$lookup</code> giống việc bạn đưa một tờ yêu cầu cho thủ kho (máy chủ MongoDB) tự ghép Tủ A với Tủ B ngay trong kho rồi trả lại một bản báo cáo hoàn chỉnh.</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th><code>.populate()</code> của Mongoose</th><th><code>$lookup</code> của MongoDB Aggregation</th></tr>
</thead>
<tbody>
<tr><td>Cách chạy bên dưới</td><td>Mongoose tự chạy <strong>truy vấn thứ hai</strong> (<code>{ _id: { $in: [...] } }</code>) rồi ghép kết quả trong RAM của Node.js.</td><td>Chạy <strong>ngay trong máy chủ MongoDB</strong> thành một pipeline (xem sâu tại <a href="/courses/mongodb/learn?lessonSlug=mgo-5-2-unwind-lookup">MongoDB Bài 5.2</a>).</td></tr>
<tr><td>Hợp nhất khi nào ở WDP301</td><td>Trang chi tiết hoặc danh sách ngắn đã phân trang (10–20 dòng) chỉ cần lấy thêm vài trường hiển thị như <code>doctor.fullName</code>.</td><td>Cần lọc, tìm kiếm, sắp xếp hoặc thống kê theo trường nằm bên collection nối sang (vd "tìm lịch hẹn có bác sĩ thuộc chuyên khoa Tim mạch, sắp theo tên bác sĩ").</td></tr>
<tr><td>Độ an toàn khi lọc bảng con + phân trang</td><td><strong>Nguy hiểm!</strong> <code>.populate({ path: &#39;doctorId&#39;, match: { specialty: &#39;Cardio&#39; } })</code> vẫn trả đủ 10 lịch hẹn nhưng gán <code>doctorId: null</code> cho dòng không khớp, làm sai số dòng trên trang!</td><td><strong>Chuẩn xác:</strong> đặt <code>$match</code> sau <code>$lookup</code> và <code>$unwind</code>, rồi mới tới <code>$sort</code>, <code>$skip</code>, <code>$limit</code> ngay trong pipeline.</td></tr>
</tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ cần 1–2 trường hiển thị ít đổi (ảnh chụp tại lúc đặt)?</div><div class="lz-nsub">Cân nhắc lưu kèm bản sao nhỏ (Extended Reference — tham chiếu mở rộng) hoặc dùng <code>.populate(&#39;doctorId&#39;, &#39;fullName roomNumber&#39;)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cần dữ liệu mới nhất ở danh sách ngắn (không lọc theo bảng con)?</div><div class="lz-nsub">Dùng <code>.populate(&#39;patientId&#39;, &#39;fullName avatarUrl&#39;)</code> kết hợp <code>.select(...)</code> và <code>.lean()</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cần lọc, sắp xếp hoặc đếm theo trường của collection khác?</div><div class="lz-nsub">Chuyển sang Aggregation Pipeline với <code>$lookup</code> + <code>$match</code> + <code>$project</code> (và đánh index cho khoá nối).</div></div></div>
</div>

<p>Hai hàm cực gọn giúp mọi API đọc dữ liệu vừa nhanh hơn vừa sạch hơn:</p>
<ul>
  <li><strong><code>.select(&#39;bookingCode patientId slotDate slotTime status&#39;)</code> (Projection — chọn trường trả về):</strong> Chỉ lấy đúng những trường màn hình React thật sự hiển thị. Đường truyền từ MongoDB Atlas nhẹ hẳn và bạn không bao giờ vô tình đẩy dữ liệu nội bộ ra trình duyệt.</li>
  <li><strong><code>.lean()</code> (trả object thuần):</strong> Mặc định Mongoose bọc từng dòng kết quả thành một đối tượng <code>MongooseDocument</code> nặng nề kèm bộ theo dõi thay đổi, getter/setter, virtual và phương thức <code>.save()</code>. Với API <code>GET</code> chỉ để đọc, bạn biến ngay nó thành JSON gửi cho client rồi vứt đi! Thêm <code>.lean()</code> bảo Mongoose trả thẳng object JavaScript thuần — giảm rõ rệt CPU và RAM. <em>Đánh đổi:</em> kết quả <code>.lean()</code> không có hàm <code>.save()</code> và mặc định bỏ qua virtual, nên KHÔNG dùng <code>.lean()</code> khi bạn định sửa rồi gọi <code>doc.save()</code>.</li>
</ul>

<div class="callout danger"><strong>Góc nhìn kẻ xấu — Lộ dữ liệu thừa (Excessive Data Exposure) &amp; Truy vấn không giới hạn:</strong>
<ul>
  <li><strong>Lộ thông tin nhạy cảm qua <code>.populate(&#39;patientId&#39;)</code>:</strong> Giả sử bạn A viết <code>Appointment.find().populate(&#39;patientId&#39;)</code> mà quên tham số thứ hai để giới hạn trường. Lập tức toàn bộ <code>email</code>, <code>phone</code>, <code>address</code>, <code>refreshTokenHash</code> — thậm chí cả <code>passwordHash</code> nếu ai đó quên <code>select: false</code> trên <code>User</code> — bị gửi trần trụi trong JSON! Dù giao diện React chỉ hiện <code>patientId.fullName</code>, ai mở tab Network của Chrome DevTools cũng đọc trọn bộ (nhóm lỗi Broken Object Property Level Authorization / Excessive Data Exposure trong tài liệu bảo mật REST của OWASP). <strong>Cách phòng:</strong> Luôn ghi rõ danh sách trường được phép <code>.populate(&#39;patientId&#39;, &#39;fullName avatarUrl&#39;)</code> VÀ đặt <code>select: false</code> cho trường mật ngay trong schema.</li>
  <li><strong>Làm sập máy chủ (DoS) bằng <code>find()</code> không có <code>.limit()</code>:</strong> Gọi <code>Appointment.find({ deletedAt: null })</code> không giới hạn cho phép một request <code>GET /api/v1/appointments</code> kéo hàng vạn bản ghi vào RAM Node.js làm treo VPS sinh viên. Luôn áp trần phía server (ví dụ <code>Math.min(limit, 50)</code>).</li>
</ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>.populate({ match })</code> để lọc danh sách có phân trang.</strong> Người mới hay thử lấy "10 lịch hẹn đầu tiên của bác sĩ Tim mạch" bằng <code>Appointment.find().limit(10).populate({ path: &#39;doctorId&#39;, match: { specialty: &#39;Cardiology&#39; } })</code>. Mongoose chạy <code>.limit(10)</code> trên <code>appointments</code> TRƯỚC, rồi mới lọc bác sĩ và gán <code>doctorId: null</code> cho các dòng không khớp — trang 1 bỗng còn 3 dòng hợp lệ và 7 dòng <code>null</code>! Hễ cần lọc hoặc sắp xếp theo trường của collection khác, hãy dùng Aggregation Pipeline với <code>$lookup</code> (mã minh hoạ dưới đây) hoặc lưu dư khoá lọc (vd lưu thêm <code>specialtyId</code> trên <code>Appointment</code>).</p></div>

<pre><code class="language-javascript"><span class="tok-comment">// Mã minh hoạ Aggregation $lookup (chạy trên MongoDB Atlas / MongoDB cục bộ)</span>
const cardiologyPage = await Appointment.aggregate([
  { $match: { deletedAt: null, status: 'CONFIRMED' } },
  {
    $lookup: {
      from: 'doctors',
      localField: 'doctorId',
      foreignField: '_id',
      as: 'doctor',
    },
  },
  { $unwind: '$doctor' },
  { $match: { 'doctor.specialtyCode': 'CARDIOLOGY' } },
  { $sort: { slotDate: 1, slotTime: 1, _id: 1 } },
  { $limit: 10 },
  {
    $project: {
      bookingCode: 1, slotDate: 1, slotTime: 1, status: 1,
      doctorName: '$doctor.fullName',
    },
  },
]);</code></pre>

<h3>4. Phân trang (<code>skip/limit</code> so với <code>cursor</code>) và sắp xếp ổn định (stable sort)</h3>
<p>Mọi màn hình danh sách trong WDP301 — lịch sử khám, danh sách bác sĩ, bảng quản trị — đều cần phân trang (bạn sẽ đóng gói thành tiện ích dùng chung ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Bài 3.3</a>; xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-4-phan-trang">Node.js Bài 6.4</a> và <a href="/courses/mongodb/learn?lessonSlug=mgo-2-6-sap-xep-phan-trang">MongoDB Bài 2.6</a>). Các nhóm thường chọn giữa 2 chiến lược phân trang:</p>

<table>
<thead>
<tr><th>Khía cạnh</th><th>Phân trang Offset (<code>skip</code> + <code>limit</code>)</th><th>Phân trang Cursor / Keyset (dấu mốc dòng cuối)</th></tr>
</thead>
<tbody>
<tr><td>Liên tưởng đời thường</td><td>"Đếm bỏ qua 200 tên đầu trong sổ khách, rồi đọc 10 tên kế tiếp."</td><td>"Mở đúng tờ giấy kẹp sau tên người cuối vừa đọc, rồi đọc 10 tên kế tiếp."</td></tr>
<tr><td>Dạng tham số URL</td><td><code>?page=3&amp;limit=10</code></td><td><code>?limit=10&amp;cursorCreatedAt=...&amp;cursorId=...</code> (hoặc chuỗi mã hoá base64)</td></tr>
<tr><td>Tốc độ ở trang sâu</td><td>Chậm dần khi <code>skip</code> lớn: MongoDB vẫn phải đi qua và bỏ đi toàn bộ phần bị nhảy qua.</td><td>Nhanh đều ở mọi độ sâu vì cây B-tree nhảy thẳng tới vị trí con trỏ (cursor).</td></tr>
<tr><td>Khi có dữ liệu mới chèn vào giữa chừng</td><td><strong>Lỗi trôi/lặp dòng:</strong> bệnh nhân khác vừa đặt lịch mới lúc bạn xem Trang 1 &rarr; dòng cuối Trang 1 tụt xuống xuất hiện lặp lại ở Trang 2!</td><td><strong>Không trùng, không sót:</strong> kết quả luôn neo chặt sau đúng dấu mốc bản ghi cuối.</td></tr>
<tr><td>Nhảy thẳng sang Trang 7?</td><td>Được — rất hợp với bảng Admin có nút đánh số trang 1, 2, 3…</td><td>Không nhảy cóc trang tuỳ ý — lý tưởng cho nút "Xem thêm" và cuộn vô hạn trên React Native (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Bài 5.3</a>).</td></tr>
</tbody>
</table>

<p><strong>Vì sao sắp xếp ổn định (stable sort — thêm trường phá hoà tie-breaker) là bắt buộc cho CẢ hai cách:</strong> Giả sử bạn chỉ viết <code>.sort({ createdAt: -1 })</code>. <em>Nếu có 2 bệnh nhân bấm đặt lịch đúng cùng một mili-giây (hoặc script tạo dữ liệu mẫu chèn 20 dòng cùng dấu thời gian) thì sao?</em> Khi nhiều dòng trùng giá trị trường sắp xếp, MongoDB không đảm bảo thứ tự cố định giữa hai lần truy vấn! Kết quả là Trang 1 và Trang 2 có thể ngẫu nhiên lặp dòng hoặc làm rơi mất dòng. <strong>Cách sửa chỉ cần thêm 1 trường:</strong> luôn kết thúc mọi <code>.sort(...)</code> bằng trường duy nhất <code>_id</code> để phá hoà — ví dụ <code>.sort({ slotDate: 1, slotTime: 1, _id: 1 })</code> hoặc <code>.sort({ createdAt: -1, _id: -1 })</code>. Với cursor pagination, ghép bộ lọc <code>$or</code> tương ứng: <code>{ $or: [{ createdAt: { $lt: cursorDate } }, { createdAt: cursorDate, _id: { $lt: cursorId } }] }</code>, và lấy <code>limit + 1</code> dòng để biết <code>hasMore</code> (còn trang sau không) mà khỏi tốn thêm một lệnh <code>countDocuments()</code>! Ở cửa API, mã hoá con trỏ thành chuỗi <code>base64url</code> và kiểm tra chặt cả ngày lẫn <code>mongoose.isValidObjectId(i)</code> lúc giải mã để cursor hỏng hoặc bị sửa tay trả ngay <code>400</code>/<code>422</code> thay vì văng <code>CastError</code> (<code>500</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Hàm mã hoá/giải mã cursor — kiểm tra ngay ở cửa API (cursor hỏng -&gt; 400/422)</span>
import mongoose from 'mongoose';
import { AppError } from './errors.mjs';

export function encodeCursor({ createdAt, _id }) {
  return Buffer.from(JSON.stringify({ c: new Date(createdAt).toISOString(), i: String(_id) })).toString('base64url');
}

export function decodeCursor(raw) {
  try {
    const { c, i } = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    const createdAt = new Date(c);
    if (!c || Number.isNaN(createdAt.getTime()) || typeof i !== 'string' || !mongoose.isValidObjectId(i)) {
      throw new Error();
    }
    return { createdAt, _id: new mongoose.Types.ObjectId(i) };
  } catch {
    throw new AppError(400, 'INVALID_CURSOR', 'Malformed pagination cursor');
  }
}</code></pre>

<p>Hãy chạy Demo 2 để soi chính xác bộ lọc, projection và tuỳ chọn mà Mongoose 9 dựng ra cho offset pagination, cursor pagination và update có/không có <code>runValidators</code> — chạy trực tiếp bằng Node không cần máy chủ MongoDB (tuyệt đối không <code>await</code> đối tượng Query; soi bằng <code>getFilter()</code>, <code>projection()</code>, <code>getOptions()</code>, <code>mongooseOptions()</code> và <code>getPopulatedPaths()</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-4-mongoose-sau/02-soi-truy-van-query-options.mjs</span>
import mongoose from 'mongoose';
import { Appointment } from './appointment.model.mjs';

const DOCTOR_ID = new mongoose.Types.ObjectId('65f000000000000000000002');
const PATIENT_ID = new mongoose.Types.ObjectId('65f000000000000000000001');
const CURSOR_ID = new mongoose.Types.ObjectId('65f000000000000000000050');
const CURSOR_DATE = new Date('2026-12-10T02:00:00.000Z');

<span class="tok-comment">// 1. Phân trang offset + lọc soft delete + select + populate giới hạn trường + lean</span>
const offsetQuery = Appointment.find({ doctorId: DOCTOR_ID, deletedAt: null })
  .select('bookingCode patientId slotDate slotTime status')
  .populate('patientId', 'fullName avatarUrl')
  .sort({ slotDate: 1, slotTime: 1, _id: 1 })
  .skip(10)
  .limit(10)
  .lean();

<span class="tok-comment">// 2. Phân trang cursor có trường phá hoà _id + mẹo limit+1 tính hasMore</span>
const cursorQuery = Appointment.find({
  patientId: PATIENT_ID,
  deletedAt: null,
  $or: [
    { createdAt: { $lt: CURSOR_DATE } },
    { createdAt: CURSOR_DATE, _id: { $lt: CURSOR_ID } },
  ],
})
  .select('bookingCode doctorId slotDate slotTime status createdAt')
  .sort({ createdAt: -1, _id: -1 })
  .limit(11)
  .lean();

<span class="tok-comment">// 3. So sánh update thiếu và đủ runValidators: true</span>
const unsafeUpdate = Appointment.findOneAndUpdate(
  { _id: CURSOR_ID, deletedAt: null },
  { $set: { status: 'CANCELLED' } }
);
const safeUpdate = Appointment.findOneAndUpdate(
  { _id: CURSOR_ID, deletedAt: null },
  { $set: { status: 'CANCELLED', cancelReason: 'Benh nhan doi lich cong tac' } },
  { returnDocument: 'after', runValidators: true }
);</code></pre>

<div class="out">=== 1. OFFSET PAGINATION + SOFT DELETE + SELECT + POPULATE + LEAN ===
filter    : {"doctorId":"65f000000000000000000002","deletedAt":null}
projection: {"bookingCode":1,"patientId":1,"slotDate":1,"slotTime":1,"status":1}
options   : {"sort":{"slotDate":1,"slotTime":1,"_id":1},"skip":10,"limit":10}
lean      : true
populated : ["patientId"] select = fullName avatarUrl

=== 2. CURSOR (KEYSET) PAGINATION WITH STABLE TIE-BREAKER ===
filter    : {"$or":[{"createdAt":{"$lt":"2026-12-10T02:00:00.000Z"}},{"createdAt":"2026-12-10T02:00:00.000Z","_id":{"$lt":"65f000000000000000000050"}}],"patientId":"65f000000000000000000001","deletedAt":null}
projection: {"bookingCode":1,"doctorId":1,"slotDate":1,"slotTime":1,"status":1,"createdAt":1}
options   : {"sort":{"createdAt":-1,"_id":-1},"limit":11}
lean      : true

=== 3. UPDATE QUERY: WHY runValidators: true MATTERS ===
unsafeUpdate options: {}
safeUpdate options  : {"returnDocument":"after","runValidators":true}</div>

<p>Nhìn output chạy thật bạn kiểm chứng được ngay 6 chốt an toàn trước cả khi chạm CSDL: có <code>deletedAt: null</code>, có <code>projection</code> lọc trường, <code>populate</code> chỉ lấy <code>fullName avatarUrl</code>, <code>lean</code> bằng <code>true</code>, có <code>_id</code> phá hoà trong <code>sort</code>, và <code>safeUpdate</code> bật rõ <code>runValidators: true</code>.</p>

<h3>5. Soft delete (xoá mềm bằng <code>deletedAt</code>) mà không làm hỏng truy vấn hay unique index</h3>
<p>Còn nhớ Ma trận CRUD của ClinicBook ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a> không? Collection <code>appointments</code> cố tình có <strong>0 thao tác xoá cứng (<code>D = 0</code>)</strong>. Ở phòng khám thật, sàn thương mại điện tử hay hệ thống trường học, gọi <code>Appointment.deleteOne()</code> sẽ xoá bay dấu vết kiểm toán (audit trail), làm lệch báo cáo tỷ lệ huỷ lịch cuối tháng và làm đứt tham chiếu từ hoá đơn/đơn thuốc. Thay vào đó, nhóm dùng <strong>soft delete (xoá mềm)</strong>: thêm <code>deletedAt: { type: Date, default: null }</code> và <code>deletedBy: { type: ObjectId, ref: &#39;User&#39;, default: null }</code>. Bản ghi đang sống thì <code>deletedAt === null</code>; khi bị xoá mềm thì đóng dấu thời điểm vào <code>deletedAt</code>.</p>

<p>Xoá mềm đi kèm hai lỗi kinh điển trong dự án nhóm — và cả hai đều có lời giải gọn gàng:</p>
<ol>
  <li><strong>Quên điều kiện <code>deletedAt: null</code> trong câu truy vấn:</strong> Nếu 4 thành viên rải <code>Appointment.find(...)</code> ở 12 file khác nhau, chắc chắn có người quên <code>deletedAt: null</code> làm bản ghi đã xoá hiện lại trên giao diện. Dù Mongoose có hook <code>schema.pre(/^find/, ...)</code> để tự chèn <code>deletedAt: null</code>, nhưng hook ngầm dễ gây bất ngờ cho đồng đội khi viết màn kiểm toán Admin hoặc chạy Aggregation Pipeline (nhớ kỹ: <code>pre(/^find/)</code> <strong>không chạy</strong> trên <code>aggregate()</code>!). Cách sạch và minh bạch nhất cho nhóm là gom mặc định <code>deletedAt: null</code> vào <strong>tầng Repository</strong> (Mục 7), kèm cờ tường minh <code>{ includeDeleted: true }</code> cho màn hình kiểm toán.</li>
  <li><strong>Xoá mềm đụng độ với <code>unique</code> index thường:</strong> Giả sử Bệnh nhân A đặt lịch Bác sĩ Minh lúc <code>09:00</code>, sau đó huỷ (xoá mềm). Lúc sau Bệnh nhân B muốn đặt đúng khung <code>09:00</code> đó. Nếu bạn dùng index thường <code>{ doctorId: 1, slotDate: 1, slotTime: 1 }, { unique: true }</code>, MongoDB vẫn chặn Bệnh nhân B bằng lỗi <code>E11000</code> vì bản ghi đã xoá mềm của Bệnh nhân A vẫn nằm trong collection!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ghép soft delete với một <code>unique: true</code> index thông thường (hoặc viết <code>deletedAt: null</code> trong partial index).</strong> Index duy nhất thông thường quét TẤT CẢ tài liệu — kể cả bản ghi đã xoá mềm hoặc đã huỷ. Lời giải là <strong>Partial Unique Index (chỉ mục duy nhất có điều kiện)</strong> ở Mục 1, kèm một luật bắt buộc của MongoDB: máy chủ <code>mongod</code> thật <strong>KHÔNG</strong> chấp nhận so sánh bằng <code>null</code> (<code>{ deletedAt: null }</code>) bên trong <code>partialFilterExpression</code> và sẽ báo lỗi kiểu <code>Expression not supported in partial index</code>! Thay vào đó, hãy viết <code>partialFilterExpression: { deletedAt: { $type: &#39;null&#39; }, status: { $in: [&#39;PENDING&#39;, &#39;CONFIRMED&#39;] } }</code> (khớp kiểu BSON <code>null</code> do schema đặt sẵn <code>default: null</code>, còn toán tử <code>$in</code> trong partial index được hỗ trợ từ MongoDB 6.0+), HOẶC thêm trường boolean <code>isDeleted: false</code> rồi lọc <code>{ isDeleted: false, status: { $in: [&#39;PENDING&#39;, &#39;CONFIRMED&#39;] } }</code>. <strong>Luôn kiểm trên MongoDB thật (Atlas hoặc <code>mongod</code> cục bộ) trước khi chốt</strong> — vì <code>schema.indexes()</code> chỉ in định nghĩa trong RAM chứ không kiểm cú pháp giúp <code>mongod</code>. Khi hoạt động đúng, hễ lịch hẹn bị xoá mềm hoặc huỷ, nó rời khỏi chỉ mục đó và khung giờ <code>09:00</code> lập tức trống cho người khác đặt trong khi phòng khám vẫn giữ trọn lịch sử kiểm toán mãi mãi.</p></div>

<h3>6. Transaction (giao dịch) trong MongoDB &amp; Mongoose — khi nào cần và cái bẫy Replica Set</h3>
<p>Trước hết, hãy nhớ khi nào <strong>KHÔNG</strong> cần transaction: trong MongoDB, mọi thao tác ghi trên <strong>một tài liệu duy nhất</strong> (ví dụ cập nhật <code>status</code> của một lịch hẹn đồng thời đẩy thêm một mục vào mảng nhúng <code>statusHistory</code> của chính nó) vốn đã có tính <strong>nguyên tử (atomic)</strong> sẵn rồi. Đừng bọc lệnh sửa một tài liệu vào transaction — chỉ tốn thêm độ trễ và khoá không cần thiết.</p>

<p>Bạn <strong>CẦN</strong> <strong>multi-document transaction (giao dịch nhiều tài liệu)</strong> khi hai hay nhiều tài liệu (thường nằm ở các collection khác nhau) bắt buộc phải cùng thành công hoặc cùng huỷ sạch ("được ăn cả, ngã về không"). Ví dụ kinh điển ở tính năng "viên ngọc" đồ án WDP301: (1) trừ 1 lượt gói khám trả trước ở <code>user_packages</code> VÀ tạo lịch hẹn mới ở <code>appointments</code>; (2) trừ tồn kho trong <code>products</code> VÀ tạo đơn hàng trong <code>orders</code>; (3) chuyển số dư ví giữa hai tài khoản. (Xem sâu về session, write concern và cơ chế thử lại tại <a href="/courses/mongodb/learn?lessonSlug=mgo-6-2-transaction">MongoDB Bài 6.2</a>.)</p>

<div class="callout warn"><strong>Nhắc nhở cực quan trọng cho WDP301 — Transaction BẮT BUỘC có Replica Set (cụm nhân bản):</strong> Nếu bạn chạy MongoDB đơn lẻ mặc định trên laptop (standalone <code>mongod</code>) rồi gọi <code>session.withTransaction(...)</code>, MongoDB lập tức báo lỗi <code>MongoServerError: Transaction numbers are only allowed on a replica set member or mongos</code>.
<ul>
  <li><strong>Trên MongoDB Atlas (đám mây):</strong> Kể cả cụm miễn phí cũng mặc định chạy Replica Set — transaction chạy ngay không cần cấu hình thêm.</li>
  <li><strong>Trên máy cục bộ / Docker:</strong> Phải khởi động MongoDB kèm cờ <code>--replSet rs0</code> rồi chạy lệnh <code>rs.initiate()</code> một lần trong <code>mongosh</code> để máy cục bộ đóng vai cụm replica set 1 nút.</li>
</ul>
</div>

<p>Dưới đây là mẫu Mongoose chuẩn (mã minh hoạ — cần Replica Set / MongoDB Atlas; nhớ hai quy tắc rất dễ quên: phải truyền <code>{ session }</code> cho <strong>mọi</strong> lệnh đọc và ghi bên trong callback, và <code>Model.create()</code> bắt buộc nhận <strong>mảng</strong> <code>[payload]</code> ở tham số đầu khi có truyền tuỳ chọn <code>{ session }</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Mã minh hoạ (yêu cầu MongoDB Replica Set hoặc MongoDB Atlas)</span>
import mongoose from 'mongoose';
import { Appointment } from '../models/appointment.model.js';
import UserPackage from '../models/user-package.model.js';
import { AppError } from '../utils/app-error.js';

export async function bookWithPrepaidPackage({ packageId, appointmentData }) {
  const session = await mongoose.startSession();
  try {
    let createdAppointment;
    await session.withTransaction(async () =&gt; {
      <span class="tok-comment">// 1. Trừ nguyên tử 1 lượt gói khám CHỈ KHI số lượt còn lại &gt; 0</span>
      const pkg = await UserPackage.findOneAndUpdate(
        { _id: packageId, remainingVisits: { $gt: 0 } },
        { $inc: { remainingVisits: -1 } },
        { returnDocument: 'after', session }
      );
      if (!pkg) {
        throw new AppError(409, 'PACKAGE_EXHAUSTED', 'No prepaid clinic visits remaining');
      }

      <span class="tok-comment">// 2. Tạo lịch hẹn trong CÙNG session (chú ý dấu mảng [appointmentData]!)</span>
      const [created] = await Appointment.create([appointmentData], { session });
      createdAppointment = created.toObject();
    });
    return createdAppointment;
  } finally {
    await session.endSession();
  }
}</code></pre>

<p>Nếu Bước 2 thất bại (ví dụ khung giờ vừa có người đặt trước và MongoDB ném <code>E11000</code>), <code>session.withTransaction()</code> tự động huỷ bỏ và hoàn nguyên (rollback) Bước 1 để bệnh nhân không bao giờ bị trừ oan lượt khám.</p>

<h3>7. Tầng Repository + Service: chạy test luật nghiệp vụ mà KHÔNG cần cơ sở dữ liệu</h3>
<p>Ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>, tầng Service của ta import thẳng model Mongoose. Cách đó chạy ổn cho bản thử nghiệm nhỏ, nhưng khi nhóm 5 người bước vào pha tự kiểm thử (Buổi 11–16 FLM) và viết bộ test (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>), việc gắn chặt Service vào Mongoose lộ ra 3 điểm đau:</p>
<ul>
  <li>Mọi file Service đều ngập mã truy vấn lặp đi lặp lại (<code>deletedAt: null</code>, <code>.lean()</code>, <code>.select()</code>, bắt <code>err.code === 11000</code>).</li>
  <li>Muốn test một luật nghiệp vụ đơn giản như "bệnh nhân chỉ được giữ tối đa 3 lịch đang hoạt động (<code>BR-03</code>)" cũng bắt cả nhóm phải có kết nối MongoDB sống — chậm, hay đứt khi Wi-Fi trường chập chờn và khó chạy tự động trên GitLab CI.</li>
  <li>Khi đổi cách lọc hoặc cấu trúc schema, bạn phải lùng sửa nhiều file Service thay vì sửa gọn một chỗ.</li>
</ul>

<p>Giải pháp chuẩn đi làm là thêm một <strong>tầng Repository (kho lưu trữ dữ liệu mỏng)</strong> kết hợp <strong>Dependency Injection (tiêm phụ thuộc)</strong> — nghĩa là thay vì <code>import { Appointment } from &#39;../models/...&#39;</code> cứng bên trong service, nơi khởi tạo sẽ truyền đối tượng repository vào hàm <code>createAppointmentService({ appointmentRepo, doctorRepo })</code> dưới dạng tham số (xem sâu ở <a href="/courses/testing/learn?lessonSlug=tst-3-4-thiet-ke">Khoá Testing Bài 3.4 — Thiết kế code dễ test</a>). Hãy tưởng tượng Repository như một ổ cắm điện chuẩn: tầng <strong>Service</strong> chỉ cần biết tên các thao tác nó gọi (<code>create</code>, <code>findById</code>, <code>countActiveByPatient</code>, <code>softDeleteAndCancel</code>, <code>listByCursor</code>). Lúc chạy thật, app Express cắm <code>createMongooseAppointmentRepo()</code> (nói chuyện với MongoDB Atlas). Lúc chạy unit test, file test cắm <code>createInMemoryAppointmentRepo()</code> (lưu tạm trong <code>Map</code> của JavaScript). Mã luật nghiệp vụ trong <code>appointment.service.mjs</code> không phải sửa lấy một ký tự!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Controller</span><span class="lz-t">Dịch HTTP</span><span class="lz-d">Đọc <code>req.user.id</code>, <code>req.validatedBody</code> và con trỏ phân trang; trả JSON chuẩn nhóm.</span></div>
  <div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">Thuần luật nghiệp vụ</span><span class="lz-d">Kiểm tra <code>BR-02</code> (trước 30 phút), <code>BR-03</code> (tối đa 3 lịch), quyền sở hữu (403); không import Mongoose.</span></div>
  <div class="lz-step"><span class="lz-k">Giao diện Repository</span><span class="lz-t">Hợp đồng tráo được</span><span class="lz-d">Một bộ hàm chung giấu gọn <code>deletedAt: null</code>, <code>.lean()</code>, truy vấn cursor và đổi mã <code>E11000</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bộ cài (Thật vs Test)</span><span class="lz-t">MongoDB hoặc Bộ nhớ</span><span class="lz-d">Chạy thật tiêm <code>MongooseAppointmentRepo</code>; unit test tiêm <code>InMemoryAppointmentRepo</code> chạy xong trong tích tắc.</span></div>
</div>

<p>Nhìn thẳng vào chỗ "tráo ổ cắm" trong code — điểm khác biệt duy nhất giữa lúc chạy thật và lúc chạy test chỉ nằm ở đối tượng repository bạn truyền vào <code>createAppointmentService(...)</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy thật (server/src/app.js) — cắm MongoDB thật qua Mongoose</span>
const prodService = createAppointmentService({
  appointmentRepo: createMongooseAppointmentRepo(),
  doctorRepo: createMongooseDoctorRepo(),
});

<span class="tok-comment">// Chạy unit test (tests/appointment.service.test.mjs) — tráo sang Map RAM, KHÔNG sửa dòng nào trong Service!</span>
const testService = createAppointmentService({
  appointmentRepo: createInMemoryAppointmentRepo(),
  doctorRepo: fakeDoctorRepo,
  now: () =&gt; new Date('2026-12-20T07:00:00+07:00'),
});</code></pre>

<div class="note-ct">Trên trang thật <strong>cuongthai.com</strong> (backend Node.js + Express + TypeScript nối PostgreSQL qua Prisma, bao gồm cả bảng quản lý việc nội bộ <strong>CT Work</strong>), nguyên tắc tách biệt tầng nghiệp vụ khỏi thao tác truy cập CSDL cũng vận hành y hệt như vậy: luật nghiệp vụ luôn gọn gàng, dễ đọc và dễ kiểm thử dù bên dưới là MongoDB/Mongoose hay PostgreSQL/Prisma.</div>

<p>Trước tiên là <strong>bộ cài Mongoose chạy thật</strong> (mã minh hoạ — chép vào <code>server/src/repositories/appointment.repository.mongoose.mjs</code> khi nối với MongoDB Atlas):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-4-mongoose-sau/appointment.repository.mongoose.mjs (minh hoạ chạy với MongoDB thật)</span>
import { Appointment, ACTIVE_STATUSES } from './appointment.model.mjs';
import { AppError } from './errors.mjs';

function mapDuplicateKeyError(err) {
  if (err?.code !== 11000) return err;
  const keys = Object.keys(err.keyPattern ?? {});
  if (keys.includes('bookingCode')) {
    return new AppError(409, 'DUPLICATE_BOOKING_CODE', 'Booking code already exists');
  }
  return new AppError(409, 'SLOT_ALREADY_BOOKED', 'This doctor time slot is already booked');
}

export function createMongooseAppointmentRepo() {
  return {
    async create(data) {
      try {
        const doc = await Appointment.create(data);
        return doc.toObject();
      } catch (err) {
        throw mapDuplicateKeyError(err);
      }
    },
    async findById(id, { includeDeleted = false } = {}) {
      const filter = includeDeleted ? { _id: id } : { _id: id, deletedAt: null };
      return Appointment.findOne(filter).lean();
    },
    async countActiveByPatient(patientId) {
      return Appointment.countDocuments({
        patientId, deletedAt: null, status: { $in: ACTIVE_STATUSES },
      });
    },
    async softDeleteAndCancel(id, { deletedBy, cancelReason, deletedAt }) {
      return Appointment.findOneAndUpdate(
        { _id: id, deletedAt: null },
        { $set: { status: 'CANCELLED', cancelReason, deletedAt, deletedBy } },
        { returnDocument: 'after', runValidators: true }
      ).lean();
    },
    async listByCursor({ doctorId, limit = 10, cursor = null, includeDeleted = false } = {}) {
      const filter = {};
      if (doctorId) filter.doctorId = doctorId;
      if (!includeDeleted) filter.deletedAt = null;
      if (cursor) {
        const cursorDate = new Date(cursor.createdAt);
        filter.$or = [
          { createdAt: { $lt: cursorDate } },
          { createdAt: cursorDate, _id: { $lt: cursor._id } },
        ];
      }
      const rows = await Appointment.find(filter)
        .select('bookingCode patientId doctorId slotDate slotTime status createdAt')
        .populate('patientId', 'fullName avatarUrl')
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit + 1)
        .lean();
      const hasMore = rows.length &gt; limit;
      const items = hasMore ? rows.slice(0, limit) : rows;
      const last = items.at(-1);
      return {
        items,
        hasMore,
        nextCursor: hasMore &amp;&amp; last ? { createdAt: last.createdAt, _id: String(last._id) } : null,
      };
    },
  };
}</code></pre>

<p>Bây giờ hãy xem <code>appointment.service.mjs</code> (không hề import Mongoose!) chạy thật trên <code>appointment.repository.memory.mjs</code> (bộ cài <strong>chạy trong bộ nhớ RAM bằng <code>Map</code></strong>, ghi rõ là bộ nhớ dùng để test) ở Demo 3 (<code>node chay/wdp301-d2-4-mongoose-sau/03-service-repository-bo-nho.mjs</code>). Kịch bản kiểm chứng trọn vẹn <code>BR-01</code>, <code>BR-03</code>, phân trang cursor với 2 bản ghi trùng hệt thời điểm tạo (thử thách trường phá hoà <code>_id</code>!), xoá mềm vẫn giữ kiểm toán và mở lại khung giờ cho người sau đặt — không cần bất kỳ máy chủ CSDL nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d2-4-mongoose-sau/appointment.service.mjs (trích đoạn) + 03-service-repository-bo-nho.mjs</span>
export function createAppointmentService({ appointmentRepo, doctorRepo, now = () =&gt; new Date() }) {
  return {
    async bookAppointment({ bookingCode, patientId, doctorId, slotDate, slotTime, patientPhone, symptomNote, createdAt }) {
      const doctor = await doctorRepo.findActiveById(doctorId);
      if (!doctor) throw new AppError(404, 'DOCTOR_NOT_FOUND', 'Doctor is unavailable or does not exist');

      const slotStart = new Date(&#96;&#36;{slotDate}T&#36;{slotTime}:00+07:00&#96;);
      if (Number.isNaN(slotStart.getTime()) || slotStart.getTime() - now().getTime() &lt; 30 * 60 * 1000) {
        throw new AppError(422, 'BOOKING_CUTOFF_30M', 'Must book at least 30 minutes before the slot');
      }

      const activeCount = await appointmentRepo.countActiveByPatient(patientId);
      if (activeCount &gt;= 3) {
        throw new AppError(409, 'MAX_ACTIVE_BOOKINGS', 'Patient already has 3 active appointments');
      }
      return appointmentRepo.create({
        bookingCode, patientId, doctorId, slotDate, slotTime, patientPhone, symptomNote,
        createdAt: createdAt ?? now().toISOString(),
      });
    },
    async cancelAndSoftDelete({ appointmentId, actorId, cancelReason }) {
      if (typeof cancelReason !== 'string' || cancelReason.trim().length &lt; 5) {
        throw new AppError(422, 'INVALID_CANCEL_REASON', 'Cancel reason must be at least 5 characters');
      }
      const existing = await appointmentRepo.findById(appointmentId);
      if (!existing) throw new AppError(404, 'APPOINTMENT_NOT_FOUND', 'Appointment not found');
      if (existing.patientId !== actorId) {
        throw new AppError(403, 'FORBIDDEN_APPOINTMENT_ACCESS', 'You can only cancel your own appointment');
      }
      return appointmentRepo.softDeleteAndCancel(appointmentId, {
        deletedBy: actorId, cancelReason: cancelReason.trim(), deletedAt: now().toISOString(),
      });
    },
    async listDoctorFeed({ doctorId, limit = 2, cursor = null, includeDeleted = false }) {
      const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);
      return appointmentRepo.listByCursor({ doctorId, limit: safeLimit, cursor, includeDeleted });
    },
  };
}</code></pre>

<div class="out">=== 1. BOOK 3 VALID APPOINTMENTS FOR PATIENT P1 ===
Booked: CB-200001 (000000000000000000000001), CB-200002 (000000000000000000000002), CB-200003 (000000000000000000000003)

=== 2. BR-01 &amp; BR-03 GUARD CHECKS ===
BR-01 double slot -&gt; 409 SLOT_ALREADY_BOOKED: This doctor time slot is already booked
BR-03 max 3 active -&gt; 409 MAX_ACTIVE_BOOKINGS: Patient already has 3 active appointments

=== 3. CURSOR PAGINATION WITH TIE-BREAKER (limit=2) ===
Page 1 -&gt; items=[CB-200003, CB-200002], hasMore=true, nextCursor._id=000000000000000000000002
Page 2 -&gt; items=[CB-200001], hasMore=false, nextCursor=null

=== 4. SOFT DELETE FREES THE SLOT FOR RE-BOOKING WHILE KEEPING AUDIT ===
Soft-deleted: CB-200001, status=CANCELLED, deletedAt=2026-12-20T00:00:00.000Z
Normal list count=2; Audit list (includeDeleted=true) count=3
Re-booked 09:00 slot -&gt; PASS: CB-200006 for pat-02

ALL ASSERTIONS PASSED (0 MongoDB servers required).</div>

<div class="callout warn"><strong>Ranh giới kỹ thuật nói thẳng:</strong> Repository bộ nhớ cho bạn bộ unit test siêu nhanh và ổn định cho <strong>luật nghiệp vụ</strong>, nhưng nó <em>không</em> thay thế việc kiểm tra tạo index thật, ép kiểu BSON hay pipeline <code>$lookup</code> trên MongoDB thật. Luôn kết hợp unit test bộ nhớ nhanh với kiểm thử tích hợp trên MongoDB thật (Atlas hoặc cục bộ) trước khi merge — bạn sẽ dựng quy trình tự kiểm + tích hợp đầy đủ ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a> (và xem sâu hơn tại <a href="/courses/testing/learn?lessonSlug=tst-4-1-vi-sao">Khoá Testing Bài 4.1</a>).</div>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Trong buổi On-going Assessment 45 phút hoặc Thuyết trình cuối kỳ, giảng viên thường mở thẳng thư mục <code>models/</code> và <code>services/</code> của nhóm để hỏi (bám sát <strong>CLO2, CLO3, CQ3.2, CQ4.2, CQ4.3</strong>). Hãy chuẩn bị 4 câu chốt này:</p>

<ol>
  <li><strong>Câu 1 (CLO2 / CQ3.2): "Nhóm em đặt <code>unique: true</code> cho bộ <code>doctorId + slotDate + slotTime</code>. Nếu bệnh nhân huỷ lịch rồi người khác muốn đặt lại khung giờ đó thì sao? Và tại sao gọi <code>doc.validate()</code> lại không bắt được trùng?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Thưa thầy, <code>unique: true</code> tạo ra một index trên máy chủ MongoDB chứ không phải validator của Mongoose, nên <code>doc.validate()</code> không truy vấn CSDL — bản ghi trùng chỉ bị chặn lúc ghi xuống MongoDB bằng mã <code>E11000</code> và tầng repository của nhóm em dịch thành <code>409 Conflict</code>. Để bệnh nhân khác đặt lại được khung giờ đã huỷ hoặc xoá mềm mà vẫn giữ lịch sử, nhóm em dùng <strong>partial unique index</strong> lọc theo <code>deletedAt: { $type: &#39;null&#39; }</code> (hoặc trường boolean <code>isDeleted: false</code>, vì MongoDB cấm so sánh bằng <code>null</code> trong partial index) và <code>status</code> thuộc <code>PENDING/CONFIRMED</code>, đồng thời đã kiểm tạo index trực tiếp trên MongoDB thật."</li>
      <li><strong>Trả lời kém hay gặp:</strong> "Mongoose tự kiểm <code>unique: true</code> trước khi lưu ạ, còn khi khách huỷ thì tụi em xoá luôn dòng đó khỏi CSDL."</li>
      <li><strong>Vì sao bị trừ điểm:</strong> Lộ hiểu sai bản chất <code>unique</code> trong Mongoose và tự phá hỏng dấu vết kiểm toán bằng cách xoá cứng lịch khám.</li>
    </ul>
  </li>
  <li><strong>Câu 2 (CLO3 / CQ4.2): "API danh sách của nhóm dùng <code>.populate(&#39;patientId&#39;)</code>. Làm sao em chắc không bị lộ dữ liệu riêng tư của bệnh nhân, và vì sao chỗ này em không dùng <code>$lookup</code>?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Nhóm em luôn truyền danh sách trường cho phép vào <code>.populate(&#39;patientId&#39;, &#39;fullName avatarUrl&#39;)</code> kèm <code>.select(...)</code> và <code>.lean()</code>, đồng thời khoá <code>passwordHash</code> bằng <code>select: false</code> trong schema <code>User</code>. Chỗ này dùng <code>.populate()</code> vì trang lịch bác sĩ chỉ lấy 10 dòng và không cần lọc hay sắp xếp theo trường của bệnh nhân; sang màn hình lọc lịch theo chuyên khoa của bác sĩ thì nhóm em dùng Aggregation <code>$lookup</code> để số lượng phân trang không bị sai."</li>
      <li><strong>Trả lời kém hay gặp:</strong> "Bên React em chỉ in mỗi <code>patientId.fullName</code> ra giao diện thôi nên không lộ ạ, còn dùng <code>populate</code> vì viết ngắn hơn <code>$lookup</code>."</li>
      <li><strong>Vì sao bị trừ điểm:</strong> Bỏ qua lỗi Lộ dữ liệu thừa (mở DevTools Network là thấy hết) và không phân biệt được cách thực thi hai truy vấn của <code>populate</code>.</li>
    </ul>
  </li>
  <li><strong>Câu 3 (CLO3 / CQ4.2): "Phân trang của em xử lý thế nào nếu hai lịch hẹn tạo cùng một giây, hoặc người dùng kéo xuống tới trang 50?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Nếu chỉ sắp xếp theo <code>createdAt</code> thì khi trùng dấu thời gian thứ tự sẽ không ổn định, nên nhóm em luôn thêm <code>_id</code> làm trường phá hoà (<code>{ createdAt: -1, _id: -1 }</code>) khớp đúng với compound index ESR tương ứng — cụ thể là <code>idx_doctor_feed_cursor</code> (<code>{ doctorId: 1, deletedAt: 1, createdAt: -1, _id: -1 }</code>) cho feed bác sĩ và <code>idx_patient_history_cursor</code> (<code>{ patientId: 1, deletedAt: 1, createdAt: -1, _id: -1 }</code>) cho lịch sử bệnh nhân. Với bảng quản trị cần bấm số trang thì dùng <code>skip/limit</code> có trần tối đa 50 dòng, còn danh sách cuộn dài thì dùng cursor pagination với bộ lọc <code>$or</code> trên <code>(createdAt, _id)</code>, kiểm tra cursor ở cửa API và mẹo <code>limit + 1</code> để tốc độ ổn định và không bị lặp dòng khi có bản ghi mới."</li>
      <li><strong>Trả lời kém hay gặp:</strong> "Nhóm em dùng <code>.skip((page - 1) * 10).limit(10)</code> sắp theo <code>createdAt</code> là đủ, MongoDB tự lo thứ tự."</li>
      <li><strong>Vì sao bị trừ điểm:</strong> Không nhận ra lỗi lặp/rơi bản ghi khi trùng timestamp và chi phí <code>skip</code> lớn ở trang sâu.</li>
    </ul>
  </li>
  <li><strong>Câu 4 (CLO2 / CQ4.3): "Sao nhóm em tách thêm thư mục <code>repositories/</code> mà không gọi thẳng <code>Appointment.find()</code> trong <code>appointment.service.js</code>?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Gom truy vấn Mongoose vào <code>repositories/</code> giúp nhóm em giữ luật <code>deletedAt: null</code>, <code>.lean()</code>, <code>select</code> và đổi lỗi <code>E11000 &rarr; 409</code> tập trung ở đúng một nơi thay vì mỗi thành viên viết một kiểu. Nhờ đó tụi em cũng tiêm được repository bộ nhớ để chạy unit test toàn bộ luật nghiệp vụ (<code>BR-01..BR-03</code>) chỉ trong vài mili-giây mà không phụ thuộc mạng hay MongoDB."</li>
      <li><strong>Trả lời kém hay gặp:</strong> "Nhóm em thấy mẫu trên mạng có thư mục đó nên tạo theo cho chuyên nghiệp."</li>
      <li><strong>Vì sao bị trừ điểm:</strong> Giảng viên hỏi xoáy ngay khi nghe "làm theo mẫu"; bạn phải nói được lợi ích thật về bảo trì và kiểm thử.</li>
    </ul>
  </li>
</ol>

<p><strong>Trắc nghiệm tình huống nhanh (2 câu):</strong></p>
<ul>
  <li><strong>Câu 1:</strong> Đồng đội chạy <code>await Appointment.findOneAndUpdate({ _id }, { status: &#39;SUPER_VIP&#39; })</code> rồi thắc mắc sao Mongoose vẫn cho lưu một giá trị ngoài <code>enum</code> mà không báo lỗi. Nguyên nhân là gì?<br>
    <em>A.</em> <code>enum</code> chỉ dùng cho số · <em>B.</em> <code>findOneAndUpdate</code> mặc định bỏ qua validator nếu không truyền <code>runValidators: true</code> · <em>C.</em> MongoDB tắt enum khi có <code>timestamps: true</code> · <em>D.</em> Chế độ <code>strict</code> tắt validation.<br>
    <strong>Đáp án: B.</strong> Các lệnh update của Mongoose mặc định không chạy schema validator; luôn truyền <code>{ returnDocument: &#39;after&#39;, runValidators: true }</code>.</li>
  <li><strong>Câu 2:</strong> Hàm transaction của nhóm chạy ngon trên MongoDB Atlas, nhưng về máy một bạn vừa cài MongoDB cục bộ thì văng lỗi <code>Transaction numbers are only allowed on a replica set member or mongos</code>. Lý do gốc là gì?<br>
    <em>A.</em> Mongoose 9 bỏ hỗ trợ transaction · <em>B.</em> Quên gọi <code>.lean()</code> · <em>C.</em> MongoDB cục bộ đang chạy chế độ đơn lẻ (standalone) thay vì Replica Set · <em>D.</em> Gọi <code>session.endSession()</code> quá muộn.<br>
    <strong>Đáp án: C.</strong> Giao dịch nhiều tài liệu bắt buộc có Replica Set (hoặc sharded cluster); trên máy cục bộ cần khởi chạy kèm <code>--replSet rs0</code> và gọi <code>rs.initiate()</code>.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Tắt <code>autoIndex</code> trên production (môi trường chạy thật):</strong> Mặc định Mongoose tự dựng mọi index đã khai báo ngay khi khởi động app (<code>autoIndex: true</code>) — cực tiện khi học và demo WDP301. Nhưng trên các CSDL chạy thật có tải lớn, nhiều đội ở công ty tắt <code>autoIndex: false</code> ở production và chạy script migration tạo index theo lịch kiểm soát để tránh làm chậm người dùng đang truy cập.</li>
  <li><strong>Soi index và projection trong mọi Merge Request:</strong> Người review mã backend luôn rà từng diff của schema/repository theo một bảng checklist cụ thể trước khi duyệt merge.</li>
  <li><strong>Gắn giới hạn thời gian truy vấn (<code>maxTimeMS</code>):</strong> Repository ở công ty thường đính kèm <code>.maxTimeMS(...)</code> để nếu có câu tìm kiếm chạy quá lâu (vd regex nặng hoặc thiếu index), MongoDB tự cắt sớm thay vì treo CPU cả cụm.</li>
  <li><strong>Song hành hai lớp test:</strong> Unit test dùng repository bộ nhớ chạy tức thì mỗi khi lập trình viên lưu file; còn trên CI trước khi merge vào <code>main</code> sẽ chạy thêm bộ integration test (kiểm thử tích hợp) trên MongoDB thật để kiểm chứng index, <code>$lookup</code> và transaction.</li>
</ul>

<p><strong>Checklist review Merge Request (sao chép vào mô tả MR / biên bản review của nhóm):</strong></p>
<table>
<thead>
<tr><th>#</th><th>Hạng mục kiểm tra</th><th>Cần soi gì trong diff</th><th>Đánh dấu</th><th>Bằng chứng / Ghi chú reviewer</th></tr>
</thead>
<tbody>
<tr><td>1</td><td><strong>Index (ESR &amp; Partial)</strong></td><td>Truy vấn khớp compound index ESR (các trường Equality kể cả <code>deletedAt</code> đứng trước, rồi tới Sort); partial unique index dùng <code>{ $type: &#39;null&#39; }</code> hoặc <code>isDeleted: false</code> và đã kiểm trên MongoDB thật.</td><td>☐ Đạt / ☐ Sửa</td><td>Tên index / bước <code>explain()</code></td></tr>
<tr><td>2</td><td><strong><code>.select()</code> &amp; <code>.populate()</code> có giới hạn</strong></td><td>API đọc chỉ lấy trường UI cần; mọi <code>.populate()</code> đều truyền danh sách trường an toàn; trường nhạy cảm có <code>select: false</code>.</td><td>☐ Đạt / ☐ Sửa</td><td>File &amp; dòng đã soi</td></tr>
<tr><td>3</td><td><strong>Trần <code>.limit()</code> &amp; sort ổn định</strong></td><td>Mọi danh sách có trần <code>.limit()</code> phía server (vd <code>&lt;= 50</code>), cuối <code>.sort()</code> có <code>_id</code>, cursor được kiểm hợp lệ (<code>400</code>/<code>422</code>).</td><td>☐ Đạt / ☐ Sửa</td><td>Mức trần / ca test cursor</td></tr>
<tr><td>4</td><td><strong>Xoá mềm (<code>deletedAt</code>)</strong></td><td>Truy vấn gom trong <code>repositories/</code> và mặc định lọc <code>deletedAt: null</code> (chỉ bật <code>includeDeleted: true</code> cho màn kiểm toán).</td><td>☐ Đạt / ☐ Sửa</td><td>Hàm repository đã soi</td></tr>
<tr><td>5</td><td><strong><code>runValidators</code> &amp; luật chéo trường</strong></td><td>Lệnh update truyền <code>{ returnDocument: &#39;after&#39;, runValidators: true }</code>; luật chéo trường lúc sửa được kiểm trong Service hoặc dùng <code>doc.save()</code>.</td><td>☐ Đạt / ☐ Sửa</td><td>Hàm service / repository</td></tr>
<tr><td>6</td><td><strong>Đổi mã <code>E11000 &rarr; 409</code> &amp; <code>.lean()</code></strong></td><td>Lỗi trùng khoá được chuyển thành HTTP <code>409</code> thay vì văng <code>500</code>; truy vấn chỉ đọc có gắn <code>.lean()</code>.</td><td>☐ Đạt / ☐ Sửa</td><td>Hàm map lỗi &amp; log test</td></tr>
</tbody>
</table>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Trong Mongoose, <code>doc.save()</code> khác gì <code>findOneAndUpdate()</code>, và lập trình viên backend cần tránh bẫy nào?"</strong><br>
    <em>Gợi ý trả lời gọn:</em> <code>save()</code> chạy đầy đủ validator, hook <code>pre/post save</code> trên một Document đầy đủ, còn <code>findOneAndUpdate()</code> gửi lệnh cập nhật nguyên tử thẳng xuống MongoDB và mặc định bỏ qua validator lẫn hook <code>save</code> — vì thế cần truyền <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code>. Kể cả khi đã bật cờ này, update validator chỉ chạy cho các đường dẫn có mặt trong lệnh update (nên <code>{ $set: { status: &#39;CANCELLED&#39; } }</code> thiếu <code>cancelReason</code> sẽ bỏ qua validator của <code>cancelReason</code>); vì vậy luật chéo trường lúc cập nhật bắt buộc phải kiểm ở tầng Service hoặc tải document lên rồi gọi <code>doc.save()</code>.</li>
  <li><strong>"Khi nào chọn phân trang cursor thay vì <code>skip/limit</code>, và tại sao phải thêm <code>_id</code> vào <code>sort()</code>?"</strong><br>
    <em>Gợi ý trả lời gọn:</em> Dùng <code>skip/limit</code> cho bảng quản trị nhỏ cần bấm nhảy trang; dùng cursor cho danh sách dài hoặc feed có dữ liệu mới liên tục để tránh chậm ở trang sâu và tránh trùng dòng khi có bản ghi mới chèn vào. Thêm <code>_id</code> giúp phá hoà thứ tự một cách xác định khi hai bản ghi có cùng <code>createdAt</code>.</li>
  <li><strong>"Hãy kể một lỗi toàn vẹn dữ liệu hoặc tối ưu CSDL em từng xử lý trong đồ án nhóm." (Khung STAR cho phỏng vấn OJT)</strong><br>
    <em>Khung trả lời STAR:</em> <strong>Situation (Bối cảnh):</strong> Trong đồ án nhóm 5 người môn WDP301 xây hệ thống đặt lịch phòng khám, nhóm vừa phải xoá mềm lịch hẹn để giữ dấu vết kiểm toán vừa phải chặn đặt trùng giờ bác sĩ (<code>BR-01</code>). <strong>Task (Nhiệm vụ):</strong> Đảm bảo không bao giờ trùng lịch khi nhiều người bấm cùng lúc nhưng vẫn mở lại khung giờ sau khi bệnh nhân huỷ. <strong>Action (Hành động):</strong> Em thay unique index thường bằng partial unique index trên <code>(doctorId, slotDate, slotTime)</code> lọc theo <code>deletedAt: { $type: &#39;null&#39; }</code> (vì MongoDB không cho so sánh bằng <code>null</code> trong partial index) và trạng thái hoạt động, kiểm tạo index trực tiếp trên MongoDB thật, chuyển mã lỗi <code>E11000</code> thành HTTP <code>409</code> trong tầng repository, đồng thời viết bộ test tự động chạy trên repository bộ nhớ. <strong>Result (Kết quả):</strong> Ca đặt trùng trả về <code>409</code> sạch sẽ, lịch huỷ xong được đặt lại ngay mà không mất dữ liệu kiểm toán, còn bộ test nghiệp vụ chạy ngoại tuyến xong trong vài mili-giây trước mỗi buổi review iteration.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p>Tự tay chạy và mở rộng 3 kịch bản Mongoose 9 thật trên máy của bạn (Node 22 LTS + VS Code; Bước 1–4 không cần cài MongoDB, Bước 5 tuỳ chọn nối MongoDB Atlas):</p>
  <ol>
    <li><strong>Chạy đủ 3 file demo và đọc kỹ từng dòng kết quả:</strong> Đứng ở thư mục dự án (hoặc tạo thư mục mới chạy <code>npm init -y &amp;&amp; npm i mongoose</code> và thêm <code>"type": "module"</code> trong <code>package.json</code>), gõ lần lượt:<br>
    <code>node chay/wdp301-d2-4-mongoose-sau/01-validate-va-unique-khong-can-db.mjs</code><br>
    <code>node chay/wdp301-d2-4-mongoose-sau/02-soi-truy-van-query-options.mjs</code><br>
    <code>node chay/wdp301-d2-4-mongoose-sau/03-service-repository-bo-nho.mjs</code></li>
    <li><strong>Viết thêm 1 custom validator cho đúng đề tài WDP301 của bạn:</strong> Chọn collection chính trong dự án của nhóm từ Bài 2.2 (vd <code>Order</code>, <code>RoomBooking</code>, <code>Task</code>). Viết 1 custom validator kiểm chéo hai trường dùng <code>this.get(...)</code> (ví dụ <code>checkOutDate</code> phải lớn hơn <code>checkInDate</code>) và kiểm chứng cả ca hợp lệ lẫn ca sai bằng <code>await doc.validate()</code>.</li>
    <li><strong>Dựng và soi 2 câu truy vấn:</strong> Viết 1 truy vấn phân trang offset (đủ <code>deletedAt: null</code>, <code>.select()</code>, <code>.populate()</code> có giới hạn trường, <code>_id</code> phá hoà, <code>.lean()</code>) và 1 truy vấn cursor (<code>limit + 1</code>). In ra <code>getFilter()</code>, <code>projection()</code>, <code>getOptions()</code> và <code>mongooseOptions().lean</code> mà không gọi <code>await</code>.</li>
    <li><strong>Test thêm 1 luật nghiệp vụ trên bộ nhớ:</strong> Thêm một luật mới vào <code>appointment.service.mjs</code> (ví dụ cấm huỷ lịch nếu còn dưới 2 tiếng trước <code>slotStart</code>, ném <code>AppError(409, &#39;CANCEL_WINDOW_CLOSED&#39;, ...)</code>) và dùng <code>node:assert/strict</code> chứng minh test chạy xanh trên <code>createInMemoryAppointmentRepo()</code>.</li>
    <li><strong>Làm theo nhóm hay tự học một mình (kèm biên bản review MR nộp được):</strong> Nếu làm <strong>nhóm 3–5 người</strong>, Dev BE A phụ trách <code>models/</code> + index, Dev BE B phụ trách <code>repositories/</code> + <code>services/</code>, rồi sao chép và điền đủ 6 dòng trong <strong>bảng Checklist review Merge Request</strong> ở trên làm biên bản review chính thức trước khi merge. <strong>Tự học một mình?</strong> Đóng vai Dev BE viết mã trên một nhánh mới, nghỉ 10 phút, rồi đổi mũ Reviewer tự điền đủ 6 dòng bảng checklist đó trên chính diff của mình. (Tuỳ chọn: cắm <code>createMongooseAppointmentRepo()</code> vào chuỗi kết nối MongoDB Atlas miễn phí để kiểm chứng tạo partial index thật và chạy <code>explain(&#39;executionStats&#39;)</code> ngắm <code>IXSCAN</code> chạy thật.)</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 file chạy thoát với mã <code>0</code>, custom validator của bạn chặn đúng bản ghi sai chéo trường ở <code>await doc.validate()</code>, lệnh soi truy vấn in rõ <code>deletedAt: null</code> + <code>_id</code> phá hoà + <code>lean: true</code>, phép kiểm mới trên service bộ nhớ báo pass sạch, và cả 6 dòng bảng Checklist review MR đều được tick kèm bằng chứng cụ thể.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Schema validation (kiểm tra hợp lệ theo lược đồ)</span><span class="v">Bộ quy tắc dựng sẵn và tự viết khai báo trên schema Mongoose để chặn dữ liệu sai trước khi ghi xuống MongoDB.</span></div>
  <div class="kv"><span class="k">Partial unique index (chỉ mục duy nhất có điều kiện)</span><span class="v">Chỉ mục duy nhất chỉ áp cho tài liệu thoả bộ lọc (vd chưa xoá mềm và đang hoạt động), cho phép đặt lại khung giờ đã huỷ.</span></div>
  <div class="kv"><span class="k">ESR rule (quy tắc thứ tự index)</span><span class="v">Nguyên tắc đặt thứ tự trường trong compound index: Equality (so sánh bằng) trước, Sort (sắp xếp) giữa, Range (so sánh khoảng) cuối.</span></div>
  <div class="kv"><span class="k">COLLSCAN vs IXSCAN (quét toàn bảng vs quét chỉ mục)</span><span class="v">Đọc lần lượt mọi tài liệu trong collection so với nhảy thẳng tới bản ghi khớp qua cây B-tree của index.</span></div>
  <div class="kv"><span class="k">populate() vs $lookup (nối ở ứng dụng vs nối trong CSDL)</span><span class="v">Truy vấn phụ của Mongoose tiện cho hiển thị đơn giản so với phép nối Aggregation ngay trên MongoDB khi cần lọc/sắp theo bảng nối.</span></div>
  <div class="kv"><span class="k">lean() (truy vấn gọn trả object thuần)</span><span class="v">Tuỳ chọn bỏ qua bước bọc Document nặng của Mongoose để trả thẳng object JavaScript thuần, tiết kiệm RAM và CPU cho API đọc.</span></div>
  <div class="kv"><span class="k">Cursor pagination (phân trang theo con trỏ)</span><span class="v">Phân trang neo vào dấu mốc khoá sắp xếp của dòng cuối (vd <code>createdAt</code> + <code>_id</code>) thay cho <code>skip()</code>, tránh lặp dòng và chậm ở trang sâu.</span></div>
  <div class="kv"><span class="k">Repository layer (tầng kho lưu trữ)</span><span class="v">Lớp ranh giới mỏng nằm giữa Service và Model giúp gom quy ước truy vấn về một chỗ và tráo được sang bộ nhớ RAM để chạy unit test.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Schema validation là chốt chặn cuối trước khi dữ liệu chạm đĩa: thống nhất hằng <code>enum</code> dùng chung, bật <code>timestamps: true</code>, <code>strict: &#39;throw&#39;</code> và bật <code>runValidators: true</code> ở lệnh update — nhưng luôn kiểm luật chéo trường lúc cập nhật ở tầng Service hoặc dùng <code>doc.save()</code> vì update validator bỏ qua trường không có trong lệnh update.</li>
  <li><code>unique: true</code> là chỉ mục ở MongoDB, <strong>không</strong> phải validator — <code>doc.validate()</code> vẫn cho qua bản ghi trùng, vì vậy luôn bắt <code>E11000</code> và chuyển thành HTTP <code>409 Conflict</code>.</li>
  <li>Thiết kế compound index theo luật <strong>ESR</strong> (Equality &rarr; Sort &rarr; Range) và kiểm chứng bằng <code>explain(&#39;executionStats&#39;)</code> để thấy <code>IXSCAN</code> thay vì <code>COLLSCAN</code>.</li>
  <li>Luôn kết hợp <code>.select()</code>, <code>.lean()</code> và <code>.populate(&#39;trường&#39;, &#39;các trường an toàn&#39;)</code> trên route đọc để chống Lộ dữ liệu thừa; chuyển sang Aggregation <code>$lookup</code> mỗi khi cần lọc hoặc sắp xếp theo collection tham chiếu.</li>
  <li>Luôn thêm <code>_id</code> phá hoà trong <code>.sort()</code> và kiểm tra cursor ở cửa API, ghép soft delete (<code>deletedAt</code>) với <strong>partial unique index</strong> dùng <code>deletedAt: { $type: &#39;null&#39; }</code> (hoặc <code>isDeleted: false</code>, kiểm trên MongoDB thật trước khi chốt) để mở lại khung giờ đã huỷ, và nhớ giao dịch nhiều tài liệu MongoDB bắt buộc có <strong>Replica Set</strong>.</li>
  <li>Tách một <strong>tầng Repository</strong> mỏng giữa Service và Mongoose để test luật nghiệp vụ ngoại tuyến trong vài mili-giây bằng bộ nhớ <code>Map</code>, rồi kiểm chứng lại index và truy vấn thật trên MongoDB trước khi merge.</li>
</ul>

<a class="link-card" href="https://mongoosejs.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Mongoose</span><span class="lc-sub">Tra cứu đầy đủ về Schema validation, populate, lean, Query API, middleware và transaction trên Mongoose 9.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức MongoDB Manual</span><span class="lc-sub">Hướng dẫn chuẩn về compound index (ESR), partial unique index, explain(), $lookup và transaction trên replica set.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tham khảo các module có sẵn node:assert và node:test để kiểm thử tầng service dùng repository bộ nhớ không cần cài thêm thư viện.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Hướng dẫn phòng chống Mass Assignment, Lộ dữ liệu thừa (Excessive Data Exposure) và xử lý đầu vào an toàn cho API nhóm.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — 🧪 Lab 2 + 🛠 Project Milestone 2: SDS & Iteration 1 Backend API|||2.5 — 🧪 Lab 2 + 🛠 Mốc dự án 2: SDS & API backend Iteration 1",
      slug: "wdp301-d2-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp thực chiến Chương 2: kiểm toán và sửa 14 lỗi SDS, REST API Express 5 và Mongoose 9 của nhóm mẫu G07, chấm theo rubric 10 điểm và đóng gói Mốc dự án 2 cho đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 2 · Lesson 2.5 · Lab &amp; Project Milestone 2</span>
<h2>Rescue a broken SDS and Express 5 / Mongoose 9 backend — then package Project Milestone 2 for your own topic</h2>
<p class="lead">Designing an SDS on paper, writing a REST API contract, and declaring Mongoose schemas feel straightforward in separate lessons — until a 5-person team merges them together right before the Iteration 1 demo and everything breaks at once. In this hands-on Lab + Project Milestone 2 (aligned with FLM Sessions 7–18, Phase CONSTRUCTION — Iteration 1, CLO2, CLO3, CLO4, CLO5, and Constructive Questions CQ3.2, CQ4.2, CQ4.3), you will first audit and repair 14 real defects in a broken backend package using Express 5, Mongoose 9, and an automated Node.js verifier, then assemble the complete SDS &amp; Iteration 1 Backend API Milestone for the capstone topic you registered in Lesson 0.7.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d2-5-lab-a1.webp" alt="Three-pillar Chapter 2 backend audit diagram showing SDS blueprint, REST API contract shield, and MongoDB schema indexes passing through an automated verifier into a ready Project Milestone 2 package"></p>

<h3>1. The real-world scenario: 48 hours before the Iteration 1 Backend Demo</h3>
<p>Imagine opening a busy neighborhood restaurant. You need three things to agree before the doors open: the kitchen blueprint showing which stations touch which ingredients (SDS &amp; CRUD matrix), the printed menu with strict prices and order rules so customers cannot write "$0" on their own bill (REST API contract &amp; server validation), and a labeled pantry shelf index so chefs do not dig through 500 boxes during dinner rush (Mongoose schemas &amp; MongoDB indexes). If the blueprint lists a pantry room nobody uses, the menu accepts handwritten prices, and the shelf lock jams permanently whenever an order is cancelled, opening night collapses.</p>
<p>Continuing straight from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Lab 1 (Lesson 1.7)</a>, <strong>Group G07</strong> is building <strong>CourtBook</strong> — a campus badminton court booking system on the MERN stack. Just like in Lab 1, CourtBook is intentionally <em>not</em> one of the 6 suggested capstone topics in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a>: it demonstrates every engineering move without handing out copy-paste code for your own project. Forty-eight hours before the team's Iteration 1 backend review (FLM schedules detailed design, coding, self-testing, and integration in Sessions 11–16 and Iteration 1 review + Iteration 2 planning in Sessions 17–18, while your class lecturer announces the exact On-going Assessment 1 20% schedule and submission deadline), Group G07 hands you their SDS spec, Mongoose booking model, and Express 5 API. They swear "it works on Postman!" Your job is to run an automated 3-pillar audit spanning <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>, and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>, expose all 14 hidden defects, fix them cleanly, and apply the exact same discipline to your own registered project.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pillar 1 · L2.2</span> <span class="lz-t">SDS, CRUD &amp; Layering</span> <span class="lz-d">Zero orphan collections, every collection has Create + Read paths, soft-delete collections have <code>D = 0</code>, and lowercase file names survive Linux/CI.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 2 · L2.3</span> <span class="lz-t">REST Contract &amp; Shield</span> <span class="lz-d">Versioned plural URLs (<code>/api/v1/bookings</code>), exact HTTP codes (<code>201/400/401/403/404/409/422/500</code>), whitelist validation against Mass Assignment, and one error envelope with zero stack leaks.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 3 · L2.4</span> <span class="lz-t">Mongoose 9 &amp; Repo</span> <span class="lz-d"><code>strict: 'throw'</code>, real calendar date validation, Partial Unique Index (<code>deletedAt: { $type: 'null' }</code>), safe queries (<code>select/lean/stable sort</code>), and Repository/Service decoupling.</span></div>
</div>

<p>Need a quick syntax refresher before diving in? Review the overview in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Lesson 2.1</a> or your prerequisite backend fundamentals in <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302 (Node.js, Express &amp; MongoDB)</a>. To push even deeper after finishing WDP301, explore <a href="/courses/nodejs/learn?lessonSlug=nodejs-moc-6">Node.js Milestone 6 (REST Contract)</a> and <a href="/courses/mongodb/learn?lessonSlug=mgo-moc-4">MongoDB Milestone 4 (Indexes with Explain)</a>.</p>

<h3>2. Lab requirements: 6 tasks to repair Group G07's Iteration 1 backend</h3>
<p>Before reading the reference solution near the bottom of this lesson, complete these six numbered tasks on your machine (Node.js 22 LTS + Express 5 + Mongoose 9):</p>
<ol>
  <li><strong>Clean up the SDS &amp; CRUD Matrix (Lesson 2.2):</strong> Remove the orphan collection <code>audit_logs_old</code>, add the missing Create operation (<code>C</code>) for <code>courts</code> on admin screen <code>SCR-05</code>, replace hard delete (<code>D</code>) on <code>bookings</code> at <code>SCR-04</code> with soft-delete update (<code>U</code>), and rename <code>BookingRoute.js</code> to lowercase <code>booking.routes.js</code> so Linux/GitLab CI does not crash with case-sensitivity errors.</li>
  <li><strong>Harden the Mongoose 9 Schema &amp; Partial Unique Index (Lesson 2.4):</strong> Enable <code>timestamps: true</code> and <code>strict: 'throw'</code>, add a real calendar date validator rejecting fake dates like <code>2026-02-30</code>, enforce the <code>status</code> enum + conditional <code>cancelReason</code>, and replace the plain unique index on <code>(courtId, date, slotStart)</code> with a <strong>Partial Unique Index</strong> filtering <code>status: { $in: ['PENDING', 'CONFIRMED'] }</code> and <code>deletedAt: { $type: 'null' }</code>, plus an ESR compound index for cursor pagination.</li>
  <li><strong>Fix the safe read query builder (Lesson 2.4):</strong> Ensure the list query always filters <code>deletedAt: null</code>, projects an explicit whitelist of fields with <code>.select(...)</code>, uses stable cursor sorting <code>{ createdAt: -1, _id: -1 }</code>, caps <code>limit</code> (&le; 50) with the <code>limit + 1</code> trick, and calls <code>.lean()</code>.</li>
  <li><strong>Separate Routes, Validation Middleware, Service &amp; Repository (Lessons 2.2–2.4):</strong> Replace the "Fat Controller" in <code>app.loi.mjs</code> with versioned plural endpoints under <code>/api/v1/bookings</code>, whitelist only <code>{ courtId, date, slotStart }</code> on create (computing <code>feeVnd</code>, <code>playerId</code>, and <code>status</code> strictly on the server), and isolate pure business logic inside <code>booking.service.mjs</code> injected with a Repository port.</li>
  <li><strong>Enforce all 3 CourtBook business rules + one unified error handler (Lesson 2.3):</strong> Return <code>201 Created</code> on valid booking, <code>409 SLOT_ALREADY_BOOKED</code> on clash (<code>BR-01</code>), <code>409 DAILY_BOOKING_LIMIT</code> on a 3rd active booking in one day (<code>BR-02</code>), <code>403 FORBIDDEN_OWNER</code> when another player attempts to cancel (<code>BR-03</code> Anti-IDOR), <code>409 CANCEL_TOO_LATE</code> when cancelling under 2 hours before start, and verify that a soft-cancelled slot can immediately be rebooked by another player with <code>201</code>. Route every failure (including Express 5 rejected async promises) through one centralized error handler returning <code>{ success: false, error: { code, message, details } }</code> with zero <code>stack</code> leakage.</li>
  <li><strong>Verify with the automated 3-pillar auditor:</strong> Run the auditor until it prints <code>Tong so loi nang: 0</code> and <code>KET QUA: DAT (PASS — san sang nop Moc 2)</code>, then verify all 10 end-to-end API scenarios.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — "It works on my Postman!" without a contract or schema guard.</strong> Many WDP301 groups celebrate the moment <code>POST /api/createBooking</code> inserts a JSON object and returns <code>200 OK</code> in Postman. Then Iteration 1 Review arrives: the lecturer sends <code>{ "feeVnd": 0, "status": "CONFIRMED" }</code> or <code>date: "2026-02-30"</code>, cancels a booking and tries to rebook the same slot, or triggers a 500 error that dumps local file paths. A real Iteration 1 backend is judged by how it handles <em>invalid, hostile, and edge-case</em> requests — not just one happy-path click.</p></div>

<h3>3. Starter code &amp; running the auditor to expose 14 red failures</h3>
<p>Create a working folder on your laptop (for example <code>lab2-courtbook/</code>), initialize an ES module project with <code>npm init -y</code>, add <code>"type": "module"</code> to <code>package.json</code>, and install the two backend packages used across Chapter 2: <code>npm install express mongoose</code>. Note that the automated auditor runs your Express 5 app <strong>in-process</strong> via the course helper <code>goi-app.mjs</code> (no port required — ideal for fast deterministic tests), while on your laptop you can ALSO run <code>node server.mjs</code> and test the exact same endpoints with Postman or <code>curl</code> — the HTTP status codes and JSON bodies are identical.</p>

<p><strong>Starter file 1 — <code>sds-courtbook-loi.json</code></strong> (Group G07's broken SDS &amp; CRUD matrix specification):</p>
<pre><code class="language-json">{
  "project": {
    "code": "G07",
    "name": "CourtBook — He thong Dat san Cau long Khuon vien Truong",
    "iteration": "Iteration 1 (B7-B18)"
  },
  "collections": [
    { "name": "users", "purpose": "Tai khoan nguoi choi, nhan vien va quan tri" },
    { "name": "courts", "purpose": "Danh muc san cau long va gia theo gio" },
    { "name": "bookings", "purpose": "Don dat khung gio san cua nguoi choi" },
    { "name": "audit_logs_old", "purpose": "Bang ghi nhat ky cu khong con dung" }
  ],
  "screens": [
    { "id": "SCR-01", "name": "Trang chu &amp; Lich san trong", "operations": { "courts": ["R"], "bookings": ["R"] } },
    { "id": "SCR-02", "name": "Dang nhap / Dang ky", "operations": { "users": ["C", "R"] } },
    { "id": "SCR-03", "name": "Dat san theo khung gio", "operations": { "courts": ["R"], "bookings": ["C", "R"] } },
    { "id": "SCR-04", "name": "Lich dat cua toi &amp; Huy lich", "operations": { "bookings": ["R", "D"] } },
    { "id": "SCR-05", "name": "Quan tri danh muc san", "operations": { "courts": ["R", "U"] } }
  ],
  "softDeleteCollections": ["bookings"],
  "routeFiles": [
    "server/src/routes/BookingRoute.js",
    "server/src/controllers/booking.controller.js",
    "server/src/services/booking.service.js",
    "server/src/repositories/booking.repository.js",
    "server/src/models/booking.model.js"
  ]
}</code></pre>

<p><strong>Starter file 2 — <code>booking.model.loi.mjs</code></strong> (Broken Mongoose 9 schema &amp; query builder missing strict mode, real date check, Partial Unique Index, and query safety flags):</p>
<pre><code class="language-javascript"><span class="tok-comment">// booking.model.loi.mjs — Broken starter Mongoose 9 schema &amp; list query builder (Group G07)</span>
import mongoose from 'mongoose';

export const bookingSchemaLoi = new mongoose.Schema({
  courtId: { type: mongoose.Schema.Types.ObjectId, required: true },
  playerId: { type: mongoose.Schema.Types.ObjectId, required: true },
  date: { type: String, required: true },
  slotStart: { type: String, required: true },
  feeVnd: { type: Number, required: true },
  status: { type: String, default: 'PENDING' },
  cancelReason: { type: String, default: null },
  deletedAt: { type: Date, default: null },
});

<span class="tok-comment">// BUG 1: Plain unique index blocks rebooking a slot forever even after cancellation/soft delete!</span>
bookingSchemaLoi.index({ courtId: 1, date: 1, slotStart: 1 }, { unique: true });

export const BookingModelLoi =
  mongoose.models.BookingLoi || mongoose.model('BookingLoi', bookingSchemaLoi);

<span class="tok-comment">// BUG 2: Query omits deletedAt: null, omits .select(), omits .lean(), and lacks _id tie-breaker sort!</span>
export function buildBookingListQueryLoi({ playerId, limit = 10 }) {
  return BookingModelLoi.find({ playerId })
    .sort({ createdAt: -1 })
    .limit(limit);
}</code></pre>

<p><strong>Starter file 3 — <code>app.loi.mjs</code></strong> (Broken Express 5 "Fat Controller" with verb URLs, status 200 for errors, Mass Assignment, IDOR, and stack-trace leakage):</p>
<pre><code class="language-javascript"><span class="tok-comment">// app.loi.mjs — Broken starter Express 5 backend for CourtBook (Group G07)</span>
import express from 'express';

export function createBrokenApp() {
  const app = express();
  app.use(express.json());

  const bookings = [];

  <span class="tok-comment">// BUG: Verb URL, no /api/v1, Fat Controller, raw req.body (Mass Assignment), returns 200, ignores BR-01/BR-02</span>
  app.post('/api/createBooking', (req, res) =&gt; {
    if (!req.body.courtId) {
      return res.status(200).json({ msg: 'Missing courtId' });
    }
    const created = { _id: String(bookings.length + 1), ...req.body };
    bookings.push(created);
    return res.status(200).json(created);
  });

  <span class="tok-comment">// BUG: Hard-deletes record, zero ownership check (IDOR), ignores 2h cutoff</span>
  app.delete('/api/deleteBooking/:id', (req, res) =&gt; {
    const idx = bookings.findIndex((b) =&gt; b._id === req.params.id);
    if (idx === -1) return res.status(200).json({ error: 'Not found' });
    bookings.splice(idx, 1);
    return res.status(200).json({ deleted: true });
  });

  app.get('/api/v1/health-crash-test', async () =&gt; {
    throw new Error('DB_PASSWORD_LEAK_SIMULATED');
  });

  <span class="tok-comment">// BUG: Leaks err.stack directly to clients</span>
  app.use((err, _req, res, _next) =&gt; {
    res.status(500).json({ message: err.message, stack: err.stack });
  });

  return app;
}</code></pre>

<p><strong>Starter file 4 — <code>01-kiem-toan-ban-loi.mjs</code></strong> (invokes <code>chapter2-auditor.mjs</code> across all 3 pillars — SDS/CRUD matrix, live Express 5 HTTP requests via <code>goi-app.mjs</code>, and Mongoose 9 <code>await doc.validate()</code> + <code>schema.indexes()</code> + <code>Query#getFilter()/getOptions()</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-kiem-toan-ban-loi.mjs — Run the 3-pillar Chapter 2 auditor against Group G07's broken starter</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BookingModelLoi, buildBookingListQueryLoi } from './booking.model.loi.mjs';
import { createBrokenApp } from './app.loi.mjs';
import { auditChapter2, printChapter2Audit } from './chapter2-auditor.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sds = JSON.parse(fs.readFileSync(path.join(__dirname, 'sds-courtbook-loi.json'), 'utf8'));

const app = createBrokenApp();
const result = await auditChapter2({
  sds,
  BookingModel: BookingModelLoi,
  buildListQuery: buildBookingListQueryLoi,
  app,
  createUrl: '/api/createBooking',
  crashUrl: '/api/v1/health-crash-test',
});

printChapter2Audit('KIEM TOAN CHUONG 2 — BAN KHOI DAU (CON LOI)', sds, result);</code></pre>

<p>Real output when running <code>node chay/wdp301-d2-5-lab/01-kiem-toan-ban-loi.mjs</code> — every single defect across Lessons 2.2, 2.3, and 2.4 lights up red:</p>
<div class="out">=== KIEM TOAN CHUONG 2 — BAN KHOI DAU (CON LOI) ===
Du an: G07 — CourtBook — He thong Dat san Cau long Khuon vien Truong | Iteration 1 (B7-B18)
Tong so loi nang: 14

--- DANH SACH LOI NANG CAN SUA ---
  1. [FAIL] [2.2-NO-CREATE] Collection "courts" co C=0 trong ma tran CRUD (thieu man hinh tao hoac seed ro rang).
  2. [FAIL] [2.2-HARD-DELETE] Collection "bookings" thuoc nhom soft-delete nhung ma tran CRUD van cho D=1 (phai chuyen sang U).
  3. [FAIL] [2.2-ORPHAN-COL] Collection "audit_logs_old" khai bao trong SDS nhung KHONG co man hinh nao dung (C=R=U=D=0).
  4. [FAIL] [2.2-NAMING] Ten tep "server/src/routes/BookingRoute.js" sai quy uoc chu thuong/gach-ngang (de loi case-sensitive tren Linux/CI).
  5. [FAIL] [2.3-URL-VERB] Endpoint tao don "/api/createBooking" khong dung chuan REST so nhieu + version (/api/v1/bookings).
  6. [FAIL] [2.3-STATUS-CREATE] POST /api/createBooking hop le tra HTTP 200 (yeu cau 201 + { success: true, data }).
  7. [FAIL] [2.3-ERROR-ENVELOPE] Dinh dang loi chua thong nhat hoac ro stack trace (badInput=200, crash=500, hasStack=true).
  8. [FAIL] [2.3-MASS-ASSIGN] Lo hong Mass Assignment: API chap nhan truong cam (status/feeVnd/playerId) tu client (HTTP 200).
  9. [FAIL] [2.3-BR01-CONFLICT] Dat trung khung gio (BR-01) tra HTTP 200 (yeu cau 409 SLOT_ALREADY_BOOKED).
  10. [FAIL] [2.3-BR02-QUOTA] Dat don thu 3 trong cung ngay (BR-02) tra HTTP 200 (yeu cau 409 DAILY_BOOKING_LIMIT).
  11. [FAIL] [2.4-SCHEMA-STRICT] Schema Mongoose 9 thieu strict='throw', timestamps:true, hoac khong chan ngay ao 2026-02-30 / enum sai.
  12. [FAIL] [2.4-UNIQUE-SOFTDELETE] Index (courtId, date, slotStart) chua dung Partial Unique Index (status $in PENDING/CONFIRMED + deletedAt $type:'null') — huy don se khoa vinh vien khung gio!
  13. [FAIL] [2.4-QUERY-OPT] Truy van danh sach thieu chot an toan: deletedAt=false, stableSort=false, select=false, lean=false.
  14. [FAIL] [2.4-SOFT-DELETE-REBOOK] Khong the kiem luong huy mem + dat lai vi khong tao duoc don ban dau.

--- MA TRAN MAN HINH x COLLECTION x CRUD (CQ4.2) ---
Man hinh | users       | courts      | bookings    | audit_logs_old
---------+-------------+-------------+-------------+---------------
SCR-01   | -           | R           | R           | -
SCR-02   | C/R         | -           | -           | -
SCR-03   | -           | R           | C/R         | -
SCR-04   | -           | -           | R/D         | -
SCR-05   | -           | R/U         | -           | -
---------+-------------+-------------+-------------+---------------
TONG     | C1 R1 U0 D0 | C0 R3 U1 D0 | C1 R3 U0 D1 | C0 R0 U0 D0

--- CHI MUC MONGOOSE DA KHAI BAO ---
  1. (unnamed) | keys={"courtId":1,"date":1,"slotStart":1} | unique=true | partial=false

KET QUA: KHONG DAT (FAIL — phai sua het loi nang truoc khi nop Moc 2)</div>

<div class="callout danger"><p><strong>Attacker's perspective — How a hostile user breaks Group G07's starter API in 30 seconds:</strong></p><ul><li><strong>Mass Assignment (#8):</strong> Because <code>app.loi.mjs</code> spreads <code>...req.body</code> directly into the saved booking, any student opens DevTools and sends <code>{ "courtId": "...", "date": "2026-10-12", "slotStart": "18:00", "feeVnd": 0, "status": "CONFIRMED", "playerId": "victimId" }</code> — booking prime-time courts for free under someone else's account. <em>Defense:</em> Whitelist input fields in middleware (<code>req.validatedBody</code>) and compute <code>feeVnd</code>, <code>playerId</code>, and <code>status</code> exclusively on the server.</li><li><strong>IDOR / Broken Object Level Authorization (#14):</strong> <code>DELETE /api/deleteBooking/:id</code> never checks whether the caller owns the booking, letting a rival cancel everyone else's bookings right before a tournament. <em>Defense:</em> Check <code>existing.playerId === currentUser.id</code> (or <code>Admin</code>) inside the Service layer and return <code>403 FORBIDDEN_OWNER</code>.</li><li><strong>Header-Role Spoofing (try breaking the Chapter 2 stub yourself!):</strong> Even after fixing IDOR in <code>booking.service.mjs</code>, our Chapter 2 stub <code>attachDemoUser</code> still trusts the client-supplied <code>x-demo-role</code> header — try sending <code>x-demo-role: Admin</code> on <code>PATCH /api/v1/bookings/:id/cancel</code> and watch it bypass <code>existing.playerId !== currentUser.id</code>! <em>Defense:</em> Never trust client headers for identity or roles; in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a> you must replace this stub with a cryptographically signed JWT verified on the server.</li><li><strong>Stack Trace Disclosure (#7):</strong> Returning <code>{ message: err.message, stack: err.stack }</code> on HTTP 500 hands attackers internal error strings, library versions, and server folder paths. <em>Defense:</em> Log full error details on the server, return only a generic safe <code>500 INTERNAL_SERVER_ERROR</code> JSON payload to clients.</li><li><strong>NoSQL Operator Injection:</strong> If a route forwards unvalidated JSON objects like <code>{ "courtId": { "$ne": "" } }</code> into a Mongoose query, attackers can bypass equality checks. <em>Defense:</em> Require primitive strings + <code>mongoose.isValidObjectId()</code> checks in the validation middleware and keep <code>strict: 'throw'</code> on schemas.</li></ul></div>

<h3>4. Three-tier hints — read the next tier only when stuck</h3>
<p>Try fixing the 14 defects yourself first. Move down one tier at a time instead of jumping straight to the solution:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Direction</span><span class="lz-v">Fix bottom-up by pillar: first make the SDS JSON matrix mathematically clean (no 0-row collection, no <code>C=0</code>, no <code>D</code> on soft-delete collections, lowercase filenames); second lock down the Mongoose 9 schema and read query; third wire Express 5 routes &rarr; whitelist middleware &rarr; service &rarr; repository &rarr; centralized error handler.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Pinpoint traps</span><span class="lz-v">Two classic MongoDB/Mongoose gotchas will bite you if you rush: (a) MongoDB forbids <code>{ deletedAt: null }</code> inside <code>partialFilterExpression</code> — write <code>deletedAt: { $type: 'null' }</code> together with <code>status: { $in: ['PENDING', 'CONFIRMED'] }</code> (note: <code>$in</code> inside partial indexes requires <strong>MongoDB &ge; 6.0</strong> with FCV &ge; 6.0, which current MongoDB Atlas satisfies; on older MongoDB versions, use a maintained boolean flag like <code>isActive: true</code> or an equality filter such as <code>status: 'PENDING'</code> on a dedicated index); (b) regex <code>/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/</code> accepts <code>2026-02-30</code>, so verify year/month/day round-trip via <code>Date.UTC(y, m - 1, d)</code> in a custom validator.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Near-solution</span><span class="lz-v">In <code>app.chuan.mjs</code>, mount a router at <code>/api/v1/bookings</code> with <code>POST /</code> (<code>201</code>), <code>GET /me</code> (<code>200</code> + cursor pagination using <code>limit + 1</code> and <code>base64url</code>), and <code>PATCH /:id/cancel</code> (<code>200</code> + soft delete setting <code>status='CANCELLED'</code> and <code>deletedAt</code>). Keep <code>createBookingService(repo)</code> completely free of Express <code>req/res</code> so the exact same business rules run on both an in-memory <code>Map</code> repo and a real Mongoose repo.</span></div>
</div>

<h3>5. Grading rubric (10-point scale) — self-grade like your lecturer</h3>
<p>Score your completed Lab + Milestone 2 work honestly against this 10-point rubric before submitting:</p>

<table>
<thead>
<tr><th>Criterion</th><th>Max pts</th><th>Full marks</th><th>Partial marks</th><th>Unacceptable (0 pts)</th></tr>
</thead>
<tbody>
<tr><td><strong>1. SDS, CRUD Matrix &amp; Naming (L2.2)</strong></td><td>2.0</td><td>0 orphan collections, every collection has <code>C &ge; 1</code> &amp; <code>R &ge; 1</code>, soft-delete collections have <code>D = 0</code>, layered folder tree + lowercase kebab/dot naming.</td><td>CRUD matrix balanced, but 1 minor naming inconsistency or missing Sequence/Class note.</td><td>Orphan collections, hard-delete on business records, or no SDS–UI mapping.</td></tr>
<tr><td><strong>2. REST API Contract &amp; Validation (L2.3)</strong></td><td>2.5</td><td>Versioned plural URLs (<code>/api/v1/...</code>), exact HTTP status codes (<code>201/400/401/403/404/409/413/422/500</code>), whitelist validation blocking Mass Assignment, one unified error envelope, zero stack leak.</td><td>RESTful URLs and error format present, but 1 status code wrong (e.g., <code>200</code> on create or <code>400</code> instead of <code>409</code>).</td><td>Verb URLs, raw <code>req.body</code> persisted directly, or raw stack trace returned on 500.</td></tr>
<tr><td><strong>3. Mongoose 9 Schema, Indexes &amp; Query Safety (L2.4)</strong></td><td>2.5</td><td><code>strict: 'throw'</code>, <code>timestamps: true</code>, real calendar/enum validators, Partial Unique Index (<code>deletedAt: { $type: 'null' }</code>), ESR cursor index, query enforces <code>deletedAt: null</code> + <code>select()</code> + <code>lean()</code> + <code>_id</code> tie-breaker.</td><td>Schema and validators work, but missing <code>.lean()</code> or tie-breaker sort on pagination.</td><td>Plain unique index breaks soft delete, or no validation/index justification.</td></tr>
<tr><td><strong>4. Layered Architecture &amp; Business Rules (CLO2/3)</strong></td><td>2.0</td><td>Clean Route &rarr; Middleware &rarr; Controller &rarr; Service &rarr; Repository separation; all core rules (<code>BR-01</code>, <code>BR-02</code>, <code>BR-03</code> Anti-IDOR + soft cancel + rebook) verified in-process without DB.</td><td>Rules work, but business logic still leaks inside Express route handlers.</td><td>Fat Controller mixes HTTP, validation, business logic, and raw DB queries in one function.</td></tr>
<tr><td><strong>5. Automated Audit &amp; CQ Readiness (CLO5)</strong></td><td>1.0</td><td>Auditor outputs <code>0 errors / PASS</code>, 10-step API walkthrough succeeds, plus crisp answers to CQ3.2, CQ4.2, CQ4.3.</td><td>Auditor passes, but unable to explain why an index or status code was chosen.</td><td>No runnable proof or unverified code pasted into SDS.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Combining a plain <code>{ unique: true }</code> index with soft delete (or writing <code>deletedAt: null</code> in <code>partialFilterExpression</code>).</strong> Two deadly bugs happen back-to-back in student projects: first, putting a plain unique index on <code>(courtId, date, slotStart)</code> means the moment Player A cancels their 18:00 booking via soft delete, the cancelled document stays in MongoDB and <em>blocks Player B from ever rebooking 18:00</em>. Second, when students try to fix it with <code>partialFilterExpression: { deletedAt: null }</code>, MongoDB rejects the index creation because equality to <code>null</code> is disallowed in partial filter expressions — you must write <code>deletedAt: { $type: 'null' }</code> (or use a boolean flag <code>isDeleted: false</code>). Also watch the MongoDB version requirement: using <code>$in</code> inside <code>partialFilterExpression</code> (<code>status: { $in: ['PENDING', 'CONFIRMED'] }</code>) is supported only in <strong>MongoDB &ge; 6.0</strong> (with FCV &ge; 6.0 — current MongoDB Atlas clusters meet this). On older MongoDB versions, avoid <code>$in</code> and filter on a boolean flag like <code>isActive: true</code> (updated whenever a booking becomes active/cancelled) or use an equality filter such as <code>status: 'PENDING'</code> with a separate index. Always verify index creation on real MongoDB Atlas/local early in Iteration 1!</p></div>

<h3>6. 🛠 Project Milestone 2: Assemble SDS &amp; Iteration 1 Backend API for your own topic</h3>
<p>Now apply the exact same 3-pillar backend discipline to the <strong>capstone topic you registered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a></strong> (building directly on your Initiation Package from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Milestone 1</a>). The table below translates what Milestone 2 means for each of the 6 suggested topics and the self-chosen Option 7:</p>

<table>
<thead>
<tr><th>#</th><th>Your registered topic (L0.7)</th><th>Core Collections &amp; Soft-Delete Rule (L2.2)</th><th>Key Partial Unique / ESR Index (L2.4)</th><th>Iteration 1 REST API v1 Endpoints (L2.3)</th></tr>
</thead>
<tbody>
<tr><td><strong>1</strong></td><td><strong>Clinic Appointment Booking</strong> <em>(teaching sample)</em></td><td><code>users</code>, <code>specialties</code>, <code>doctors</code>, <code>doctor_schedules</code>, <code>appointments</code> (<code>D = 0</code> on <code>appointments</code>)</td><td>Partial unique on <code>(doctorId, date, slotStart)</code> where <code>status $in ['PENDING','CONFIRMED']</code> &amp; <code>deletedAt $type:'null'</code></td><td><code>POST /api/v1/appointments</code> (<code>201/409/422</code>), <code>GET /api/v1/appointments/me</code> (cursor), <code>PATCH /api/v1/appointments/:id/cancel</code> (<code>200/403/409</code>)</td></tr>
<tr><td><strong>2</strong></td><td><strong>Event Ticketing System</strong></td><td><code>users</code>, <code>events</code>, <code>ticket_types</code>, <code>orders</code> (<code>D = 0</code> on <code>orders</code>)</td><td>Unique <code>(eventId, seatCode)</code> partial on active orders + ESR index <code>(buyerId, deletedAt, createdAt: -1, _id: -1)</code></td><td><code>GET /api/v1/events</code>, <code>POST /api/v1/orders</code> (atomic stock check, <code>409 SOLD_OUT</code>), <code>PATCH /api/v1/orders/:id/cancel</code></td></tr>
<tr><td><strong>3</strong></td><td><strong>Homestay Booking</strong></td><td><code>users</code>, <code>listings</code>, <code>reservations</code> (<code>D = 0</code> on <code>reservations</code>)</td><td>ESR compound <code>(listingId, status, deletedAt, checkIn, checkOut)</code> + guest history cursor index</td><td><code>GET /api/v1/listings</code>, <code>POST /api/v1/reservations</code> (overlap check <code>409 DATE_OVERLAP</code>), <code>PATCH /api/v1/reservations/:id/cancel</code></td></tr>
<tr><td><strong>4</strong></td><td><strong>Internal Helpdesk / Ticketing</strong></td><td><code>users</code>, <code>categories</code>, <code>tickets</code>, <code>ticket_logs</code> (append-only logs, <code>D = 0</code>)</td><td>ESR index <code>(assigneeId, status, deletedAt, createdAt: -1, _id: -1)</code> + SLA deadline index</td><td><code>POST /api/v1/tickets</code>, <code>GET /api/v1/tickets</code> (cursor), <code>PATCH /api/v1/tickets/:id/status</code> (strict state machine <code>409</code>)</td></tr>
<tr><td><strong>5</strong></td><td><strong>Mini E-Commerce Store</strong></td><td><code>users</code>, <code>products</code>, <code>orders</code> (<code>D = 0</code> on <code>orders</code>; snapshot item prices!)</td><td>Unique <code>sku</code> on <code>products</code> + ESR <code>(buyerId, deletedAt, createdAt: -1, _id: -1)</code> on <code>orders</code></td><td><code>GET /api/v1/products</code>, <code>POST /api/v1/orders</code> (server-computed total, <code>409 OUT_OF_STOCK</code>), <code>PATCH /api/v1/orders/:id/cancel</code></td></tr>
<tr><td><strong>6</strong></td><td><strong>Mini E-Learning &amp; Quiz</strong></td><td><code>users</code>, <code>courses</code>, <code>quizzes</code>, <code>attempts</code> (<code>D = 0</code> on <code>attempts</code>)</td><td>Unique <code>(learnerId, quizId, attemptNumber)</code> + ESR <code>(learnerId, quizId, createdAt: -1, _id: -1)</code></td><td><code>POST /api/v1/quizzes/:id/attempts</code> (<code>409 MAX_ATTEMPTS</code>), <code>POST /api/v1/attempts/:id/submit</code> (server grading), <code>GET /api/v1/attempts/me</code></td></tr>
<tr><td><strong>7</strong></td><td><strong>Self-chosen topic</strong></td><td>3–5 collections derived strictly from your Milestone 1 screens; <code>D = 0</code> on core transactional collection</td><td>At least 1 Partial Unique / domain constraint index + 1 ESR cursor index</td><td>Full <code>/api/v1/&lt;resource&gt;</code> CRUD + state-transition endpoint proving your <code>BR-01</code> invariant</td></tr>
</tbody>
</table>

<p>Every backend request in your Iteration 1 codebase should flow through this exact 6-layer pipeline (CLO2 &amp; CQ4.3):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Routes</span><span class="lz-v"><code>server/src/routes/*.routes.js</code> — maps <code>/api/v1/&lt;resources&gt;</code> + HTTP verbs to middlewares and controllers; zero business logic.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Middlewares</span><span class="lz-v"><code>express.json({ limit: '16kb' })</code>, auth guard (demo header stub in Ch2 &rarr; real JWT in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>), and whitelist validators blocking Mass Assignment &amp; NoSQL operators.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Controllers</span><span class="lz-v"><code>server/src/controllers/*.controller.js</code> — reads <code>req.validatedBody</code>/<code>req.params</code>/<code>req.user</code>, awaits Service, returns <code>res.status(...).json({ success: true, data })</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Services</span><span class="lz-v"><code>server/src/services/*.service.js</code> — pure business rules (<code>BR-01</code>, <code>BR-02</code>, <code>BR-03</code>, cursor encode/decode) throwing typed <code>AppError</code>; testable without MongoDB.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Repositories</span><span class="lz-v"><code>server/src/repositories/*.repository.js</code> — isolates Mongoose queries (always filtering <code>deletedAt: null</code>, explicit <code>.select()</code>, <code>.lean()</code>) behind an interface swappable with an in-memory <code>Map</code> for unit tests.</span></div>
  <div class="lz-layer"><span class="lz-k">6. Models &amp; Error Handler</span><span class="lz-v"><code>server/src/models/*.model.js</code> (Mongoose 9 <code>strict: 'throw'</code>, custom validators, Partial Unique &amp; ESR indexes) + one centralized Express 5 error handler at the bottom of <code>app.js</code>.</span></div>
</div>

<p>Where does every Milestone 2 artifact live so your lecturer and frontend teammates can review it in 2 minutes?</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">OneDrive <code>02_SDS/</code> — SDS v1.0</div><div class="lz-nsub">Reference outline (this course does not verify the exact official university SDS layout — compare and transfer your sections into the official template distributed by your class lecturer): Layered architecture diagram, UI &rarr; Entity mapping, Data Dictionary (all collections &amp; indexes), CRUD Matrix (CQ4.2), Sequence + Class/Module spec for your core Use Case.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">GitLab <code>docs/api-contract.md</code></div><div class="lz-nsub">Versioned <code>/api/v1</code> endpoint table with exact request bodies, success/error JSON shapes, status codes, and mock examples so Frontend can code in parallel without waiting for MongoDB.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">GitLab <code>server/src/</code> (Layered Code)</div><div class="lz-nsub">Clean <code>app.js</code> separated from <code>server.js</code>, lowercase filenames, Mongoose 9 models + indexes, whitelist middleware, Service + Repository layers, centralized error handler.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">GitLab <code>docs/sds-spec.json</code> &amp; Audit Proof</div><div class="lz-nsub">Your topic's SDS JSON spec + automated audit script output showing <code>0</code> severe errors and all Iteration 1 API scenarios green (in-process via <code>goi-app.mjs</code> or Postman/curl against <code>localhost</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">GitLab Issues &amp; Merge Requests</div><div class="lz-nsub">Every backend feature merged via branch &rarr; Merge Request linked to an Iteration 1 Issue (<code>Closes #...</code>) so every member builds real rated LOC (180/iteration target per FLM).</div></div></div>
</div>

<p><strong>Team Mode (4–6 students: you + 3–5 lecturer-assigned teammates per FLM) vs. Solo Mode (self-studying alone):</strong></p>
<ul>
  <li><strong>In a real WDP301 team (4–6 students — you + 3–5 lecturer-assigned teammates):</strong> Freeze the shared <code>errors.mjs</code>, centralized error handler, and <code>docs/api-contract.md</code> on Day 1 of Iteration 1. Then split vertically by resource (e.g., Member 1 owns <code>courts</code>/catalog + seed script, Member 2 owns core <code>bookings</code> "gem" rules <code>BR-01/02/03</code>, Member 3 owns <code>users</code> profile + query helpers, Members 4–6 build React screens against mock adapters matching <code>docs/api-contract.md</code> and review backend MRs). Every member submits code MRs — nobody only draws diagrams.</li>
  <li><strong>In Solo Mode (self-studying alone):</strong> Switch hats deliberately across sessions: write the SDS CRUD Matrix &amp; API Contract as <em>Architect</em>, implement one vertical slice in <code>server/src/</code> as <em>Backend Dev</em>, then attack your own endpoints with Mass Assignment, fake dates, and IDOR payloads as <em>QA Engineer</em> before tagging Milestone 2. See <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project (5 Roles)</a> for the full solo rhythm.</li>
</ul>

<div class="callout ok"><p><strong>🎯 Done when (Project Milestone 2 acceptance checklist)</strong></p><ul><li>Your OneDrive <code>02_SDS/</code> holds versioned SDS v1.0 with a balanced CRUD Matrix (0 orphan collections, <code>C &ge; 1</code> &amp; <code>R &ge; 1</code> per collection, <code>D = 0</code> on soft-delete records) and Data Dictionary explaining every index.</li><li>Your GitLab repo contains <code>docs/api-contract.md</code> and clean layered <code>server/src/</code> code separating <code>app.js</code> from <code>server.js</code>, with all lowercase filenames.</li><li>All Iteration 1 endpoints live under <code>/api/v1/</code>, enforce whitelist validation (blocking Mass Assignment and invalid calendar dates), return exact HTTP status codes (<code>201/400/401/403/404/409/422/500</code>), and share one error envelope with zero <code>stack</code> leakage.</li><li>Your core Mongoose 9 schema enables <code>strict: 'throw'</code>, <code>timestamps: true</code>, custom validators, a Partial Unique Index compatible with soft delete (<code>deletedAt: { $type: 'null' }</code>), and an ESR cursor index.</li><li>Your automated audit / smoke test passes with <code>0</code> severe errors, proving happy path, conflict (<code>409</code>), Anti-IDOR (<code>403</code>), cursor pagination, soft delete + rebooking, and safe <code>500</code>.</li></ul><p><strong>What to submit for Milestone 2:</strong> GitLab repository URL + commit/tag <code>m2-sds-backend-v1.0</code>, OneDrive link to SDS v1.0, link to <code>docs/api-contract.md</code>, and terminal output (or Postman test run screenshot) of your green audit &amp; API walkthrough.</p></div>

<h3>7. 🎯 Pre-submission review check: 4 questions lecturers ask about Milestone 2</h3>
<p>Rehearse these four real questions directly tied to <strong>CQ3.2, CQ4.2, CQ4.3, CLO2, and CLO3</strong> before your Iteration 1 review (45 minutes per team):</p>
<ol>
  <li><strong>Question 1 (CQ3.2 &amp; L2.4 — Schema &amp; Index):</strong> <em>"Why did your team put a Partial Unique Index on <code>(courtId, date, slotStart)</code> instead of checking for duplicates only in JavaScript with <code>findOne()</code>?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "Checking with <code>findOne()</code> in Node.js has a race condition when two players click Book at the exact same millisecond — both reads see 'empty' and both insert. A Partial Unique Index filtering <code>status: { $in: ['PENDING', 'CONFIRMED'] }</code> and <code>deletedAt: { $type: 'null' }</code> (requires MongoDB &ge; 6.0) enforces <code>BR-01</code> atomically inside MongoDB while still allowing rebooking after a soft cancellation. We also catch MongoDB error <code>E11000</code> and map it to HTTP <code>409</code>. <strong>Known limitation for <code>BR-02</code> (if the lecturer pushes further):</strong> counting daily active bookings (<code>countActiveByPlayerOnDate</code>) before inserting is also a check-then-insert race — two concurrent requests from the same player can both read <code>1</code> and both succeed, resulting in 3 bookings. In this lab, <code>BR-02</code> is guarded only at the service layer (a documented known limitation); closing that race under high concurrency requires an atomic DB operation, such as a multi-document transaction on a replica set or a per-day counter document updated conditionally with <code>$inc</code> (e.g., matching <code>count: { $lt: 2 }</code>)."</li>
      <li><strong>Weak answer:</strong> "We put <code>unique: true</code> because Mongoose supports it, and we already check with <code>if</code> in the controller." <em>(Why weak: misses both the race condition and the soft-delete lockout trap.)</em></li>
    </ul>
  </li>
  <li><strong>Question 2 (CQ4.2 — CRUD Matrix):</strong> <em>"Looking at your CRUD Matrix, why does <code>bookings</code> have <code>D = 0</code> across every screen?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "Because booking records are financial and operational audit evidence — if we hard-deleted them, staff could not resolve payment disputes or compute cancellation metrics. Cancellation on <code>SCR-04</code> is modeled as an Update (<code>U</code>) setting <code>status = 'CANCELLED'</code>, <code>cancelReason</code>, <code>deletedAt</code>, and <code>deletedBy</code>, and our Repository filters <code>deletedAt: null</code> by default."</li>
      <li><strong>Weak answer:</strong> "We haven't coded the Delete button yet." <em>(Why weak: sounds unfinished instead of an intentional architectural decision.)</em></li>
    </ul>
  </li>
  <li><strong>Question 3 (CQ4.3 &amp; CLO2 — Layering):</strong> <em>"Why did you create both a Service layer and a Repository layer instead of calling <code>Booking.find()</code> directly inside the controller?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "The controller handles only HTTP translation (reading <code>req.validatedBody</code> and sending status codes). The Service owns pure business rules (<code>BR-01</code>, <code>BR-02</code>, <code>BR-03</code>, cursor encoding), and the Repository encapsulates Mongoose queries and soft-delete filters. Because the Service depends on a Repository interface, we can test every business rule deterministically in milliseconds with an in-memory <code>Map</code> repository — and swap in the Mongoose adapter without touching a single line of business logic."</li>
      <li><strong>Weak answer:</strong> "Because the slides said MVC needs 4 folders." <em>(Why weak: cannot justify the architectural boundary under follow-up questioning.)</em></li>
    </ul>
  </li>
  <li><strong>Question 4 (L2.3 — Security &amp; Contract):</strong> <em>"What happens if a student modifies the request body in DevTools and adds <code>feeVnd: 0</code> or <code>status: 'CONFIRMED'</code>?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "Our whitelist validation middleware inspects <code>Object.keys(req.body)</code> against the allowed set <code>['courtId', 'date', 'slotStart']</code> and immediately rejects unknown fields with HTTP <code>422 FORBIDDEN_FIELDS</code>. Even inside the Service, <code>feeVnd</code> is always looked up from the <code>courts</code> collection on the server, <code>playerId</code> comes from authenticated context, and <code>status</code> starts at <code>'PENDING'</code>."</li>
      <li><strong>Weak answer:</strong> "The React form does not show a <code>feeVnd</code> input box, so users cannot change it." <em>(Why weak: anyone with curl/Postman/DevTools bypasses the React UI in seconds.)</em></li>
    </ul>
  </li>
</ol>

<p><strong>Quick situational self-check:</strong> In Express 5, a teammate writes <code>router.get('/me', async (req, res) =&gt; { const rows = await service.list(); res.json(rows); });</code> without a <code>try/catch</code> block, and <code>service.list()</code> throws <code>new AppError(400, 'INVALID_CURSOR', '...')</code>. What happens?</p>
<ul>
  <li><strong>A.</strong> The Node.js process crashes with <code>UnhandledPromiseRejection</code>.</li>
  <li><strong>B.</strong> Express 5 automatically forwards the rejected Promise to the centralized 4-argument error handler, which returns HTTP <code>400</code> in the unified error JSON shape.</li>
  <li><strong>C.</strong> Express silently returns HTTP <code>200</code> with an empty body.</li>
</ul>
<p><strong>Answer: B.</strong> Unlike Express 4 (which needed <code>express-async-errors</code> or manual <code>try/catch</code>), Express 5 (released 2024) natively forwards rejected promises from <code>async</code> route handlers to your centralized error middleware — as verified in step 10 of our runnable walkthrough below.</p>

<div class="note-ct"><strong>At a real company &amp; OJT interviews:</strong> Production engineering teams (including the Node.js + Express + TypeScript backend behind <code>cuongthai.com</code> and its internal Jira-style tracker <strong>CT Work</strong>) never merge an API endpoint without three things matching: a written contract, strict server-side input validation, and clean Route &rarr; Service &rarr; Repository separation so business logic is testable without spinning up external services. In an OJT interview at FPT Software, framing this lab in the <strong>STAR</strong> pattern — <em>Situation:</em> inherited an Iteration 1 backend with 14 SDS/API/Mongoose defects; <em>Task:</em> make it review-ready in 48 hours; <em>Action:</em> built a 3-pillar automated auditor, fixed Mass Assignment, IDOR, Partial Unique Index for soft delete, and decoupled Service/Repository; <em>Result:</em> passed all 14 checks and unblocked parallel FE development via a frozen <code>/api/v1</code> contract — proves you think like a junior backend engineer, not just a tutorial follower. For deeper architecture patterns, see <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-1-tang-va-trach-nhiem">Node.js 18.1 (Layers &amp; Responsibilities)</a> and <a href="/courses/testing/learn?lessonSlug=tst-5-5-lab-api">Testing Lab 5 (API Testing)</a>.</div>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Only compare your work with the reference solution below after you have attempted to fix all 14 failures yourself.</p>

<p><strong>Summary of all 14 fixes applied to Group G07 (CourtBook):</strong></p>
<table>
<thead>
<tr><th>Defect group</th><th>Broken starter state</th><th>Fixed reference state</th></tr>
</thead>
<tbody>
<tr><td><code>[2.2-SDS/CRUD/NAMING]</code> (#1–#4)</td><td><code>audit_logs_old</code> orphan; <code>courts</code> had <code>C=0</code>; <code>bookings</code> had <code>D=1</code>; <code>BookingRoute.js</code> PascalCase.</td><td>Removed orphan collection; added <code>C</code> to <code>SCR-05</code>; changed <code>SCR-04</code> from <code>D</code> to <code>U</code> (soft cancel); renamed to <code>booking.routes.js</code>.</td></tr>
<tr><td><code>[2.3-REST/CONTRACT]</code> (#5–#10)</td><td><code>POST /api/createBooking</code> returned <code>200</code>; inconsistent errors + leaked <code>err.stack</code>; raw <code>req.body</code> Mass Assignment; ignored <code>BR-01</code> &amp; <code>BR-02</code>.</td><td>Mounted <code>/api/v1/bookings</code>; returns <code>201</code> on create; whitelist middleware blocks forbidden fields (<code>422</code>); <code>409</code> on <code>BR-01</code>/<code>BR-02</code>; centralized error handler hides <code>stack</code> on <code>500</code>.</td></tr>
<tr><td><code>[2.4-MONGOOSE/REPO]</code> (#11–#14)</td><td>No <code>strict:'throw'</code>/<code>timestamps</code>/calendar check; plain unique index locked cancelled slots forever; unsafe list query; hard delete with IDOR.</td><td>Added <code>strict:'throw'</code>, <code>timestamps:true</code>, <code>isRealCalendarDate</code>, Partial Unique Index (<code>deletedAt: { $type: 'null' }</code>), ESR cursor index, safe query (<code>deletedAt:null</code> + <code>select</code> + <code>lean</code> + <code>_id</code> tie-breaker), Anti-IDOR <code>403</code> + soft cancel + rebook <code>201</code>.</td></tr>
</tbody>
</table>

<p><strong>Reference fix 1 — <code>booking.model.chuan.mjs</code></strong> (Mongoose 9 schema with real calendar validation, conditional <code>cancelReason</code>, Partial Unique Index, ESR cursor index, and safe query builder):</p>
<pre><code class="language-javascript"><span class="tok-comment">// booking.model.chuan.mjs — Reference Mongoose 9 schema &amp; safe query builder (Group G07)</span>
import mongoose from 'mongoose';

const DATE_REGEX = /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/;
const SLOT_REGEX = /^([01]&#92;d|2[0-3]):(00|30)$/;

export function isRealCalendarDate(value) {
  if (!DATE_REGEX.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y &amp;&amp; dt.getUTCMonth() === m - 1 &amp;&amp; dt.getUTCDate() === d;
}

export const bookingSchemaChuan = new mongoose.Schema(
  {
    courtId: { type: mongoose.Schema.Types.ObjectId, ref: 'Court', required: [true, 'courtId la bat buoc'] },
    playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'playerId la bat buoc'] },
    date: {
      type: String,
      required: [true, 'date la bat buoc'],
      validate: { validator: isRealCalendarDate, message: 'date phai la ngay lich hop le dinh dang YYYY-MM-DD' },
    },
    slotStart: {
      type: String,
      required: [true, 'slotStart la bat buoc'],
      match: [SLOT_REGEX, 'slotStart phai theo moc 30 phut HH:00 hoac HH:30'],
    },
    feeVnd: { type: Number, required: true, min: [10000, 'feeVnd toi thieu 10000 VND'] },
    status: {
      type: String,
      enum: { values: ['PENDING', 'CONFIRMED', 'CANCELLED'], message: 'Trang thai don khong hop le: {VALUE}' },
      default: 'PENDING',
    },
    cancelReason: {
      type: String,
      trim: true,
      maxlength: [200, 'cancelReason toi da 200 ky tu'],
      default: null,
      validate: {
        validator(val) {
          if (this.status === 'CANCELLED') return typeof val === 'string' &amp;&amp; val.trim().length &gt;= 5;
          return true;
        },
        message: 'Don CANCELLED bat buoc co cancelReason toi thieu 5 ky tu',
      },
    },
    deletedAt: { type: Date, default: null },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true, strict: 'throw', collection: 'bookings' }
);

<span class="tok-comment">// BR-01: Partial unique index — cancelled / soft-deleted bookings free the slot automatically</span>
<span class="tok-comment">// Note: $in in partialFilterExpression requires MongoDB &gt;= 6.0 (FCV &gt;= 6.0).</span>
bookingSchemaChuan.index(
  { courtId: 1, date: 1, slotStart: 1 },
  {
    unique: true,
    name: 'uniq_active_court_slot',
    partialFilterExpression: { status: { $in: ['PENDING', 'CONFIRMED'] }, deletedAt: { $type: 'null' } },
  }
);

<span class="tok-comment">// ESR compound index for stable cursor pagination</span>
bookingSchemaChuan.index(
  { playerId: 1, deletedAt: 1, createdAt: -1, _id: -1 },
  { name: 'idx_player_bookings_cursor' }
);

export const BookingModelChuan =
  mongoose.models.BookingChuan || mongoose.model('BookingChuan', bookingSchemaChuan);

export function buildBookingListQueryChuan({ playerId, limit = 10, cursor = null }) {
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);
  const filter = { playerId, deletedAt: null };
  if (cursor) {
    filter.$or = [
      { createdAt: { $lt: new Date(cursor.createdAt) } },
      { createdAt: new Date(cursor.createdAt), _id: { $lt: cursor.id } },
    ];
  }
  return BookingModelChuan.find(filter)
    .select('_id courtId playerId date slotStart feeVnd status createdAt')
    .sort({ createdAt: -1, _id: -1 })
    .limit(safeLimit + 1)
    .lean();
}</code></pre>

<p><strong>Reference fix 2 — <code>app.chuan.mjs</code></strong> (verbatim from <code>chay/wdp301-d2-5-lab/app.chuan.mjs</code>; clean Express 5 layered app calling <code>booking.service.mjs</code> injected with <code>booking.repository.memory.mjs</code> for zero-DB testing — separated from <code>server.mjs</code>, which calls <code>app.listen(PORT)</code> on your laptop):</p>
<pre><code class="language-javascript"><span class="tok-comment">// app.chuan.mjs — Reference Express 5 layered backend for CourtBook (Group G07)</span>
<span class="tok-comment">// Clean separation: Route -&gt; Validate/Auth Middleware -&gt; Controller -&gt; Service -&gt; Repository</span>
import express from 'express';
import mongoose from 'mongoose';
import { AppError } from './errors.mjs';
import { createInMemoryBookingRepo } from './booking.repository.memory.mjs';
import { createBookingService } from './booking.service.mjs';

const DATE_RE = /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/;
const SLOT_RE = /^([01]&#92;d|2[0-3]):(00|30)$/;

<span class="tok-comment">// Demo header-based user stub for Chapter 2 ONLY (real JWT + bcrypt authentication is built in Chapter 3, Lesson 3.2).</span>
<span class="tok-comment">// WARNING: Reading x-demo-role from client headers lets anyone spoof Admin — NEVER ship this in a real project or deployment!</span>
function attachDemoUser(req, _res, next) {
  const userId = req.headers['x-demo-user-id'];
  const role = req.headers['x-demo-role'] || 'Player';
  if (!userId) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Thieu thong tin nguoi dung (can dang nhap).'));
  }
  if (!mongoose.isValidObjectId(userId)) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Ma nguoi dung khong hop le.'));
  }
  req.user = { id: String(userId), role: String(role) };
  return next();
}

<span class="tok-comment">// Whitelist validator middleware — rejects unknown/sensitive keys &amp; NoSQL operator objects</span>
function validateCreateBooking(req, _res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(new AppError(400, 'INVALID_BODY', 'Body JSON khong hop le.'));
  }
  const allowed = new Set(['courtId', 'date', 'slotStart']);
  const forbidden = Object.keys(body).filter((k) =&gt; !allowed.has(k));
  if (forbidden.length &gt; 0) {
    return next(
      new AppError(422, 'FORBIDDEN_FIELDS', 'Body chua truong khong duoc phep gui tu client.', [
        { fields: forbidden },
      ])
    );
  }
  const errors = [];
  if (typeof body.courtId !== 'string' || !mongoose.isValidObjectId(body.courtId)) {
    errors.push({ field: 'courtId', message: 'courtId phai la ObjectId hop le' });
  }
  if (typeof body.date !== 'string' || !DATE_RE.test(body.date)) {
    errors.push({ field: 'date', message: 'date phai theo dinh dang YYYY-MM-DD' });
  }
  if (typeof body.slotStart !== 'string' || !SLOT_RE.test(body.slotStart)) {
    errors.push({ field: 'slotStart', message: 'slotStart phai theo moc 30 phut HH:00 hoac HH:30' });
  }
  if (errors.length &gt; 0) {
    return next(new AppError(422, 'VALIDATION_ERROR', 'Du lieu dau vao khong hop le.', errors));
  }
  req.validatedBody = {
    courtId: body.courtId,
    date: body.date,
    slotStart: body.slotStart,
  };
  return next();
}

export function createReferenceApp({ repo, nowFn, enableCrashRoute = false } = {}) {
  const bookingRepo = repo ?? createInMemoryBookingRepo();
  const bookingService = createBookingService(bookingRepo, { nowFn });

  const app = express();
  app.use(express.json({ limit: '16kb' }));

  const router = express.Router();

  router.post('/', attachDemoUser, validateCreateBooking, async (req, res) =&gt; {
    const created = await bookingService.createBooking(req.validatedBody, req.user);
    return res.status(201).json({ success: true, data: created });
  });

  router.get('/me', attachDemoUser, async (req, res) =&gt; {
    const result = await bookingService.listMyBookings(req.user, {
      limit: req.query.limit,
      cursor: req.query.cursor || null,
    });
    return res.status(200).json({ success: true, data: result.items, pagination: result.pagination });
  });

  router.patch('/:id/cancel', attachDemoUser, async (req, res) =&gt; {
    const cancelled = await bookingService.cancelBooking(
      req.params.id,
      { reason: req.body?.reason },
      req.user
    );
    return res.status(200).json({ success: true, data: cancelled });
  });

  app.use('/api/v1/bookings', router);

  if (enableCrashRoute) {
    <span class="tok-comment">// Test-only route to verify Express 5 async rejection -&gt; safe 500 without stack leak</span>
    app.get('/api/v1/test-crash', async () =&gt; {
      throw new Error('SENSITIVE_INTERNAL_DB_ERROR');
    });
  }

  <span class="tok-comment">// Unified 404 for unknown routes</span>
  app.use((req, _res, next) =&gt; {
    next(new AppError(404, 'ROUTE_NOT_FOUND', &#96;Khong tim thay endpoint &#36;{req.method} &#36;{req.originalUrl}&#96;));
  });

  <span class="tok-comment">// Centralized error handler — ONE response shape, ZERO stack trace leak</span>
  app.use((err, _req, res, _next) =&gt; {
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({
        success: false,
        error: { code: 'PAYLOAD_TOO_LARGE', message: 'Du lieu gui len vuot qua gioi han cho phep.', details: null },
      });
    }
    if (err instanceof SyntaxError &amp;&amp; err.status === 400) {
      return res.status(400).json({
        success: false,
        error: { code: 'MALFORMED_JSON', message: 'Cu phap JSON khong hop le.', details: null },
      });
    }
    if (err instanceof AppError) {
      return res.status(err.status).json({
        success: false,
        error: { code: err.code, message: err.message, details: err.details },
      });
    }
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'Loi he thong, vui long thu lai sau.', details: null },
    });
  });

  return app;
}</code></pre>

<div class="callout warn"><p><strong>Security warning — <code>x-demo-user-id</code> and <code>x-demo-role</code> are a Chapter 2 lab stub ONLY:</strong> Notice that <code>attachDemoUser</code> reads <code>x-demo-role</code> directly from client request headers. Anyone sending <code>x-demo-role: Admin</code> bypasses the ownership check <code>existing.playerId !== currentUser.id &amp;&amp; currentUser.role !== 'Admin'</code> inside <code>cancelBooking</code>, which itself creates an IDOR vulnerability! This header stub exists solely so you can test Chapter 2 business rules before studying authentication. You <strong>MUST</strong> replace it with signed JWT authentication (extracting <code>userId</code> and <code>role</code> strictly from a server-verified token) in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a> — <strong>never</strong> submit or deploy header-based role checks in a real project.</p></div>

<p><strong>Why step 3's output says <code>"Du lieu dat san khong hop le."</code> instead of <code>validateCreateBooking</code>'s <code>"Du lieu dau vao khong hop le."</code>:</strong> The Express middleware <code>validateCreateBooking</code> only checks the <em>syntactic shape</em> of <code>date</code> via <code>DATE_RE</code> (<code>YYYY-MM-DD</code>), so a nonexistent calendar date like <code>2026-02-30</code> passes middleware and reaches <code>booking.service.mjs</code>. There, <code>await doc.validate()</code> runs Mongoose 9's custom validator <code>isRealCalendarDate</code>, rejects the date, and throws the service-layer <code>422 VALIDATION_ERROR</code> message (<code>"Du lieu dat san khong hop le."</code>) shown in step 3 below.</p>

<p><strong>Connecting real MongoDB Atlas / local MongoDB on your laptop (illustrative adapter — no <code>.out</code> since this course build environment runs without a live MongoDB server):</strong> Notice how swapping <code>createInMemoryBookingRepo()</code> for a Mongoose adapter leaves <code>booking.service.mjs</code> and <code>app.chuan.mjs</code> completely untouched — and converts MongoDB duplicate-key error <code>11000</code> from <code>uniq_active_court_slot</code> into the exact same <code>409 SLOT_ALREADY_BOOKED</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// booking.repository.mongoose.mjs — Illustrative real MongoDB adapter (run on your laptop with MongoDB Atlas/local)</span>
import { AppError } from './errors.mjs';
import { BookingModelChuan, buildBookingListQueryChuan } from './booking.model.chuan.mjs';

export function createMongooseBookingRepo(CourtModel) {
  return {
    findCourtById: (courtId) =&gt; CourtModel.findById(courtId).lean(),
    countActiveByPlayerOnDate: (playerId, date) =&gt;
      BookingModelChuan.countDocuments({
        playerId, date, deletedAt: null, status: { $in: ['PENDING', 'CONFIRMED'] },
      }),
    async insert(data) {
      try {
        const created = await BookingModelChuan.create(data);
        return created.toObject();
      } catch (err) {
        if (err?.code === 11000) {
          throw new AppError(409, 'SLOT_ALREADY_BOOKED', 'Khung gio san nay da co nguoi dat (BR-01).');
        }
        throw err;
      }
    },
    findById: (id, { includeDeleted = false } = {}) =&gt;
      BookingModelChuan.findOne(includeDeleted ? { _id: id } : { _id: id, deletedAt: null }).lean(),
    softCancelById: (id, { reason, deletedBy, cancelledAtIso }) =&gt;
      BookingModelChuan.findByIdAndUpdate(
        id,
        { status: 'CANCELLED', cancelReason: reason, deletedAt: new Date(cancelledAtIso), deletedBy },
        { returnDocument: 'after', runValidators: true }
      ).lean(),
    async listActiveByPlayer(playerId, { limit = 10, cursor = null } = {}) {
      const rows = await buildBookingListQueryChuan({ playerId, limit, cursor });
      const hasMore = rows.length &gt; limit;
      return { items: hasMore ? rows.slice(0, limit) : rows, hasMore };
    },
  };
}</code></pre>

<p><strong>Real output of <code>node chay/wdp301-d2-5-lab/02-kiem-toan-ban-chuan.mjs</code></strong> (all 14 defects fixed, 0 errors, balanced CRUD matrix, both Mongoose indexes verified):</p>
<div class="out">=== KIEM TOAN CHUONG 2 — BAN THAM KHAO CHUAN (0 LOI) ===
Du an: G07 — CourtBook — He thong Dat san Cau long Khuon vien Truong | Iteration 1 (B7-B18)
Tong so loi nang: 0

--- MA TRAN MAN HINH x COLLECTION x CRUD (CQ4.2) ---
Man hinh | users       | courts      | bookings
---------+-------------+-------------+------------
SCR-01   | -           | R           | R
SCR-02   | C/R         | -           | -
SCR-03   | -           | R           | C/R
SCR-04   | -           | -           | R/U
SCR-05   | -           | C/R/U       | -
---------+-------------+-------------+------------
TONG     | C1 R1 U0 D0 | C1 R3 U1 D0 | C1 R3 U1 D0

--- CHI MUC MONGOOSE DA KHAI BAO ---
  1. uniq_active_court_slot | keys={"courtId":1,"date":1,"slotStart":1} | unique=true | partial=true
  2. idx_player_bookings_cursor | keys={"playerId":1,"deletedAt":1,"createdAt":-1,"_id":-1} | unique=false | partial=false

KET QUA: DAT (PASS — san sang nop Moc 2)</div>

<p><strong>Real output of <code>node chay/wdp301-d2-5-lab/03-demo-api-courtbook-v1.mjs</code></strong> (10-step end-to-end Express 5 API v1 walkthrough proving <code>201</code>, Mass Assignment <code>422</code>, fake calendar date <code>422</code>, <code>BR-01</code> <code>409</code>, <code>BR-02</code> <code>409</code>, 2-page cursor pagination <code>200</code>, Anti-IDOR <code>403</code>, late cancel <code>409</code>, soft delete + immediate rebooking <code>201</code>, and Express 5 safe <code>500</code>):</p>
<div class="out">=== DEMO LUONG API COURTBOOK v1 (IN-PROCESS EXPRESS 5) ===

[1. POST /api/v1/bookings (hop le)] -&gt; HTTP 201
{"success":true,"data":{"_id":"670000000000000000000001","courtId":"670000000000000000000101","playerId":"670000000000000000000201","date":"2026-10-12","slotStart":"18:00","feeVnd":80000,"status":"PENDING","cancelReason":null,"deletedAt":null,"deletedBy":null,"createdAt":"2026-10-12T02:00:00.000Z","updatedAt":"2026-10-12T02:00:00.000Z"}}

[2. POST /api/v1/bookings (tan cong Mass Assignment)] -&gt; HTTP 422
{"success":false,"error":{"code":"FORBIDDEN_FIELDS","message":"Body chua truong khong duoc phep gui tu client.","details":[{"fields":["feeVnd","status"]}]}}

[3. POST /api/v1/bookings (ngay ao 2026-02-30)] -&gt; HTTP 422
{"success":false,"error":{"code":"VALIDATION_ERROR","message":"Du lieu dat san khong hop le.","details":[{"field":"date","message":"date phai la ngay lich hop le dinh dang YYYY-MM-DD"}]}}

[4. POST /api/v1/bookings (trung khung gio BR-01)] -&gt; HTTP 409
{"success":false,"error":{"code":"SLOT_ALREADY_BOOKED","message":"Khung gio san nay da co nguoi dat (BR-01).","details":null}}

[5. POST /api/v1/bookings (vuot han muc 2 don/ngay BR-02)] -&gt; HTTP 409
{"success":false,"error":{"code":"DAILY_BOOKING_LIMIT","message":"Moi nguoi choi chi duoc giu toi da 2 don dat san trong cung mot ngay (BR-02).","details":null}}

[6a. GET /api/v1/bookings/me?limit=1 (trang 1)] -&gt; HTTP 200
{"success":true,"data":[{"_id":"670000000000000000000002","courtId":"670000000000000000000101","playerId":"670000000000000000000201","date":"2026-10-12","slotStart":"11:00","feeVnd":80000,"status":"PENDING","createdAt":"2026-10-12T02:00:01.000Z"}],"pagination":{"limit":1,"hasMore":true,"nextCursor":"eyJjcmVhdGVkQXQiOiIyMDI2LTEwLTEyVDAyOjAwOjAxLjAwMFoiLCJpZCI6IjY3MDAwMDAwMDAwMDAwMDAwMDAwMDAwMiJ9"}}

[6b. GET /api/v1/bookings/me?limit=1&amp;cursor=... (trang 2)] -&gt; HTTP 200
{"success":true,"data":[{"_id":"670000000000000000000001","courtId":"670000000000000000000101","playerId":"670000000000000000000201","date":"2026-10-12","slotStart":"18:00","feeVnd":80000,"status":"PENDING","createdAt":"2026-10-12T02:00:00.000Z"}],"pagination":{"limit":1,"hasMore":false,"nextCursor":null}}

[7. PATCH /:id/cancel (chan IDOR BR-03)] -&gt; HTTP 403
{"success":false,"error":{"code":"FORBIDDEN_OWNER","message":"Ban khong co quyen huy don dat san cua nguoi khac (BR-03).","details":null}}

[8. PATCH /:id/cancel (huy tre &lt; 2 gio BR-03)] -&gt; HTTP 409
{"success":false,"error":{"code":"CANCEL_TOO_LATE","message":"Chi duoc huy don truoc gio bat dau it nhat 2 gio (BR-03).","details":null}}

[9a. PATCH /:id/cancel (huy mem hop le &gt;= 2 gio)] -&gt; HTTP 200
{"success":true,"data":{"_id":"670000000000000000000001","courtId":"670000000000000000000101","playerId":"670000000000000000000201","date":"2026-10-12","slotStart":"18:00","feeVnd":80000,"status":"CANCELLED","cancelReason":"Doi lich hop nhom WDP301","deletedAt":"2026-10-12T03:00:00.000Z","deletedBy":"670000000000000000000201","createdAt":"2026-10-12T02:00:00.000Z","updatedAt":"2026-10-12T03:00:00.000Z"}}

[9b. POST /api/v1/bookings (Player B dat lai khung gio da huy)] -&gt; HTTP 201
{"success":true,"data":{"_id":"670000000000000000000003","courtId":"670000000000000000000101","playerId":"670000000000000000000202","date":"2026-10-12","slotStart":"18:00","feeVnd":80000,"status":"PENDING","cancelReason":null,"deletedAt":null,"deletedBy":null,"createdAt":"2026-10-12T02:00:02.000Z","updatedAt":"2026-10-12T02:00:02.000Z"}}

[10. GET /api/v1/test-crash (Express 5 async error -&gt; 500 an toan)] -&gt; HTTP 500
{"success":false,"error":{"code":"INTERNAL_SERVER_ERROR","message":"Loi he thong, vui long thu lai sau.","details":null}}</div>

<p><strong>Ready-to-copy Milestone 2 submission cover sheet (reference outline)</strong> (compact summary below; full reference outline saved in <code>chay/wdp301-d2-5-lab/mau-ho-so-moc-2-courtbook-g07.md</code> — this is a reference outline only, not the official university file; always compare and transfer into the official SDS template distributed by your class lecturer):</p>
<pre><code class="language-text"># MILESTONE 2 SUBMISSION COVER — SDS &amp; ITERATION 1 BACKEND API
- Group / Topic: G07 — CourtBook (Campus Badminton Court Booking)
- SDS Version (OneDrive 02_SDS/): G07_SDS_Iter1_v1.0_20261012
- GitLab Tag: m2-sds-backend-v1.0 | API Contract: docs/api-contract.md
- Collections (3): users, courts, bookings (soft-delete D=0 on bookings)
- Core Indexes: uniq_active_court_slot (Partial Unique), idx_player_bookings_cursor (ESR)
- Iteration 1 API v1: POST /api/v1/bookings (201/409/422), GET /api/v1/bookings/me (cursor), PATCH /api/v1/bookings/:id/cancel (200/403/409)
- Automated Audit Proof: 0 severe errors (PASS) | 10/10 HTTP walkthrough cases verified
- Next step (Chapter 3): Replace x-demo-user-id stub with real JWT + bcrypt (Lesson 3.2)</code></pre>

<h3>🚀 Extra challenges</h3>
<p>Finished early and want to push toward top-tier rated LOC and OJT readiness? Try these three stretch upgrades:</p>
<ol>
  <li><strong>Add a strict state-transition endpoint (<code>PATCH /api/v1/bookings/:id/confirm</code>):</strong> Allow only <code>Staff</code> or <code>Admin</code> roles (<code>403</code> for <code>Player</code>) to transition a booking from <code>PENDING &rarr; CONFIRMED</code>, rejecting already <code>CONFIRMED</code> or <code>CANCELLED</code> records with <code>409 INVALID_STATE_TRANSITION</code>.</li>
  <li><strong>Convert the 10-step walkthrough into automated <code>node:test</code> assertions:</strong> Using Node 22's built-in <code>node:test</code> and <code>node:assert/strict</code> (zero extra npm installs), assert every status code and <code>error.code</code> so running <code>node --test</code> becomes your CI gate in Chapter 6.</li>
  <li><strong>Verify <code>IXSCAN</code> on real MongoDB Atlas / local MongoDB:</strong> Seed 500 sample bookings on your laptop's MongoDB, call <code>buildBookingListQueryChuan(...).explain('executionStats')</code>, and verify in the plan tree that MongoDB uses <code>idx_player_bookings_cursor</code> (<code>IXSCAN</code>) with zero in-memory <code>SORT</code> stage.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Create <code>sds-my-topic.json</code> for the capstone topic you registered in Lesson 0.7 with your Iteration 1 screens, collections, CRUD operations, soft-delete list, and lowercase route/service filenames.</li>
    <li>Write your primary Mongoose 9 model (with <code>strict: 'throw'</code>, <code>timestamps: true</code>, at least one custom validator, and a Partial Unique or ESR index) and verify validation offline using <code>await doc.validate()</code>.</li>
    <li>Build at least 3 versioned endpoints (<code>POST</code>, cursor-paginated <code>GET</code>, and soft-cancel/transition <code>PATCH</code>) separated cleanly into <code>app.js</code> (exported) and <code>server.js</code> (listening on <code>PORT</code>), sharing one centralized error handler.</li>
    <li>Run <code>node server.mjs</code> on your laptop and send one valid request, one Mass Assignment attack payload, one domain conflict (<code>409</code>), and one Anti-IDOR request (<code>403</code>) via Postman or <code>curl</code> — save the output as Milestone 2 proof.</li>
    <li>If working in a team of 4–6 students (you + 3–5 lecturer-assigned teammates), push on a feature branch, open a GitLab Merge Request attaching <code>docs/api-contract.md</code>, and have one frontend teammate review the JSON response shapes before merging. (Solo learners: review your own diff against the 10-point rubric above before tagging <code>m2-sds-backend-v1.0</code>.)</li>
  </ol>
  <p><strong>Done when:</strong> Your own topic's SDS JSON passes the CRUD matrix &amp; naming audit with <code>0</code> errors, your Mongoose schema rejects invalid domain data via <code>await doc.validate()</code>, and your Express 5 API returns exact <code>201/422/409/403/200</code> responses in one unified JSON format without leaking stack traces.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SDS (Software Design Specification)</span><span class="v">The technical blueprint translating SRS "what" into architecture, layered modules, database schema, CRUD matrix, and API contracts ("how").</span></div>
  <div class="kv"><span class="k">CRUD Matrix (CQ4.2)</span><span class="v">A table mapping every UI screen against every database collection by Create/Read/Update/Delete operations to expose orphan collections or missing flows.</span></div>
  <div class="kv"><span class="k">REST API Contract</span><span class="v">The frozen agreement between FE and BE on versioned URLs, HTTP status codes, whitelisted inputs, and unified success/error JSON shapes.</span></div>
  <div class="kv"><span class="k">Mass Assignment</span><span class="v">A vulnerability where the server blindly trusts <code>req.body</code>, letting attackers overwrite restricted fields like <code>feeVnd</code>, <code>role</code>, or <code>status</code>.</span></div>
  <div class="kv"><span class="k">Partial Unique Index</span><span class="v">A MongoDB unique index applying only to documents matching a filter (e.g., active non-deleted records using <code>deletedAt: { $type: 'null' }</code>), enabling safe rebooking after soft delete.</span></div>
  <div class="kv"><span class="k">Cursor Pagination &amp; Tie-breaker</span><span class="v">Keyset pagination using an encoded bookmark plus a unique <code>_id</code> tie-breaker so lists never skip or duplicate items when new rows arrive.</span></div>
  <div class="kv"><span class="k">Soft Delete</span><span class="v">Marking a record inactive via <code>deletedAt</code>/<code>deletedBy</code> instead of physically removing it, preserving audit history while filtering active reads in the Repository.</span></div>
  <div class="kv"><span class="k">Repository Pattern</span><span class="v">An abstraction layer isolating database queries from business services so core rules can be tested fast on an in-memory <code>Map</code> without a live database.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chapter 2 connects three pillars into one coherent Milestone 2 package: <strong>SDS + CRUD Matrix</strong> (Lesson 2.2), <strong>REST API Contract + Validation + Unified Errors</strong> (Lesson 2.3), and <strong>Mongoose 9 Schema + Partial Unique/ESR Indexes + Repository/Service</strong> (Lesson 2.4).</li>
  <li>A balanced CRUD matrix catches orphan collections, missing creation screens, and accidental hard deletes before a single line of frontend code is written.</li>
  <li>Never trust <code>req.body</code>: whitelist allowed keys in middleware, compute prices/owners/statuses strictly on the server, and route every error (including Express 5 async rejections) through one safe error handler that hides <code>err.stack</code>.</li>
  <li>Pair soft delete (<code>deletedAt</code>) with a Partial Unique Index using <code>deletedAt: { $type: 'null' }</code> so cancelled slots are freed cleanly without losing audit trails.</li>
  <li>Separating <code>app.js</code> from <code>server.js</code> and injecting a Repository into your Service lets your team verify every business rule in-process in milliseconds.</li>
  <li>Next step: solidify Chapter 2 with the 8-question situational <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-6-quiz">Chapter 2 Quiz (Lesson 2.6)</a>, then replace our Chapter 2 demo user header stub with real bcrypt + JWT security in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>.</li>
</ul>

<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Express Official Guide — Error Handling</span><span class="lc-sub">How Express 5 routes synchronous throws and rejected async Promises into your centralized 4-argument error handler.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/migrating-5.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Migrating to Express 5</span><span class="lc-sub">Official summary of Express 5 changes, including native async rejection forwarding and stricter route syntax.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Mongoose Official Documentation</span><span class="lc-sub">Reference for schema strict mode, custom validators, async <code>doc.validate()</code>, <code>select()</code>, <code>lean()</code>, and index definitions.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">MongoDB Official Documentation</span><span class="lc-sub">Authoritative guide to Partial Unique Indexes (<code>$type: 'null'</code>), ESR compound indexes, and <code>explain('executionStats')</code>.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Practical checklist to prevent Mass Assignment, IDOR, excessive data exposure, and error stack leaks in REST APIs.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 2 · Bài 2.5 · Lab &amp; Mốc dự án 2</span>
<h2>Giải cứu bộ SDS và API backend Express 5 / Mongoose 9 lỗi — rồi đóng gói Mốc dự án 2 cho đề tài của chính bạn</h2>
<p class="lead">Học riêng lẻ từng bài về SDS (Software Design Specification — Đặc tả thiết kế phần mềm), hợp đồng REST API (Application Programming Interface — Giao diện lập trình ứng dụng), và schema Mongoose thấy khá dễ — cho tới khi cả nhóm 5 người ghép lại sát ngày demo Iteration 1 và mọi thứ cùng gãy một lúc. Trong bài Lab + Mốc dự án 2 này (ứng với <strong>Buổi 7–18</strong> của FLM, Pha <strong>CONSTRUCTION — Iteration 1</strong>, chuẩn đầu ra <strong>CLO2, CLO3, CLO4, CLO5</strong>, và các câu hỏi kiến tạo <strong>CQ3.2, CQ4.2, CQ4.3</strong>), bạn sẽ trước hết kiểm toán và sửa 14 lỗi thật trong gói backend hỏng bằng Express 5, Mongoose 9 và script kiểm toán Node.js, sau đó đóng gói trọn bộ SDS &amp; API backend Iteration 1 cho đúng đề tài bạn đã đăng ký ở Bài 0.7.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d2-5-lab-a1.webp" alt="Minh hoạ ba trụ cột kiểm toán Chương 2 gồm bản vẽ SDS, lớp khiên hợp đồng REST API và chỉ mục cơ sở dữ liệu MongoDB đi qua cổng kiểm tự động để ra gói Mốc dự án 2 đạt chuẩn"></p>

<h3>1. Bối cảnh thực chiến: 48 giờ trước buổi demo Backend Iteration 1</h3>
<p>Hãy hình dung bạn sắp khai trương một quán ăn đông khách. Trước giờ mở cửa, ba thứ bắt buộc phải khớp nhau từng milimét: bản vẽ bếp chỉ rõ quầy nào đụng vào nguyên liệu nào (SDS &amp; Ma trận CRUD), quyển thực đơn niêm yết giá và luật gọi món rõ ràng để khách không thể tự ghi "0 đồng" lên hoá đơn (Hợp đồng REST API &amp; kiểm tra đầu vào ở server), và kệ kho có đánh số mục lục để đầu bếp không lục tung 500 thùng hàng giờ cao điểm (Schema Mongoose &amp; Index MongoDB). Nếu bản vẽ có một phòng kho không ai bước vào, thực đơn cho khách tự điền giá, còn chốt khoá bàn bị kẹt vĩnh viễn sau một lần huỷ đơn thì đêm khai trương chắc chắn vỡ trận.</p>
<p>Nối thẳng mạch từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Lab 1 (Bài 1.7)</a>, <strong>Nhóm G07</strong> đang xây dựng <strong>CourtBook</strong> — hệ thống đặt sân cầu lông khuôn viên trường theo stack MERN (MongoDB, Express, React, Node.js). Giống hệt Lab 1, CourtBook cố ý <em>không</em> nằm trong 6 đề tài gợi ý của <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a>: nó chỉ cho bạn đủ từng đường đi nước bước mà không phát sẵn bài chép cho đề tài riêng của bạn. Còn 48 giờ nữa tới hạn tự chốt bản demo backend Iteration 1 của nhóm (theo FLM, thiết kế chi tiết, code, tự kiểm và tích hợp nằm ở Buổi 11–16; review Iteration 1 + lập kế hoạch Iteration 2 ở Buổi 17–18; còn lịch chấm <strong>On-going Assessment 1</strong> 20% và hạn nộp cụ thể do giảng viên lớp công bố), Nhóm G07 gửi bạn tệp đặc tả SDS, model Mongoose đặt sân và app Express 5. Các bạn ấy tự tin "chạy ngon trên Postman rồi!". Nhiệm vụ của bạn là chạy bộ kiểm toán 3 trụ cột tổng hợp trọn bộ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>, bóc trần đủ 14 lỗi ẩn, vá sạch từng lỗi, rồi áp đúng kỷ luật đó vào dự án bạn đã đăng ký.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trụ cột 1 · Bài 2.2</span> <span class="lz-t">SDS, CRUD &amp; Phân lớp</span> <span class="lz-d">0 collection (bộ sưu tập dữ liệu) mồ côi, mọi collection đều có đường Tạo + Đọc, collection xoá mềm có <code>D = 0</code>, và tên tệp chữ thường sống sót trên Linux/CI.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 2 · Bài 2.3</span> <span class="lz-t">Hợp đồng REST &amp; Lá chắn</span> <span class="lz-d">URL số nhiều có phiên bản (<code>/api/v1/bookings</code>), đúng mã HTTP (<code>201/400/401/403/404/409/422/500</code>), whitelist (danh sách trắng) chống Mass Assignment, một khuôn lỗi không rò stack trace.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 3 · Bài 2.4</span> <span class="lz-t">Mongoose 9 &amp; Repository</span> <span class="lz-d"><code>strict: 'throw'</code>, kiểm tra ngày lịch thật, Partial Unique Index (chỉ mục duy nhất từng phần) dùng <code>deletedAt: { $type: 'null' }</code>, truy vấn an toàn (<code>select/lean/stable sort</code>), và tách tầng Service/Repository.</span></div>
</div>

<p>Nếu cần ôn nhanh cú pháp nền trước khi làm Lab, xem lại bài tổng quan <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Bài 2.1</a> hoặc kiến thức nền ở môn <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302 (Node.js, Express &amp; MongoDB)</a>. Muốn đào sâu hơn nữa sau WDP301, học tiếp <a href="/courses/nodejs/learn?lessonSlug=nodejs-moc-6">Node.js Mốc 6 (Hợp đồng REST)</a> và <a href="/courses/mongodb/learn?lessonSlug=mgo-moc-4">MongoDB Mốc 4 (Index có bằng chứng explain)</a>.</p>

<h3>2. Yêu cầu bài Lab: 6 việc cần hoàn thành cho Nhóm G07</h3>
<p>Trước khi xem lời giải tham khảo ở cuối bài, hãy tự làm trọn 6 yêu cầu đánh số sau trên máy bạn (Node.js 22 LTS + Express 5 + Mongoose 9):</p>
<ol>
  <li><strong>Làm sạch SDS &amp; Ma trận CRUD (Bài 2.2):</strong> Bỏ collection mồ côi <code>audit_logs_old</code>, bổ sung thao tác Tạo (<code>C</code>) còn thiếu cho <code>courts</code> ở màn quản trị <code>SCR-05</code>, đổi thao tác xoá cứng (<code>D</code>) trên <code>bookings</code> ở <code>SCR-04</code> thành cập nhật xoá mềm (<code>U</code>), và đổi tên <code>BookingRoute.js</code> sang chữ thường <code>booking.routes.js</code> để tránh lỗi phân biệt hoa/thường trên Linux/GitLab CI.</li>
  <li><strong>Gia cố Schema Mongoose 9 &amp; Partial Unique Index (Bài 2.4):</strong> Bật <code>timestamps: true</code> và <code>strict: 'throw'</code>, thêm custom validator (hàm kiểm hợp lệ tuỳ chỉnh) chặn ngày ảo kiểu <code>2026-02-30</code>, siết <code>enum</code> cho <code>status</code> cùng luật bắt buộc <code>cancelReason</code> khi huỷ, và thay index unique thường trên <code>(courtId, date, slotStart)</code> bằng <strong>Partial Unique Index</strong> lọc <code>status: { $in: ['PENDING', 'CONFIRMED'] }</code> kết hợp <code>deletedAt: { $type: 'null' }</code>, kèm compound index (chỉ mục phức hợp) theo luật ESR cho phân trang cursor.</li>
  <li><strong>Sửa hàm dựng truy vấn đọc an toàn (Bài 2.4):</strong> Đảm bảo truy vấn danh sách luôn lọc <code>deletedAt: null</code>, chỉ chọn đúng trường cần trả bằng <code>.select(...)</code>, sắp xếp ổn định có khoá phá hoà <code>{ createdAt: -1, _id: -1 }</code>, giới hạn <code>limit</code> (&le; 50) kết hợp mẹo <code>limit + 1</code>, và gọi <code>.lean()</code>.</li>
  <li><strong>Tách sạch Route, Middleware Validate, Service &amp; Repository (Bài 2.2–2.4):</strong> Thay thế "Fat Controller" (controller ôm hết việc) trong <code>app.loi.mjs</code> bằng nhóm endpoint số nhiều có phiên bản <code>/api/v1/bookings</code>, chỉ whitelist 3 trường <code>{ courtId, date, slotStart }</code> khi tạo đơn (còn <code>feeVnd</code>, <code>playerId</code>, <code>status</code> bắt buộc tính ở server), và cô lập luật nghiệp vụ thuần trong <code>booking.service.mjs</code> nhận cổng Repository tiêm từ ngoài vào.</li>
  <li><strong>Thực thi đủ 3 luật nghiệp vụ CourtBook + một error handler tập trung (Bài 2.3):</strong> Trả <code>201 Created</code> khi đặt sân thành công, <code>409 SLOT_ALREADY_BOOKED</code> khi trùng khung giờ (<code>BR-01</code>), <code>409 DAILY_BOOKING_LIMIT</code> khi đặt đơn thứ 3 trong cùng ngày (<code>BR-02</code>), <code>403 FORBIDDEN_OWNER</code> khi người khác cố huỷ hộ (<code>BR-03</code> chống IDOR — Insecure Direct Object Reference, lỗi truy cập trái phép đối tượng qua ID), <code>409 CANCEL_TOO_LATE</code> khi huỷ trễ dưới 2 giờ, và chứng minh khung giờ sau khi huỷ mềm cho phép người khác đặt lại ngay với <code>201</code>. Mọi lỗi (kể cả Promise bị reject trong hàm <code>async</code> ở Express 5) đều đi qua một error handler tập trung trả đúng khuôn <code>{ success: false, error: { code, message, details } }</code>, tuyệt đối không rò <code>stack</code>.</li>
  <li><strong>Kiểm chứng bằng bộ kiểm toán tự động 3 trụ cột:</strong> Chạy bộ kiểm toán tới khi in ra <code>Tong so loi nang: 0</code> và <code>KET QUA: DAT (PASS — san sang nop Moc 2)</code>, rồi chạy kiểm tra trọn 10 tình huống API đầu-cuối.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Chạy trên Postman của em ngon rồi!" mà không có hợp đồng hay chốt bảo vệ schema.</strong> Rất nhiều nhóm WDP301 ăn mừng ngay khi thấy <code>POST /api/createBooking</code> lưu được JSON và trả <code>200 OK</code> trên Postman. Tới buổi review Iteration 1, giảng viên sửa body gửi <code>{ "feeVnd": 0, "status": "CONFIRMED" }</code> hoặc <code>date: "2026-02-30"</code>, huỷ một đơn rồi đặt lại đúng khung giờ đó, hoặc làm nổ lỗi 500 lộ nguyên đường dẫn thư mục máy chủ. Một backend Iteration 1 đạt chuẩn được chấm ở cách nó xử lý <em>dữ liệu sai, tấn công cố ý và ca biên</em> — không chỉ ở một cú bấm đúng kịch bản.</p></div>

<h3>3. Mã khởi đầu &amp; chạy bộ kiểm toán thấy 14 lỗi đỏ ngay trên máy</h3>
<p>Tạo thư mục làm việc trên máy bạn (ví dụ <code>lab2-courtbook/</code>), khởi tạo dự án ES Modules bằng <code>npm init -y</code>, thêm <code>"type": "module"</code> vào <code>package.json</code>, rồi cài hai gói backend dùng xuyên Chương 2: <code>npm install express mongoose</code>. Lưu ý: bộ kiểm toán chạy app Express 5 <strong>trong tiến trình</strong> (in-process) nhờ tiện ích <code>goi-app.mjs</code> của khoá học (không cần mở cổng — chạy cực nhanh và ổn định), còn trên máy cá nhân bạn VẪN chạy được <code>node server.mjs</code> rồi gọi bằng Postman hoặc <code>curl</code> — mã trạng thái HTTP và JSON trả về giống hệt nhau.</p>

<p><strong>Tệp khởi đầu 1 — <code>sds-courtbook-loi.json</code></strong> (Đặc tả SDS &amp; ma trận CRUD còn lỗi của Nhóm G07):</p>
<pre><code class="language-json">{
  "project": {
    "code": "G07",
    "name": "CourtBook — He thong Dat san Cau long Khuon vien Truong",
    "iteration": "Iteration 1 (B7-B18)"
  },
  "collections": [
    { "name": "users", "purpose": "Tai khoan nguoi choi, nhan vien va quan tri" },
    { "name": "courts", "purpose": "Danh muc san cau long va gia theo gio" },
    { "name": "bookings", "purpose": "Don dat khung gio san cua nguoi choi" },
    { "name": "audit_logs_old", "purpose": "Bang ghi nhat ky cu khong con dung" }
  ],
  "screens": [
    { "id": "SCR-01", "name": "Trang chu &amp; Lich san trong", "operations": { "courts": ["R"], "bookings": ["R"] } },
    { "id": "SCR-02", "name": "Dang nhap / Dang ky", "operations": { "users": ["C", "R"] } },
    { "id": "SCR-03", "name": "Dat san theo khung gio", "operations": { "courts": ["R"], "bookings": ["C", "R"] } },
    { "id": "SCR-04", "name": "Lich dat cua toi &amp; Huy lich", "operations": { "bookings": ["R", "D"] } },
    { "id": "SCR-05", "name": "Quan tri danh muc san", "operations": { "courts": ["R", "U"] } }
  ],
  "softDeleteCollections": ["bookings"],
  "routeFiles": [
    "server/src/routes/BookingRoute.js",
    "server/src/controllers/booking.controller.js",
    "server/src/services/booking.service.js",
    "server/src/repositories/booking.repository.js",
    "server/src/models/booking.model.js"
  ]
}</code></pre>

<p><strong>Tệp khởi đầu 2 — <code>booking.model.loi.mjs</code></strong> (Schema Mongoose 9 &amp; hàm truy vấn thiếu strict mode, thiếu kiểm ngày thật, thiếu Partial Unique Index và thiếu chốt an toàn khi đọc):</p>
<pre><code class="language-javascript"><span class="tok-comment">// booking.model.loi.mjs — Schema Mongoose 9 va truy van con loi cua Nhom G07</span>
import mongoose from 'mongoose';

export const bookingSchemaLoi = new mongoose.Schema({
  courtId: { type: mongoose.Schema.Types.ObjectId, required: true },
  playerId: { type: mongoose.Schema.Types.ObjectId, required: true },
  date: { type: String, required: true },
  slotStart: { type: String, required: true },
  feeVnd: { type: Number, required: true },
  status: { type: String, default: 'PENDING' },
  cancelReason: { type: String, default: null },
  deletedAt: { type: Date, default: null },
});

<span class="tok-comment">// LOI 1: Index unique thuong khoa vinh vien khung gio sau khi don bi huy / xoa mem!</span>
bookingSchemaLoi.index({ courtId: 1, date: 1, slotStart: 1 }, { unique: true });

export const BookingModelLoi =
  mongoose.models.BookingLoi || mongoose.model('BookingLoi', bookingSchemaLoi);

<span class="tok-comment">// LOI 2: Truy van quen deletedAt: null, quen .select(), quen .lean(), va thieu _id pha hoa khi sort!</span>
export function buildBookingListQueryLoi({ playerId, limit = 10 }) {
  return BookingModelLoi.find({ playerId })
    .sort({ createdAt: -1 })
    .limit(limit);
}</code></pre>

<p><strong>Tệp khởi đầu 3 — <code>app.loi.mjs</code></strong> (Backend Express 5 kiểu "Fat Controller" dùng URL động từ, trả 200 cho lỗi, hở Mass Assignment, hở IDOR và rò stack trace):</p>
<pre><code class="language-javascript"><span class="tok-comment">// app.loi.mjs — Backend Express 5 khoi dau con loi cua Nhom G07</span>
import express from 'express';

export function createBrokenApp() {
  const app = express();
  app.use(express.json());

  const bookings = [];

  <span class="tok-comment">// LOI: URL dong tu, thieu /api/v1, Fat Controller, tin thang req.body (Mass Assignment), tra 200, bo qua BR-01/BR-02</span>
  app.post('/api/createBooking', (req, res) =&gt; {
    if (!req.body.courtId) {
      return res.status(200).json({ msg: 'Missing courtId' });
    }
    const created = { _id: String(bookings.length + 1), ...req.body };
    bookings.push(created);
    return res.status(200).json(created);
  });

  <span class="tok-comment">// LOI: Xoa cung phan tu, khong kiem quyen so huu (IDOR), bo qua moc 2 gio</span>
  app.delete('/api/deleteBooking/:id', (req, res) =&gt; {
    const idx = bookings.findIndex((b) =&gt; b._id === req.params.id);
    if (idx === -1) return res.status(200).json({ error: 'Not found' });
    bookings.splice(idx, 1);
    return res.status(200).json({ deleted: true });
  });

  app.get('/api/v1/health-crash-test', async () =&gt; {
    throw new Error('DB_PASSWORD_LEAK_SIMULATED');
  });

  <span class="tok-comment">// LOI: Ro truc tiep err.stack ra client</span>
  app.use((err, _req, res, _next) =&gt; {
    res.status(500).json({ message: err.message, stack: err.stack });
  });

  return app;
}</code></pre>

<p><strong>Tệp khởi đầu 4 — <code>01-kiem-toan-ban-loi.mjs</code></strong> (gọi <code>chapter2-auditor.mjs</code> kiểm cả 3 trụ cột — Ma trận CRUD SDS, gửi request thật vào Express 5 qua <code>goi-app.mjs</code>, và soi Mongoose 9 bằng <code>await doc.validate()</code> + <code>schema.indexes()</code> + <code>Query#getFilter()/getOptions()</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-kiem-toan-ban-loi.mjs — Chay bo kiem toan 3 tru cot Chuong 2 tren ban khoi dau con loi</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BookingModelLoi, buildBookingListQueryLoi } from './booking.model.loi.mjs';
import { createBrokenApp } from './app.loi.mjs';
import { auditChapter2, printChapter2Audit } from './chapter2-auditor.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sds = JSON.parse(fs.readFileSync(path.join(__dirname, 'sds-courtbook-loi.json'), 'utf8'));

const app = createBrokenApp();
const result = await auditChapter2({
  sds,
  BookingModel: BookingModelLoi,
  buildListQuery: buildBookingListQueryLoi,
  app,
  createUrl: '/api/createBooking',
  crashUrl: '/api/v1/health-crash-test',
});

printChapter2Audit('KIEM TOAN CHUONG 2 — BAN KHOI DAU (CON LOI)', sds, result);</code></pre>

<p>Output chạy thật khi gõ <code>node chay/wdp301-d2-5-lab/01-kiem-toan-ban-loi.mjs</code> — toàn bộ 14 lỗi của Bài 2.2, 2.3 và 2.4 hiện đỏ rực:</p>
<div class="out">=== KIEM TOAN CHUONG 2 — BAN KHOI DAU (CON LOI) ===
Du an: G07 — CourtBook — He thong Dat san Cau long Khuon vien Truong | Iteration 1 (B7-B18)
Tong so loi nang: 14

--- DANH SACH LOI NANG CAN SUA ---
  1. [FAIL] [2.2-NO-CREATE] Collection "courts" co C=0 trong ma tran CRUD (thieu man hinh tao hoac seed ro rang).
  2. [FAIL] [2.2-HARD-DELETE] Collection "bookings" thuoc nhom soft-delete nhung ma tran CRUD van cho D=1 (phai chuyen sang U).
  3. [FAIL] [2.2-ORPHAN-COL] Collection "audit_logs_old" khai bao trong SDS nhung KHONG co man hinh nao dung (C=R=U=D=0).
  4. [FAIL] [2.2-NAMING] Ten tep "server/src/routes/BookingRoute.js" sai quy uoc chu thuong/gach-ngang (de loi case-sensitive tren Linux/CI).
  5. [FAIL] [2.3-URL-VERB] Endpoint tao don "/api/createBooking" khong dung chuan REST so nhieu + version (/api/v1/bookings).
  6. [FAIL] [2.3-STATUS-CREATE] POST /api/createBooking hop le tra HTTP 200 (yeu cau 201 + { success: true, data }).
  7. [FAIL] [2.3-ERROR-ENVELOPE] Dinh dang loi chua thong nhat hoac ro stack trace (badInput=200, crash=500, hasStack=true).
  8. [FAIL] [2.3-MASS-ASSIGN] Lo hong Mass Assignment: API chap nhan truong cam (status/feeVnd/playerId) tu client (HTTP 200).
  9. [FAIL] [2.3-BR01-CONFLICT] Dat trung khung gio (BR-01) tra HTTP 200 (yeu cau 409 SLOT_ALREADY_BOOKED).
  10. [FAIL] [2.3-BR02-QUOTA] Dat don thu 3 trong cung ngay (BR-02) tra HTTP 200 (yeu cau 409 DAILY_BOOKING_LIMIT).
  11. [FAIL] [2.4-SCHEMA-STRICT] Schema Mongoose 9 thieu strict='throw', timestamps:true, hoac khong chan ngay ao 2026-02-30 / enum sai.
  12. [FAIL] [2.4-UNIQUE-SOFTDELETE] Index (courtId, date, slotStart) chua dung Partial Unique Index (status $in PENDING/CONFIRMED + deletedAt $type:'null') — huy don se khoa vinh vien khung gio!
  13. [FAIL] [2.4-QUERY-OPT] Truy van danh sach thieu chot an toan: deletedAt=false, stableSort=false, select=false, lean=false.
  14. [FAIL] [2.4-SOFT-DELETE-REBOOK] Khong the kiem luong huy mem + dat lai vi khong tao duoc don ban dau.

--- MA TRAN MAN HINH x COLLECTION x CRUD (CQ4.2) ---
Man hinh | users       | courts      | bookings    | audit_logs_old
---------+-------------+-------------+-------------+---------------
SCR-01   | -           | R           | R           | -
SCR-02   | C/R         | -           | -           | -
SCR-03   | -           | R           | C/R         | -
SCR-04   | -           | -           | R/D         | -
SCR-05   | -           | R/U         | -           | -
---------+-------------+-------------+-------------+---------------
TONG     | C1 R1 U0 D0 | C0 R3 U1 D0 | C1 R3 U0 D1 | C0 R0 U0 D0

--- CHI MUC MONGOOSE DA KHAI BAO ---
  1. (unnamed) | keys={"courtId":1,"date":1,"slotStart":1} | unique=true | partial=false

KET QUA: KHONG DAT (FAIL — phai sua het loi nang truoc khi nop Moc 2)</div>

<div class="callout danger"><p><strong>Góc nhìn kẻ xấu — Một người cố tình phá sẽ đánh sập API khởi đầu của Nhóm G07 trong 30 giây ra sao?</strong></p><ul><li><strong>Mass Assignment (Gán hàng loạt trái phép — lỗi #8):</strong> Vì <code>app.loi.mjs</code> trải thẳng <code>...req.body</code> vào bản ghi lưu trữ, bất kỳ sinh viên nào mở DevTools đều gửi được <code>{ "courtId": "...", "date": "2026-10-12", "slotStart": "18:00", "feeVnd": 0, "status": "CONFIRMED", "playerId": "victimId" }</code> — đặt sân giờ vàng miễn phí dưới tên người khác. <em>Cách phòng:</em> Lọc whitelist đầu vào ngay tại middleware (<code>req.validatedBody</code>) và luôn tính <code>feeVnd</code>, gán <code>playerId</code>, <code>status</code> hoàn toàn ở server.</li><li><strong>IDOR / Broken Object Level Authorization (lỗi #14):</strong> <code>DELETE /api/deleteBooking/:id</code> không kiểm tra người gọi có phải chủ đơn không, khiến đối thủ có thể xoá sạch lịch đặt của nhóm khác ngay trước giải đấu. <em>Cách phòng:</em> Kiểm tra <code>existing.playerId === currentUser.id</code> (hoặc <code>Admin</code>) trong tầng Service và trả <code>403 FORBIDDEN_OWNER</code>.</li><li><strong>Giả mạo vai trò qua header (thử tự phá ngay trên stub Chương 2!):</strong> Ngay cả sau khi vá IDOR trong <code>booking.service.mjs</code>, hàm stub <code>attachDemoUser</code> của Lab Chương 2 vẫn đọc header <code>x-demo-role</code> từ client — hãy thử gửi kèm <code>x-demo-role: Admin</code> tới <code>PATCH /api/v1/bookings/:id/cancel</code> để thấy nó vượt qua kiểm tra <code>existing.playerId !== currentUser.id</code> dễ dàng ra sao! <em>Cách phòng:</em> Tuyệt đối không tin header danh tính/vai trò do client tự khai; sang <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a> bạn bắt buộc thay stub này bằng JWT có chữ ký số được server xác thực.</li><li><strong>Lộ Stack Trace (dấu vết ngăn xếp lỗi — lỗi #7):</strong> Trả <code>{ message: err.message, stack: err.stack }</code> ở lỗi 500 chẳng khác nào đưa kẻ tấn công chuỗi thông báo lỗi nội bộ, phiên bản thư viện và đường dẫn thư mục máy chủ. <em>Cách phòng:</em> Ghi log chi tiết trên server, còn phản hồi ra client chỉ trả mã <code>500 INTERNAL_SERVER_ERROR</code> trung tính.</li><li><strong>NoSQL Operator Injection (chèn toán tử truy vấn NoSQL):</strong> Nếu route chuyển thẳng object JSON chưa kiểm kiểu như <code>{ "courtId": { "$ne": "" } }</code> xuống truy vấn Mongoose, kẻ xấu có thể vượt điều kiện so sánh bằng. <em>Cách phòng:</em> Bắt buộc kiểm tra kiểu <code>typeof === 'string'</code> + <code>mongoose.isValidObjectId()</code> ở middleware và bật <code>strict: 'throw'</code> trong schema.</li></ul></div>

<h3>4. Gợi ý theo 3 bậc — chỉ đọc bậc sau khi bị kẹt</h3>
<p>Tự tay sửa 14 lỗi trước. Kẹt ở đâu hãy đọc từng bậc từ trên xuống, đừng vội kéo ngay tới lời giải:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v">Sửa từ gốc theo đúng 3 trụ cột: trước hết làm ma trận CRUD trong SDS sạch về mặt logic (0 collection mồ côi, không có <code>C=0</code>, không có <code>D</code> trên bảng xoá mềm, tên tệp chữ thường); kế tiếp khoá chặt schema Mongoose 9 và hàm dựng truy vấn; cuối cùng nối đường ống Express 5 <code>route &rarr; middleware whitelist &rarr; service &rarr; repository &rarr; error handler</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Khoanh vùng bẫy</span><span class="lz-v">Có hai bẫy MongoDB/Mongoose rất dễ trượt nếu làm vội: (a) MongoDB cấm viết <code>{ deletedAt: null }</code> trong <code>partialFilterExpression</code> — phải viết <code>deletedAt: { $type: 'null' }</code> cùng <code>status: { $in: ['PENDING', 'CONFIRMED'] }</code> (lưu ý: toán tử <code>$in</code> trong partial index chỉ hỗ trợ từ <strong>MongoDB &ge; 6.0</strong> với FCV &ge; 6.0 — MongoDB Atlas hiện tại đáp ứng; nếu chạy bản cũ hơn, hãy dùng cờ boolean <code>isActive: true</code> hoặc điều kiện bằng <code>status: 'PENDING'</code> kèm chỉ mục riêng); (b) regex <code>/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/</code> vẫn cho lọt ngày ảo <code>2026-02-30</code>, nên cần kiểm tra vòng khứ hồi năm/tháng/ngày qua <code>Date.UTC(y, m - 1, d)</code> trong custom validator.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Gần lời giải</span><span class="lz-v">Trong <code>app.chuan.mjs</code>, gắn router vào <code>/api/v1/bookings</code> với <code>POST /</code> (<code>201</code>), <code>GET /me</code> (<code>200</code> + phân trang cursor dùng mẹo <code>limit + 1</code> và <code>base64url</code>), cùng <code>PATCH /:id/cancel</code> (<code>200</code> + xoá mềm gán <code>status='CANCELLED'</code> và <code>deletedAt</code>). Giữ <code>createBookingService(repo)</code> hoàn toàn sạch bóng <code>req/res</code> của Express để cùng bộ luật chạy được trên cả repository bộ nhớ <code>Map</code> lẫn adapter Mongoose thật.</span></div>
</div>

<h3>5. Rubric chấm điểm (thang 10) — tự chấm như giảng viên</h3>
<p>Chấm thẳng tay bài Lab và Mốc dự án 2 của chính bạn theo bảng 5 tiêu chí (tổng 10,0 điểm) trước khi nộp:</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Đạt tối đa</th><th>Đạt một phần</th><th>Chưa đạt (0 điểm)</th></tr>
</thead>
<tbody>
<tr><td><strong>1. SDS, Ma trận CRUD &amp; Quy ước tên (Bài 2.2)</strong></td><td>2,0</td><td>0 collection mồ côi, mọi collection có <code>C &ge; 1</code> &amp; <code>R &ge; 1</code>, collection xoá mềm có <code>D = 0</code>, cây thư mục phân lớp + tên tệp chữ thường sạch.</td><td>Ma trận CRUD cân đối, nhưng còn 1 lỗi đặt tên nhỏ hoặc thiếu mô tả Sequence/Class.</td><td>Còn collection mồ côi, cho xoá cứng dữ liệu giao dịch, hoặc SDS không khớp UI.</td></tr>
<tr><td><strong>2. Hợp đồng REST API &amp; Validate (Bài 2.3)</strong></td><td>2,5</td><td>URL số nhiều có phiên bản (<code>/api/v1/...</code>), đúng mã HTTP (<code>201/400/401/403/404/409/413/422/500</code>), whitelist chặn Mass Assignment, một khuôn lỗi thống nhất, 0 rò stack trace.</td><td>URL REST và khuôn lỗi đúng, nhưng lệch 1 mã trạng thái (vd trả <code>200</code> khi tạo mới hoặc <code>400</code> thay vì <code>409</code>).</td><td>URL động từ, lưu thẳng <code>req.body</code>, hoặc trả <code>err.stack</code> khi gặp 500.</td></tr>
<tr><td><strong>3. Schema Mongoose 9, Index &amp; Truy vấn an toàn (Bài 2.4)</strong></td><td>2,5</td><td><code>strict: 'throw'</code>, <code>timestamps: true</code>, validator ngày thật/enum, Partial Unique Index (<code>deletedAt: { $type: 'null' }</code>), ESR cursor index, truy vấn đủ <code>deletedAt: null</code> + <code>select()</code> + <code>lean()</code> + <code>_id</code> phá hoà.</td><td>Schema &amp; validator ổn, nhưng thiếu <code>.lean()</code> hoặc thiếu khoá phá hoà khi phân trang.</td><td>Dùng unique index thường làm kẹt xoá mềm, hoặc không giải thích được index.</td></tr>
<tr><td><strong>4. Kiến trúc phân lớp &amp; Luật nghiệp vụ (CLO2/3)</strong></td><td>2,0</td><td>Tách sạch Route &rarr; Middleware &rarr; Controller &rarr; Service &rarr; Repository; đủ luật lõi (<code>BR-01</code>, <code>BR-02</code>, <code>BR-03</code> chống IDOR + huỷ mềm + đặt lại) kiểm được trong tiến trình không cần DB.</td><td>Luật chạy đúng, nhưng logic nghiệp vụ vẫn trộn trong route handler của Express.</td><td>Fat Controller nhồi HTTP, validate, luật nghiệp vụ và truy vấn DB vào chung một hàm.</td></tr>
<tr><td><strong>5. Bằng chứng kiểm toán &amp; Sẵn sàng hỏi đáp CQ (CLO5)</strong></td><td>1,0</td><td>Bộ kiểm toán in <code>0 lỗi / DAT</code>, kịch bản 10 bước API xanh toàn bộ, cộng câu trả lời sắc nét cho CQ3.2, CQ4.2, CQ4.3.</td><td>Bộ kiểm toán pass, nhưng không giải thích được vì sao chọn index hoặc mã trạng thái đó.</td><td>Không có bằng chứng chạy thật hoặc dán mã chưa chạy vào SDS.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ghép <code>{ unique: true }</code> thường với xoá mềm (hoặc viết <code>deletedAt: null</code> trong <code>partialFilterExpression</code>).</strong> Hai lỗi chí mạng hay đi liền nhau trong đồ án sinh viên: thứ nhất, đặt unique index thường trên <code>(courtId, date, slotStart)</code> khiến ngay khi Player A huỷ mềm đơn 18:00, bản ghi đã huỷ vẫn nằm trong MongoDB và <em>khoá chết không cho Player B đặt lại khung giờ 18:00 mãi mãi</em>. Thứ hai, khi sửa sang <code>partialFilterExpression: { deletedAt: null }</code>, MongoDB sẽ từ chối tạo index vì không cho so sánh bằng <code>null</code> trong biểu thức lọc từng phần — bạn phải viết <code>deletedAt: { $type: 'null' }</code> (hoặc dùng cờ boolean <code>isDeleted: false</code>). Ngoài ra, hãy chú ý điều kiện phiên bản: dùng <code>$in</code> trong <code>partialFilterExpression</code> (<code>status: { $in: ['PENDING', 'CONFIRMED'] }</code>) yêu cầu <strong>MongoDB &ge; 6.0</strong> (FCV &ge; 6.0 — MongoDB Atlas hiện tại đáp ứng). Nếu môi trường chạy MongoDB bản cũ hơn, bạn không dùng được <code>$in</code> mà cần lọc theo cờ boolean <code>isActive: true</code> (cập nhật theo trạng thái hoạt động/huỷ) hoặc dùng điều kiện bằng <code>status: 'PENDING'</code> kèm chỉ mục riêng. Hãy luôn kiểm thử tạo index trên MongoDB Atlas hoặc MongoDB cục bộ sớm ngay trong Iteration 1!</p></div>

<h3>6. 🛠 Mốc dự án 2: Đóng gói SDS &amp; API backend Iteration 1 cho đề tài của chính bạn</h3>
<p>Bây giờ hãy xoay trọn bộ kỷ luật 3 trụ cột vừa luyện sang đúng <strong>đề tài đồ án bạn đã đăng ký ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a></strong> (kế thừa trực tiếp Bộ hồ sơ khởi tạo ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Mốc dự án 1</a>). Bảng dưới đây ánh xạ cụ thể Mốc dự án 2 cho trọn 6 đề tài gợi ý và Ô tự chọn thứ 7:</p>

<table>
<thead>
<tr><th>#</th><th>Đề tài bạn đã đăng ký (Bài 0.7)</th><th>Collection lõi &amp; Luật xoá mềm (Bài 2.2)</th><th>Partial Unique / ESR Index then chốt (Bài 2.4)</th><th>Endpoint REST API v1 Iteration 1 (Bài 2.3)</th></tr>
</thead>
<tbody>
<tr><td><strong>1</strong></td><td><strong>Đặt lịch phòng khám (ClinicBook)</strong> <em>(mẫu bài dạy)</em></td><td><code>users</code>, <code>specialties</code>, <code>doctors</code>, <code>doctor_schedules</code>, <code>appointments</code> (<code>D = 0</code> trên <code>appointments</code>)</td><td>Partial unique trên <code>(doctorId, date, slotStart)</code> với <code>status $in ['PENDING','CONFIRMED']</code> &amp; <code>deletedAt $type:'null'</code></td><td><code>POST /api/v1/appointments</code> (<code>201/409/422</code>), <code>GET /api/v1/appointments/me</code> (cursor), <code>PATCH /api/v1/appointments/:id/cancel</code> (<code>200/403/409</code>)</td></tr>
<tr><td><strong>2</strong></td><td><strong>Hệ thống bán vé sự kiện</strong></td><td><code>users</code>, <code>events</code>, <code>ticket_types</code>, <code>orders</code> (<code>D = 0</code> trên <code>orders</code>)</td><td>Unique <code>(eventId, seatCode)</code> partial cho đơn hoạt động + ESR <code>(buyerId, deletedAt, createdAt: -1, _id: -1)</code></td><td><code>GET /api/v1/events</code>, <code>POST /api/v1/orders</code> (trừ tồn kho nguyên tử, <code>409 SOLD_OUT</code>), <code>PATCH /api/v1/orders/:id/cancel</code></td></tr>
<tr><td><strong>3</strong></td><td><strong>Đặt phòng Homestay</strong></td><td><code>users</code>, <code>listings</code>, <code>reservations</code> (<code>D = 0</code> trên <code>reservations</code>)</td><td>ESR phức hợp <code>(listingId, status, deletedAt, checkIn, checkOut)</code> + cursor lịch sử khách thuê</td><td><code>GET /api/v1/listings</code>, <code>POST /api/v1/reservations</code> (chặn trùng ngày <code>409 DATE_OVERLAP</code>), <code>PATCH /api/v1/reservations/:id/cancel</code></td></tr>
<tr><td><strong>4</strong></td><td><strong>Helpdesk / Quản lý Ticket nội bộ</strong></td><td><code>users</code>, <code>categories</code>, <code>tickets</code>, <code>ticket_logs</code> (chỉ nối thêm log, <code>D = 0</code>)</td><td>ESR <code>(assigneeId, status, deletedAt, createdAt: -1, _id: -1)</code> + index hạn SLA</td><td><code>POST /api/v1/tickets</code>, <code>GET /api/v1/tickets</code> (cursor), <code>PATCH /api/v1/tickets/:id/status</code> (máy trạng thái chặt <code>409</code>)</td></tr>
<tr><td><strong>5</strong></td><td><strong>Cửa hàng Thương mại điện tử mini</strong></td><td><code>users</code>, <code>products</code>, <code>orders</code> (<code>D = 0</code> trên <code>orders</code>; chụp giá món tại thời điểm mua!)</td><td>Unique <code>sku</code> trên <code>products</code> + ESR <code>(buyerId, deletedAt, createdAt: -1, _id: -1)</code> trên <code>orders</code></td><td><code>GET /api/v1/products</code>, <code>POST /api/v1/orders</code> (server tự tính tổng tiền, <code>409 OUT_OF_STOCK</code>), <code>PATCH /api/v1/orders/:id/cancel</code></td></tr>
<tr><td><strong>6</strong></td><td><strong>Nền tảng học trực tuyến &amp; Quiz mini</strong></td><td><code>users</code>, <code>courses</code>, <code>quizzes</code>, <code>attempts</code> (<code>D = 0</code> trên <code>attempts</code>)</td><td>Unique <code>(learnerId, quizId, attemptNumber)</code> + ESR <code>(learnerId, quizId, createdAt: -1, _id: -1)</code></td><td><code>POST /api/v1/quizzes/:id/attempts</code> (<code>409 MAX_ATTEMPTS</code>), <code>POST /api/v1/attempts/:id/submit</code> (chấm điểm ở server), <code>GET /api/v1/attempts/me</code></td></tr>
<tr><td><strong>7</strong></td><td><strong>Đề tài tự chọn</strong></td><td>3–5 collection suy thẳng từ danh sách màn hình Mốc 1; <code>D = 0</code> cho collection giao dịch chính</td><td>Ít nhất 1 Partial Unique / ràng buộc nghiệp vụ + 1 ESR cursor index</td><td>Trọn bộ CRUD <code>/api/v1/&lt;tài-nguyên&gt;</code> + endpoint chuyển trạng thái chứng minh luật lõi <code>BR-01</code></td></tr>
</tbody>
</table>

<p>Mọi request đi vào backend Iteration 1 của bạn cần chạy xuyên qua đường ống 6 tầng gọn gàng này (CLO2 &amp; CQ4.3):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Routes</span><span class="lz-v"><code>server/src/routes/*.routes.js</code> — ánh xạ <code>/api/v1/&lt;tài-nguyên&gt;</code> + động từ HTTP tới middleware và controller; không đặt logic nghiệp vụ.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Middlewares</span><span class="lz-v"><code>express.json({ limit: '16kb' })</code>, lớp gác danh tính (stub header minh hoạ ở Ch2 &rarr; JWT thật ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>), và middleware whitelist chặn Mass Assignment &amp; toán tử NoSQL.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Controllers</span><span class="lz-v"><code>server/src/controllers/*.controller.js</code> — chỉ đọc <code>req.validatedBody</code>/<code>req.params</code>/<code>req.user</code>, gọi <code>await service...</code>, rồi trả <code>res.status(...).json({ success: true, data })</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Services</span><span class="lz-v"><code>server/src/services/*.service.js</code> — chứa luật nghiệp vụ thuần (<code>BR-01</code>, <code>BR-02</code>, <code>BR-03</code>, mã hoá/giải mã cursor), ném <code>AppError</code> có mã rõ; test được không cần MongoDB.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Repositories</span><span class="lz-v"><code>server/src/repositories/*.repository.js</code> — cô lập truy vấn Mongoose (mặc định lọc <code>deletedAt: null</code>, chọn trường <code>.select()</code>, gọi <code>.lean()</code>) sau một giao diện đổi được sang <code>Map</code> bộ nhớ khi chạy unit test.</span></div>
  <div class="lz-layer"><span class="lz-k">6. Models &amp; Error Handler</span><span class="lz-v"><code>server/src/models/*.model.js</code> (Mongoose 9 <code>strict: 'throw'</code>, custom validator, Partial Unique &amp; ESR index) + đúng một error handler tập trung ở cuối <code>app.js</code>.</span></div>
</div>

<p>Mỗi sản phẩm của Mốc dự án 2 cần nằm đúng chỗ nào để giảng viên và đồng đội Frontend soi ra trong 2 phút?</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">OneDrive <code>02_SDS/</code> — Tài liệu SDS v1.0</div><div class="lz-nsub">Khung tham khảo (bài không kiểm được bố cục SDS chính thức của trường — hãy đối chiếu và chuyển sang đúng mẫu giảng viên lớp phát): Sơ đồ kiến trúc phân lớp, ánh xạ UI &rarr; Thực thể, Từ điển dữ liệu (đủ collection &amp; index), Ma trận CRUD (CQ4.2), đặc tả Sequence + Class/Module cho Use Case lõi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">GitLab <code>docs/api-contract.md</code></div><div class="lz-nsub">Bảng endpoint <code>/api/v1</code> kèm ví dụ request/response thành công &amp; lỗi, mã trạng thái và dữ liệu mock để Frontend code song song không phải ngồi chờ MongoDB.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">GitLab <code>server/src/</code> (Mã phân lớp sạch)</div><div class="lz-nsub">Tách <code>app.js</code> khỏi <code>server.js</code>, tên tệp chữ thường chuẩn, model Mongoose 9 + index, middleware whitelist, tầng Service + Repository và error handler tập trung.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">GitLab <code>docs/sds-spec.json</code> &amp; Bằng chứng tự kiểm</div><div class="lz-nsub">Tệp JSON mô tả SDS đề tài bạn + kết quả chạy bộ kiểm toán tự động <code>0</code> lỗi nặng và kịch bản gọi API Iteration 1 xanh toàn bộ (trong tiến trình bằng <code>goi-app.mjs</code> hoặc Postman/curl trên <code>localhost</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">GitLab Issues &amp; Merge Requests</div><div class="lz-nsub">Mọi nhánh backend đều gộp qua Merge Request gắn mã Issue Iteration 1 (<code>Closes #...</code>) để từng thành viên tích luỹ LOC quy đổi thật (mục tiêu 180 LOC/sinh viên mỗi lần On-going theo FLM).</div></div></div>
</div>

<p><strong>Chế độ Nhóm (4–6 sinh viên: bạn + 3–5 thành viên giảng viên xếp theo FLM) so với Chế độ Tự học một mình (Solo Mode):</strong></p>
<ul>
  <li><strong>Khi làm nhóm WDP301 thật (4–6 sinh viên — bạn + 3–5 thành viên giảng viên xếp):</strong> Khoá chung <code>errors.mjs</code>, error handler tập trung và <code>docs/api-contract.md</code> ngay Ngày 1 của Iteration 1. Sau đó chia lát dọc theo tài nguyên (ví dụ: Thành viên 1 lo danh mục <code>courts</code> + script dữ liệu mẫu, Thành viên 2 lo luật "viên ngọc" <code>bookings</code> <code>BR-01/02/03</code>, Thành viên 3 lo <code>users</code> + tiện ích phân trang, Thành viên 4–6 dựng màn React bằng adapter mock bám sát <code>docs/api-contract.md</code> và review Merge Request của Backend). Ai cũng có Merge Request code — không ai chỉ vẽ sơ đồ.</li>
  <li><strong>Khi tự học một mình (Solo Mode):</strong> Đổi mũ chủ động theo từng phiên: phiên sáng đóng vai <em>Kiến trúc sư</em> chốt Ma trận CRUD &amp; Hợp đồng API; phiên chiều đóng vai <em>Backend Dev</em> code một lát dọc hoàn chỉnh trong <code>server/src/</code>; phiên tối đóng vai <em>QA Engineer</em> tự tấn công chính API mình bằng payload Mass Assignment, ngày ảo và IDOR trước khi gắn tag Mốc 2. Xem nhịp làm việc đủ 5 vai tại <a href="/courses/du-an-mot-minh-5-vai">Dự án một mình 5 vai</a>.</li>
</ul>

<div class="callout ok"><p><strong>🎯 Đạt khi (Checklist nghiệm thu Mốc dự án 2)</strong></p><ul><li>Thư mục OneDrive <code>02_SDS/</code> có SDS v1.0 mang mã phiên bản, Ma trận CRUD cân đối (0 collection mồ côi, mọi collection có <code>C &ge; 1</code> &amp; <code>R &ge; 1</code>, <code>D = 0</code> ở bảng xoá mềm) và Từ điển dữ liệu giải thích rõ từng index.</li><li>Repo GitLab có <code>docs/api-contract.md</code> và mã <code>server/src/</code> phân lớp sạch, tách <code>app.js</code> khỏi <code>server.js</code>, toàn bộ tên tệp viết chữ thường.</li><li>Mọi endpoint Iteration 1 nằm dưới <code>/api/v1/</code>, có middleware whitelist chặn Mass Assignment và ngày lịch ảo, trả đúng mã HTTP (<code>201/400/401/403/404/409/422/500</code>), dùng một khuôn lỗi duy nhất và không rò <code>stack</code>.</li><li>Schema Mongoose 9 cốt lõi bật <code>strict: 'throw'</code>, <code>timestamps: true</code>, có custom validator, Partial Unique Index tương thích xoá mềm (<code>deletedAt: { $type: 'null' }</code>) và ESR cursor index.</li><li>Bộ kiểm toán / smoke test tự động chạy ra <code>0</code> lỗi nặng, chứng minh đủ ca đúng, trùng/xung đột (<code>409</code>), chống IDOR (<code>403</code>), phân trang cursor, huỷ mềm + đặt lại và lỗi <code>500</code> an toàn.</li></ul><p><strong>Hồ sơ cần nộp cho Mốc dự án 2:</strong> Link repo GitLab + commit/tag <code>m2-sds-backend-v1.0</code>, link OneDrive tới SDS v1.0, link tệp <code>docs/api-contract.md</code>, và kết quả terminal (hoặc ảnh chụp Postman) của lượt chạy kiểm toán &amp; demo API xanh toàn bộ.</p></div>

<h3>7. 🎯 Kiểm duyệt nhanh trước khi nộp Mốc 2: 4 câu giảng viên hay hỏi</h3>
<p>Tập trả lời 4 câu hỏi thực tế gắn thẳng với <strong>CQ3.2, CQ4.2, CQ4.3, CLO2 và CLO3</strong> trước buổi review Iteration 1 (45 phút mỗi nhóm):</p>
<ol>
  <li><strong>Câu 1 (CQ3.2 &amp; Bài 2.4 — Schema &amp; Index):</strong> <em>"Vì sao nhóm em phải tạo Partial Unique Index trên <code>(courtId, date, slotStart)</code> mà không chỉ kiểm trùng trong JavaScript bằng <code>findOne()</code>?"</em>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Kiểm bằng <code>findOne()</code> ở Node.js vẫn dính race condition (điều kiện tranh chấp) khi hai người bấm Đặt sân cùng một mili-giây — cả hai lệnh đọc đều thấy 'còn trống' rồi cả hai cùng chèn. Partial Unique Index lọc <code>status: { $in: ['PENDING', 'CONFIRMED'] }</code> và <code>deletedAt: { $type: 'null' }</code> (cần MongoDB &ge; 6.0) ép luật <code>BR-01</code> nguyên tử ngay trong MongoDB mà vẫn cho đặt lại sau khi huỷ mềm. Ở adapter Mongoose, bọn em bắt mã lỗi <code>E11000</code> và ánh xạ thành HTTP <code>409</code>. <strong>Giới hạn đã biết với <code>BR-02</code> (phòng khi giảng viên hỏi vặn):</strong> bước đếm số đơn trong ngày (<code>countActiveByPlayerOnDate</code>) rồi mới chèn cũng là kiểu check-then-insert có race condition — hai request song song từ cùng một người chơi đều có thể thấy <code>1</code> đơn và cùng đi qua, dẫn tới đặt được 3 đơn. Trong lab Iteration 1 này, <code>BR-02</code> mới được bảo vệ ở mức service (giới hạn đã biết); muốn khoá chặt dưới tải đồng thời cần thao tác nguyên tử ở tầng CSDL như transaction đa tài liệu (trên replica set) hoặc một document đếm theo ngày cập nhật bằng <code>$inc</code> kèm điều kiện <code>count: { $lt: 2 }</code>."</li>
      <li><strong>Trả lời kém:</strong> "Bọn em bật <code>unique: true</code> cho chắc, còn trong controller đã có lệnh <code>if</code> kiểm trùng rồi ạ." <em>(Vì sao kém: vừa bỏ lọt race condition vừa dính bẫy khoá chết khung giờ sau khi huỷ mềm.)</em></li>
    </ul>
  </li>
  <li><strong>Câu 2 (CQ4.2 — Ma trận CRUD):</strong> <em>"Nhìn vào Ma trận CRUD, tại sao collection <code>bookings</code> có <code>D = 0</code> ở mọi màn hình?"</em>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Vì đơn đặt sân là bằng chứng đối soát thanh toán và vận hành — nếu xoá cứng, nhân viên không thể giải quyết khiếu nại hay thống kê tỷ lệ huỷ. Thao tác huỷ ở <code>SCR-04</code> được thiết kế là cập nhật (<code>U</code>) gán <code>status = 'CANCELLED'</code>, <code>cancelReason</code>, <code>deletedAt</code> và <code>deletedBy</code>, còn tầng Repository mặc định lọc <code>deletedAt: null</code> cho mọi truy vấn đọc."</li>
      <li><strong>Trả lời kém:</strong> "Tại nhóm em chưa kịp làm nút Xoá ạ." <em>(Vì sao kém: biến một quyết định kiến trúc đúng thành cảm giác làm thiếu tính năng.)</em></li>
    </ul>
  </li>
  <li><strong>Câu 3 (CQ4.3 &amp; CLO2 — Kiến trúc phân lớp):</strong> <em>"Sao nhóm em tạo cả tầng Service lẫn tầng Repository thay vì gọi thẳng <code>Booking.find()</code> trong controller cho nhanh?"</em>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Controller chỉ dịch qua lại với HTTP (đọc <code>req.validatedBody</code> và trả status code). Service giữ luật nghiệp vụ thuần (<code>BR-01</code>, <code>BR-02</code>, <code>BR-03</code>, mã hoá cursor), còn Repository đóng gói truy vấn Mongoose và bộ lọc xoá mềm. Nhờ Service phụ thuộc vào giao diện Repository, bọn em chạy test mọi luật nghiệp vụ trong vài mili-giây bằng bộ nhớ <code>Map</code> không cần CSDL — rồi cắm adapter Mongoose thật vào mà không sửa một dòng nghiệp vụ nào."</li>
      <li><strong>Trả lời kém:</strong> "Vì trong slide môn học ghi MVC phải chia 4 thư mục ạ." <em>(Vì sao kém: không hiểu lý do ranh giới kiến trúc, bị hỏi xoáy là đứng hình.)</em></li>
    </ul>
  </li>
  <li><strong>Câu 4 (Bài 2.3 — Bảo mật &amp; Hợp đồng API):</strong> <em>"Chuyện gì xảy ra nếu sinh viên mở DevTools sửa body request, chèn thêm <code>feeVnd: 0</code> hoặc <code>status: 'CONFIRMED'</code>?"</em>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Middleware whitelist kiểm tra <code>Object.keys(req.body)</code> so với tập cho phép <code>['courtId', 'date', 'slotStart']</code> và chặn ngay với HTTP <code>422 FORBIDDEN_FIELDS</code>. Ngay cả trong tầng Service, <code>feeVnd</code> luôn tra từ collection <code>courts</code> ở server, <code>playerId</code> lấy từ phiên đã xác thực, và <code>status</code> luôn khởi tạo bằng <code>'PENDING'</code>."</li>
      <li><strong>Trả lời kém:</strong> "Form React bên em không có ô nhập <code>feeVnd</code> nên người dùng không sửa được ạ." <em>(Vì sao kém: bất kỳ ai dùng curl/Postman/DevTools đều vượt qua giao diện React trong 3 giây.)</em></li>
    </ul>
  </li>
</ol>

<p><strong>Trắc nghiệm tình huống nhanh:</strong> Trong Express 5, một bạn trong nhóm viết <code>router.get('/me', async (req, res) =&gt; { const rows = await service.list(); res.json(rows); });</code> mà không bọc <code>try/catch</code>, và hàm <code>service.list()</code> ném <code>new AppError(400, 'INVALID_CURSOR', '...')</code>. Điều gì xảy ra?</p>
<ul>
  <li><strong>A.</strong> Tiến trình Node.js bị sập vì <code>UnhandledPromiseRejection</code>.</li>
  <li><strong>B.</strong> Express 5 tự động chuyển Promise bị reject xuống error handler 4 tham số tập trung, trả HTTP <code>400</code> theo đúng khuôn JSON lỗi của nhóm.</li>
  <li><strong>C.</strong> Express im lặng trả HTTP <code>200</code> với body rỗng.</li>
</ul>
<p><strong>Đáp án: B.</strong> Khác với Express 4 (phải cài thêm <code>express-async-errors</code> hoặc bọc <code>try/catch</code> thủ công), Express 5 (phát hành năm 2024) tự động chuyển Promise bị reject từ handler <code>async</code> tới middleware xử lý lỗi tập trung — đã được kiểm chứng ở bước 10 trong lượt chạy demo ngay bên dưới.</p>

<div class="note-ct"><strong>Ở công ty làm thế nào &amp; Phỏng vấn OJT:</strong> Các đội phần mềm thật (trong đó có backend Node.js + Express + TypeScript chạy <code>cuongthai.com</code> cùng công cụ quản lý dự án kiểu Jira tự làm tên <strong>CT Work</strong>) không bao giờ merge một endpoint API nếu thiếu 3 thứ ăn khớp nhau: hợp đồng API viết rõ, lớp kiểm tra đầu vào chặt ở server, và tách sạch Route &rarr; Service &rarr; Repository để test luật nghiệp vụ mà không phụ thuộc dịch vụ ngoài. Khi phỏng vấn OJT tại FPT Software, kể lại bài Lab này theo khung <strong>STAR</strong> — <em>Situation (Bối cảnh):</em> nhận gói backend Iteration 1 có 14 lỗi trải từ SDS tới API và Mongoose; <em>Task (Nhiệm vụ):</em> chuẩn hoá trước hạn demo 48 giờ; <em>Action (Hành động):</em> dựng bộ kiểm toán 3 trụ cột, vá Mass Assignment, IDOR, Partial Unique Index cho xoá mềm và tách tầng Service/Repository; <em>Result (Kết quả):</em> đạt 0 lỗi kiểm toán và giúp FE code song song nhờ hợp đồng <code>/api/v1</code> ổn định — sẽ ghi điểm ngay với phỏng vấn viên. Học sâu thêm kiến trúc và kiểm thử API ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-1-tang-va-trach-nhiem">Node.js 18.1 (Các tầng &amp; trách nhiệm)</a> và <a href="/courses/testing/learn?lessonSlug=tst-5-5-lab-api">Testing Lab 5 (Test API)</a>.</div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ đối chiếu lời giải tham khảo dưới đây sau khi bạn đã tự tay sửa đủ 14 lỗi của Nhóm G07.</p>

<p><strong>Bảng tổng hợp 14 lỗi đã vá cho Nhóm G07 (CourtBook):</strong></p>
<table>
<thead>
<tr><th>Nhóm lỗi</th><th>Trạng thái khởi đầu hỏng</th><th>Trạng thái tham khảo chuẩn</th></tr>
</thead>
<tbody>
<tr><td><code>[2.2-SDS/CRUD/NAMING]</code> (#1–#4)</td><td><code>audit_logs_old</code> mồ côi; <code>courts</code> có <code>C=0</code>; <code>bookings</code> có <code>D=1</code>; <code>BookingRoute.js</code> viết hoa PascalCase.</td><td>Xoá collection mồ côi; thêm <code>C</code> vào <code>SCR-05</code>; đổi <code>SCR-04</code> từ <code>D</code> sang <code>U</code> (huỷ mềm); đổi tên thành <code>booking.routes.js</code>.</td></tr>
<tr><td><code>[2.3-REST/CONTRACT]</code> (#5–#10)</td><td><code>POST /api/createBooking</code> trả <code>200</code>; khuôn lỗi loạn + rò <code>err.stack</code>; hở Mass Assignment từ <code>req.body</code>; bỏ qua <code>BR-01</code> &amp; <code>BR-02</code>.</td><td>Gắn <code>/api/v1/bookings</code>; trả <code>201</code> khi tạo; middleware whitelist chặn trường cấm (<code>422</code>); trả <code>409</code> cho <code>BR-01</code>/<code>BR-02</code>; error handler tập trung ẩn <code>stack</code> ở <code>500</code>.</td></tr>
<tr><td><code>[2.4-MONGOOSE/REPO]</code> (#11–#14)</td><td>Thiếu <code>strict:'throw'</code>/<code>timestamps</code>/kiểm ngày thật; unique index thường khoá chết khung giờ sau khi huỷ; truy vấn thiếu chốt an toàn; xoá cứng hở IDOR.</td><td>Bật <code>strict:'throw'</code>, <code>timestamps:true</code>, <code>isRealCalendarDate</code>, Partial Unique Index (<code>deletedAt: { $type: 'null' }</code>), ESR cursor index, truy vấn đủ <code>deletedAt:null</code> + <code>select</code> + <code>lean</code> + <code>_id</code> phá hoà, chống IDOR <code>403</code> + huỷ mềm + đặt lại <code>201</code>.</td></tr>
</tbody>
</table>

<p><strong>Bản vá tham khảo 1 — <code>booking.model.chuan.mjs</code></strong> (Schema Mongoose 9 có kiểm ngày lịch thật, ràng buộc <code>cancelReason</code> có điều kiện, Partial Unique Index, ESR cursor index và hàm dựng truy vấn an toàn):</p>
<pre><code class="language-javascript"><span class="tok-comment">// booking.model.chuan.mjs — Schema Mongoose 9 &amp; ham truy van chuan cho Nhom G07</span>
import mongoose from 'mongoose';

const DATE_REGEX = /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/;
const SLOT_REGEX = /^([01]&#92;d|2[0-3]):(00|30)$/;

export function isRealCalendarDate(value) {
  if (!DATE_REGEX.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y &amp;&amp; dt.getUTCMonth() === m - 1 &amp;&amp; dt.getUTCDate() === d;
}

export const bookingSchemaChuan = new mongoose.Schema(
  {
    courtId: { type: mongoose.Schema.Types.ObjectId, ref: 'Court', required: [true, 'courtId la bat buoc'] },
    playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'playerId la bat buoc'] },
    date: {
      type: String,
      required: [true, 'date la bat buoc'],
      validate: { validator: isRealCalendarDate, message: 'date phai la ngay lich hop le dinh dang YYYY-MM-DD' },
    },
    slotStart: {
      type: String,
      required: [true, 'slotStart la bat buoc'],
      match: [SLOT_REGEX, 'slotStart phai theo moc 30 phut HH:00 hoac HH:30'],
    },
    feeVnd: { type: Number, required: true, min: [10000, 'feeVnd toi thieu 10000 VND'] },
    status: {
      type: String,
      enum: { values: ['PENDING', 'CONFIRMED', 'CANCELLED'], message: 'Trang thai don khong hop le: {VALUE}' },
      default: 'PENDING',
    },
    cancelReason: {
      type: String,
      trim: true,
      maxlength: [200, 'cancelReason toi da 200 ky tu'],
      default: null,
      validate: {
        validator(val) {
          if (this.status === 'CANCELLED') return typeof val === 'string' &amp;&amp; val.trim().length &gt;= 5;
          return true;
        },
        message: 'Don CANCELLED bat buoc co cancelReason toi thieu 5 ky tu',
      },
    },
    deletedAt: { type: Date, default: null },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true, strict: 'throw', collection: 'bookings' }
);

<span class="tok-comment">// BR-01: Partial unique index — don huy / xoa mem tu dong nha khung gio cho nguoi khac dat lai</span>
<span class="tok-comment">// Luu y: toan tu $in trong partialFilterExpression yeu cau MongoDB &gt;= 6.0 (FCV &gt;= 6.0).</span>
bookingSchemaChuan.index(
  { courtId: 1, date: 1, slotStart: 1 },
  {
    unique: true,
    name: 'uniq_active_court_slot',
    partialFilterExpression: { status: { $in: ['PENDING', 'CONFIRMED'] }, deletedAt: { $type: 'null' } },
  }
);

<span class="tok-comment">// Chi muc phuc hop ESR cho phan trang cursor on dinh</span>
bookingSchemaChuan.index(
  { playerId: 1, deletedAt: 1, createdAt: -1, _id: -1 },
  { name: 'idx_player_bookings_cursor' }
);

export const BookingModelChuan =
  mongoose.models.BookingChuan || mongoose.model('BookingChuan', bookingSchemaChuan);

export function buildBookingListQueryChuan({ playerId, limit = 10, cursor = null }) {
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);
  const filter = { playerId, deletedAt: null };
  if (cursor) {
    filter.$or = [
      { createdAt: { $lt: new Date(cursor.createdAt) } },
      { createdAt: new Date(cursor.createdAt), _id: { $lt: cursor.id } },
    ];
  }
  return BookingModelChuan.find(filter)
    .select('_id courtId playerId date slotStart feeVnd status createdAt')
    .sort({ createdAt: -1, _id: -1 })
    .limit(safeLimit + 1)
    .lean();
}</code></pre>

<p><strong>Bản vá tham khảo 2 — <code>app.chuan.mjs</code></strong> (chép nguyên văn từ tệp thật <code>chay/wdp301-d2-5-lab/app.chuan.mjs</code>; app Express 5 phân lớp sạch gọi <code>booking.service.mjs</code> nhận cổng <code>booking.repository.memory.mjs</code> để chạy kiểm không cần DB — tách riêng khỏi <code>server.mjs</code> gọi <code>app.listen(PORT)</code> trên máy bạn):</p>
<pre><code class="language-javascript"><span class="tok-comment">// app.chuan.mjs — Backend Express 5 phan lop chuan cho CourtBook (Nhom G07)</span>
<span class="tok-comment">// Tach ro tung tang: Route -&gt; Validate/Auth Middleware -&gt; Controller -&gt; Service -&gt; Repository</span>
import express from 'express';
import mongoose from 'mongoose';
import { AppError } from './errors.mjs';
import { createInMemoryBookingRepo } from './booking.repository.memory.mjs';
import { createBookingService } from './booking.service.mjs';

const DATE_RE = /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/;
const SLOT_RE = /^([01]&#92;d|2[0-3]):(00|30)$/;

<span class="tok-comment">// Stub header dinh danh tam CHI dung cho Chuong 2 (xac thuc JWT + bcrypt that se lam o Chuong 3, Bai 3.2).</span>
<span class="tok-comment">// CANH BAO: Doc x-demo-role tu header client cho phep bat ky ai gia mao Admin — TUYET DOI KHONG dung khi nop that hay deploy!</span>
function attachDemoUser(req, _res, next) {
  const userId = req.headers['x-demo-user-id'];
  const role = req.headers['x-demo-role'] || 'Player';
  if (!userId) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Thieu thong tin nguoi dung (can dang nhap).'));
  }
  if (!mongoose.isValidObjectId(userId)) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Ma nguoi dung khong hop le.'));
  }
  req.user = { id: String(userId), role: String(role) };
  return next();
}

<span class="tok-comment">// Middleware whitelist — chan truong la/nhay cam va toan tu NoSQL</span>
function validateCreateBooking(req, _res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(new AppError(400, 'INVALID_BODY', 'Body JSON khong hop le.'));
  }
  const allowed = new Set(['courtId', 'date', 'slotStart']);
  const forbidden = Object.keys(body).filter((k) =&gt; !allowed.has(k));
  if (forbidden.length &gt; 0) {
    return next(
      new AppError(422, 'FORBIDDEN_FIELDS', 'Body chua truong khong duoc phep gui tu client.', [
        { fields: forbidden },
      ])
    );
  }
  const errors = [];
  if (typeof body.courtId !== 'string' || !mongoose.isValidObjectId(body.courtId)) {
    errors.push({ field: 'courtId', message: 'courtId phai la ObjectId hop le' });
  }
  if (typeof body.date !== 'string' || !DATE_RE.test(body.date)) {
    errors.push({ field: 'date', message: 'date phai theo dinh dang YYYY-MM-DD' });
  }
  if (typeof body.slotStart !== 'string' || !SLOT_RE.test(body.slotStart)) {
    errors.push({ field: 'slotStart', message: 'slotStart phai theo moc 30 phut HH:00 hoac HH:30' });
  }
  if (errors.length &gt; 0) {
    return next(new AppError(422, 'VALIDATION_ERROR', 'Du lieu dau vao khong hop le.', errors));
  }
  req.validatedBody = {
    courtId: body.courtId,
    date: body.date,
    slotStart: body.slotStart,
  };
  return next();
}

export function createReferenceApp({ repo, nowFn, enableCrashRoute = false } = {}) {
  const bookingRepo = repo ?? createInMemoryBookingRepo();
  const bookingService = createBookingService(bookingRepo, { nowFn });

  const app = express();
  app.use(express.json({ limit: '16kb' }));

  const router = express.Router();

  router.post('/', attachDemoUser, validateCreateBooking, async (req, res) =&gt; {
    const created = await bookingService.createBooking(req.validatedBody, req.user);
    return res.status(201).json({ success: true, data: created });
  });

  router.get('/me', attachDemoUser, async (req, res) =&gt; {
    const result = await bookingService.listMyBookings(req.user, {
      limit: req.query.limit,
      cursor: req.query.cursor || null,
    });
    return res.status(200).json({ success: true, data: result.items, pagination: result.pagination });
  });

  router.patch('/:id/cancel', attachDemoUser, async (req, res) =&gt; {
    const cancelled = await bookingService.cancelBooking(
      req.params.id,
      { reason: req.body?.reason },
      req.user
    );
    return res.status(200).json({ success: true, data: cancelled });
  });

  app.use('/api/v1/bookings', router);

  if (enableCrashRoute) {
    <span class="tok-comment">// Route chi dung de test Express 5 tu bat Promise reject -&gt; 500 an toan khong lo stack</span>
    app.get('/api/v1/test-crash', async () =&gt; {
      throw new Error('SENSITIVE_INTERNAL_DB_ERROR');
    });
  }

  <span class="tok-comment">// Tra 404 thong nhat cho moi route khong ton tai</span>
  app.use((req, _res, next) =&gt; {
    next(new AppError(404, 'ROUTE_NOT_FOUND', &#96;Khong tim thay endpoint &#36;{req.method} &#36;{req.originalUrl}&#96;));
  });

  <span class="tok-comment">// Error handler tap trung — MOT khuon phan hoi, KHONG ro stack trace</span>
  app.use((err, _req, res, _next) =&gt; {
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({
        success: false,
        error: { code: 'PAYLOAD_TOO_LARGE', message: 'Du lieu gui len vuot qua gioi han cho phep.', details: null },
      });
    }
    if (err instanceof SyntaxError &amp;&amp; err.status === 400) {
      return res.status(400).json({
        success: false,
        error: { code: 'MALFORMED_JSON', message: 'Cu phap JSON khong hop le.', details: null },
      });
    }
    if (err instanceof AppError) {
      return res.status(err.status).json({
        success: false,
        error: { code: err.code, message: err.message, details: err.details },
      });
    }
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'Loi he thong, vui long thu lai sau.', details: null },
    });
  });

  return app;
}</code></pre>

<div class="callout warn"><p><strong>Cảnh báo bảo mật — <code>x-demo-user-id</code> và <code>x-demo-role</code> CHỈ là stub tạm của Chương 2:</strong> Để ý rằng <code>attachDemoUser</code> đọc vai trò <code>x-demo-role</code> trực tiếp từ header do client gửi lên. Bất kỳ ai gửi kèm <code>x-demo-role: Admin</code> đều vượt qua được chốt kiểm tra sở hữu <code>existing.playerId !== currentUser.id &amp;&amp; currentUser.role !== 'Admin'</code> trong <code>cancelBooking</code> — tự mở ra một lỗ hổng IDOR nghiêm trọng nếu dùng thật! Stub này chỉ dùng nội bộ Lab Chương 2 để tập trung kiểm luật nghiệp vụ trước khi học xác thực. Bạn <strong>BẮT BUỘC</strong> phải thay bằng JWT có chữ ký số (đọc <code>userId</code> và <code>role</code> từ token đã được server xác thực) ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a> — <strong>tuyệt đối không dùng</strong> khi nộp đồ án thật hay triển khai (deploy).</p></div>

<p><strong>Vì sao output bước 3 bên dưới trả <code>"Du lieu dat san khong hop le."</code> thay vì <code>"Du lieu dau vao khong hop le."</code> của <code>validateCreateBooking</code>?</strong> Middleware <code>validateCreateBooking</code> chỉ kiểm <em>hình dạng</em> chuỗi <code>YYYY-MM-DD</code> bằng regex <code>DATE_RE</code>, nên ngày ảo <code>2026-02-30</code> vẫn đi qua middleware tới tầng service. Tại <code>booking.service.mjs</code>, lệnh <code>await doc.validate()</code> chạy custom validator <code>isRealCalendarDate</code> của Mongoose 9 để kiểm ngày lịch thật và chặn lại — vì thế mã <code>422 VALIDATION_ERROR</code> ở bước 3 mang thông điệp của tầng service (<code>"Du lieu dat san khong hop le."</code>) cùng chi tiết lỗi từ schema.</p>

<p><strong>Cắm MongoDB Atlas hoặc MongoDB cục bộ trên máy bạn (mã minh hoạ — không kèm <code>.out</code> vì môi trường soạn bài không có máy chủ MongoDB):</strong> Hãy để ý việc thay <code>createInMemoryBookingRepo()</code> bằng adapter Mongoose giữ nguyên 100% <code>booking.service.mjs</code> và <code>app.chuan.mjs</code> — đồng thời chuyển mã lỗi trùng khoá <code>11000</code> từ <code>uniq_active_court_slot</code> sang đúng <code>409 SLOT_ALREADY_BOOKED</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// booking.repository.mongoose.mjs — Adapter MongoDB that minh hoa (chay tren may ban voi MongoDB Atlas/local)</span>
import { AppError } from './errors.mjs';
import { BookingModelChuan, buildBookingListQueryChuan } from './booking.model.chuan.mjs';

export function createMongooseBookingRepo(CourtModel) {
  return {
    findCourtById: (courtId) =&gt; CourtModel.findById(courtId).lean(),
    countActiveByPlayerOnDate: (playerId, date) =&gt;
      BookingModelChuan.countDocuments({
        playerId, date, deletedAt: null, status: { $in: ['PENDING', 'CONFIRMED'] },
      }),
    async insert(data) {
      try {
        const created = await BookingModelChuan.create(data);
        return created.toObject();
      } catch (err) {
        if (err?.code === 11000) {
          throw new AppError(409, 'SLOT_ALREADY_BOOKED', 'Khung gio san nay da co nguoi dat (BR-01).');
        }
        throw err;
      }
    },
    findById: (id, { includeDeleted = false } = {}) =&gt;
      BookingModelChuan.findOne(includeDeleted ? { _id: id } : { _id: id, deletedAt: null }).lean(),
    softCancelById: (id, { reason, deletedBy, cancelledAtIso }) =&gt;
      BookingModelChuan.findByIdAndUpdate(
        id,
        { status: 'CANCELLED', cancelReason: reason, deletedAt: new Date(cancelledAtIso), deletedBy },
        { returnDocument: 'after', runValidators: true }
      ).lean(),
    async listActiveByPlayer(playerId, { limit = 10, cursor = null } = {}) {
      const rows = await buildBookingListQueryChuan({ playerId, limit, cursor });
      const hasMore = rows.length &gt; limit;
      return { items: hasMore ? rows.slice(0, limit) : rows, hasMore };
    },
  };
}</code></pre>

<p><strong>Output chạy thật của <code>node chay/wdp301-d2-5-lab/02-kiem-toan-ban-chuan.mjs</code></strong> (sạch 0 lỗi nặng, ma trận CRUD cân đối, đủ 2 chỉ mục Mongoose):</p>
<div class="out">=== KIEM TOAN CHUONG 2 — BAN THAM KHAO CHUAN (0 LOI) ===
Du an: G07 — CourtBook — He thong Dat san Cau long Khuon vien Truong | Iteration 1 (B7-B18)
Tong so loi nang: 0

--- MA TRAN MAN HINH x COLLECTION x CRUD (CQ4.2) ---
Man hinh | users       | courts      | bookings
---------+-------------+-------------+------------
SCR-01   | -           | R           | R
SCR-02   | C/R         | -           | -
SCR-03   | -           | R           | C/R
SCR-04   | -           | -           | R/U
SCR-05   | -           | C/R/U       | -
---------+-------------+-------------+------------
TONG     | C1 R1 U0 D0 | C1 R3 U1 D0 | C1 R3 U1 D0

--- CHI MUC MONGOOSE DA KHAI BAO ---
  1. uniq_active_court_slot | keys={"courtId":1,"date":1,"slotStart":1} | unique=true | partial=true
  2. idx_player_bookings_cursor | keys={"playerId":1,"deletedAt":1,"createdAt":-1,"_id":-1} | unique=false | partial=false

KET QUA: DAT (PASS — san sang nop Moc 2)</div>

<p><strong>Output chạy thật của <code>node chay/wdp301-d2-5-lab/03-demo-api-courtbook-v1.mjs</code></strong> (10 bước kiểm thử API Express 5 v1 đầu-cuối chứng minh <code>201</code>, chặn Mass Assignment <code>422</code>, chặn ngày ảo <code>422</code>, <code>BR-01</code> <code>409</code>, <code>BR-02</code> <code>409</code>, phân trang cursor 2 trang <code>200</code>, chống IDOR <code>403</code>, huỷ trễ <code>409</code>, huỷ mềm + đặt lại ngay <code>201</code>, và <code>500</code> an toàn trên Express 5):</p>
<div class="out">=== DEMO LUONG API COURTBOOK v1 (IN-PROCESS EXPRESS 5) ===

[1. POST /api/v1/bookings (hop le)] -&gt; HTTP 201
{"success":true,"data":{"_id":"670000000000000000000001","courtId":"670000000000000000000101","playerId":"670000000000000000000201","date":"2026-10-12","slotStart":"18:00","feeVnd":80000,"status":"PENDING","cancelReason":null,"deletedAt":null,"deletedBy":null,"createdAt":"2026-10-12T02:00:00.000Z","updatedAt":"2026-10-12T02:00:00.000Z"}}

[2. POST /api/v1/bookings (tan cong Mass Assignment)] -&gt; HTTP 422
{"success":false,"error":{"code":"FORBIDDEN_FIELDS","message":"Body chua truong khong duoc phep gui tu client.","details":[{"fields":["feeVnd","status"]}]}}

[3. POST /api/v1/bookings (ngay ao 2026-02-30)] -&gt; HTTP 422
{"success":false,"error":{"code":"VALIDATION_ERROR","message":"Du lieu dat san khong hop le.","details":[{"field":"date","message":"date phai la ngay lich hop le dinh dang YYYY-MM-DD"}]}}

[4. POST /api/v1/bookings (trung khung gio BR-01)] -&gt; HTTP 409
{"success":false,"error":{"code":"SLOT_ALREADY_BOOKED","message":"Khung gio san nay da co nguoi dat (BR-01).","details":null}}

[5. POST /api/v1/bookings (vuot han muc 2 don/ngay BR-02)] -&gt; HTTP 409
{"success":false,"error":{"code":"DAILY_BOOKING_LIMIT","message":"Moi nguoi choi chi duoc giu toi da 2 don dat san trong cung mot ngay (BR-02).","details":null}}

[6a. GET /api/v1/bookings/me?limit=1 (trang 1)] -&gt; HTTP 200
{"success":true,"data":[{"_id":"670000000000000000000002","courtId":"670000000000000000000101","playerId":"670000000000000000000201","date":"2026-10-12","slotStart":"11:00","feeVnd":80000,"status":"PENDING","createdAt":"2026-10-12T02:00:01.000Z"}],"pagination":{"limit":1,"hasMore":true,"nextCursor":"eyJjcmVhdGVkQXQiOiIyMDI2LTEwLTEyVDAyOjAwOjAxLjAwMFoiLCJpZCI6IjY3MDAwMDAwMDAwMDAwMDAwMDAwMDAwMiJ9"}}

[6b. GET /api/v1/bookings/me?limit=1&amp;cursor=... (trang 2)] -&gt; HTTP 200
{"success":true,"data":[{"_id":"670000000000000000000001","courtId":"670000000000000000000101","playerId":"670000000000000000000201","date":"2026-10-12","slotStart":"18:00","feeVnd":80000,"status":"PENDING","createdAt":"2026-10-12T02:00:00.000Z"}],"pagination":{"limit":1,"hasMore":false,"nextCursor":null}}

[7. PATCH /:id/cancel (chan IDOR BR-03)] -&gt; HTTP 403
{"success":false,"error":{"code":"FORBIDDEN_OWNER","message":"Ban khong co quyen huy don dat san cua nguoi khac (BR-03).","details":null}}

[8. PATCH /:id/cancel (huy tre &lt; 2 gio BR-03)] -&gt; HTTP 409
{"success":false,"error":{"code":"CANCEL_TOO_LATE","message":"Chi duoc huy don truoc gio bat dau it nhat 2 gio (BR-03).","details":null}}

[9a. PATCH /:id/cancel (huy mem hop le &gt;= 2 gio)] -&gt; HTTP 200
{"success":true,"data":{"_id":"670000000000000000000001","courtId":"670000000000000000000101","playerId":"670000000000000000000201","date":"2026-10-12","slotStart":"18:00","feeVnd":80000,"status":"CANCELLED","cancelReason":"Doi lich hop nhom WDP301","deletedAt":"2026-10-12T03:00:00.000Z","deletedBy":"670000000000000000000201","createdAt":"2026-10-12T02:00:00.000Z","updatedAt":"2026-10-12T03:00:00.000Z"}}

[9b. POST /api/v1/bookings (Player B dat lai khung gio da huy)] -&gt; HTTP 201
{"success":true,"data":{"_id":"670000000000000000000003","courtId":"670000000000000000000101","playerId":"670000000000000000000202","date":"2026-10-12","slotStart":"18:00","feeVnd":80000,"status":"PENDING","cancelReason":null,"deletedAt":null,"deletedBy":null,"createdAt":"2026-10-12T02:00:02.000Z","updatedAt":"2026-10-12T02:00:02.000Z"}}

[10. GET /api/v1/test-crash (Express 5 async error -&gt; 500 an toan)] -&gt; HTTP 500
{"success":false,"error":{"code":"INTERNAL_SERVER_ERROR","message":"Loi he thong, vui long thu lai sau.","details":null}}</div>

<p><strong>Tờ bìa tóm tắt nộp Mốc dự án 2 (khung tham khảo điền sẵn)</strong> (bản rút gọn bên dưới; khung tham khảo Markdown đầy đủ đặt tại <code>chay/wdp301-d2-5-lab/mau-ho-so-moc-2-courtbook-g07.md</code> — đây chỉ là khung tham khảo, không phải mẫu chính thức của trường; hãy đối chiếu và chuyển sang đúng mẫu SDS giảng viên lớp phát):</p>
<pre><code class="language-text"># TO BIA NOP MOC DU AN 2 — SDS &amp; API BACKEND ITERATION 1
- Nhom / De tai: G07 — CourtBook (Dat san Cau long Khuon vien Truong)
- Phien ban SDS (OneDrive 02_SDS/): G07_SDS_Iter1_v1.0_20261012
- GitLab Tag: m2-sds-backend-v1.0 | Hop dong API: docs/api-contract.md
- Collection (3): users, courts, bookings (xoa mem D=0 tren bookings)
- Index cot loi: uniq_active_court_slot (Partial Unique), idx_player_bookings_cursor (ESR)
- API v1 Iteration 1: POST /api/v1/bookings (201/409/422), GET /api/v1/bookings/me (cursor), PATCH /api/v1/bookings/:id/cancel (200/403/409)
- Bang chung kiem toan: 0 loi nang (DAT) | 10/10 ca API dau-cuoi dat chuan
- Buoc ke tiep (Chuong 3): Thay stub x-demo-user-id bang JWT + bcrypt that (Bai 3.2)</code></pre>

<h3>🚀 Thử thách thêm</h3>
<p>Xong sớm và muốn kéo LOC quy đổi cùng năng lực thực chiến OJT lên mức cao nhất? Thử 3 bài nâng cao sau:</p>
<ol>
  <li><strong>Bổ sung endpoint chuyển trạng thái chặt (<code>PATCH /api/v1/bookings/:id/confirm</code>):</strong> Chỉ cho phép role <code>Staff</code> hoặc <code>Admin</code> (trả <code>403</code> nếu <code>Player</code> gọi) chuyển đơn từ <code>PENDING &rarr; CONFIRMED</code>, và từ chối đơn đã <code>CONFIRMED</code> hoặc <code>CANCELLED</code> bằng <code>409 INVALID_STATE_TRANSITION</code>.</li>
  <li><strong>Chuyển kịch bản 10 bước thành bộ kiểm thử tự động bằng <code>node:test</code>:</strong> Dùng sẵn <code>node:test</code> và <code>node:assert/strict</code> của Node 22 (không cần cài thêm gói) để khẳng định mọi mã HTTP và <code>error.code</code>, biến <code>node --test</code> thành chốt chặn CI ở Chương 6.</li>
  <li><strong>Kiểm chứng <code>IXSCAN</code> trên MongoDB Atlas / MongoDB cục bộ:</strong> Chèn thử 500 đơn mẫu trên máy bạn, chạy <code>buildBookingListQueryChuan(...).explain('executionStats')</code>, và kiểm tra kế hoạch thực thi dùng đúng <code>idx_player_bookings_cursor</code> (<code>IXSCAN</code>) mà không phát sinh bước <code>SORT</code> trong RAM.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Tạo tệp <code>sds-my-topic.json</code> cho đúng đề tài bạn đã đăng ký ở Bài 0.7 gồm danh sách màn hình Iteration 1, collection, thao tác CRUD, danh sách bảng xoá mềm và tên tệp route/service viết chữ thường.</li>
    <li>Viết model Mongoose 9 cốt lõi cho đề tài của bạn (bật <code>strict: 'throw'</code>, <code>timestamps: true</code>, ít nhất 1 custom validator và 1 Partial Unique hoặc ESR index), sau đó chạy kiểm tra ngoại tuyến bằng <code>await doc.validate()</code>.</li>
    <li>Xây ít nhất 3 endpoint có phiên bản (<code>POST</code> tạo mới, <code>GET</code> phân trang cursor, và <code>PATCH</code> huỷ mềm/chuyển trạng thái) tách sạch <code>app.js</code> (export) khỏi <code>server.js</code> (gọi <code>app.listen</code>), dùng chung một error handler tập trung.</li>
    <li>Chạy <code>node server.mjs</code> trên máy bạn rồi dùng Postman hoặc <code>curl</code> bắn thử 1 ca hợp lệ, 1 ca tấn công Mass Assignment, 1 ca xung đột nghiệp vụ (<code>409</code>) và 1 ca chống IDOR (<code>403</code>) — lưu kết quả làm bằng chứng Mốc 2.</li>
    <li>Nếu làm theo nhóm 4–6 sinh viên (bạn + 3–5 thành viên giảng viên xếp): đẩy code lên nhánh riêng, mở Merge Request trên GitLab đính kèm <code>docs/api-contract.md</code> để ít nhất 1 bạn Frontend review định dạng JSON trước khi merge. (Nếu tự học một mình: tự soát diff đối chiếu bảng rubric 10 điểm ở trên trước khi gắn tag <code>m2-sds-backend-v1.0</code>.)</li>
  </ol>
  <p><strong>Đạt khi:</strong> Tệp JSON SDS đề tài của bạn chạy qua bộ kiểm toán ma trận CRUD &amp; đặt tên với <code>0</code> lỗi, schema Mongoose chặn đúng dữ liệu sai qua <code>await doc.validate()</code>, và API Express 5 trả đúng bộ mã <code>201/422/409/403/200</code> theo một khuôn JSON thống nhất mà không rò stack trace.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SDS (Đặc tả thiết kế phần mềm)</span><span class="v">Bản vẽ kỹ thuật chuyển phần "cái gì" của SRS thành kiến trúc phân lớp, module mã, thiết kế CSDL, ma trận CRUD và hợp đồng API ("làm thế nào").</span></div>
  <div class="kv"><span class="k">CRUD Matrix (Ma trận Màn hình × Collection — CQ4.2)</span><span class="v">Bảng đối chiếu từng màn hình với từng collection theo 4 thao tác Tạo/Đọc/Sửa/Xoá giúp bắt sớm collection mồ côi hoặc luồng bị thiếu.</span></div>
  <div class="kv"><span class="k">REST API Contract (Hợp đồng REST API)</span><span class="v">Bản thoả thuận khoá cứng giữa FE và BE về URL có phiên bản, mã trạng thái HTTP, đầu vào whitelist và một khuôn JSON thành công/lỗi chung.</span></div>
  <div class="kv"><span class="k">Mass Assignment (Gán hàng loạt trái phép)</span><span class="v">Lỗ hổng xảy ra khi server tin thẳng <code>req.body</code>, để kẻ xấu tự ghi đè các trường nhạy cảm như <code>feeVnd</code>, <code>role</code> hay <code>status</code>.</span></div>
  <div class="kv"><span class="k">Partial Unique Index (Chỉ mục duy nhất từng phần)</span><span class="v">Chỉ mục unique của MongoDB chỉ áp lên các bản ghi khớp bộ lọc (vd đơn còn hiệu lực dùng <code>deletedAt: { $type: 'null' }</code>), giúp đặt lại được sau khi xoá mềm.</span></div>
  <div class="kv"><span class="k">Cursor Pagination &amp; Tie-breaker (Phân trang con trỏ &amp; khoá phá hoà)</span><span class="v">Phân trang dựa trên dấu trang mã hoá kèm <code>_id</code> phá hoà để danh sách không bị sót hay lặp bản ghi khi có dữ liệu mới chèn vào.</span></div>
  <div class="kv"><span class="k">Soft Delete (Xoá mềm)</span><span class="v">Đánh dấu bản ghi ngừng hoạt động bằng <code>deletedAt</code>/<code>deletedBy</code> thay vì xoá vật lý, giữ trọn dấu vết kiểm toán trong khi Repository tự lọc bản ghi sống.</span></div>
  <div class="kv"><span class="k">Repository Pattern (Mẫu kho dữ liệu)</span><span class="v">Tầng trừu tượng tách truy vấn CSDL khỏi Service nghiệp vụ để chạy test mọi luật cốt lõi siêu nhanh bằng <code>Map</code> bộ nhớ mà không cần mở CSDL.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chương 2 kết nối 3 trụ cột thành một gói Mốc dự án 2 đồng bộ: <strong>SDS + Ma trận CRUD</strong> (Bài 2.2), <strong>Hợp đồng REST API + Validate + Khuôn lỗi thống nhất</strong> (Bài 2.3), và <strong>Schema Mongoose 9 + Partial Unique/ESR Index + Repository/Service</strong> (Bài 2.4).</li>
  <li>Ma trận CRUD cân đối giúp phát hiện sớm collection mồ côi, thiếu màn tạo dữ liệu và lỗi xoá cứng trước khi Frontend viết dòng code đầu tiên.</li>
  <li>Không bao giờ tin <code>req.body</code>: lọc whitelist ngay tại middleware, tính giá/chủ sở hữu/trạng thái hoàn toàn ở server, và dồn mọi lỗi (kể cả Promise reject trong Express 5) về một error handler ẩn <code>err.stack</code>.</li>
  <li>Kết hợp xoá mềm (<code>deletedAt</code>) với Partial Unique Index dùng <code>deletedAt: { $type: 'null' }</code> để nhả khung giờ sạch sẽ sau khi huỷ mà vẫn giữ nguyên lịch sử đối soát.</li>
  <li>Tách <code>app.js</code> khỏi <code>server.js</code> và tiêm Repository vào Service giúp cả nhóm tự kiểm mọi luật nghiệp vụ trong tiến trình chỉ trong vài mili-giây.</li>
  <li>Bước tiếp theo: củng cố Chương 2 qua 8 câu tình huống tại <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-6-quiz">Kiểm tra Chương 2 (Bài 2.6)</a>, rồi thay stub header người dùng tạm bằng bảo mật bcrypt + JWT thật ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>.</li>
</ul>

<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Express Official Guide — Error Handling</span><span class="lc-sub">Cách Express 5 tự động chuyển lỗi đồng bộ và Promise bị reject về error handler 4 tham số tập trung.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/migrating-5.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Migrating to Express 5</span><span class="lc-sub">Tài liệu chính thức về các thay đổi của Express 5, gồm cơ chế bắt lỗi async tự động và cú pháp route chặt hơn.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Mongoose Official Documentation</span><span class="lc-sub">Tài liệu chuẩn về <code>strict</code>, custom validator, <code>await doc.validate()</code>, <code>select()</code>, <code>lean()</code> và khai báo chỉ mục.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">MongoDB Official Documentation</span><span class="lc-sub">Hướng dẫn chính thức về Partial Unique Index (<code>$type: 'null'</code>), chỉ mục phức hợp theo luật ESR và <code>explain('executionStats')</code>.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Danh sách kiểm bảo mật thực chiến chống Mass Assignment, IDOR, rò rỉ dữ liệu dư thừa và lộ stack trace trong REST API.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — Chapter 2 quiz|||2.6 — Kiểm tra Chương 2",
      slug: "wdp301-d2-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 2 (Bài 2.1–2.5): SDS và ma trận CRUD, thiết kế MongoDB, hợp đồng REST API và Express 5, Mongoose 9 index/populate/cursor/soft delete và tầng Repository.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 2 · Lesson 2.6 · Quiz (Iteration 1 — Backend · CLO2, CLO3 · CQ3.2, CQ4.2, CQ4.3)</span>
<h2>Check if your ClinicBook backend design and Express + Mongoose code are ready for Iteration 1 review</h2>
<p class="lead">Eight scenario-based questions (12 minutes) synthesizing all of Chapter 2 from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Lesson 2.1</a> through <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-5-lab">Lesson 2.5</a> around our running project <strong>ClinicBook</strong>. Think of this quiz like a <strong>restaurant&#39;s kitchen inspection before opening night</strong>: your SDS CRUD Matrix is the menu-to-pantry ledger (making sure you do not stock ingredients no dish uses), your REST API contract is the standardized order ticket between waiter (Frontend) and kitchen (Backend), and MongoDB&#39;s partial unique index is the reservation book that stops two guests from double-booking the same table at 09:00 while letting a cancelled table be re-booked. Every question puts you inside a real team code review, SDS audit, or On-going Assessment 1 check.</p>

<div class="callout ok"><strong>Target score: 7/8 or higher.</strong> Pay closest attention to two high-cost mistake groups in WDP301 backends: (1) <strong>contract &amp; security shortcuts</strong> (wrapping errors in HTTP <code>200 OK</code>, passing raw <code>req.body</code> into Mongoose, dropping the 4th <code>_next</code> parameter in Express error middleware, or calling <code>.populate(&#39;patientId&#39;)</code> without a field allowlist) and (2) <strong>Mongoose &amp; MongoDB traps</strong> (assuming <code>unique: true</code> is a validator checked by <code>doc.validate()</code>, using <code>{ deletedAt: null }</code> inside a partial unique index, putting a Range field ahead of a Sort field in an index, or treating in-memory unit tests as a substitute for real MongoDB index checks). Studying solo? Answer each ClinicBook scenario as both Backend Lead and Code Reviewer.</div>

<h3>Self-check before you start</h3>
<p>Every checkpoint below maps directly to the 8 questions in this quiz, with concise glosses for key terms and links back to the source lesson. Scan all six items first — if any point feels fuzzy, review that lesson for five minutes before clicking start:</p>
<ul>
  <li><strong>I can</strong> derive ClinicBook&#39;s MongoDB collections from UI screens (<code>CQ3.2</code>), filter out UI-only fields (<code>confirmPassword</code>, <code>searchKeyword</code>), embed (store inside parent) small bounded subdocuments (<code>statusHistory</code>), and reference (link by ObjectId) unbounded growing relations (<code>appointments &rarr; doctorId</code>) to stay clear of the 16 MB BSON (binary document size) limit (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>).</li>
  <li><strong>I can</strong> read a Screen &times; Collection CRUD Matrix (<code>CQ4.2</code>) to cut any <strong>Orphan Collection</strong> (unused collection with zero screen access), explain why <code>D = 0</code> on <code>appointments</code> preserves cancellation audit history, and organize <code>routes/ controllers/ services/ repositories/ models/</code> with lowercase <code>kebab-case</code> filenames like <code>doctor.model.js</code> (<code>CQ4.3</code>) to avoid Linux CI crashes (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Lesson 2.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>).</li>
  <li><strong>I can</strong> design a versioned plural-noun REST API contract (<code>/api/v1/appointments</code>), return semantic HTTP error statuses (<code>409</code> for business conflict, <code>422</code> for invalid data — never <code>200 OK</code> for failures), and enforce one shared JSON error envelope across Frontend and Backend (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>).</li>
  <li><strong>I can</strong> block <strong>Mass Assignment</strong> (injecting unallowed fields via raw body) by whitelisting allowed input fields into <code>req.validatedBody</code>, declare all four parameters <code>(err, req, res, _next)</code> on Express 5 centralized error middleware, and log <code>err.stack</code> on the server without leaking stack traces on <code>500</code> responses (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>).</li>
  <li><strong>I can</strong> explain why <code>unique: true</code> is a MongoDB index rather than a validator (<code>doc.validate()</code> ignores duplicates; MongoDB throws <code>E11000</code> — duplicate-key write error), pair soft delete (flagging rows instead of removing) with a partial unique index whose <code>partialFilterExpression</code> (condition selecting indexed rows) uses <code>{ deletedAt: { $type: &#39;null&#39; } }</code> instead of <code>{ deletedAt: null }</code>, and order compound indexes by <strong>ESR</strong> (Equality &ndash; Sort &ndash; Range) to move <code>explain(&#39;executionStats&#39;)</code> from <code>COLLSCAN</code> (full collection scan) to <code>IXSCAN</code> (index scan) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>).</li>
  <li><strong>I can</strong> avoid the <code>.populate({ match })</code> pagination trap by switching to Aggregation <code>$lookup</code> + <code>$match</code> before <code>$limit</code>, prevent <strong>Excessive Data Exposure</strong> (leaking extra private fields in JSON) with field allowlists plus <code>.select()</code>/<code>.lean()</code>, keep feeds stable with cursor pagination (next-page bookmark) using a <strong>tie-breaker</strong> (unique secondary sort key like <code>_id</code>) <code>{ createdAt: -1, _id: -1 }</code> + <code>limit + 1</code>, and inject a Repository into Services for fast unit tests without skipping real MongoDB index checks (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-5-lab">Lesson 2.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming "Postman returned 200 on my laptop" means ClinicBook&#39;s backend is ready for team integration and grading.</strong> The most missed Chapter 2 questions mirror real Iteration 1 failures: a <code>Doctor.model.js</code> filename that breaks Linux CI, a <code>200 OK</code> error payload that blinds Frontend interceptors, a 3-parameter Express error handler silently ignored by Express, a plain <code>unique: true</code> index that permanently locks soft-deleted slots, or an unprojected <code>.populate(&#39;patientId&#39;)</code> causing Excessive Data Exposure in DevTools Network. Clean architecture means the contract, schema guards, indexes, and error pipeline hold up under bad input, concurrency, and a teammate&#39;s machine — not only on the happy path.</p></div>

<h3>Chapter 2 roadmap at a glance</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">2.1 · Baseline</span> <span class="lz-t">Express &amp; Mongoose CRUD</span> <span class="lz-d">Understand the minimal Express + Mongoose app loop and the repeatable <code>route &rarr; controller &rarr; service &rarr; model</code> skeleton (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Lesson 2.1</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.2 · Design (SDS)</span> <span class="lz-t">UI &rarr; Schema, CRUD &amp; Layout</span> <span class="lz-d">Derive MongoDB collections from screens (<code>CQ3.2</code>), audit the Screen &times; Collection CRUD Matrix (<code>CQ4.2</code>) to drop Orphan Collections, and lock folder roles + lowercase <code>kebab-case</code> filenames (<code>CQ4.3</code>) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.3 · API Contract</span> <span class="lz-t">REST, Validation &amp; Errors</span> <span class="lz-d">Version plural URLs (<code>/api/v1</code>), return true HTTP codes (<code>409</code>/<code>422</code>), whitelist input against Mass Assignment, and centralize 4-parameter Express 5 error handling (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.4 · Mongoose 9</span> <span class="lz-t">Indexes, Queries &amp; Repo</span> <span class="lz-d">Build ESR compound and partial unique indexes (<code>partialFilterExpression</code> with <code>$type: &#39;null&#39;</code>, handling <code>E11000</code>), stop <code>.populate()</code> leaks and pagination holes, apply cursor tie-breakers, and inject Repositories (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.5–2.6 · Lab &amp; Gate</span> <span class="lz-t">Milestone 2 &amp; Quiz</span> <span class="lz-d">Package ClinicBook&#39;s SDS + Iteration 1 backend API (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-5-lab">Lesson 2.5</a>), pass this 8-question review gate, then move into <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2 (JWT, bcrypt &amp; API security)</a>.</span>
  </div>
</div>

<h3>🎯 What the lecturer asks</h3>
<p>Beyond picking the right multiple-choice options, rehearse concise 30-second answers to the three FLM Constructive Questions for Chapter 2 (<code>CQ3.2</code>, <code>CQ4.2</code>, <code>CQ4.3</code> from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>) plus two frequent technical follow-ups from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a> at On-going Assessment 1 (45 minutes/team):</p>
<ol>
  <li><strong>CQ3.2 — "From your UI screens, which collections did your team derive and how do they relate to one another?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "We walked through every ClinicBook screen in the SRS, listed all displayed or submitted fields, and dropped UI-only fields such as <code>confirmPassword</code> and <code>searchKeyword</code>. From the persisted entities we derived five collections: <code>users</code>, <code>specialties</code>, <code>doctors</code>, <code>doctor_schedules</code>, and <code>appointments</code>. We embedded small bounded arrays always read with their parent — such as <code>statusHistory</code> (3–5 status changes) inside each appointment — and referenced unbounded growing relations like <code>appointments &rarr; doctorId</code> and <code>patientId</code> via <code>ObjectId</code> so no document grows toward MongoDB&#39;s 16 MB BSON limit."</li>
    </ul>
  </li>
  <li><strong>CQ4.2 — "Which collections does each screen in your project read/write, and which C/R/U/D transactions happen on each?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "We map every screen (<code>SCR-01</code> through <code>SCR-11</code>) against our five collections in ClinicBook&#39;s Screen &times; Collection CRUD Matrix, recording exact Create, Read, Update, and Delete transactions — for example, <code>SCR-04</code> Confirm Booking Reads <code>doctors</code>/<code>doctor_schedules</code> and Creates a row in <code>appointments</code>, while <code>SCR-06</code> Cancel Appointment Updates <code>appointments</code>. Auditing the matrix caught an Orphan Collection (<code>notifications</code> with all zeros), which we cut until a real screen needs it, and confirms why <code>appointments</code> intentionally has <code>D = 0</code>: cancelling a booking is an Update (<code>status: &#39;CANCELLED&#39;</code> / soft delete) so audit history is never lost."</li>
    </ul>
  </li>
  <li><strong>CQ4.3 — "How do you organize your backend source code into folders/packages, what is each layer&#39;s role, and what naming conventions do you enforce?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "Under <code>server/src/</code> we split code by layer into <code>routes/</code>, <code>controllers/</code>, <code>services/</code>, <code>repositories/</code>, and <code>models/</code> (plus <code>middlewares/</code> and <code>utils/</code>): <code>routes/</code> maps versioned <code>/api/v1</code> URLs and validation middleware; <code>controllers/</code> translates HTTP and forwards errors to Express 5&#39;s 4-parameter error handler; <code>services/</code> holds pure business rules; <code>repositories/</code> isolates Mongoose queries and soft-delete filters; and <code>models/</code> defines schemas and indexes. Every backend file uses lowercase <code>kebab-case</code> with a role suffix like <code>doctor.model.js</code> and <code>appointment.service.js</code> (preventing macOS/Windows vs. Linux CI case-sensitivity crashes), and MongoDB collections use plural <code>snake_case</code> like <code>doctor_schedules</code>. As an added testing benefit, injecting the repository into <code>services/</code> lets teammates unit-test business rules rapidly with an in-memory <code>Map</code> while keeping real MongoDB integration tests for indexes."</li>
    </ul>
  </li>
  <li><strong>Technical follow-up (Lesson 2.4) — "How do you block double-booking on ClinicBook while still allowing a cancelled or soft-deleted slot to be booked again?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "A plain <code>unique: true</code> index locks soft-deleted slots forever. Instead we define a compound partial unique index on <code>{ doctorId: 1, slotDate: 1, slotTime: 1 }</code> with <code>partialFilterExpression: { deletedAt: { $type: &#39;null&#39; }, status: { $in: [&#39;PENDING&#39;, &#39;CONFIRMED&#39;] } }</code> (never <code>{ deletedAt: null }</code>, which MongoDB rejects). Active bookings are protected by MongoDB <code>E11000 &rarr; 409 Conflict</code>, while cancelled or soft-deleted rows fall outside the index so the slot re-opens."</li>
    </ul>
  </li>
  <li><strong>Technical follow-up (Lesson 2.4) — "How does your backend guarantee screen queries stay fast, paginated accurately, and free of leaked user fields?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "We align compound indexes to our screen queries using the ESR rule (Equality &ndash; Sort &ndash; Range) and check <code>explain(&#39;executionStats&#39;)</code> to avoid <code>COLLSCAN</code> and in-memory <code>SORT</code>. Scrolling feeds use cursor pagination sorted by <code>{ createdAt: -1, _id: -1 }</code> (<code>_id</code> as tie-breaker) with <code>limit + 1</code>; filtering by a referenced collection uses Aggregation <code>$lookup</code> + <code>$match</code> before <code>$limit</code> instead of <code>.populate({ match })</code>; and every <code>.populate()</code> or query applies an explicit field allowlist plus <code>.select()</code>/<code>.lean()</code>."</li>
    </ul>
  </li>
</ol>

<h3>🏢 At work: why reviewers block Merge Requests on Chapter 2 mistakes</h3>
<div class="note-ct">
  <p>During an OJT placement or a real Node/Express team review (whether on ClinicBook or a production API like <code>cuongthai.com</code>), senior reviewers routinely leave a <strong>Request Changes</strong> blocker on Merge Requests for two shortcuts that look harmless in local Postman demos:</p>
  <ul>
    <li><strong>Returning HTTP <code>200 OK</code> with an error JSON body</strong> (<code>{ "success": false, "message": "Slot taken" }</code>): Frontend Axios/fetch interceptors read <code>200</code> as success, retry logic breaks, and production monitoring dashboards miss real failure spikes. Reviewers block the MR until business conflicts return <code>409</code> and invalid payloads return <code>422</code> in the team&#39;s single shared error envelope.</li>
    <li><strong>Passing raw <code>req.body</code> straight into <code>Appointment.create(req.body)</code></strong>: One edited JSON body in DevTools or <code>curl</code> can inject <code>status: "CONFIRMED"</code> or <code>role: "ADMIN"</code> (Mass Assignment). Reviewers require whitelisting allowed fields into <code>req.validatedBody</code> and setting privileged fields strictly on the server before approving the merge.</li>
  </ul>
</div>

<h3>💼 Interviewer will ask</h3>
<p>Backend OJT and junior Node.js interviews frequently test whether you actually understand Express and MongoDB mechanics beyond copying boilerplate. Practice crisp 20-second answers to these three questions:</p>
<ol>
  <li><strong>"Is <code>unique: true</code> in a Mongoose schema a validator?"</strong>
    <ul>
      <li><strong>Short answer:</strong> "No — <code>unique: true</code> is a MongoDB index directive, not a Mongoose validator. Calling <code>await doc.validate()</code> runs purely in memory and never checks MongoDB for duplicates. Uniqueness is enforced only when writing to MongoDB, which throws error code <code>E11000</code> that our error handler catches and translates into HTTP <code>409 Conflict</code>."</li>
    </ul>
  </li>
  <li><strong>"What is the ESR rule when designing a MongoDB compound index?"</strong>
    <ul>
      <li><strong>Short answer:</strong> "ESR stands for <strong>Equality &ndash; Sort &ndash; Range</strong>. Put exact-match filter fields first, the <code>sort()</code> field second so results come off the B-tree already sorted without an in-memory <code>SORT</code> stage, and range operators (<code>$gte</code>, <code>$lt</code>) last — then confirm <code>IXSCAN</code> via <code>explain(&#39;executionStats&#39;)</code>."</li>
    </ul>
  </li>
  <li><strong>"Why does <code>.populate({ match })</code> break pagination, and how do you fix it?"</strong>
    <ul>
      <li><strong>Short answer:</strong> "Mongoose runs <code>.find().limit(10)</code> on the parent collection first, then queries the referenced collection for only those 10 IDs and sets non-matching references to <code>null</code> — leaving fewer than 10 valid rows on the page. To filter by a referenced collection with accurate page sizes, use an Aggregation pipeline (<code>$lookup</code> + <code>$unwind</code> + <code>$match</code> before <code>$sort</code> and <code>$limit</code>) and always project only an explicit field allowlist."</li>
    </ul>
  </li>
</ol>

<p>Need a deeper refresher on backend fundamentals alongside WDP301? Review <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> or jump straight to <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-2-ma-trang-thai">Node.js — Status codes &amp; response shapes</a> and <a href="/courses/mongodb/learn?lessonSlug=mgo-4-3-compound-esr">MongoDB — Compound indexes &amp; the ESR rule</a> whenever a quiz explanation reveals a gap.</p>

<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Express Error Handling Guide</span><span class="lc-sub">Official reference for 4-parameter centralized error middleware and Express 5 automatic async Promise error forwarding.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Mongoose Official Documentation</span><span class="lc-sub">Reference for schema validation, strict mode, indexes, populate field projection, lean queries, and Mongoose 9 behavior.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">MongoDB Official Documentation</span><span class="lc-sub">Reference for Embed vs. Reference, ESR compound indexes, partial unique indexes, explain(), Aggregation $lookup, and Replica Set transactions.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Verify input whitelisting against Mass Assignment, preventing Excessive Data Exposure, and hiding stack traces in error responses.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 2 · Bài 2.6 · Kiểm tra (Iteration 1 — Backend · CLO2, CLO3 · CQ3.2, CQ4.2, CQ4.3)</span>
<h2>Kiểm tra xem thiết kế SDS và backend Express + Mongoose của ClinicBook đã sẵn sàng cho review Iteration 1 chưa</h2>
<p class="lead">Tám câu hỏi tình huống (12 phút) tổng hợp trọn bộ Chương 2 từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Bài 2.1</a> đến <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-5-lab">Bài 2.5</a> xoay quanh dự án xuyên suốt <strong>ClinicBook</strong>. Hãy hình dung bài kiểm tra này giống <strong>buổi kiểm tra bếp nhà hàng trước giờ khai trương</strong>: Ma trận CRUD trong SDS là sổ đối chiếu thực đơn với kho nguyên liệu (không nhập nguyên liệu mà chẳng món nào dùng), hợp đồng REST API là phiếu gọi món thống nhất giữa phục vụ (Frontend) và bếp (Backend), còn partial unique index của MongoDB là sổ đặt bàn giúp không xếp hai đoàn khách vào cùng một bàn lúc 09:00 nhưng khi đoàn cũ hủy thì bàn vẫn mở lại bình thường. Mỗi câu đặt bạn thẳng vào một tình huống review mã nhóm, kiểm toán SDS hoặc buổi chấm On-going Assessment 1 thật.</p>

<div class="callout ok"><strong>Mục tiêu: đạt từ 7/8 câu trở lên.</strong> Hãy cảnh giác đặc biệt với hai nhóm lỗi đắt giá nhất ở phần backend WDP301: (1) <strong>làm tắt hợp đồng &amp; bảo mật</strong> (gói lỗi trong HTTP <code>200 OK</code>, truyền thẳng <code>req.body</code> vào Mongoose, xóa nhầm tham số thứ 4 <code>_next</code> ở error handler Express, hay gọi <code>.populate(&#39;patientId&#39;)</code> mà không lọc trường cho phép) và (2) <strong>bẫy Mongoose &amp; MongoDB</strong> (tưởng <code>unique: true</code> là validator do <code>doc.validate()</code> kiểm, viết <code>{ deletedAt: null }</code> trong partial unique index, đặt trường Range trước trường Sort trong compound index, hay tưởng unit test bộ nhớ thay được kiểm thử index trên MongoDB thật). Nếu đang tự học một mình, hãy trả lời từng tình huống ClinicBook như khi tự đóng đồng thời vai Backend Lead và Người review mã.</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Mọi gạch đầu dòng dưới đây đều được kiểm tra trực tiếp trong 8 câu hỏi, có kèm giải nghĩa nhanh từng thuật ngữ và đường dẫn về đúng bài gốc. Hãy rà trước khi bấm bắt đầu — thấy ý nào còn lơ mơ, mở lại bài gốc xem nhanh 5 phút:</p>
<ul>
  <li><strong>Tôi làm được:</strong> suy ra các collection MongoDB của ClinicBook từ màn hình giao diện (<code>CQ3.2</code>), loại bỏ trường chỉ thuộc UI (<code>confirmPassword</code>, <code>searchKeyword</code>), nhúng (Embed — lưu gọn trong bản ghi cha) mảng con nhỏ có giới hạn (<code>statusHistory</code>) và tham chiếu (Reference — nối qua ObjectId) quan hệ tăng vô hạn (<code>appointments &rarr; doctorId</code>) để tránh chạm trần tài liệu BSON 16 MB (giới hạn dung lượng một bản ghi MongoDB) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>).</li>
  <li><strong>Tôi làm được:</strong> đọc Ma trận CRUD Màn hình &times; Collection (<code>CQ4.2</code>) để cắt bỏ <strong>Orphan Collection</strong> (collection thừa không màn nào dùng), giải thích vì sao <code>D = 0</code> trên <code>appointments</code> giữ dấu vết lịch sử hủy lịch, và tổ chức thư mục <code>routes/ controllers/ services/ repositories/ models/</code> cùng tên tệp chữ thường <code>kebab-case</code> dạng <code>doctor.model.js</code> (<code>CQ4.3</code>) để không sập trên Linux CI (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Bài 2.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>).</li>
  <li><strong>Tôi làm được:</strong> thiết kế hợp đồng REST API dùng danh từ số nhiều có phiên bản (<code>/api/v1/appointments</code>), trả đúng mã trạng thái lỗi HTTP (<code>409</code> cho xung đột nghiệp vụ, <code>422</code> cho dữ liệu sai ngữ nghĩa — tuyệt đối không gói lỗi trong <code>200 OK</code>), và giữ đúng một khuôn JSON lỗi thống nhất giữa Frontend và Backend (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>).</li>
  <li><strong>Tôi làm được:</strong> chặn <strong>Mass Assignment</strong> (gán lậu trường đặc quyền từ body) bằng cách lọc tường minh trường được phép vào <code>req.validatedBody</code>, khai báo đủ 4 tham số <code>(err, req, res, _next)</code> cho middleware bắt lỗi tập trung của Express 5, và chỉ ghi log <code>err.stack</code> trên server chứ không trả stack trace ra ngoài khi lỗi <code>500</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>).</li>
  <li><strong>Tôi làm được:</strong> giải thích vì sao <code>unique: true</code> là index trên MongoDB chứ không phải validator (<code>doc.validate()</code> không bắt trùng; MongoDB ném mã <code>E11000</code> — mã lỗi ghi trùng khóa MongoDB), ghép xóa mềm (soft delete — đánh dấu đã xóa thay vì xóa hẳn) với partial unique index có <code>partialFilterExpression</code> (điều kiện lọc bản ghi được đánh index) viết dạng <code>{ deletedAt: { $type: &#39;null&#39; } }</code> thay vì <code>{ deletedAt: null }</code>, và sắp compound index theo quy tắc <strong>ESR</strong> (Equality &ndash; Sort &ndash; Range: So sánh bằng &ndash; Sắp xếp &ndash; Khoảng) để chuyển <code>explain(&#39;executionStats&#39;)</code> từ <code>COLLSCAN</code> (quét cả bảng) sang <code>IXSCAN</code> (quét theo chỉ mục) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>).</li>
  <li><strong>Tôi làm được:</strong> tránh bẫy làm vỡ phân trang của <code>.populate({ match })</code> bằng cách chuyển sang Aggregation <code>$lookup</code> + <code>$match</code> trước <code>$limit</code>, chặn <strong>Excessive Data Exposure</strong> (lộ thừa trường nhạy cảm trong JSON) bằng danh sách trường cho phép kèm <code>.select()</code>/<code>.lean()</code>, giữ danh sách cuộn ổn định bằng phân trang cursor (đánh dấu vị trí trang kế tiếp) có <strong>tie-breaker</strong> (khóa phụ phá hòa như <code>_id</code>) <code>{ createdAt: -1, _id: -1 }</code> + <code>limit + 1</code>, và tiêm tầng Repository vào Service để chạy unit test nhanh mà không bỏ qua kiểm thử index trên MongoDB thật (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-5-lab">Bài 2.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng "Postman trên máy em trả 200 là xong backend" mà bỏ qua hợp đồng, chốt bảo vệ và hành vi thật của MongoDB cho ClinicBook.</strong> Những câu hay sai nhất ở Chương 2 trùng khớp gần như hoàn toàn với các pha vỡ trận trước buổi review Iteration 1: tệp <code>Doctor.model.js</code> chạy êm trên macOS nhưng sập trên Linux CI, trả lỗi bằng HTTP <code>200 OK</code> làm hỏng interceptor của Frontend, error handler Express thiếu tham số thứ 4 nên bị bỏ qua âm thầm, đặt <code>unique: true</code> thường làm khóa chết khung giờ đã xóa mềm, hay gọi <code>.populate(&#39;patientId&#39;)</code> không lọc trường gây Excessive Data Exposure (lộ thông tin riêng tư ngay ở tab Network). Thiết kế backend tốt phải đứng vững trước dữ liệu bẩn, thao tác đồng thời và máy của đồng đội — không chỉ chạy được trên luồng đẹp.</p></div>

<h3>Ôn nhanh mạch Chương 2 trước khi bấm làm bài</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">2.1 · Nền CRUD</span> <span class="lz-t">Express &amp; Mongoose cơ bản</span> <span class="lz-d">Nắm vòng lặp Express + Mongoose tối thiểu và bộ khung lặp lại <code>route &rarr; controller &rarr; service &rarr; model</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Bài 2.1</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.2 · Thiết kế SDS</span> <span class="lz-t">UI &rarr; Schema, CRUD &amp; Thư mục</span> <span class="lz-d">Suy collection MongoDB từ màn hình (<code>CQ3.2</code>), soi Ma trận CRUD Màn hình &times; Collection (<code>CQ4.2</code>) để bỏ Orphan Collection, và khóa vai trò lớp + tên tệp chữ thường <code>kebab-case</code> (<code>CQ4.3</code>) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.3 · Hợp đồng API</span> <span class="lz-t">REST, Validate &amp; Khuôn lỗi</span> <span class="lz-d">Đặt URL số nhiều có phiên bản (<code>/api/v1</code>), trả đúng mã HTTP (<code>409</code>/<code>422</code>), lọc trường chống Mass Assignment và tập trung xử lý lỗi Express 5 đủ 4 tham số (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.4 · Mongoose 9</span> <span class="lz-t">Index, Truy vấn &amp; Repository</span> <span class="lz-d">Đánh compound index theo luật ESR và partial unique index (<code>partialFilterExpression</code> với <code>$type: &#39;null&#39;</code>, bắt <code>E11000</code>), chặn lộ dữ liệu &amp; vỡ trang của <code>.populate()</code>, phân trang cursor có tie-breaker và tách tầng Repository (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.5–2.6 · Lab &amp; Chốt</span> <span class="lz-t">Mốc dự án 2 &amp; Kiểm tra</span> <span class="lz-d">Đóng gói SDS + API backend Iteration 1 của ClinicBook (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-5-lab">Bài 2.5</a>), vượt qua chốt kiểm tra 8 câu này rồi bước sang <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2 (Bảo mật API, bcrypt &amp; JWT)</a>.</span>
  </div>
</div>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Ngoài việc chọn đúng 8 câu trắc nghiệm, hãy tập trả lời gọn trong khoảng 30 giây cho 3 câu hỏi kiến tạo FLM của Chương 2 (<code>CQ3.2</code>, <code>CQ4.2</code>, <code>CQ4.3</code> thuộc <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>) cùng 2 câu hỏi kỹ thuật bổ sung từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a> ở buổi chấm On-going Assessment 1 (45 phút/nhóm):</p>
<ol>
  <li><strong>CQ3.2 — "Từ các màn hình, nhóm suy ra những collection nào và quan hệ giữa chúng ra sao?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Nhóm đi qua từng màn hình của ClinicBook trong SRS, liệt kê mọi trường hiển thị hoặc nhập vào rồi loại bỏ trường chỉ thuộc UI như <code>confirmPassword</code> và <code>searchKeyword</code>. Từ các thực thể cần lưu còn lại, nhóm suy ra 5 collection: <code>users</code>, <code>specialties</code>, <code>doctors</code>, <code>doctor_schedules</code> và <code>appointments</code>. Nhóm nhúng (Embed) mảng con nhỏ có giới hạn luôn đọc kèm bản ghi cha — như <code>statusHistory</code> (3–5 mốc đổi trạng thái) trong mỗi lịch hẹn — và tham chiếu (Reference) bằng <code>ObjectId</code> với quan hệ tăng vô hạn như <code>appointments &rarr; doctorId</code> và <code>patientId</code> để không tài liệu nào phình chạm trần BSON 16 MB của MongoDB."</li>
    </ul>
  </li>
  <li><strong>CQ4.2 — "Mỗi màn hình của nhóm đọc/ghi collection nào, thao tác C/R/U/D nào?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Nhóm đối chiếu từng màn hình (<code>SCR-01</code> đến <code>SCR-11</code>) với 5 collection bằng Ma trận CRUD Màn hình &times; Collection của ClinicBook, ghi rõ thao tác Create, Read, Update hay Delete — ví dụ <code>SCR-04</code> Xác nhận đặt lịch chỉ Read <code>doctors</code>/<code>doctor_schedules</code> và Create vào <code>appointments</code>, còn <code>SCR-06</code> Hủy lịch thì Update trên <code>appointments</code>. Nhờ rà ma trận, nhóm phát hiện và cắt bỏ Orphan Collection (như <code>notifications</code> toàn số 0 khi chưa có màn nào dùng) và giải thích rõ vì sao <code>appointments</code> cố tình có <code>D = 0</code>: hủy lịch khám là thao tác Update (<code>status: &#39;CANCELLED&#39;</code> / xóa mềm) để giữ dấu vết lịch sử chứ không xóa cứng."</li>
    </ul>
  </li>
  <li><strong>CQ4.3 — "Nhóm tổ chức mã nguồn backend thành thư mục/package thế nào, vai trò từng lớp là gì và áp dụng quy ước đặt tên ra sao?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Trong <code>server/src/</code>, nhóm tách mã theo lớp thành cây thư mục <code>routes/</code>, <code>controllers/</code>, <code>services/</code>, <code>repositories/</code>, <code>models/</code> (kèm <code>middlewares/</code> và <code>utils/</code>): <code>routes/</code> định tuyến URL có phiên bản <code>/api/v1</code> và gắn middleware validate; <code>controllers/</code> nhận/trả HTTP và đẩy lỗi về error handler 4 tham số của Express 5; <code>services/</code> giữ thuần luật nghiệp vụ; <code>repositories/</code> gom truy vấn Mongoose và bộ lọc xóa mềm; còn <code>models/</code> khai báo schema và index. Toàn bộ tên tệp backend dùng chữ thường <code>kebab-case</code> kèm hậu tố vai trò dạng <code>doctor.model.js</code>, <code>appointment.service.js</code> (tránh lỗi hoa/thường chạy được trên macOS/Windows nhưng sập trên Linux CI), còn tên collection dùng số nhiều <code>snake_case</code> như <code>doctor_schedules</code>. Lợi ích cộng thêm khi kiểm thử là nhóm tiêm repository vào <code>services/</code> để unit test luật nghiệp vụ nhanh bằng <code>Map</code> bộ nhớ, đồng thời vẫn giữ integration test trên MongoDB thật cho index."</li>
    </ul>
  </li>
  <li><strong>Câu hỏi kỹ thuật bổ sung (Bài 2.4) — "Nhóm chặn đặt trùng khung giờ trên ClinicBook bằng cách nào mà vẫn cho đặt lại slot đã hủy hoặc xóa mềm?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Nếu đặt <code>unique: true</code> thường thì khung giờ đã hủy hoặc xóa mềm sẽ bị khóa chết vĩnh viễn. Nhóm dùng compound partial unique index trên <code>{ doctorId: 1, slotDate: 1, slotTime: 1 }</code> với <code>partialFilterExpression: { deletedAt: { $type: &#39;null&#39; }, status: { $in: [&#39;PENDING&#39;, &#39;CONFIRMED&#39;] } }</code> (không dùng <code>{ deletedAt: null }</code> vì MongoDB từ chối). Các lịch đang mở vẫn được MongoDB chặn đặt trùng bằng lỗi <code>E11000 &rarr; 409 Conflict</code>, còn lịch đã hủy/xóa mềm nằm ngoài index nên khung giờ tự mở lại."</li>
    </ul>
  </li>
  <li><strong>Câu hỏi kỹ thuật bổ sung (Bài 2.4) — "Backend của nhóm đảm bảo truy vấn của từng màn hình chạy nhanh, phân trang không lệch và không lộ dữ liệu thừa bằng cách nào?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Nhóm đánh compound index khớp truy vấn từng màn hình theo luật ESR (Equality &ndash; Sort &ndash; Range) và kiểm tra <code>explain(&#39;executionStats&#39;)</code> để tránh <code>COLLSCAN</code> cùng bước <code>SORT</code> trên RAM. Danh sách cuộn dài dùng phân trang cursor sắp theo <code>{ createdAt: -1, _id: -1 }</code> (dùng <code>_id</code> làm tie-breaker phá hòa) kèm mẹo <code>limit + 1</code>; khi cần lọc theo trường của collection tham chiếu thì dùng Aggregation <code>$lookup</code> + <code>$match</code> trước <code>$limit</code> thay vì <code>.populate({ match })</code>; và mọi lệnh <code>.populate()</code> hay truy vấn đều truyền danh sách trường cho phép kèm <code>.select()</code>/<code>.lean()</code>."</li>
    </ul>
  </li>
</ol>

<h3>🏢 Ở công ty: vì sao reviewer chặn Merge Request vì những lỗi Chương 2</h3>
<div class="note-ct">
  <p>Khi đi OJT hoặc review mã backend Node/Express thật ở công ty (từ dự án nhóm như ClinicBook đến hệ thống chạy thật như <code>cuongthai.com</code>), reviewer thường bấm <strong>Request Changes</strong> chặn thẳng Merge Request ngay khi thấy hai thói quen "làm nhanh cho chạy ở Postman":</p>
  <ul>
    <li><strong>Trả HTTP <code>200 OK</code> kèm thân JSON báo lỗi</strong> (<code>{ "success": false, "message": "Slot taken" }</code>): Interceptor của Axios/fetch bên Frontend đọc mã <code>200</code> tưởng thành công, cơ chế tự thử lại bị lệch và hệ thống giám sát lỗi bỏ sót sự cố. Reviewer sẽ yêu cầu đổi sang <code>409</code>/<code>422</code> theo đúng một khuôn lỗi chung của cả đội trước khi duyệt merge.</li>
    <li><strong>Truyền thẳng <code>req.body</code> vào <code>Appointment.create(req.body)</code></strong>: Chỉ cần sửa JSON gửi lên bằng DevTools hoặc <code>curl</code>, người dùng tự chèn được <code>status: "CONFIRMED"</code> hay <code>role: "ADMIN"</code> (lỗi Mass Assignment). Reviewer buộc phải lọc trường cho phép vào <code>req.validatedBody</code> và gán các trường đặc quyền ở phía server.</li>
  </ul>
</div>

<h3>💼 Phỏng vấn viên sẽ hỏi</h3>
<p>Phỏng vấn thực tập OJT hoặc vị trí Node.js junior rất hay kiểm tra xem bạn có hiểu thật cơ chế Express và MongoDB hay chỉ chép mẫu. Hãy tập trả lời gọn trong khoảng 20 giây cho 3 câu sau:</p>
<ol>
  <li><strong>"<code>unique: true</code> trong schema Mongoose có phải validator không?"</strong>
    <ul>
      <li><strong>Trả lời gọn:</strong> "Không — <code>unique: true</code> là khai báo tạo unique index dưới MongoDB chứ không phải validator của Mongoose. Gọi <code>await doc.validate()</code> chỉ chạy trên bộ nhớ và không bao giờ phát hiện trùng khóa. Trùng dữ liệu chỉ bị chặn khi ghi xuống MongoDB qua mã lỗi <code>E11000</code>, lúc đó error handler bắt lại và trả về HTTP <code>409 Conflict</code>."</li>
    </ul>
  </li>
  <li><strong>"Quy tắc ESR khi thiết kế compound index trong MongoDB là gì?"</strong>
    <ul>
      <li><strong>Trả lời gọn:</strong> "ESR là viết tắt của <strong>Equality &ndash; Sort &ndash; Range</strong> (So sánh bằng &ndash; Sắp xếp &ndash; Khoảng). Đặt các trường so sánh bằng lên đầu, trường <code>sort()</code> ở giữa để đọc dữ liệu đã xếp sẵn trên cây B-tree mà bỏ bước <code>SORT</code> trên RAM, và điều kiện khoảng (<code>$gte</code>, <code>$lt</code>) ở cuối — sau đó đối chiếu <code>IXSCAN</code> bằng <code>explain(&#39;executionStats&#39;)</code>."</li>
    </ul>
  </li>
  <li><strong>"Vì sao <code>.populate({ match })</code> làm vỡ phân trang, và sửa bằng cách nào?"</strong>
    <ul>
      <li><strong>Trả lời gọn:</strong> "Vì Mongoose chạy <code>.find().limit(10)</code> trên collection cha trước, sau đó mới truy vấn collection tham chiếu cho đúng 10 bản ghi đó và gán <code>null</code> cho những dòng không khớp điều kiện <code>match</code> — khiến trang bị thiếu dòng. Cách sửa là dùng Aggregation pipeline (<code>$lookup</code> + <code>$unwind</code> + <code>$match</code> trước <code>$sort</code> và <code>$limit</code>) khi cần lọc theo bảng tham chiếu, đồng thời luôn lọc rõ danh sách trường trả về."</li>
    </ul>
  </li>
</ol>

<p>Cần ôn sâu thêm phần nền backend song song với WDP301? Bạn có thể xem lại môn <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> hoặc mở thẳng bài chuyên sâu <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-2-ma-trang-thai">Node.js — Mã trạng thái và hình dạng phản hồi</a> và <a href="/courses/mongodb/learn?lessonSlug=mgo-4-3-compound-esr">MongoDB — Index phức hợp và luật ESR</a> mỗi khi lời giải trắc nghiệm chỉ ra mảng còn yếu.</p>

<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn xử lý lỗi Express (chính thức)</span><span class="lc-sub">Tra cứu cơ chế middleware bắt lỗi 4 tham số và tính năng tự động chuyển Promise bị reject trong Express 5.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Mongoose</span><span class="lc-sub">Tra cứu validate schema, chế độ strict, index, chọn trường trong populate, lean và hành vi chuẩn của Mongoose 9.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức MongoDB</span><span class="lc-sub">Tra cứu Nhúng vs Tham chiếu, compound index theo luật ESR, partial unique index, explain(), Aggregation $lookup và Replica Set transaction.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Đối chiếu nguyên tắc lọc đầu vào chống Mass Assignment, chặn Lộ dữ liệu thừa và ẩn stack trace trong phản hồi lỗi.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Before the Iteration 1 design review, your team audits ClinicBook's SDS and repo and spots three findings:\n1) Collection 'notifications' shows 0 Create, 0 Read, 0 Update, and 0 Delete across all 11 screens in the CRUD Matrix.\n2) Collection 'appointments' shows C/R/U on screens but D = 0 (no Delete screen).\n3) 'import Doctor from ../models/doctor.model.js' works on a teammate's macOS laptop, yet fails in GitLab CI (Linux) with ERR_MODULE_NOT_FOUND because the file on disk is named 'Doctor.model.js'.\nWhich action plan is CORRECT per Lesson 2.2?|||Trước buổi review thiết kế Iteration 1, nhóm bạn kiểm toán SDS và repo của ClinicBook rồi thấy 3 điểm:\n1) Collection 'notifications' có 0 Create, 0 Read, 0 Update và 0 Delete trên toàn bộ 11 màn hình trong Ma trận CRUD.\n2) Collection 'appointments' có đủ C/R/U trên các màn nhưng D = 0 (không có màn nào Delete).\n3) Dòng 'import Doctor from ../models/doctor.model.js' chạy êm trên máy macOS của đồng đội nhưng gãy trên GitLab CI (Linux) với lỗi ERR_MODULE_NOT_FOUND vì tên tệp trên đĩa là 'Doctor.model.js'.\nPhương án xử lý nào ĐÚNG theo Bài 2.2?",
            "options": [
              "Add a hard-delete button for 'appointments' so every collection has full CRUD, keep 'notifications' in the SDS for future slides, and leave 'Doctor.model.js' unchanged since macOS runs it smoothly.|||Thêm ngay nút xóa cứng cho 'appointments' để mọi collection đều đủ CRUD, giữ nguyên 'notifications' trong SDS để trình chiếu đẹp, và giữ 'Doctor.model.js' vì máy macOS chạy vẫn ổn.",
              "Drop or defer orphan 'notifications' until a screen uses it, keep D = 0 on 'appointments' (cancellation is an Update), and rename the file to lowercase 'doctor.model.js'.|||Loại hoặc dời collection thừa 'notifications' nếu chưa có màn nào dùng, giữ D = 0 trên 'appointments' (hủy lịch là Update giữ lịch sử), và đổi tên tệp sang chữ thường 'doctor.model.js'.",
              "Merge 'notifications' into 'users' even though no screen reads it yet, remove the CRUD Matrix from the SDS to avoid CQ4.2 questions, and disable case sensitivity on the Linux CI container.|||Gộp 'notifications' vào 'users' dù chưa có màn nào đọc, bỏ hẳn Ma trận CRUD khỏi SDS để tránh bị hỏi CQ4.2, và tắt phân biệt chữ hoa/thường trên máy chủ GitLab CI Linux.",
              "Change every controller import to '../models/Doctor.model.js' to preserve PascalCase filenames, and add a hidden admin DELETE endpoint for 'appointments' purely so the CRUD Matrix shows no zero.|||Đổi toàn bộ dòng import ở mọi controller sang '../models/Doctor.model.js' để giữ kiểu PascalCase, đồng thời thêm endpoint DELETE ẩn cho admin trên 'appointments' để Ma trận CRUD hết số 0."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Lesson 2.2 treats the Screen x Collection CRUD Matrix (CQ4.2) as a live design auditor: a collection with zero CRUD references is an Orphan Collection (dead schema bloat — either cut/defer it or add the missing screen flow), whereas D = 0 on 'appointments' is intentional and desirable because clinic bookings are operational records whose cancellations must be tracked via status updates / soft delete rather than hard deletion. Finally, macOS (default APFS) and Windows (NTFS) are case-insensitive while Linux CI/servers are case-sensitive, so standardizing backend filenames to lowercase kebab-case with role suffixes (doctor.model.js) prevents 'works on my machine' crashes (CQ4.3). Option A is the most tempting beginner mistake: assuming D = 0 is a missing feature and blindly adding hard deletes that destroy audit history.|||Bài 2.2 coi Ma trận CRUD Màn hình x Collection (CQ4.2) là công cụ kiểm toán thiết kế: một collection có toàn số 0 là Orphan Collection (collection mồ côi thừa thãi — cần cắt/hoãn hoặc bổ sung màn hình thật), trong khi D = 0 trên 'appointments' là thiết kế chủ đích đúng đắn vì lịch khám là hồ sơ vận hành cần giữ dấu vết hủy bằng thao tác Update/xóa mềm thay vì xóa cứng. Cuối cùng, macOS (APFS mặc định) và Windows (NTFS) không phân biệt chữ hoa/thường nhưng Linux CI/VPS thì có, nên chuẩn hóa toàn bộ tên tệp backend sang chữ thường kebab-case kèm hậu tố vai trò (doctor.model.js) giúp chặn đứng lỗi chạy êm ở máy mình nhưng sập trên CI (CQ4.3). Phương án A là bẫy dễ mắc nhất: thấy D = 0 tưởng quên chức năng rồi vội thêm nút xóa cứng làm mất sạch lịch sử."
          },
          {
            "question": "While deriving ClinicBook's MongoDB schema from your UI screens (CQ3.2), your team examines three pieces of data:\n- 'statusHistory': 3 to 5 status-change entries per appointment (PENDING -> CONFIRMED -> COMPLETED/CANCELLED), always displayed on the appointment detail screen.\n- 'appointments' of a doctor: grows to hundreds or thousands over time and must be queried independently by patient, date, and queue.\n- 'confirmPassword' and 'searchKeyword': present on the Register and Doctor Search screens.\nWhich MongoDB modeling decision is BEST?|||Khi suy ra schema MongoDB cho ClinicBook từ các màn hình giao diện (CQ3.2), nhóm bạn rà soát ba phần dữ liệu:\n- 'statusHistory': 3 đến 5 mốc đổi trạng thái của một lịch hẹn (PENDING -> CONFIRMED -> COMPLETED/CANCELLED), luôn hiển thị cùng màn chi tiết lịch hẹn.\n- 'appointments' của một bác sĩ: tăng tới hàng trăm hoặc hàng nghìn bản ghi theo thời gian và cần truy vấn độc lập theo bệnh nhân, ngày khám và hàng đợi.\n- 'confirmPassword' và 'searchKeyword': xuất hiện trên màn Đăng ký và màn Tìm kiếm bác sĩ.\nQuyết định mô hình hóa MongoDB nào TỐT NHẤT?",
            "options": [
              "Split both 'statusHistory' and 'appointments' into separate collections with ObjectId links, because normalizing every array into its own table (SQL 3NF style) is always safest in MongoDB.|||Tách cả 'statusHistory' lẫn 'appointments' sang các collection riêng liên kết bằng ObjectId, vì chuẩn hóa mọi mảng thành bảng riêng kiểu SQL 3NF luôn là cách an toàn nhất trong MongoDB.",
              "Embed 'appointments' directly inside each 'doctors' document so one read loads the doctor profile and all past bookings together, and save 'searchKeyword' in 'users' for faster search.|||Nhúng thẳng mảng 'appointments' vào từng tài liệu 'doctors' để một truy vấn lấy trọn hồ sơ bác sĩ cùng mọi lịch khám, và lưu luôn 'searchKeyword' vào 'users' cho tiện tìm lại.",
              "Persist 'confirmPassword' next to 'passwordHash' inside 'users' so the backend can audit registration forms later, and embed every 'doctors' record inside 'specialties' to skip references.|||Lưu 'confirmPassword' cạnh 'passwordHash' trong 'users' để server đối soát lại form đăng ký sau này, và nhúng toàn bộ 'doctors' vào trong 'specialties' để khỏi dùng tham chiếu.",
              "Embed bounded 'statusHistory' inside each 'appointments' doc, keep 'appointments' in its own collection referencing 'doctorId', and drop UI-only fields ('confirmPassword', 'searchKeyword').|||Nhúng mảng nhỏ có trần 'statusHistory' trong 'appointments', tách 'appointments' thành collection riêng tham chiếu 'doctorId', và loại bỏ trường chỉ thuộc UI ('confirmPassword', 'searchKeyword')."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Lesson 2.2 balances Embed vs. Reference by growth bound and access pattern: 'statusHistory' is small, bounded (~3-5 items), and always read together with its parent appointment, so embedding saves extra queries cleanly. By contrast, embedding 'appointments' inside 'doctors' creates an Unbounded Array that grows toward MongoDB's 16 MB BSON document limit and makes patient-centric queries painful — so 'appointments' belongs in its own collection referencing 'doctorId'. Fields like 'confirmPassword' and 'searchKeyword' are transient UI/validation inputs and must never be persisted. Option A is the most tempting trap for students coming from SQL/DBI202: over-normalizing tiny bounded subdocuments into extra collections adds unnecessary joins/queries with no benefit.|||Bài 2.2 phân định Nhúng (Embed) và Tham chiếu (Reference) theo mức tăng trưởng và cách truy vấn: 'statusHistory' nhỏ, có trần (khoảng 3-5 mốc) và luôn đọc kèm chi tiết lịch hẹn nên nhúng vào tài liệu 'appointments' là gọn và tối ưu nhất. Ngược lại, nhúng 'appointments' vào 'doctors' tạo ra mảng phình vô hạn (Unbounded Array) tiến dần tới giới hạn BSON 16 MB của MongoDB và làm màn lịch hẹn của bệnh nhân truy vấn rất khó — nên phải tách 'appointments' sang collection riêng tham chiếu 'doctorId'. Các trường như 'confirmPassword' hay 'searchKeyword' chỉ dùng trên giao diện/validate, tuyệt đối không lưu vào CSDL. Phương án A là bẫy quen thuộc với sinh viên quen tư duy SQL/DBI202: chuẩn hóa quá đà cả những mảng con nhỏ có giới hạn khiến truy vấn thêm cồng kềnh không cần thiết."
          },
          {
            "question": "While reviewing a teammate's REST API draft for ClinicBook, you see:\n- Endpoint: POST /api/createNewAppointment\n- When the requested slot is already taken, the server responds with HTTP 200 OK and body { \"success\": false, \"message\": \"Slot taken\" }.\n- When the client sends an invalid calendar date ('2026-02-30'), the server responds with HTTP 200 OK and body { \"ok\": 0, \"err\": \"Invalid date\" }.\nWhich refactor follows the API contract standards in Lesson 2.3?|||Khi review bản nháp REST API cho ClinicBook của đồng đội, bạn thấy:\n- Endpoint: POST /api/createNewAppointment\n- Khi khung giờ đã có người đặt, server trả về HTTP 200 OK kèm body { \"success\": false, \"message\": \"Slot taken\" }.\n- Khi client gửi ngày không tồn tại ('2026-02-30'), server cũng trả HTTP 200 OK kèm body { \"ok\": 0, \"err\": \"Invalid date\" }.\nCách chỉnh sửa nào đúng chuẩn hợp đồng API ở Bài 2.3?",
            "options": [
              "Use 'POST /api/v1/appointments', return true HTTP codes (409 for taken slot, 422 for invalid date), and share ONE error shape { success: false, error: { code, message, details } }.|||Đổi sang 'POST /api/v1/appointments', trả đúng mã HTTP (409 trùng khung giờ, 422 ngày sai ngữ nghĩa), và dùng ĐÚNG MỘT khuôn lỗi { success: false, error: { code, message, details } }.",
              "Keep HTTP 200 OK for all business and validation errors so frontend fetch() stays simple without catch branches, and only unify both JSON bodies into { success: false, message }.|||Giữ nguyên HTTP 200 OK cho mọi lỗi nghiệp vụ lẫn lỗi dữ liệu để lệnh fetch() bên frontend khỏi phải tách nhánh catch, chỉ cần gộp hai kiểu JSON thành { success: false, message }.",
              "Switch the route to GET /api/v1/appointments/create?doctorId=...&slotTime=... so double-clicks on campus Wi-Fi become idempotent and browsers can cache the created booking safely.|||Đổi route sang GET /api/v1/appointments/create?doctorId=...&slotTime=... để khi bấm đúp trên Wi-Fi trường yêu cầu trở nên lũy đẳng (idempotent) và trình duyệt cache được lịch vừa đặt.",
              "Return HTTP 500 Internal Server Error for both the taken slot and the invalid calendar date so the centralized Express error handler records every rejected booking as a server crash.|||Trả về HTTP 500 Internal Server Error cho cả trường hợp trùng khung giờ lẫn ngày không hợp lệ để middleware bắt lỗi tập trung của Express ghi nhận mọi ca đặt lịch lỗi như lỗi sập server."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Lesson 2.3 establishes three core API contract rules: (1) versioned plural noun resources ('/api/v1/appointments') with HTTP verbs carrying the action, (2) accurate HTTP status codes — 409 Conflict for business-state collisions like a taken slot, and 422 Unprocessable Content (or the team's agreed 400/422 split) for semantically invalid input like '2026-02-30' — and (3) one consistent error envelope ({ success: false, error: { code, message, details } }) so Frontend can handle all errors uniformly. Option B is the most tempting trap: returning 200 OK with { success: false } breaks standard HTTP tooling (fetch sees res.ok === true, Axios interceptors treat errors as success, and monitoring/caches cannot distinguish failures from real 200 responses).|||Bài 2.3 chốt 3 nguyên tắc hợp đồng API cốt lõi: (1) dùng URL danh từ số nhiều có phiên bản ('/api/v1/appointments') để động từ HTTP thể hiện hành động, (2) trả đúng mã trạng thái HTTP — 409 Conflict cho xung đột trạng thái nghiệp vụ như khung giờ đã kín, và 422 Unprocessable Content (hoặc quy ước 400/422 thống nhất của nhóm) cho dữ liệu sai ngữ nghĩa như '2026-02-30' — và (3) dùng đúng một khuôn phản hồi lỗi ({ success: false, error: { code, message, details } }) để Frontend xử lý đồng nhất. Phương án B là bẫy phổ biến nhất: gói lỗi trong 200 OK phá vỡ toàn bộ công cụ HTTP chuẩn (fetch thấy res.ok === true, interceptor của Axios tưởng thành công, còn log/giám sát không phân biệt được lỗi với phản hồi thật)."
          },
          {
            "question": "During Express 5 integration testing, your team uncovers two bugs in server/src/app.mjs:\n1) Sending POST /api/v1/appointments with { \"doctorId\": \"d1\", \"slotDate\": \"2026-05-10\", \"slotTime\": \"09:00\", \"status\": \"CONFIRMED\" } saves status='CONFIRMED' straight into the database because the controller passes req.body directly into Appointment.create(req.body).\n2) When a route throws new AppError(404, 'NOT_FOUND', 'Appointment not found'), the team's custom middleware app.use((err, req, res) => { res.status(500).json({ stack: err.stack }); }) is completely skipped and Express returns its default HTML error page.\nWhat explains BOTH bugs and their proper fixes?|||Khi chạy kiểm thử tích hợp Express 5, nhóm bạn phát hiện hai lỗi trong server/src/app.mjs:\n1) Gửi POST /api/v1/appointments kèm body { \"doctorId\": \"d1\", \"slotDate\": \"2026-05-10\", \"slotTime\": \"09:00\", \"status\": \"CONFIRMED\" } lại lưu thẳng status='CONFIRMED' vào CSDL vì controller truyền nguyên req.body vào Appointment.create(req.body).\n2) Khi một route ném new AppError(404, 'NOT_FOUND', 'Appointment not found'), middleware bắt lỗi app.use((err, req, res) => { res.status(500).json({ stack: err.stack }); }) bị Express bỏ qua hoàn toàn và trả về trang lỗi HTML mặc định.\nGiải thích và cách sửa nào ĐÚNG cho CẢ HAI lỗi?",
            "options": [
              "Move the error middleware ABOVE all app.use('/api/v1/...') routes so it intercepts errors first, and add a hidden input status='PENDING' inside the React booking form to block tampered values.|||Đưa middleware bắt lỗi lên TRÊN toàn bộ các route app.use('/api/v1/...') để nó chặn lỗi trước, và thêm một ô input ẩn status='PENDING' trong form đặt lịch React để ngăn dữ liệu giả mạo.",
              "Wrap every Express 5 async handler in manual try/catch because Express 5 never forwards rejected Promises, and add required: true on status in Mongoose so clients cannot inject 'CONFIRMED'.|||Bọc try/catch thủ công ở mọi handler async vì Express 5 không tự chuyển Promise bị reject xuống error handler, và thêm required: true trên status ở Mongoose để chặn client gửi 'CONFIRMED'.",
              "Whitelist allowed inputs into req.validatedBody and set status='PENDING' server-side to stop Mass Assignment; declare all 4 params (err, req, res, _next) on the error handler and never expose err.stack.|||Lọc trường cho phép vào req.validatedBody và gán status='PENDING' phía server để chặn Mass Assignment; khai báo đủ 4 tham số (err, req, res, _next) cho error handler và ẩn err.stack khi trả lỗi.",
              "Replace express.json() with express.urlencoded({ extended: true }) so unexpected keys like status are stripped automatically, and rename the 3rd parameter res to next in the error middleware.|||Thay express.json() bằng express.urlencoded({ extended: true }) để các trường lạ như status tự bị loại bỏ, và đổi tên tham số thứ 3 từ res sang next trong hàm middleware bắt lỗi."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Lesson 2.3 highlights both traps explicitly: (1) passing raw req.body into a model allows Mass Assignment — an attacker injects privileged fields like status='CONFIRMED' or role='ADMIN'; the fix is whitelisting strictly allowed fields into req.validatedBody (plus Mongoose strict: 'throw' as defense-in-depth) and setting initial status server-side. (2) Express detects an error-handling middleware strictly by function arity (fn.length === 4): (err, req, res, _next). Dropping the 4th parameter causes Express to treat it as regular middleware and skip it on errors — and returning err.stack in HTTP responses leaks internal file paths and implementation details (OWASP REST Security). Option B is a tempting trap: Express 5 (released 2024) automatically forwards rejected Promises from async handlers, and required: true only checks presence — it happily accepts a client-injected 'CONFIRMED'.|||Bài 2.3 nhấn mạnh trực tiếp cả hai bẫy này: (1) truyền nguyên req.body vào model mở toang lỗ hổng Mass Assignment — kẻ xấu chèn thẳng các trường đặc quyền như status='CONFIRMED' hay role='ADMIN'; cách sửa là lọc tường minh đúng danh sách trường được phép vào req.validatedBody (kết hợp strict: 'throw' ở Mongoose như lớp phòng thủ thứ hai) và tự gán status='PENDING' phía server. (2) Express nhận diện middleware bắt lỗi dựa đúng vào số lượng tham số fn.length === 4: (err, req, res, _next). Bỏ bớt tham số thứ 4 khiến Express coi đó là middleware thường và nhảy qua khi có lỗi — đồng thời trả err.stack trong phản hồi HTTP sẽ làm lộ đường dẫn tệp và cấu trúc nội bộ máy chủ (OWASP REST Security). Phương án B là bẫy dễ nhầm: Express 5 (phát hành 2024) tự động chuyển Promise bị reject xuống error handler, còn required: true chỉ kiểm tra có dữ liệu hay không chứ không chặn giá trị 'CONFIRMED' do client tự chèn."
          },
          {
            "question": "In Mongoose 9, your teammate puts a plain compound { unique: true } index on { doctorId, slotDate, slotTime } in the Appointment schema. They test duplicate booking by calling await doc.validate() on a second document with the same slot — it passes with no error! Later, to support soft delete (deletedAt), they rewrite the index with partialFilterExpression: { deletedAt: null }. What is the accurate diagnosis of ALL THREE behaviors?|||Trong Mongoose 9, đồng đội đặt một compound index { unique: true } thông thường trên { doctorId, slotDate, slotTime } trong schema Appointment. Họ thử kiểm tra đặt trùng bằng await doc.validate() trên tài liệu thứ hai cùng khung giờ — lệnh lại chạy qua mà không báo lỗi! Sau đó, để hỗ trợ xóa mềm (deletedAt), họ sửa index thành partialFilterExpression: { deletedAt: null }. Chẩn đoán nào ĐÚNG cho CẢ BA hiện tượng này?",
            "options": [
              "await doc.validate() skipped unique: true only because { runValidators: true } was omitted, a plain unique index already ignores cancelled rows, and { deletedAt: null } is standard partial index syntax.|||await doc.validate() bỏ qua unique: true chỉ vì thiếu tùy chọn { runValidators: true }, unique index thường đã tự bỏ qua bản ghi đã hủy, và { deletedAt: null } là cú pháp chuẩn của partial index.",
              "Calling doc.validateSync() instead of await doc.validate() forces Mongoose 9 to query MongoDB for uniqueness before saving, while a plain unique index still lets users re-book soft-deleted slots.|||Gọi doc.validateSync() thay cho await doc.validate() sẽ ép Mongoose 9 truy vấn MongoDB kiểm trùng trước khi lưu, còn unique index thường vẫn cho phép đặt lại các khung giờ đã xóa mềm.",
              "Delete unique indexes completely whenever a schema uses soft delete and rely purely on Appointment.findOne() in the service layer, because MongoDB cannot create unique indexes on soft-deleted data.|||Hãy bỏ hẳn unique index mỗi khi schema có xóa mềm và chỉ dựa vào Appointment.findOne() trong tầng service, vì MongoDB không hỗ trợ tạo unique index trên các collection có trường deletedAt.",
              "unique: true is a MongoDB index (not a validator), so doc.validate() never catches duplicates (E11000 fires on write); plain unique locks soft-deleted slots; and partial indexes forbid { deletedAt: null }, requiring { deletedAt: { $type: 'null' } } (or boolean isDeleted: false).|||unique: true là index của MongoDB (không phải validator) nên doc.validate() không bắt trùng (chỉ nổ E11000 lúc ghi); unique thường khóa chết slot đã xóa mềm; và partial index cấm { deletedAt: null }, phải dùng { deletedAt: { $type: 'null' } } (hoặc isDeleted: false)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Lessons 2.4 and 2.5 verify all three points directly on Mongoose 9 and MongoDB docs: (1) unique: true is an index definition, not a Mongoose validator — doc.validate() runs purely in memory without touching MongoDB; duplicate writes raise MongoDB error code E11000, which your repository/error handler maps to 409 Conflict. (2) A plain unique index indexes every document including cancelled and soft-deleted rows, preventing another patient from booking a freed slot. (3) MongoDB partialFilterExpression rejects equality to null ({ deletedAt: null }), so you must use { deletedAt: { $type: 'null' } } (plus status: { $in: ['PENDING', 'CONFIRMED'] }, supported in MongoDB 6.0+) or a boolean flag like isDeleted: false — and verify index creation on a real MongoDB instance. Option A is the most tempting trap because students mix up runValidators (needed on findOneAndUpdate) with unique index checks.|||Bài 2.4 và 2.5 kiểm chứng trực tiếp cả ba điểm trên Mongoose 9 và tài liệu MongoDB: (1) unique: true là khai báo index chứ không phải validator của Mongoose — doc.validate() chỉ chạy trên bộ nhớ không chạm CSDL; bản ghi trùng chỉ bị MongoDB chặn lúc ghi bằng mã lỗi E11000 rồi tầng repository/error handler dịch thành 409 Conflict. (2) Unique index thường quét mọi tài liệu kể cả bản ghi đã hủy hay xóa mềm, làm bệnh nhân khác không thể đặt lại khung giờ vừa trống. (3) partialFilterExpression của MongoDB không cho phép so sánh bằng null ({ deletedAt: null }), nên phải viết { deletedAt: { $type: 'null' } } (kèm status: { $in: ['PENDING', 'CONFIRMED'] }, hỗ trợ từ MongoDB 6.0+) hoặc dùng cờ boolean isDeleted: false — và kiểm tra việc tạo index trên MongoDB thật. Phương án A là bẫy dễ nhầm vì sinh viên hay lẫn lộn runValidators (dùng cho findOneAndUpdate) với cơ chế kiểm trùng của unique index."
          },
          {
            "question": "Before On-going Assessment 1, your doctor queue screen runs this query frequently:\nAppointment.find({ doctorId, deletedAt: null, slotDate: { $gte: '2026-05-01' } }).sort({ createdAt: -1 })\nRunning .explain('executionStats') on sample data reveals stage: 'COLLSCAN', totalDocsExamined equal to the entire collection size, and an extra in-memory SORT stage. Following MongoDB's ESR (Equality - Sort - Range) rule from Lesson 2.4, which compound index best matches this query?|||Trước buổi chấm On-going Assessment 1, màn hình hàng đợi của bác sĩ chạy rất thường xuyên truy vấn sau:\nAppointment.find({ doctorId, deletedAt: null, slotDate: { $gte: '2026-05-01' } }).sort({ createdAt: -1 })\nKhi chạy .explain('executionStats') trên dữ liệu mẫu, kế hoạch thực thi hiện stage: 'COLLSCAN', totalDocsExamined bằng toàn bộ số tài liệu trong collection và kèm thêm một bước SORT trên RAM. Áp dụng quy tắc ESR (Equality - Sort - Range) ở Bài 2.4, compound index nào khớp tốt nhất với truy vấn này?",
            "options": [
              "{ slotDate: 1, doctorId: 1, deletedAt: 1, createdAt: -1 } — put the Range field 'slotDate' first so MongoDB narrows the date window before checking 'doctorId' and sorting.|||{ slotDate: 1, doctorId: 1, deletedAt: 1, createdAt: -1 } — đặt trường Range 'slotDate' lên đầu để MongoDB thu hẹp khoảng ngày trước khi xét 'doctorId' và sắp xếp.",
              "{ doctorId: 1, deletedAt: 1, createdAt: -1, slotDate: 1 } — Equality ('doctorId', 'deletedAt') first, Sort ('createdAt') next to drop in-memory SORT, and Range ('slotDate') last.|||{ doctorId: 1, deletedAt: 1, createdAt: -1, slotDate: 1 } — Equality ('doctorId', 'deletedAt') trước, Sort ('createdAt') ở giữa để bỏ bước SORT trên RAM, Range ('slotDate') cuối.",
              "Add four separate single-field indexes on doctorId, deletedAt, createdAt, and slotDate, because single-field indexes always outperform one compound index when sorting and filtering.|||Tạo bốn single-field index rời trên doctorId, deletedAt, createdAt và slotDate, vì bốn index đơn luôn chạy nhanh hơn một compound index khi vừa lọc vừa sắp xếp.",
              "Skip creating any new index and chain .lean() onto the Mongoose query instead, because returning plain JS objects automatically switches MongoDB's plan from COLLSCAN to IXSCAN.|||Không cần thêm index mới mà chỉ cần nối .lean() vào truy vấn Mongoose, vì trả về object JS thuần sẽ tự động chuyển kế hoạch của MongoDB từ COLLSCAN sang IXSCAN."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Under MongoDB's ESR rule (Lesson 2.4), place Equality predicates first (doctorId and deletedAt: null are both equality matches), the Sort field second (createdAt: -1) so entries come off the B-tree already sorted without an in-memory SORT stage, and Range predicates ($gte on slotDate) last. This lets MongoDB execute an IXSCAN instead of scanning every document (COLLSCAN). Option A is the classic trap: putting a Range field ('slotDate') ahead of the Sort field ('createdAt') breaks sort order in the index and forces MongoDB back into a costly in-memory SORT stage.|||Theo quy tắc ESR của MongoDB (Bài 2.4), đặt các điều kiện so sánh bằng Equality trước (cả doctorId lẫn deletedAt: null đều là Equality), đặt trường sắp xếp Sort ở giữa (createdAt: -1) để MongoDB đọc thẳng theo thứ tự đã xếp trên cây B-tree mà bỏ được bước SORT trên RAM, và đặt điều kiện khoảng Range ($gte trên slotDate) ở cuối. Cách sắp này chuyển truy vấn từ quét cả bảng (COLLSCAN) sang quét chỉ mục (IXSCAN). Phương án A là bẫy kinh điển: đưa trường Range ('slotDate') lên trước trường Sort ('createdAt') phá vỡ thứ tự sắp xếp của index và ép MongoDB vẫn phải chạy bước SORT tốn kém trên RAM."
          },
          {
            "question": "To display Page 1 (10 appointments) for Cardiology doctors on SCR-07, a teammate writes:\nconst rows = await Appointment.find({ deletedAt: null }).limit(10).populate({ path: 'doctorId', match: { specialty: 'Cardiology' } }).populate('patientId');\nInspecting DevTools Network, you see two problems: (1) 7 of the 10 items return doctorId: null (leaving only 3 Cardiology rows on Page 1), and (2) every patientId object exposes email, phone, and internalNotes. What are the TWO root defects and their fixes?|||Để hiển thị Trang 1 (10 lịch hẹn) của các bác sĩ khoa Tim mạch trên SCR-07, đồng đội viết:\nconst rows = await Appointment.find({ deletedAt: null }).limit(10).populate({ path: 'doctorId', match: { specialty: 'Cardiology' } }).populate('patientId');\nMở tab Network của DevTools, bạn thấy hai vấn đề: (1) 7 trên 10 dòng trả về doctorId: null (Trang 1 chỉ còn đúng 3 lịch Tim mạch), và (2) mỗi object patientId lộ nguyên email, phone và internalNotes. Hai lỗi gốc và cách sửa ĐÚNG là gì?",
            "options": [
              "Both bugs happen only because .lean() was omitted; appending .lean() makes .populate({ match }) return a full page of 10 Cardiology rows and strips private fields like email and phone automatically.|||Cả hai lỗi chỉ xảy ra vì thiếu .lean(); nối thêm .lean() sẽ làm .populate({ match }) trả đủ 10 lịch Tim mạch và tự động lọc bỏ các trường riêng tư như email hay phone.",
              "Keep the exact backend query, filter out items where doctorId === null inside React state, and simply avoid rendering patientId.phone on the UI so sensitive patient data stays hidden from users.|||Giữ nguyên truy vấn backend, lọc bỏ các dòng có doctorId === null trong state của React, và chỉ cần không in patientId.phone lên màn hình là dữ liệu riêng tư của bệnh nhân sẽ được giấu kín.",
              ".populate({ match }) runs AFTER .limit(10), breaking page size (use Aggregation $lookup + $match before $limit); and bare .populate('patientId') causes Excessive Data Exposure (pass an explicit field allowlist).|||.populate({ match }) chỉ lọc SAU .limit(10) nên vỡ phân trang (dùng Aggregation $lookup + $match trước $limit); và .populate('patientId') thiếu danh sách trường gây Lộ dữ liệu thừa (phải liệt kê trường cho phép).",
              "Mongoose forbids chaining two .populate() calls on one find() query; splitting them into two separate routes immediately fixes both the doctorId: null pagination holes and the extra patient fields.|||Mongoose cấm gọi nối tiếp hai lần .populate() trên cùng một lệnh find(); chỉ cần tách thành hai route riêng là khắc phục ngay cả lỗi phân trang doctorId: null lẫn việc lộ trường thừa."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Lesson 2.4 explains how .populate() executes in two steps: Mongoose first fetches 10 appointments (.limit(10)), then queries doctors for those 10 IDs with match: { specialty: 'Cardiology' }, setting non-matching references to null and shattering page size. When you need to filter or sort by fields on a referenced collection with accurate pagination, use MongoDB Aggregation ($lookup + $unwind + $match before $sort/$limit). Meanwhile, calling .populate('patientId') without an allowlist returns every non-excluded field on User, creating Excessive Data Exposure visible in DevTools Network — always pass explicit field allowlists like .populate('patientId', 'fullName avatarUrl') alongside .select() and .lean(). Option B is the classic trap: hiding fields in React never removes them from the JSON payload, and client-side filtering cannot recover the missing 7 rows of Page 1.|||Bài 2.4 giải thích cơ chế 2 bước của .populate(): Mongoose lấy 10 lịch hẹn trước (.limit(10)), sau đó mới truy vấn collection doctors với match: { specialty: 'Cardiology' } rồi gán null cho những bác sĩ không khớp, làm vỡ kích thước trang. Khi cần lọc hoặc sắp xếp theo trường thuộc collection tham chiếu mà vẫn phân trang chính xác, hãy dùng Aggregation ($lookup + $unwind + $match trước $sort/$limit). Đồng thời, gọi .populate('patientId') mà không truyền danh sách trường cho phép sẽ trả thừa thông tin nhạy cảm (Excessive Data Exposure — lộ ngay trên tab Network của DevTools), nên luôn phải ghi rõ trường cho phép như .populate('patientId', 'fullName avatarUrl') kèm .select() và .lean(). Phương án B là bẫy kinh điển: không hiển thị trên React không hề giấu được dữ liệu trong JSON phản hồi, còn lọc phía client không bù lại được 7 dòng bị thiếu của Trang 1."
          },
          {
            "question": "Wrapping up Milestone 2 (Lessons 2.4 & 2.5), your team wants to solve two final backend challenges:\n1) On the scrolling appointment feed, paginating with sort({ createdAt: -1 }) and skip((page - 1) * 10) duplicates or skips rows whenever two appointments share the same millisecond or a new booking arrives mid-scroll.\n2) You want unit tests for appointment.service.mjs (checking BR-01 duplicate slot and BR-03 max 3 active appointments) to run quickly in Node.js without a live MongoDB server, while still staying honest about what requires real MongoDB testing.\nWhich architecture solves BOTH cleanly?|||Khi hoàn tất Mốc dự án 2 (Bài 2.4 & 2.5), nhóm bạn cần giải quyết hai bài toán backend cuối cùng:\n1) Trên danh sách lịch hẹn cuộn dài, phân trang bằng sort({ createdAt: -1 }) kết hợp skip((page - 1) * 10) bị lặp hoặc rơi dòng khi hai lịch tạo trùng mili-giây hoặc có lịch mới chèn vào giữa chừng.\n2) Nhóm muốn chạy unit test cho appointment.service.mjs (kiểm luật BR-01 chống đặt trùng và BR-03 tối đa 3 lịch đang mở) thật nhanh bằng Node.js mà không cần bật máy chủ MongoDB, nhưng vẫn rõ ràng phần nào bắt buộc phải kiểm trên MongoDB thật.\nKiến trúc nào giải quyết ĐẸP cả hai yêu cầu?",
            "options": [
              "Use cursor pagination with tie-breaker { createdAt: -1, _id: -1 } + limit + 1; inject a Repository into createAppointmentService(repo) for fast Map unit tests while keeping real MongoDB tests for indexes.|||Dùng phân trang cursor với phá hòa { createdAt: -1, _id: -1 } + limit + 1; tiêm Repository vào createAppointmentService(repo) để unit-test bằng Map và giữ integration test trên MongoDB thật cho index.",
              "Keep skip((page - 1) * 10) with a larger page size of 50 to prevent millisecond collisions, and call Appointment.find() straight inside appointment.service.mjs so the team avoids a repositories/ layer.|||Giữ nguyên skip((page - 1) * 10) nhưng nâng kích thước trang lên 50 để tránh trùng mili-giây, đồng thời gọi thẳng Appointment.find() trong appointment.service.mjs để nhóm khỏi cần lớp repositories/.",
              "Sort only by { createdAt: -1 } and deduplicate items in React state; once in-memory Map repository tests pass, skip testing against real MongoDB completely since Map mirrors partialFilterExpression identically.|||Chỉ sắp xếp theo { createdAt: -1 } rồi lọc trùng dòng trong state của React; một khi test trên repository Map bộ nhớ xanh thì bỏ luôn test MongoDB thật vì Map kiểm partialFilterExpression hệt MongoDB.",
              "Wrap skip/limit inside a multi-document MongoDB transaction on a standalone local mongod server to freeze the list, and mock Express req/res objects to unit-test every Mongoose call inside the controller.|||Bọc skip/limit trong transaction đa tài liệu trên máy chủ mongod standalone cục bộ để khóa cứng danh sách, và giả lập đối tượng req/res của Express để unit-test mọi lệnh Mongoose ngay trong controller."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Lessons 2.4 and 2.5 pair both engineering patterns: (1) Cursor pagination with a unique tie-breaker ({ createdAt: -1, _id: -1 }) plus fetching limit + 1 rows (to compute hasMore without a separate count query) keeps scrolling stable even when timestamps tie or new documents arrive — and avoids the growing scan cost of deep skip(). (2) Separating the Repository layer and injecting it into createAppointmentService(repo) lets you unit-test business rules instantly on an in-memory Map repository in Node.js while plugging in the Mongoose adapter in production. Crucially, Lesson 2.4 & 2.5 emphasize that in-memory tests NEVER replace real MongoDB integration tests for partialFilterExpression, compound indexes, or real queries (which makes Option C the most subtle trap). Also note Option D fails on standalone mongod because MongoDB multi-document transactions require a Replica Set.|||Bài 2.4 và 2.5 ghép trọn hai mẫu kỹ thuật này: (1) Phân trang cursor kèm trường phá hòa duy nhất ({ createdAt: -1, _id: -1 }) và mẹo lấy limit + 1 bản ghi (để tính hasMore mà không cần truy vấn đếm riêng) giữ thứ tự cuộn ổn định ngay cả khi trùng mili-giây hoặc có bản ghi mới — đồng thời tránh chi phí quét tăng dần khi skip sâu. (2) Tách tầng Repository rồi tiêm vào createAppointmentService(repo) giúp unit-test luật nghiệp vụ tức thì trên repository bộ nhớ (Map) bằng Node.js và cắm adapter Mongoose khi chạy thật. Quan trọng hơn, Bài 2.4 & 2.5 nhấn mạnh test bộ nhớ KHÔNG BAO GIỜ thay thế được integration test trên MongoDB thật để kiểm tra partialFilterExpression, compound index và truy vấn thật (đó là lý do Phương án C là bẫy tinh vi nhất). Ngoài ra Phương án D cũng sai vì transaction đa tài liệu trong MongoDB đòi hỏi Replica Set chứ không chạy trên mongod standalone."
          }
        ]
      },
    },
  ],
};
