/**
 * server-side-development-nodejs-express-mongodb — 🧪 Lab 4 — LabFlow REST API in MVC, EJS Forms & Handlebars Reports / 🧪 Lab 4 — LabFlow theo MVC 4 tầng, Form EJS chống XSS & Báo cáo Handlebars
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-sdn302/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/sdn302-lab-4.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T22:27.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-sdn302/chay/sdn302-lab-4/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 4 — LabFlow REST API in MVC, EJS Forms & Handlebars Reports|||🧪 Lab 4 — LabFlow theo MVC 4 tầng, Form EJS chống XSS & Báo cáo Handlebars",
  slug: "sdn302-lab-4",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay tái cấu trúc API đặt phòng LabFlow thành 4 tầng MVC (routes → controllers → services → models) với mã trạng thái REST chuẩn, unit-test service độc lập HTTP, vá 4 sự cố thật (REST sai mã, XSS trên EJS, thiếu urlencoded cho form POST, bẫy Mongoose prototype .lean() trên Handlebars) và tự chấm theo rubric 10 điểm.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Hands-on Lab 4 · REST API in MVC &amp; Server-Side Templating</span>
<h2>Refactor LabFlow into 4-Layer MVC REST API, Safe EJS Forms, and Lean Handlebars Reports</h2>
<p class="lead">Putting Mongoose queries directly inside <code>app.js</code> works for a 30-line demo, then falls apart the moment a React client and an internal admin page share the same backend. In this lab, you refactor <strong>LabFlow</strong> into a clean 4-layer MVC architecture (<code>routes → controllers → services → models</code>), prove your service layer runs without HTTP or MongoDB, and hunt down four real Chapter 4 bugs — broken REST status codes, Stored XSS in EJS, missing form body parsing, and the classic Handlebars Mongoose prototype trap.</p>

<h3>🎬 Scenario</h3>
<p>Your SWP391 team finished Sprint 2 (moving LabFlow to MongoDB 7 and Mongoose 9 in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-lab-3">Lab 3</a>). For Sprint 3, two groups need the backend ready before tonight&#39;s review: the <strong>React front-end team</strong> expects strict REST status codes and a consistent error envelope from <code>/api/rooms</code> and <code>/api/bookings</code>, while the <strong>campus lab manager</strong> needs two lightweight server-rendered pages — an EJS admin page (<code>/admin/rooms</code>) to view/add rooms via an HTML form, and a printable Handlebars report (<code>/reports/rooms</code>).</p>
<p>A teammate rushed a monolithic draft directly inside <code>app.js</code>. QA tested it and opened a blocker ticket listing <strong>four critical failures</strong>:</p>
<ul>
<li><strong>Bug 1 (Monolithic routes &amp; broken REST contract):</strong> Database calls sit directly in <code>app.js</code>; <code>GET /api/rooms/:id</code> returns <code>200 OK</code> with <code>null</code> when an ID does not exist; <code>POST /api/rooms</code> returns <code>200</code> instead of <code>201 Created</code> + <code>Location</code>; <code>PUT</code> skips validators; <code>DELETE</code> returns <code>200</code> instead of <code>204 No Content</code>; double-booking the same <code>(room, date, slot)</code> is not blocked; and <code>CastError</code> explodes with <code>500</code> while leaking <code>err.stack</code>.</li>
<li><strong>Bug 2 (Stored XSS in EJS):</strong> One room name contains <code>&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;</code>, and <code>views/admin/rooms.ejs</code> prints it with unescaped <code>&lt;%- room.name %&gt;</code> — shipping live executable JavaScript to every admin browser.</li>
<li><strong>Bug 3 (Dead HTML form submission):</strong> Submitting the form at <code>POST /admin/rooms</code> sends <code>application/x-www-form-urlencoded</code>, but <code>app.js</code> only mounts <code>express.json()</code> — leaving <code>req.body</code> as <code>undefined</code> and crashing with <code>500</code>.</li>
<li><strong>Bug 4 (Handlebars Mongoose prototype trap):</strong> <code>GET /reports/rooms</code> passes raw Mongoose Documents (without <code>.lean()</code>) into <code>express-handlebars</code>, so Handlebars blocks prototype property access, prints blank table cells (<code>undefined seats</code>, every room marked <code>[MAINT]</code>), and floods server <code>stderr</code> with security warnings.</li>
</ul>
<p><strong>Estimated time:</strong> 75–90 minutes (matching the 85-minute SDN302 Practical Exam pace). This lab integrates every Chapter 4 lesson:
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-6-restful-api">Slot 6 — RESTful API with Express, MongoDB &amp; Mongoose</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-1-rest-mvc">Deep-dive 4.1 — Full REST API with a service layer</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-7-ejs">Slot 7 — EJS</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-8-handlebars">Slot 8 — Handlebars</a>, and
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-2-templating">Deep-dive 4.2 — EJS &amp; Handlebars: forms, XSS &amp; Mongoose trap</a>.
Authentication and role protection for <code>/admin</code> come next in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-1-passwords-sessions">Chapter 5</a>.</p>

<div class="callout ok"><p><strong>Everyday mental models for Chapter 4:</strong> Think of <strong>4-layer MVC</strong> as a four-station restaurant: the <strong>Route</strong> is the host stand directing each URL + verb to the right table; the <strong>Controller</strong> is the waiter taking the HTTP order and delivering the plate with the right status card (<code>201</code>, <code>400</code>, <code>404</code>, <code>409</code>); the <strong>Service</strong> is the head chef enforcing house rules (never double-book a table, never seat guests in a room under maintenance) without caring whether the order came from a phone app (JSON) or the front desk (EJS form); and the <strong>Model</strong> is the sole pantry keeper allowed to open the MongoDB fridge. Using unescaped <code>&lt;%- %&gt;</code> in EJS is like pinning a stranger&#39;s note onto the admin megaphone board so it runs any command written inside it. Calling <code>.lean()</code> for Handlebars is like pulling a document out of its locked Mongoose folder onto a flat sheet of paper so the template printer can read every field safely.</p></div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Clients (React / curl / Admin Browser)</span><span class="lz-v">Calls <code>/api/*</code> for JSON (API-first) and <code>/admin/rooms</code> or <code>/reports/rooms</code> for server-rendered HTML (SSR).</span></div>
<div class="lz-layer"><span class="lz-k">Routes (routes/*.routes.js)</span><span class="lz-v">Pure URL + HTTP method wiring only — zero database queries, zero business rules.</span></div>
<div class="lz-layer"><span class="lz-k">Controllers (controllers/*.controller.js)</span><span class="lz-v">Reads <code>req</code>, delegates to services, returns REST status codes + <code>Location</code> (JSON) or calls <code>res.render()</code> / <code>res.redirect()</code> (SSR).</span></div>
<div class="lz-layer"><span class="lz-k">Services (services/*.service.js)</span><span class="lz-v">Pure business logic (duplicate slot check, maintenance guard, <code>.lean()</code> reads) with zero knowledge of <code>req</code>/<code>res</code> — reused by API, EJS, Handlebars, and unit tests.</span></div>
<div class="lz-layer"><span class="lz-k">Models + MongoDB 7 (models/*.js)</span><span class="lz-v">The only layer touching MongoDB (<code>Room</code>, <code>Booking</code> schemas, unique indexes, validators).</span></div>
</div>

<div class="note-ct"><p><strong>Real-world connection (cuongthai.com):</strong> On <strong>02/07/2026</strong>, a partial build deployed to production missed mounting <code>/api/v1/gifs</code> and returned <code>404</code>, which led cuongthai.com to add a post-deploy smoke test checking core routes; and on <strong>03/07/2026</strong>, a schema mismatch during overlapping deploys triggered <code>500</code> errors on the feed. When every route obeys a strict HTTP status contract (<code>200/201/204/400/404/409</code> instead of returning <code>200 null</code> or leaking <code>500</code> stack traces), automated checks like <code>verify.mjs</code> catch regressions in seconds.</p></div>

<h3>🎯 Goals and done-when</h3>
<p>By completing this lab from scratch with your own hands, you will be able to:</p>
<ul>
<li>Split a monolithic Express app into 4 clean layers (<code>routes → controllers → services → models</code>) plus a centralized 4-parameter error handler with a consistent <code>{ error }</code> JSON envelope.</li>
<li>Return exact REST status codes (<code>200</code>, <code>201</code> + <code>Location</code>, <code>204</code>, <code>400</code>, <code>404</code>, <code>409</code>, safe <code>500</code>) and enforce business rules (slot conflict and maintenance checks) inside the service layer.</li>
<li>Write fast <code>node:test</code> unit tests against a service using fake models — with zero Express server and zero MongoDB connection.</li>
<li>Render server-side HTML with <strong>EJS</strong> (partials via <code>&lt;%- include() %&gt;</code>, XSS defense via <code>&lt;%= %&gt;</code>, HTML form parsing via <code>express.urlencoded</code>, PRG <code>302</code> redirect, and <code>400</code> error banner re-render).</li>
<li>Render server-side HTML with <strong>Handlebars</strong> (<code>express-handlebars</code> layout with <code>{{{body}}}</code>, partial <code>{{&gt; roomRow}}</code>, custom helpers, and <code>.lean()</code> to eliminate Mongoose prototype access blocks).</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when:</strong></p><ul><li>You first reproduce all 4 bugs (including REST Bugs 1a–1f) on the starter project, observe each symptom directly in your terminal, and record the 4 bugs in <code>NOTES.md</code>.</li><li><code>node --test --test-reporter=spec test-service.mjs</code> passes <strong>4/4 unit tests</strong> (3 core cases + 1 <code>MAINTENANCE</code> guard) without starting Express or MongoDB.</li><li><code>node verify.mjs</code> passes <strong>12/12 checks</strong> against your refactored server on port <code>9999</code> (after running <code>npm run seed</code>), and <code>grep -c &quot;Access has been denied&quot; err.log</code> prints <code>0</code>.</li><li>Your submission directory includes <code>NOTES.md</code> and <code>.env.example</code>, and excludes <code>node_modules/</code>, <code>.env</code>, and <code>err.log</code> (PE rule).</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Prerequisites:</strong> Node.js 22 LTS or newer (verified on the authoring machine with macOS arm64, Node 26.8.1, Express 5.3.0, Mongoose 9.11.4, EJS 7.0.2, <code>express-handlebars</code> 9.0.4, and MongoDB 7.0.48), plus MongoDB 7 running locally (Docker <code>mongo:7</code>, MongoDB Community Server, or Atlas free tier) and <code>curl</code> / Postman. <em>Note on ports and masked values:</em> the authoring machine ran MongoDB and Express on isolated temporary ports and masked random MongoDB IDs/timestamps as <code>&lt;id&gt;</code> and <code>&lt;iso-time&gt;</code> (and hid <code>__v</code>) so outputs stay reproducible; on your machine, use port <code>27017</code> for MongoDB and <code>9999</code> for Express (FPTU PE convention) — your ObjectIds and timestamps will differ.</p>

<p><strong>Step 1 — Generate the complete starter project locally.</strong> Copy and run this single bash command in an empty workspace folder. It creates the full starter directory (<code>labflow-lab4/</code>) containing all 15 files with the four intentional bugs ready for Task 1:</p>
<pre><code class="language-bash">mkdir -p labflow-lab4/models labflow-lab4/views/partials labflow-lab4/views/admin labflow-lab4/views/layouts labflow-lab4/views/reports
cd labflow-lab4

cat &gt; .env.example &lt;&lt; 'EOF'
PORT=9999
MONGODB_URI=mongodb://127.0.0.1:27017/labflow_lab4
EOF

cat &gt; package.json &lt;&lt; 'EOF'
{
  "name": "labflow-lab4",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "seed": "node seed.js",
    "start": "node --env-file=.env server.js",
    "test": "node --test test-service.mjs",
    "verify": "node verify.mjs"
  },
  "dependencies": {
    "ejs": "^7.0.2",
    "express": "^5.3.0",
    "express-handlebars": "^9.0.4",
    "mongoose": "^9.11.4"
  }
}
EOF

cat &gt; models/Room.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    building: { type: String, required: true, enum: ['Alpha', 'Beta', 'Delta'] },
    seats: { type: Number, required: true, min: [1, 'seats must be &gt;= 1'], max: 120 },
    status: { type: String, enum: ['AVAILABLE', 'MAINTENANCE'], default: 'AVAILABLE' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
EOF

cat &gt; models/Booking.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    borrowerName: { type: String, required: true, trim: true },
    studentCode: { type: String, required: true, uppercase: true, trim: true },
    purpose: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    slot: { type: String, required: true, enum: ['S1', 'S2', 'S3', 'S4'] },
    status: { type: String, enum: ['CONFIRMED', 'CANCELLED'], default: 'CONFIRMED' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
EOF

cat &gt; seed.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab4';
  await mongoose.connect(uri);
  try {
    await Promise.all([Booking.deleteMany({}), Room.deleteMany({})]);
    const rooms = await Room.create([
      { code: 'AL-301', name: 'AI &amp; Embedded Lab', building: 'Alpha', seats: 36, status: 'AVAILABLE' },
      { code: 'BE-204', name: 'Web Studio &lt;script&gt;alert("xss")&lt;/script&gt;', building: 'Beta', seats: 40, status: 'AVAILABLE' },
      { code: 'DE-102', name: 'IoT Hardware Lab', building: 'Delta', seats: 24, status: 'MAINTENANCE' },
    ]);
    await Booking.create({
      room: rooms[0]._id,
      borrowerName: 'Nguyen Minh Cuong',
      studentCode: 'SE180101',
      purpose: 'On thi PE SDN302',
      date: '2026-12-15',
      slot: 'S2',
    });
    console.log('Seeded: ' + rooms.length + ' rooms, 1 booking');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; app.js &lt;&lt; 'EOF'
const path = require('node:path');
const express = require('express');
const { engine } = require('express-handlebars');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

const app = express();
app.use(express.json());
// BUG 3: missing express.urlencoded({ extended: true }) for HTML form POST

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.engine(
  'handlebars',
  engine({
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'views', 'layouts'),
    partialsDir: path.join(__dirname, 'views', 'partials'),
    helpers: {
      formatSeats: (n) =&gt; n + ' seats',
      statusBadge: (s) =&gt; (s === 'AVAILABLE' ? '[OPEN]' : '[MAINT]'),
    },
  })
);

// TODO (Task 2): refactor API into routes/ -&gt; controllers/ -&gt; services/ -&gt; models/
// BUG 1: database queries live in app.js, wrong REST status codes (200 null, 200 on delete, no overlap check)
app.get('/api/rooms', async (req, res) =&gt; {
  const rooms = await Room.find().sort({ code: 1 });
  res.json(rooms);
});

app.get('/api/rooms/:id', async (req, res) =&gt; {
  const room = await Room.findById(req.params.id);
  // BUG 1a: returns 200 OK with null instead of 404 Not Found
  res.json(room);
});

app.post('/api/rooms', async (req, res) =&gt; {
  const room = await Room.create(req.body);
  // BUG 1b: returns 200 OK instead of 201 Created + Location header
  res.json(room);
});

app.put('/api/rooms/:id', async (req, res) =&gt; {
  // BUG 1c: missing runValidators: true and returnDocument: 'after'
  const room = await Room.findByIdAndUpdate(req.params.id, req.body);
  res.json(room);
});

app.delete('/api/rooms/:id', async (req, res) =&gt; {
  await Room.findByIdAndDelete(req.params.id);
  // BUG 1d: returns 200 instead of 204 No Content (and ignores missing id)
  res.json({ deleted: true });
});

app.get('/api/bookings', async (req, res) =&gt; {
  const bookings = await Booking.find().populate('room', 'code name building').sort({ date: 1, slot: 1 });
  res.json(bookings);
});

app.post('/api/bookings', async (req, res) =&gt; {
  // BUG 1e: no duplicate (room, date, slot) check, no 404 when room missing
  const booking = await Booking.create(req.body);
  res.status(201).json(booking);
});

// TODO (Task 4): move SSR admin routes to routes/admin.routes.js + controllers/admin.controller.js
app.get('/admin/rooms', async (req, res) =&gt; {
  const rooms = await Room.find().sort({ code: 1 });
  res.render('admin/rooms', { title: 'LabFlow Admin', rooms, error: null, created: req.query.created === '1' });
});

app.post('/admin/rooms', async (req, res) =&gt; {
  // Crashes because BUG 3 left req.body undefined on urlencoded forms
  const { code, name, building, seats } = req.body;
  await Room.create({ code, name, building, seats: Number(seats) });
  res.redirect('/admin/rooms?created=1');
});

// TODO (Task 5): fix Mongoose prototype trap (.lean()) and move to report controller
app.get('/reports/rooms', async (req, res) =&gt; {
  // BUG 4: passing raw Mongoose Documents (without .lean()) into Handlebars
  const rooms = await Room.find().sort({ code: 1 });
  res.render('reports/rooms.handlebars', {
    title: 'LabFlow Room Report',
    total: rooms.length,
    rooms,
  });
});

// BUG 1f: raw error handler returns 500 for CastError/ValidationError/11000 and leaks stack trace
app.use((err, req, res, next) =&gt; {
  res.status(500).json({ error: err.message, stack: err.stack });
});

module.exports = app;
EOF

cat &gt; server.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');
const app = require('./app');

const PORT = Number(process.env.PORT) || 9999;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab4';

async function start() {
  await mongoose.connect(MONGODB_URI);
  const server = app.listen(PORT, '127.0.0.1', () =&gt; {
    console.log('LabFlow Lab 4 listening on http://127.0.0.1:' + PORT);
  });
  const shutdown = async () =&gt; {
    server.close();
    await mongoose.disconnect();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) =&gt; {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
EOF

cat &gt; views/partials/header.ejs &lt;&lt; 'EOF'
&lt;!doctype html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8" /&gt;
  &lt;title&gt;&lt;%= title %&gt;&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header&gt;&lt;h1&gt;LabFlow — &lt;%= title %&gt;&lt;/h1&gt;&lt;/header&gt;
  &lt;main&gt;
EOF

cat &gt; views/partials/footer.ejs &lt;&lt; 'EOF'
  &lt;/main&gt;
  &lt;footer&gt;&lt;small&gt;LabFlow Campus System (SSR)&lt;/small&gt;&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;
EOF

cat &gt; views/admin/rooms.ejs &lt;&lt; 'EOF'
&lt;%- include('../partials/header', { title }) %&gt;
&lt;%# EJS comment: this line is never sent to the browser %&gt;
&lt;% if (created) { %&gt;
  &lt;p class="banner-ok"&gt;Room created successfully.&lt;/p&gt;
&lt;% } %&gt;
&lt;% if (error) { %&gt;
  &lt;p class="banner-err"&gt;&lt;%= error %&gt;&lt;/p&gt;
&lt;% } %&gt;
&lt;section&gt;
  &lt;h2&gt;Lab Rooms (&lt;%= rooms.length %&gt;)&lt;/h2&gt;
  &lt;ul&gt;
    &lt;% rooms.forEach((room) =&gt; { %&gt;
      &lt;li&gt;
        &lt;strong&gt;&lt;%= room.code %&gt;&lt;/strong&gt; —
        &lt;!-- BUG 2 (XSS): unescaped output &lt;%- %&gt; renders raw HTML/script tags! --&gt;
        &lt;%- room.name %&gt; (&lt;%= room.building %&gt;, &lt;%= room.seats %&gt; seats)
      &lt;/li&gt;
    &lt;% }) %&gt;
  &lt;/ul&gt;
&lt;/section&gt;
&lt;section&gt;
  &lt;h2&gt;Add Room&lt;/h2&gt;
  &lt;form method="POST" action="/admin/rooms"&gt;
    &lt;input name="code" placeholder="AL-405" required /&gt;
    &lt;input name="name" placeholder="Room name" required /&gt;
    &lt;input name="building" placeholder="Alpha | Beta | Delta" required /&gt;
    &lt;input name="seats" type="number" required /&gt;
    &lt;button type="submit"&gt;Create&lt;/button&gt;
  &lt;/form&gt;
&lt;/section&gt;
&lt;%- include('../partials/footer') %&gt;
EOF

cat &gt; views/layouts/main.handlebars &lt;&lt; 'EOF'
&lt;!doctype html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8" /&gt;
  &lt;title&gt;{{title}}&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header&gt;&lt;h1&gt;{{title}}&lt;/h1&gt;&lt;/header&gt;
  &lt;main&gt;{{{body}}}&lt;/main&gt;
  &lt;footer&gt;&lt;small&gt;Generated by Handlebars&lt;/small&gt;&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;
EOF

cat &gt; views/partials/roomRow.handlebars &lt;&lt; 'EOF'
&lt;tr&gt;
  &lt;td&gt;{{code}}&lt;/td&gt;
  &lt;td&gt;{{name}}&lt;/td&gt;
  &lt;td&gt;{{building}}&lt;/td&gt;
  &lt;td&gt;{{formatSeats seats}}&lt;/td&gt;
  &lt;td&gt;{{statusBadge status}}&lt;/td&gt;
&lt;/tr&gt;
EOF

cat &gt; views/reports/rooms.handlebars &lt;&lt; 'EOF'
&lt;p&gt;Total rooms: {{total}}&lt;/p&gt;
{{#if rooms.length}}
&lt;table&gt;
  &lt;thead&gt;
    &lt;tr&gt;&lt;th&gt;Code&lt;/th&gt;&lt;th&gt;Name&lt;/th&gt;&lt;th&gt;Building&lt;/th&gt;&lt;th&gt;Capacity&lt;/th&gt;&lt;th&gt;Status&lt;/th&gt;&lt;/tr&gt;
  &lt;/thead&gt;
  &lt;tbody&gt;
    {{#each rooms}}
      {{&gt; roomRow}}
    {{/each}}
  &lt;/tbody&gt;
&lt;/table&gt;
{{else}}
  &lt;p&gt;No rooms found.&lt;/p&gt;
{{/if}}
EOF

cat &gt; test-service.mjs &lt;&lt; 'EOF'
// TODO (Task 3): Unit-test bookingService WITHOUT Express or MongoDB.
// After creating services/booking.service.js, import createBookingService and verify:
// 1) throws AppError with status 404 when room does not exist
// 2) throws AppError with status 409 when (room, date, slot) is already CONFIRMED
// 3) throws AppError with status 409 when room is under MAINTENANCE (optional 4th test)
// 4) creates booking cleanly when slot is free
import test from 'node:test';
import assert from 'node:assert/strict';

test('TODO: implement service unit tests in Task 3', () =&gt; {
  assert.fail('Complete Task 3: replace this placeholder with real service unit tests');
});
EOF

cat &gt; verify.mjs &lt;&lt; 'EOF'
// Automated verification for Lab 4 (12 checks: REST MVC + EJS + Handlebars)
const BASE = process.env.BASE_URL || 'http://127.0.0.1:' + (process.env.PORT || 9999);
let passed = 0;
let failed = 0;

async function check(name, fn) {
  try {
    await fn();
    passed++;
    console.log('PASS [' + passed + '] ' + name);
  } catch (err) {
    failed++;
    console.log('FAIL ' + name + ' -&gt; ' + err.message);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

let createdRoomId = null;
let seededRoomId = null;

await check('1. GET /api/rooms returns 200 and seeded array', async () =&gt; {
  const res = await fetch(BASE + '/api/rooms');
  const data = await res.json();
  assert(res.status === 200, 'expected 200, got ' + res.status);
  assert(Array.isArray(data) &amp;&amp; data.length &gt;= 3, 'expected &gt;= 3 rooms');
  const al301 = data.find((r) =&gt; r.code === 'AL-301');
  assert(al301, 'AL-301 not found');
  seededRoomId = al301._id;
});

await check('2. GET /api/rooms/:id missing id -&gt; 404 with { error }', async () =&gt; {
  const res = await fetch(BASE + '/api/rooms/000000000000000000000000');
  const data = await res.json();
  assert(res.status === 404, 'expected 404, got ' + res.status);
  assert(typeof data.error === 'string' &amp;&amp; !data.stack, 'expected { error } without stack');
});

await check('3. GET /api/rooms/bad-id -&gt; 400 CastError (not 500)', async () =&gt; {
  const res = await fetch(BASE + '/api/rooms/not-an-objectid');
  const data = await res.json();
  assert(res.status === 400, 'expected 400, got ' + res.status);
  assert(typeof data.error === 'string' &amp;&amp; !data.stack, 'expected clean { error }');
});

await check('4. POST /api/rooms -&gt; 201 Created + Location header', async () =&gt; {
  const res = await fetch(BASE + '/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'AL-405', name: 'Cloud Lab', building: 'Alpha', seats: 30 }),
  });
  const data = await res.json();
  assert(res.status === 201, 'expected 201, got ' + res.status);
  const loc = res.headers.get('location') || '';
  assert(loc.includes('/api/rooms/' + data._id), 'missing Location header, got: ' + loc);
  createdRoomId = data._id;
});

await check('5. POST /api/rooms duplicate code -&gt; 409 Conflict', async () =&gt; {
  const res = await fetch(BASE + '/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'AL-405', name: 'Duplicate', building: 'Alpha', seats: 20 }),
  });
  const data = await res.json();
  assert(res.status === 409, 'expected 409, got ' + res.status);
  assert(typeof data.error === 'string', 'expected { error }');
});

await check('6. PUT /api/rooms/:id runs validators (seats -5 -&gt; 400) &amp; returns updated doc', async () =&gt; {
  const bad = await fetch(BASE + '/api/rooms/' + createdRoomId, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ seats: -5 }),
  });
  assert(bad.status === 400, 'expected 400 on seats -5, got ' + bad.status);

  const ok = await fetch(BASE + '/api/rooms/' + createdRoomId, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ seats: 42 }),
  });
  const updated = await ok.json();
  assert(ok.status === 200 &amp;&amp; updated.seats === 42, 'expected 200 with seats=42');
});

await check('7. POST /api/bookings rejects duplicate (room, date, slot) -&gt; 409 Conflict', async () =&gt; {
  const res = await fetch(BASE + '/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      room: seededRoomId,
      borrowerName: 'Tran Bao An',
      studentCode: 'SE180205',
      purpose: 'Overlap attempt',
      date: '2026-12-15',
      slot: 'S2',
    }),
  });
  const data = await res.json();
  assert(res.status === 409, 'expected 409 on slot conflict, got ' + res.status);
  assert(typeof data.error === 'string', 'expected { error }');
});

await check('8. DELETE /api/rooms/:id -&gt; 204 No Content (and 404 on second delete)', async () =&gt; {
  const del1 = await fetch(BASE + '/api/rooms/' + createdRoomId, { method: 'DELETE' });
  assert(del1.status === 204, 'expected 204, got ' + del1.status);
  const body1 = await del1.text();
  assert(body1 === '', 'expected empty body for 204');
  const del2 = await fetch(BASE + '/api/rooms/' + createdRoomId, { method: 'DELETE' });
  assert(del2.status === 404, 'expected 404 on deleting missing id, got ' + del2.status);
});

await check('9. GET /admin/rooms (EJS) escapes XSS payload safely', async () =&gt; {
  const res = await fetch(BASE + '/admin/rooms');
  const html = await res.text();
  assert(res.status === 200, 'expected 200, got ' + res.status);
  assert(!html.includes('&lt;script&gt;alert("xss")&lt;/script&gt;'), 'XSS STILL LIVE in EJS output!');
  assert(html.includes('&amp;lt;script&amp;gt;alert(&amp;#34;xss&amp;#34;)&amp;lt;/script&amp;gt;'), 'escaped payload not found');
});

await check('10. POST /admin/rooms (urlencoded form) creates room -&gt; 302 PRG redirect', async () =&gt; {
  const form = new URLSearchParams({
    code: 'BE-309',
    name: 'Network Lab',
    building: 'Beta',
    seats: '28',
  });
  const res = await fetch(BASE + '/admin/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
    redirect: 'manual',
  });
  assert(res.status === 302, 'expected 302 redirect, got ' + res.status);
  assert(res.headers.get('location') === '/admin/rooms?created=1', 'unexpected redirect location');
});

await check('11. POST /admin/rooms invalid form input -&gt; 400 EJS re-render with banner', async () =&gt; {
  const form = new URLSearchParams({
    code: 'BAD-1',
    name: 'Invalid Room',
    building: 'Unknown',
    seats: '-2',
  });
  const res = await fetch(BASE + '/admin/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
    redirect: 'manual',
  });
  const html = await res.text();
  assert(res.status === 400, 'expected 400, got ' + res.status);
  assert(html.includes('class="banner-err"'), 'missing error banner in EJS form');
});

await check('12. GET /reports/rooms (Handlebars) renders lean data, partials, helpers &amp; escapes XSS', async () =&gt; {
  const res = await fetch(BASE + '/reports/rooms');
  const html = await res.text();
  assert(res.status === 200, 'expected 200, got ' + res.status);
  assert(html.includes('&lt;td&gt;AL-301&lt;/td&gt;'), 'missing room code AL-301 (did you forget .lean()?)');
  assert(html.includes('&lt;td&gt;36 seats&lt;/td&gt;'), 'missing formatSeats helper output');
  assert(html.includes('&lt;td&gt;[OPEN]&lt;/td&gt;') &amp;&amp; html.includes('&lt;td&gt;[MAINT]&lt;/td&gt;'), 'missing statusBadge helper output');
  assert(!html.includes('&lt;script&gt;alert("xss")&lt;/script&gt;'), 'XSS leaked in Handlebars!');
});

console.log('SUMMARY: ' + passed + '/' + (passed + failed) + ' passed');
if (failed &gt; 0) process.exit(1);
EOF
</code></pre>

<p><strong>Step 2 — Start MongoDB, install dependencies, configure <code>.env</code>, seed data, and boot the starter server:</strong></p>
<pre><code class="language-bash"># 1. Start MongoDB 7 via Docker (skip if local mongod or Atlas is ready)
docker run -d --name sdn-mongo -p 127.0.0.1:27017:27017 mongo:7

# 2. Install packages, copy env file, seed data, and start server on port 9999
cd labflow-lab4
npm install
cp .env.example .env
npm run seed
npm start</code></pre>

<p>Your starter folder layout looks like this before refactoring:</p>
<pre><code class="language-text">labflow-lab4/
├── .env.example              # Safe env template (PORT=9999, MONGODB_URI)
├── package.json              # CommonJS project + npm scripts
├── server.js                 # Connects MongoDB and listens on PORT
├── seed.js                   # Resets DB with 3 rooms (1 XSS test name) + 1 booking
├── app.js                    # Starter monolith with Bugs 1, 3, 4 + TODOs
├── test-service.mjs          # TODO (Task 3): unit-test service without HTTP/DB
├── verify.mjs                # Task 6: 12 automated acceptance checks
├── models/
│   ├── Room.js
│   └── Booking.js
└── views/
    ├── partials/
    │   ├── header.ejs
    │   ├── footer.ejs
    │   └── roomRow.handlebars
    ├── admin/
    │   └── rooms.ejs         # BUG 2: &lt;%- room.name %&gt; leaks raw &lt;script&gt;
    ├── layouts/
    │   └── main.handlebars
    └── reports/
        └── rooms.handlebars</code></pre>

<h3>🛠 Tasks</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Reproduce 4 bugs</span><span class="lz-d">Trigger REST Bugs 1a–1f, live XSS, form crash, and blank Handlebars table, then log them in <code>NOTES.md</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2a</span><span class="lz-t">Error layer &amp; Rooms</span><span class="lz-d">Create <code>AppError</code>, <code>errorHandler</code>, and 4-layer <code>room.*</code>, remove old inline room/error handlers, and test via <code>curl</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2b</span><span class="lz-t">Bookings MVC &amp; rules</span><span class="lz-d">Create 4-layer <code>booking.*</code> with string/date checks, maintenance guard, and slot-conflict <code>409</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Unit-test service</span><span class="lz-d">Run 4 <code>node:test</code> checks on <code>bookingService</code> with fake models — zero HTTP, zero DB.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Fix EJS &amp; form</span><span class="lz-d">Escape XSS with <code>&lt;%= %&gt;</code>, mount <code>express.urlencoded</code>, add PRG <code>302</code> + <code>400</code> error banner.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Fix Handlebars</span><span class="lz-d">Render <code>reports/rooms.handlebars</code> with <code>.lean()</code> so layout, partial, and helpers print all rows with 0 warnings.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Verify 12/12 + PE</span><span class="lz-d">Re-seed, pass 12/12 in <code>verify.mjs</code>, verify <code>0</code> warnings in <code>err.log</code>, and audit PE hygiene.</span></div>
</div>

<h4>Task 1 — Reproduce all 4 bugs on the starter server (Diagnose before fixing)</h4>
<p><strong>Why this step matters:</strong> Senior engineers never patch blind. Reproducing each failure first proves you understand the exact contract violated in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-6-restful-api">Slot 6</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-7-ejs">Slot 7</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-8-handlebars">Slot 8</a>, and <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-2-templating">Deep-dive 4.2</a>, and gives you a before/after baseline.</p>
<p><strong>What to do:</strong> Keep the starter server running on port <code>9999</code> in Terminal 1, and run these diagnostic probes in Terminal 2 to reproduce every bug — including REST Bugs 1a through 1f — while watching Terminal 1&#39;s stderr when calling <code>/reports/rooms</code>. Then create a file <code>NOTES.md</code> in <code>labflow-lab4/</code> with <strong>4 short entries</strong> (one per bug: <strong>bug &amp; symptom · offending file &amp; line · planned fix</strong>):</p>
<pre><code class="language-bash"># Bug 1a: missing ObjectId returns 200 null instead of 404
curl -i http://127.0.0.1:9999/api/rooms/000000000000000000000000

# Bug 1b: POST /api/rooms returns 200 OK (no 201, no Location header); copy its _id as &lt;ROOM_ID&gt;
curl -i -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"code":"AL-405","name":"Cloud Lab","building":"Alpha","seats":30}'

# Bug 1c: PUT with seats -5 skips validator (returns 200 + old doc while saving -5 in DB!)
curl -i -X PUT http://127.0.0.1:9999/api/rooms/&lt;ROOM_ID&gt; &#92;
  -H "Content-Type: application/json" -d '{"seats":-5}'
curl -s http://127.0.0.1:9999/api/rooms/&lt;ROOM_ID&gt;

# Bug 1d: DELETE returns 200 {"deleted":true} instead of 204 No Content
curl -i -X DELETE http://127.0.0.1:9999/api/rooms/&lt;ROOM_ID&gt;

# Bug 1e: grab AL-301's _id (&lt;AL301_ID&gt;), then POST a duplicate booking for 2026-12-15 S2 -&gt; returns 201!
curl -s http://127.0.0.1:9999/api/rooms
curl -i -X POST http://127.0.0.1:9999/api/bookings &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"room":"&lt;AL301_ID&gt;","borrowerName":"Tran Bao An","studentCode":"SE180205","purpose":"Overlap test","date":"2026-12-15","slot":"S2"}'

# Bug 1f: malformed id returns 500 + leaks stack trace instead of 400
curl -i http://127.0.0.1:9999/api/rooms/not-an-objectid

# Bug 2: EJS admin page renders live &lt;script&gt; tag (Stored XSS!)
curl -s http://127.0.0.1:9999/admin/rooms | grep "Web Studio"

# Bug 3: HTML form POST fails because express.urlencoded() is missing
curl -i -X POST http://127.0.0.1:9999/admin/rooms &#92;
  -H "Content-Type: application/x-www-form-urlencoded" &#92;
  -d "code=BE-309&amp;name=Network+Lab&amp;building=Beta&amp;seats=28"

# Bug 4: Handlebars table renders empty cells + prototype warning in server terminal
curl -s http://127.0.0.1:9999/reports/rooms

# Clean up the duplicate booking from Bug 1e before starting Task 2
npm run seed</code></pre>
<p><strong>Expected output (recorded from running the starter app against MongoDB 7.0.48):</strong></p>
<div class="out"># seed.js (starter)
Seeded: 3 rooms, 1 booking

# BUG 1a — GET /api/rooms/000000000000000000000000 (missing id)
HTTP 200 | body: null

# BUG 1b — POST /api/rooms (returns 200 without Location header)
HTTP 200 | Location: null | code: AL-405

# BUG 1c — PUT /api/rooms/&lt;id&gt; with seats: -5 (skips validator &amp; returns old doc)
HTTP 200 | returnedSeats: 30 | savedInDbSeats: -5

# BUG 1d — DELETE /api/rooms/&lt;id&gt; (returns 200 instead of 204)
HTTP 200 | body: {"deleted":true}

# BUG 1e — POST /api/bookings (duplicate AL-301 + 2026-12-15 + S2 allowed)
HTTP 201 | duplicateBookingStatus: CONFIRMED | slot: S2

# BUG 1f — GET /api/rooms/not-an-objectid (bad id -&gt; CastError)
HTTP 500 | error: Cast to ObjectId failed for value "not-an-objectid" (type string) at path "_id" for model "Room" | leakedStack: true

# BUG 2 — GET /admin/rooms (EJS unescaped &lt;%- room.name %&gt; -&gt; XSS)
HTTP 200 | raw HTML line:
Web Studio &lt;script&gt;alert("xss")&lt;/script&gt; (Beta, 40 seats)

# BUG 3 — POST /admin/rooms (application/x-www-form-urlencoded without middleware)
HTTP 500 | error: Cannot destructure property 'code' of 'req.body' as it is undefined.

# BUG 4 — GET /reports/rooms (Handlebars without .lean())
HTTP 200 | rendered table rows:
  &lt;tr&gt;&lt;th&gt;Code&lt;/th&gt;&lt;th&gt;Name&lt;/th&gt;&lt;th&gt;Building&lt;/th&gt;&lt;th&gt;Capacity&lt;/th&gt;&lt;th&gt;Status&lt;/th&gt;&lt;/tr&gt;
  &lt;tr&gt; &lt;td&gt;&lt;/td&gt; &lt;td&gt;&lt;/td&gt; &lt;td&gt;&lt;/td&gt; &lt;td&gt;undefined seats&lt;/td&gt; &lt;td&gt;[MAINT]&lt;/td&gt; &lt;/tr&gt;
  &lt;tr&gt; &lt;td&gt;&lt;/td&gt; &lt;td&gt;&lt;/td&gt; &lt;td&gt;&lt;/td&gt; &lt;td&gt;undefined seats&lt;/td&gt; &lt;td&gt;[MAINT]&lt;/td&gt; &lt;/tr&gt;
# Server stderr (Handlebars prototype warning):
Handlebars: Access has been denied to resolve the property "code" because it is not an "own property" of its parent.
Handlebars: Access has been denied to resolve the property "name" because it is not an "own property" of its parent.</div>
<p><strong>Attacker lens (Stored XSS):</strong> Look closely at Bug 2&#39;s line: <code>Web Studio &lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;</code>. In a real system, an attacker replaces <code>alert(&quot;xss&quot;)</code> with a <code>fetch()</code> call that steals the admin&#39;s session cookie or triggers destructive admin actions the instant an admin opens <code>/admin/rooms</code>. Read deeper in the Node.js course: <a href="/courses/nodejs/learn?lessonSlug=nodejs-9-2-xss-va-sanitize">Lesson 9.2 — XSS and sanitization</a>.</p>
<p><strong>Done when:</strong> You have observed every symptom on your own machine (<code>200 null</code>, <code>200</code> on POST/PUT/DELETE, <code>201</code> on duplicate booking, <code>500</code> with leaked stack, raw <code>&lt;script&gt;</code> in <code>/admin/rooms</code>, <code>500</code> on form POST, and empty <code>&lt;td&gt;&lt;/td&gt;</code> cells + <code>Handlebars: Access has been denied</code> warning in Terminal 1), re-seeded the database, and written <code>NOTES.md</code> with 4 rows listing each bug, its offending file/line, and your planned fix.</p>

<h4>Task 2a — Core error layer + Rooms 4-layer MVC (<code>AppError</code>, <code>errorHandler</code>, <code>room.*</code>)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-1-rest-mvc">Deep-dive 4.1</a> and <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-6-restful-api">Slot 6</a> make 4-layer separation the backbone of the SDN302 Practical Exam. Refactoring <code>rooms</code> plus the centralized error handler first gives you a working checkpoint before adding booking business rules in Task 2b.</p>
<p><strong>What to do:</strong> Target folder layout across Tasks 2–5:</p>
<pre><code class="language-text">labflow-lab4/
├── utils/AppError.js
├── models/
│   ├── Room.js
│   └── Booking.js
├── services/
│   ├── room.service.js       # CRUD + listRoomsLean() with .lean()
│   └── booking.service.js    # Business rules (400 type/date, 404 room, 409 maintenance/slot overlap)
├── controllers/
│   ├── room.controller.js    # REST JSON: 200 / 201+Location / 204
│   ├── booking.controller.js # REST JSON: 200 / 201+Location
│   ├── admin.controller.js   # EJS SSR: GET list + POST form (302 PRG / 400 banner)
│   └── report.controller.js  # Handlebars SSR: passes .lean() plain objects
├── routes/
│   ├── room.routes.js
│   ├── booking.routes.js
│   ├── admin.routes.js
│   └── report.routes.js
├── middlewares/
│   └── errorHandler.js       # 400 CastError/ValidationError, 404, 409 (11000), 500 safe + server log
├── app.js
└── server.js</code></pre>
<ul>
<li>Create <code>utils/AppError.js</code> carrying <code>statusCode</code> and optional <code>details</code>.</li>
<li>Create <code>middlewares/errorHandler.js</code> (4 parameters: <code>err, req, res, next</code>) returning one consistent JSON shape <code>{ error }</code> (plus <code>details</code> for <code>ValidationError</code>): <code>AppError</code> → <code>err.statusCode</code>, <code>CastError</code> → <code>400</code>, <code>ValidationError</code> → <code>400</code>, MongoDB code <code>11000</code> → <code>409</code>, malformed JSON (<code>entity.parse.failed</code>) → <code>400</code>, and in the final fallback branch call <code>console.error(err)</code> on the server before returning <code>500</code> with <code>{ &quot;error&quot;: &quot;Internal server error&quot; }</code> — <strong>never</strong> exposing <code>err.stack</code> to clients. <em>Debugging habit:</em> whenever a request returns <code>500 Internal server error</code>, check Terminal 1 to read the real server-side stack trace from <code>console.error(err)</code>.</li>
<li>Create <code>services/room.service.js</code> with <code>listRooms</code>, <code>listRoomsLean</code> (using <code>.lean()</code>), <code>getRoomById</code> (throws <code>AppError(404)</code> when missing), <code>createRoom</code> (throws <code>AppError(400)</code> when required fields are missing or <code>seats</code> is not a number), <code>updateRoom</code> (uses <code>findByIdAndUpdate(id, allowed, { returnDocument: &#39;after&#39;, runValidators: true })</code> and throws <code>404</code> if missing), and <code>deleteRoom</code> (throws <code>404</code> if missing).</li>
<li>Create <code>controllers/room.controller.js</code> returning <code>200</code>, <code>201</code> + <code>res.location(&#39;/api/rooms/&#39; + room._id)</code>, and <code>204</code> (<code>res.status(204).end()</code> on delete), and <code>routes/room.routes.js</code> wiring URLs to controller methods only.</li>
<li>Update <code>app.js</code> in exact mounting order: <strong>delete</strong> the old inline <code>app.get/post/put/delete(&#39;/api/rooms...&#39;)</code> handlers and the old <code>app.use((err, req, res, next) =&gt; res.status(500)...)</code> handler; mount <code>app.use(&#39;/api/rooms&#39;, roomRoutes)</code> right after view engine setup; <strong>temporarily keep</strong> inline <code>/api/bookings</code> (until Task 2b) and <code>/admin</code>, <code>/reports</code> (until Tasks 4–5); then mount <code>app.use(&#39;/api&#39;, ...)</code> 404 fallback and finally <code>app.use(errorHandler)</code> at the very bottom.</li>
</ul>
<p>Restart your server and run this Task 2a checkpoint with <code>curl</code>:</p>
<pre><code class="language-bash"># 1. Create room AL-405 -&gt; expect 201 Created + Location header (copy its _id as &lt;ROOM_ID&gt;)
curl -i -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"code":"AL-405","name":"Cloud Lab","building":"Alpha","seats":30}'

# 2. Missing id -&gt; 404, malformed id -&gt; 400 CastError
curl -i http://127.0.0.1:9999/api/rooms/000000000000000000000000
curl -i http://127.0.0.1:9999/api/rooms/not-an-objectid

# 3. POST AL-405 a second time -&gt; expect 409 Conflict (MongoDB unique index 11000)
curl -i -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"code":"AL-405","name":"Duplicate","building":"Alpha","seats":10}'

# 4. Update with invalid seats -&gt; 400 (runValidators: true), then delete -&gt; 204 No Content
curl -i -X PUT http://127.0.0.1:9999/api/rooms/&lt;ROOM_ID&gt; &#92;
  -H "Content-Type: application/json" -d '{"seats":-5}'
curl -i -X DELETE http://127.0.0.1:9999/api/rooms/&lt;ROOM_ID&gt;</code></pre>
<p><strong>Expected output (IDs and timestamps masked as <code>&lt;id&gt;</code> and <code>&lt;iso-time&gt;</code>):</strong></p>
<div class="out"># seed.js
Seeded: 3 rooms, 1 booking

# POST /api/rooms -&gt; 201 Created + Location
HTTP 201 | Location: /api/rooms/&lt;id&gt;
{"code":"AL-405","name":"Cloud Lab","building":"Alpha","seats":30,"status":"AVAILABLE","_id":"&lt;id&gt;","createdAt":"&lt;iso-time&gt;","updatedAt":"&lt;iso-time&gt;"}

# GET /api/rooms/000000000000000000000000 -&gt; 404
HTTP 404 | {"error":"Room not found"}

# GET /api/rooms/not-an-objectid -&gt; 400 CastError
HTTP 400 | {"error":"Invalid identifier format: not-an-objectid"}

# POST /api/rooms (duplicate code) -&gt; 409 Conflict
HTTP 409 | {"error":"Duplicate value for code"}

# PUT /api/rooms/&lt;id&gt; (seats: -5) -&gt; 400 ValidationError
HTTP 400 | {"error":"Validation failed","details":["seats must be &gt;= 1"]}

# DELETE /api/rooms/&lt;id&gt; -&gt; 204 No Content
HTTP 204 | bodyLength: 0</div>
<p><strong>Done when:</strong> All <code>/api/rooms</code> endpoints run through <code>routes/ → controllers/ → services/ → models/</code>, old inline room routes and the old <code>500</code> error handler are deleted from <code>app.js</code>, and every checkpoint probe returns exact status codes (<code>201</code> + <code>Location</code>, <code>404</code>, <code>400</code>, <code>409</code>, <code>204</code>) with zero leaked <code>stack</code>.</p>

<h4>Task 2b — Bookings 4-layer MVC (<code>booking.*</code>) + input validation &amp; business rules</h4>
<p><strong>Why this step matters:</strong> Booking rules are where real backend bugs hide: trusting JSON body shapes blindly lets MongoDB query operators (like <code>{&quot;date&quot;:{&quot;$ne&quot;:null}}</code>) slip straight into <code>findOne()</code>, while missing domain guards allow booking rooms under maintenance or double-booking the same slot.</p>
<p><strong>What to do:</strong></p>
<ul>
<li>Create <code>services/booking.service.js</code> exposing a factory <code>createBookingService({ RoomModel, BookingModel })</code> plus default exports. Inside <code>createBooking</code>: check required fields (<code>400</code>); enforce <code>typeof room === &#39;string&#39;</code>, <code>typeof date === &#39;string&#39;</code>, <code>typeof slot === &#39;string&#39;</code> (<code>400</code>) so JSON objects such as <code>{&quot;$ne&quot;:null}</code> cannot become MongoDB operators; validate <code>date</code> against <code>/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/</code> (<code>400</code>); verify the room exists (<code>404</code>); reject rooms in <code>MAINTENANCE</code> (<code>409</code>); and reject duplicate <code>(room, date, slot, status: &#39;CONFIRMED&#39;)</code> bookings (<code>409</code>).</li>
<li>Create <code>controllers/booking.controller.js</code> (returning <code>200</code> on list, <code>201</code> + <code>Location</code> on create) and <code>routes/booking.routes.js</code>.</li>
<li>In <code>app.js</code>, <strong>delete</strong> the old inline <code>app.get/post(&#39;/api/bookings&#39;)</code> handlers and mount <code>app.use(&#39;/api/bookings&#39;, bookingRoutes)</code> right after <code>app.use(&#39;/api/rooms&#39;, roomRoutes)</code> — still keeping <code>/admin</code> and <code>/reports</code> temporarily until Tasks 4–5.</li>
</ul>
<p>Restart your server, grab the seeded room IDs, and test all three booking guards with <code>curl</code>:</p>
<pre><code class="language-bash"># 1. List rooms to copy _id of AL-301 (&lt;AL301_ID&gt;) and DE-102 (&lt;DE102_ID&gt;)
curl -s http://127.0.0.1:9999/api/rooms

# 2. Duplicate slot on AL-301 (2026-12-15, S2 already seeded) -&gt; expect 409 Conflict
curl -i -X POST http://127.0.0.1:9999/api/bookings &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"room":"&lt;AL301_ID&gt;","borrowerName":"Tran Bao An","studentCode":"SE180205","purpose":"Overlap check","date":"2026-12-15","slot":"S2"}'

# 3. Room DE-102 is under MAINTENANCE -&gt; expect 409 Conflict
curl -i -X POST http://127.0.0.1:9999/api/bookings &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"room":"&lt;DE102_ID&gt;","borrowerName":"Tran Bao An","studentCode":"SE180205","purpose":"Hardware lab test","date":"2026-12-16","slot":"S1"}'

# 4. MongoDB operator injection in date field -&gt; expect 400 Bad Request (NOT false 409)
curl -i -X POST http://127.0.0.1:9999/api/bookings &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"room":"&lt;AL301_ID&gt;","borrowerName":"Tran Bao An","studentCode":"SE180205","purpose":"Operator check","date":{"$ne":null},"slot":"S3"}'</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out"># POST /api/bookings (duplicate room+date+slot) -&gt; 409 Conflict
HTTP 409 | {"error":"Room is already booked for 2026-12-15 slot S2"}

# POST /api/bookings (room DE-102 in MAINTENANCE) -&gt; 409 Conflict
HTTP 409 | {"error":"Room is under maintenance and cannot be booked"}

# POST /api/bookings (non-string date {"$ne":null}) -&gt; 400 Bad Request
HTTP 400 | {"error":"room, date, and slot must be strings"}</div>
<p><strong>Done when:</strong> Inline <code>/api/bookings</code> routes are removed from <code>app.js</code>, duplicate slots and <code>MAINTENANCE</code> rooms both return <code>409</code>, and non-string operator objects or bad date formats return <code>400</code>.</p>

<h4>Task 3 — Prove service independence with HTTP-free unit tests (<code>node:test</code>)</h4>
<p><strong>Why this step matters:</strong> A common beginner question is &ldquo;why add a <code>services/</code> folder instead of putting logic in controllers?&rdquo; As explained in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-1-rest-mvc">Deep-dive 4.1</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-1-tang-va-trach-nhiem">Node.js Lesson 18.1 — Layers &amp; responsibilities</a>, a service that never touches <code>req</code> or <code>res</code> can be unit-tested in milliseconds using plain fake objects — no open port, no MongoDB container needed.</p>
<p><strong>What to do:</strong> Replace the placeholder in <code>test-service.mjs</code> with 4 real tests (3 core cases + 1 <code>MAINTENANCE</code> guard test) calling <code>createBookingService({ RoomModel, BookingModel })</code> using tiny fake objects:</p>
<ol>
<li><code>RoomModel.findById</code> returns <code>null</code> → asserts <code>createBooking</code> rejects with <code>statusCode === 404</code>.</li>
<li><code>RoomModel.findById</code> returns an <code>AVAILABLE</code> room and <code>BookingModel.findOne</code> returns an existing booking → asserts rejection with <code>statusCode === 409</code>.</li>
<li><code>RoomModel.findById</code> returns <code>{ _id: &#39;r-maint&#39;, status: &#39;MAINTENANCE&#39; }</code> → asserts rejection with <code>statusCode === 409</code> (proves the maintenance rule works without hitting MongoDB; optional bonus if you want to keep 3 core tests, included in the reference solution).</li>
<li><code>BookingModel.findOne</code> returns <code>null</code> → asserts <code>BookingModel.create</code> is called once and returns <code>status: &#39;CONFIRMED&#39;</code>.</li>
</ol>
<pre><code class="language-bash">node --test --test-reporter=spec test-service.mjs</code></pre>
<p><strong>Expected output (timing varies by machine; test counts and names match):</strong></p>
<div class="out">✔ rejects with 404 when room does not exist
✔ rejects with 409 when (room, date, slot) is already booked
✔ rejects with 409 when room is under MAINTENANCE
✔ creates booking cleanly when room is AVAILABLE and slot is free
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0</div>
<p><strong>Done when:</strong> All 4 tests pass even when MongoDB and your Express server are completely stopped.</p>

<h4>Task 4 — Fix the EJS admin page: patch XSS, parse form bodies, and add PRG + 400 error handling</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-7-ejs">Slot 7</a> and <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-2-templating">Deep-dive 4.2</a> highlight the three biggest server-side rendering traps: unescaped <code>&lt;%- %&gt;</code> opening Stored XSS, forgetting <code>express.urlencoded({ extended: true })</code> for HTML forms, and re-submitting POST forms on browser refresh when you forget Post-Redirect-Get (PRG).</p>
<p><strong>What to do:</strong></p>
<ul>
<li>In <code>app.js</code>, mount <code>app.use(express.urlencoded({ extended: true }))</code> right after <code>app.use(express.json())</code> (fixes <strong>Bug 3</strong>).</li>
<li>In <code>views/admin/rooms.ejs</code>, change <code>&lt;%- room.name %&gt;</code> to <code>&lt;%= room.name %&gt;</code> (fixes <strong>Bug 2</strong>). Keep <code>&lt;%- include(&#39;../partials/header&#39;, { title }) %&gt;</code> and <code>&lt;%- include(&#39;../partials/footer&#39;) %&gt;</code> with <code>&lt;%-</code> because trusted partial HTML must not be escaped!</li>
<li>Move <code>/admin/rooms</code> handlers into <code>routes/admin.routes.js</code> and <code>controllers/admin.controller.js</code>, reusing <code>roomService.listRooms()</code> and <code>roomService.createRoom(req.body)</code>.</li>
<li>On valid form submission, respond with <code>res.redirect(302, &#39;/admin/rooms?created=1&#39;)</code> (PRG). On validation or duplicate-code error (<code>400</code>, <code>ValidationError</code>, or <code>11000</code>), re-render <code>admin/rooms</code> with HTTP <code>400</code> and pass <code>error: message</code> so the <code>&lt;p class=&quot;banner-err&quot;&gt;</code> banner explains what went wrong without crashing.</li>
</ul>
<pre><code class="language-bash"># 1. Verify XSS payload is escaped in EJS HTML
curl -s http://127.0.0.1:9999/admin/rooms | grep "Web Studio"

# 2. Submit valid form -&gt; expect HTTP 302 Location: /admin/rooms?created=1
curl -i -X POST http://127.0.0.1:9999/admin/rooms &#92;
  -H "Content-Type: application/x-www-form-urlencoded" &#92;
  -d "code=BE-309&amp;name=Network+Lab&amp;building=Beta&amp;seats=28"

# 3. Submit invalid form -&gt; expect HTTP 400 + .banner-err in HTML
curl -i -X POST http://127.0.0.1:9999/admin/rooms &#92;
  -H "Content-Type: application/x-www-form-urlencoded" &#92;
  -d "code=BAD-1&amp;name=Invalid&amp;building=Unknown&amp;seats=-2"</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out"># GET /admin/rooms (EJS with &lt;%= room.name %&gt; -&gt; XSS escaped)
HTTP 200
Web Studio &amp;lt;script&amp;gt;alert(&amp;#34;xss&amp;#34;)&amp;lt;/script&amp;gt; (Beta, 40 seats)

# POST /admin/rooms (valid urlencoded form -&gt; 302 PRG)
HTTP 302 | Location: /admin/rooms?created=1

# POST /admin/rooms (invalid form -&gt; 400 re-render with banner)
HTTP 400
&lt;p class="banner-err"&gt;Room validation failed: building: &#96;Unknown&#96; is not a valid enum value for path &#96;building&#96;., seats: seats must be &amp;gt;= 1&lt;/p&gt;</div>
<p><strong>Done when:</strong> <code>GET /admin/rooms</code> outputs escaped <code>&amp;lt;script&amp;gt;alert(&amp;#34;xss&amp;#34;)&amp;lt;/script&amp;gt;</code>, valid form POST redirects with <code>302</code> to <code>/admin/rooms?created=1</code>, and invalid form POST returns <code>400</code> containing <code>class=&quot;banner-err&quot;</code>.</p>

<h4>Task 5 — Fix the Handlebars report page: layout, partial, helpers, and <code>.lean()</code></h4>
<p><strong>Why this step matters:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-8-handlebars">Slot 8</a> and <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-2-templating">Deep-dive 4.2</a> warn about the exact bug you saw in Task 1: Handlebars 4.6+ blocks reading properties defined on a prototype (like Mongoose Document getters) to prevent prototype-pollution attacks. You do <em>not</em> weaken Handlebars security — you pass plain JavaScript objects via Mongoose <code>.lean()</code>.</p>
<p><strong>What to do:</strong></p>
<ul>
<li>Create <code>routes/report.routes.js</code> and <code>controllers/report.controller.js</code>, calling <code>await roomService.listRoomsLean(req.query)</code> (which ends with <code>.lean()</code>) instead of <code>Room.find()</code>, and delete the old inline <code>/reports/rooms</code> route from <code>app.js</code>.</li>
<li><strong>Important:</strong> Inside <code>controllers/report.controller.js</code>, you <strong>must</strong> include the <code>.handlebars</code> extension — call <code>res.render(&#39;reports/rooms.handlebars&#39;, { title: &#39;LabFlow Room Report&#39;, total: rooms.length, rooms })</code>. Because <code>app.set(&#39;view engine&#39;, &#39;ejs&#39;)</code> makes EJS the default engine, writing <code>res.render(&#39;reports/rooms&#39;, ...)</code> without the suffix makes Express search for <code>views/reports/rooms.ejs</code> and fail with <code>Failed to lookup view</code>.</li>
<li>Verify <code>app.js</code> keeps <code>express-handlebars</code> wired with <code>defaultLayout: &#39;main&#39;</code> (<code>{{{body}}}</code>), <code>partialsDir</code> for <code>{{&gt; roomRow}}</code>, and both custom helpers <code>formatSeats</code> and <code>statusBadge</code>.</li>
<li>Notice that Handlebars escapes double quotes as <code>&amp;quot;</code> while EJS escapes them as <code>&amp;#34;</code> — both safely neutralize <code>&lt;script&gt;</code> inside <code>{{name}}</code>.</li>
</ul>
<pre><code class="language-bash"># Inspect Handlebars report rows and confirm 0 prototype warnings in server terminal
curl -s http://127.0.0.1:9999/reports/rooms</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out"># GET /reports/rooms (Handlebars with .lean() + partial + helpers)
HTTP 200
  &lt;tr&gt;&lt;th&gt;Code&lt;/th&gt;&lt;th&gt;Name&lt;/th&gt;&lt;th&gt;Building&lt;/th&gt;&lt;th&gt;Capacity&lt;/th&gt;&lt;th&gt;Status&lt;/th&gt;&lt;/tr&gt;
  &lt;tr&gt; &lt;td&gt;AL-301&lt;/td&gt; &lt;td&gt;AI &amp;amp; Embedded Lab&lt;/td&gt; &lt;td&gt;Alpha&lt;/td&gt; &lt;td&gt;36 seats&lt;/td&gt; &lt;td&gt;[OPEN]&lt;/td&gt; &lt;/tr&gt;
  &lt;tr&gt; &lt;td&gt;BE-204&lt;/td&gt; &lt;td&gt;Web Studio &amp;lt;script&amp;gt;alert(&amp;quot;xss&amp;quot;)&amp;lt;/script&amp;gt;&lt;/td&gt; &lt;td&gt;Beta&lt;/td&gt; &lt;td&gt;40 seats&lt;/td&gt; &lt;td&gt;[OPEN]&lt;/td&gt; &lt;/tr&gt;
  &lt;tr&gt; &lt;td&gt;BE-309&lt;/td&gt; &lt;td&gt;Network Lab&lt;/td&gt; &lt;td&gt;Beta&lt;/td&gt; &lt;td&gt;28 seats&lt;/td&gt; &lt;td&gt;[OPEN]&lt;/td&gt; &lt;/tr&gt;
  &lt;tr&gt; &lt;td&gt;DE-102&lt;/td&gt; &lt;td&gt;IoT Hardware Lab&lt;/td&gt; &lt;td&gt;Delta&lt;/td&gt; &lt;td&gt;24 seats&lt;/td&gt; &lt;td&gt;[MAINT]&lt;/td&gt; &lt;/tr&gt;
Handlebars prototype warnings in stderr: 0</div>
<p><strong>Done when:</strong> Every room row prints real <code>code</code>, <code>name</code> (with XSS escaped), <code>building</code>, <code>formatSeats</code> (<code>36 seats</code>), and <code>statusBadge</code> (<code>[OPEN]</code> / <code>[MAINT]</code>), and your server terminal logs <strong>zero</strong> <code>Handlebars: Access has been denied</code> warnings.</p>

<h4>Task 6 — Run the 12-check automated suite and audit PE submission hygiene</h4>
<p><strong>Why this step matters:</strong> On the 85-minute SDN302 Practical Exam (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-7-1-exam-question-bank">Lesson 7.1</a>), testing every route automatically catches last-minute regressions, and submitting <code>node_modules/</code> or <code>.env</code> can cost you your entire score.</p>
<p><strong>What to do:</strong> In Terminal 1, restart your server with stderr redirected to a log file (<code>npm start 2&gt; err.log</code>) so you can verify prototype warnings programmatically instead of only eyeballing the terminal. <strong>Always run <code>npm run seed</code> before every <code>node verify.mjs</code> run</strong> — check 10 inserts room <code>BE-309</code>, so running <code>verify.mjs</code> a second time without re-seeding hits duplicate code <code>11000</code> and fails check 10 with <code>400</code> instead of <code>302</code>:</p>
<pre><code class="language-bash"># Terminal 1: start server while capturing stderr to err.log
npm start 2&gt; err.log

# Terminal 2: ALWAYS re-seed before each verify run, then check 0 prototype warnings
npm run seed
node verify.mjs
grep -c "Access has been denied" err.log || true

# PE submission hygiene check (keep NOTES.md &amp; .env.example; remove err.log, .env, node_modules before zipping)
ls -la</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">PASS [1] 1. GET /api/rooms returns 200 and seeded array
PASS [2] 2. GET /api/rooms/:id missing id -&gt; 404 with { error }
PASS [3] 3. GET /api/rooms/bad-id -&gt; 400 CastError (not 500)
PASS [4] 4. POST /api/rooms -&gt; 201 Created + Location header
PASS [5] 5. POST /api/rooms duplicate code -&gt; 409 Conflict
PASS [6] 6. PUT /api/rooms/:id runs validators (seats -5 -&gt; 400) &amp; returns updated doc
PASS [7] 7. POST /api/bookings rejects duplicate (room, date, slot) -&gt; 409 Conflict
PASS [8] 8. DELETE /api/rooms/:id -&gt; 204 No Content (and 404 on second delete)
PASS [9] 9. GET /admin/rooms (EJS) escapes XSS payload safely
PASS [10] 10. POST /admin/rooms (urlencoded form) creates room -&gt; 302 PRG redirect
PASS [11] 11. POST /admin/rooms invalid form input -&gt; 400 EJS re-render with banner
PASS [12] 12. GET /reports/rooms (Handlebars) renders lean data, partials, helpers &amp; escapes XSS
SUMMARY: 12/12 passed</div>
<p><strong>Done when:</strong> Output ends with <code>SUMMARY: 12/12 passed</code>, <code>grep -c &quot;Access has been denied&quot; err.log</code> outputs <code>0</code>, <code>test-service.mjs</code> passes <code>4/4</code>, and before zipping/submitting you confirm <code>NOTES.md</code> and <code>.env.example</code> are present while <code>.env</code>, <code>err.log</code>, and <code>node_modules/</code> are excluded.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Express 5 vs Express 4 async errors &amp; Mongoose 9 <code>new: true</code> deprecation.</strong> In Express 5 (used in this course), an <code>async</code> controller that throws an error automatically forwards it to <code>errorHandler</code> — but if your university lab or PE starter uses Express 4 (from Express Generator), unhandled rejections hang the request unless you wrap handlers in <code>try { ... } catch (err) { next(err); }</code>. Likewise, Mongoose 9 still accepts <code>{ new: true }</code> on <code>findByIdAndUpdate</code>, yet prints a deprecation warning; use <code>{ returnDocument: &#39;after&#39;, runValidators: true }</code> instead.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing <code>&lt;%- %&gt;</code> with <code>&lt;%= %&gt;</code>, or &ldquo;fixing&rdquo; Handlebars by disabling prototype checks.</strong> Using <code>&lt;%- %&gt;</code> on user-supplied data opens Stored XSS; reserve <code>&lt;%-</code> strictly for trusted template partials like <code>&lt;%- include(&#39;../partials/header&#39;) %&gt;</code>. In Handlebars, never bypass prototype security with <code>allowProtoPropertiesByDefault: true</code> when a simple <code>.lean()</code> query in the service layer is both safer and faster (skips hydrating full Mongoose Document instances).</p></div>
<ul>
<li><strong>Symptom:</strong> <code>POST /api/bookings</code> with <code>{&quot;date&quot;:{&quot;$ne&quot;:null}}</code> bypasses <code>if (!date)</code> and returns a false <code>409 Conflict</code> (or matches unrelated documents). <strong>Cause:</strong> Passing untrusted JSON fields straight into Mongoose <code>findById</code>/<code>findOne</code> lets an object containing a MongoDB <code>$</code> operator (like <code>$ne</code>) act as a query filter — a classic NoSQL operator injection bug. <strong>Fix:</strong> Check <code>typeof x === &#39;string&#39;</code> for <code>room</code>, <code>date</code>, and <code>slot</code> and validate <code>date</code> with <code>/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/</code> before querying, throwing <code>AppError(400)</code> on mismatch.</li>
<li><strong>Symptom:</strong> Posting a duplicate room <code>code</code> returns <code>500 Internal server error</code> (with <code>E11000 duplicate key error</code> in Terminal 1) even though <code>ValidationError</code> is handled. <strong>Cause:</strong> In Mongoose, <code>unique: true</code> is a MongoDB <em>index</em>, not a schema validator — it throws a driver error with <code>err.code === 11000</code>, never <code>ValidationError</code>. <strong>Fix:</strong> Map <code>err.code === 11000</code> in <code>errorHandler.js</code> to HTTP <code>409 Conflict</code> (and handle <code>err.code === 11000</code> in <code>admin.controller.js</code> for the EJS form).</li>
<li><strong>Symptom:</strong> <code>GET /reports/rooms</code> throws <code>Error: Failed to lookup view &quot;reports/rooms&quot; in views directory</code>. <strong>Cause:</strong> Because <code>app.set(&#39;view engine&#39;, &#39;ejs&#39;)</code> sets EJS as default, calling <code>res.render(&#39;reports/rooms&#39;, ...)</code> makes Express look for <code>reports/rooms.ejs</code>. <strong>Fix:</strong> Pass the explicit extension: <code>res.render(&#39;reports/rooms.handlebars&#39;, ...)</code>.</li>
<li><strong>Symptom:</strong> <code>POST /admin/rooms</code> crashes with <code>Cannot destructure property &#39;code&#39; of &#39;req.body&#39; as it is undefined</code> even though <code>POST /api/rooms</code> works. <strong>Cause:</strong> HTML forms send <code>application/x-www-form-urlencoded</code>, which <code>express.json()</code> ignores. <strong>Fix:</strong> Mount <code>app.use(express.urlencoded({ extended: true }))</code> before your routes.</li>
<li><strong>Symptom:</strong> EJS throws <code>ReferenceError: error is not defined</code> on the initial <code>GET /admin/rooms</code>. <strong>Cause:</strong> Template checks <code>&lt;% if (error) { %&gt;</code> but the GET controller omitted <code>error: null</code> in <code>res.render()</code>. <strong>Fix:</strong> Always pass every top-level template variable (e.g. <code>{ title, rooms, error: null, created: ... }</code>) or check <code>locals.error</code>.</li>
<li><strong>Symptom:</strong> Express never calls your custom <code>errorHandler</code> and sends default HTML stack traces — or returns <code>500 Internal server error</code> with zero clues in Terminal 1. <strong>Cause:</strong> Error middleware was written with 3 parameters <code>(err, req, res)</code> instead of 4, mounted <em>before</em> routes, or omitted <code>console.error(err)</code> in the <code>500</code> branch. <strong>Fix:</strong> Keep all 4 parameters <code>(err, req, res, next)</code>, register <code>app.use(errorHandler)</code> last in <code>app.js</code>, and call <code>console.error(err)</code> before returning <code>500</code> so Terminal 1 shows the real cause without leaking <code>err.stack</code> to clients.</li>
<li><strong>Symptom:</strong> <code>GET /api/rooms/000000000000000000000000</code> returns <code>200</code> with body <code>null</code>. <strong>Cause:</strong> Controller sends <code>res.json(room)</code> without checking <code>if (!room)</code>. <strong>Fix:</strong> Throw <code>new AppError(404, &#39;Room not found&#39;)</code> in the service when <code>findById</code> returns <code>null</code>.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try each task on your own first. Open hints one layer at a time only if you get stuck.</p>
<details><summary>Hint 1 — Architectural direction (how the 4 layers talk)</summary>
<p>Start by creating <code>utils/AppError.js</code> and <code>middlewares/errorHandler.js</code>. Once your error handler converts <code>AppError</code>, <code>CastError</code>, <code>ValidationError</code>, and code <code>11000</code> into JSON, every service simply throws <code>new AppError(status, msg)</code> and every controller stays 3–5 lines long. Remember: services never import <code>express</code> and never see <code>req</code> or <code>res</code>.</p>
</details>
<details><summary>Hint 2 — Concrete wiring for booking conflict, EJS form, and Handlebars lean()</summary>
<ul>
<li>In <code>services/booking.service.js</code>, wrap the functions inside <code>function createBookingService({ RoomModel = Room, BookingModel = Booking } = {})</code> so production uses real Mongoose models while <code>test-service.mjs</code> injects plain async fake objects.</li>
<li>In <code>controllers/admin.controller.js</code>, catch <code>ValidationError</code>, <code>AppError(400)</code>, and duplicate key <code>11000</code> inside <code>handleCreateRoomForm</code> so form mistakes re-render the EJS page with HTTP <code>400</code> instead of returning raw JSON from the API error handler.</li>
<li>In <code>services/room.service.js</code>, add <code>listRoomsLean</code> calling <code>Room.find(query).sort({ code: 1 }).lean()</code>, and call it from <code>controllers/report.controller.js</code>.</li>
</ul>
</details>
<details><summary>Hint 3 — Key code skeleton for errorHandler and admin form controller</summary>
<pre><code class="language-javascript">// middlewares/errorHandler.js (core branching)
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) return res.status(err.statusCode).json({ error: err.message });
  if (err.name === &#39;CastError&#39;) return res.status(400).json({ error: &#39;Invalid identifier format: &#39; + err.value });
  if (err.name === &#39;ValidationError&#39;) {
    const details = Object.values(err.errors).map((e) =&gt; e.message);
    return res.status(400).json({ error: &#39;Validation failed&#39;, details });
  }
  if (err.code === 11000) return res.status(409).json({ error: &#39;Duplicate value&#39; });
  console.error(err);
  return res.status(500).json({ error: &#39;Internal server error&#39; });
}

// views/admin/rooms.ejs (single-character XSS fix)
// Replace &lt;%- room.name %&gt; with &lt;%= room.name %&gt;</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1: All 4 starter bugs reproduced and documented in <code>NOTES.md</code></td><td>1</td><td>You reproduced Bugs 1a–1f, 2, 3, and 4 before editing, and <code>NOTES.md</code> has 4 entries naming each bug, its offending file/line, and the planned fix.</td></tr>
<tr><td>Task 2 (2a + 2b): Clean 4-layer MVC split + strict REST status codes</td><td>2.5</td><td><code>routes/</code> has zero Mongoose calls; <code>verify.mjs</code> checks 1–8 pass (<code>200</code>, <code>201</code> + <code>Location</code>, <code>204</code>, <code>400</code>, <code>404</code>, <code>409</code>, no stack leak); <code>DE-102</code> returns <code>409</code> and non-string <code>date</code> returns <code>400</code>.</td></tr>
<tr><td>Task 3: Service unit tests run without Express or MongoDB</td><td>1.5</td><td><code>node --test test-service.mjs</code> passes 4/4 (404 missing room, 409 slot overlap, 409 <code>MAINTENANCE</code>, happy-path create) with server and DB stopped.</td></tr>
<tr><td>Task 4: EJS admin page safe from XSS + working form POST</td><td>2</td><td><code>verify.mjs</code> checks 9–11 pass: escaped <code>&amp;lt;script&amp;gt;</code>, valid POST → <code>302</code> PRG redirect, invalid POST → <code>400</code> + <code>.banner-err</code>.</td></tr>
<tr><td>Task 5: Handlebars report with layout, partial, helpers &amp; <code>.lean()</code></td><td>2</td><td><code>verify.mjs</code> check 12 passes and <code>grep -c &quot;Access has been denied&quot; err.log</code> prints <code>0</code>.</td></tr>
<tr><td>Task 6: Full verification green + PE hygiene</td><td>1</td><td>After <code>npm run seed</code>, <code>verify.mjs</code> prints <code>SUMMARY: 12/12 passed</code>; folder keeps <code>NOTES.md</code> and <code>.env.example</code> and excludes <code>.env</code>, <code>err.log</code>, and <code>node_modules/</code>.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Pass threshold: &ge; 7/10; PE readiness target: 10/10 within 85 minutes.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Below are the complete refactored files (models <code>Room.js</code>, <code>Booking.js</code>, <code>seed.js</code>, <code>server.js</code>, <code>package.json</code>, <code>.env.example</code>, and the Handlebars templates stay identical to the starter kit). Every line below was executed against MongoDB 7.0.48 and Express 5.3.0.</p>

<p><strong>1. Error class and Service layer (zero Express imports, pure business rules + <code>.lean()</code>):</strong></p>
<pre><code class="language-javascript">// utils/AppError.js
class AppError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

module.exports = AppError;

// services/room.service.js
const Room = require('../models/Room');
const AppError = require('../utils/AppError');

async function listRooms(filter = {}) {
  const query = {};
  if (filter.building) query.building = filter.building;
  if (filter.status) query.status = filter.status;
  return Room.find(query).sort({ code: 1 });
}

async function listRoomsLean(filter = {}) {
  const query = {};
  if (filter.building) query.building = filter.building;
  if (filter.status) query.status = filter.status;
  // .lean() returns plain JS objects so Handlebars can read own properties safely
  return Room.find(query).sort({ code: 1 }).lean();
}

async function getRoomById(id) {
  const room = await Room.findById(id);
  if (!room) throw new AppError(404, 'Room not found');
  return room;
}

async function createRoom(payload) {
  const { code, name, building, seats, status } = payload || {};
  if (!code || !name || !building || seats == null || Number.isNaN(Number(seats))) {
    throw new AppError(400, 'code, name, building, and numeric seats are required');
  }
  return Room.create({
    code,
    name,
    building,
    seats: Number(seats),
    status: status || 'AVAILABLE',
  });
}

async function updateRoom(id, payload) {
  const allowed = {};
  for (const key of ['code', 'name', 'building', 'seats', 'status']) {
    if (payload &amp;&amp; payload[key] !== undefined) allowed[key] = payload[key];
  }
  const room = await Room.findByIdAndUpdate(id, allowed, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!room) throw new AppError(404, 'Room not found');
  return room;
}

async function deleteRoom(id) {
  const room = await Room.findByIdAndDelete(id);
  if (!room) throw new AppError(404, 'Room not found');
  return room;
}

module.exports = {
  listRooms,
  listRoomsLean,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
};

// services/booking.service.js
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');

const DATE_RE = /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/;

function createBookingService({ RoomModel = Room, BookingModel = Booking } = {}) {
  async function listBookings() {
    return BookingModel.find()
      .populate('room', 'code name building status')
      .sort({ date: 1, slot: 1 });
  }

  async function createBooking(payload) {
    const { room, borrowerName, studentCode, purpose, date, slot } = payload || {};
    if (!room || !borrowerName || !studentCode || !purpose || !date || !slot) {
      throw new AppError(400, 'room, borrowerName, studentCode, purpose, date, and slot are required');
    }
    if (typeof room !== 'string' || typeof date !== 'string' || typeof slot !== 'string') {
      throw new AppError(400, 'room, date, and slot must be strings');
    }
    if (!DATE_RE.test(date)) {
      throw new AppError(400, 'date must use YYYY-MM-DD format');
    }

    const roomDoc = await RoomModel.findById(room);
    if (!roomDoc) {
      throw new AppError(404, 'Room not found');
    }
    if (roomDoc.status === 'MAINTENANCE') {
      throw new AppError(409, 'Room is under maintenance and cannot be booked');
    }

    const conflict = await BookingModel.findOne({
      room,
      date,
      slot,
      status: 'CONFIRMED',
    });
    if (conflict) {
      throw new AppError(409, 'Room is already booked for ' + date + ' slot ' + slot);
    }

    return BookingModel.create({
      room,
      borrowerName,
      studentCode,
      purpose,
      date,
      slot,
    });
  }

  return { listBookings, createBooking };
}

const defaultService = createBookingService();

module.exports = {
  ...defaultService,
  createBookingService,
};</code></pre>

<p><strong>2. Controllers and centralized Error Handler (strict HTTP codes + unified <code>{ error }</code> envelope):</strong></p>
<pre><code class="language-javascript">// controllers/room.controller.js
const roomService = require('../services/room.service');

exports.list = async (req, res) =&gt; {
  const rooms = await roomService.listRooms(req.query);
  res.status(200).json(rooms);
};

exports.getById = async (req, res) =&gt; {
  const room = await roomService.getRoomById(req.params.id);
  res.status(200).json(room);
};

exports.create = async (req, res) =&gt; {
  const room = await roomService.createRoom(req.body);
  res.status(201).location('/api/rooms/' + room._id).json(room);
};

exports.update = async (req, res) =&gt; {
  const room = await roomService.updateRoom(req.params.id, req.body);
  res.status(200).json(room);
};

exports.remove = async (req, res) =&gt; {
  await roomService.deleteRoom(req.params.id);
  res.status(204).end();
};

// controllers/booking.controller.js
const bookingService = require('../services/booking.service');

exports.list = async (req, res) =&gt; {
  const bookings = await bookingService.listBookings();
  res.status(200).json(bookings);
};

exports.create = async (req, res) =&gt; {
  const booking = await bookingService.createBooking(req.body);
  res.status(201).location('/api/bookings/' + booking._id).json(booking);
};

// controllers/admin.controller.js
const roomService = require('../services/room.service');

exports.renderRoomsPage = async (req, res) =&gt; {
  const rooms = await roomService.listRooms();
  res.render('admin/rooms', {
    title: 'LabFlow Admin',
    rooms,
    error: null,
    created: req.query.created === '1',
  });
};

exports.handleCreateRoomForm = async (req, res, next) =&gt; {
  try {
    await roomService.createRoom(req.body);
    res.redirect(302, '/admin/rooms?created=1');
  } catch (err) {
    if (err.statusCode === 400 || err.name === 'ValidationError' || err.code === 11000) {
      const rooms = await roomService.listRooms();
      const message = err.code === 11000 ? 'Room code already exists' : err.message;
      return res.status(400).render('admin/rooms', {
        title: 'LabFlow Admin',
        rooms,
        error: message,
        created: false,
      });
    }
    return next(err);
  }
};

// controllers/report.controller.js
const roomService = require('../services/room.service');

exports.renderRoomReport = async (req, res) =&gt; {
  const rooms = await roomService.listRoomsLean(req.query);
  res.render('reports/rooms.handlebars', {
    title: 'LabFlow Room Report',
    total: rooms.length,
    rooms,
  });
};

// middlewares/errorHandler.js
const AppError = require('../utils/AppError');

function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    const body = { error: err.message };
    if (err.details) body.details = err.details;
    return res.status(err.statusCode).json(body);
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid identifier format: ' + err.value });
  }

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) =&gt; e.message);
    return res.status(400).json({ error: 'Validation failed', details });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({ error: 'Duplicate value for ' + field });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON body' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
}

module.exports = errorHandler;</code></pre>

<p><strong>3. Thin Routers and clean <code>app.js</code> (both <code>express.json</code> + <code>express.urlencoded</code>, dual EJS &amp; Handlebars):</strong></p>
<pre><code class="language-javascript">// routes/room.routes.js
const express = require('express');
const roomController = require('../controllers/room.controller');

const router = express.Router();

router.get('/', roomController.list);
router.get('/:id', roomController.getById);
router.post('/', roomController.create);
router.put('/:id', roomController.update);
router.delete('/:id', roomController.remove);

module.exports = router;

// routes/booking.routes.js
const express = require('express');
const bookingController = require('../controllers/booking.controller');

const router = express.Router();

router.get('/', bookingController.list);
router.post('/', bookingController.create);

module.exports = router;

// routes/admin.routes.js
const express = require('express');
const adminController = require('../controllers/admin.controller');

const router = express.Router();

router.get('/rooms', adminController.renderRoomsPage);
router.post('/rooms', adminController.handleCreateRoomForm);

module.exports = router;

// routes/report.routes.js
const express = require('express');
const reportController = require('../controllers/report.controller');

const router = express.Router();

router.get('/rooms', reportController.renderRoomReport);

module.exports = router;

// app.js
const path = require('node:path');
const express = require('express');
const { engine } = require('express-handlebars');
const roomRoutes = require('./routes/room.routes');
const bookingRoutes = require('./routes/booking.routes');
const adminRoutes = require('./routes/admin.routes');
const reportRoutes = require('./routes/report.routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.engine(
  'handlebars',
  engine({
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'views', 'layouts'),
    partialsDir: path.join(__dirname, 'views', 'partials'),
    helpers: {
      formatSeats: (n) =&gt; n + ' seats',
      statusBadge: (s) =&gt; (s === 'AVAILABLE' ? '[OPEN]' : '[MAINT]'),
    },
  })
);

app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/admin', adminRoutes);
app.use('/reports', reportRoutes);

app.use('/api', (req, res) =&gt; {
  res.status(404).json({ error: 'API route not found: ' + req.method + ' ' + req.originalUrl });
});

app.use(errorHandler);

module.exports = app;</code></pre>

<p><strong>4. Patched EJS template (XSS fixed) and HTTP-free service unit tests:</strong></p>
<pre><code class="language-javascript">// views/admin/rooms.ejs (XSS fixed: &lt;%= room.name %&gt;)
&lt;%- include('../partials/header', { title }) %&gt;
&lt;%# EJS comment: this line is never sent to the browser %&gt;
&lt;% if (created) { %&gt;
  &lt;p class="banner-ok"&gt;Room created successfully.&lt;/p&gt;
&lt;% } %&gt;
&lt;% if (error) { %&gt;
  &lt;p class="banner-err"&gt;&lt;%= error %&gt;&lt;/p&gt;
&lt;% } %&gt;
&lt;section&gt;
  &lt;h2&gt;Lab Rooms (&lt;%= rooms.length %&gt;)&lt;/h2&gt;
  &lt;ul&gt;
    &lt;% rooms.forEach((room) =&gt; { %&gt;
      &lt;li&gt;
        &lt;strong&gt;&lt;%= room.code %&gt;&lt;/strong&gt; —
        &lt;%= room.name %&gt; (&lt;%= room.building %&gt;, &lt;%= room.seats %&gt; seats)
      &lt;/li&gt;
    &lt;% }) %&gt;
  &lt;/ul&gt;
&lt;/section&gt;
&lt;section&gt;
  &lt;h2&gt;Add Room&lt;/h2&gt;
  &lt;form method="POST" action="/admin/rooms"&gt;
    &lt;input name="code" placeholder="AL-405" required /&gt;
    &lt;input name="name" placeholder="Room name" required /&gt;
    &lt;input name="building" placeholder="Alpha | Beta | Delta" required /&gt;
    &lt;input name="seats" type="number" required /&gt;
    &lt;button type="submit"&gt;Create&lt;/button&gt;
  &lt;/form&gt;
&lt;/section&gt;
&lt;%- include('../partials/footer') %&gt;

// test-service.mjs (unit test without Express or MongoDB)
// Unit tests for bookingService — runs WITHOUT Express or MongoDB!
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createBookingService } = require('./services/booking.service');

test('rejects with 404 when room does not exist', async () =&gt; {
  const svc = createBookingService({
    RoomModel: { findById: async () =&gt; null },
    BookingModel: {},
  });
  await assert.rejects(
    () =&gt; svc.createBooking({
      room: 'room-404',
      borrowerName: 'Cuong',
      studentCode: 'SE180101',
      purpose: 'Practice',
      date: '2026-12-20',
      slot: 'S1',
    }),
    (err) =&gt; err.statusCode === 404 &amp;&amp; /not found/i.test(err.message)
  );
});

test('rejects with 409 when (room, date, slot) is already booked', async () =&gt; {
  const svc = createBookingService({
    RoomModel: { findById: async () =&gt; ({ _id: 'r1', status: 'AVAILABLE' }) },
    BookingModel: { findOne: async () =&gt; ({ _id: 'existing-booking' }) },
  });
  await assert.rejects(
    () =&gt; svc.createBooking({
      room: 'r1',
      borrowerName: 'An',
      studentCode: 'SE180205',
      purpose: 'Overlap',
      date: '2026-12-15',
      slot: 'S2',
    }),
    (err) =&gt; err.statusCode === 409 &amp;&amp; /already booked/i.test(err.message)
  );
});

test('rejects with 409 when room is under MAINTENANCE', async () =&gt; {
  const svc = createBookingService({
    RoomModel: { findById: async () =&gt; ({ _id: 'r-maint', status: 'MAINTENANCE' }) },
    BookingModel: {},
  });
  await assert.rejects(
    () =&gt; svc.createBooking({
      room: 'r-maint',
      borrowerName: 'An',
      studentCode: 'SE180205',
      purpose: 'Hardware test',
      date: '2026-12-21',
      slot: 'S1',
    }),
    (err) =&gt; err.statusCode === 409 &amp;&amp; /maintenance/i.test(err.message)
  );
});

test('creates booking cleanly when room is AVAILABLE and slot is free', async () =&gt; {
  const saved = [];
  const svc = createBookingService({
    RoomModel: { findById: async () =&gt; ({ _id: 'r1', status: 'AVAILABLE' }) },
    BookingModel: {
      findOne: async () =&gt; null,
      create: async (doc) =&gt; {
        const record = { _id: 'b-new', ...doc, status: 'CONFIRMED' };
        saved.push(record);
        return record;
      },
    },
  });
  const created = await svc.createBooking({
    room: 'r1',
    borrowerName: 'Cuong',
    studentCode: 'SE180101',
    purpose: 'Lab 4 demo',
    date: '2026-12-20',
    slot: 'S3',
  });
  assert.equal(created.status, 'CONFIRMED');
  assert.equal(saved.length, 1);
  assert.equal(saved[0].slot, 'S3');
});</code></pre>

<p><strong>Final verification output (<code>verify.mjs</code> on the reference solution):</strong></p>
<div class="out">PASS [1] 1. GET /api/rooms returns 200 and seeded array
PASS [2] 2. GET /api/rooms/:id missing id -&gt; 404 with { error }
PASS [3] 3. GET /api/rooms/bad-id -&gt; 400 CastError (not 500)
PASS [4] 4. POST /api/rooms -&gt; 201 Created + Location header
PASS [5] 5. POST /api/rooms duplicate code -&gt; 409 Conflict
PASS [6] 6. PUT /api/rooms/:id runs validators (seats -5 -&gt; 400) &amp; returns updated doc
PASS [7] 7. POST /api/bookings rejects duplicate (room, date, slot) -&gt; 409 Conflict
PASS [8] 8. DELETE /api/rooms/:id -&gt; 204 No Content (and 404 on second delete)
PASS [9] 9. GET /admin/rooms (EJS) escapes XSS payload safely
PASS [10] 10. POST /admin/rooms (urlencoded form) creates room -&gt; 302 PRG redirect
PASS [11] 11. POST /admin/rooms invalid form input -&gt; 400 EJS re-render with banner
PASS [12] 12. GET /reports/rooms (Handlebars) renders lean data, partials, helpers &amp; escapes XSS
SUMMARY: 12/12 passed</div>

<p><strong>Why each design decision matters:</strong></p>
<ul>
<li><strong>Why a factory in <code>booking.service.js</code>?</strong> Passing <code>{ RoomModel = Room, BookingModel = Booking }</code> keeps normal usage zero-ceremony (<code>bookingService.createBooking(...)</code>) while letting unit tests inject fake objects in 3 lines without heavy module mocking.</li>
<li><strong>Why <code>admin.controller.js</code> calls <code>roomService</code> instead of <code>Room.create</code>?</strong> Both JSON clients and HTML admin forms share one source of truth for validation and room normalization — no diverging rules between API and UI.</li>
<li><strong>Why catch validation inside <code>admin.controller.js</code> instead of letting <code>errorHandler.js</code> handle it?</strong> <code>errorHandler.js</code> speaks JSON for API clients; a human clicking Submit on an HTML form expects the form page back (HTTP <code>400</code>) with a readable error banner, not a raw JSON string.</li>
<li><strong>Why <code>res.status(204).end()</code> on <code>DELETE</code>?</strong> HTTP <code>204 No Content</code> signals successful deletion with an empty response body — standard REST practice and cleaner than inventing <code>{ deleted: true }</code>.</li>
</ul>
</details>

<h3>🚀 Extra challenge</h3>
<ul>
<li><strong>Challenge 1 — Booking cancellation &amp; re-booking:</strong> Add <code>PATCH /api/bookings/:id/cancel</code> (sets <code>status: &#39;CANCELLED&#39;</code>). <strong>Done when:</strong> Cancelling a booking frees that <code>(room, date, slot)</code> so a second <code>POST /api/bookings</code> for the same slot succeeds with <code>201 Created</code>, and cancelling an already cancelled booking returns <code>409 Conflict</code>.</li>
<li><strong>Challenge 2 — Filterable Handlebars report + summary footer:</strong> Extend <code>GET /reports/rooms?building=Alpha&amp;status=AVAILABLE</code> and add a Handlebars helper <code>sumSeats</code> that totals available seats in the table footer. <strong>Done when:</strong> Querying <code>?building=Alpha</code> renders only Alpha rooms and prints the exact seat total without writing JavaScript loops inside <code>.handlebars</code>.</li>
<li><strong>Challenge 3 — Content negotiation error handler:</strong> Upgrade <code>errorHandler.js</code> using <code>req.accepts(&#39;html&#39;, &#39;json&#39;)</code> so unexpected <code>500</code> errors under <code>/admin/*</code> render a clean <code>views/error.ejs</code> page while <code>/api/*</code> always returns JSON. <strong>Done when:</strong> A simulated crash on <code>/admin/rooms</code> returns HTML with HTTP <code>500</code> and no stack trace, while <code>/api/rooms</code> still returns <code>{ &quot;error&quot;: &quot;Internal server error&quot; }</code>.</li>
</ul>

<h3>🏢 At work and in interviews</h3>
<p>Splitting a &ldquo;fat controller&rdquo; into a thin controller plus a testable service is a very common code-review comment on Node.js backend teams (such as cuongthai.com&#39;s backend) for junior and OJT engineers. Knowing when to build a JSON REST API vs server-rendered HTML (for internal admin tools, printable reports, or email templates) also comes up regularly in backend interviews. For deeper status-code design, see <a href="/courses/api-design/learn?lessonSlug=api-1-3-status">API Design 1.3 — Meaningful status codes</a>.</p>
<ul>
<li><strong>Interview Q1: Why separate a <code>service</code> layer from a <code>controller</code> in Express?</strong> <em>Sample answer:</em> Controllers translate HTTP (<code>req.params</code>, <code>req.body</code>, status codes, redirects), while services hold domain rules (checking slot conflicts, maintenance status). Keeping services HTTP-agnostic lets us reuse the same rule across REST endpoints, SSR forms, and background jobs, and unit-test rules in milliseconds without starting Express or MongoDB.</li>
<li><strong>Interview Q2: What is the difference between <code>&lt;%= %&gt;</code> and <code>&lt;%- %&gt;</code> in EJS, and how does XSS happen?</strong> <em>Sample answer:</em> <code>&lt;%= %&gt;</code> HTML-escapes characters like <code>&lt;</code>, <code>&gt;</code>, and <code>&quot;</code> so user input renders as plain text; <code>&lt;%- %&gt;</code> outputs raw HTML. If you render user-controlled data with <code>&lt;%- %&gt;</code>, an attacker can inject <code>&lt;script&gt;</code> tags (Stored XSS) that run in other users&#39; browsers.</li>
<li><strong>Interview Q3: Why does Handlebars render blank fields when you pass a Mongoose query result directly?</strong> <em>Sample answer:</em> Since Handlebars 4.6, accessing properties from an object&#39;s prototype is blocked by default to prevent prototype pollution. Mongoose Documents expose schema fields via prototype getters rather than own properties. Calling <code>.lean()</code> on the Mongoose query returns plain JS objects with own properties, fixing rendering safely and improving read speed.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">4-layer MVC</span><span class="v">Separating Express apps into Routes (URL wiring), Controllers (HTTP), Services (business rules), and Models (database).</span></div>
<div class="kv"><span class="k">Status code contract</span><span class="v">Using exact HTTP codes (200, 201, 204, 400, 404, 409, 500) so clients handle success and failure reliably without guessing.</span></div>
<div class="kv"><span class="k">Error envelope</span><span class="v">A consistent JSON shape such as <code>{ &quot;error&quot;: &quot;...&quot; }</code> returned by every failing endpoint instead of ad-hoc formats or raw stack traces.</span></div>
<div class="kv"><span class="k">Stored XSS</span><span class="v">An attack where malicious JavaScript saved in the database executes in a victim&#39;s browser because the server rendered it unescaped.</span></div>
<div class="kv"><span class="k">PRG (Post-Redirect-Get)</span><span class="v">Returning HTTP 302 after a successful form POST so refreshing the page reloads GET instead of creating duplicate records.</span></div>
<div class="kv"><span class="k">Mongoose <code>.lean()</code></span><span class="v">Query option that returns plain JavaScript objects instead of Mongoose Document instances, required for safe Handlebars rendering.</span></div>
<div class="kv"><span class="k">SSR vs API-first</span><span class="v">Server-Side Rendering returns HTML ready to display (admin/reports), whereas API-first returns JSON for React or mobile apps.</span></div>
<div class="kv"><span class="k">Partial</span><span class="v">A reusable template fragment (such as <code>header.ejs</code> or <code>roomRow.handlebars</code>) included across views via <code>include()</code> or <code>{{&gt; ...}}</code>.</span></div>
<div class="kv"><span class="k">Layout</span><span class="v">An outer wrapper template holding <code>&lt;html&gt;</code>, header, footer, and a <code>{{{body}}}</code> slot where Handlebars injects each page&#39;s content.</span></div>
<div class="kv"><span class="k">Helper</span><span class="v">A JavaScript function registered with Handlebars (such as <code>formatSeats</code> or <code>statusBadge</code>) to format values cleanly inside templates.</span></div>
<div class="kv"><span class="k">CastError</span><span class="v">The error Mongoose throws when a route parameter cannot be cast to a 24-hex-character ObjectId; map it to HTTP <code>400</code> instead of <code>500</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Keep each layer strictly in its lane: <code>routes</code> map URLs, <code>controllers</code> speak HTTP, <code>services</code> enforce business rules, and <code>models</code> talk to MongoDB.</li>
<li>Never return <code>200 null</code> or leak <code>err.stack</code>: use <code>201</code> + <code>Location</code> on create, <code>204</code> on delete, <code>400</code> for <code>CastError</code>/<code>ValidationError</code>, <code>404</code> for missing IDs, and <code>409</code> for duplicate keys or slot conflicts.</li>
<li>Always escape untrusted data in templates (<code>&lt;%= %&gt;</code> in EJS, <code>{{ }}</code> in Handlebars), mount <code>express.urlencoded({ extended: true })</code> for HTML forms, and use <code>302</code> PRG after valid form POSTs.</li>
<li>Always append <code>.lean()</code> before passing Mongoose query results to Handlebars so own properties render cleanly with zero prototype warnings.</li>
<li>Before the 85-minute PE, practise building this 4-layer skeleton from memory and verify both <code>test-service.mjs</code> and <code>verify.mjs</code> without including <code>.env</code> or <code>node_modules/</code>.</li>
</ul>

<a class="link-card" href="https://expressjs.com/en/guide/routing.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Express.js Official Guide — Routing</span><span class="lc-sub">Reference for modular express.Router() mounts, route parameters, and keeping route files thin.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Express.js Official Guide — Error Handling</span><span class="lc-sub">Explains 4-parameter error middleware and how Express 5 automatically forwards rejected async route promises.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mongoose Documentation — Schemas &amp; Queries</span><span class="lc-sub">Authoritative reference for schema validation, returnDocument: &#39;after&#39;, runValidators, and .lean() queries.</span></span>
</a>
<a class="link-card" href="https://ejs.co/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">EJS Official Documentation</span><span class="lc-sub">Complete guide to EJS tags (&lt;% %&gt;, &lt;%= %&gt;, &lt;%- %&gt;, &lt;%# %&gt;) and template includes.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Lab thực hành 4 · REST API theo MVC &amp; Templating phía server</span>
<h2>Tái cấu trúc LabFlow thành REST API MVC 4 tầng, Form EJS chống XSS &amp; Báo cáo Handlebars</h2>
<p class="lead">Nhét thẳng câu truy vấn Mongoose vào <code>app.js</code> chạy được ở bài demo 30 dòng, nhưng lập tức vỡ trận khi một front-end React và trang quản trị nội bộ cùng dùng chung một back-end. Trong bài lab này, bạn tự tay tái cấu trúc <strong>LabFlow</strong> theo kiến trúc <strong>MVC 4 tầng</strong> (<code>routes → controllers → services → models</code>), chứng minh tầng service chạy được unit test (kiểm thử đơn vị) không cần HTTP hay MongoDB, và săn sửa bốn sự cố thực chiến của Chương 4 — mã trạng thái REST sai, lỗ hổng Stored XSS (chèn mã độc lưu trong CSDL) trên EJS, form HTML hỏng do thiếu middleware, và bẫy prototype Mongoose kinh điển trong Handlebars.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nhóm SWP391 của bạn vừa xong Sprint 2 (chuyển LabFlow sang MongoDB 7 và Mongoose 9 ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-lab-3">Lab 3</a>). Sang Sprint 3, hai bên cùng đòi bàn giao trước buổi review tối nay: <strong>nhóm front-end React</strong> yêu cầu REST API tại <code>/api/rooms</code> và <code>/api/bookings</code> trả đúng mã trạng thái HTTP và một phong bì lỗi thống nhất, còn <strong>thầy phụ trách phòng lab</strong> cần hai trang web render trực tiếp từ server (SSR — <em>Server-Side Rendering</em>): một trang quản trị EJS (<code>/admin/rooms</code>) để xem và thêm phòng qua HTML form, và một trang phiếu báo cáo in được bằng Handlebars (<code>/reports/rooms</code>).</p>
<p>Một bạn trong nhóm viết vội bản nháp dồn hết vào <code>app.js</code>. QA kiểm thử và mở ticket chặn merge với <strong>4 lỗi nghiêm trọng</strong>:</p>
<ul>
<li><strong>Lỗi 1 (Route gộp CSDL &amp; hợp đồng REST sai):</strong> Truy vấn Mongoose viết thẳng trong <code>app.js</code>; gọi <code>GET /api/rooms/:id</code> với ID không tồn tại lại trả <code>200 OK</code> kèm <code>null</code>; <code>POST /api/rooms</code> trả <code>200</code> thay vì <code>201 Created</code> kèm header <code>Location</code>; <code>PUT</code> bỏ qua validator; <code>DELETE</code> trả <code>200</code> thay vì <code>204 No Content</code>; đặt trùng <code>(room, date, slot)</code> không bị chặn; còn ID sai định dạng gây <code>CastError</code> (lỗi ép kiểu ObjectId của Mongoose) lại nổ <code>500</code> và làm lộ nguyên <code>err.stack</code> (dấu vết ngăn xếp mã nguồn).</li>
<li><strong>Lỗi 2 (Stored XSS trên trang EJS):</strong> Một phòng trong CSDL có tên chứa <code>&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;</code>, nhưng <code>views/admin/rooms.ejs</code> lại in bằng thẻ không thoát ký tự <code>&lt;%- room.name %&gt;</code> — đẩy thẳng thẻ <code>&lt;script&gt;</code> sống về trình duyệt của quản trị viên!</li>
<li><strong>Lỗi 3 (Form HTML bấm gửi là sập 500):</strong> Form <code>POST /admin/rooms</code> gửi dữ liệu theo chuẩn <code>application/x-www-form-urlencoded</code>, nhưng <code>app.js</code> chỉ gắn <code>express.json()</code> mà quên <code>express.urlencoded({ extended: true })</code> ⇒ <code>req.body</code> thành <code>undefined</code> và nổ <code>500</code>.</li>
<li><strong>Lỗi 4 (Bẫy prototype Mongoose trong Handlebars):</strong> <code>GET /reports/rooms</code> truyền thẳng Mongoose Document (thiếu <code>.lean()</code>) vào <code>express-handlebars</code>, khiến Handlebars chặn quyền đọc thuộc tính trên prototype, in ra bảng toàn ô trống (<code>undefined seats</code>, phòng nào cũng biến thành <code>[MAINT]</code>) và xả đầy cảnh báo bảo mật ra <code>stderr</code> của server.</li>
</ul>
<p><strong>Thời lượng dự kiến:</strong> 75–90 phút (sát nhịp thi Practical Exam SDN302 85 phút). Lab này luyện trọn bộ 5 bài của Chương 4:
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-6-restful-api">Slot 6 — RESTful API với Express, MongoDB và Mongoose</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-1-rest-mvc">Chuyên sâu 4.1 — REST API đầy đủ có tầng service</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-7-ejs">Slot 7 — EJS</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-8-handlebars">Slot 8 — Handlebars</a>, và
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-2-templating">Chuyên sâu 4.2 — EJS &amp; Handlebars: form, XSS, bẫy Mongoose</a>.
Phần đăng nhập và phân quyền bảo vệ trang <code>/admin</code> sẽ học ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-1-passwords-sessions">Chương 5</a>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường cho Chương 4:</strong> Hãy hình dung <strong>MVC 4 tầng</strong> như một nhà hàng 4 khu vực: <strong>Route</strong> (định tuyến) là lễ tân nhìn tên đường và động từ để chỉ đúng khu; <strong>Controller</strong> (bộ điều khiển) là nhân viên chạy bàn nhận order HTTP và bưng đĩa ra kèm đúng tấm thẻ trạng thái (<code>201</code>, <code>400</code>, <code>404</code>, <code>409</code>); <strong>Service</strong> (tầng nghiệp vụ) là bếp trưởng kiểm tra luật nhà hàng (không đặt trùng khung giờ, không nhận đặt phòng đang bảo trì) mà không cần biết đơn đến từ app React (JSON) hay quầy lễ tân (form EJS); còn <strong>Model</strong> là thủ kho duy nhất được mở tủ lạnh MongoDB. Dùng <code>&lt;%- %&gt;</code> trên EJS cho dữ liệu người dùng giống như ghim nguyên mảnh giấy người lạ viết lên bảng thông báo nối loa phóng thanh — ai viết lệnh gì loa tự chạy lệnh đó. Còn gọi <code>.lean()</code> cho Handlebars giống như rút tờ hồ sơ ra khỏi kẹp nhựa khoá kín của Mongoose thành tờ giấy phẳng để máy in template đọc được từng ô.</p></div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Client (React / curl / Trình duyệt Admin)</span><span class="lz-v">Gọi <code>/api/*</code> nhận JSON (kiến trúc API-first) và gọi <code>/admin/rooms</code> hoặc <code>/reports/rooms</code> nhận HTML render sẵn (SSR).</span></div>
<div class="lz-layer"><span class="lz-k">Routes (routes/*.routes.js)</span><span class="lz-v">Chỉ ánh xạ URL + động từ HTTP tới hàm controller — tuyệt đối không có truy vấn CSDL hay luật nghiệp vụ.</span></div>
<div class="lz-layer"><span class="lz-k">Controllers (controllers/*.controller.js)</span><span class="lz-v">Đọc <code>req</code>, gọi service, trả đúng mã trạng thái REST + <code>Location</code> (JSON) hoặc <code>res.render()</code> / <code>res.redirect()</code> (SSR).</span></div>
<div class="lz-layer"><span class="lz-k">Services (services/*.service.js)</span><span class="lz-v">Chứa luật nghiệp vụ thuần (chống trùng slot, chặn phòng đang bảo trì, đọc <code>.lean()</code>), không biết <code>req</code>/<code>res</code> — dùng chung cho API, EJS, Handlebars và unit test.</span></div>
<div class="lz-layer"><span class="lz-k">Models + MongoDB 7 (models/*.js)</span><span class="lz-v">Lớp duy nhất chạm MongoDB (schema <code>Room</code>, <code>Booking</code>, unique index, validator).</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ sự cố thật (cuongthai.com):</strong> Ngày <strong>02/07/2026</strong>, production của cuongthai.com chạy nhầm một bản build dựng dở chưa gắn route <code>/api/v1/gifs</code> nên trả về <code>404</code>, dẫn tới việc phải dựng cửa kiểm sau deploy (smoke-test) chặn 404; còn ngày <strong>03/07/2026</strong>, lệch schema CSDL khi deploy chồng khiến feed trả lỗi <code>500</code>. Khi mọi endpoint tuân thủ chặt hợp đồng mã trạng thái (<code>200/201/204/400/404/409</code> thay vì trả <code>200 null</code> hay lộ stack trace <code>500</code>), một script tự động như <code>verify.mjs</code> sẽ bắt ra lỗi chỉ trong vài giây.</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Sau khi tự tay hoàn thành bài lab này, bạn làm được:</p>
<ul>
<li>Tách một app Express dồn cục thành 4 tầng MVC gọn gàng (<code>routes → controllers → services → models</code>) kèm error handler (bộ xử lý lỗi tập trung) 4 tham số trả phong bì lỗi <code>{ error }</code> nhất quán.</li>
<li>Trả chính xác từng mã trạng thái REST (<code>200</code>, <code>201</code> + <code>Location</code>, <code>204</code>, <code>400</code>, <code>404</code>, <code>409</code>, <code>500</code> an toàn) và đặt luật nghiệp vụ (chống đặt trùng khung giờ, chặn phòng bảo trì) đúng chỗ ở tầng service.</li>
<li>Viết unit test bằng <code>node:test</code> kiểm thử thẳng tầng service bằng fake model (đối tượng model giả lập không cần MongoDB) mà không cần bật Express hay MongoDB.</li>
<li>Render HTML phía server bằng <strong>EJS</strong> (ghép partial — mảnh template dùng lại — bằng <code>&lt;%- include() %&gt;</code>, chặn XSS bằng <code>&lt;%= %&gt;</code>, đọc HTML form bằng <code>express.urlencoded</code>, chuyển hướng PRG <code>302</code> và render lại form kèm mã <code>400</code> khi nhập sai).</li>
<li>Render HTML phía server bằng <strong>Handlebars</strong> (layout — khung trang chứa <code>{{{body}}}</code> — của <code>express-handlebars</code>, partial <code>{{&gt; roomRow}}</code>, helper — hàm gọi trong template — tự viết, và dùng <code>.lean()</code> xoá sạch bẫy prototype Mongoose).</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bộ lab):</strong></p><ul><li>Bạn tái hiện tận mắt đủ 4 lỗi (bao gồm đủ các lỗi REST 1a–1f) trên bộ khởi đầu trước khi sửa và ghi 4 dòng chẩn đoán vào <code>NOTES.md</code>.</li><li><code>node --test --test-reporter=spec test-service.mjs</code> đạt <strong>4/4 unit test</strong> (3 ca lõi + 1 ca phòng <code>MAINTENANCE</code>) dù chưa bật server hay MongoDB.</li><li><code>node verify.mjs</code> đạt <strong>12/12 bài kiểm</strong> vào server của bạn ở cổng <code>9999</code> (sau khi chạy <code>npm run seed</code>), và <code>grep -c &quot;Access has been denied&quot; err.log</code> in ra <code>0</code>.</li><li>Thư mục nộp bài có <code>NOTES.md</code> và <code>.env.example</code>, và KHÔNG chứa <code>node_modules/</code>, <code>.env</code> hay <code>err.log</code> (đúng luật phòng thi PE).</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Node.js 22 LTS trở lên (trên máy soạn macOS arm64 đã chạy kiểm chứng trên Node 26.8.1, Express 5.3.0, Mongoose 9.11.4, EJS 7.0.2, <code>express-handlebars</code> 9.0.4 và MongoDB 7.0.48), cộng thêm MongoDB 7 chạy ở máy bạn (Docker <code>mongo:7</code>, MongoDB Community Server, hoặc Atlas bản miễn phí) và <code>curl</code> hoặc Postman. <em>Lưu ý về cổng và giá trị che:</em> máy soạn chạy MongoDB và Express ở cổng tạm riêng, rút gọn ObjectId và thời gian thành <code>&lt;id&gt;</code>, <code>&lt;iso-time&gt;</code> (và ẩn khoá <code>__v</code>) để bản ghi ổn định; trên máy bạn hãy dùng cổng <code>27017</code> cho MongoDB và <code>9999</code> cho Express (thói quen phòng thi PE FPTU) — các giá trị <code>_id</code> và thời gian trên máy bạn sẽ khác.</p>

<p><strong>Bước 1 — Dựng trọn bộ khởi đầu ngay trên máy bạn.</strong> Mở terminal ở một thư mục trống, chép và chạy nguyên khối lệnh bash dưới đây để tạo thư mục <code>labflow-lab4/</code> với đầy đủ 15 tệp khởi đầu (có sẵn 4 lỗi cố ý để bạn chẩn đoán ở Nhiệm vụ 1):</p>
<pre><code class="language-bash">mkdir -p labflow-lab4/models labflow-lab4/views/partials labflow-lab4/views/admin labflow-lab4/views/layouts labflow-lab4/views/reports
cd labflow-lab4

cat &gt; .env.example &lt;&lt; 'EOF'
PORT=9999
MONGODB_URI=mongodb://127.0.0.1:27017/labflow_lab4
EOF

cat &gt; package.json &lt;&lt; 'EOF'
{
  "name": "labflow-lab4",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "seed": "node seed.js",
    "start": "node --env-file=.env server.js",
    "test": "node --test test-service.mjs",
    "verify": "node verify.mjs"
  },
  "dependencies": {
    "ejs": "^7.0.2",
    "express": "^5.3.0",
    "express-handlebars": "^9.0.4",
    "mongoose": "^9.11.4"
  }
}
EOF

cat &gt; models/Room.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    building: { type: String, required: true, enum: ['Alpha', 'Beta', 'Delta'] },
    seats: { type: Number, required: true, min: [1, 'seats must be &gt;= 1'], max: 120 },
    status: { type: String, enum: ['AVAILABLE', 'MAINTENANCE'], default: 'AVAILABLE' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
EOF

cat &gt; models/Booking.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    borrowerName: { type: String, required: true, trim: true },
    studentCode: { type: String, required: true, uppercase: true, trim: true },
    purpose: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    slot: { type: String, required: true, enum: ['S1', 'S2', 'S3', 'S4'] },
    status: { type: String, enum: ['CONFIRMED', 'CANCELLED'], default: 'CONFIRMED' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
EOF

cat &gt; seed.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab4';
  await mongoose.connect(uri);
  try {
    await Promise.all([Booking.deleteMany({}), Room.deleteMany({})]);
    const rooms = await Room.create([
      { code: 'AL-301', name: 'AI &amp; Embedded Lab', building: 'Alpha', seats: 36, status: 'AVAILABLE' },
      { code: 'BE-204', name: 'Web Studio &lt;script&gt;alert("xss")&lt;/script&gt;', building: 'Beta', seats: 40, status: 'AVAILABLE' },
      { code: 'DE-102', name: 'IoT Hardware Lab', building: 'Delta', seats: 24, status: 'MAINTENANCE' },
    ]);
    await Booking.create({
      room: rooms[0]._id,
      borrowerName: 'Nguyen Minh Cuong',
      studentCode: 'SE180101',
      purpose: 'On thi PE SDN302',
      date: '2026-12-15',
      slot: 'S2',
    });
    console.log('Seeded: ' + rooms.length + ' rooms, 1 booking');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; app.js &lt;&lt; 'EOF'
const path = require('node:path');
const express = require('express');
const { engine } = require('express-handlebars');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

const app = express();
app.use(express.json());
// BUG 3: missing express.urlencoded({ extended: true }) for HTML form POST

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.engine(
  'handlebars',
  engine({
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'views', 'layouts'),
    partialsDir: path.join(__dirname, 'views', 'partials'),
    helpers: {
      formatSeats: (n) =&gt; n + ' seats',
      statusBadge: (s) =&gt; (s === 'AVAILABLE' ? '[OPEN]' : '[MAINT]'),
    },
  })
);

// TODO (Task 2): refactor API into routes/ -&gt; controllers/ -&gt; services/ -&gt; models/
// BUG 1: database queries live in app.js, wrong REST status codes (200 null, 200 on delete, no overlap check)
app.get('/api/rooms', async (req, res) =&gt; {
  const rooms = await Room.find().sort({ code: 1 });
  res.json(rooms);
});

app.get('/api/rooms/:id', async (req, res) =&gt; {
  const room = await Room.findById(req.params.id);
  // BUG 1a: returns 200 OK with null instead of 404 Not Found
  res.json(room);
});

app.post('/api/rooms', async (req, res) =&gt; {
  const room = await Room.create(req.body);
  // BUG 1b: returns 200 OK instead of 201 Created + Location header
  res.json(room);
});

app.put('/api/rooms/:id', async (req, res) =&gt; {
  // BUG 1c: missing runValidators: true and returnDocument: 'after'
  const room = await Room.findByIdAndUpdate(req.params.id, req.body);
  res.json(room);
});

app.delete('/api/rooms/:id', async (req, res) =&gt; {
  await Room.findByIdAndDelete(req.params.id);
  // BUG 1d: returns 200 instead of 204 No Content (and ignores missing id)
  res.json({ deleted: true });
});

app.get('/api/bookings', async (req, res) =&gt; {
  const bookings = await Booking.find().populate('room', 'code name building').sort({ date: 1, slot: 1 });
  res.json(bookings);
});

app.post('/api/bookings', async (req, res) =&gt; {
  // BUG 1e: no duplicate (room, date, slot) check, no 404 when room missing
  const booking = await Booking.create(req.body);
  res.status(201).json(booking);
});

// TODO (Task 4): move SSR admin routes to routes/admin.routes.js + controllers/admin.controller.js
app.get('/admin/rooms', async (req, res) =&gt; {
  const rooms = await Room.find().sort({ code: 1 });
  res.render('admin/rooms', { title: 'LabFlow Admin', rooms, error: null, created: req.query.created === '1' });
});

app.post('/admin/rooms', async (req, res) =&gt; {
  // Crashes because BUG 3 left req.body undefined on urlencoded forms
  const { code, name, building, seats } = req.body;
  await Room.create({ code, name, building, seats: Number(seats) });
  res.redirect('/admin/rooms?created=1');
});

// TODO (Task 5): fix Mongoose prototype trap (.lean()) and move to report controller
app.get('/reports/rooms', async (req, res) =&gt; {
  // BUG 4: passing raw Mongoose Documents (without .lean()) into Handlebars
  const rooms = await Room.find().sort({ code: 1 });
  res.render('reports/rooms.handlebars', {
    title: 'LabFlow Room Report',
    total: rooms.length,
    rooms,
  });
});

// BUG 1f: raw error handler returns 500 for CastError/ValidationError/11000 and leaks stack trace
app.use((err, req, res, next) =&gt; {
  res.status(500).json({ error: err.message, stack: err.stack });
});

module.exports = app;
EOF

cat &gt; server.js &lt;&lt; 'EOF'
const mongoose = require('mongoose');
const app = require('./app');

const PORT = Number(process.env.PORT) || 9999;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab4';

async function start() {
  await mongoose.connect(MONGODB_URI);
  const server = app.listen(PORT, '127.0.0.1', () =&gt; {
    console.log('LabFlow Lab 4 listening on http://127.0.0.1:' + PORT);
  });
  const shutdown = async () =&gt; {
    server.close();
    await mongoose.disconnect();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) =&gt; {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
EOF

cat &gt; views/partials/header.ejs &lt;&lt; 'EOF'
&lt;!doctype html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8" /&gt;
  &lt;title&gt;&lt;%= title %&gt;&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header&gt;&lt;h1&gt;LabFlow — &lt;%= title %&gt;&lt;/h1&gt;&lt;/header&gt;
  &lt;main&gt;
EOF

cat &gt; views/partials/footer.ejs &lt;&lt; 'EOF'
  &lt;/main&gt;
  &lt;footer&gt;&lt;small&gt;LabFlow Campus System (SSR)&lt;/small&gt;&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;
EOF

cat &gt; views/admin/rooms.ejs &lt;&lt; 'EOF'
&lt;%- include('../partials/header', { title }) %&gt;
&lt;%# EJS comment: this line is never sent to the browser %&gt;
&lt;% if (created) { %&gt;
  &lt;p class="banner-ok"&gt;Room created successfully.&lt;/p&gt;
&lt;% } %&gt;
&lt;% if (error) { %&gt;
  &lt;p class="banner-err"&gt;&lt;%= error %&gt;&lt;/p&gt;
&lt;% } %&gt;
&lt;section&gt;
  &lt;h2&gt;Lab Rooms (&lt;%= rooms.length %&gt;)&lt;/h2&gt;
  &lt;ul&gt;
    &lt;% rooms.forEach((room) =&gt; { %&gt;
      &lt;li&gt;
        &lt;strong&gt;&lt;%= room.code %&gt;&lt;/strong&gt; —
        &lt;!-- BUG 2 (XSS): unescaped output &lt;%- %&gt; renders raw HTML/script tags! --&gt;
        &lt;%- room.name %&gt; (&lt;%= room.building %&gt;, &lt;%= room.seats %&gt; seats)
      &lt;/li&gt;
    &lt;% }) %&gt;
  &lt;/ul&gt;
&lt;/section&gt;
&lt;section&gt;
  &lt;h2&gt;Add Room&lt;/h2&gt;
  &lt;form method="POST" action="/admin/rooms"&gt;
    &lt;input name="code" placeholder="AL-405" required /&gt;
    &lt;input name="name" placeholder="Room name" required /&gt;
    &lt;input name="building" placeholder="Alpha | Beta | Delta" required /&gt;
    &lt;input name="seats" type="number" required /&gt;
    &lt;button type="submit"&gt;Create&lt;/button&gt;
  &lt;/form&gt;
&lt;/section&gt;
&lt;%- include('../partials/footer') %&gt;
EOF

cat &gt; views/layouts/main.handlebars &lt;&lt; 'EOF'
&lt;!doctype html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8" /&gt;
  &lt;title&gt;{{title}}&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header&gt;&lt;h1&gt;{{title}}&lt;/h1&gt;&lt;/header&gt;
  &lt;main&gt;{{{body}}}&lt;/main&gt;
  &lt;footer&gt;&lt;small&gt;Generated by Handlebars&lt;/small&gt;&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;
EOF

cat &gt; views/partials/roomRow.handlebars &lt;&lt; 'EOF'
&lt;tr&gt;
  &lt;td&gt;{{code}}&lt;/td&gt;
  &lt;td&gt;{{name}}&lt;/td&gt;
  &lt;td&gt;{{building}}&lt;/td&gt;
  &lt;td&gt;{{formatSeats seats}}&lt;/td&gt;
  &lt;td&gt;{{statusBadge status}}&lt;/td&gt;
&lt;/tr&gt;
EOF

cat &gt; views/reports/rooms.handlebars &lt;&lt; 'EOF'
&lt;p&gt;Total rooms: {{total}}&lt;/p&gt;
{{#if rooms.length}}
&lt;table&gt;
  &lt;thead&gt;
    &lt;tr&gt;&lt;th&gt;Code&lt;/th&gt;&lt;th&gt;Name&lt;/th&gt;&lt;th&gt;Building&lt;/th&gt;&lt;th&gt;Capacity&lt;/th&gt;&lt;th&gt;Status&lt;/th&gt;&lt;/tr&gt;
  &lt;/thead&gt;
  &lt;tbody&gt;
    {{#each rooms}}
      {{&gt; roomRow}}
    {{/each}}
  &lt;/tbody&gt;
&lt;/table&gt;
{{else}}
  &lt;p&gt;No rooms found.&lt;/p&gt;
{{/if}}
EOF

cat &gt; test-service.mjs &lt;&lt; 'EOF'
// TODO (Task 3): Unit-test bookingService WITHOUT Express or MongoDB.
// After creating services/booking.service.js, import createBookingService and verify:
// 1) throws AppError with status 404 when room does not exist
// 2) throws AppError with status 409 when (room, date, slot) is already CONFIRMED
// 3) throws AppError with status 409 when room is under MAINTENANCE (optional 4th test)
// 4) creates booking cleanly when slot is free
import test from 'node:test';
import assert from 'node:assert/strict';

test('TODO: implement service unit tests in Task 3', () =&gt; {
  assert.fail('Complete Task 3: replace this placeholder with real service unit tests');
});
EOF

cat &gt; verify.mjs &lt;&lt; 'EOF'
// Automated verification for Lab 4 (12 checks: REST MVC + EJS + Handlebars)
const BASE = process.env.BASE_URL || 'http://127.0.0.1:' + (process.env.PORT || 9999);
let passed = 0;
let failed = 0;

async function check(name, fn) {
  try {
    await fn();
    passed++;
    console.log('PASS [' + passed + '] ' + name);
  } catch (err) {
    failed++;
    console.log('FAIL ' + name + ' -&gt; ' + err.message);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

let createdRoomId = null;
let seededRoomId = null;

await check('1. GET /api/rooms returns 200 and seeded array', async () =&gt; {
  const res = await fetch(BASE + '/api/rooms');
  const data = await res.json();
  assert(res.status === 200, 'expected 200, got ' + res.status);
  assert(Array.isArray(data) &amp;&amp; data.length &gt;= 3, 'expected &gt;= 3 rooms');
  const al301 = data.find((r) =&gt; r.code === 'AL-301');
  assert(al301, 'AL-301 not found');
  seededRoomId = al301._id;
});

await check('2. GET /api/rooms/:id missing id -&gt; 404 with { error }', async () =&gt; {
  const res = await fetch(BASE + '/api/rooms/000000000000000000000000');
  const data = await res.json();
  assert(res.status === 404, 'expected 404, got ' + res.status);
  assert(typeof data.error === 'string' &amp;&amp; !data.stack, 'expected { error } without stack');
});

await check('3. GET /api/rooms/bad-id -&gt; 400 CastError (not 500)', async () =&gt; {
  const res = await fetch(BASE + '/api/rooms/not-an-objectid');
  const data = await res.json();
  assert(res.status === 400, 'expected 400, got ' + res.status);
  assert(typeof data.error === 'string' &amp;&amp; !data.stack, 'expected clean { error }');
});

await check('4. POST /api/rooms -&gt; 201 Created + Location header', async () =&gt; {
  const res = await fetch(BASE + '/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'AL-405', name: 'Cloud Lab', building: 'Alpha', seats: 30 }),
  });
  const data = await res.json();
  assert(res.status === 201, 'expected 201, got ' + res.status);
  const loc = res.headers.get('location') || '';
  assert(loc.includes('/api/rooms/' + data._id), 'missing Location header, got: ' + loc);
  createdRoomId = data._id;
});

await check('5. POST /api/rooms duplicate code -&gt; 409 Conflict', async () =&gt; {
  const res = await fetch(BASE + '/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'AL-405', name: 'Duplicate', building: 'Alpha', seats: 20 }),
  });
  const data = await res.json();
  assert(res.status === 409, 'expected 409, got ' + res.status);
  assert(typeof data.error === 'string', 'expected { error }');
});

await check('6. PUT /api/rooms/:id runs validators (seats -5 -&gt; 400) &amp; returns updated doc', async () =&gt; {
  const bad = await fetch(BASE + '/api/rooms/' + createdRoomId, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ seats: -5 }),
  });
  assert(bad.status === 400, 'expected 400 on seats -5, got ' + bad.status);

  const ok = await fetch(BASE + '/api/rooms/' + createdRoomId, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ seats: 42 }),
  });
  const updated = await ok.json();
  assert(ok.status === 200 &amp;&amp; updated.seats === 42, 'expected 200 with seats=42');
});

await check('7. POST /api/bookings rejects duplicate (room, date, slot) -&gt; 409 Conflict', async () =&gt; {
  const res = await fetch(BASE + '/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      room: seededRoomId,
      borrowerName: 'Tran Bao An',
      studentCode: 'SE180205',
      purpose: 'Overlap attempt',
      date: '2026-12-15',
      slot: 'S2',
    }),
  });
  const data = await res.json();
  assert(res.status === 409, 'expected 409 on slot conflict, got ' + res.status);
  assert(typeof data.error === 'string', 'expected { error }');
});

await check('8. DELETE /api/rooms/:id -&gt; 204 No Content (and 404 on second delete)', async () =&gt; {
  const del1 = await fetch(BASE + '/api/rooms/' + createdRoomId, { method: 'DELETE' });
  assert(del1.status === 204, 'expected 204, got ' + del1.status);
  const body1 = await del1.text();
  assert(body1 === '', 'expected empty body for 204');
  const del2 = await fetch(BASE + '/api/rooms/' + createdRoomId, { method: 'DELETE' });
  assert(del2.status === 404, 'expected 404 on deleting missing id, got ' + del2.status);
});

await check('9. GET /admin/rooms (EJS) escapes XSS payload safely', async () =&gt; {
  const res = await fetch(BASE + '/admin/rooms');
  const html = await res.text();
  assert(res.status === 200, 'expected 200, got ' + res.status);
  assert(!html.includes('&lt;script&gt;alert("xss")&lt;/script&gt;'), 'XSS STILL LIVE in EJS output!');
  assert(html.includes('&amp;lt;script&amp;gt;alert(&amp;#34;xss&amp;#34;)&amp;lt;/script&amp;gt;'), 'escaped payload not found');
});

await check('10. POST /admin/rooms (urlencoded form) creates room -&gt; 302 PRG redirect', async () =&gt; {
  const form = new URLSearchParams({
    code: 'BE-309',
    name: 'Network Lab',
    building: 'Beta',
    seats: '28',
  });
  const res = await fetch(BASE + '/admin/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
    redirect: 'manual',
  });
  assert(res.status === 302, 'expected 302 redirect, got ' + res.status);
  assert(res.headers.get('location') === '/admin/rooms?created=1', 'unexpected redirect location');
});

await check('11. POST /admin/rooms invalid form input -&gt; 400 EJS re-render with banner', async () =&gt; {
  const form = new URLSearchParams({
    code: 'BAD-1',
    name: 'Invalid Room',
    building: 'Unknown',
    seats: '-2',
  });
  const res = await fetch(BASE + '/admin/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
    redirect: 'manual',
  });
  const html = await res.text();
  assert(res.status === 400, 'expected 400, got ' + res.status);
  assert(html.includes('class="banner-err"'), 'missing error banner in EJS form');
});

await check('12. GET /reports/rooms (Handlebars) renders lean data, partials, helpers &amp; escapes XSS', async () =&gt; {
  const res = await fetch(BASE + '/reports/rooms');
  const html = await res.text();
  assert(res.status === 200, 'expected 200, got ' + res.status);
  assert(html.includes('&lt;td&gt;AL-301&lt;/td&gt;'), 'missing room code AL-301 (did you forget .lean()?)');
  assert(html.includes('&lt;td&gt;36 seats&lt;/td&gt;'), 'missing formatSeats helper output');
  assert(html.includes('&lt;td&gt;[OPEN]&lt;/td&gt;') &amp;&amp; html.includes('&lt;td&gt;[MAINT]&lt;/td&gt;'), 'missing statusBadge helper output');
  assert(!html.includes('&lt;script&gt;alert("xss")&lt;/script&gt;'), 'XSS leaked in Handlebars!');
});

console.log('SUMMARY: ' + passed + '/' + (passed + failed) + ' passed');
if (failed &gt; 0) process.exit(1);
EOF
</code></pre>

<p><strong>Bước 2 — Bật MongoDB, cài gói npm, tạo <code>.env</code>, nạp dữ liệu mẫu và chạy server khởi đầu:</strong></p>
<pre><code class="language-bash"># 1. Start MongoDB 7 via Docker (skip if local mongod or Atlas is ready)
docker run -d --name sdn-mongo -p 127.0.0.1:27017:27017 mongo:7

# 2. Install packages, copy env file, seed data, and start server on port 9999
cd labflow-lab4
npm install
cp .env.example .env
npm run seed
npm start</code></pre>

<p>Cấu trúc thư mục khởi đầu trước khi tái cấu trúc:</p>
<pre><code class="language-text">labflow-lab4/
├── .env.example              # Safe env template (PORT=9999, MONGODB_URI)
├── package.json              # CommonJS project + npm scripts
├── server.js                 # Connects MongoDB and listens on PORT
├── seed.js                   # Resets DB with 3 rooms (1 XSS test name) + 1 booking
├── app.js                    # Starter monolith with Bugs 1, 3, 4 + TODOs
├── test-service.mjs          # TODO (Task 3): unit-test service without HTTP/DB
├── verify.mjs                # Task 6: 12 automated acceptance checks
├── models/
│   ├── Room.js
│   └── Booking.js
└── views/
    ├── partials/
    │   ├── header.ejs
    │   ├── footer.ejs
    │   └── roomRow.handlebars
    ├── admin/
    │   └── rooms.ejs         # BUG 2: &lt;%- room.name %&gt; leaks raw &lt;script&gt;
    ├── layouts/
    │   └── main.handlebars
    └── reports/
        └── rooms.handlebars</code></pre>

<h3>🛠 Các nhiệm vụ</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Tái hiện 4 lỗi</span><span class="lz-d">Kích hoạt đủ lỗi REST 1a–1f, XSS sống, form nổ 500, bảng Handlebars rỗng rồi ghi <code>NOTES.md</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2a</span><span class="lz-t">Lỗi tập trung &amp; Rooms</span><span class="lz-d">Tạo <code>AppError</code>, <code>errorHandler</code>, 4 tầng <code>room.*</code>, xoá handler cũ và kiểm <code>curl</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2b</span><span class="lz-t">Bookings &amp; luật</span><span class="lz-d">Tạo 4 tầng <code>booking.*</code> kèm kiểm kiểu/ngày, chặn phòng bảo trì và chặn trùng slot <code>409</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Unit-test service</span><span class="lz-d">Chạy 4 bài test <code>node:test</code> vào <code>bookingService</code> bằng fake model — không cần HTTP hay DB.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Vá EJS &amp; form</span><span class="lz-d">Đổi <code>&lt;%= %&gt;</code> chặn XSS, gắn <code>express.urlencoded</code>, trả <code>302</code> PRG và banner <code>400</code> khi lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Vá Handlebars</span><span class="lz-d">Gọi <code>reports/rooms.handlebars</code> với <code>.lean()</code> để layout, partial, helper in đủ dữ liệu và 0 cảnh báo.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Chấm 12/12 + PE</span><span class="lz-d">Chạy <code>npm run seed</code>, <code>verify.mjs</code> đạt 12/12, kiểm <code>err.log</code> ra <code>0</code> và soát nộp bài PE.</span></div>
</div>

<h4>Nhiệm vụ 1 — Tái hiện đủ 4 sự cố trên bộ khởi đầu (Chẩn đoán trước khi sửa)</h4>
<p><strong>Vì sao làm bước này:</strong> Kỹ sư thực chiến không bao giờ sửa mò khi chưa thấy lỗi bằng mắt. Tái hiện cả 4 lỗi (kể cả từng nhánh nhỏ 1a–1f của lỗi REST) giúp bạn đối chiếu tận mắt các quy tắc trong <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-6-restful-api">Slot 6</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-7-ejs">Slot 7</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-8-handlebars">Slot 8</a> và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-2-templating">Chuyên sâu 4.2</a>, đồng thời có mốc so sánh trước – sau khi sửa.</p>
<p><strong>Việc phải làm:</strong> Giữ server khởi đầu chạy ở cổng <code>9999</code> trong Terminal 1, rồi mở Terminal 2 chạy các lệnh thăm dò sau (đồng thời quan sát log <code>stderr</code> ở Terminal 1 khi gọi <code>/reports/rooms</code>). Sau khi thấy đủ triệu chứng, tạo tệp <code>NOTES.md</code> ở gốc thư mục <code>labflow-lab4/</code> gồm <strong>4 dòng ngắn</strong> (mỗi lỗi 1 dòng theo mẫu: <strong>lỗi &amp; triệu chứng · tệp/dòng gây lỗi · cách vá</strong>):</p>
<pre><code class="language-bash"># Bug 1a: missing ObjectId returns 200 null instead of 404
curl -i http://127.0.0.1:9999/api/rooms/000000000000000000000000

# Bug 1b: POST /api/rooms returns 200 OK (no 201, no Location header); copy its _id as &lt;ROOM_ID&gt;
curl -i -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"code":"AL-405","name":"Cloud Lab","building":"Alpha","seats":30}'

# Bug 1c: PUT with seats -5 skips validator (returns 200 + old doc while saving -5 in DB!)
curl -i -X PUT http://127.0.0.1:9999/api/rooms/&lt;ROOM_ID&gt; &#92;
  -H "Content-Type: application/json" -d '{"seats":-5}'
curl -s http://127.0.0.1:9999/api/rooms/&lt;ROOM_ID&gt;

# Bug 1d: DELETE returns 200 {"deleted":true} instead of 204 No Content
curl -i -X DELETE http://127.0.0.1:9999/api/rooms/&lt;ROOM_ID&gt;

# Bug 1e: grab AL-301's _id (&lt;AL301_ID&gt;), then POST a duplicate booking for 2026-12-15 S2 -&gt; returns 201!
curl -s http://127.0.0.1:9999/api/rooms
curl -i -X POST http://127.0.0.1:9999/api/bookings &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"room":"&lt;AL301_ID&gt;","borrowerName":"Tran Bao An","studentCode":"SE180205","purpose":"Overlap test","date":"2026-12-15","slot":"S2"}'

# Bug 1f: malformed id returns 500 + leaks stack trace instead of 400
curl -i http://127.0.0.1:9999/api/rooms/not-an-objectid

# Bug 2: EJS admin page renders live &lt;script&gt; tag (Stored XSS!)
curl -s http://127.0.0.1:9999/admin/rooms | grep "Web Studio"

# Bug 3: HTML form POST fails because express.urlencoded() is missing
curl -i -X POST http://127.0.0.1:9999/admin/rooms &#92;
  -H "Content-Type: application/x-www-form-urlencoded" &#92;
  -d "code=BE-309&amp;name=Network+Lab&amp;building=Beta&amp;seats=28"

# Bug 4: Handlebars table renders empty cells + prototype warning in server terminal
curl -s http://127.0.0.1:9999/reports/rooms

# Clean up the duplicate booking from Bug 1e before starting Task 2
npm run seed</code></pre>
<p><strong>Output mong đợi (ghi từ lần chạy thật bộ khởi đầu trên MongoDB 7.0.48):</strong></p>
<div class="out"># seed.js (starter)
Seeded: 3 rooms, 1 booking

# BUG 1a — GET /api/rooms/000000000000000000000000 (missing id)
HTTP 200 | body: null

# BUG 1b — POST /api/rooms (returns 200 without Location header)
HTTP 200 | Location: null | code: AL-405

# BUG 1c — PUT /api/rooms/&lt;id&gt; with seats: -5 (skips validator &amp; returns old doc)
HTTP 200 | returnedSeats: 30 | savedInDbSeats: -5

# BUG 1d — DELETE /api/rooms/&lt;id&gt; (returns 200 instead of 204)
HTTP 200 | body: {"deleted":true}

# BUG 1e — POST /api/bookings (duplicate AL-301 + 2026-12-15 + S2 allowed)
HTTP 201 | duplicateBookingStatus: CONFIRMED | slot: S2

# BUG 1f — GET /api/rooms/not-an-objectid (bad id -&gt; CastError)
HTTP 500 | error: Cast to ObjectId failed for value "not-an-objectid" (type string) at path "_id" for model "Room" | leakedStack: true

# BUG 2 — GET /admin/rooms (EJS unescaped &lt;%- room.name %&gt; -&gt; XSS)
HTTP 200 | raw HTML line:
Web Studio &lt;script&gt;alert("xss")&lt;/script&gt; (Beta, 40 seats)

# BUG 3 — POST /admin/rooms (application/x-www-form-urlencoded without middleware)
HTTP 500 | error: Cannot destructure property 'code' of 'req.body' as it is undefined.

# BUG 4 — GET /reports/rooms (Handlebars without .lean())
HTTP 200 | rendered table rows:
  &lt;tr&gt;&lt;th&gt;Code&lt;/th&gt;&lt;th&gt;Name&lt;/th&gt;&lt;th&gt;Building&lt;/th&gt;&lt;th&gt;Capacity&lt;/th&gt;&lt;th&gt;Status&lt;/th&gt;&lt;/tr&gt;
  &lt;tr&gt; &lt;td&gt;&lt;/td&gt; &lt;td&gt;&lt;/td&gt; &lt;td&gt;&lt;/td&gt; &lt;td&gt;undefined seats&lt;/td&gt; &lt;td&gt;[MAINT]&lt;/td&gt; &lt;/tr&gt;
  &lt;tr&gt; &lt;td&gt;&lt;/td&gt; &lt;td&gt;&lt;/td&gt; &lt;td&gt;&lt;/td&gt; &lt;td&gt;undefined seats&lt;/td&gt; &lt;td&gt;[MAINT]&lt;/td&gt; &lt;/tr&gt;
# Server stderr (Handlebars prototype warning):
Handlebars: Access has been denied to resolve the property "code" because it is not an "own property" of its parent.
Handlebars: Access has been denied to resolve the property "name" because it is not an "own property" of its parent.</div>
<p><strong>Góc kẻ xấu (Stored XSS):</strong> Hãy nhìn dòng đầu ra của Lỗi 2: <code>Web Studio &lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;</code>. Ngoài đời thật, kẻ tấn công không chỉ bật <code>alert()</code> mà chèn đoạn <code>fetch()</code> đánh cắp cookie phiên đăng nhập hoặc âm thầm gọi API xoá phòng ngay khi quản trị viên mở trang <code>/admin/rooms</code>. Bạn có thể đọc sâu hơn ở khoá Node.js: <a href="/courses/nodejs/learn?lessonSlug=nodejs-9-2-xss-va-sanitize">Bài 9.2 — XSS và sanitize</a>.</p>
<p><strong>Đạt khi:</strong> Bạn thấy tận mắt đủ triệu chứng (<code>200 null</code>, <code>200</code> ở POST/PUT/DELETE, <code>201</code> cho đặt trùng slot, <code>500</code> lộ <code>stack</code>, thẻ <code>&lt;script&gt;</code> trần trong <code>/admin/rooms</code>, form POST trả <code>500</code> vì <code>req.body</code> là <code>undefined</code>, và bảng Handlebars in các ô <code>&lt;td&gt;&lt;/td&gt;</code> trống cùng dòng cảnh báo <code>Handlebars: Access has been denied</code> ở Terminal 1), chạy lại <code>npm run seed</code>, và đã viết tệp <code>NOTES.md</code> đủ 4 dòng ghi rõ lỗi, tệp/dòng gây lỗi và cách vá.</p>

<h4>Nhiệm vụ 2a — Tầng xử lý lỗi tập trung + MVC 4 tầng cho Rooms (<code>AppError</code>, <code>errorHandler</code>, <code>room.*</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-1-rest-mvc">Chuyên sâu 4.1</a> và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-6-restful-api">Slot 6</a> đặt phân lớp MVC làm xương sống của bài thi PE SDN302. Tách xong <code>errorHandler</code> cùng 4 tầng <code>rooms</code> trước cho bạn một điểm dừng kiểm chứng rõ ràng trước khi làm tiếp phần đặt phòng ở Nhiệm vụ 2b.</p>
<p><strong>Việc phải làm:</strong> Cây thư mục mục tiêu xuyên suốt Nhiệm vụ 2–5:</p>
<pre><code class="language-text">labflow-lab4/
├── utils/AppError.js
├── models/
│   ├── Room.js
│   └── Booking.js
├── services/
│   ├── room.service.js       # CRUD + listRoomsLean() with .lean()
│   └── booking.service.js    # Business rules (400 type/date, 404 room, 409 maintenance/slot overlap)
├── controllers/
│   ├── room.controller.js    # REST JSON: 200 / 201+Location / 204
│   ├── booking.controller.js # REST JSON: 200 / 201+Location
│   ├── admin.controller.js   # EJS SSR: GET list + POST form (302 PRG / 400 banner)
│   └── report.controller.js  # Handlebars SSR: passes .lean() plain objects
├── routes/
│   ├── room.routes.js
│   ├── booking.routes.js
│   ├── admin.routes.js
│   └── report.routes.js
├── middlewares/
│   └── errorHandler.js       # 400 CastError/ValidationError, 404, 409 (11000), 500 safe + server log
├── app.js
└── server.js</code></pre>
<ul>
<li>Tạo <code>utils/AppError.js</code> mang <code>statusCode</code> và <code>details</code> (tuỳ chọn).</li>
<li>Tạo <code>middlewares/errorHandler.js</code> đủ 4 tham số <code>(err, req, res, next)</code> trả một phong bì JSON thống nhất <code>{ error }</code> (thêm <code>details</code> cho <code>ValidationError</code>): <code>AppError</code> → <code>err.statusCode</code>, <code>CastError</code> → <code>400</code>, <code>ValidationError</code> → <code>400</code>, mã MongoDB <code>11000</code> → <code>409</code>, JSON hỏng (<code>entity.parse.failed</code>) → <code>400</code>; ở nhánh cuối (<code>500</code>) gọi <code>console.error(err)</code> để ghi log phía server rồi trả <code>500</code> với <code>{ &quot;error&quot;: &quot;Internal server error&quot; }</code> và <strong>tuyệt đối không</strong> trả <code>err.stack</code> về client. <em>Thói quen gỡ lỗi:</em> hễ thấy <code>500 Internal server error</code>, hãy nhìn sang Terminal 1 để đọc stack trace thật mà <code>console.error(err)</code> vừa in ra.</li>
<li>Tạo <code>services/room.service.js</code> gồm <code>listRooms</code>, <code>listRoomsLean</code> (gọi <code>.lean()</code>), <code>getRoomById</code> (ném <code>AppError(404)</code> nếu không thấy), <code>createRoom</code> (kiểm tra đủ trường bắt buộc và <code>seats</code> là số, sai ném <code>400</code>), <code>updateRoom</code> (dùng <code>findByIdAndUpdate(id, allowed, { returnDocument: &#39;after&#39;, runValidators: true })</code>, không thấy ném <code>404</code>), và <code>deleteRoom</code> (không thấy ném <code>404</code>).</li>
<li>Tạo <code>controllers/room.controller.js</code> trả đúng <code>200</code>, <code>201</code> + <code>res.location(&#39;/api/rooms/&#39; + room._id)</code>, và <code>204</code> (<code>res.status(204).end()</code> khi xoá), cùng <code>routes/room.routes.js</code> chỉ ánh xạ URL + method tới hàm controller.</li>
<li>Cập nhật <code>app.js</code> theo đúng thứ tự gắn middleware/route: <strong>xoá các <code>app.get/post/put/delete</code> của <code>/api/rooms</code> và handler lỗi <code>500</code> cũ trong <code>app.js</code></strong>; gắn <code>app.use(&#39;/api/rooms&#39;, roomRoutes)</code> ngay sau phần cấu hình view engine; <strong>giữ tạm</strong> <code>/api/bookings</code> (đến Nhiệm vụ 2b) và <code>/admin</code>, <code>/reports</code> (đến Nhiệm vụ 4–5); cuối cùng gắn fallback <code>app.use(&#39;/api&#39;, ...)</code> trả <code>404</code> rồi gắn <code>app.use(errorHandler)</code> ở dòng cuối cùng.</li>
</ul>
<p>Khởi động lại server và kiểm tra điểm dừng Nhiệm vụ 2a bằng <code>curl</code>:</p>
<pre><code class="language-bash"># 1. Create room AL-405 -&gt; expect 201 Created + Location header (copy its _id as &lt;ROOM_ID&gt;)
curl -i -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"code":"AL-405","name":"Cloud Lab","building":"Alpha","seats":30}'

# 2. Missing id -&gt; 404, malformed id -&gt; 400 CastError
curl -i http://127.0.0.1:9999/api/rooms/000000000000000000000000
curl -i http://127.0.0.1:9999/api/rooms/not-an-objectid

# 3. POST AL-405 a second time -&gt; expect 409 Conflict (MongoDB unique index 11000)
curl -i -X POST http://127.0.0.1:9999/api/rooms &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"code":"AL-405","name":"Duplicate","building":"Alpha","seats":10}'

# 4. Update with invalid seats -&gt; 400 (runValidators: true), then delete -&gt; 204 No Content
curl -i -X PUT http://127.0.0.1:9999/api/rooms/&lt;ROOM_ID&gt; &#92;
  -H "Content-Type: application/json" -d '{"seats":-5}'
curl -i -X DELETE http://127.0.0.1:9999/api/rooms/&lt;ROOM_ID&gt;</code></pre>
<p><strong>Output mong đợi (ID và thời gian đã rút gọn thành <code>&lt;id&gt;</code> và <code>&lt;iso-time&gt;</code>):</strong></p>
<div class="out"># seed.js
Seeded: 3 rooms, 1 booking

# POST /api/rooms -&gt; 201 Created + Location
HTTP 201 | Location: /api/rooms/&lt;id&gt;
{"code":"AL-405","name":"Cloud Lab","building":"Alpha","seats":30,"status":"AVAILABLE","_id":"&lt;id&gt;","createdAt":"&lt;iso-time&gt;","updatedAt":"&lt;iso-time&gt;"}

# GET /api/rooms/000000000000000000000000 -&gt; 404
HTTP 404 | {"error":"Room not found"}

# GET /api/rooms/not-an-objectid -&gt; 400 CastError
HTTP 400 | {"error":"Invalid identifier format: not-an-objectid"}

# POST /api/rooms (duplicate code) -&gt; 409 Conflict
HTTP 409 | {"error":"Duplicate value for code"}

# PUT /api/rooms/&lt;id&gt; (seats: -5) -&gt; 400 ValidationError
HTTP 400 | {"error":"Validation failed","details":["seats must be &gt;= 1"]}

# DELETE /api/rooms/&lt;id&gt; -&gt; 204 No Content
HTTP 204 | bodyLength: 0</div>
<p><strong>Đạt khi:</strong> Toàn bộ route <code>/api/rooms</code> đã đi qua <code>routes/ → controllers/ → services/ → models/</code>, các handler inline của <code>/api/rooms</code> và handler lỗi <code>500</code> cũ đã xoá khỏi <code>app.js</code>, và mọi lệnh kiểm đều trả đúng mã (<code>201</code> + <code>Location</code>, <code>404</code>, <code>400</code>, <code>409</code>, <code>204</code>) không lộ <code>stack</code>.</p>

<h4>Nhiệm vụ 2b — MVC 4 tầng cho Bookings (<code>booking.*</code>) + kiểm kiểu dữ liệu &amp; luật nghiệp vụ</h4>
<p><strong>Vì sao làm bước này:</strong> Phần đặt phòng là nơi dễ lọt lỗ hổng nghiệp vụ nhất: nếu tin thẳng kiểu dữ liệu trong JSON body, đối tượng như <code>{&quot;date&quot;:{&quot;$ne&quot;:null}}</code> sẽ lọt qua <code>!date</code> và biến câu lệnh <code>findOne()</code> thành toán tử MongoDB gây <code>409</code> giả; còn thiếu kiểm trạng thái phòng sẽ cho đặt cả phòng đang bảo trì.</p>
<p><strong>Việc phải làm:</strong></p>
<ul>
<li>Tạo <code>services/booking.service.js</code> với hàm factory <code>createBookingService({ RoomModel, BookingModel })</code> kèm bản mặc định. Trong <code>createBooking</code>: kiểm tra đủ trường bắt buộc (<code>400</code>); kiểm tra <code>typeof room === &#39;string&#39;</code>, <code>typeof date === &#39;string&#39;</code>, <code>typeof slot === &#39;string&#39;</code> (<code>400</code>) để chặn toán tử <code>$</code> lọt vào truy vấn; kiểm tra <code>date</code> khớp regex <code>/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/</code> (<code>400</code>); kiểm tra phòng tồn tại (<code>404</code>); chặn phòng đang <code>MAINTENANCE</code> (<code>409</code>); và chặn đặt trùng <code>(room, date, slot, status: &#39;CONFIRMED&#39;)</code> (<code>409</code>).</li>
<li>Tạo <code>controllers/booking.controller.js</code> (trả <code>200</code> cho GET, <code>201</code> + header <code>Location</code> cho POST) và <code>routes/booking.routes.js</code>.</li>
<li>Trong <code>app.js</code>, <strong>xoá các <code>app.get/post</code> của <code>/api/bookings</code> cũ</strong> và gắn <code>app.use(&#39;/api/bookings&#39;, bookingRoutes)</code> ngay sau <code>app.use(&#39;/api/rooms&#39;, roomRoutes)</code> — vẫn giữ tạm <code>/admin</code> và <code>/reports</code> đến Nhiệm vụ 4–5.</li>
</ul>
<p>Khởi động lại server, lấy ID các phòng mẫu rồi kiểm cả 3 luật đặt phòng bằng <code>curl</code>:</p>
<pre><code class="language-bash"># 1. List rooms to copy _id of AL-301 (&lt;AL301_ID&gt;) and DE-102 (&lt;DE102_ID&gt;)
curl -s http://127.0.0.1:9999/api/rooms

# 2. Duplicate slot on AL-301 (2026-12-15, S2 already seeded) -&gt; expect 409 Conflict
curl -i -X POST http://127.0.0.1:9999/api/bookings &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"room":"&lt;AL301_ID&gt;","borrowerName":"Tran Bao An","studentCode":"SE180205","purpose":"Overlap check","date":"2026-12-15","slot":"S2"}'

# 3. Room DE-102 is under MAINTENANCE -&gt; expect 409 Conflict
curl -i -X POST http://127.0.0.1:9999/api/bookings &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"room":"&lt;DE102_ID&gt;","borrowerName":"Tran Bao An","studentCode":"SE180205","purpose":"Hardware lab test","date":"2026-12-16","slot":"S1"}'

# 4. MongoDB operator injection in date field -&gt; expect 400 Bad Request (NOT false 409)
curl -i -X POST http://127.0.0.1:9999/api/bookings &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"room":"&lt;AL301_ID&gt;","borrowerName":"Tran Bao An","studentCode":"SE180205","purpose":"Operator check","date":{"$ne":null},"slot":"S3"}'</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out"># POST /api/bookings (duplicate room+date+slot) -&gt; 409 Conflict
HTTP 409 | {"error":"Room is already booked for 2026-12-15 slot S2"}

# POST /api/bookings (room DE-102 in MAINTENANCE) -&gt; 409 Conflict
HTTP 409 | {"error":"Room is under maintenance and cannot be booked"}

# POST /api/bookings (non-string date {"$ne":null}) -&gt; 400 Bad Request
HTTP 400 | {"error":"room, date, and slot must be strings"}</div>
<p><strong>Đạt khi:</strong> Toàn bộ route inline <code>/api/bookings</code> đã xoá khỏi <code>app.js</code>, đặt trùng slot và đặt phòng <code>MAINTENANCE</code> (<code>DE-102</code>) đều trả <code>409</code>, còn body chứa object toán tử hoặc sai định dạng ngày <code>YYYY-MM-DD</code> trả <code>400</code>.</p>

<h4>Nhiệm vụ 3 — Chứng minh Service độc lập HTTP bằng unit test (<code>node:test</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Người mới hay hỏi &ldquo;tách thêm thư mục <code>services/</code> làm gì cho nhiều file?&rdquo;. Như <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-1-rest-mvc">Chuyên sâu 4.1</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-1-tang-va-trach-nhiem">Bài 18.1 khoá Node.js — Các tầng và trách nhiệm</a> chỉ rõ: một service không dính dáng <code>req</code>/<code>res</code> có thể chạy unit test trong vài mili-giây bằng fake model (đối tượng model giả lập) — không cần mở cổng Express, không cần bật MongoDB.</p>
<p><strong>Việc phải làm:</strong> Thay đoạn <code>TODO</code> trong <code>test-service.mjs</code> bằng 4 bài test thật (3 ca lõi + 1 ca phòng <code>MAINTENANCE</code>) gọi <code>createBookingService({ RoomModel, BookingModel })</code> với hai đối tượng giả lập nhỏ:</p>
<ol>
<li><code>RoomModel.findById</code> trả <code>null</code> → kiểm tra <code>createBooking</code> ném lỗi có <code>statusCode === 404</code>.</li>
<li><code>RoomModel.findById</code> trả phòng <code>AVAILABLE</code> còn <code>BookingModel.findOne</code> trả một booking đã có → kiểm tra ném lỗi <code>statusCode === 409</code>.</li>
<li><code>RoomModel.findById</code> trả <code>{ _id: &#39;r-maint&#39;, status: &#39;MAINTENANCE&#39; }</code> → kiểm tra ném lỗi <code>statusCode === 409</code> (bài test thứ 4 tuỳ chọn để khoá chặt luật phòng bảo trì, có sẵn trong lời giải tham khảo).</li>
<li><code>BookingModel.findOne</code> trả <code>null</code> → kiểm tra <code>BookingModel.create</code> được gọi đúng 1 lần và trả <code>status: &#39;CONFIRMED&#39;</code>.</li>
</ol>
<pre><code class="language-bash">node --test --test-reporter=spec test-service.mjs</code></pre>
<p><strong>Output mong đợi (thời gian chạy đo trên máy soạn macOS arm64, Node 26.8.1 — máy bạn sẽ khác, chỉ so tên và số bài đạt):</strong></p>
<div class="out">✔ rejects with 404 when room does not exist
✔ rejects with 409 when (room, date, slot) is already booked
✔ rejects with 409 when room is under MAINTENANCE
✔ creates booking cleanly when room is AVAILABLE and slot is free
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0</div>
<p><strong>Đạt khi:</strong> Cả 4 bài test đều xanh ngay cả khi bạn đã tắt hẳn server Express và tắt luôn MongoDB.</p>

<h4>Nhiệm vụ 4 — Vá trang quản trị EJS: chặn XSS, đọc HTML form và thêm PRG + banner lỗi 400</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-7-ejs">Slot 7</a> và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-2-templating">Chuyên sâu 4.2</a> chỉ ra 3 bẫy lớn nhất khi render phía server: dùng <code>&lt;%- %&gt;</code> cho dữ liệu người dùng gây XSS, quên <code>express.urlencoded({ extended: true })</code> khiến form POST chết, và không dùng mẫu PRG (<em>Post-Redirect-Get</em> — chuyển hướng sau POST) làm người dùng bấm F5 là tạo trùng dữ liệu.</p>
<p><strong>Việc phải làm:</strong></p>
<ul>
<li>Trong <code>app.js</code>, thêm <code>app.use(express.urlencoded({ extended: true }))</code> ngay dưới <code>app.use(express.json())</code> (vá <strong>Lỗi 3</strong>).</li>
<li>Trong <code>views/admin/rooms.ejs</code>, sửa <code>&lt;%- room.name %&gt;</code> thành <code>&lt;%= room.name %&gt;</code> (vá <strong>Lỗi 2</strong>). Giữ nguyên <code>&lt;%- include(&#39;../partials/header&#39;, { title }) %&gt;</code> và <code>&lt;%- include(&#39;../partials/footer&#39;) %&gt;</code> với <code>&lt;%-</code> vì partial HTML do chính mình viết cần xuất nguyên thẻ HTML!</li>
<li>Tách <code>/admin/rooms</code> sang <code>routes/admin.routes.js</code> và <code>controllers/admin.controller.js</code>, gọi lại đúng <code>roomService.listRooms()</code> và <code>roomService.createRoom(req.body)</code>.</li>
<li>Khi form hợp lệ, trả <code>res.redirect(302, &#39;/admin/rooms?created=1&#39;)</code> (PRG). Khi gặp lỗi validation hoặc trùng mã (<code>400</code>, <code>ValidationError</code>, hoặc <code>11000</code>), render lại trang <code>admin/rooms</code> kèm mã HTTP <code>400</code> và biến <code>error: message</code> để hiện thẻ <code>&lt;p class=&quot;banner-err&quot;&gt;</code> thân thiện thay vì trả JSON lỗi thô.</li>
</ul>
<pre><code class="language-bash"># 1. Verify XSS payload is escaped in EJS HTML
curl -s http://127.0.0.1:9999/admin/rooms | grep "Web Studio"

# 2. Submit valid form -&gt; expect HTTP 302 Location: /admin/rooms?created=1
curl -i -X POST http://127.0.0.1:9999/admin/rooms &#92;
  -H "Content-Type: application/x-www-form-urlencoded" &#92;
  -d "code=BE-309&amp;name=Network+Lab&amp;building=Beta&amp;seats=28"

# 3. Submit invalid form -&gt; expect HTTP 400 + .banner-err in HTML
curl -i -X POST http://127.0.0.1:9999/admin/rooms &#92;
  -H "Content-Type: application/x-www-form-urlencoded" &#92;
  -d "code=BAD-1&amp;name=Invalid&amp;building=Unknown&amp;seats=-2"</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out"># GET /admin/rooms (EJS with &lt;%= room.name %&gt; -&gt; XSS escaped)
HTTP 200
Web Studio &amp;lt;script&amp;gt;alert(&amp;#34;xss&amp;#34;)&amp;lt;/script&amp;gt; (Beta, 40 seats)

# POST /admin/rooms (valid urlencoded form -&gt; 302 PRG)
HTTP 302 | Location: /admin/rooms?created=1

# POST /admin/rooms (invalid form -&gt; 400 re-render with banner)
HTTP 400
&lt;p class="banner-err"&gt;Room validation failed: building: &#96;Unknown&#96; is not a valid enum value for path &#96;building&#96;., seats: seats must be &amp;gt;= 1&lt;/p&gt;</div>
<p><strong>Đạt khi:</strong> <code>GET /admin/rooms</code> in chuỗi đã thoát <code>&amp;lt;script&amp;gt;alert(&amp;#34;xss&amp;#34;)&amp;lt;/script&amp;gt;</code>, form POST hợp lệ trả <code>302</code> kèm <code>Location: /admin/rooms?created=1</code>, và form POST sai trả <code>400</code> có thẻ <code>class=&quot;banner-err&quot;</code>.</p>

<h4>Nhiệm vụ 5 — Vá trang báo cáo Handlebars: layout, partial, helper và <code>.lean()</code></h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-8-handlebars">Slot 8</a> và <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-2-templating">Chuyên sâu 4.2</a> nhấn mạnh đúng cái bẫy bạn vừa gặp ở Nhiệm vụ 1: từ bản 4.6 trở lên, Handlebars chặn việc đọc thuộc tính nằm trên prototype (như getter của Mongoose Document) để chống tấn công prototype pollution (đầu độc prototype). Ta <em>không</em> tắt lá chắn bảo mật của Handlebars — mà chỉ cần thêm <code>.lean()</code> ở truy vấn Mongoose để nhận về object JavaScript thuần.</p>
<p><strong>Việc phải làm:</strong></p>
<ul>
<li>Tạo <code>routes/report.routes.js</code> và <code>controllers/report.controller.js</code>, gọi <code>await roomService.listRoomsLean(req.query)</code> (đã có <code>.lean()</code>) thay cho <code>Room.find()</code>, và xoá route inline <code>/reports/rooms</code> cũ trong <code>app.js</code>.</li>
<li><strong>Bắt buộc ghi đuôi <code>.handlebars</code>:</strong> Trong <code>controllers/report.controller.js</code>, bạn <strong>phải</strong> gọi <code>res.render(&#39;reports/rooms.handlebars&#39;, { title: &#39;LabFlow Room Report&#39;, total: rooms.length, rooms })</code>. Vì <code>app.set(&#39;view engine&#39;, &#39;ejs&#39;)</code> đã đặt EJS làm engine mặc định, nếu bạn bỏ đuôi <code>.handlebars</code> và viết <code>res.render(&#39;reports/rooms&#39;, ...)</code> thì Express sẽ tìm <code>views/reports/rooms.ejs</code> và báo lỗi <code>Failed to lookup view</code>.</li>
<li>Kiểm tra <code>app.js</code> vẫn giữ cấu hình <code>express-handlebars</code> với <code>defaultLayout: &#39;main&#39;</code> (khung layout chứa <code>{{{body}}}</code>), <code>partialsDir</code> cho mảnh partial <code>{{&gt; roomRow}}</code>, và 2 hàm helper tự viết <code>formatSeats</code> + <code>statusBadge</code>.</li>
<li>Quan sát một chi tiết thực nghiệm hay: Handlebars thoát dấu ngoặc kép thành <code>&amp;quot;</code> còn EJS thoát thành <code>&amp;#34;</code> — cả hai đều vô hiệu hoá hoàn toàn thẻ <code>&lt;script&gt;</code> khi in bằng <code>{{name}}</code>.</li>
</ul>
<pre><code class="language-bash"># Inspect Handlebars report rows and confirm 0 prototype warnings in server terminal
curl -s http://127.0.0.1:9999/reports/rooms</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out"># GET /reports/rooms (Handlebars with .lean() + partial + helpers)
HTTP 200
  &lt;tr&gt;&lt;th&gt;Code&lt;/th&gt;&lt;th&gt;Name&lt;/th&gt;&lt;th&gt;Building&lt;/th&gt;&lt;th&gt;Capacity&lt;/th&gt;&lt;th&gt;Status&lt;/th&gt;&lt;/tr&gt;
  &lt;tr&gt; &lt;td&gt;AL-301&lt;/td&gt; &lt;td&gt;AI &amp;amp; Embedded Lab&lt;/td&gt; &lt;td&gt;Alpha&lt;/td&gt; &lt;td&gt;36 seats&lt;/td&gt; &lt;td&gt;[OPEN]&lt;/td&gt; &lt;/tr&gt;
  &lt;tr&gt; &lt;td&gt;BE-204&lt;/td&gt; &lt;td&gt;Web Studio &amp;lt;script&amp;gt;alert(&amp;quot;xss&amp;quot;)&amp;lt;/script&amp;gt;&lt;/td&gt; &lt;td&gt;Beta&lt;/td&gt; &lt;td&gt;40 seats&lt;/td&gt; &lt;td&gt;[OPEN]&lt;/td&gt; &lt;/tr&gt;
  &lt;tr&gt; &lt;td&gt;BE-309&lt;/td&gt; &lt;td&gt;Network Lab&lt;/td&gt; &lt;td&gt;Beta&lt;/td&gt; &lt;td&gt;28 seats&lt;/td&gt; &lt;td&gt;[OPEN]&lt;/td&gt; &lt;/tr&gt;
  &lt;tr&gt; &lt;td&gt;DE-102&lt;/td&gt; &lt;td&gt;IoT Hardware Lab&lt;/td&gt; &lt;td&gt;Delta&lt;/td&gt; &lt;td&gt;24 seats&lt;/td&gt; &lt;td&gt;[MAINT]&lt;/td&gt; &lt;/tr&gt;
Handlebars prototype warnings in stderr: 0</div>
<p><strong>Đạt khi:</strong> Từng dòng bảng hiển thị đầy đủ <code>code</code>, <code>name</code> (đã thoát XSS), <code>building</code>, <code>formatSeats</code> (<code>36 seats</code>), <code>statusBadge</code> (<code>[OPEN]</code> / <code>[MAINT]</code>), và Terminal 1 có <strong>0 cảnh báo</strong> <code>Handlebars: Access has been denied</code>.</p>

<h4>Nhiệm vụ 6 — Nghiệm thu toàn bộ 12 bài kiểm và soát quy chuẩn nộp bài PE</h4>
<p><strong>Vì sao làm bước này:</strong> Trong đề thi Practical Exam 85 phút (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-7-1-exam-question-bank">Bài 7.1</a>), chạy một script kiểm thử tự động ngay sau mỗi sửa đổi giúp phát hiện lỗi hồi quy tức thì, và thói quen loại bỏ <code>node_modules/</code> cùng <code>.env</code> trước khi nén nộp tránh mất trắng điểm oan.</p>
<p><strong>Việc phải làm:</strong> Ở Terminal 1, khởi động server kèm chuyển hướng <code>stderr</code> ra tệp <code>err.log</code> (<code>npm start 2&gt; err.log</code>) để kiểm chứng số cảnh báo prototype bằng lệnh máy thay vì chỉ nhìn bằng mắt. <strong>Luôn chạy <code>npm run seed</code> trước mỗi lần <code>node verify.mjs</code></strong> — vì bài kiểm số 10 tạo mới phòng <code>BE-309</code>, nếu chạy <code>verify.mjs</code> lần hai mà không seed lại thì mã <code>BE-309</code> đã tồn tại sẽ bị lỗi <code>11000</code> và trả <code>400</code> thay vì <code>302</code>:</p>
<pre><code class="language-bash"># Terminal 1: start server while capturing stderr to err.log
npm start 2&gt; err.log

# Terminal 2: ALWAYS re-seed before each verify run, then check 0 prototype warnings
npm run seed
node verify.mjs
grep -c "Access has been denied" err.log || true

# PE submission hygiene check (keep NOTES.md &amp; .env.example; remove err.log, .env, node_modules before zipping)
ls -la</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">PASS [1] 1. GET /api/rooms returns 200 and seeded array
PASS [2] 2. GET /api/rooms/:id missing id -&gt; 404 with { error }
PASS [3] 3. GET /api/rooms/bad-id -&gt; 400 CastError (not 500)
PASS [4] 4. POST /api/rooms -&gt; 201 Created + Location header
PASS [5] 5. POST /api/rooms duplicate code -&gt; 409 Conflict
PASS [6] 6. PUT /api/rooms/:id runs validators (seats -5 -&gt; 400) &amp; returns updated doc
PASS [7] 7. POST /api/bookings rejects duplicate (room, date, slot) -&gt; 409 Conflict
PASS [8] 8. DELETE /api/rooms/:id -&gt; 204 No Content (and 404 on second delete)
PASS [9] 9. GET /admin/rooms (EJS) escapes XSS payload safely
PASS [10] 10. POST /admin/rooms (urlencoded form) creates room -&gt; 302 PRG redirect
PASS [11] 11. POST /admin/rooms invalid form input -&gt; 400 EJS re-render with banner
PASS [12] 12. GET /reports/rooms (Handlebars) renders lean data, partials, helpers &amp; escapes XSS
SUMMARY: 12/12 passed</div>
<p><strong>Đạt khi:</strong> Màn hình in <code>SUMMARY: 12/12 passed</code>, lệnh <code>grep -c &quot;Access has been denied&quot; err.log</code> in <code>0</code>, <code>test-service.mjs</code> đạt <code>4/4</code>, và trước khi nén nộp bài bạn kiểm chắc có <code>NOTES.md</code> cùng <code>.env.example</code> nhưng đã bỏ <code>.env</code>, <code>err.log</code> và <code>node_modules/</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Khác biệt Express 5 vs Express 4 với lỗi <code>async</code> và cảnh báo <code>new: true</code> ở Mongoose 9.</strong> Trên Express 5 (môn ta đang dùng), một controller <code>async</code> ném lỗi sẽ tự động chảy xuống <code>errorHandler</code> — nhưng nhiều lớp FPT vẫn dùng Express 4 (từ Express Generator), nơi lỗi trong hàm <code>async</code> không tự bắt và làm request treo mãi nếu bạn không bọc <code>try { ... } catch (err) { next(err); }</code>. Tương tự, Mongoose 9 vẫn chạy <code>{ new: true }</code> ở <code>findByIdAndUpdate</code> nhưng in cảnh báo deprecated (sắp bỏ); hãy dùng <code>{ returnDocument: &#39;after&#39;, runValidators: true }</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm <code>&lt;%- %&gt;</code> với <code>&lt;%= %&gt;</code>, hoặc &ldquo;sửa&rdquo; Handlebars bằng cách tắt kiểm tra prototype.</strong> Dùng <code>&lt;%- %&gt;</code> cho dữ liệu người dùng nhập mở toang lỗ hổng Stored XSS; chỉ dùng <code>&lt;%-</code> cho HTML tin cậy do chính mình viết như <code>&lt;%- include(&#39;../partials/header&#39;) %&gt;</code>. Với Handlebars, đừng tắt bảo vệ bằng <code>allowProtoPropertiesByDefault: true</code> khi thêm đúng một chữ <code>.lean()</code> ở tầng service vừa an toàn hơn vừa đọc nhanh hơn (không phải tạo vỏ Mongoose Document).</p></div>
<ul>
<li><strong>Triệu chứng:</strong> Gửi <code>POST /api/bookings</code> với <code>{&quot;date&quot;:{&quot;$ne&quot;:null}}</code> lọt qua kiểm tra <code>if (!date)</code> và trả về <code>409 Conflict</code> giả (hoặc khớp nhầm bản ghi khác). <strong>Nguyên nhân:</strong> Đưa thẳng trường JSON chưa kiểm kiểu vào <code>findById</code>/<code>findOne</code> khiến object chứa toán tử <code>$</code> của MongoDB (như <code>$ne</code>) biến thành bộ lọc truy vấn (lỗi NoSQL operator injection). <strong>Cách sửa:</strong> Kiểm tra <code>typeof x === &#39;string&#39;</code> cho <code>room</code>, <code>date</code>, <code>slot</code> và kiểm định dạng <code>date</code> bằng regex <code>/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/</code>, sai thì ném <code>AppError(400)</code>.</li>
<li><strong>Triệu chứng:</strong> Tạo phòng trùng <code>code</code> lại trả <code>500 Internal server error</code> (Terminal 1 in <code>E11000 duplicate key error</code>) dù bạn đã xử lý <code>ValidationError</code>. <strong>Nguyên nhân:</strong> Trong Mongoose, <code>unique: true</code> là một <em>index</em> của MongoDB chứ không phải validator của schema — nó không ném <code>ValidationError</code> (<code>400</code>) mà ném lỗi driver có <code>err.code === 11000</code>. <strong>Cách sửa:</strong> Bắt riêng <code>if (err.code === 11000)</code> trong <code>errorHandler.js</code> để trả <code>409 Conflict</code> (và bắt <code>err.code === 11000</code> trong <code>admin.controller.js</code> cho form EJS).</li>
<li><strong>Triệu chứng:</strong> Truy cập <code>GET /reports/rooms</code> nổ lỗi <code>Error: Failed to lookup view &quot;reports/rooms&quot; in views directory</code>. <strong>Nguyên nhân:</strong> Ứng dụng đặt <code>app.set(&#39;view engine&#39;, &#39;ejs&#39;)</code> làm mặc định, nên viết <code>res.render(&#39;reports/rooms&#39;, ...)</code> khiến Express đi tìm tệp <code>reports/rooms.ejs</code>. <strong>Cách sửa:</strong> Ghi rõ đuôi tệp: <code>res.render(&#39;reports/rooms.handlebars&#39;, ...)</code>.</li>
<li><strong>Triệu chứng:</strong> <code>POST /admin/rooms</code> nổ <code>Cannot destructure property &#39;code&#39; of &#39;req.body&#39; as it is undefined</code> dù <code>POST /api/rooms</code> chạy ngon. <strong>Nguyên nhân:</strong> HTML form gửi dữ liệu kiểu <code>application/x-www-form-urlencoded</code>, còn <code>express.json()</code> chỉ đọc JSON. <strong>Cách sửa:</strong> Gắn <code>app.use(express.urlencoded({ extended: true }))</code> trước khi gắn route.</li>
<li><strong>Triệu chứng:</strong> EJS báo <code>ReferenceError: error is not defined</code> ngay khi mở <code>GET /admin/rooms</code>. <strong>Nguyên nhân:</strong> Template kiểm tra <code>&lt;% if (error) { %&gt;</code> nhưng controller GET quên truyền <code>error: null</code> trong <code>res.render()</code>. <strong>Cách sửa:</strong> Luôn truyền đủ các biến cấp cao (<code>{ title, rooms, error: null, created: ... }</code>) hoặc đọc qua <code>locals.error</code>.</li>
<li><strong>Triệu chứng:</strong> Express bỏ qua <code>errorHandler</code> của bạn và trả trang lỗi HTML mặc định — hoặc trả <code>500 Internal server error</code> mà Terminal 1 im thin thít không có manh mối. <strong>Nguyên nhân:</strong> Viết thiếu tham số thứ 4 <code>next</code> (chỉ có <code>(err, req, res)</code>), đặt <code>app.use(errorHandler)</code> lên <em>trước</em> các route, hoặc quên <code>console.error(err)</code> ở nhánh <code>500</code>. <strong>Cách sửa:</strong> Giữ đủ 4 tham số <code>(err, req, res, next)</code>, đặt ở dòng cuối cùng của <code>app.js</code>, và gọi <code>console.error(err)</code> trước khi trả <code>500</code> để xem log phía server ở Terminal 1 mà không lộ <code>err.stack</code> ra client.</li>
<li><strong>Triệu chứng:</strong> <code>GET /api/rooms/000000000000000000000000</code> trả <code>200</code> cùng thân <code>null</code>. <strong>Nguyên nhân:</strong> Controller gọi <code>res.json(room)</code> mà không kiểm <code>if (!room)</code>. <strong>Cách sửa:</strong> Ném <code>new AppError(404, &#39;Room not found&#39;)</code> ngay trong service khi <code>findById</code> trả <code>null</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Tự làm trước. Bị kẹt mới mở từng bậc gợi ý một.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ kiến trúc (4 tầng nối nhau thế nào)</summary>
<p>Hãy viết <code>utils/AppError.js</code> và <code>middlewares/errorHandler.js</code> trước tiên. Khi bộ xử lý lỗi đã đổi sẵn <code>AppError</code>, <code>CastError</code>, <code>ValidationError</code> và mã <code>11000</code> sang JSON, mọi hàm service chỉ cần ném <code>new AppError(status, msg)</code> và mỗi hàm controller gọn chỉ còn 3–5 dòng. Ghi nhớ nguyên tắc vàng: tầng <code>services/</code> không bao giờ import <code>express</code> và không thấy <code>req</code>/<code>res</code>.</p>
</details>
<details><summary>Gợi ý 2 — Cách nối cụ thể cho chống trùng slot, form EJS và .lean() Handlebars</summary>
<ul>
<li>Trong <code>services/booking.service.js</code>, bọc các hàm trong <code>function createBookingService({ RoomModel = Room, BookingModel = Booking } = {})</code> để lúc chạy thật dùng model Mongoose, còn <code>test-service.mjs</code> bơm object giả vào mà không cần MongoDB.</li>
<li>Trong <code>controllers/admin.controller.js</code>, bắt riêng <code>ValidationError</code>, <code>AppError(400)</code> và lỗi trùng <code>11000</code> ngay trong <code>handleCreateRoomForm</code> để khi người dùng gõ sai form, server render lại trang EJS với mã <code>400</code> thay vì để <code>errorHandler.js</code> trả JSON thô.</li>
<li>Trong <code>services/room.service.js</code>, thêm hàm <code>listRoomsLean</code> gọi <code>Room.find(query).sort({ code: 1 }).lean()</code>, rồi gọi nó từ <code>controllers/report.controller.js</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Khung mã gần lời giải cho errorHandler và vá XSS EJS</summary>
<pre><code class="language-javascript">// middlewares/errorHandler.js (khung phan nhanh chinh)
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) return res.status(err.statusCode).json({ error: err.message });
  if (err.name === &#39;CastError&#39;) return res.status(400).json({ error: &#39;Invalid identifier format: &#39; + err.value });
  if (err.name === &#39;ValidationError&#39;) {
    const details = Object.values(err.errors).map((e) =&gt; e.message);
    return res.status(400).json({ error: &#39;Validation failed&#39;, details });
  }
  if (err.code === 11000) return res.status(409).json({ error: &#39;Duplicate value&#39; });
  console.error(err);
  return res.status(500).json({ error: &#39;Internal server error&#39; });
}

// views/admin/rooms.ejs (sua dung 1 ky tu de chan XSS)
// Doi &lt;%- room.name %&gt; thanh &lt;%= room.name %&gt;</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1: Tái hiện và ghi chẩn đoán đủ 4 lỗi khởi đầu vào <code>NOTES.md</code></td><td>1</td><td>Đã tái hiện đủ lỗi 1a–1f, 2, 3, 4 trước khi sửa, và <code>NOTES.md</code> có 4 dòng nêu rõ từng lỗi, tệp/dòng gây lỗi và cách vá.</td></tr>
<tr><td>Nhiệm vụ 2 (2a + 2b): Tách sạch MVC 4 tầng + mã trạng thái REST đúng chuẩn</td><td>2.5</td><td><code>routes/</code> không gọi Mongoose; <code>verify.mjs</code> mục 1–8 đạt (<code>200</code>, <code>201</code> + <code>Location</code>, <code>204</code>, <code>400</code>, <code>404</code>, <code>409</code>, không lộ stack); đặt <code>DE-102</code> trả <code>409</code> và <code>date</code> không phải chuỗi trả <code>400</code>.</td></tr>
<tr><td>Nhiệm vụ 3: Unit test tầng service chạy độc lập HTTP &amp; DB</td><td>1.5</td><td><code>node --test test-service.mjs</code> đạt 4/4 (404 thiếu phòng, 409 trùng slot, 409 <code>MAINTENANCE</code>, tạo thành công) khi đã tắt server và MongoDB.</td></tr>
<tr><td>Nhiệm vụ 4: Trang quản trị EJS sạch XSS + form POST chạy chuẩn</td><td>2</td><td><code>verify.mjs</code> mục 9–11 đạt: thoát <code>&amp;lt;script&amp;gt;</code>, POST đúng trả <code>302</code> PRG, POST sai trả <code>400</code> kèm <code>.banner-err</code>.</td></tr>
<tr><td>Nhiệm vụ 5: Trang báo cáo Handlebars đủ layout, partial, helper &amp; <code>.lean()</code></td><td>2</td><td><code>verify.mjs</code> mục 12 đạt và <code>grep -c &quot;Access has been denied&quot; err.log</code> in ra <code>0</code>.</td></tr>
<tr><td>Nhiệm vụ 6: Nghiệm thu toàn bộ + vệ sinh nộp bài kiểu PE</td><td>1</td><td>Sau <code>npm run seed</code>, <code>verify.mjs</code> in <code>SUMMARY: 12/12 passed</code>; thư mục giữ <code>NOTES.md</code>, <code>.env.example</code> và loại bỏ <code>.env</code>, <code>err.log</code>, <code>node_modules/</code> khi nộp.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mức đạt: &ge; 7/10; mục tiêu sẵn sàng thi PE: 10/10 trong 85 phút.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Dưới đây là toàn bộ các tệp đã tái cấu trúc hoàn chỉnh (các tệp <code>models/Room.js</code>, <code>models/Booking.js</code>, <code>seed.js</code>, <code>server.js</code>, <code>package.json</code>, <code>.env.example</code> và các template Handlebars giữ nguyên như bộ khởi đầu). Mọi dòng mã đều đã chạy thật trên MongoDB 7.0.48 và Express 5.3.0.</p>

<p><strong>1. Lớp lỗi nghiệp vụ và tầng Service (không import Express, chứa trọn luật nghiệp vụ + <code>.lean()</code>):</strong></p>
<pre><code class="language-javascript">// utils/AppError.js
class AppError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

module.exports = AppError;

// services/room.service.js
const Room = require('../models/Room');
const AppError = require('../utils/AppError');

async function listRooms(filter = {}) {
  const query = {};
  if (filter.building) query.building = filter.building;
  if (filter.status) query.status = filter.status;
  return Room.find(query).sort({ code: 1 });
}

async function listRoomsLean(filter = {}) {
  const query = {};
  if (filter.building) query.building = filter.building;
  if (filter.status) query.status = filter.status;
  // .lean() returns plain JS objects so Handlebars can read own properties safely
  return Room.find(query).sort({ code: 1 }).lean();
}

async function getRoomById(id) {
  const room = await Room.findById(id);
  if (!room) throw new AppError(404, 'Room not found');
  return room;
}

async function createRoom(payload) {
  const { code, name, building, seats, status } = payload || {};
  if (!code || !name || !building || seats == null || Number.isNaN(Number(seats))) {
    throw new AppError(400, 'code, name, building, and numeric seats are required');
  }
  return Room.create({
    code,
    name,
    building,
    seats: Number(seats),
    status: status || 'AVAILABLE',
  });
}

async function updateRoom(id, payload) {
  const allowed = {};
  for (const key of ['code', 'name', 'building', 'seats', 'status']) {
    if (payload &amp;&amp; payload[key] !== undefined) allowed[key] = payload[key];
  }
  const room = await Room.findByIdAndUpdate(id, allowed, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!room) throw new AppError(404, 'Room not found');
  return room;
}

async function deleteRoom(id) {
  const room = await Room.findByIdAndDelete(id);
  if (!room) throw new AppError(404, 'Room not found');
  return room;
}

module.exports = {
  listRooms,
  listRoomsLean,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
};

// services/booking.service.js
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');

const DATE_RE = /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/;

function createBookingService({ RoomModel = Room, BookingModel = Booking } = {}) {
  async function listBookings() {
    return BookingModel.find()
      .populate('room', 'code name building status')
      .sort({ date: 1, slot: 1 });
  }

  async function createBooking(payload) {
    const { room, borrowerName, studentCode, purpose, date, slot } = payload || {};
    if (!room || !borrowerName || !studentCode || !purpose || !date || !slot) {
      throw new AppError(400, 'room, borrowerName, studentCode, purpose, date, and slot are required');
    }
    if (typeof room !== 'string' || typeof date !== 'string' || typeof slot !== 'string') {
      throw new AppError(400, 'room, date, and slot must be strings');
    }
    if (!DATE_RE.test(date)) {
      throw new AppError(400, 'date must use YYYY-MM-DD format');
    }

    const roomDoc = await RoomModel.findById(room);
    if (!roomDoc) {
      throw new AppError(404, 'Room not found');
    }
    if (roomDoc.status === 'MAINTENANCE') {
      throw new AppError(409, 'Room is under maintenance and cannot be booked');
    }

    const conflict = await BookingModel.findOne({
      room,
      date,
      slot,
      status: 'CONFIRMED',
    });
    if (conflict) {
      throw new AppError(409, 'Room is already booked for ' + date + ' slot ' + slot);
    }

    return BookingModel.create({
      room,
      borrowerName,
      studentCode,
      purpose,
      date,
      slot,
    });
  }

  return { listBookings, createBooking };
}

const defaultService = createBookingService();

module.exports = {
  ...defaultService,
  createBookingService,
};</code></pre>

<p><strong>2. Tầng Controller và bộ Error Handler tập trung (mã HTTP chuẩn + phong bì lỗi <code>{ error }</code> nhất quán):</strong></p>
<pre><code class="language-javascript">// controllers/room.controller.js
const roomService = require('../services/room.service');

exports.list = async (req, res) =&gt; {
  const rooms = await roomService.listRooms(req.query);
  res.status(200).json(rooms);
};

exports.getById = async (req, res) =&gt; {
  const room = await roomService.getRoomById(req.params.id);
  res.status(200).json(room);
};

exports.create = async (req, res) =&gt; {
  const room = await roomService.createRoom(req.body);
  res.status(201).location('/api/rooms/' + room._id).json(room);
};

exports.update = async (req, res) =&gt; {
  const room = await roomService.updateRoom(req.params.id, req.body);
  res.status(200).json(room);
};

exports.remove = async (req, res) =&gt; {
  await roomService.deleteRoom(req.params.id);
  res.status(204).end();
};

// controllers/booking.controller.js
const bookingService = require('../services/booking.service');

exports.list = async (req, res) =&gt; {
  const bookings = await bookingService.listBookings();
  res.status(200).json(bookings);
};

exports.create = async (req, res) =&gt; {
  const booking = await bookingService.createBooking(req.body);
  res.status(201).location('/api/bookings/' + booking._id).json(booking);
};

// controllers/admin.controller.js
const roomService = require('../services/room.service');

exports.renderRoomsPage = async (req, res) =&gt; {
  const rooms = await roomService.listRooms();
  res.render('admin/rooms', {
    title: 'LabFlow Admin',
    rooms,
    error: null,
    created: req.query.created === '1',
  });
};

exports.handleCreateRoomForm = async (req, res, next) =&gt; {
  try {
    await roomService.createRoom(req.body);
    res.redirect(302, '/admin/rooms?created=1');
  } catch (err) {
    if (err.statusCode === 400 || err.name === 'ValidationError' || err.code === 11000) {
      const rooms = await roomService.listRooms();
      const message = err.code === 11000 ? 'Room code already exists' : err.message;
      return res.status(400).render('admin/rooms', {
        title: 'LabFlow Admin',
        rooms,
        error: message,
        created: false,
      });
    }
    return next(err);
  }
};

// controllers/report.controller.js
const roomService = require('../services/room.service');

exports.renderRoomReport = async (req, res) =&gt; {
  const rooms = await roomService.listRoomsLean(req.query);
  res.render('reports/rooms.handlebars', {
    title: 'LabFlow Room Report',
    total: rooms.length,
    rooms,
  });
};

// middlewares/errorHandler.js
const AppError = require('../utils/AppError');

function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    const body = { error: err.message };
    if (err.details) body.details = err.details;
    return res.status(err.statusCode).json(body);
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid identifier format: ' + err.value });
  }

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) =&gt; e.message);
    return res.status(400).json({ error: 'Validation failed', details });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({ error: 'Duplicate value for ' + field });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON body' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
}

module.exports = errorHandler;</code></pre>

<p><strong>3. Tầng Router mỏng và <code>app.js</code> sạch (gắn đủ <code>express.json</code> + <code>express.urlencoded</code>, chạy song song EJS &amp; Handlebars):</strong></p>
<pre><code class="language-javascript">// routes/room.routes.js
const express = require('express');
const roomController = require('../controllers/room.controller');

const router = express.Router();

router.get('/', roomController.list);
router.get('/:id', roomController.getById);
router.post('/', roomController.create);
router.put('/:id', roomController.update);
router.delete('/:id', roomController.remove);

module.exports = router;

// routes/booking.routes.js
const express = require('express');
const bookingController = require('../controllers/booking.controller');

const router = express.Router();

router.get('/', bookingController.list);
router.post('/', bookingController.create);

module.exports = router;

// routes/admin.routes.js
const express = require('express');
const adminController = require('../controllers/admin.controller');

const router = express.Router();

router.get('/rooms', adminController.renderRoomsPage);
router.post('/rooms', adminController.handleCreateRoomForm);

module.exports = router;

// routes/report.routes.js
const express = require('express');
const reportController = require('../controllers/report.controller');

const router = express.Router();

router.get('/rooms', reportController.renderRoomReport);

module.exports = router;

// app.js
const path = require('node:path');
const express = require('express');
const { engine } = require('express-handlebars');
const roomRoutes = require('./routes/room.routes');
const bookingRoutes = require('./routes/booking.routes');
const adminRoutes = require('./routes/admin.routes');
const reportRoutes = require('./routes/report.routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.engine(
  'handlebars',
  engine({
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'views', 'layouts'),
    partialsDir: path.join(__dirname, 'views', 'partials'),
    helpers: {
      formatSeats: (n) =&gt; n + ' seats',
      statusBadge: (s) =&gt; (s === 'AVAILABLE' ? '[OPEN]' : '[MAINT]'),
    },
  })
);

app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/admin', adminRoutes);
app.use('/reports', reportRoutes);

app.use('/api', (req, res) =&gt; {
  res.status(404).json({ error: 'API route not found: ' + req.method + ' ' + req.originalUrl });
});

app.use(errorHandler);

module.exports = app;</code></pre>

<p><strong>4. Template EJS đã vá XSS và bộ unit test service không cần HTTP/MongoDB:</strong></p>
<pre><code class="language-javascript">// views/admin/rooms.ejs (XSS fixed: &lt;%= room.name %&gt;)
&lt;%- include('../partials/header', { title }) %&gt;
&lt;%# EJS comment: this line is never sent to the browser %&gt;
&lt;% if (created) { %&gt;
  &lt;p class="banner-ok"&gt;Room created successfully.&lt;/p&gt;
&lt;% } %&gt;
&lt;% if (error) { %&gt;
  &lt;p class="banner-err"&gt;&lt;%= error %&gt;&lt;/p&gt;
&lt;% } %&gt;
&lt;section&gt;
  &lt;h2&gt;Lab Rooms (&lt;%= rooms.length %&gt;)&lt;/h2&gt;
  &lt;ul&gt;
    &lt;% rooms.forEach((room) =&gt; { %&gt;
      &lt;li&gt;
        &lt;strong&gt;&lt;%= room.code %&gt;&lt;/strong&gt; —
        &lt;%= room.name %&gt; (&lt;%= room.building %&gt;, &lt;%= room.seats %&gt; seats)
      &lt;/li&gt;
    &lt;% }) %&gt;
  &lt;/ul&gt;
&lt;/section&gt;
&lt;section&gt;
  &lt;h2&gt;Add Room&lt;/h2&gt;
  &lt;form method="POST" action="/admin/rooms"&gt;
    &lt;input name="code" placeholder="AL-405" required /&gt;
    &lt;input name="name" placeholder="Room name" required /&gt;
    &lt;input name="building" placeholder="Alpha | Beta | Delta" required /&gt;
    &lt;input name="seats" type="number" required /&gt;
    &lt;button type="submit"&gt;Create&lt;/button&gt;
  &lt;/form&gt;
&lt;/section&gt;
&lt;%- include('../partials/footer') %&gt;

// test-service.mjs (unit test without Express or MongoDB)
// Unit tests for bookingService — runs WITHOUT Express or MongoDB!
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createBookingService } = require('./services/booking.service');

test('rejects with 404 when room does not exist', async () =&gt; {
  const svc = createBookingService({
    RoomModel: { findById: async () =&gt; null },
    BookingModel: {},
  });
  await assert.rejects(
    () =&gt; svc.createBooking({
      room: 'room-404',
      borrowerName: 'Cuong',
      studentCode: 'SE180101',
      purpose: 'Practice',
      date: '2026-12-20',
      slot: 'S1',
    }),
    (err) =&gt; err.statusCode === 404 &amp;&amp; /not found/i.test(err.message)
  );
});

test('rejects with 409 when (room, date, slot) is already booked', async () =&gt; {
  const svc = createBookingService({
    RoomModel: { findById: async () =&gt; ({ _id: 'r1', status: 'AVAILABLE' }) },
    BookingModel: { findOne: async () =&gt; ({ _id: 'existing-booking' }) },
  });
  await assert.rejects(
    () =&gt; svc.createBooking({
      room: 'r1',
      borrowerName: 'An',
      studentCode: 'SE180205',
      purpose: 'Overlap',
      date: '2026-12-15',
      slot: 'S2',
    }),
    (err) =&gt; err.statusCode === 409 &amp;&amp; /already booked/i.test(err.message)
  );
});

test('rejects with 409 when room is under MAINTENANCE', async () =&gt; {
  const svc = createBookingService({
    RoomModel: { findById: async () =&gt; ({ _id: 'r-maint', status: 'MAINTENANCE' }) },
    BookingModel: {},
  });
  await assert.rejects(
    () =&gt; svc.createBooking({
      room: 'r-maint',
      borrowerName: 'An',
      studentCode: 'SE180205',
      purpose: 'Hardware test',
      date: '2026-12-21',
      slot: 'S1',
    }),
    (err) =&gt; err.statusCode === 409 &amp;&amp; /maintenance/i.test(err.message)
  );
});

test('creates booking cleanly when room is AVAILABLE and slot is free', async () =&gt; {
  const saved = [];
  const svc = createBookingService({
    RoomModel: { findById: async () =&gt; ({ _id: 'r1', status: 'AVAILABLE' }) },
    BookingModel: {
      findOne: async () =&gt; null,
      create: async (doc) =&gt; {
        const record = { _id: 'b-new', ...doc, status: 'CONFIRMED' };
        saved.push(record);
        return record;
      },
    },
  });
  const created = await svc.createBooking({
    room: 'r1',
    borrowerName: 'Cuong',
    studentCode: 'SE180101',
    purpose: 'Lab 4 demo',
    date: '2026-12-20',
    slot: 'S3',
  });
  assert.equal(created.status, 'CONFIRMED');
  assert.equal(saved.length, 1);
  assert.equal(saved[0].slot, 'S3');
});</code></pre>

<p><strong>Output nghiệm thu cuối (<code>verify.mjs</code> chạy trên lời giải tham khảo):</strong></p>
<div class="out">PASS [1] 1. GET /api/rooms returns 200 and seeded array
PASS [2] 2. GET /api/rooms/:id missing id -&gt; 404 with { error }
PASS [3] 3. GET /api/rooms/bad-id -&gt; 400 CastError (not 500)
PASS [4] 4. POST /api/rooms -&gt; 201 Created + Location header
PASS [5] 5. POST /api/rooms duplicate code -&gt; 409 Conflict
PASS [6] 6. PUT /api/rooms/:id runs validators (seats -5 -&gt; 400) &amp; returns updated doc
PASS [7] 7. POST /api/bookings rejects duplicate (room, date, slot) -&gt; 409 Conflict
PASS [8] 8. DELETE /api/rooms/:id -&gt; 204 No Content (and 404 on second delete)
PASS [9] 9. GET /admin/rooms (EJS) escapes XSS payload safely
PASS [10] 10. POST /admin/rooms (urlencoded form) creates room -&gt; 302 PRG redirect
PASS [11] 11. POST /admin/rooms invalid form input -&gt; 400 EJS re-render with banner
PASS [12] 12. GET /reports/rooms (Handlebars) renders lean data, partials, helpers &amp; escapes XSS
SUMMARY: 12/12 passed</div>

<p><strong>Vì sao chọn từng quyết định thiết kế này:</strong></p>
<ul>
<li><strong>Vì sao viết factory trong <code>booking.service.js</code>?</strong> Truyền tham số mặc định <code>{ RoomModel = Room, BookingModel = Booking }</code> giữ cách gọi ở production cực gọn (<code>bookingService.createBooking(...)</code>), đồng thời cho phép unit test tiêm fake object trong 3 dòng mà không phải mock module rườm rà.</li>
<li><strong>Vì sao <code>admin.controller.js</code> gọi lại <code>roomService</code> thay vì gọi <code>Room.create</code>?</strong> Cả client JSON lẫn form HTML quản trị đều dùng chung một bộ luật kiểm tra đầu vào và chuẩn hoá — không bao giờ lệch hành vi giữa API và giao diện.</li>
<li><strong>Vì sao bắt lỗi validation ngay trong <code>admin.controller.js</code> thay vì đẩy hết xuống <code>errorHandler.js</code>?</strong> <code>errorHandler.js</code> trả JSON cho front-end React/Postman; còn người bấm nút trên form HTML cần nhận lại chính trang form (mã <code>400</code>) kèm thanh thông báo lỗi dễ đọc chứ không phải cục JSON thô.</li>
<li><strong>Vì sao dùng <code>res.status(204).end()</code> cho <code>DELETE</code>?</strong> Mã HTTP <code>204 No Content</code> báo xoá thành công với thân rỗng — đúng chuẩn REST và gọn hơn việc tự chế <code>{ deleted: true }</code>.</li>
</ul>
</details>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>Thử thách 1 — Huỷ lịch đặt phòng &amp; giải phóng khung giờ:</strong> Thêm endpoint <code>PATCH /api/bookings/:id/cancel</code> (đổi <code>status</code> sang <code>&#39;CANCELLED&#39;</code>). <strong>Đạt khi:</strong> Huỷ xong một booking thì người khác gửi <code>POST /api/bookings</code> vào đúng <code>(room, date, slot)</code> đó được <code>201 Created</code>, còn huỷ lại một booking đã huỷ thì trả <code>409 Conflict</code>.</li>
<li><strong>Thử thách 2 — Lọc báo cáo Handlebars + dòng tổng số chỗ ngồi:</strong> Mở rộng <code>GET /reports/rooms?building=Alpha&amp;status=AVAILABLE</code> và viết thêm helper Handlebars <code>sumSeats</code> tính tổng số ghế ở chân bảng. <strong>Đạt khi:</strong> Truy cập <code>?building=Alpha</code> chỉ hiện phòng toà Alpha và in đúng tổng ghế mà không viết vòng lặp JavaScript trong tệp <code>.handlebars</code>.</li>
<li><strong>Thử thách 3 — Error handler phân biệt HTML và JSON (Content Negotiation):</strong> Nâng cấp <code>errorHandler.js</code> dùng <code>req.accepts(&#39;html&#39;, &#39;json&#39;)</code> để lỗi <code>500</code> bất ngờ ở <code>/admin/*</code> render một trang <code>views/error.ejs</code> sạch sẽ, còn <code>/api/*</code> vẫn trả JSON. <strong>Đạt khi:</strong> Gây lỗi giả lập ở <code>/admin/rooms</code> trả về HTML mã <code>500</code> không lộ stack trace, trong khi <code>/api/rooms</code> vẫn trả <code>{ &quot;error&quot;: &quot;Internal server error&quot; }</code>.</li>
</ul>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Tách &ldquo;fat controller&rdquo; (controller béo ôm hết việc) thành controller mỏng + service dễ test là nhận xét code review (duyệt mã) rất hay gặp ở các nhóm back-end Node.js (như back-end của cuongthai.com) dành cho sinh viên OJT và junior. Nắm vững khi nào chọn JSON REST API so với HTML render từ server (cho trang quản trị nội bộ, phiếu in, email giao dịch) cũng rất hay bị hỏi khi phỏng vấn. Muốn đào sâu thiết kế mã trạng thái, xem thêm <a href="/courses/api-design/learn?lessonSlug=api-1-3-status">Khoá API Design — Bài 1.3: Mã trạng thái có ý nghĩa</a>.</p>
<ul>
<li><strong>Câu phỏng vấn 1: Vì sao phải tách tầng <code>service</code> ra khỏi <code>controller</code> trong Express?</strong> <em>Trả lời mẫu:</em> Controller chỉ phiên dịch HTTP (đọc <code>req.params</code>/<code>req.body</code>, chọn mã trạng thái, redirect), còn service giữ luật nghiệp vụ (chặn đặt trùng slot, chặn phòng bảo trì). Khi service không phụ thuộc HTTP, ta dùng lại được đúng luật đó cho cả REST API, form SSR lẫn job chạy nền, và chạy unit test trong vài mili-giây không cần mở cổng Express hay MongoDB.</li>
<li><strong>Câu phỏng vấn 2: Khác nhau giữa <code>&lt;%= %&gt;</code> và <code>&lt;%- %&gt;</code> trong EJS là gì, và XSS xảy ra thế nào?</strong> <em>Trả lời mẫu:</em> <code>&lt;%= %&gt;</code> tự thoát các ký tự đặc biệt như <code>&lt;</code>, <code>&gt;</code>, <code>&quot;</code> thành thực thể HTML nên dữ liệu chỉ hiển thị như văn bản thường; còn <code>&lt;%- %&gt;</code> in HTML thô. Nếu dùng <code>&lt;%- %&gt;</code> cho dữ liệu người dùng nhập, kẻ tấn công có thể lưu thẻ <code>&lt;script&gt;</code> vào CSDL (Stored XSS) để chạy mã độc trên trình duyệt người xem trang.</li>
<li><strong>Câu phỏng vấn 3: Vì sao truyền kết quả Mongoose thẳng vào Handlebars lại ra trang trắng hoặc ô rỗng?</strong> <em>Trả lời mẫu:</em> Từ Handlebars 4.6, engine chặn truy cập thuộc tính kế thừa từ prototype để phòng tấn công prototype pollution. Mongoose Document định nghĩa các trường schema qua getter trên prototype thay vì thuộc tính riêng (own property). Gọi thêm <code>.lean()</code> ở truy vấn Mongoose trả về object JavaScript phẳng có đủ own property, vừa an toàn vừa nhanh hơn.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">4-layer MVC (Kiến trúc MVC 4 tầng)</span><span class="v">Tách ứng dụng Express thành Routes (định tuyến), Controllers (xử lý HTTP), Services (luật nghiệp vụ) và Models (CSDL).</span></div>
<div class="kv"><span class="k">Status code contract (Hợp đồng mã trạng thái)</span><span class="v">Dùng chính xác mã HTTP (200, 201, 204, 400, 404, 409, 500) để client phân biệt thành công và từng loại lỗi mà không phải đoán.</span></div>
<div class="kv"><span class="k">Error envelope (Phong bì lỗi)</span><span class="v">Hình dạng JSON lỗi thống nhất như <code>{ &quot;error&quot;: &quot;...&quot; }</code> dùng ở mọi endpoint thay vì mỗi nơi một kiểu hoặc lộ stack trace.</span></div>
<div class="kv"><span class="k">Stored XSS (Chèn mã độc lưu trữ)</span><span class="v">Lỗ hổng khi mã JavaScript độc hại lưu trong CSDL được server in thô ra HTML và tự chạy trên trình duyệt nạn nhân.</span></div>
<div class="kv"><span class="k">PRG — Post-Redirect-Get (Chuyển hướng sau POST)</span><span class="v">Trả mã 302 sau khi gửi form POST thành công để người dùng bấm F5 chỉ tải lại trang GET, không tạo bản ghi trùng.</span></div>
<div class="kv"><span class="k">Mongoose <code>.lean()</code> (Truy vấn nhẹ)</span><span class="v">Tuỳ chọn trả về object JavaScript thuần thay vì Mongoose Document, bắt buộc dùng khi đưa dữ liệu sang Handlebars.</span></div>
<div class="kv"><span class="k">SSR vs API-first (Render phía server vs API trước)</span><span class="v">SSR trả HTML dựng sẵn (hợp trang admin/báo cáo), còn API-first trả JSON cho front-end React hoặc ứng dụng di động.</span></div>
<div class="kv"><span class="k">Partial (Mảnh template dùng lại)</span><span class="v">Đoạn HTML nhỏ (như <code>header.ejs</code>, <code>roomRow.handlebars</code>) được nhúng lại ở nhiều trang bằng <code>include()</code> hoặc <code>{{&gt; ...}}</code>.</span></div>
<div class="kv"><span class="k">Layout (Khung trang chứa <code>{{{body}}}</code>)</span><span class="v">Template vỏ ngoài chứa <code>&lt;html&gt;</code>, header, footer và vị trí <code>{{{body}}}</code> để Handlebars đổ nội dung từng trang con vào.</span></div>
<div class="kv"><span class="k">Helper (Hàm gọi trong template)</span><span class="v">Hàm JavaScript đăng ký cho Handlebars (như <code>formatSeats</code>, <code>statusBadge</code>) để định dạng dữ liệu ngay trong template.</span></div>
<div class="kv"><span class="k">CastError (Lỗi ép kiểu ID)</span><span class="v">Lỗi Mongoose ném ra khi tham số truyền vào không khớp định dạng ObjectId 24 ký tự hex, cần đổi sang HTTP <code>400</code> thay vì <code>500</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Giữ ranh giới 4 tầng rõ ràng: <code>routes</code> chỉ ánh xạ URL, <code>controllers</code> nói chuyện HTTP, <code>services</code> giữ luật nghiệp vụ, và <code>models</code> là lớp duy nhất chạm MongoDB.</li>
<li>Không bao giờ trả <code>200 null</code> hay lộ <code>err.stack</code>: dùng <code>201</code> + <code>Location</code> khi tạo, <code>204</code> khi xoá, <code>400</code> cho <code>CastError</code>/<code>ValidationError</code>, <code>404</code> khi không thấy ID, và <code>409</code> khi trùng mã hoặc trùng slot.</li>
<li>Luôn thoát dữ liệu người dùng trong template (<code>&lt;%= %&gt;</code> ở EJS, <code>{{ }}</code> ở Handlebars), gắn <code>express.urlencoded({ extended: true })</code> cho HTML form và trả <code>302</code> PRG sau khi tạo thành công.</li>
<li>Luôn thêm <code>.lean()</code> trước khi truyền dữ liệu Mongoose vào Handlebars để các thuộc tính hiển thị sạch sẽ và không phát cảnh báo prototype.</li>
<li>Trước kỳ thi PE 85 phút, hãy luyện gõ lại khung 4 tầng này từ trí nhớ và kiểm cả <code>test-service.mjs</code> lẫn <code>verify.mjs</code>, đồng thời không bao giờ nộp kèm <code>.env</code> hay <code>node_modules/</code>.</li>
</ul>

<a class="link-card" href="https://expressjs.com/en/guide/routing.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Express.js — Routing</span><span class="lc-sub">Tra cứu cách tổ chức express.Router(), route parameter và giữ tệp route thật mỏng.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Express.js — Error Handling</span><span class="lc-sub">Giải thích middleware lỗi 4 tham số và cách Express 5 tự động chuyển promise bị reject từ handler async.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Mongoose — Schemas &amp; Queries</span><span class="lc-sub">Tài liệu chuẩn về validation, returnDocument: &#39;after&#39;, runValidators và truy vấn .lean().</span></span>
</a>
<a class="link-card" href="https://ejs.co/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức EJS</span><span class="lc-sub">Tổng hợp đầy đủ các thẻ EJS (&lt;% %&gt;, &lt;%= %&gt;, &lt;%- %&gt;, &lt;%# %&gt;) và cách ghép partial với include.</span></span>
</a>
</div>
`,
};
