/**
 * server-side-development-nodejs-express-mongodb — 🧪 Lab 3 — LabFlow on MongoDB 7 & Mongoose 9: CRUD, Validation & Populate / 🧪 Lab 3 — Chuyển LabFlow sang MongoDB 7 & Mongoose 9: CRUD, Validation và Populate
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-sdn302/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/sdn302-lab-3.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T22:27.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-sdn302/chay/sdn302-lab-3/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 3 — LabFlow on MongoDB 7 & Mongoose 9: CRUD, Validation & Populate|||🧪 Lab 3 — Chuyển LabFlow sang MongoDB 7 & Mongoose 9: CRUD, Validation và Populate",
  slug: "sdn302-lab-3",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay chuyển API đặt phòng LabFlow từ mảng RAM sang MongoDB 7 và Mongoose 9: thực hành mongosh, MongoDB driver (regex, skip/limit, $lookup), thiết kế schema, bắt 3 lỗi thực chiến (findByIdAndUpdate, CastError/11000, populate rò rỉ passwordHash) và tự chấm theo rubric 10 điểm.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Hands-on Lab 3 · MongoDB 7 &amp; Mongoose 9</span>
<h2>Move LabFlow from RAM arrays to MongoDB 7 &amp; Mongoose 9: CRUD, Validation, and Safe Populate</h2>
<p class="lead">Every time your Express server restarts, an in-memory array wipes every lab room and booking. In this hands-on lab, you move the <strong>LabFlow</strong> booking backend onto real MongoDB 7 and Mongoose 9, practise <code>mongosh</code> and the official Node driver, then hunt down three real bugs left by a teammate before sprint demo — building the exact muscle memory you need for the 85-minute SDN302 Practical Exam.</p>

<h3>🎬 Scenario</h3>
<p>Your SWP391 team is building <strong>LabFlow</strong> — a campus lab room and equipment booking system. In Chapter 2, Sprint 1 ran on an Express server backed by JavaScript arrays in RAM, so every restart erased all rooms and bookings. For Sprint 2, the team migrated to MongoDB, and a teammate rushed the Mongoose code before tonight&#39;s demo. QA just opened an urgent ticket with <strong>three production-breaking bugs</strong> on the dev branch:</p>
<ul>
<li><strong>Bug A (corrupted seat count):</strong> Sending <code>PATCH /api/rooms/:id</code> with <code>{"seats": -5}</code> returns <code>200 OK</code> with the <em>old</em> seat count, yet quietly saves <code>-5</code> straight into MongoDB.</li>
<li><strong>Bug B (500 crash on bad IDs):</strong> Calling <code>GET /api/rooms/abc-khong-hop-le</code> crashes with <code>500 Internal Server Error</code> (<code>CastError</code>) instead of <code>400 Bad Request</code>, and duplicate room codes also explode with <code>500</code> instead of <code>409 Conflict</code>.</li>
<li><strong>Bug C (broken populate &amp; secret leak):</strong> <code>GET /api/bookings</code> leaks every student&#39;s <code>passwordHash</code> field in public JSON, while populating booking notes throws <code>MissingSchemaError</code> because a schema <code>ref</code> was misspelled.</li>
</ul>
<p><strong>Estimated time:</strong> 75–90 minutes (close to the 85-minute SDN302 Practical Exam window). This lab synthesises every Chapter 3 lesson:
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-3-2-nosql-mongodb">Slot 3.2 — NoSQL &amp; MongoDB</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-3-3-node-mongodb">Slot 3.3 — Node.js with MongoDB</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-4-1-mongoose">Slot 4.1 — Mongoose</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-5-1-population">Slot 5.1 — Mongoose Population</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-1-mongodb-crud">Deep-dive 3.1 — MongoDB CRUD &amp; query traps</a>, and
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-2-mongoose">Deep-dive 3.2 — Mongoose validation &amp; population traps</a>.
Full MVC separation (controllers/services/EJS views) comes next in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-1-rest-mvc">Chapter 4</a>, and real bcrypt hashing + JWT authentication comes in <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-1-passwords-sessions">Chapter 5</a> — here we use a placeholder <code>passwordHash</code> string solely to practise hiding sensitive fields.</p>

<div class="callout ok"><p><strong>Everyday mental models for Chapter 3:</strong> Think of raw <strong>MongoDB</strong> as a blank sheet of paper — you can write anything on it, even typos like <code>seets: -5</code>, and it accepts silently. A <strong>Mongoose Schema</strong> is an official paper form with strict boxes: seat count must be at least 1, building must be one of three allowed values. <strong>Embedding vs Referencing</strong> is like writing a room&#39;s fixed equipment list on the back of its key tag (small, always read together) versus keeping a separate booking ledger linked by Room ID (grows forever). Finally, <strong><code>populate()</code></strong> is looking up a student ID in the campus directory to replace the raw code with their full profile — and using <strong>field projection</strong> is like photocopying an ID card with the secret PIN covered up.</p></div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Client (curl / Postman / verify.mjs)</span><span class="lz-v">Sends HTTP JSON requests to <code>http://127.0.0.1:9999/api/*</code> and asserts status codes (200, 201, 400, 404, 409) and clean JSON shapes.</span></div>
<div class="lz-layer"><span class="lz-k">Express 5 + Middleware</span><span class="lz-v"><code>express.json()</code> parses JSON bodies; route handlers stay thin; a 4-parameter error handler turns Mongoose <code>CastError</code>, <code>ValidationError</code>, and MongoDB <code>11000</code> into 400/409.</span></div>
<div class="lz-layer"><span class="lz-k">Mongoose 9 ODM / MongoDB Driver</span><span class="lz-v">Models (<code>User</code>, <code>Room</code>, <code>Booking</code>) enforce schema rules, cast <code>ObjectId</code>s, run <code>populate()</code>, while <code>driver-report.js</code> uses raw <code>MongoClient</code> for regex, pagination, and <code>$lookup</code>.</span></div>
<div class="lz-layer"><span class="lz-k">MongoDB 7 (labflow_lab3)</span><span class="lz-v">Persists BSON documents in collections <code>users</code>, <code>rooms</code>, <code>bookings</code>, and <code>bookings_raw</code> — survives server restarts.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world connection (cuongthai.com):</strong> On <strong>03/07/2026</strong>, a schema mismatch during concurrent deploys on cuongthai.com caused the feed API to return 500; and on <strong>10/10/2026</strong>, running local dev/test scripts against real production credentials polluted production storage and required manual cleanup of 98 files. Always point this lab to a dedicated local database (<code>labflow_lab3</code>) via <code>MONGODB_URI</code> in <code>.env</code>, and never commit or submit <code>.env</code>.</p></div>

<h3>🎯 Goals and done-when</h3>
<p>After finishing this lab by hand, you will be able to:</p>
<ul>
<li>Run MongoDB CRUD in <code>mongosh</code> and explain why <code>replaceOne</code> destroys fields that <code>updateOne</code> + <code>$set</code> preserves.</li>
<li>Query MongoDB from Node.js using the official <code>mongodb</code> driver (<code>MongoClient</code>, case-insensitive regex, <code>sort/skip/limit</code> pagination, and <code>$lookup</code>).</li>
<li>Design Mongoose 9 schemas with validation, unique indexes, embedded subdocuments, and <code>ObjectId</code> references — without deprecated Mongoose 7/8 patterns.</li>
<li>Diagnose and fix three classic SDN302 PE &amp; production bugs: bypassed update validators, <code>CastError</code>/<code>11000</code> turning into 500, and <code>populate()</code> leaking secrets or throwing <code>MissingSchemaError</code>.</li>
<li>Verify an entire Express + Mongoose API automatically with a Node <code>fetch</code> script and prepare a clean PE-compliant submission folder.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when:</strong></p><ul><li>All 4 <code>mongosh</code> CRUD checks and the <code>driver-report.js</code> script print expected documents with no unhandled promise rejections.</li><li>You first reproduce Bugs A, B, C1, and C2 on the starter code, then fix every single one in your own server.</li><li><code>node verify.mjs</code> passes all <strong>10/10 checks</strong> against your running server on port <code>9999</code> (or your configured <code>PORT</code>).</li><li>Your final folder contains <code>.env.example</code> and excludes <code>node_modules/</code> and <code>.env</code>.</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Prerequisites:</strong> Node.js 22 LTS or newer (the authoring machine ran Node 26.8.1, Express 5.3.0, Mongoose 9.11.4, MongoDB driver 7.7.0, and MongoDB 7.0.48), plus MongoDB 7 running locally (via MongoDB Community Server, Docker <code>mongo:7</code>, or MongoDB Atlas free tier) and <code>mongosh</code> / Postman / <code>curl</code>. <em>Note on ports and outputs:</em> on the authoring machine, verification ran MongoDB and Express on isolated temporary ports, masked randomly generated <code>ObjectId</code>/timestamp values as <code>&lt;id&gt;</code> and <code>&lt;iso-time&gt;</code>, and omitted Mongoose&#39;s internal <code>&quot;__v&quot;: 0</code> version key so sample outputs stay concise — on your machine, use port <code>27017</code> for MongoDB and <code>9999</code> for Express (FPTU PE convention), and expect your own 24-hex IDs plus <code>&quot;__v&quot;: 0</code> on Mongoose documents.</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Start MongoDB 7 via Docker (skip if MongoDB Community Server is already running)</span>
docker run -d --name sdn-mongo -p 127.0.0.1:27017:27017 mongo:7

<span class="tok-comment"># 2. Create a clean CommonJS project folder</span>
mkdir labflow-lab3 &amp;&amp; cd labflow-lab3
npm init -y
npm install express mongoose mongodb

<span class="tok-comment"># 3. Create .env.example and local .env (load with: node --env-file=.env server.js)</span>
cat &lt;&lt; &#39;EOF&#39; &gt; .env.example
PORT=9999
MONGODB_URI=mongodb://127.0.0.1:27017/labflow_lab3
EOF
cp .env.example .env</code></pre>

<p>Your starter project layout (the 📦 block below creates every file in it except <code>.env</code>, which you just copied):</p>
<pre><code class="language-text">labflow-lab3/
├── .env.example        # safe template committed to Git / PE submission
├── .env                # local only (add to .gitignore!)
├── package.json        # "type": "commonjs"
├── driver-report.js    # TODO: Task 2 (official mongodb driver)
├── seed.js             # inserts 2 users, 3 rooms, 1 booking
├── server.js           # starter Express 5 app containing Bugs A, B, C + TODOs
├── verify.mjs          # Task 6 automated test runner
└── models/
    ├── User.js         # BUG C1: passwordHash missing select: false
    ├── Room.js         # Mongoose schema for lab rooms
    └── Booking.js      # BUG C2: notes.author misspelled ref: &#39;Users&#39;</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>labflow-lab3/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete sdn302-lab-3 starter kit (9 starter files)
# Run this inside the labflow-lab3/ folder you created above
mkdir -p models

cat &gt; .env.example &lt;&lt;'EOF'
PORT=9999
MONGODB_URI=mongodb://127.0.0.1:27017/labflow_lab3
EOF

cat &gt; chay-loi.mjs &lt;&lt;'EOF'
import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { batMongoTam } from '../../../cong-cu/mongo-tam.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MONGO_PORT = 19863;
const APP_PORT = 19864;

setTimeout(() =&gt; {
  console.error('TIMEOUT 55s');
  process.exit(124);
}, 55000).unref();

async function waitReady(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() &lt; deadline) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {}
    await new Promise((res) =&gt; setTimeout(res, 250));
  }
  throw new Error('Starter app did not start in time');
}

function cleanObj(val) {
  if (Array.isArray(val)) return val.map(cleanObj);
  if (val &amp;&amp; typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      if (k === '_id' || k === 'id') out[k] = '&lt;id&gt;';
      else if (k === 'createdAt' || k === 'updatedAt') out[k] = '&lt;iso-time&gt;';
      else if (k === '__v') continue;
      else out[k] = cleanObj(v);
    }
    return out;
  }
  return val;
}

const m = await batMongoTam(MONGO_PORT);
const dbUri = &#96;&#36;{m.uri}/labflow_lab3&#96;;
let child;

try {
  // Seed bang chinh khoi-dau/seed.js de giong 100% du lieu sinh vien thay
  const rSeed = spawnSync(process.execPath, [path.join(__dirname, 'seed.js')], {
    env: { ...process.env, MONGODB_URI: dbUri },
    encoding: 'utf8',
    timeout: 15000,
  });
  if (rSeed.status !== 0) {
    throw new Error('khoi-dau/seed.js failed: ' + rSeed.stderr);
  }

  // Bat khoi-dau/server.js
  child = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
    env: { ...process.env, PORT: String(APP_PORT), MONGODB_URI: dbUri },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stderr = '';
  child.stderr.on('data', (d) =&gt; { stderr += d.toString(); });

  const base = &#96;http://127.0.0.1:&#36;{APP_PORT}&#96;;
  await waitReady(&#96;&#36;{base}/api/rooms&#96;);

  const rooms = await fetch(&#96;&#36;{base}/api/rooms&#96;).then((r) =&gt; r.json());
  const al301 = rooms.find((r) =&gt; r.code === 'AL-301');
  const roomId = al301._id;

  // BUG A: PATCH /api/rooms/:id voi seats: -5
  const rPatch = await fetch(&#96;&#36;{base}/api/rooms/&#36;{roomId}&#96;, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ seats: -5 }),
  });
  const patchBody = await rPatch.json();
  const rAfter = await fetch(&#96;&#36;{base}/api/rooms/&#36;{roomId}&#96;);
  const afterBody = await rAfter.json();

  console.log('=== BUG A: PATCH /api/rooms/&lt;id&gt; {"seats": -5} ===');
  console.log(&#96;PATCH status: &#36;{rPatch.status}&#96;);
  console.log(&#96;PATCH response seats (OLD value): &#36;{patchBody.seats}&#96;);
  console.log(&#96;GET after PATCH seats (SAVED IN DB!): &#36;{afterBody.seats}&#96;);

  // BUG B1: GET /api/rooms/abc-khong-hop-le -&gt; 500 CastError
  const rBadId = await fetch(&#96;&#36;{base}/api/rooms/abc-khong-hop-le&#96;);
  const badIdBody = await rBadId.json();
  console.log('&#92;n=== BUG B1: GET /api/rooms/abc-khong-hop-le ===');
  console.log(&#96;status: &#36;{rBadId.status}&#96;);
  console.log(&#96;body: &#36;{JSON.stringify(badIdBody)}&#96;);

  // BUG B2: POST /api/rooms trung code AL-301 -&gt; 500 E11000
  const rDup = await fetch(&#96;&#36;{base}/api/rooms&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      code: 'AL-301',
      name: 'Duplicate Lab',
      building: 'Alpha',
      seats: 20,
    }),
  });
  const dupBody = await rDup.json();
  console.log('&#92;n=== BUG B2: POST /api/rooms (duplicate code AL-301) ===');
  console.log(&#96;status: &#36;{rDup.status}&#96;);
  console.log(&#96;body: &#36;{JSON.stringify(dupBody)}&#96;);

  // BUG C1: GET /api/bookings -&gt; lo passwordHash
  const rBook = await fetch(&#96;&#36;{base}/api/bookings&#96;);
  const bookBody = await rBook.json();
  console.log('&#92;n=== BUG C1: GET /api/bookings (leaks passwordHash) ===');
  console.log(&#96;status: &#36;{rBook.status}&#96;);
  console.log(&#96;borrower keys: &#36;{Object.keys(bookBody[0].borrower).join(', ')}&#96;);
  console.log(&#96;borrower.passwordHash: &#36;{bookBody[0].borrower.passwordHash}&#96;);

  // BUG C2: GET /api/bookings/with-notes -&gt; MissingSchemaError vi ref: 'Users'
  const rNotes = await fetch(&#96;&#36;{base}/api/bookings/with-notes&#96;);
  const notesBody = await rNotes.json();
  console.log('&#92;n=== BUG C2: GET /api/bookings/with-notes (wrong ref) ===');
  console.log(&#96;status: &#36;{rNotes.status}&#96;);
  console.log(&#96;body: &#36;{JSON.stringify(notesBody)}&#96;);

  if (stderr.trim()) {
    console.error('&#92;n[starter stderr]', stderr.trim());
  }
} finally {
  if (child &amp;&amp; !child.killed) child.kill('SIGTERM');
  await m.tat();
}
EOF

cat &gt; driver-report.js &lt;&lt;'EOF'
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab3';

async function main() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db();

    // TODO 2.1: Tim phong co ten chua "ai" (khong phan biet hoa thuong) bang regex, bo _id
    // TODO 2.2: Phan trang danh sach phong: sort theo code tang dan, page=2, size=2 (skip + limit)
    // TODO 2.3: Dung aggregate + &#36;lookup noi collection bookings_raw voi rooms theo roomCode -&gt; code
    console.log('TODO: hoan thien driver-report.js (xem Nhiem vu 2)');
  } finally {
    await client.close();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; models/Booking.js &lt;&lt;'EOF'
const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    // BUG C2: go sai ten model trong ref ('Users' thay vi 'User')
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'Users', required: true },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    borrower: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    purpose: { type: String, required: true, trim: true },
    slot: { type: String, required: true, enum: ['S1', 'S2', 'S3', 'S4'] },
    date: { type: String, required: true },
    notes: { type: [noteSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
EOF

cat &gt; models/Room.js &lt;&lt;'EOF'
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    building: { type: String, required: true, enum: ['Alpha', 'Beta', 'Delta'] },
    seats: { type: Number, required: true, min: [1, 'seats must be &gt;= 1'], max: 120 },
    equipment: { type: [String], default: [] },
    status: { type: String, enum: ['AVAILABLE', 'MAINTENANCE'], default: 'AVAILABLE' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
EOF

cat &gt; models/User.js &lt;&lt;'EOF'
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    studentCode: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // BUG C1: chua an passwordHash (thieu select: false)
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
EOF

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "labflow-lab3-starter",
  "version": "1.0.0",
  "type": "commonjs"
}
EOF

cat &gt; seed.js &lt;&lt;'EOF'
const mongoose = require('mongoose');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab3';
  await mongoose.connect(uri);
  try {
    await Promise.all([Booking.deleteMany({}), Room.deleteMany({}), User.deleteMany({})]);

    const [cuong, an] = await User.create([
      {
        studentCode: 'SE180101',
        name: 'Nguyen Minh Cuong',
        email: 'cuongnm@fpt.edu.vn',
        passwordHash: '&#36;demo_hash_only_chuong5_moi_bam_1',
      },
      {
        studentCode: 'SE180205',
        name: 'Tran Bao An',
        email: 'antb@fpt.edu.vn',
        passwordHash: '&#36;demo_hash_only_chuong5_moi_bam_2',
      },
    ]);

    const rooms = await Room.create([
      {
        code: 'AL-301',
        name: 'AI &amp; Embedded Lab',
        building: 'Alpha',
        seats: 36,
        equipment: ['Projector', 'AC', 'Oscilloscope'],
      },
      {
        code: 'BE-204',
        name: 'Web Backend Studio',
        building: 'Beta',
        seats: 40,
        equipment: ['Projector', 'Whiteboard'],
      },
      {
        code: 'DE-102',
        name: 'AI Vision Lab',
        building: 'Delta',
        seats: 24,
        equipment: ['GPU Workstation', 'Camera Kit'],
      },
    ]);

    await Booking.create({
      room: rooms[0]._id,
      borrower: cuong._id,
      purpose: 'On thi PE SDN302',
      slot: 'S2',
      date: '2026-12-10',
      notes: [{ text: 'Can them 2 day HDMI', author: an._id }],
    });

    console.log(&#96;Seeded: &#36;{2} users, &#36;{rooms.length} rooms, 1 booking&#96;);
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; server.js &lt;&lt;'EOF'
const express = require('express');
const mongoose = require('mongoose');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

const app = express();
app.use(express.json());

// GET /api/rooms — TODO: them bo loc building, minSeats, q (regex) va phan trang page/limit
app.get('/api/rooms', async (req, res) =&gt; {
  const rooms = await Room.find().sort({ code: 1 });
  res.json(rooms);
});

// POST /api/rooms
app.post('/api/rooms', async (req, res) =&gt; {
  const room = await Room.create(req.body);
  res.status(201).json(room);
});

// GET /api/rooms/:id
app.get('/api/rooms/:id', async (req, res) =&gt; {
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  res.json(room);
});

// PATCH /api/rooms/:id
// BUG A: thieu runValidators: true va returnDocument: 'after'
app.patch('/api/rooms/:id', async (req, res) =&gt; {
  const updated = await Room.findByIdAndUpdate(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Room not found' });
  res.json(updated);
});

// TODO: DELETE /api/rooms/:id

// POST /api/bookings
app.post('/api/bookings', async (req, res) =&gt; {
  const booking = await Booking.create(req.body);
  res.status(201).json(booking);
});

// GET /api/bookings
// BUG C: populate('borrower') khong gioi han truong -&gt; lo passwordHash;
//        populate('notes.author') no loi vi sai ref: 'Users'
app.get('/api/bookings', async (req, res) =&gt; {
  const bookings = await Booking.find()
    .populate('room')
    .populate('borrower');
  res.json(bookings);
});

// Endpoint thu populate notes.author (se no MissingSchemaError vi BUG C2)
app.get('/api/bookings/with-notes', async (req, res) =&gt; {
  const bookings = await Booking.find()
    .populate('room', 'code name')
    .populate('borrower', 'name studentCode email')
    .populate('notes.author', 'name studentCode');
  res.json(bookings);
});

// BUG B: error handler luon tra 500 cho ca CastError, ValidationError va loi trung unique 11000
app.use((err, req, res, next) =&gt; {
  res.status(500).json({ error: err.message });
});

async function start() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab3';
  const port = Number(process.env.PORT || 9999);
  await mongoose.connect(uri);
  await Promise.all([User.init(), Room.init(), Booking.init()]);
  app.listen(port, '127.0.0.1', () =&gt; {
    console.log(&#96;LabFlow starter listening on port &#36;{port}&#96;);
  });
}

start().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

npm install express mongoose mongodb   # package.json above has no dependency list, so reinstall them</code></pre>



<p>Create the starter files below (keeping the intentional bugs so you can reproduce and diagnose them in Task 4):</p>
<pre><code class="language-javascript"><span class="tok-comment">// models/User.js (starter — contains intentional BUG C1: missing select: false)</span>
const mongoose = require(&#39;mongoose&#39;);
const userSchema = new mongoose.Schema(
  {
    studentCode: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    <span class="tok-comment">// BUG C1: passwordHash is exposed by default on find/populate</span>
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);
module.exports = mongoose.model(&#39;User&#39;, userSchema);

<span class="tok-comment">// models/Room.js (starter)</span>
const mongoose = require(&#39;mongoose&#39;);
const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    building: { type: String, required: true, enum: [&#39;Alpha&#39;, &#39;Beta&#39;, &#39;Delta&#39;] },
    seats: { type: Number, required: true, min: [1, &#39;seats must be &gt;= 1&#39;], max: 120 },
    equipment: { type: [String], default: [] },
    status: { type: String, enum: [&#39;AVAILABLE&#39;, &#39;MAINTENANCE&#39;], default: &#39;AVAILABLE&#39; },
  },
  { timestamps: true }
);
module.exports = mongoose.model(&#39;Room&#39;, roomSchema);

<span class="tok-comment">// seed.js (resets collections and inserts 2 users, 3 rooms, 1 booking)</span>
const mongoose = require(&#39;mongoose&#39;);
const User = require(&#39;./models/User&#39;);
const Room = require(&#39;./models/Room&#39;);
const Booking = require(&#39;./models/Booking&#39;);
async function seed() {
  const uri = process.env.MONGODB_URI || &#39;mongodb://127.0.0.1:27017/labflow_lab3&#39;;
  await mongoose.connect(uri);
  try {
    await Promise.all([Booking.deleteMany({}), Room.deleteMany({}), User.deleteMany({})]);
    const [cuong, an] = await User.create([
      { studentCode: &#39;SE180101&#39;, name: &#39;Nguyen Minh Cuong&#39;, email: &#39;cuongnm@fpt.edu.vn&#39;, passwordHash: &#39;$demo_hash_only_chuong5_moi_bam_1&#39; },
      { studentCode: &#39;SE180205&#39;, name: &#39;Tran Bao An&#39;, email: &#39;antb@fpt.edu.vn&#39;, passwordHash: &#39;$demo_hash_only_chuong5_moi_bam_2&#39; },
    ]);
    const rooms = await Room.create([
      { code: &#39;AL-301&#39;, name: &#39;AI &amp; Embedded Lab&#39;, building: &#39;Alpha&#39;, seats: 36, equipment: [&#39;Projector&#39;, &#39;AC&#39;, &#39;Oscilloscope&#39;] },
      { code: &#39;BE-204&#39;, name: &#39;Web Backend Studio&#39;, building: &#39;Beta&#39;, seats: 40, equipment: [&#39;Projector&#39;, &#39;Whiteboard&#39;] },
      { code: &#39;DE-102&#39;, name: &#39;AI Vision Lab&#39;, building: &#39;Delta&#39;, seats: 24, equipment: [&#39;GPU Workstation&#39;, &#39;Camera Kit&#39;] },
    ]);
    await Booking.create({
      room: rooms[0]._id, borrower: cuong._id, purpose: &#39;On thi PE SDN302&#39;, slot: &#39;S2&#39;, date: &#39;2026-12-10&#39;,
      notes: [{ text: &#39;Can them 2 day HDMI&#39;, author: an._id }],
    });
    console.log(&#96;Seeded: 2 users, &#36;{rooms.length} rooms, 1 booking&#96;);
  } finally { await mongoose.disconnect(); }
}
seed().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// models/Booking.js (starter — contains intentional BUG C2)</span>
const mongoose = require(&#39;mongoose&#39;);

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    <span class="tok-comment">// BUG C2: misspelled model name (&#39;Users&#39; instead of &#39;User&#39;)</span>
    author: { type: mongoose.Schema.Types.ObjectId, ref: &#39;Users&#39;, required: true },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: &#39;Room&#39;, required: true },
    borrower: { type: mongoose.Schema.Types.ObjectId, ref: &#39;User&#39;, required: true },
    purpose: { type: String, required: true, trim: true },
    slot: { type: String, required: true, enum: [&#39;S1&#39;, &#39;S2&#39;, &#39;S3&#39;, &#39;S4&#39;] },
    date: { type: String, required: true },
    notes: { type: [noteSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model(&#39;Booking&#39;, bookingSchema);

<span class="tok-comment">// server.js (starter — contains intentional BUG A, BUG B, BUG C + TODOs)</span>
const express = require(&#39;express&#39;);
const mongoose = require(&#39;mongoose&#39;);
const User = require(&#39;./models/User&#39;);
const Room = require(&#39;./models/Room&#39;);
const Booking = require(&#39;./models/Booking&#39;);

const app = express();
app.use(express.json());

<span class="tok-comment">// TODO (Task 5): add building, minSeats, q (regex) filters and page/limit pagination</span>
app.get(&#39;/api/rooms&#39;, async (req, res) =&gt; {
  const rooms = await Room.find().sort({ code: 1 });
  res.json(rooms);
});

app.post(&#39;/api/rooms&#39;, async (req, res) =&gt; {
  const room = await Room.create(req.body);
  res.status(201).json(room);
});

app.get(&#39;/api/rooms/:id&#39;, async (req, res) =&gt; {
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ error: &#39;Room not found&#39; });
  res.json(room);
});

<span class="tok-comment">// BUG A: missing runValidators: true and returnDocument: &#39;after&#39;</span>
app.patch(&#39;/api/rooms/:id&#39;, async (req, res) =&gt; {
  const updated = await Room.findByIdAndUpdate(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: &#39;Room not found&#39; });
  res.json(updated);
});

<span class="tok-comment">// TODO (Task 5): add DELETE /api/rooms/:id</span>

<span class="tok-comment">// BUG C1: populate(&#39;borrower&#39;) without field projection leaks passwordHash</span>
app.get(&#39;/api/bookings&#39;, async (req, res) =&gt; {
  const bookings = await Booking.find().populate(&#39;room&#39;).populate(&#39;borrower&#39;);
  res.json(bookings);
});

<span class="tok-comment">// BUG C2 demo route: explodes with MissingSchemaError because ref is &#39;Users&#39;</span>
app.get(&#39;/api/bookings/with-notes&#39;, async (req, res) =&gt; {
  const bookings = await Booking.find()
    .populate(&#39;room&#39;, &#39;code name&#39;)
    .populate(&#39;borrower&#39;, &#39;name studentCode email&#39;)
    .populate(&#39;notes.author&#39;, &#39;name studentCode&#39;);
  res.json(bookings);
});

<span class="tok-comment">// BUG B: blindly returns 500 for CastError, ValidationError, and unique 11000</span>
app.use((err, req, res, next) =&gt; {
  res.status(500).json({ error: err.message });
});

async function start() {
  const uri = process.env.MONGODB_URI || &#39;mongodb://127.0.0.1:27017/labflow_lab3&#39;;
  const port = Number(process.env.PORT || 9999);
  await mongoose.connect(uri);
  await Promise.all([User.init(), Room.init(), Booking.init()]);
  app.listen(port, &#39;127.0.0.1&#39;, () =&gt; console.log(&#96;LabFlow starter listening on port &#36;{port}&#96;));
}
start().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<div class="callout warn"><p><strong>Express 5 vs Express 4 note:</strong> This course runs <strong>Express 5.3.0</strong>, where an error thrown inside an <code>async</code> route handler automatically forwards to the 4-argument error handler. If your classroom uses Express 4 (e.g. from Express Generator), wrap each <code>async</code> handler in <code>try { ... } catch (err) { next(err); }</code> — otherwise rejected promises hang the request! Also note <code>await Promise.all([User.init(), Room.init(), Booking.init()])</code>: it waits for MongoDB to finish building <code>unique</code> indexes before accepting traffic, preventing race conditions on fresh databases.</p></div>

<h3>🛠 Tasks</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">mongosh CRUD</span><span class="lz-d">Insert rooms, filter with <code>$gte</code>, witness <code>replaceOne</code> vs <code>$set</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Node Driver</span><span class="lz-d">Use <code>MongoClient</code> for regex, <code>skip/limit</code>, and <code>$lookup</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Mongoose Models</span><span class="lz-d">Design <code>User</code>, <code>Room</code>, <code>Booking</code> with validation and <code>ref</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Bug Hunt (3 bugs)</span><span class="lz-d">Reproduce &amp; fix update bypass, 500 crashes, and secret leak.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Full CRUD &amp; Populate</span><span class="lz-d">Add filters, delete route, multi-level populate, dangling test.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Verify &amp; PE Check</span><span class="lz-d">Run 10 automated checks and clean the folder for PE hand-in.</span></div>
</div>

<h4>Task 1 — Master <code>mongosh</code> CRUD and see the <code>replaceOne</code> vs <code>$set</code> trap first-hand</h4>
<p><strong>Why this step:</strong> Before letting Mongoose hide database details, you need to see how MongoDB actually stores documents and executes updates (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-3-2-nosql-mongodb">Slot 3.2</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-1-mongodb-crud">Deep-dive 3.1</a>). Notice how <code>equipment</code> is embedded directly inside each room document because it is a small, bounded list always read with the room.</p>
<p>Open <code>mongosh mongodb://127.0.0.1:27017/labflow_lab3</code> (or <code>docker exec -it sdn-mongo mongosh labflow_lab3</code>) and run these 9 statements in order (starting with <code>db.rooms.drop()</code> so re-running Task 1 always begins from a clean collection):</p>
<pre><code class="language-javascript">db.rooms.drop()
db.rooms.insertMany([
  { code: &quot;AL-301&quot;, name: &quot;AI &amp; Embedded Lab&quot;, building: &quot;Alpha&quot;, seats: 36, equipment: [&quot;Projector&quot;, &quot;AC&quot;] },
  { code: &quot;BE-204&quot;, name: &quot;Web Backend Studio&quot;, building: &quot;Beta&quot;, seats: 40, equipment: [&quot;Projector&quot;, &quot;Whiteboard&quot;] },
  { code: &quot;DE-102&quot;, name: &quot;AI Vision Lab&quot;, building: &quot;Delta&quot;, seats: 24, equipment: [&quot;GPU Workstation&quot;] },
  { code: &quot;TEMP-01&quot;, name: &quot;Draft Room&quot;, building: &quot;Beta&quot;, seats: 18, equipment: [&quot;Fan&quot;] }
])
db.rooms.find({ seats: { $gte: 30 } }, { _id: 0, code: 1, seats: 1, equipment: 1 }).sort({ code: 1 })
db.rooms.updateOne({ code: &quot;AL-301&quot; }, { $set: { seats: 45 } })
db.rooms.findOne({ code: &quot;AL-301&quot; }, { _id: 0, code: 1, seats: 1, equipment: 1 })
db.rooms.replaceOne({ code: &quot;TEMP-01&quot; }, { code: &quot;TEMP-01&quot;, name: &quot;Replaced Only&quot; })
db.rooms.findOne({ code: &quot;TEMP-01&quot; }, { _id: 0 })
db.rooms.deleteOne({ code: &quot;TEMP-01&quot; })
db.rooms.countDocuments()</code></pre>

<p><strong>Expected output</strong> (real MongoDB 7.0.48 run; your <code>ObjectId</code> hex strings will differ, and <code>db.rooms.drop()</code> returns <code>true</code> — or <code>false</code> on older shells when the collection does not exist yet):</p>
<div class="out">labflow_lab3&gt; db.rooms.drop()
true
labflow_lab3&gt; db.rooms.insertMany([
      { code: &quot;AL-301&quot;, name: &quot;AI &amp; Embedded Lab&quot;, building: &quot;Alpha&quot;, seats: 36, equipment: [&quot;Projector&quot;, &quot;AC&quot;] },
      { code: &quot;BE-204&quot;, name: &quot;Web Backend Studio&quot;, building: &quot;Beta&quot;, seats: 40, equipment: [&quot;Projector&quot;, &quot;Whiteboard&quot;] },
      { code: &quot;DE-102&quot;, name: &quot;AI Vision Lab&quot;, building: &quot;Delta&quot;, seats: 24, equipment: [&quot;GPU Workstation&quot;] },
      { code: &quot;TEMP-01&quot;, name: &quot;Draft Room&quot;, building: &quot;Beta&quot;, seats: 18, equipment: [&quot;Fan&quot;] }
    ])
{
  acknowledged: true,
  insertedIds: {
    &#39;0&#39;: ObjectId(&#39;&lt;id&gt;&#39;),
    &#39;1&#39;: ObjectId(&#39;&lt;id&gt;&#39;),
    &#39;2&#39;: ObjectId(&#39;&lt;id&gt;&#39;),
    &#39;3&#39;: ObjectId(&#39;&lt;id&gt;&#39;)
  }
}
labflow_lab3&gt; db.rooms.find({ seats: { $gte: 30 } }, { _id: 0, code: 1, seats: 1, equipment: 1 }).sort({ code: 1 })
[
  { code: &#39;AL-301&#39;, seats: 36, equipment: [ &#39;Projector&#39;, &#39;AC&#39; ] },
  { code: &#39;BE-204&#39;, seats: 40, equipment: [ &#39;Projector&#39;, &#39;Whiteboard&#39; ] }
]
labflow_lab3&gt; db.rooms.updateOne({ code: &quot;AL-301&quot; }, { $set: { seats: 45 } })
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}
labflow_lab3&gt; db.rooms.findOne({ code: &quot;AL-301&quot; }, { _id: 0, code: 1, seats: 1, equipment: 1 })
{ code: &#39;AL-301&#39;, seats: 45, equipment: [ &#39;Projector&#39;, &#39;AC&#39; ] }
labflow_lab3&gt; db.rooms.replaceOne({ code: &quot;TEMP-01&quot; }, { code: &quot;TEMP-01&quot;, name: &quot;Replaced Only&quot; })
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}
labflow_lab3&gt; db.rooms.findOne({ code: &quot;TEMP-01&quot; }, { _id: 0 })
{ code: &#39;TEMP-01&#39;, name: &#39;Replaced Only&#39; }
labflow_lab3&gt; db.rooms.deleteOne({ code: &quot;TEMP-01&quot; })
{ acknowledged: true, deletedCount: 1 }
labflow_lab3&gt; db.rooms.countDocuments()
3</div>
<p>Look closely at <code>TEMP-01</code> after <code>replaceOne</code>: <code>building</code>, <code>seats</code>, and <code>equipment</code> are completely gone because <code>replaceOne</code> overwrites the entire document. Meanwhile, <code>AL-301</code> kept its <code>equipment</code> array untouched because <code>updateOne</code> used <code>$set</code>.</p>
<p><strong>Done when:</strong> <code>AL-301</code> has <code>seats: 45</code> with <code>equipment</code> intact, <code>TEMP-01</code> showed only <code>{ code, name }</code> after <code>replaceOne</code> before deletion, and <code>db.rooms.countDocuments()</code> returns <code>3</code>. <em>Data hand-off:</em> <strong>Task 2 builds directly on the 3 rooms left by Task 1</strong> (including <code>AL-301</code> at <code>seats: 45</code>); do not run <code>node seed.js</code> between Task 1 and Task 2 — if you ever run <code>seed.js</code> first, redo Task 1 starting with <code>db.rooms.drop()</code>.</p>

<h4>Task 2 — Query MongoDB with the official Node driver: regex, pagination, and <code>$lookup</code></h4>
<p><strong>Why this step:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-3-3-node-mongodb">Slot 3.3</a> tests the raw <code>mongodb</code> driver directly — <code>MongoClient</code>, cursors (<code>.toArray()</code>), case-insensitive regex, <code>skip/limit</code> pagination, and left outer join via <code>$lookup</code>. Many students forget <code>await</code> or forget to close the client in <code>finally</code>.</p>
<p><strong>Prerequisite:</strong> Task 2 uses the <code>rooms</code> collection left by Task 1 (<code>AL-301</code> with <code>seats: 45</code>, <code>BE-204</code>, <code>DE-102</code>); if you ran <code>node seed.js</code> in between, redo Task 1 first so the expected seat count and page-2 items match. In <code>mongosh</code>, insert one extra room (<code>AL-405</code>) and reset + insert 3 raw bookings (including an orphan booking pointing to nonexistent room <code>ZZ-404</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Run inside mongosh labflow_lab3 right after Task 1, before running driver-report.js</span>
db.rooms.insertOne({ code: &quot;AL-405&quot;, name: &quot;IoT Prototyping Room&quot;, building: &quot;Alpha&quot;, seats: 30, equipment: [&quot;Projector&quot;] });
db.bookings_raw.drop();
db.bookings_raw.insertMany([
  { studentCode: &quot;SE180101&quot;, roomCode: &quot;AL-301&quot;, slot: &quot;S2&quot; },
  { studentCode: &quot;SE180205&quot;, roomCode: &quot;DE-102&quot;, slot: &quot;S3&quot; },
  { studentCode: &quot;SE180999&quot;, roomCode: &quot;ZZ-404&quot;, slot: &quot;S1&quot; }
]);</code></pre>
<p>Now complete the three <code>TODO</code> sections in <code>driver-report.js</code> and run <code>node --env-file=.env driver-report.js</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// driver-report.js (starter skeleton)</span>
const { MongoClient } = require(&#39;mongodb&#39;);
const uri = process.env.MONGODB_URI || &#39;mongodb://127.0.0.1:27017/labflow_lab3&#39;;

async function main() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db();
    <span class="tok-comment">// TODO 2.1: find rooms matching /ai/i, project { _id: 0, code: 1, name: 1, seats: 1 }</span>
    <span class="tok-comment">// TODO 2.2: sort by code: 1, paginate page=2, size=2 with skip + limit</span>
    <span class="tok-comment">// TODO 2.3: aggregate bookings_raw with $lookup -&gt; rooms (roomCode = code)</span>
  } finally {
    await client.close();
  }
}
main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<ol>
<li>Find rooms whose <code>name</code> matches <code>/ai/i</code>, projecting <code>{ _id: 0, code: 1, name: 1, seats: 1 }</code> and sorting by <code>code: 1</code>.</li>
<li>Paginate all rooms sorted by <code>code: 1</code> with <code>page = 2, size = 2</code> using <code>.skip((page - 1) * size).limit(size).toArray()</code>.</li>
<li>Run <code>bookingsRaw.aggregate(...)</code> with <code>$lookup</code> joining <code>from: &#39;rooms&#39;</code>, <code>localField: &#39;roomCode&#39;</code>, <code>foreignField: &#39;code&#39;</code>, <code>as: &#39;roomInfo&#39;</code>, then project <code>studentCode</code>, <code>roomCode</code>, <code>slot</code>, and <code>roomName</code> (defaulting to <code>null</code> when unmatched).</li>
</ol>

<p><strong>Expected output:</strong></p>
<div class="out">=== 1. Regex /ai/i ===
[
  {
    &quot;code&quot;: &quot;AL-301&quot;,
    &quot;name&quot;: &quot;AI &amp; Embedded Lab&quot;,
    &quot;seats&quot;: 45
  },
  {
    &quot;code&quot;: &quot;DE-102&quot;,
    &quot;name&quot;: &quot;AI Vision Lab&quot;,
    &quot;seats&quot;: 24
  }
]

=== 2. Pagination (page=2, size=2) ===
[
  {
    &quot;code&quot;: &quot;BE-204&quot;,
    &quot;name&quot;: &quot;Web Backend Studio&quot;,
    &quot;seats&quot;: 40
  },
  {
    &quot;code&quot;: &quot;DE-102&quot;,
    &quot;name&quot;: &quot;AI Vision Lab&quot;,
    &quot;seats&quot;: 24
  }
]

=== 3. $lookup bookings_raw -&gt; rooms ===
[
  {
    &quot;studentCode&quot;: &quot;SE180101&quot;,
    &quot;roomCode&quot;: &quot;AL-301&quot;,
    &quot;slot&quot;: &quot;S2&quot;,
    &quot;roomName&quot;: &quot;AI &amp; Embedded Lab&quot;
  },
  {
    &quot;studentCode&quot;: &quot;SE180205&quot;,
    &quot;roomCode&quot;: &quot;DE-102&quot;,
    &quot;slot&quot;: &quot;S3&quot;,
    &quot;roomName&quot;: &quot;AI Vision Lab&quot;
  },
  {
    &quot;studentCode&quot;: &quot;SE180999&quot;,
    &quot;roomCode&quot;: &quot;ZZ-404&quot;,
    &quot;slot&quot;: &quot;S1&quot;,
    &quot;roomName&quot;: null
  }
]</div>
<p><strong>Done when:</strong> Regex returns both AI labs (case-insensitive), page 2 skips <code>AL-301</code> and <code>AL-405</code> to return <code>BE-204</code> and <code>DE-102</code>, <code>$lookup</code> keeps <code>SE180999</code> with <code>"roomName": null</code> (proving left outer join), and the process exits cleanly because <code>client.close()</code> ran in <code>finally</code>.</p>

<h4>Task 3 — Design Mongoose 9 Schemas &amp; Models (<code>User</code>, <code>Room</code>, <code>Booking</code>)</h4>
<p><strong>Why this step:</strong> Every SDN302 PE requires clean Mongoose schemas with validation and references (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-4-1-mongoose">Slot 4.1</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-5-1-population">Slot 5.1</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-2-mongoose">Deep-dive 3.2</a>). Here you decide what to embed (<code>equipment</code> array on <code>Room</code>, small <code>notes</code> array on <code>Booking</code>) and what to reference (<code>room</code> → <code>&#39;Room&#39;</code>, <code>borrower</code> → <code>&#39;User&#39;</code>, <code>notes.author</code> → <code>&#39;User&#39;</code>).</p>
<p>Review and verify the schema structure and field constraints across your three starter model files under <code>models/</code>. <strong>Important:</strong> in Task 3 you only design and check the fields, types, validators, and embedding vs referencing boundaries — do <strong>not</strong> add <code>select: false</code> on <code>User.passwordHash</code> and do <strong>not</strong> fix the <code>ref: &#39;Users&#39;</code> typo in <code>Booking</code> yet, so you can reproduce Bugs C1 and C2 live in Task 4 and fix them there:</p>
<pre><code class="language-javascript"><span class="tok-comment">// models/User.js — verify these fields (leave passwordHash without select: false until Task 4)</span>
<span class="tok-comment">// - studentCode: String, required, unique, trim</span>
<span class="tok-comment">// - name:        String, required, trim</span>
<span class="tok-comment">// - email:       String, required, unique, lowercase, trim</span>
<span class="tok-comment">// - passwordHash: String, required   &lt;-- will add select: false in Task 4 after reproducing Bug C1</span>

<span class="tok-comment">// models/Room.js — verify these fields</span>
<span class="tok-comment">// - code:      String, required, unique, uppercase, trim</span>
<span class="tok-comment">// - name:      String, required, trim</span>
<span class="tok-comment">// - building:  String, required, enum: [&#39;Alpha&#39;, &#39;Beta&#39;, &#39;Delta&#39;]</span>
<span class="tok-comment">// - seats:     Number, required, min: [1, &#39;seats must be &gt;= 1&#39;], max: 120</span>
<span class="tok-comment">// - equipment: [String], default: []</span>
<span class="tok-comment">// - status:    String, enum: [&#39;AVAILABLE&#39;, &#39;MAINTENANCE&#39;], default: &#39;AVAILABLE&#39;</span>

<span class="tok-comment">// models/Booking.js — embedded note subdocument + references</span>
<span class="tok-comment">// - room:     ObjectId, ref: &#39;Room&#39;, required</span>
<span class="tok-comment">// - borrower: ObjectId, ref: &#39;User&#39;, required</span>
<span class="tok-comment">// - slot:     String, required, enum: [&#39;S1&#39;, &#39;S2&#39;, &#39;S3&#39;, &#39;S4&#39;]</span>
<span class="tok-comment">// - notes:    [{ text: String (required), author: ObjectId }]  &lt;-- keep ref: &#39;Users&#39; for Task 4 Bug C2, then fix to &#39;User&#39;</span></code></pre>
<p><strong>Done when:</strong> All three models match the field types/validators above, enable <code>{ timestamps: true }</code>, register singular PascalCase names (<code>&#39;User&#39;</code>, <code>&#39;Room&#39;</code>, <code>&#39;Booking&#39;</code> — Mongoose automatically maps them to collections <code>users</code>, <code>rooms</code>, <code>bookings</code>), embed <code>equipment</code> and <code>notes</code> while referencing <code>room</code> and <code>borrower</code>, and still keep the two intentional starter bugs (<code>select: false</code> omitted, <code>notes.author</code> ref <code>&#39;Users&#39;</code>) ready for Task 4.</p>

<h4>Task 4 — Bug Hunt: Reproduce and fix 3 real Mongoose bugs in the starter server</h4>
<p><strong>Why this step:</strong> Debugging broken code is what you spend half your time doing on the job and in the final 25 minutes of an exam. Before fixing anything, start the <em>broken</em> starter app (<code>node seed.js</code> then <code>node server.js</code>) and fire these requests to watch Bugs A, B1, B2, C1, and C2 happen live:</p>
<pre><code class="language-bash"><span class="tok-comment"># Replace &lt;ROOM_ID&gt; with the actual _id of AL-301 returned by GET /api/rooms</span>
curl -s http://127.0.0.1:9999/api/rooms

<span class="tok-comment"># 1. Trigger Bug A: negative seats accepted and old document returned!</span>
curl -i -X PATCH http://127.0.0.1:9999/api/rooms/&lt;ROOM_ID&gt; -H &quot;Content-Type: application/json&quot; -d &#39;{&quot;seats&quot;:-5}&#39;
curl -s http://127.0.0.1:9999/api/rooms/&lt;ROOM_ID&gt;

<span class="tok-comment"># 2. Trigger Bug B1 (invalid ObjectId -&gt; 500 CastError) and Bug B2 (duplicate code AL-301 -&gt; 500 E11000)</span>
curl -i http://127.0.0.1:9999/api/rooms/abc-khong-hop-le
curl -i -X POST http://127.0.0.1:9999/api/rooms -H &quot;Content-Type: application/json&quot; -d &#39;{&quot;code&quot;:&quot;AL-301&quot;,&quot;name&quot;:&quot;Duplicate Lab&quot;,&quot;building&quot;:&quot;Alpha&quot;,&quot;seats&quot;:20}&#39;

<span class="tok-comment"># 3. Trigger Bug C1 (leaked passwordHash) and Bug C2 (MissingSchemaError)</span>
curl -s http://127.0.0.1:9999/api/bookings
curl -i http://127.0.0.1:9999/api/bookings/with-notes</code></pre>

<p><strong>Expected output on the BROKEN starter code</strong> (captured from running <code>chay/sdn302-lab-3/khoi-dau/chay-loi.mjs</code> after <code>node seed.js</code>):</p>
<div class="out">=== BUG A: PATCH /api/rooms/&lt;id&gt; {&quot;seats&quot;: -5} ===
PATCH status: 200
PATCH response seats (OLD value): 36
GET after PATCH seats (SAVED IN DB!): -5

=== BUG B1: GET /api/rooms/abc-khong-hop-le ===
status: 500
body: {&quot;error&quot;:&quot;Cast to ObjectId failed for value &#92;&quot;abc-khong-hop-le&#92;&quot; (type string) at path &#92;&quot;_id&#92;&quot; for model &#92;&quot;Room&#92;&quot;&quot;}

=== BUG B2: POST /api/rooms (duplicate code AL-301) ===
status: 500
body: {&quot;error&quot;:&quot;E11000 duplicate key error collection: labflow_lab3.rooms index: code_1 dup key: { code: &#92;&quot;AL-301&#92;&quot; }&quot;}

=== BUG C1: GET /api/bookings (leaks passwordHash) ===
status: 200
borrower keys: _id, studentCode, name, email, passwordHash, createdAt, updatedAt, __v
borrower.passwordHash: $demo_hash_only_chuong5_moi_bam_1

=== BUG C2: GET /api/bookings/with-notes (wrong ref) ===
status: 500
body: {&quot;error&quot;:&quot;Schema hasn&#39;t been registered for model &#92;&quot;Users&#92;&quot;.&#92;nUse mongoose.model(name, schema)&quot;}</div>

<div class="callout warn"><p><strong>Pause &amp; self-diagnose from the log before touching code:</strong></p><ul><li><strong>Bug A:</strong> Why did <code>PATCH</code> return <code>200</code> with the <em>old</em> seat count (<code>36</code>) while MongoDB actually saved <code>-5</code> — even though <code>models/Room.js</code> already defines <code>min: [1, ...]</code>? (Trace the two default behaviors of <code>findByIdAndUpdate</code>.)</li><li><strong>Bug B1 &amp; B2:</strong> Compare the two <code>500</code> error messages above. Why does checking only <code>err.name === &#39;ValidationError&#39;</code> catch <em>neither</em> an invalid ObjectId nor a duplicate <code>unique: true</code> code?</li><li><strong>Bug C2:</strong> Read <code>Schema hasn&#39;t been registered for model &quot;Users&quot;</code> — which exact file registered the model name, and which file misspelled <code>ref</code>?</li></ul></div>

<p>Now diagnose and fix all three bugs:</p>
<ol>
<li><strong>Fix Bug A:</strong> In <code>PATCH /api/rooms/:id</code>, pass <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code> to <code>Room.findByIdAndUpdate(...)</code>. (On Mongoose 9.11.4, using <code>{ new: true }</code> emits a deprecation warning; <code>returnDocument: &#39;after&#39;</code> is the clean Mongoose 9 option.)</li>
<li><strong>Fix Bug B:</strong> Upgrade the 4-argument error handler to inspect <code>err.name === &#39;CastError&#39;</code> → <code>400</code>, <code>err.name === &#39;ValidationError&#39;</code> → <code>400</code> with <code>details</code>, and <code>err.code === 11000</code> (MongoDB duplicate key on <code>unique: true</code> index) → <code>409 Conflict</code>.</li>
<li><strong>Fix Bug C1 &amp; C2:</strong> Add <code>select: false</code> to <code>passwordHash</code> in <code>models/User.js</code>, change <code>ref: &#39;Users&#39;</code> to <code>ref: &#39;User&#39;</code> in <code>models/Booking.js</code>, and explicitly project safe fields in <code>GET /api/bookings</code>: <code>.populate(&#39;room&#39;, &#39;code name building seats&#39;).populate(&#39;borrower&#39;, &#39;name studentCode email&#39;).populate(&#39;notes.author&#39;, &#39;name studentCode&#39;)</code>.</li>
</ol>
<p><strong>Done when:</strong> Re-running the requests above gives <code>400</code> for <code>seats: -5</code>, <code>400</code> for <code>abc-khong-hop-le</code>, <code>409</code> (<code>Duplicate value for code</code>) for duplicate <code>POST /api/rooms</code> with <code>code: &quot;AL-301&quot;</code>, <code>200</code> on <code>GET /api/bookings</code> with populated <code>room</code> + <code>borrower</code> + <code>notes[0].author</code>, and zero <code>passwordHash</code> anywhere in the response.</p>

<h4>Task 5 — Complete Room CRUD (filter, regex, pagination, delete) &amp; verify dangling references</h4>
<p><strong>Why this step:</strong> Combines every Mongoose CRUD and population pattern you will be graded on in PE (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-2-mongoose">Deep-dive 3.2</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-5-1-population">Slot 5.1</a>).</p>
<p>Upgrade <code>server.js</code> with:</p>
<ul>
<li><code>GET /api/rooms</code> supporting <code>?building=Alpha&amp;minSeats=20&amp;q=ai&amp;page=1&amp;limit=2</code>. Escape regex metacharacters on <code>req.query.q</code> with <code>String(req.query.q).replace(/[.*+?^&#36;{}()|[&#92;]&#92;&#92;]/g, &#39;&#92;&#92;$&amp;&#39;)</code> before building <code>{ $regex: safe, $options: &#39;i&#39; }</code> (prevents malformed regex crashes like <code>?q=[</code> and ReDoS attacks), and return <code>{ page, limit, total, items }</code>.</li>
<li><code>DELETE /api/rooms/:id</code> returning <code>200</code> with <code>{ deleted: true, code: deleted.code }</code> or <code>404</code> if missing.</li>
<li><code>POST /api/bookings</code> verifying both referenced <code>room</code> and <code>borrower</code> exist (returning <code>404</code> if either does not) before creating and returning the populated booking with status <code>201</code>.</li>
</ul>
<p>Re-seed (<code>node seed.js</code>), restart <code>node server.js</code>, and inspect <code>GET /api/rooms</code> (including a special-character query <code>?q=%5B</code> for <code>[</code>) and <code>GET /api/bookings</code> — then delete room <code>AL-301</code> and call <code>GET /api/bookings</code> again to see a <strong>dangling reference</strong> (<code>room: null</code>):</p>
<pre><code class="language-bash">curl -s &quot;http://127.0.0.1:9999/api/rooms?q=ai&amp;minSeats=20&amp;page=1&amp;limit=2&quot;
curl -i &quot;http://127.0.0.1:9999/api/rooms?q=%5B&quot;
curl -s http://127.0.0.1:9999/api/bookings</code></pre>

<p><strong>Expected output of <code>GET /api/bookings</code></strong> (note: <code>_id</code> and timestamps are masked as <code>&lt;id&gt;</code>/<code>&lt;iso-time&gt;</code>, and Mongoose&#39;s internal version key <code>&quot;__v&quot;: 0</code> is omitted for brevity — seeing <code>&quot;__v&quot;: 0</code> on bookings, rooms, or users on your machine is completely normal):</p>
<div class="out">[
  {
    &quot;_id&quot;: &quot;&lt;id&gt;&quot;,
    &quot;room&quot;: {
      &quot;_id&quot;: &quot;&lt;id&gt;&quot;,
      &quot;code&quot;: &quot;AL-301&quot;,
      &quot;name&quot;: &quot;AI &amp; Embedded Lab&quot;,
      &quot;building&quot;: &quot;Alpha&quot;,
      &quot;seats&quot;: 36
    },
    &quot;borrower&quot;: {
      &quot;_id&quot;: &quot;&lt;id&gt;&quot;,
      &quot;studentCode&quot;: &quot;SE180101&quot;,
      &quot;name&quot;: &quot;Nguyen Minh Cuong&quot;,
      &quot;email&quot;: &quot;cuongnm@fpt.edu.vn&quot;
    },
    &quot;purpose&quot;: &quot;On thi PE SDN302&quot;,
    &quot;slot&quot;: &quot;S2&quot;,
    &quot;date&quot;: &quot;2026-12-10&quot;,
    &quot;notes&quot;: [
      {
        &quot;text&quot;: &quot;Can them 2 day HDMI&quot;,
        &quot;author&quot;: {
          &quot;_id&quot;: &quot;&lt;id&gt;&quot;,
          &quot;studentCode&quot;: &quot;SE180205&quot;,
          &quot;name&quot;: &quot;Tran Bao An&quot;
        }
      }
    ],
    &quot;createdAt&quot;: &quot;&lt;iso-time&gt;&quot;,
    &quot;updatedAt&quot;: &quot;&lt;iso-time&gt;&quot;
  }
]</div>
<p><strong>Done when:</strong> <code>GET /api/rooms?q=%5B</code> returns <code>200</code> (with <code>total: 0</code>, not <code>500</code>), <code>GET /api/bookings</code> returns populated <code>room</code>, <code>borrower</code>, and <code>notes[0].author</code> with zero <code>passwordHash</code> fields, and deleting <code>AL-301</code> turns <code>booking.room</code> into <code>null</code> without crashing the endpoint. <strong>Before moving to Task 6:</strong> run <code>node seed.js</code> again to restore <code>AL-301</code> (no need to restart <code>server.js</code>).</p>

<h4>Task 6 — Run automated verification (<code>verify.mjs</code>) and check PE submission hygiene</h4>
<p><strong>Why this step:</strong> In the 85-minute SDN302 PE (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-7-1-exam-question-bank">Lesson 7.1</a>), testing every edge case by hand wastes precious minutes and misses silent bugs, and submitting <code>node_modules/</code> or <code>.env</code> can cost you a 0. Build a repeatable Node <code>fetch</code> script and practise clean hand-in discipline.</p>
<p>Create <code>verify.mjs</code>, run <code>node seed.js</code>, start <code>node server.js</code> in one terminal, and run <code>node verify.mjs</code> in a second terminal:</p>
<div class="callout warn"><p><strong>Re-running <code>verify.mjs</code>:</strong> Because <code>verify.mjs</code> writes real changes to MongoDB (step 1 creates <code>AL-405</code> and step 10 deletes <code>AL-301</code>), running it twice in a row will fail at step 1 with <code>409 Conflict</code> instead of <code>201</code>. <strong>Before every re-run of <code>node verify.mjs</code>, run <code>node seed.js</code> first</strong> — you do not need to restart <code>server.js</code>.</p></div>
<pre><code class="language-javascript"><span class="tok-comment">// verify.mjs — 10 automated checks against http://127.0.0.1:9999</span>
import assert from &#39;node:assert/strict&#39;;
const BASE = process.env.BASE_URL || &#39;http://127.0.0.1:9999&#39;;

async function req(method, urlPath, body) {
  const res = await fetch(&#96;&#36;{BASE}&#36;{urlPath}&#96;, {
    method,
    headers: body ? { &#39;Content-Type&#39;: &#39;application/json&#39; } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
}

async function run() {
  const created = await req(&#39;POST&#39;, &#39;/api/rooms&#39;, {
    code: &#39;al-405&#39;, name: &#39;IoT Prototyping Room&#39;, building: &#39;Alpha&#39;, seats: 30,
    equipment: [&#39;Soldering Kit&#39;, &#39;Projector&#39;],
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.code, &#39;AL-405&#39;);
  const newRoomId = created.data._id;
  console.log(&#96;[PASS] POST /api/rooms valid -&gt; &#36;{created.status} (code=&#36;{created.data.code}, seats=&#36;{created.data.seats})&#96;);

  const dup = await req(&#39;POST&#39;, &#39;/api/rooms&#39;, { code: &#39;AL-405&#39;, name: &#39;Duplicate Room&#39;, building: &#39;Alpha&#39;, seats: 20 });
  assert.equal(dup.status, 409);
  console.log(&#96;[PASS] POST /api/rooms duplicate code -&gt; &#36;{dup.status} &#36;{JSON.stringify(dup.data)}&#96;);

  const badCreate = await req(&#39;POST&#39;, &#39;/api/rooms&#39;, { code: &#39;XX-999&#39;, name: &#39;Broken Room&#39;, building: &#39;Gamma&#39;, seats: 0 });
  assert.equal(badCreate.status, 400);
  console.log(&#96;[PASS] POST /api/rooms invalid schema -&gt; &#36;{badCreate.status} (&#36;{badCreate.data.error})&#96;);

  const filtered = await req(&#39;GET&#39;, &#39;/api/rooms?q=ai&amp;minSeats=20&amp;page=1&amp;limit=2&#39;);
  assert.equal(filtered.status, 200);
  assert.equal(filtered.data.total, 2);
  console.log(&#96;[PASS] GET /api/rooms?q=ai&amp;minSeats=20 -&gt; &#36;{filtered.status} total=&#36;{filtered.data.total} codes=[&#36;{filtered.data.items.map((r) =&gt; r.code).join(&#39;, &#39;)}]&#96;);

  const badId = await req(&#39;GET&#39;, &#39;/api/rooms/abc-khong-hop-le&#39;);
  assert.equal(badId.status, 400);
  console.log(&#96;[PASS] GET /api/rooms/abc-khong-hop-le -&gt; &#36;{badId.status} &#36;{JSON.stringify(badId.data)}&#96;);

  const notFound = await req(&#39;GET&#39;, &#39;/api/rooms/670000000000000000000000&#39;);
  assert.equal(notFound.status, 404);
  console.log(&#96;[PASS] GET /api/rooms/6700...0000 -&gt; &#36;{notFound.status} &#36;{JSON.stringify(notFound.data)}&#96;);

  const badPatch = await req(&#39;PATCH&#39;, &#96;/api/rooms/&#36;{newRoomId}&#96;, { seats: -5 });
  assert.equal(badPatch.status, 400);
  console.log(&#96;[PASS] PATCH /api/rooms/&lt;id&gt; seats=-5 -&gt; &#36;{badPatch.status} (&#36;{badPatch.data.error})&#96;);

  const okPatch = await req(&#39;PATCH&#39;, &#96;/api/rooms/&#36;{newRoomId}&#96;, { seats: 48 });
  assert.equal(okPatch.status, 200);
  assert.equal(okPatch.data.seats, 48);
  console.log(&#96;[PASS] PATCH /api/rooms/&lt;id&gt; seats=48 -&gt; &#36;{okPatch.status} returned seats=&#36;{okPatch.data.seats}&#96;);

  const bookings = await req(&#39;GET&#39;, &#39;/api/bookings&#39;);
  const b0 = bookings.data[0];
  assert.equal(&#39;passwordHash&#39; in b0.borrower, false);
  assert.equal(b0.notes[0].author.studentCode, &#39;SE180205&#39;);
  console.log(&#96;[PASS] GET /api/bookings populate -&gt; room=&#36;{b0.room.code}, borrower=&#36;{b0.borrower.name}, noteAuthor=&#36;{b0.notes[0].author.name}, hasPasswordHash=&#36;{&#39;passwordHash&#39; in b0.borrower}&#96;);

  const del = await req(&#39;DELETE&#39;, &#96;/api/rooms/&#36;{b0.room._id}&#96;);
  assert.equal(del.status, 200);
  const afterDel = await req(&#39;GET&#39;, &#39;/api/bookings&#39;);
  assert.equal(afterDel.data[0].room, null);
  console.log(&#96;[PASS] DELETE AL-301 + GET /api/bookings -&gt; dangling room=&#36;{afterDel.data[0].room}&#96;);
  console.log(&#39;&#92;nALL 10 CHECKS PASSED&#39;);
}
run().catch((err) =&gt; { console.error(&#39;[FAIL]&#39;, err.message); process.exit(1); });</code></pre>

<p><strong>Expected output</strong> (if you also inspect the raw JSON from <code>GET /api/rooms</code> or <code>GET /api/bookings</code>, Mongoose includes <code>&quot;__v&quot;: 0</code> by default on documents):</p>
<div class="out">Seeded: 2 users, 3 rooms, 1 booking
[PASS] POST /api/rooms valid -&gt; 201 (code=AL-405, seats=30)
[PASS] POST /api/rooms duplicate code -&gt; 409 {&quot;error&quot;:&quot;Duplicate value for code&quot;}
[PASS] POST /api/rooms invalid schema -&gt; 400 (Validation failed)
[PASS] GET /api/rooms?q=ai&amp;minSeats=20 -&gt; 200 total=2 codes=[AL-301, DE-102]
[PASS] GET /api/rooms/abc-khong-hop-le -&gt; 400 {&quot;error&quot;:&quot;Invalid _id: abc-khong-hop-le&quot;}
[PASS] GET /api/rooms/6700...0000 -&gt; 404 {&quot;error&quot;:&quot;Room not found&quot;}
[PASS] PATCH /api/rooms/&lt;id&gt; seats=-5 -&gt; 400 (Validation failed)
[PASS] PATCH /api/rooms/&lt;id&gt; seats=48 -&gt; 200 returned seats=48
[PASS] GET /api/bookings populate -&gt; room=AL-301, borrower=Nguyen Minh Cuong, noteAuthor=Tran Bao An, hasPasswordHash=false
[PASS] DELETE AL-301 + GET /api/bookings -&gt; dangling room=null

ALL 10 CHECKS PASSED</div>
<p><strong>Done when:</strong> <code>node verify.mjs</code> prints <code>ALL 10 CHECKS PASSED</code>, and your zip/Git check confirms <code>node_modules/</code> and <code>.env</code> are NOT included while <code>.env.example</code> is present.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — assuming <code>findByIdAndUpdate</code> validates and returns the new document, or assuming <code>unique: true</code> is a validator.</strong> By default in Mongoose 9, <code>findByIdAndUpdate(id, body)</code> skips every schema validator AND returns the <em>pre-update</em> document. You must pass <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code> (avoid <code>{ new: true }</code> on Mongoose 9 — it prints a deprecation warning). Also, <code>unique: true</code> creates a MongoDB unique index, NOT a Mongoose validator: duplicate inserts throw <code>MongoServerError</code> with <code>err.code === 11000</code>, not <code>ValidationError</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — leaking secrets through <code>populate()</code> and misnaming <code>ref</code>.</strong> Calling <code>.populate(&#39;borrower&#39;)</code> without a field list hands the entire <code>User</code> document to any caller — an attacker scraping a public bookings endpoint immediately harvests every <code>passwordHash</code> for offline cracking! Always protect at <em>two</em> layers: <code>select: false</code> on sensitive fields in the schema AND an explicit allow-list in <code>.populate(&#39;borrower&#39;, &#39;name studentCode email&#39;)</code>. And remember: <code>ref</code> takes the exact <strong>model name</strong> passed to <code>mongoose.model(&#39;User&#39;, ...)</code>, never the plural collection name <code>&#39;users&#39;</code>.</p></div>

<ul>
<li><strong>Forgetting <code>await</code> on Mongoose queries:</strong> <em>Symptom:</em> <code>rooms.length</code> is <code>undefined</code> or <code>res.json(Room.find())</code> crashes with circular JSON error. <em>Cause:</em> <code>Room.find()</code> returns a Mongoose <code>Query</code> object, not an array. <em>Fix:</em> Always <code>await Room.find()</code>.</li>
<li><strong>Using <code>replaceOne</code> when you meant <code>updateOne</code> + <code>$set</code>:</strong> <em>Symptom:</em> Updating one field erases all other fields on the document. <em>Fix:</em> Always use <code>updateOne(filter, { $set: { ... } })</code> for partial updates.</li>
<li><strong>Mongoose 9 breaking changes from older tutorials:</strong> <em>Symptom:</em> <code>Model.find().exec(cb)</code> fails with <code>Query.prototype.exec() no longer accepts a callback</code>, or <code>schema.pre(&#39;save&#39;, function(next) { next(); })</code> breaks. <em>Fix:</em> Use <code>async/await</code> everywhere and write Mongoose 9 hooks as <code>schema.pre(&#39;save&#39;, async function () { ... })</code> without a <code>next</code> parameter.</li>
<li><strong>Raw user input in <code>$regex</code> (Security / ReDoS):</strong> <em>Symptom:</em> Searching <code>?q=[</code> throws a 500 regex syntax error, or crafted patterns stall MongoDB. <em>Fix:</em> Escape special regex characters before constructing <code>{ $regex: safe, $options: &#39;i&#39; }</code>.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open one hint at a time only when stuck:</p>
<details><summary>Hint 1 — Mental direction for Tasks 2 &amp; 4</summary>
<p>In <code>driver-report.js</code>, remember MongoDB&#39;s pipeline order for pagination: always <code>.sort()</code> first, then <code>.skip((page - 1) * size)</code>, then <code>.limit(size)</code>, then <code>.toArray()</code>. For Bug A, check the third argument (options object) of <code>findByIdAndUpdate</code> in Mongoose 9. For Bug B, log <code>err.name</code> and <code>err.code</code> inside your 4-argument error middleware to see the exact keys Mongoose and MongoDB attach.</p>
</details>
<details><summary>Hint 2 — Exact option names and error properties</summary>
<p>Mongoose 9 update options: <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code>. Error classification checks:</p>
<ul>
<li><code>err.name === &#39;CastError&#39;</code> → HTTP <code>400</code> (bad ObjectId format)</li>
<li><code>err.name === &#39;ValidationError&#39;</code> → HTTP <code>400</code> (extract messages via <code>Object.values(err.errors).map((e) =&gt; e.message)</code>)</li>
<li><code>err.code === 11000</code> → HTTP <code>409</code> (duplicate unique index key in <code>Object.keys(err.keyValue || {})[0]</code>)</li>
</ul>
<p>For Bug C, fix both <code>models/User.js</code> (<code>select: false</code> on <code>passwordHash</code>) and <code>models/Booking.js</code> (<code>ref: &#39;User&#39;</code> instead of <code>&#39;Users&#39;</code>).</p>
</details>
<details><summary>Hint 3 — Near-solution snippets for <code>$lookup</code> and multi-path populate</summary>
<p>In <code>driver-report.js</code>, unwrap the first matched room from <code>roomInfo</code> using <code>$arrayElemAt</code> and <code>$ifNull</code>:</p>
<pre><code class="language-javascript">{ $lookup: { from: &#39;rooms&#39;, localField: &#39;roomCode&#39;, foreignField: &#39;code&#39;, as: &#39;roomInfo&#39; } },
{ $project: { _id: 0, studentCode: 1, roomCode: 1, slot: 1, roomName: { $ifNull: [{ $arrayElemAt: [&#39;$roomInfo.name&#39;, 0] }, null] } } }</code></pre>
<p>In <code>GET /api/bookings</code>, chain three <code>.populate()</code> calls with explicit field lists: <code>.populate(&#39;room&#39;, &#39;code name building seats&#39;).populate(&#39;borrower&#39;, &#39;name studentCode email&#39;).populate(&#39;notes.author&#39;, &#39;name studentCode&#39;)</code>.</p>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — <code>mongosh</code> CRUD + <code>replaceOne</code> vs <code>$set</code></td><td>1.5</td><td><code>AL-301</code> keeps <code>equipment</code> at 45 seats; <code>TEMP-01</code> lost fields on <code>replaceOne</code> then deleted; final count = 3.</td></tr>
<tr><td>Task 2 — Official <code>mongodb</code> driver report</td><td>1.5</td><td><code>node driver-report.js</code> prints regex matches, page 2 (2 rooms), <code>$lookup</code> with <code>ZZ-404 -&gt; null</code>, and exits cleanly.</td></tr>
<tr><td>Task 3 — Mongoose 9 schemas &amp; validation</td><td>1.5</td><td><code>User</code> (<code>studentCode</code>, <code>name</code>, <code>email</code> unique/lowercase/trim), <code>Room</code> (<code>code</code> uppercase/unique, <code>building</code> enum, <code>seats</code> min/max, embedded <code>equipment</code>), <code>Booking</code> (<code>room</code> → <code>&#39;Room&#39;</code>, <code>borrower</code> → <code>&#39;User&#39;</code>, <code>slot</code> enum, embedded <code>notes</code>), all with <code>{ timestamps: true }</code>.</td></tr>
<tr><td>Task 4 — Fix all 3 starter bugs (A, B, C)</td><td>2</td><td><code>PATCH</code> rejects <code>seats: -5</code> with 400 and returns updated doc; bad ID = 400; duplicate code = 409; <code>User.passwordHash</code> has <code>select: false</code> (no leak); <code>notes.author</code> fixed to <code>ref: &#39;User&#39;</code> and populates cleanly.</td></tr>
<tr><td>Task 5 — Filter/regex/pagination, delete &amp; dangling check</td><td>2</td><td><code>GET /api/rooms?q=ai&amp;minSeats=20</code> returns paginated JSON with 2 matching rooms; deleting <code>AL-301</code> makes <code>booking.room === null</code>.</td></tr>
<tr><td>Task 6 — Automated verification &amp; PE hygiene</td><td>1.5</td><td><code>node verify.mjs</code> prints <code>ALL 10 CHECKS PASSED</code>; uses env <code>PORT</code>/<code>MONGODB_URI</code>; has <code>.env.example</code>; no <code>.env</code> or <code>node_modules</code> submitted.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Pass threshold: &ge; 7.0 (target &ge; 8.5 for PE readiness).</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Complete runnable files are stored in <code>chay/sdn302-lab-3/giai/</code> and verified on Node 26.8.1 + MongoDB 7.0.48 + Mongoose 9.11.4 + Express 5.3.0.</p>

<p><strong>1. <code>driver-report.js</code></strong> — always close <code>MongoClient</code> in <code>finally</code> so CLI scripts never hang:</p>
<pre><code class="language-javascript">const { MongoClient } = require(&#39;mongodb&#39;);
const uri = process.env.MONGODB_URI || &#39;mongodb://127.0.0.1:27017/labflow_lab3&#39;;

async function main() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db();
    const rooms = db.collection(&#39;rooms&#39;);
    const bookingsRaw = db.collection(&#39;bookings_raw&#39;);

    const aiRooms = await rooms
      .find({ name: /ai/i }, { projection: { _id: 0, code: 1, name: 1, seats: 1 } })
      .sort({ code: 1 })
      .toArray();
    console.log(&#39;=== 1. Regex /ai/i ===&#39;);
    console.log(JSON.stringify(aiRooms, null, 2));

    const page = 2, size = 2;
    const page2 = await rooms
      .find({}, { projection: { _id: 0, code: 1, name: 1, seats: 1 } })
      .sort({ code: 1 })
      .skip((page - 1) * size)
      .limit(size)
      .toArray();
    console.log(&#39;&#92;n=== 2. Pagination (page=2, size=2) ===&#39;);
    console.log(JSON.stringify(page2, null, 2));

    const joined = await bookingsRaw.aggregate([
      { $lookup: { from: &#39;rooms&#39;, localField: &#39;roomCode&#39;, foreignField: &#39;code&#39;, as: &#39;roomInfo&#39; } },
      { $project: { _id: 0, studentCode: 1, roomCode: 1, slot: 1, roomName: { $ifNull: [{ $arrayElemAt: [&#39;$roomInfo.name&#39;, 0] }, null] } } },
      { $sort: { roomCode: 1 } },
    ]).toArray();
    console.log(&#39;&#92;n=== 3. $lookup bookings_raw -&gt; rooms ===&#39;);
    console.log(JSON.stringify(joined, null, 2));
  } finally {
    await client.close();
  }
}
main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>2. Fixed models (<code>models/User.js</code>, <code>models/Room.js</code>, <code>models/Booking.js</code>)</strong> — two-layer secret protection (<code>select: false</code>) and exact singular model names in <code>ref</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// models/User.js</span>
const mongoose = require(&#39;mongoose&#39;);
const userSchema = new mongoose.Schema({
  studentCode: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
}, { timestamps: true });
module.exports = mongoose.model(&#39;User&#39;, userSchema);

<span class="tok-comment">// models/Room.js</span>
const mongoose = require(&#39;mongoose&#39;);
const roomSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  building: { type: String, required: true, enum: [&#39;Alpha&#39;, &#39;Beta&#39;, &#39;Delta&#39;] },
  seats: { type: Number, required: true, min: [1, &#39;seats must be &gt;= 1&#39;], max: 120 },
  equipment: { type: [String], default: [] },
  status: { type: String, enum: [&#39;AVAILABLE&#39;, &#39;MAINTENANCE&#39;], default: &#39;AVAILABLE&#39; },
}, { timestamps: true });
module.exports = mongoose.model(&#39;Room&#39;, roomSchema);

<span class="tok-comment">// models/Booking.js</span>
const mongoose = require(&#39;mongoose&#39;);
const noteSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: &#39;User&#39;, required: true },
}, { _id: false });
const bookingSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: &#39;Room&#39;, required: true },
  borrower: { type: mongoose.Schema.Types.ObjectId, ref: &#39;User&#39;, required: true },
  purpose: { type: String, required: true, trim: true },
  slot: { type: String, required: true, enum: [&#39;S1&#39;, &#39;S2&#39;, &#39;S3&#39;, &#39;S4&#39;] },
  date: { type: String, required: true },
  notes: { type: [noteSchema], default: [] },
}, { timestamps: true });
module.exports = mongoose.model(&#39;Booking&#39;, bookingSchema);</code></pre>

<p><strong>3. Fixed <code>server.js</code></strong> — notice regex escaping on <code>q</code>, <code>runValidators: true</code> + <code>returnDocument: &#39;after&#39;</code> on <code>PATCH</code>, explicit populate allow-lists, and centralized error mapping (<code>CastError</code>/<code>ValidationError</code> → 400, <code>11000</code> → 409):</p>
<pre><code class="language-javascript">const express = require(&#39;express&#39;);
const mongoose = require(&#39;mongoose&#39;);
const User = require(&#39;./models/User&#39;);
const Room = require(&#39;./models/Room&#39;);
const Booking = require(&#39;./models/Booking&#39;);

const app = express();
app.use(express.json());

app.get(&#39;/api/rooms&#39;, async (req, res) =&gt; {
  const filter = {};
  if (req.query.building) filter.building = req.query.building;
  if (req.query.minSeats !== undefined) {
    const min = Number(req.query.minSeats);
    if (Number.isNaN(min)) return res.status(400).json({ error: &#39;minSeats must be a number&#39; });
    filter.seats = { $gte: min };
  }
  if (req.query.q) {
    const safe = String(req.query.q).replace(/[.*+?^&#36;{}()|[&#92;]&#92;&#92;]/g, &#39;&#92;&#92;$&amp;&#39;);
    filter.name = { $regex: safe, $options: &#39;i&#39; };
  }
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const [items, total] = await Promise.all([
    Room.find(filter).sort({ code: 1 }).skip((page - 1) * limit).limit(limit),
    Room.countDocuments(filter),
  ]);
  res.json({ page, limit, total, items });
});

app.post(&#39;/api/rooms&#39;, async (req, res) =&gt; {
  const room = await Room.create(req.body);
  res.status(201).json(room);
});

app.get(&#39;/api/rooms/:id&#39;, async (req, res) =&gt; {
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ error: &#39;Room not found&#39; });
  res.json(room);
});

app.patch(&#39;/api/rooms/:id&#39;, async (req, res) =&gt; {
  const updated = await Room.findByIdAndUpdate(req.params.id, req.body, {
    runValidators: true,
    returnDocument: &#39;after&#39;,
  });
  if (!updated) return res.status(404).json({ error: &#39;Room not found&#39; });
  res.json(updated);
});

app.delete(&#39;/api/rooms/:id&#39;, async (req, res) =&gt; {
  const deleted = await Room.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: &#39;Room not found&#39; });
  res.json({ deleted: true, code: deleted.code });
});

app.post(&#39;/api/bookings&#39;, async (req, res) =&gt; {
  const { room, borrower } = req.body;
  const [roomDoc, userDoc] = await Promise.all([
    room ? Room.findById(room) : null,
    borrower ? User.findById(borrower) : null,
  ]);
  if (!roomDoc) return res.status(404).json({ error: &#39;Referenced room not found&#39; });
  if (!userDoc) return res.status(404).json({ error: &#39;Referenced borrower not found&#39; });
  const created = await Booking.create(req.body);
  const populated = await Booking.findById(created._id)
    .populate(&#39;room&#39;, &#39;code name building seats&#39;)
    .populate(&#39;borrower&#39;, &#39;name studentCode email&#39;)
    .populate(&#39;notes.author&#39;, &#39;name studentCode&#39;);
  res.status(201).json(populated);
});

app.get(&#39;/api/bookings&#39;, async (req, res) =&gt; {
  const bookings = await Booking.find()
    .sort({ date: 1, slot: 1 })
    .populate(&#39;room&#39;, &#39;code name building seats&#39;)
    .populate(&#39;borrower&#39;, &#39;name studentCode email&#39;)
    .populate(&#39;notes.author&#39;, &#39;name studentCode&#39;);
  res.json(bookings);
});

app.use((err, req, res, next) =&gt; {
  if (err.name === &#39;CastError&#39;) return res.status(400).json({ error: &#96;Invalid &#36;{err.path}: &#36;{err.value}&#96; });
  if (err.name === &#39;ValidationError&#39;) {
    const details = Object.values(err.errors).map((e) =&gt; e.message);
    return res.status(400).json({ error: &#39;Validation failed&#39;, details });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || &#39;field&#39;;
    return res.status(409).json({ error: &#96;Duplicate value for &#36;{field}&#96; });
  }
  return res.status(500).json({ error: &#39;Internal server error&#39; });
});

async function start() {
  const uri = process.env.MONGODB_URI || &#39;mongodb://127.0.0.1:27017/labflow_lab3&#39;;
  const port = Number(process.env.PORT || 9999);
  await mongoose.connect(uri);
  await Promise.all([User.init(), Room.init(), Booking.init()]);
  app.listen(port, &#39;127.0.0.1&#39;, () =&gt; console.log(&#96;LabFlow API listening on port &#36;{port}&#96;));
}
start().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>4. Verified output of running the reference solution:</strong></p>
<div class="out">Seeded: 2 users, 3 rooms, 1 booking
[PASS] POST /api/rooms valid -&gt; 201 (code=AL-405, seats=30)
[PASS] POST /api/rooms duplicate code -&gt; 409 {&quot;error&quot;:&quot;Duplicate value for code&quot;}
[PASS] POST /api/rooms invalid schema -&gt; 400 (Validation failed)
[PASS] GET /api/rooms?q=ai&amp;minSeats=20 -&gt; 200 total=2 codes=[AL-301, DE-102]
[PASS] GET /api/rooms/abc-khong-hop-le -&gt; 400 {&quot;error&quot;:&quot;Invalid _id: abc-khong-hop-le&quot;}
[PASS] GET /api/rooms/6700...0000 -&gt; 404 {&quot;error&quot;:&quot;Room not found&quot;}
[PASS] PATCH /api/rooms/&lt;id&gt; seats=-5 -&gt; 400 (Validation failed)
[PASS] PATCH /api/rooms/&lt;id&gt; seats=48 -&gt; 200 returned seats=48
[PASS] GET /api/bookings populate -&gt; room=AL-301, borrower=Nguyen Minh Cuong, noteAuthor=Tran Bao An, hasPasswordHash=false
[PASS] DELETE AL-301 + GET /api/bookings -&gt; dangling room=null

ALL 10 CHECKS PASSED</div>
</details>

<h3>🚀 Extra challenge</h3>
<ul>
<li><strong>Prevent double-booking at the database level:</strong> Add a compound unique index <code>bookingSchema.index({ room: 1, date: 1, slot: 1 }, { unique: true })</code> so two students cannot book the same room in the same slot on the same date. <strong>Done when:</strong> sending two identical <code>POST /api/bookings</code> requests returns <code>201</code> for the first and <code>409 Conflict</code> for the second.</li>
<li><strong>Block deleting a room that still has bookings (prevent dangling references):</strong> Before deleting in <code>DELETE /api/rooms/:id</code>, check <code>await Booking.exists({ room: req.params.id })</code>; if true, return <code>409 Conflict</code> with <code>{ error: &#39;Room has active bookings&#39; }</code> instead of leaving <code>room: null</code>. <strong>Done when:</strong> deleting <code>AL-301</code> returns <code>409</code> while deleting an unused room returns <code>200</code>.</li>
<li><strong>Use <code>.lean()</code> and measure memory/JSON speed + whitelist PATCH fields:</strong> In <code>PATCH /api/rooms/:id</code>, explicitly pick only <code>{ name, building, seats, equipment, status }</code> from <code>req.body</code> (preventing mass-assignment attacks that overwrite <code>code</code> or internal fields), and add <code>.lean()</code> on read-only <code>GET</code> queries. <strong>Done when:</strong> <code>PATCH</code> with <code>{"code":"HACKED"}</code> ignores <code>code</code> while still updating <code>seats</code>.</li>
</ul>

<h3>🏢 At work and in interviews</h3>
<p>At outsourcing companies (like FPT Software OJT teams) and product teams, this exact set of tasks shows up on week 1: writing a Mongoose migration/model, fixing a "500 on bad ID" Sentry alert, or closing a code-review finding where <code>populate()</code> leaked user fields. If you want to compare document modeling with PostgreSQL JSONB or benchmark N+1 queries deeper, see <a href="/courses/postgresql/learn?lessonSlug=postgresql-17-3-mongodb-vs-jsonb">PostgreSQL 17.3 — MongoDB Document vs JSONB</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-4-nosql">API Design 9.5 — SQL vs NoSQL from the API</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-7-4-quan-he-va-n-plus-1">Node.js 7.4 — Relations &amp; N+1 measured</a>.</p>
<ul>
<li><strong>Interview Q1: "When do you embed a subdocument vs reference another collection in MongoDB?"</strong><br><em>Sample answer:</em> Embed when child data is small, bounded, and almost always read together with the parent (like a room&#39;s <code>equipment</code> list). Reference with <code>ObjectId</code> when data grows without bound or is shared across many parents (like <code>Booking</code> and <code>User</code>), because MongoDB documents have a 16 MB limit and updating duplicated shared data across thousands of documents is error-prone.</li>
<li><strong>Interview Q2: "Why did my Mongoose <code>findByIdAndUpdate</code> save invalid data and return the old object?"</strong><br><em>Sample answer:</em> Update operations skip schema validators and return the pre-update document by default. Passing <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code> (Mongoose 9) enforces validation and returns the updated document.</li>
<li><strong>Interview Q3: "How does <code>populate()</code> work under the hood, and what happens if the referenced document is deleted?"</strong><br><em>Sample answer:</em> Mongoose does NOT run a server-side SQL JOIN; it runs an extra <code>_id: { $in: [...] }</code> query per populated path and stitches results in Node memory. If the target document was deleted, Mongoose sets that populated field to <code>null</code> (a dangling reference), because MongoDB has no foreign-key constraints.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ODM (Object Data Modeling)</span><span class="v">A library like Mongoose that adds schemas, validation, and model methods on top of schemaless MongoDB.</span></div>
<div class="kv"><span class="k">Embedding vs Referencing</span><span class="v">Storing child data inside the parent document versus storing its <code>ObjectId</code> and looking it up from another collection.</span></div>
<div class="kv"><span class="k"><code>$set</code> vs <code>replaceOne</code></span><span class="v"><code>$set</code> modifies only listed fields; <code>replaceOne</code> overwrites the entire document except <code>_id</code>.</span></div>
<div class="kv"><span class="k"><code>$lookup</code></span><span class="v">MongoDB aggregation stage that performs a left outer join between two collections inside the database.</span></div>
<div class="kv"><span class="k"><code>populate()</code></span><span class="v">Mongoose helper that replaces stored <code>ObjectId</code> references with matching documents via additional <code>$in</code> queries.</span></div>
<div class="kv"><span class="k"><code>CastError</code></span><span class="v">Mongoose error thrown when a value (like <code>"abc"</code>) cannot be cast to the schema type (like <code>ObjectId</code>) — map to HTTP 400.</span></div>
<div class="kv"><span class="k">Dangling reference</span><span class="v">An <code>ObjectId</code> pointing to a deleted document; <code>populate()</code> resolves it to <code>null</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Use <code>updateOne</code> + <code>$set</code> (never <code>replaceOne</code>) for partial updates, and always close <code>MongoClient</code> in <code>finally</code> when writing raw driver scripts.</li>
<li>On Mongoose 9, pass <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code> to <code>findByIdAndUpdate</code>, avoid callbacks, and wait for unique indexes with <code>Model.init()</code>.</li>
<li>Map Mongoose/MongoDB errors centrally: <code>CastError</code> and <code>ValidationError</code> → <code>400</code>, duplicate key <code>11000</code> → <code>409</code>, never raw <code>500</code>.</li>
<li>Protect secrets at two layers: <code>select: false</code> in the schema plus explicit field lists in <code>.populate()</code>.</li>
<li>Always test every route with an automated script (<code>verify.mjs</code>) and never include <code>.env</code> or <code>node_modules/</code> in PE submissions.</li>
</ul>

<a class="link-card" href="https://www.mongodb.com/docs/manual/crud/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MongoDB Manual — CRUD Operations</span><span class="lc-sub">Official reference for insertMany, find, updateOne ($set), replaceOne, deleteOne, and query operators.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/mongodb-shell/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MongoDB Shell (mongosh) Documentation</span><span class="lc-sub">Interactive shell commands and formatting helpers for inspecting local or Atlas collections.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/validation.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mongoose Docs — Validation &amp; Update Validators</span><span class="lc-sub">Explains built-in validators, custom messages, why unique is not a validator, and runValidators on updates.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/populate.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mongoose Docs — Populate</span><span class="lc-sub">Reference for multi-path populate, field selection, subdocument array populate, and missing documents returning null.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Lab thực hành 3 · MongoDB 7 &amp; Mongoose 9</span>
<h2>Chuyển LabFlow từ mảng RAM sang MongoDB 7 &amp; Mongoose 9: CRUD, Validation và Populate an toàn</h2>
<p class="lead">Mỗi lần server Express khởi động lại, mảng lưu trong RAM lại xoá sạch toàn bộ phòng lab và lượt đặt phòng. Trong bài lab làm tay này, bạn sẽ chuyển backend <strong>LabFlow</strong> lên MongoDB 7 và Mongoose 9 thật, thực hành <code>mongosh</code> cùng driver chính thức của Node, rồi tự tay bắt và sửa ba lỗi thật do đồng đội để lại trước buổi demo — luyện đúng phản xạ cho bài thi thực hành PE SDN302 85 phút.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nhóm SWP391 của bạn đang xây dựng <strong>LabFlow</strong> — hệ thống đặt phòng lab và mượn thiết bị trong trường. Ở Chương 2, sprint 1 chạy Express với dữ liệu nằm trong mảng JavaScript trên RAM nên cứ tắt mở server là mất trắng mọi phòng và lịch đặt. Sang sprint 2, nhóm chuyển sang MongoDB; một đồng đội viết vội phần Mongoose để kịp demo tối nay và QA vừa mở một ticket khẩn báo <strong>ba sự cố nghiêm trọng đang chạy trên nhánh dev</strong>:</p>
<ul>
<li><strong>Lỗi A (lọt số ghế âm vào DB):</strong> Gửi <code>PATCH /api/rooms/:id</code> với <code>{"seats": -5}</code> lại trả về <code>200 OK</code> kèm số ghế <em>cũ</em>, nhưng trong MongoDB thì số <code>-5</code> đã âm thầm được lưu xuống.</li>
<li><strong>Lỗi B (nổ 500 khi gửi sai ID):</strong> Gọi <code>GET /api/rooms/abc-khong-hop-le</code> làm server nổ <code>500 Internal Server Error</code> (<code>CastError</code> — lỗi ép kiểu) thay vì <code>400 Bad Request</code>, và tạo trùng mã phòng cũng nổ <code>500</code> thay vì <code>409 Conflict</code> (xung đột dữ liệu).</li>
<li><strong>Lỗi C (hỏng populate &amp; rò rỉ bí mật):</strong> <code>GET /api/bookings</code> làm lộ sạch trường <code>passwordHash</code> (chuỗi băm mật khẩu) của sinh viên ra JSON công khai, còn nhánh populate ghi chú đặt phòng thì nổ <code>MissingSchemaError</code> vì gõ sai tên model trong <code>ref</code>.</li>
</ul>
<p><strong>Thời lượng dự kiến:</strong> 75–90 phút (sát khung giờ 85 phút của Practical Exam SDN302). Lab này tổng hợp toàn bộ 6 bài của Chương 3:
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-3-2-nosql-mongodb">Slot 3.2 — CSDL NoSQL với MongoDB</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-3-3-node-mongodb">Slot 3.3 — NodeJS với MongoDB</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-4-1-mongoose">Slot 4.1 — Mongoose</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-5-1-population">Slot 5.1 — Mongoose population</a>,
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-1-mongodb-crud">⭐ Chuyên sâu 3.1 — CRUD MongoDB &amp; bẫy truy vấn</a>, và
<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-2-mongoose">⭐ Chuyên sâu 3.2 — Mongoose: bẫy validation &amp; population</a>.
Cách tách đầy đủ tầng MVC (controller/service/view EJS) sẽ học ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-4-1-rest-mvc">Chương 4</a>, còn băm mật khẩu thật bằng <code>bcrypt</code> và xác thực JWT sẽ học ở <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-5-1-passwords-sessions">Chương 5</a> — trong bài này ta đặt sẵn một chuỗi giả lập cho <code>passwordHash</code> chỉ để luyện kỹ năng ẩn trường nhạy cảm.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường cho Chương 3:</strong> Hãy hình dung <strong>MongoDB thuần</strong> giống một tờ giấy trắng — bạn viết gì lên nó cũng nhận, kể cả gõ nhầm <code>seets: -5</code>. Một <strong>Schema Mongoose</strong> (lược đồ ràng buộc) giống mẫu đơn hành chính bắt buộc điền đúng từng ô: số ghế phải từ 1 trở lên, tên toà nhà chỉ được chọn một trong ba giá trị cho phép. Quyết định <strong>nhúng (embedding) hay tham chiếu (referencing)</strong> giống việc ghi danh sách thiết bị cố định của phòng ngay mặt sau thẻ chìa khoá (ít, luôn đọc cùng nhau) so với lập riêng cuốn sổ đặt phòng nối bằng mã phòng (tăng lên hàng nghìn lượt mỗi kỳ). Còn <strong><code>populate()</code></strong> giống thao tác tra sổ danh bạ để thay mã sinh viên (<code>ObjectId</code>) bằng hồ sơ đầy đủ — và dùng <strong>chọn lọc trường (projection)</strong> giống việc photo thẻ căn cước có che mã bí mật, tuyệt đối không photo luôn mật khẩu.</p></div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Client (curl / Postman / verify.mjs)</span><span class="lz-v">Gửi request HTTP JSON tới <code>http://127.0.0.1:9999/api/*</code> và kiểm tra mã trạng thái (200, 201, 400, 404, 409) cùng cấu trúc JSON trả về.</span></div>
<div class="lz-layer"><span class="lz-k">Express 5 + Middleware</span><span class="lz-v"><code>express.json()</code> phân tích body JSON; route handler giữ gọn; error handler (bộ xử lý lỗi) 4 tham số biến <code>CastError</code>, <code>ValidationError</code> và lỗi trùng <code>11000</code> thành 400/409.</span></div>
<div class="lz-layer"><span class="lz-k">Mongoose 9 ODM / Driver MongoDB</span><span class="lz-v">Các model (<code>User</code>, <code>Room</code>, <code>Booking</code>) ép luật schema, ép kiểu <code>ObjectId</code>, chạy <code>populate()</code>; riêng <code>driver-report.js</code> dùng <code>MongoClient</code> thuần cho regex, phân trang và <code>$lookup</code>.</span></div>
<div class="lz-layer"><span class="lz-k">MongoDB 7 (labflow_lab3)</span><span class="lz-v">Lưu trữ bền vững các tài liệu BSON trong các collection (tập hợp) <code>users</code>, <code>rooms</code>, <code>bookings</code> và <code>bookings_raw</code> — tắt mở server không mất dữ liệu.</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ sự cố thật của cuongthai.com:</strong> Ngày <strong>03/07/2026</strong>, việc deploy chồng nhau khiến schema CSDL đi lệch code đã làm feed trên cuongthai.com trả lỗi 500; và ngày <strong>10/10/2026</strong>, chạy thử dev/test với khoá thật đã đẩy rác vào bucket production (phải dọn tay 98 tệp). Vì vậy, bài lab này luôn trỏ về một CSDL cục bộ riêng (<code>labflow_lab3</code>) qua biến môi trường <code>MONGODB_URI</code> trong tệp <code>.env</code>, và tuyệt đối không commit hay nộp tệp <code>.env</code>.</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Sau khi tự tay làm xong lab này, bạn sẽ làm được:</p>
<ul>
<li>Thực hiện thành thạo 4 thao tác CRUD trong <code>mongosh</code> và giải thích được vì sao <code>replaceOne</code> xoá sạch các trường cũ mà <code>updateOne</code> + <code>$set</code> giữ lại.</li>
<li>Truy vấn MongoDB từ Node.js bằng driver chính thức <code>mongodb</code> (<code>MongoClient</code>, tìm bằng regex không phân biệt hoa thường, phân trang <code>sort/skip/limit</code> và nối bảng <code>$lookup</code>).</li>
<li>Thiết kế schema Mongoose 9 có validation (kiểm hợp lệ), chỉ mục <code>unique</code>, mảng subdocument (tài liệu con) nhúng và tham chiếu <code>ObjectId</code> — không dùng các kiểu viết cũ đã bị bỏ từ Mongoose 7/8/9.</li>
<li>Chẩn đoán và sửa triệt để 3 lỗi kinh điển hay gặp trong PE SDN302 lẫn dự án thật: bỏ qua validator khi update, <code>CastError</code>/<code>11000</code> biến thành 500, và <code>populate()</code> làm lộ trường nhạy cảm hoặc nổ <code>MissingSchemaError</code>.</li>
<li>Tự viết script kiểm thử bằng <code>fetch</code> của Node để nghiệm thu toàn bộ API và đóng gói bài nộp đúng chuẩn PE (không kèm <code>node_modules/</code> và <code>.env</code>).</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả bài lab:</strong></p><ul><li>Chạy đủ 9 câu lệnh <code>mongosh</code> ở Nhiệm vụ 1 và <code>node driver-report.js</code> ở Nhiệm vụ 2 ra đúng kết quả, không có promise lỗi bị bỏ sót.</li><li>Tái hiện tận mắt các lỗi A, B, C1, C2 trên mã khởi đầu trước khi sửa từng lỗi một.</li><li>Chạy <code>node verify.mjs</code> đạt đủ <strong>10/10 bài kiểm tra</strong> trên server đang nghe cổng <code>9999</code> (hoặc <code>PORT</code> bạn cấu hình).</li><li>Thư mục nộp bài có <code>.env.example</code> và KHÔNG chứa <code>node_modules/</code> hay <code>.env</code>.</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Node.js 22 LTS trở lên (máy soạn chạy Node 26.8.1, Express 5.3.0, Mongoose 9.11.4, driver <code>mongodb</code> 7.7.0 và MongoDB 7.0.48), kèm MongoDB 7 đang chạy (MongoDB Community Server cài máy, Docker <code>mongo:7</code>, hoặc MongoDB Atlas bản miễn phí) cùng <code>mongosh</code> và Postman hoặc <code>curl</code>. <em>Lưu ý về cổng và output:</em> trên máy soạn, bộ kiểm thử chạy MongoDB và Express ở cổng riêng trong dải nội bộ, rút gọn các giá trị sinh ngẫu nhiên (<code>ObjectId</code>, thời gian) thành <code>&lt;id&gt;</code> và <code>&lt;iso-time&gt;</code>, đồng thời lược bớt khoá phiên bản nội bộ <code>&quot;__v&quot;: 0</code> của Mongoose để output mẫu gọn gàng — trên máy bạn, hãy dùng cổng <code>27017</code> cho MongoDB và <code>9999</code> cho Express (đúng thói quen PE FPTU), các chuỗi 24 ký tự hex của bạn sẽ khác và tài liệu Mongoose có thêm <code>&quot;__v&quot;: 0</code> là bình thường.</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Bật MongoDB 7 bằng Docker (bỏ qua nếu máy bạn đã cài MongoDB Community Server)</span>
docker run -d --name sdn-mongo -p 127.0.0.1:27017:27017 mongo:7

<span class="tok-comment"># 2. Tạo thư mục dự án CommonJS trống và cài gói cần thiết</span>
mkdir labflow-lab3 &amp;&amp; cd labflow-lab3
npm init -y
npm install express mongoose mongodb

<span class="tok-comment"># 3. Tạo .env.example và .env cục bộ (nạp bằng: node --env-file=.env server.js)</span>
cat &lt;&lt; &#39;EOF&#39; &gt; .env.example
PORT=9999
MONGODB_URI=mongodb://127.0.0.1:27017/labflow_lab3
EOF
cp .env.example .env</code></pre>

<p>Cấu trúc thư mục khởi đầu của bạn (khối 📦 bên dưới tạo mọi tệp trong đó, trừ <code>.env</code> bạn vừa sao từ <code>.env.example</code>):</p>
<pre><code class="language-text">labflow-lab3/
├── .env.example        # mẫu an toàn đưa lên Git / nộp bài PE
├── .env                # chỉ dùng trên máy bạn (ghi vào .gitignore!)
├── package.json        # "type": "commonjs"
├── driver-report.js    # TODO: Nhiệm vụ 2 (driver mongodb chính thức)
├── seed.js             # nạp sẵn 2 sinh viên, 3 phòng lab, 1 lượt đặt phòng
├── server.js           # app Express 5 khởi đầu chứa sẵn Lỗi A, B, C + TODO
├── verify.mjs          # script kiểm thử tự động 10 bước ở Nhiệm vụ 6
└── models/
    ├── User.js         # LỖI C1: passwordHash thiếu select: false
    ├── Room.js         # schema Mongoose cho phòng lab
    └── Booking.js      # LỖI C2: notes.author gõ sai ref: &#39;Users&#39;</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>labflow-lab3/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu sdn302-lab-3 (9 tệp khởi đầu)
# Chạy bên trong thư mục labflow-lab3/ vừa tạo ở trên
mkdir -p models

cat &gt; .env.example &lt;&lt;'EOF'
PORT=9999
MONGODB_URI=mongodb://127.0.0.1:27017/labflow_lab3
EOF

cat &gt; chay-loi.mjs &lt;&lt;'EOF'
import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { batMongoTam } from '../../../cong-cu/mongo-tam.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MONGO_PORT = 19863;
const APP_PORT = 19864;

setTimeout(() =&gt; {
  console.error('TIMEOUT 55s');
  process.exit(124);
}, 55000).unref();

async function waitReady(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() &lt; deadline) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {}
    await new Promise((res) =&gt; setTimeout(res, 250));
  }
  throw new Error('Starter app did not start in time');
}

function cleanObj(val) {
  if (Array.isArray(val)) return val.map(cleanObj);
  if (val &amp;&amp; typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      if (k === '_id' || k === 'id') out[k] = '&lt;id&gt;';
      else if (k === 'createdAt' || k === 'updatedAt') out[k] = '&lt;iso-time&gt;';
      else if (k === '__v') continue;
      else out[k] = cleanObj(v);
    }
    return out;
  }
  return val;
}

const m = await batMongoTam(MONGO_PORT);
const dbUri = &#96;&#36;{m.uri}/labflow_lab3&#96;;
let child;

try {
  // Seed bang chinh khoi-dau/seed.js de giong 100% du lieu sinh vien thay
  const rSeed = spawnSync(process.execPath, [path.join(__dirname, 'seed.js')], {
    env: { ...process.env, MONGODB_URI: dbUri },
    encoding: 'utf8',
    timeout: 15000,
  });
  if (rSeed.status !== 0) {
    throw new Error('khoi-dau/seed.js failed: ' + rSeed.stderr);
  }

  // Bat khoi-dau/server.js
  child = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
    env: { ...process.env, PORT: String(APP_PORT), MONGODB_URI: dbUri },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stderr = '';
  child.stderr.on('data', (d) =&gt; { stderr += d.toString(); });

  const base = &#96;http://127.0.0.1:&#36;{APP_PORT}&#96;;
  await waitReady(&#96;&#36;{base}/api/rooms&#96;);

  const rooms = await fetch(&#96;&#36;{base}/api/rooms&#96;).then((r) =&gt; r.json());
  const al301 = rooms.find((r) =&gt; r.code === 'AL-301');
  const roomId = al301._id;

  // BUG A: PATCH /api/rooms/:id voi seats: -5
  const rPatch = await fetch(&#96;&#36;{base}/api/rooms/&#36;{roomId}&#96;, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ seats: -5 }),
  });
  const patchBody = await rPatch.json();
  const rAfter = await fetch(&#96;&#36;{base}/api/rooms/&#36;{roomId}&#96;);
  const afterBody = await rAfter.json();

  console.log('=== BUG A: PATCH /api/rooms/&lt;id&gt; {"seats": -5} ===');
  console.log(&#96;PATCH status: &#36;{rPatch.status}&#96;);
  console.log(&#96;PATCH response seats (OLD value): &#36;{patchBody.seats}&#96;);
  console.log(&#96;GET after PATCH seats (SAVED IN DB!): &#36;{afterBody.seats}&#96;);

  // BUG B1: GET /api/rooms/abc-khong-hop-le -&gt; 500 CastError
  const rBadId = await fetch(&#96;&#36;{base}/api/rooms/abc-khong-hop-le&#96;);
  const badIdBody = await rBadId.json();
  console.log('&#92;n=== BUG B1: GET /api/rooms/abc-khong-hop-le ===');
  console.log(&#96;status: &#36;{rBadId.status}&#96;);
  console.log(&#96;body: &#36;{JSON.stringify(badIdBody)}&#96;);

  // BUG B2: POST /api/rooms trung code AL-301 -&gt; 500 E11000
  const rDup = await fetch(&#96;&#36;{base}/api/rooms&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      code: 'AL-301',
      name: 'Duplicate Lab',
      building: 'Alpha',
      seats: 20,
    }),
  });
  const dupBody = await rDup.json();
  console.log('&#92;n=== BUG B2: POST /api/rooms (duplicate code AL-301) ===');
  console.log(&#96;status: &#36;{rDup.status}&#96;);
  console.log(&#96;body: &#36;{JSON.stringify(dupBody)}&#96;);

  // BUG C1: GET /api/bookings -&gt; lo passwordHash
  const rBook = await fetch(&#96;&#36;{base}/api/bookings&#96;);
  const bookBody = await rBook.json();
  console.log('&#92;n=== BUG C1: GET /api/bookings (leaks passwordHash) ===');
  console.log(&#96;status: &#36;{rBook.status}&#96;);
  console.log(&#96;borrower keys: &#36;{Object.keys(bookBody[0].borrower).join(', ')}&#96;);
  console.log(&#96;borrower.passwordHash: &#36;{bookBody[0].borrower.passwordHash}&#96;);

  // BUG C2: GET /api/bookings/with-notes -&gt; MissingSchemaError vi ref: 'Users'
  const rNotes = await fetch(&#96;&#36;{base}/api/bookings/with-notes&#96;);
  const notesBody = await rNotes.json();
  console.log('&#92;n=== BUG C2: GET /api/bookings/with-notes (wrong ref) ===');
  console.log(&#96;status: &#36;{rNotes.status}&#96;);
  console.log(&#96;body: &#36;{JSON.stringify(notesBody)}&#96;);

  if (stderr.trim()) {
    console.error('&#92;n[starter stderr]', stderr.trim());
  }
} finally {
  if (child &amp;&amp; !child.killed) child.kill('SIGTERM');
  await m.tat();
}
EOF

cat &gt; driver-report.js &lt;&lt;'EOF'
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab3';

async function main() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db();

    // TODO 2.1: Tim phong co ten chua "ai" (khong phan biet hoa thuong) bang regex, bo _id
    // TODO 2.2: Phan trang danh sach phong: sort theo code tang dan, page=2, size=2 (skip + limit)
    // TODO 2.3: Dung aggregate + &#36;lookup noi collection bookings_raw voi rooms theo roomCode -&gt; code
    console.log('TODO: hoan thien driver-report.js (xem Nhiem vu 2)');
  } finally {
    await client.close();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; models/Booking.js &lt;&lt;'EOF'
const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    // BUG C2: go sai ten model trong ref ('Users' thay vi 'User')
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'Users', required: true },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    borrower: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    purpose: { type: String, required: true, trim: true },
    slot: { type: String, required: true, enum: ['S1', 'S2', 'S3', 'S4'] },
    date: { type: String, required: true },
    notes: { type: [noteSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
EOF

cat &gt; models/Room.js &lt;&lt;'EOF'
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    building: { type: String, required: true, enum: ['Alpha', 'Beta', 'Delta'] },
    seats: { type: Number, required: true, min: [1, 'seats must be &gt;= 1'], max: 120 },
    equipment: { type: [String], default: [] },
    status: { type: String, enum: ['AVAILABLE', 'MAINTENANCE'], default: 'AVAILABLE' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
EOF

cat &gt; models/User.js &lt;&lt;'EOF'
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    studentCode: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // BUG C1: chua an passwordHash (thieu select: false)
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
EOF

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "labflow-lab3-starter",
  "version": "1.0.0",
  "type": "commonjs"
}
EOF

cat &gt; seed.js &lt;&lt;'EOF'
const mongoose = require('mongoose');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab3';
  await mongoose.connect(uri);
  try {
    await Promise.all([Booking.deleteMany({}), Room.deleteMany({}), User.deleteMany({})]);

    const [cuong, an] = await User.create([
      {
        studentCode: 'SE180101',
        name: 'Nguyen Minh Cuong',
        email: 'cuongnm@fpt.edu.vn',
        passwordHash: '&#36;demo_hash_only_chuong5_moi_bam_1',
      },
      {
        studentCode: 'SE180205',
        name: 'Tran Bao An',
        email: 'antb@fpt.edu.vn',
        passwordHash: '&#36;demo_hash_only_chuong5_moi_bam_2',
      },
    ]);

    const rooms = await Room.create([
      {
        code: 'AL-301',
        name: 'AI &amp; Embedded Lab',
        building: 'Alpha',
        seats: 36,
        equipment: ['Projector', 'AC', 'Oscilloscope'],
      },
      {
        code: 'BE-204',
        name: 'Web Backend Studio',
        building: 'Beta',
        seats: 40,
        equipment: ['Projector', 'Whiteboard'],
      },
      {
        code: 'DE-102',
        name: 'AI Vision Lab',
        building: 'Delta',
        seats: 24,
        equipment: ['GPU Workstation', 'Camera Kit'],
      },
    ]);

    await Booking.create({
      room: rooms[0]._id,
      borrower: cuong._id,
      purpose: 'On thi PE SDN302',
      slot: 'S2',
      date: '2026-12-10',
      notes: [{ text: 'Can them 2 day HDMI', author: an._id }],
    });

    console.log(&#96;Seeded: &#36;{2} users, &#36;{rooms.length} rooms, 1 booking&#96;);
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; server.js &lt;&lt;'EOF'
const express = require('express');
const mongoose = require('mongoose');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

const app = express();
app.use(express.json());

// GET /api/rooms — TODO: them bo loc building, minSeats, q (regex) va phan trang page/limit
app.get('/api/rooms', async (req, res) =&gt; {
  const rooms = await Room.find().sort({ code: 1 });
  res.json(rooms);
});

// POST /api/rooms
app.post('/api/rooms', async (req, res) =&gt; {
  const room = await Room.create(req.body);
  res.status(201).json(room);
});

// GET /api/rooms/:id
app.get('/api/rooms/:id', async (req, res) =&gt; {
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  res.json(room);
});

// PATCH /api/rooms/:id
// BUG A: thieu runValidators: true va returnDocument: 'after'
app.patch('/api/rooms/:id', async (req, res) =&gt; {
  const updated = await Room.findByIdAndUpdate(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Room not found' });
  res.json(updated);
});

// TODO: DELETE /api/rooms/:id

// POST /api/bookings
app.post('/api/bookings', async (req, res) =&gt; {
  const booking = await Booking.create(req.body);
  res.status(201).json(booking);
});

// GET /api/bookings
// BUG C: populate('borrower') khong gioi han truong -&gt; lo passwordHash;
//        populate('notes.author') no loi vi sai ref: 'Users'
app.get('/api/bookings', async (req, res) =&gt; {
  const bookings = await Booking.find()
    .populate('room')
    .populate('borrower');
  res.json(bookings);
});

// Endpoint thu populate notes.author (se no MissingSchemaError vi BUG C2)
app.get('/api/bookings/with-notes', async (req, res) =&gt; {
  const bookings = await Booking.find()
    .populate('room', 'code name')
    .populate('borrower', 'name studentCode email')
    .populate('notes.author', 'name studentCode');
  res.json(bookings);
});

// BUG B: error handler luon tra 500 cho ca CastError, ValidationError va loi trung unique 11000
app.use((err, req, res, next) =&gt; {
  res.status(500).json({ error: err.message });
});

async function start() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/labflow_lab3';
  const port = Number(process.env.PORT || 9999);
  await mongoose.connect(uri);
  await Promise.all([User.init(), Room.init(), Booking.init()]);
  app.listen(port, '127.0.0.1', () =&gt; {
    console.log(&#96;LabFlow starter listening on port &#36;{port}&#96;);
  });
}

start().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

npm install express mongoose mongodb   # package.json ở trên không ghi phụ thuộc nên cài lại chúng</code></pre>



<p>Tạo trước các tệp khởi đầu bên dưới (giữ nguyên các lỗi cài sẵn để bạn tự chẩn đoán và sửa ở Nhiệm vụ 4):</p>
<pre><code class="language-javascript"><span class="tok-comment">// models/User.js (khởi đầu — chứa sẵn LỖI C1: thiếu select: false)</span>
const mongoose = require(&#39;mongoose&#39;);
const userSchema = new mongoose.Schema(
  {
    studentCode: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    <span class="tok-comment">// LỖI C1: passwordHash mặc định bị trả ra khi find/populate</span>
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);
module.exports = mongoose.model(&#39;User&#39;, userSchema);

<span class="tok-comment">// models/Room.js (khởi đầu)</span>
const mongoose = require(&#39;mongoose&#39;);
const roomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    building: { type: String, required: true, enum: [&#39;Alpha&#39;, &#39;Beta&#39;, &#39;Delta&#39;] },
    seats: { type: Number, required: true, min: [1, &#39;seats must be &gt;= 1&#39;], max: 120 },
    equipment: { type: [String], default: [] },
    status: { type: String, enum: [&#39;AVAILABLE&#39;, &#39;MAINTENANCE&#39;], default: &#39;AVAILABLE&#39; },
  },
  { timestamps: true }
);
module.exports = mongoose.model(&#39;Room&#39;, roomSchema);

<span class="tok-comment">// seed.js (xoá sạch rồi nạp 2 sinh viên, 3 phòng lab, 1 lượt đặt phòng)</span>
const mongoose = require(&#39;mongoose&#39;);
const User = require(&#39;./models/User&#39;);
const Room = require(&#39;./models/Room&#39;);
const Booking = require(&#39;./models/Booking&#39;);
async function seed() {
  const uri = process.env.MONGODB_URI || &#39;mongodb://127.0.0.1:27017/labflow_lab3&#39;;
  await mongoose.connect(uri);
  try {
    await Promise.all([Booking.deleteMany({}), Room.deleteMany({}), User.deleteMany({})]);
    const [cuong, an] = await User.create([
      { studentCode: &#39;SE180101&#39;, name: &#39;Nguyen Minh Cuong&#39;, email: &#39;cuongnm@fpt.edu.vn&#39;, passwordHash: &#39;$demo_hash_only_chuong5_moi_bam_1&#39; },
      { studentCode: &#39;SE180205&#39;, name: &#39;Tran Bao An&#39;, email: &#39;antb@fpt.edu.vn&#39;, passwordHash: &#39;$demo_hash_only_chuong5_moi_bam_2&#39; },
    ]);
    const rooms = await Room.create([
      { code: &#39;AL-301&#39;, name: &#39;AI &amp; Embedded Lab&#39;, building: &#39;Alpha&#39;, seats: 36, equipment: [&#39;Projector&#39;, &#39;AC&#39;, &#39;Oscilloscope&#39;] },
      { code: &#39;BE-204&#39;, name: &#39;Web Backend Studio&#39;, building: &#39;Beta&#39;, seats: 40, equipment: [&#39;Projector&#39;, &#39;Whiteboard&#39;] },
      { code: &#39;DE-102&#39;, name: &#39;AI Vision Lab&#39;, building: &#39;Delta&#39;, seats: 24, equipment: [&#39;GPU Workstation&#39;, &#39;Camera Kit&#39;] },
    ]);
    await Booking.create({
      room: rooms[0]._id, borrower: cuong._id, purpose: &#39;On thi PE SDN302&#39;, slot: &#39;S2&#39;, date: &#39;2026-12-10&#39;,
      notes: [{ text: &#39;Can them 2 day HDMI&#39;, author: an._id }],
    });
    console.log(&#96;Seeded: 2 users, &#36;{rooms.length} rooms, 1 booking&#96;);
  } finally { await mongoose.disconnect(); }
}
seed().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// models/Booking.js (khởi đầu — chứa sẵn LỖI C2)</span>
const mongoose = require(&#39;mongoose&#39;);

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    <span class="tok-comment">// LỖI C2: gõ sai tên model (&#39;Users&#39; số nhiều thay vì &#39;User&#39;)</span>
    author: { type: mongoose.Schema.Types.ObjectId, ref: &#39;Users&#39;, required: true },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: &#39;Room&#39;, required: true },
    borrower: { type: mongoose.Schema.Types.ObjectId, ref: &#39;User&#39;, required: true },
    purpose: { type: String, required: true, trim: true },
    slot: { type: String, required: true, enum: [&#39;S1&#39;, &#39;S2&#39;, &#39;S3&#39;, &#39;S4&#39;] },
    date: { type: String, required: true },
    notes: { type: [noteSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model(&#39;Booking&#39;, bookingSchema);

<span class="tok-comment">// server.js (khởi đầu — chứa sẵn LỖI A, LỖI B, LỖI C + các TODO)</span>
const express = require(&#39;express&#39;);
const mongoose = require(&#39;mongoose&#39;);
const User = require(&#39;./models/User&#39;);
const Room = require(&#39;./models/Room&#39;);
const Booking = require(&#39;./models/Booking&#39;);

const app = express();
app.use(express.json());

<span class="tok-comment">// TODO (Nhiệm vụ 5): thêm lọc building, minSeats, q (regex) và phân trang page/limit</span>
app.get(&#39;/api/rooms&#39;, async (req, res) =&gt; {
  const rooms = await Room.find().sort({ code: 1 });
  res.json(rooms);
});

app.post(&#39;/api/rooms&#39;, async (req, res) =&gt; {
  const room = await Room.create(req.body);
  res.status(201).json(room);
});

app.get(&#39;/api/rooms/:id&#39;, async (req, res) =&gt; {
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ error: &#39;Room not found&#39; });
  res.json(room);
});

<span class="tok-comment">// LỖI A: thiếu runValidators: true và returnDocument: &#39;after&#39;</span>
app.patch(&#39;/api/rooms/:id&#39;, async (req, res) =&gt; {
  const updated = await Room.findByIdAndUpdate(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: &#39;Room not found&#39; });
  res.json(updated);
});

<span class="tok-comment">// TODO (Nhiệm vụ 5): thêm DELETE /api/rooms/:id</span>

<span class="tok-comment">// LỖI C1: populate(&#39;borrower&#39;) không chọn lọc trường nên làm lộ passwordHash</span>
app.get(&#39;/api/bookings&#39;, async (req, res) =&gt; {
  const bookings = await Booking.find().populate(&#39;room&#39;).populate(&#39;borrower&#39;);
  res.json(bookings);
});

<span class="tok-comment">// Route kiểm chứng LỖI C2: sẽ nổ MissingSchemaError vì ref là &#39;Users&#39;</span>
app.get(&#39;/api/bookings/with-notes&#39;, async (req, res) =&gt; {
  const bookings = await Booking.find()
    .populate(&#39;room&#39;, &#39;code name&#39;)
    .populate(&#39;borrower&#39;, &#39;name studentCode email&#39;)
    .populate(&#39;notes.author&#39;, &#39;name studentCode&#39;);
  res.json(bookings);
});

<span class="tok-comment">// LỖI B: trả thẳng 500 cho mọi lỗi (CastError, ValidationError và trùng unique 11000)</span>
app.use((err, req, res, next) =&gt; {
  res.status(500).json({ error: err.message });
});

async function start() {
  const uri = process.env.MONGODB_URI || &#39;mongodb://127.0.0.1:27017/labflow_lab3&#39;;
  const port = Number(process.env.PORT || 9999);
  await mongoose.connect(uri);
  await Promise.all([User.init(), Room.init(), Booking.init()]);
  app.listen(port, &#39;127.0.0.1&#39;, () =&gt; console.log(&#96;LabFlow starter listening on port &#36;{port}&#96;));
}
start().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<div class="callout warn"><p><strong>Khác biệt Express 5 và Express 4:</strong> Khoá học dùng <strong>Express 5.3.0</strong> — lỗi ném trong handler <code>async</code> tự động chảy xuống middleware xử lý lỗi 4 tham số (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware">Bài 2.2</a>). Nếu máy trên lớp bạn dùng Express 4 (sinh từ Express Generator), hãy bọc mỗi handler <code>async</code> trong <code>try { ... } catch (err) { next(err); }</code>, nếu không request sẽ treo cứng! Ngoài ra, dòng <code>await Promise.all([User.init(), Room.init(), Booking.init()])</code> đợi MongoDB dựng xong chỉ mục <code>unique</code> trước khi nhận request, tránh trường hợp test chèn trùng ngay giây đầu mà chưa bắt được lỗi 11000.</p></div>

<h3>🛠 Các nhiệm vụ</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">CRUD trong mongosh</span><span class="lz-d">Chèn phòng, lọc <code>$gte</code>, tận mắt thấy bẫy <code>replaceOne</code> vs <code>$set</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Driver Node chính thức</span><span class="lz-d">Dùng <code>MongoClient</code> truy vấn regex, <code>skip/limit</code> và <code>$lookup</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Model Mongoose 9</span><span class="lz-d">Thiết kế <code>User</code>, <code>Room</code>, <code>Booking</code> có validation và <code>ref</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Bắt &amp; sửa 3 sự cố</span><span class="lz-d">Tái hiện rồi sửa lỗi bỏ validator, nổ 500 và rò rỉ <code>passwordHash</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">CRUD đủ &amp; Populate</span><span class="lz-d">Thêm lọc/phân trang, xoá phòng, populate 3 nhánh và thử tham chiếu mồ côi.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Verify &amp; chuẩn PE</span><span class="lz-d">Chạy 10 kiểm thử tự động và kiểm tra gói nộp bài PE sạch.</span></div>
</div>

<h4>Nhiệm vụ 1 — Thực hành CRUD trong <code>mongosh</code> và thấy tận mắt bẫy <code>replaceOne</code> vs <code>$set</code></h4>
<p><strong>Vì sao làm bước này:</strong> Trước khi để Mongoose che bớt chi tiết CSDL, bạn cần trực tiếp chạm vào document (tài liệu) và toán tử cập nhật của MongoDB (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-3-2-nosql-mongodb">Slot 3.2</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-1-mongodb-crud">⭐ Chuyên sâu 3.1</a>). Để ý mảng <code>equipment</code> (thiết bị) được <em>nhúng thẳng</em> trong mỗi phòng vì nó nhỏ, có giới hạn và luôn đọc chung với phòng.</p>
<p>Mở <code>mongosh mongodb://127.0.0.1:27017/labflow_lab3</code> (hoặc <code>docker exec -it sdn-mongo mongosh labflow_lab3</code>) rồi gõ lần lượt 9 lệnh sau (bắt đầu bằng <code>db.rooms.drop()</code> để dọn sạch collection cũ nếu bạn chạy lại từ đầu):</p>
<pre><code class="language-javascript">db.rooms.drop()
db.rooms.insertMany([
  { code: &quot;AL-301&quot;, name: &quot;AI &amp; Embedded Lab&quot;, building: &quot;Alpha&quot;, seats: 36, equipment: [&quot;Projector&quot;, &quot;AC&quot;] },
  { code: &quot;BE-204&quot;, name: &quot;Web Backend Studio&quot;, building: &quot;Beta&quot;, seats: 40, equipment: [&quot;Projector&quot;, &quot;Whiteboard&quot;] },
  { code: &quot;DE-102&quot;, name: &quot;AI Vision Lab&quot;, building: &quot;Delta&quot;, seats: 24, equipment: [&quot;GPU Workstation&quot;] },
  { code: &quot;TEMP-01&quot;, name: &quot;Draft Room&quot;, building: &quot;Beta&quot;, seats: 18, equipment: [&quot;Fan&quot;] }
])
db.rooms.find({ seats: { $gte: 30 } }, { _id: 0, code: 1, seats: 1, equipment: 1 }).sort({ code: 1 })
db.rooms.updateOne({ code: &quot;AL-301&quot; }, { $set: { seats: 45 } })
db.rooms.findOne({ code: &quot;AL-301&quot; }, { _id: 0, code: 1, seats: 1, equipment: 1 })
db.rooms.replaceOne({ code: &quot;TEMP-01&quot; }, { code: &quot;TEMP-01&quot;, name: &quot;Replaced Only&quot; })
db.rooms.findOne({ code: &quot;TEMP-01&quot; }, { _id: 0 })
db.rooms.deleteOne({ code: &quot;TEMP-01&quot; })
db.rooms.countDocuments()</code></pre>

<p><strong>Output mong đợi</strong> (chạy thật trên MongoDB 7.0.48; các mã <code>ObjectId</code> trên máy bạn sẽ là chuỗi 24 ký tự hex khác, và <code>db.rooms.drop()</code> trả <code>true</code> — hoặc <code>false</code> trên bản shell cũ khi collection chưa tồn tại):</p>
<div class="out">labflow_lab3&gt; db.rooms.drop()
true
labflow_lab3&gt; db.rooms.insertMany([
      { code: &quot;AL-301&quot;, name: &quot;AI &amp; Embedded Lab&quot;, building: &quot;Alpha&quot;, seats: 36, equipment: [&quot;Projector&quot;, &quot;AC&quot;] },
      { code: &quot;BE-204&quot;, name: &quot;Web Backend Studio&quot;, building: &quot;Beta&quot;, seats: 40, equipment: [&quot;Projector&quot;, &quot;Whiteboard&quot;] },
      { code: &quot;DE-102&quot;, name: &quot;AI Vision Lab&quot;, building: &quot;Delta&quot;, seats: 24, equipment: [&quot;GPU Workstation&quot;] },
      { code: &quot;TEMP-01&quot;, name: &quot;Draft Room&quot;, building: &quot;Beta&quot;, seats: 18, equipment: [&quot;Fan&quot;] }
    ])
{
  acknowledged: true,
  insertedIds: {
    &#39;0&#39;: ObjectId(&#39;&lt;id&gt;&#39;),
    &#39;1&#39;: ObjectId(&#39;&lt;id&gt;&#39;),
    &#39;2&#39;: ObjectId(&#39;&lt;id&gt;&#39;),
    &#39;3&#39;: ObjectId(&#39;&lt;id&gt;&#39;)
  }
}
labflow_lab3&gt; db.rooms.find({ seats: { $gte: 30 } }, { _id: 0, code: 1, seats: 1, equipment: 1 }).sort({ code: 1 })
[
  { code: &#39;AL-301&#39;, seats: 36, equipment: [ &#39;Projector&#39;, &#39;AC&#39; ] },
  { code: &#39;BE-204&#39;, seats: 40, equipment: [ &#39;Projector&#39;, &#39;Whiteboard&#39; ] }
]
labflow_lab3&gt; db.rooms.updateOne({ code: &quot;AL-301&quot; }, { $set: { seats: 45 } })
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}
labflow_lab3&gt; db.rooms.findOne({ code: &quot;AL-301&quot; }, { _id: 0, code: 1, seats: 1, equipment: 1 })
{ code: &#39;AL-301&#39;, seats: 45, equipment: [ &#39;Projector&#39;, &#39;AC&#39; ] }
labflow_lab3&gt; db.rooms.replaceOne({ code: &quot;TEMP-01&quot; }, { code: &quot;TEMP-01&quot;, name: &quot;Replaced Only&quot; })
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}
labflow_lab3&gt; db.rooms.findOne({ code: &quot;TEMP-01&quot; }, { _id: 0 })
{ code: &#39;TEMP-01&#39;, name: &#39;Replaced Only&#39; }
labflow_lab3&gt; db.rooms.deleteOne({ code: &quot;TEMP-01&quot; })
{ acknowledged: true, deletedCount: 1 }
labflow_lab3&gt; db.rooms.countDocuments()
3</div>
<p>Hãy nhìn kỹ kết quả của <code>TEMP-01</code> sau <code>replaceOne</code>: toàn bộ các trường <code>building</code>, <code>seats</code> và <code>equipment</code> đã bốc hơi vì <code>replaceOne</code> thay nguyên cả tài liệu. Ngược lại, <code>AL-301</code> vẫn giữ nguyên mảng <code>equipment</code> vì <code>updateOne</code> dùng toán tử <code>$set</code>.</p>
<p><strong>Đạt khi:</strong> <code>AL-301</code> đổi sang <code>seats: 45</code> mà không mất <code>equipment</code>, <code>TEMP-01</code> chỉ còn <code>{ code, name }</code> sau <code>replaceOne</code> trước khi bị xoá, và <code>db.rooms.countDocuments()</code> trả về <code>3</code>. <em>Lưu ý thứ tự dữ liệu:</em> <strong>Nhiệm vụ 2 dùng trực tiếp 3 phòng còn lại của Nhiệm vụ 1</strong> (gồm <code>AL-301</code> đang ở mức <code>seats: 45</code>); đừng chạy <code>node seed.js</code> ở giữa hai nhiệm vụ — nếu lỡ chạy lại <code>seed.js</code> thì hãy làm lại Nhiệm vụ 1 (bắt đầu từ <code>db.rooms.drop()</code>).</p>

<h4>Nhiệm vụ 2 — Truy vấn bằng driver Node.js chính thức (<code>mongodb</code>): regex, phân trang và <code>$lookup</code></h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-3-3-node-mongodb">Slot 3.3</a> kiểm tra trực tiếp driver <code>mongodb</code> thuần — <code>MongoClient</code>, cursor (con trỏ truy vấn, phải gọi <code>.toArray()</code>), biểu thức chính quy (regex), phân trang <code>skip/limit</code> và phép nối ngoài trái (left outer join) <code>$lookup</code>. Nhiều bạn hay quên <code>await</code> hoặc quên đóng kết nối trong <code>finally</code> khiến script treo mãi không thoát.</p>
<p><strong>Điều kiện dữ liệu:</strong> Nhiệm vụ 2 dùng dữ liệu <code>rooms</code> của Nhiệm vụ 1 (<code>AL-301</code> có <code>seats: 45</code>, <code>BE-204</code>, <code>DE-102</code>); nếu bạn đã chạy lại <code>node seed.js</code> ở giữa thì hãy làm lại Nhiệm vụ 1 trước để số ghế và kết quả trang 2 khớp mẫu. Trong <code>mongosh labflow_lab3</code>, chèn thêm 1 phòng (<code>AL-405</code>) và dọn sạch rồi chèn 3 bản ghi đặt phòng thô (có cố tình chèn 1 mã phòng không tồn tại <code>ZZ-404</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Chạy trong mongosh labflow_lab3 ngay sau Nhiệm vụ 1, trước khi chạy driver-report.js</span>
db.rooms.insertOne({ code: &quot;AL-405&quot;, name: &quot;IoT Prototyping Room&quot;, building: &quot;Alpha&quot;, seats: 30, equipment: [&quot;Projector&quot;] });
db.bookings_raw.drop();
db.bookings_raw.insertMany([
  { studentCode: &quot;SE180101&quot;, roomCode: &quot;AL-301&quot;, slot: &quot;S2&quot; },
  { studentCode: &quot;SE180205&quot;, roomCode: &quot;DE-102&quot;, slot: &quot;S3&quot; },
  { studentCode: &quot;SE180999&quot;, roomCode: &quot;ZZ-404&quot;, slot: &quot;S1&quot; }
]);</code></pre>
<p>Sau đó hoàn thiện 3 chỗ <code>TODO</code> trong <code>driver-report.js</code> rồi chạy <code>node --env-file=.env driver-report.js</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// driver-report.js (khung khởi đầu)</span>
const { MongoClient } = require(&#39;mongodb&#39;);
const uri = process.env.MONGODB_URI || &#39;mongodb://127.0.0.1:27017/labflow_lab3&#39;;

async function main() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db();
    <span class="tok-comment">// TODO 2.1: tìm phòng khớp /ai/i, chỉ lấy { _id: 0, code: 1, name: 1, seats: 1 }</span>
    <span class="tok-comment">// TODO 2.2: sắp xếp code: 1, phân trang page=2, size=2 bằng skip + limit</span>
    <span class="tok-comment">// TODO 2.3: aggregate bookings_raw với $lookup -&gt; rooms (roomCode = code)</span>
  } finally {
    await client.close();
  }
}
main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<ol>
<li>Tìm các phòng có <code>name</code> khớp <code>/ai/i</code> (không phân biệt hoa thường), ẩn <code>_id</code>, chỉ lấy <code>code</code>, <code>name</code>, <code>seats</code> và sắp xếp <code>code: 1</code>.</li>
<li>Phân trang danh sách phòng theo <code>code: 1</code> với <code>page = 2, size = 2</code> bằng <code>.skip((page - 1) * size).limit(size).toArray()</code> (nhớ MongoDB áp <code>skip</code> trước <code>limit</code>).</li>
<li>Chạy <code>bookingsRaw.aggregate(...)</code> với <code>$lookup</code> nối <code>from: &#39;rooms&#39;</code>, <code>localField: &#39;roomCode&#39;</code>, <code>foreignField: &#39;code&#39;</code>, <code>as: &#39;roomInfo&#39;</code>, rồi rút ra <code>studentCode</code>, <code>roomCode</code>, <code>slot</code> và <code>roomName</code> (trả <code>null</code> nếu không khớp phòng nào).</li>
</ol>

<p><strong>Output mong đợi:</strong></p>
<div class="out">=== 1. Regex /ai/i ===
[
  {
    &quot;code&quot;: &quot;AL-301&quot;,
    &quot;name&quot;: &quot;AI &amp; Embedded Lab&quot;,
    &quot;seats&quot;: 45
  },
  {
    &quot;code&quot;: &quot;DE-102&quot;,
    &quot;name&quot;: &quot;AI Vision Lab&quot;,
    &quot;seats&quot;: 24
  }
]

=== 2. Pagination (page=2, size=2) ===
[
  {
    &quot;code&quot;: &quot;BE-204&quot;,
    &quot;name&quot;: &quot;Web Backend Studio&quot;,
    &quot;seats&quot;: 40
  },
  {
    &quot;code&quot;: &quot;DE-102&quot;,
    &quot;name&quot;: &quot;AI Vision Lab&quot;,
    &quot;seats&quot;: 24
  }
]

=== 3. $lookup bookings_raw -&gt; rooms ===
[
  {
    &quot;studentCode&quot;: &quot;SE180101&quot;,
    &quot;roomCode&quot;: &quot;AL-301&quot;,
    &quot;slot&quot;: &quot;S2&quot;,
    &quot;roomName&quot;: &quot;AI &amp; Embedded Lab&quot;
  },
  {
    &quot;studentCode&quot;: &quot;SE180205&quot;,
    &quot;roomCode&quot;: &quot;DE-102&quot;,
    &quot;slot&quot;: &quot;S3&quot;,
    &quot;roomName&quot;: &quot;AI Vision Lab&quot;
  },
  {
    &quot;studentCode&quot;: &quot;SE180999&quot;,
    &quot;roomCode&quot;: &quot;ZZ-404&quot;,
    &quot;slot&quot;: &quot;S1&quot;,
    &quot;roomName&quot;: null
  }
]</div>
<p><strong>Đạt khi:</strong> Regex trả đúng 2 phòng AI, trang 2 bỏ qua <code>AL-301</code> và <code>AL-405</code> để trả <code>BE-204</code> và <code>DE-102</code>, phép nối <code>$lookup</code> vẫn giữ dòng <code>SE180999</code> với <code>"roomName": null</code> (đúng bản chất left outer join), và tiến trình Node tự thoát gọn nhờ <code>client.close()</code> nằm trong <code>finally</code>.</p>

<h4>Nhiệm vụ 3 — Thiết kế Schema &amp; Model Mongoose 9 (<code>User</code>, <code>Room</code>, <code>Booking</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Mọi đề thi PE SDN302 đều yêu cầu định nghĩa schema Mongoose chặt chẽ có validation và tham chiếu (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-4-1-mongoose">Slot 4.1</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-5-1-population">Slot 5.1</a>, <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-2-mongoose">⭐ Chuyên sâu 3.2</a>). Đây là lúc bạn chốt ranh giới nhúng (mảng <code>equipment</code> của <code>Room</code>, mảng <code>notes</code> ngắn của <code>Booking</code>) với tham chiếu (<code>room</code> → <code>&#39;Room&#39;</code>, <code>borrower</code> → <code>&#39;User&#39;</code>, <code>notes.author</code> → <code>&#39;User&#39;</code>).</p>
<p>Soát lại thiết kế schema và ràng buộc các trường trên 3 tệp model trong thư mục <code>models/</code>. <strong>Lưu ý quan trọng:</strong> ở Nhiệm vụ 3 bạn chỉ thiết kế và đối chiếu các trường, kiểu dữ liệu, validator và ranh giới nhúng/tham chiếu — <strong>chưa thêm <code>select: false</code></strong> cho <code>User.passwordHash</code> và <strong>chưa đổi <code>ref: &#39;Users&#39;</code></strong> trong <code>Booking</code>, để còn giữ hai lỗi khởi đầu sang Nhiệm vụ 4 tự tay tái hiện Lỗi C1/C2 rồi mới sửa tại đó:</p>
<pre><code class="language-javascript"><span class="tok-comment">// models/User.js — đối chiếu các trường (chưa thêm select: false ở bước này)</span>
<span class="tok-comment">// - studentCode: String, required, unique, trim</span>
<span class="tok-comment">// - name:        String, required, trim</span>
<span class="tok-comment">// - email:       String, required, unique, lowercase, trim</span>
<span class="tok-comment">// - passwordHash: String, required   &lt;-- sẽ thêm select: false ở Nhiệm vụ 4 sau khi tái hiện Lỗi C1</span>

<span class="tok-comment">// models/Room.js — đối chiếu các trường</span>
<span class="tok-comment">// - code:      String, required, unique, uppercase, trim</span>
<span class="tok-comment">// - name:      String, required, trim</span>
<span class="tok-comment">// - building:  String, required, enum: [&#39;Alpha&#39;, &#39;Beta&#39;, &#39;Delta&#39;]</span>
<span class="tok-comment">// - seats:     Number, required, min: [1, &#39;seats must be &gt;= 1&#39;], max: 120</span>
<span class="tok-comment">// - equipment: [String], default: []</span>
<span class="tok-comment">// - status:    String, enum: [&#39;AVAILABLE&#39;, &#39;MAINTENANCE&#39;], default: &#39;AVAILABLE&#39;</span>

<span class="tok-comment">// models/Booking.js — subdocument notes nhúng + các tham chiếu</span>
<span class="tok-comment">// - room:     ObjectId, ref: &#39;Room&#39;, required</span>
<span class="tok-comment">// - borrower: ObjectId, ref: &#39;User&#39;, required</span>
<span class="tok-comment">// - slot:     String, required, enum: [&#39;S1&#39;, &#39;S2&#39;, &#39;S3&#39;, &#39;S4&#39;]</span>
<span class="tok-comment">// - notes:    [{ text: String (required), author: ObjectId }]  &lt;-- giữ ref: &#39;Users&#39; cho Lỗi C2 Nhiệm vụ 4 rồi mới sửa thành &#39;User&#39;</span></code></pre>
<p><strong>Đạt khi:</strong> Cả 3 schema khớp các trường/validator ở trên, bật <code>{ timestamps: true }</code>, đăng ký tên model số ít viết hoa chữ đầu (<code>&#39;User&#39;</code>, <code>&#39;Room&#39;</code>, <code>&#39;Booking&#39;</code> — Mongoose tự ánh xạ thành các collection viết thường số nhiều <code>users</code>, <code>rooms</code>, <code>bookings</code>), nhúng <code>equipment</code> và <code>notes</code> còn tham chiếu <code>room</code> và <code>borrower</code>, và vẫn giữ nguyên 2 lỗi starter (<code>passwordHash</code> chưa có <code>select: false</code>, <code>notes.author</code> còn <code>ref: &#39;Users&#39;</code>) để tái hiện ở Nhiệm vụ 4.</p>

<h4>Nhiệm vụ 4 — Bắt lỗi thực chiến: Tái hiện và sửa 3 sự cố Mongoose trong mã khởi đầu</h4>
<p><strong>Vì sao làm bước này:</strong> Đọc lỗi từ log và sửa sự cố là kỹ năng ăn tiền nhất khi đi làm OJT lẫn trong 25 phút cuối phòng thi PE. Khoan sửa vội — hãy chạy chính bộ mã khởi đầu bị lỗi (<code>node seed.js</code> rồi <code>node server.js</code>) và bắn các lệnh <code>curl</code> sau để thấy tận mắt Lỗi A, B1, B2, C1 và C2 xảy ra:</p>
<pre><code class="language-bash"><span class="tok-comment"># Thay &lt;ROOM_ID&gt; bằng _id thật của AL-301 lấy từ kết quả GET /api/rooms</span>
curl -s http://127.0.0.1:9999/api/rooms

<span class="tok-comment"># 1. Kích hoạt Lỗi A: số ghế âm vẫn lọt vào DB mà API lại trả về số ghế CŨ!</span>
curl -i -X PATCH http://127.0.0.1:9999/api/rooms/&lt;ROOM_ID&gt; -H &quot;Content-Type: application/json&quot; -d &#39;{&quot;seats&quot;:-5}&#39;
curl -s http://127.0.0.1:9999/api/rooms/&lt;ROOM_ID&gt;

<span class="tok-comment"># 2. Kích hoạt Lỗi B1 (ObjectId sai -&gt; 500 CastError) và Lỗi B2 (trùng mã phòng AL-301 -&gt; 500 E11000)</span>
curl -i http://127.0.0.1:9999/api/rooms/abc-khong-hop-le
curl -i -X POST http://127.0.0.1:9999/api/rooms -H &quot;Content-Type: application/json&quot; -d &#39;{&quot;code&quot;:&quot;AL-301&quot;,&quot;name&quot;:&quot;Duplicate Lab&quot;,&quot;building&quot;:&quot;Alpha&quot;,&quot;seats&quot;:20}&#39;

<span class="tok-comment"># 3. Kích hoạt Lỗi C1 (lộ passwordHash) và Lỗi C2 (MissingSchemaError)</span>
curl -s http://127.0.0.1:9999/api/bookings
curl -i http://127.0.0.1:9999/api/bookings/with-notes</code></pre>

<p><strong>Output mong đợi trên bộ mã khởi đầu BỊ LỖI</strong> (chép từ lần chạy thật <code>chay/sdn302-lab-3/khoi-dau/chay-loi.mjs</code> sau khi chạy <code>node seed.js</code>):</p>
<div class="out">=== BUG A: PATCH /api/rooms/&lt;id&gt; {&quot;seats&quot;: -5} ===
PATCH status: 200
PATCH response seats (OLD value): 36
GET after PATCH seats (SAVED IN DB!): -5

=== BUG B1: GET /api/rooms/abc-khong-hop-le ===
status: 500
body: {&quot;error&quot;:&quot;Cast to ObjectId failed for value &#92;&quot;abc-khong-hop-le&#92;&quot; (type string) at path &#92;&quot;_id&#92;&quot; for model &#92;&quot;Room&#92;&quot;&quot;}

=== BUG B2: POST /api/rooms (duplicate code AL-301) ===
status: 500
body: {&quot;error&quot;:&quot;E11000 duplicate key error collection: labflow_lab3.rooms index: code_1 dup key: { code: &#92;&quot;AL-301&#92;&quot; }&quot;}

=== BUG C1: GET /api/bookings (leaks passwordHash) ===
status: 200
borrower keys: _id, studentCode, name, email, passwordHash, createdAt, updatedAt, __v
borrower.passwordHash: $demo_hash_only_chuong5_moi_bam_1

=== BUG C2: GET /api/bookings/with-notes (wrong ref) ===
status: 500
body: {&quot;error&quot;:&quot;Schema hasn&#39;t been registered for model &#92;&quot;Users&#92;&quot;.&#92;nUse mongoose.model(name, schema)&quot;}</div>

<div class="callout warn"><p><strong>Dừng lại tự chẩn đoán từ log trước khi sửa mã:</strong></p><ul><li><strong>Lỗi A:</strong> Vì sao <code>PATCH</code> trả về <code>200</code> kèm số ghế <em>cũ</em> (<code>36</code>) nhưng trong MongoDB lại lưu <code>-5</code> — dù <code>models/Room.js</code> đã khai báo <code>min: [1, ...]</code>? (Hãy gọi tên hai hành vi mặc định của <code>findByIdAndUpdate</code>.)</li><li><strong>Lỗi B1 &amp; B2:</strong> So sánh hai thông báo lỗi <code>500</code> ở trên. Vì sao chỉ kiểm tra <code>err.name === &#39;ValidationError&#39;</code> sẽ bỏ lọt <em>cả</em> ObjectId sai lẫn lỗi trùng <code>unique: true</code>?</li><li><strong>Lỗi C2:</strong> Đọc dòng <code>Schema hasn&#39;t been registered for model &quot;Users&quot;</code> — tệp nào đăng ký tên model, và tệp nào đang gõ sai <code>ref</code>?</li></ul></div>

<p>Giờ hãy lần lượt chẩn đoán và sửa cả ba lỗi:</p>
<ol>
<li><strong>Sửa Lỗi A:</strong> Trong <code>PATCH /api/rooms/:id</code>, truyền thêm tuỳ chọn <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code> vào <code>Room.findByIdAndUpdate(...)</code>. (Lưu ý trên Mongoose 9.11.4: dùng <code>{ new: true }</code> vẫn chạy nhưng in cảnh báo deprecated — hãy dùng <code>returnDocument: &#39;after&#39;</code> để sạch log.)</li>
<li><strong>Sửa Lỗi B:</strong> Nâng cấp error handler 4 tham số để phân loại lỗi: <code>err.name === &#39;CastError&#39;</code> → trả <code>400</code>, <code>err.name === &#39;ValidationError&#39;</code> → trả <code>400</code> kèm mảng <code>details</code>, và <code>err.code === 11000</code> (lỗi trùng chỉ mục <code>unique: true</code> từ MongoDB) → trả <code>409 Conflict</code>.</li>
<li><strong>Sửa Lỗi C1 &amp; C2:</strong> Đặt <code>select: false</code> cho <code>passwordHash</code> trong <code>models/User.js</code>, sửa <code>ref: &#39;Users&#39;</code> thành <code>ref: &#39;User&#39;</code> trong <code>models/Booking.js</code>, đồng thời ghi rõ danh sách trường cho phép trong <code>GET /api/bookings</code>: <code>.populate(&#39;room&#39;, &#39;code name building seats&#39;).populate(&#39;borrower&#39;, &#39;name studentCode email&#39;).populate(&#39;notes.author&#39;, &#39;name studentCode&#39;)</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Bắn lại các lệnh <code>curl</code> trên thì <code>seats: -5</code> bị chặn trả <code>400</code>, ID sai định dạng trả <code>400</code>, tạo trùng <code>POST /api/rooms</code> với <code>code: &quot;AL-301&quot;</code> trả <code>409</code> (<code>Duplicate value for code</code>), <code>GET /api/bookings</code> trả <code>200</code> đầy đủ <code>room</code> + <code>borrower</code> + <code>notes[0].author</code> và không hề xuất hiện trường <code>passwordHash</code>.</p>

<h4>Nhiệm vụ 5 — Hoàn thiện CRUD phòng (lọc, regex, phân trang, xoá) &amp; kiểm chứng tham chiếu mồ côi</h4>
<p><strong>Vì sao làm bước này:</strong> Gom trọn các mẫu CRUD và populate nhiều cấp thường xuất hiện trong PE SDN302 (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-3-2-mongoose">⭐ Chuyên sâu 3.2</a> &amp; <a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-goc-5-1-population">Slot 5.1</a>).</p>
<p>Hoàn thiện thêm vào <code>server.js</code>:</p>
<ul>
<li><code>GET /api/rooms</code> hỗ trợ <code>?building=Alpha&amp;minSeats=20&amp;q=ai&amp;page=1&amp;limit=2</code>. Nhớ thoát các ký tự đặc biệt regex của <code>req.query.q</code> bằng <code>String(req.query.q).replace(/[.*+?^&#36;{}()|[&#92;]&#92;&#92;]/g, &#39;&#92;&#92;$&amp;&#39;)</code> trước khi ghép <code>{ $regex: safe, $options: &#39;i&#39; }</code> (tránh lỗi cú pháp regex như <code>?q=[</code> và tấn công ReDoS — từ chối dịch vụ bằng biểu thức chính quy), và trả về <code>{ page, limit, total, items }</code>.</li>
<li><code>DELETE /api/rooms/:id</code> trả <code>200</code> kèm <code>{ deleted: true, code: deleted.code }</code> hoặc <code>404</code> nếu không tìm thấy.</li>
<li><code>POST /api/bookings</code> kiểm tra cả <code>room</code> lẫn <code>borrower</code> có tồn tại thật trong DB (trả <code>404</code> nếu thiếu) rồi mới tạo và trả bản đã populate với mã <code>201</code>.</li>
</ul>
<p>Chạy lại <code>node seed.js</code>, khởi động lại <code>node server.js</code> rồi kiểm tra <code>GET /api/rooms</code> (kèm trường hợp ký tự đặc biệt <code>?q=%5B</code> cho dấu <code>[</code>) và <code>GET /api/bookings</code> — sau đó thử xoá phòng <code>AL-301</code> rồi gọi lại <code>GET /api/bookings</code> để tận mắt thấy <strong>dangling reference</strong> (tham chiếu mồ côi: <code>room</code> biến thành <code>null</code>):</p>
<pre><code class="language-bash">curl -s &quot;http://127.0.0.1:9999/api/rooms?q=ai&amp;minSeats=20&amp;page=1&amp;limit=2&quot;
curl -i &quot;http://127.0.0.1:9999/api/rooms?q=%5B&quot;
curl -s http://127.0.0.1:9999/api/bookings</code></pre>

<p><strong>Output mong đợi của <code>GET /api/bookings</code></strong> (lưu ý: mã <code>_id</code> và thời gian đã rút gọn thành <code>&lt;id&gt;</code>/<code>&lt;iso-time&gt;</code>, đồng thời đã lược bớt khoá phiên bản nội bộ <code>&quot;__v&quot;: 0</code> của Mongoose cho gọn — trên máy bạn thấy thêm <code>&quot;__v&quot;: 0</code> trên booking, room hoặc user là hoàn toàn bình thường):</p>
<div class="out">[
  {
    &quot;_id&quot;: &quot;&lt;id&gt;&quot;,
    &quot;room&quot;: {
      &quot;_id&quot;: &quot;&lt;id&gt;&quot;,
      &quot;code&quot;: &quot;AL-301&quot;,
      &quot;name&quot;: &quot;AI &amp; Embedded Lab&quot;,
      &quot;building&quot;: &quot;Alpha&quot;,
      &quot;seats&quot;: 36
    },
    &quot;borrower&quot;: {
      &quot;_id&quot;: &quot;&lt;id&gt;&quot;,
      &quot;studentCode&quot;: &quot;SE180101&quot;,
      &quot;name&quot;: &quot;Nguyen Minh Cuong&quot;,
      &quot;email&quot;: &quot;cuongnm@fpt.edu.vn&quot;
    },
    &quot;purpose&quot;: &quot;On thi PE SDN302&quot;,
    &quot;slot&quot;: &quot;S2&quot;,
    &quot;date&quot;: &quot;2026-12-10&quot;,
    &quot;notes&quot;: [
      {
        &quot;text&quot;: &quot;Can them 2 day HDMI&quot;,
        &quot;author&quot;: {
          &quot;_id&quot;: &quot;&lt;id&gt;&quot;,
          &quot;studentCode&quot;: &quot;SE180205&quot;,
          &quot;name&quot;: &quot;Tran Bao An&quot;
        }
      }
    ],
    &quot;createdAt&quot;: &quot;&lt;iso-time&gt;&quot;,
    &quot;updatedAt&quot;: &quot;&lt;iso-time&gt;&quot;
  }
]</div>
<p><strong>Đạt khi:</strong> <code>GET /api/rooms?q=%5B</code> trả <code>200</code> (với <code>total: 0</code>, không được <code>500</code>), <code>GET /api/bookings</code> populate sạch cả <code>room</code>, <code>borrower</code> và <code>notes[0].author</code> mà không có <code>passwordHash</code>, và sau khi xoá phòng <code>AL-301</code> thì <code>booking.room</code> thành <code>null</code> chứ không làm sập API. <strong>Trước khi sang Nhiệm vụ 6:</strong> nhớ chạy lại <code>node seed.js</code> để khôi phục phòng <code>AL-301</code> (không cần khởi động lại <code>server.js</code>).</p>

<h4>Nhiệm vụ 6 — Chạy bộ kiểm thử tự động (<code>verify.mjs</code>) và rà soát quy tắc nộp bài PE</h4>
<p><strong>Vì sao làm bước này:</strong> Trong phòng thi PE 85 phút (<a href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-7-1-exam-question-bank">Bài 7.1</a>), bấm tay từng trường hợp biên trong Postman rất dễ sót lỗi ngầm, còn nộp dính <code>node_modules/</code> hoặc <code>.env</code> có thể bị chấm 0 điểm. Hãy dùng một script <code>fetch</code> chạy trong chưa đầy 1 giây để kiểm cả 10 kịch bản.</p>
<p>Tạo tệp <code>verify.mjs</code> bên dưới, chạy <code>node seed.js</code>, bật <code>node server.js</code> ở terminal 1, rồi chạy <code>node verify.mjs</code> ở terminal 2:</p>
<div class="callout warn"><p><strong>Khi chạy lại <code>verify.mjs</code>:</strong> Vì <code>verify.mjs</code> ghi dữ liệu thật vào MongoDB (bước 1 tạo phòng <code>AL-405</code> và bước 10 xoá phòng <code>AL-301</code>), chạy liên tiếp lần hai sẽ rớt ngay ở bước 1 (<code>POST</code> trả <code>409</code> thay vì <code>201</code>). <strong>Mỗi lần chạy lại <code>verify.mjs</code> phải chạy <code>node seed.js</code> trước</strong> — không cần restart <code>server.js</code>.</p></div>
<pre><code class="language-javascript"><span class="tok-comment">// verify.mjs — 10 bước kiểm thử tự động gọi tới http://127.0.0.1:9999</span>
import assert from &#39;node:assert/strict&#39;;
const BASE = process.env.BASE_URL || &#39;http://127.0.0.1:9999&#39;;

async function req(method, urlPath, body) {
  const res = await fetch(&#96;&#36;{BASE}&#36;{urlPath}&#96;, {
    method,
    headers: body ? { &#39;Content-Type&#39;: &#39;application/json&#39; } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
}

async function run() {
  const created = await req(&#39;POST&#39;, &#39;/api/rooms&#39;, {
    code: &#39;al-405&#39;, name: &#39;IoT Prototyping Room&#39;, building: &#39;Alpha&#39;, seats: 30,
    equipment: [&#39;Soldering Kit&#39;, &#39;Projector&#39;],
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.code, &#39;AL-405&#39;);
  const newRoomId = created.data._id;
  console.log(&#96;[PASS] POST /api/rooms valid -&gt; &#36;{created.status} (code=&#36;{created.data.code}, seats=&#36;{created.data.seats})&#96;);

  const dup = await req(&#39;POST&#39;, &#39;/api/rooms&#39;, { code: &#39;AL-405&#39;, name: &#39;Duplicate Room&#39;, building: &#39;Alpha&#39;, seats: 20 });
  assert.equal(dup.status, 409);
  console.log(&#96;[PASS] POST /api/rooms duplicate code -&gt; &#36;{dup.status} &#36;{JSON.stringify(dup.data)}&#96;);

  const badCreate = await req(&#39;POST&#39;, &#39;/api/rooms&#39;, { code: &#39;XX-999&#39;, name: &#39;Broken Room&#39;, building: &#39;Gamma&#39;, seats: 0 });
  assert.equal(badCreate.status, 400);
  console.log(&#96;[PASS] POST /api/rooms invalid schema -&gt; &#36;{badCreate.status} (&#36;{badCreate.data.error})&#96;);

  const filtered = await req(&#39;GET&#39;, &#39;/api/rooms?q=ai&amp;minSeats=20&amp;page=1&amp;limit=2&#39;);
  assert.equal(filtered.status, 200);
  assert.equal(filtered.data.total, 2);
  console.log(&#96;[PASS] GET /api/rooms?q=ai&amp;minSeats=20 -&gt; &#36;{filtered.status} total=&#36;{filtered.data.total} codes=[&#36;{filtered.data.items.map((r) =&gt; r.code).join(&#39;, &#39;)}]&#96;);

  const badId = await req(&#39;GET&#39;, &#39;/api/rooms/abc-khong-hop-le&#39;);
  assert.equal(badId.status, 400);
  console.log(&#96;[PASS] GET /api/rooms/abc-khong-hop-le -&gt; &#36;{badId.status} &#36;{JSON.stringify(badId.data)}&#96;);

  const notFound = await req(&#39;GET&#39;, &#39;/api/rooms/670000000000000000000000&#39;);
  assert.equal(notFound.status, 404);
  console.log(&#96;[PASS] GET /api/rooms/6700...0000 -&gt; &#36;{notFound.status} &#36;{JSON.stringify(notFound.data)}&#96;);

  const badPatch = await req(&#39;PATCH&#39;, &#96;/api/rooms/&#36;{newRoomId}&#96;, { seats: -5 });
  assert.equal(badPatch.status, 400);
  console.log(&#96;[PASS] PATCH /api/rooms/&lt;id&gt; seats=-5 -&gt; &#36;{badPatch.status} (&#36;{badPatch.data.error})&#96;);

  const okPatch = await req(&#39;PATCH&#39;, &#96;/api/rooms/&#36;{newRoomId}&#96;, { seats: 48 });
  assert.equal(okPatch.status, 200);
  assert.equal(okPatch.data.seats, 48);
  console.log(&#96;[PASS] PATCH /api/rooms/&lt;id&gt; seats=48 -&gt; &#36;{okPatch.status} returned seats=&#36;{okPatch.data.seats}&#96;);

  const bookings = await req(&#39;GET&#39;, &#39;/api/bookings&#39;);
  const b0 = bookings.data[0];
  assert.equal(&#39;passwordHash&#39; in b0.borrower, false);
  assert.equal(b0.notes[0].author.studentCode, &#39;SE180205&#39;);
  console.log(&#96;[PASS] GET /api/bookings populate -&gt; room=&#36;{b0.room.code}, borrower=&#36;{b0.borrower.name}, noteAuthor=&#36;{b0.notes[0].author.name}, hasPasswordHash=&#36;{&#39;passwordHash&#39; in b0.borrower}&#96;);

  const del = await req(&#39;DELETE&#39;, &#96;/api/rooms/&#36;{b0.room._id}&#96;);
  assert.equal(del.status, 200);
  const afterDel = await req(&#39;GET&#39;, &#39;/api/bookings&#39;);
  assert.equal(afterDel.data[0].room, null);
  console.log(&#96;[PASS] DELETE AL-301 + GET /api/bookings -&gt; dangling room=&#36;{afterDel.data[0].room}&#96;);
  console.log(&#39;&#92;nALL 10 CHECKS PASSED&#39;);
}
run().catch((err) =&gt; { console.error(&#39;[FAIL]&#39;, err.message); process.exit(1); });</code></pre>

<p><strong>Output mong đợi</strong> (nếu bạn tự gọi xem JSON thô của <code>GET /api/rooms</code> hoặc <code>GET /api/bookings</code>, Mongoose mặc định gắn thêm trường <code>&quot;__v&quot;: 0</code> trên các tài liệu):</p>
<div class="out">Seeded: 2 users, 3 rooms, 1 booking
[PASS] POST /api/rooms valid -&gt; 201 (code=AL-405, seats=30)
[PASS] POST /api/rooms duplicate code -&gt; 409 {&quot;error&quot;:&quot;Duplicate value for code&quot;}
[PASS] POST /api/rooms invalid schema -&gt; 400 (Validation failed)
[PASS] GET /api/rooms?q=ai&amp;minSeats=20 -&gt; 200 total=2 codes=[AL-301, DE-102]
[PASS] GET /api/rooms/abc-khong-hop-le -&gt; 400 {&quot;error&quot;:&quot;Invalid _id: abc-khong-hop-le&quot;}
[PASS] GET /api/rooms/6700...0000 -&gt; 404 {&quot;error&quot;:&quot;Room not found&quot;}
[PASS] PATCH /api/rooms/&lt;id&gt; seats=-5 -&gt; 400 (Validation failed)
[PASS] PATCH /api/rooms/&lt;id&gt; seats=48 -&gt; 200 returned seats=48
[PASS] GET /api/bookings populate -&gt; room=AL-301, borrower=Nguyen Minh Cuong, noteAuthor=Tran Bao An, hasPasswordHash=false
[PASS] DELETE AL-301 + GET /api/bookings -&gt; dangling room=null

ALL 10 CHECKS PASSED</div>
<p><strong>Đạt khi:</strong> <code>node verify.mjs</code> in ra <code>ALL 10 CHECKS PASSED</code>, và khi kiểm tra gói nén/Git thì có <code>.env.example</code> nhưng KHÔNG có <code>node_modules/</code> hay <code>.env</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>findByIdAndUpdate</code> tự chạy validator và trả bản mới, hoặc tưởng <code>unique: true</code> là validator.</strong> Mặc định trên Mongoose 9, <code>findByIdAndUpdate(id, body)</code> bỏ qua toàn bộ validator của schema VÀ trả về tài liệu <em>trước khi sửa</em>. Bạn phải truyền <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code> (tránh <code>{ new: true }</code> trên Mongoose 9 vì nó in cảnh báo deprecated). Ngoài ra, <code>unique: true</code> chỉ tạo chỉ mục duy nhất ở MongoDB chứ không phải validator của Mongoose: khi chèn trùng, MongoDB ném <code>MongoServerError</code> có <code>err.code === 11000</code> chứ không phải <code>ValidationError</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm lộ dữ liệu nhạy cảm qua <code>populate()</code> và đặt sai tên <code>ref</code>.</strong> Gọi <code>.populate(&#39;borrower&#39;)</code> mà không ghi danh sách trường sẽ trả nguyên tài liệu <code>User</code> ra ngoài — kẻ xấu chỉ cần gọi <code>GET /api/bookings</code> công khai là gom được toàn bộ <code>passwordHash</code> mang về bẻ khoá ngoại tuyến! Luôn khoá bằng <em>hai lớp</em>: đặt <code>select: false</code> trên trường nhạy cảm trong schema VÀ ghi rõ danh sách trường cho phép trong <code>.populate(&#39;borrower&#39;, &#39;name studentCode email&#39;)</code>. Và nhớ: <code>ref</code> phải khớp chính xác <strong>tên model</strong> truyền vào <code>mongoose.model(&#39;User&#39;, ...)</code>, không bao giờ viết tên collection số nhiều <code>&#39;users&#39;</code>.</p></div>

<ul>
<li><strong>Quên <code>await</code> trước truy vấn Mongoose:</strong> <em>Triệu chứng:</em> <code>rooms.length</code> là <code>undefined</code> hoặc <code>res.json(Room.find())</code> nổ lỗi vòng lặp JSON. <em>Nguyên nhân:</em> <code>Room.find()</code> trả về một đối tượng <code>Query</code>, chưa phải mảng dữ liệu. <em>Cách sửa:</em> Luôn viết <code>await Room.find()</code>.</li>
<li><strong>Dùng <code>replaceOne</code> khi chỉ muốn sửa một trường:</strong> <em>Triệu chứng:</em> Sửa <code>seats</code> xong thì <code>building</code> và <code>equipment</code> biến mất sạch. <em>Cách sửa:</em> Luôn dùng <code>updateOne(filter, { $set: { ... } })</code>.</li>
<li><strong>Chép code cũ từ mạng bị gãy trên Mongoose 9:</strong> <em>Triệu chứng:</em> <code>Model.find().exec(cb)</code> báo lỗi không còn nhận callback, hoặc hook <code>schema.pre(&#39;save&#39;, function(next) { next(); })</code> hỏng. <em>Cách sửa:</em> Dùng <code>async/await</code> ở mọi nơi và viết hook Mongoose 9 dạng <code>schema.pre(&#39;save&#39;, async function () { ... })</code> không có tham số <code>next</code>.</li>
<li><strong>Đưa thẳng input người dùng vào <code>$regex</code> (rủi ro bảo mật / ReDoS):</strong> <em>Triệu chứng:</em> Tìm <code>?q=[</code> làm nổ lỗi 500 cú pháp regex, hoặc kẻ xấu gửi chuỗi lặp lồng nhau làm MongoDB treo CPU. <em>Cách sửa:</em> Luôn thoát ký tự đặc biệt regex trước khi tạo <code>{ $regex: safe, $options: &#39;i&#39; }</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Tự làm trước. Bị kẹt mới mở từng tầng một:</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho Nhiệm vụ 2 và 4</summary>
<p>Trong <code>driver-report.js</code>, nhớ thứ tự phân trang của MongoDB: luôn <code>.sort()</code> trước, rồi <code>.skip((page - 1) * size)</code>, rồi <code>.limit(size)</code>, cuối cùng <code>.toArray()</code>. Với Lỗi A, kiểm tra tham số thứ ba (options) của <code>findByIdAndUpdate</code> trên Mongoose 9. Với Lỗi B, hãy thử <code>console.log(err.name, err.code)</code> bên trong error handler 4 tham số để nhìn tận mắt tên lỗi mà Mongoose và MongoDB gắn vào.</p>
</details>
<details><summary>Gợi ý 2 — Tên tuỳ chọn và thuộc tính lỗi chính xác</summary>
<p>Tuỳ chọn update chuẩn Mongoose 9: <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code>. Phân loại lỗi trong error handler:</p>
<ul>
<li><code>err.name === &#39;CastError&#39;</code> → HTTP <code>400</code> (ObjectId sai định dạng)</li>
<li><code>err.name === &#39;ValidationError&#39;</code> → HTTP <code>400</code> (rút danh sách thông báo bằng <code>Object.values(err.errors).map((e) =&gt; e.message)</code>)</li>
<li><code>err.code === 11000</code> → HTTP <code>409</code> (trùng khoá duy nhất ở trường <code>Object.keys(err.keyValue || {})[0]</code>)</li>
</ul>
<p>Với Lỗi C, sửa đồng thời <code>models/User.js</code> (thêm <code>select: false</code> cho <code>passwordHash</code>) và <code>models/Booking.js</code> (đổi <code>ref: &#39;Users&#39;</code> thành <code>ref: &#39;User&#39;</code>).</p>
</details>
<details><summary>Gợi ý 3 — Khung gần lời giải cho <code>$lookup</code> và populate nhiều nhánh</summary>
<p>Trong <code>driver-report.js</code>, lấy tên phòng đầu tiên từ mảng <code>roomInfo</code> bằng <code>$arrayElemAt</code> và <code>$ifNull</code>:</p>
<pre><code class="language-javascript">{ $lookup: { from: &#39;rooms&#39;, localField: &#39;roomCode&#39;, foreignField: &#39;code&#39;, as: &#39;roomInfo&#39; } },
{ $project: { _id: 0, studentCode: 1, roomCode: 1, slot: 1, roomName: { $ifNull: [{ $arrayElemAt: [&#39;$roomInfo.name&#39;, 0] }, null] } } }</code></pre>
<p>Trong <code>GET /api/bookings</code>, nối ba lệnh <code>.populate()</code> kèm danh sách trường rõ ràng: <code>.populate(&#39;room&#39;, &#39;code name building seats&#39;).populate(&#39;borrower&#39;, &#39;name studentCode email&#39;).populate(&#39;notes.author&#39;, &#39;name studentCode&#39;)</code>.</p>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — CRUD <code>mongosh</code> + <code>replaceOne</code> vs <code>$set</code></td><td>1.5</td><td><code>AL-301</code> giữ nguyên <code>equipment</code> ở mức 45 ghế; <code>TEMP-01</code> mất trường sau <code>replaceOne</code> rồi bị xoá; cuối cùng còn 3 phòng.</td></tr>
<tr><td>Nhiệm vụ 2 — Báo cáo driver <code>mongodb</code> chính thức</td><td>1.5</td><td><code>node driver-report.js</code> in đúng regex, trang 2 (2 phòng), <code>$lookup</code> có <code>ZZ-404 -&gt; null</code> và tự thoát gọn.</td></tr>
<tr><td>Nhiệm vụ 3 — Schema &amp; validation Mongoose 9</td><td>1.5</td><td><code>User</code> (<code>studentCode</code>, <code>name</code>, <code>email</code> unique/lowercase/trim), <code>Room</code> (<code>code</code> uppercase/unique, <code>building</code> enum, <code>seats</code> min/max, nhúng <code>equipment</code>), <code>Booking</code> (<code>room</code> → <code>&#39;Room&#39;</code>, <code>borrower</code> → <code>&#39;User&#39;</code>, <code>slot</code> enum, nhúng <code>notes</code>), đều bật <code>{ timestamps: true }</code>.</td></tr>
<tr><td>Nhiệm vụ 4 — Sửa đủ 3 sự cố (A, B, C)</td><td>2</td><td><code>PATCH</code> chặn <code>seats: -5</code> (400) và trả bản mới; ID sai = 400; trùng mã = 409; <code>User.passwordHash</code> có <code>select: false</code> (không rò rỉ); sửa <code>notes.author</code> về <code>ref: &#39;User&#39;</code> và populate chạy sạch.</td></tr>
<tr><td>Nhiệm vụ 5 — Lọc/regex/phân trang, xoá &amp; tham chiếu mồ côi</td><td>2</td><td><code>GET /api/rooms?q=ai&amp;minSeats=20</code> trả JSON phân trang đúng 2 phòng khớp; xoá <code>AL-301</code> làm <code>booking.room === null</code>.</td></tr>
<tr><td>Nhiệm vụ 6 — Kiểm thử tự động &amp; quy tắc nộp bài PE</td><td>1.5</td><td><code>node verify.mjs</code> in <code>ALL 10 CHECKS PASSED</code>; đọc <code>PORT</code>/<code>MONGODB_URI</code> từ env; có <code>.env.example</code>; không nộp <code>.env</code> hay <code>node_modules</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mốc đạt: &ge; 7.0 (mục tiêu &ge; 8.5 để tự tin vào phòng thi PE).</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Toàn bộ mã chạy thật nằm tại <code>chay/sdn302-lab-3/giai/</code>, đã kiểm chứng trên Node 26.8.1 + MongoDB 7.0.48 + Mongoose 9.11.4 + Express 5.3.0.</p>

<p><strong>1. <code>driver-report.js</code></strong> — luôn đóng <code>MongoClient</code> trong <code>finally</code> để script CLI không treo:</p>
<pre><code class="language-javascript">const { MongoClient } = require(&#39;mongodb&#39;);
const uri = process.env.MONGODB_URI || &#39;mongodb://127.0.0.1:27017/labflow_lab3&#39;;

async function main() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db();
    const rooms = db.collection(&#39;rooms&#39;);
    const bookingsRaw = db.collection(&#39;bookings_raw&#39;);

    const aiRooms = await rooms
      .find({ name: /ai/i }, { projection: { _id: 0, code: 1, name: 1, seats: 1 } })
      .sort({ code: 1 })
      .toArray();
    console.log(&#39;=== 1. Regex /ai/i ===&#39;);
    console.log(JSON.stringify(aiRooms, null, 2));

    const page = 2, size = 2;
    const page2 = await rooms
      .find({}, { projection: { _id: 0, code: 1, name: 1, seats: 1 } })
      .sort({ code: 1 })
      .skip((page - 1) * size)
      .limit(size)
      .toArray();
    console.log(&#39;&#92;n=== 2. Pagination (page=2, size=2) ===&#39;);
    console.log(JSON.stringify(page2, null, 2));

    const joined = await bookingsRaw.aggregate([
      { $lookup: { from: &#39;rooms&#39;, localField: &#39;roomCode&#39;, foreignField: &#39;code&#39;, as: &#39;roomInfo&#39; } },
      { $project: { _id: 0, studentCode: 1, roomCode: 1, slot: 1, roomName: { $ifNull: [{ $arrayElemAt: [&#39;$roomInfo.name&#39;, 0] }, null] } } },
      { $sort: { roomCode: 1 } },
    ]).toArray();
    console.log(&#39;&#92;n=== 3. $lookup bookings_raw -&gt; rooms ===&#39;);
    console.log(JSON.stringify(joined, null, 2));
  } finally {
    await client.close();
  }
}
main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>2. Ba model đã sửa (<code>models/User.js</code>, <code>models/Room.js</code>, <code>models/Booking.js</code>)</strong> — khoá bảo mật lớp 1 bằng <code>select: false</code> và ghi đúng tên model số ít trong <code>ref</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// models/User.js</span>
const mongoose = require(&#39;mongoose&#39;);
const userSchema = new mongoose.Schema({
  studentCode: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
}, { timestamps: true });
module.exports = mongoose.model(&#39;User&#39;, userSchema);

<span class="tok-comment">// models/Room.js</span>
const mongoose = require(&#39;mongoose&#39;);
const roomSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  building: { type: String, required: true, enum: [&#39;Alpha&#39;, &#39;Beta&#39;, &#39;Delta&#39;] },
  seats: { type: Number, required: true, min: [1, &#39;seats must be &gt;= 1&#39;], max: 120 },
  equipment: { type: [String], default: [] },
  status: { type: String, enum: [&#39;AVAILABLE&#39;, &#39;MAINTENANCE&#39;], default: &#39;AVAILABLE&#39; },
}, { timestamps: true });
module.exports = mongoose.model(&#39;Room&#39;, roomSchema);

<span class="tok-comment">// models/Booking.js</span>
const mongoose = require(&#39;mongoose&#39;);
const noteSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: &#39;User&#39;, required: true },
}, { _id: false });
const bookingSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: &#39;Room&#39;, required: true },
  borrower: { type: mongoose.Schema.Types.ObjectId, ref: &#39;User&#39;, required: true },
  purpose: { type: String, required: true, trim: true },
  slot: { type: String, required: true, enum: [&#39;S1&#39;, &#39;S2&#39;, &#39;S3&#39;, &#39;S4&#39;] },
  date: { type: String, required: true },
  notes: { type: [noteSchema], default: [] },
}, { timestamps: true });
module.exports = mongoose.model(&#39;Booking&#39;, bookingSchema);</code></pre>

<p><strong>3. <code>server.js</code> hoàn chỉnh</strong> — để ý thoát ký tự đặc biệt cho <code>q</code>, bật <code>runValidators: true</code> + <code>returnDocument: &#39;after&#39;</code> ở <code>PATCH</code>, giới hạn trường ở mọi lệnh <code>.populate()</code>, và phân loại lỗi tập trung (<code>CastError</code>/<code>ValidationError</code> → 400, <code>11000</code> → 409):</p>
<pre><code class="language-javascript">const express = require(&#39;express&#39;);
const mongoose = require(&#39;mongoose&#39;);
const User = require(&#39;./models/User&#39;);
const Room = require(&#39;./models/Room&#39;);
const Booking = require(&#39;./models/Booking&#39;);

const app = express();
app.use(express.json());

app.get(&#39;/api/rooms&#39;, async (req, res) =&gt; {
  const filter = {};
  if (req.query.building) filter.building = req.query.building;
  if (req.query.minSeats !== undefined) {
    const min = Number(req.query.minSeats);
    if (Number.isNaN(min)) return res.status(400).json({ error: &#39;minSeats must be a number&#39; });
    filter.seats = { $gte: min };
  }
  if (req.query.q) {
    const safe = String(req.query.q).replace(/[.*+?^&#36;{}()|[&#92;]&#92;&#92;]/g, &#39;&#92;&#92;$&amp;&#39;);
    filter.name = { $regex: safe, $options: &#39;i&#39; };
  }
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const [items, total] = await Promise.all([
    Room.find(filter).sort({ code: 1 }).skip((page - 1) * limit).limit(limit),
    Room.countDocuments(filter),
  ]);
  res.json({ page, limit, total, items });
});

app.post(&#39;/api/rooms&#39;, async (req, res) =&gt; {
  const room = await Room.create(req.body);
  res.status(201).json(room);
});

app.get(&#39;/api/rooms/:id&#39;, async (req, res) =&gt; {
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ error: &#39;Room not found&#39; });
  res.json(room);
});

app.patch(&#39;/api/rooms/:id&#39;, async (req, res) =&gt; {
  const updated = await Room.findByIdAndUpdate(req.params.id, req.body, {
    runValidators: true,
    returnDocument: &#39;after&#39;,
  });
  if (!updated) return res.status(404).json({ error: &#39;Room not found&#39; });
  res.json(updated);
});

app.delete(&#39;/api/rooms/:id&#39;, async (req, res) =&gt; {
  const deleted = await Room.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: &#39;Room not found&#39; });
  res.json({ deleted: true, code: deleted.code });
});

app.post(&#39;/api/bookings&#39;, async (req, res) =&gt; {
  const { room, borrower } = req.body;
  const [roomDoc, userDoc] = await Promise.all([
    room ? Room.findById(room) : null,
    borrower ? User.findById(borrower) : null,
  ]);
  if (!roomDoc) return res.status(404).json({ error: &#39;Referenced room not found&#39; });
  if (!userDoc) return res.status(404).json({ error: &#39;Referenced borrower not found&#39; });
  const created = await Booking.create(req.body);
  const populated = await Booking.findById(created._id)
    .populate(&#39;room&#39;, &#39;code name building seats&#39;)
    .populate(&#39;borrower&#39;, &#39;name studentCode email&#39;)
    .populate(&#39;notes.author&#39;, &#39;name studentCode&#39;);
  res.status(201).json(populated);
});

app.get(&#39;/api/bookings&#39;, async (req, res) =&gt; {
  const bookings = await Booking.find()
    .sort({ date: 1, slot: 1 })
    .populate(&#39;room&#39;, &#39;code name building seats&#39;)
    .populate(&#39;borrower&#39;, &#39;name studentCode email&#39;)
    .populate(&#39;notes.author&#39;, &#39;name studentCode&#39;);
  res.json(bookings);
});

app.use((err, req, res, next) =&gt; {
  if (err.name === &#39;CastError&#39;) return res.status(400).json({ error: &#96;Invalid &#36;{err.path}: &#36;{err.value}&#96; });
  if (err.name === &#39;ValidationError&#39;) {
    const details = Object.values(err.errors).map((e) =&gt; e.message);
    return res.status(400).json({ error: &#39;Validation failed&#39;, details });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || &#39;field&#39;;
    return res.status(409).json({ error: &#96;Duplicate value for &#36;{field}&#96; });
  }
  return res.status(500).json({ error: &#39;Internal server error&#39; });
});

async function start() {
  const uri = process.env.MONGODB_URI || &#39;mongodb://127.0.0.1:27017/labflow_lab3&#39;;
  const port = Number(process.env.PORT || 9999);
  await mongoose.connect(uri);
  await Promise.all([User.init(), Room.init(), Booking.init()]);
  app.listen(port, &#39;127.0.0.1&#39;, () =&gt; console.log(&#96;LabFlow API listening on port &#36;{port}&#96;));
}
start().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>4. Output chạy thật của lời giải tham khảo:</strong></p>
<div class="out">Seeded: 2 users, 3 rooms, 1 booking
[PASS] POST /api/rooms valid -&gt; 201 (code=AL-405, seats=30)
[PASS] POST /api/rooms duplicate code -&gt; 409 {&quot;error&quot;:&quot;Duplicate value for code&quot;}
[PASS] POST /api/rooms invalid schema -&gt; 400 (Validation failed)
[PASS] GET /api/rooms?q=ai&amp;minSeats=20 -&gt; 200 total=2 codes=[AL-301, DE-102]
[PASS] GET /api/rooms/abc-khong-hop-le -&gt; 400 {&quot;error&quot;:&quot;Invalid _id: abc-khong-hop-le&quot;}
[PASS] GET /api/rooms/6700...0000 -&gt; 404 {&quot;error&quot;:&quot;Room not found&quot;}
[PASS] PATCH /api/rooms/&lt;id&gt; seats=-5 -&gt; 400 (Validation failed)
[PASS] PATCH /api/rooms/&lt;id&gt; seats=48 -&gt; 200 returned seats=48
[PASS] GET /api/bookings populate -&gt; room=AL-301, borrower=Nguyen Minh Cuong, noteAuthor=Tran Bao An, hasPasswordHash=false
[PASS] DELETE AL-301 + GET /api/bookings -&gt; dangling room=null

ALL 10 CHECKS PASSED</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>Chống đặt trùng khung giờ ngay ở tầng CSDL:</strong> Thêm chỉ mục kết hợp duy nhất (compound unique index) <code>bookingSchema.index({ room: 1, date: 1, slot: 1 }, { unique: true })</code> để hai sinh viên không thể đặt cùng một phòng, cùng ngày, cùng ca. <strong>Đạt khi:</strong> gửi 2 request <code>POST /api/bookings</code> giống nhau thì lần đầu trả <code>201</code>, lần sau trả <code>409 Conflict</code>.</li>
<li><strong>Chặn xoá phòng còn lịch đặt (ngăn tham chiếu mồ côi):</strong> Trong <code>DELETE /api/rooms/:id</code>, kiểm tra <code>await Booking.exists({ room: req.params.id })</code> trước khi xoá; nếu có, trả <code>409 Conflict</code> với <code>{ error: &#39;Room has active bookings&#39; }</code> thay vì để lại <code>room: null</code>. <strong>Đạt khi:</strong> xoá <code>AL-301</code> trả <code>409</code>, còn xoá phòng trống lịch trả <code>200</code>.</li>
<li><strong>Chống gán tràn trường (mass assignment) + dùng <code>.lean()</code> cho truy vấn chỉ đọc:</strong> Ở <code>PATCH /api/rooms/:id</code>, chỉ trích xuất tường minh <code>{ name, building, seats, equipment, status }</code> từ <code>req.body</code> (không cho phép người dùng tự sửa <code>code</code> hay trường nội bộ), và thêm <code>.lean()</code> vào các truy vấn <code>GET</code> chỉ đọc để trả object JS thuần nhẹ hơn. <strong>Đạt khi:</strong> gửi <code>PATCH</code> kèm <code>{"code":"HACKED"}</code> thì <code>code</code> giữ nguyên không đổi, còn <code>seats</code> vẫn cập nhật bình thường.</li>
</ul>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi thực tập OJT (như các nhóm Node.js tại FPT Software) hay làm đồ án nhóm, đúng những việc bạn vừa làm ở lab này sẽ lặp lại ngay tuần đầu: thiết kế model Mongoose, sửa cảnh báo lỗi 500 vì khách gửi sai ID, hoặc đóng comment review code vì <code>populate()</code> để lọt trường người dùng. Muốn đào sâu thêm so sánh tài liệu MongoDB với JSONB của PostgreSQL hoặc đo thật bài toán N+1, hãy đọc thêm <a href="/courses/postgresql/learn?lessonSlug=postgresql-17-3-mongodb-vs-jsonb">PostgreSQL 17.3 — Document MongoDB và JSONB</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-4-nosql">API Design 9.5 — SQL vs NoSQL nhìn từ API</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-7-4-quan-he-va-n-plus-1">Node.js 7.4 — Quan hệ và bẫy N+1 đo bằng số thật</a>.</p>
<ul>
<li><strong>Câu phỏng vấn 1: "Khi nào bạn chọn nhúng (embed) subdocument và khi nào tách collection để tham chiếu trong MongoDB?"</strong><br><em>Trả lời mẫu:</em> Nhúng khi dữ liệu con ít, có giới hạn rõ và hầu như lúc nào cũng đọc cùng tài liệu cha (như danh sách <code>equipment</code> của một phòng). Tách collection và tham chiếu bằng <code>ObjectId</code> khi dữ liệu phình không giới hạn hoặc được dùng chung nhiều nơi (như <code>Booking</code> và <code>User</code>), vì mỗi document MongoDB giới hạn 16 MB và sửa dữ liệu bị nhân bản khắp hàng nghìn bản ghi rất dễ lệch.</li>
<li><strong>Câu phỏng vấn 2: "Vì sao gọi <code>findByIdAndUpdate</code> trong Mongoose mà dữ liệu sai vẫn lưu được vào DB và hàm lại trả bản cũ?"</strong><br><em>Trả lời mẫu:</em> Vì mặc định các thao tác update của Mongoose bỏ qua schema validator và trả tài liệu trước khi cập nhật. Trên Mongoose 9, cần truyền thêm <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code> để vừa kiểm hợp lệ vừa nhận bản sau khi sửa.</li>
<li><strong>Câu phỏng vấn 3: "Bên dưới <code>populate()</code> chạy thế nào, và chuyện gì xảy ra nếu tài liệu bị tham chiếu đã bị xoá?"</strong><br><em>Trả lời mẫu:</em> Mongoose không chạy phép JOIN kiểu SQL trong DB; nó bắn thêm một truy vấn <code>_id: { $in: [...] }</code> cho mỗi path cần populate rồi ghép kết quả trong bộ nhớ Node. Nếu tài liệu đích đã bị xoá, Mongoose gán trường đó bằng <code>null</code> (tham chiếu mồ côi) vì MongoDB không có ràng buộc khoá ngoại.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ODM (Ánh xạ dữ liệu đối tượng)</span><span class="v">Thư viện như Mongoose bổ sung schema, validation và model lên trên MongoDB vốn không có schema cứng.</span></div>
<div class="kv"><span class="k">Embedding vs Referencing (Nhúng vs Tham chiếu)</span><span class="v">Lưu dữ liệu con ngay trong tài liệu cha so với lưu mã <code>ObjectId</code> trỏ sang collection khác.</span></div>
<div class="kv"><span class="k"><code>$set</code> vs <code>replaceOne</code> (Cập nhật từng phần vs Thay toàn bộ)</span><span class="v"><code>$set</code> chỉ đổi các trường được liệt kê; <code>replaceOne</code> ghi đè toàn bộ tài liệu trừ <code>_id</code>.</span></div>
<div class="kv"><span class="k"><code>$lookup</code> (Phép nối trái trong MongoDB)</span><span class="v">Giai đoạn aggregation thực hiện left outer join giữa hai collection ngay trong máy chủ MongoDB.</span></div>
<div class="kv"><span class="k"><code>populate()</code> (Tự động tra chiếu tài liệu)</span><span class="v">Hàm của Mongoose thay mã <code>ObjectId</code> tham chiếu bằng tài liệu thật qua truy vấn <code>$in</code> bổ sung.</span></div>
<div class="kv"><span class="k"><code>CastError</code> (Lỗi ép kiểu)</span><span class="v">Lỗi Mongoose ném ra khi giá trị (như <code>"abc"</code>) không ép được sang kiểu khai báo (như <code>ObjectId</code>) — cần đổi thành HTTP 400.</span></div>
<div class="kv"><span class="k">Dangling reference (Tham chiếu mồ côi)</span><span class="v">Mã <code>ObjectId</code> trỏ tới tài liệu đã bị xoá; khi <code>populate()</code> sẽ trả về <code>null</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Luôn dùng <code>updateOne</code> + <code>$set</code> (không dùng <code>replaceOne</code>) khi sửa từng trường, và luôn đóng <code>MongoClient</code> trong <code>finally</code> khi viết script bằng driver thuần.</li>
<li>Trên Mongoose 9, nhớ truyền <code>{ runValidators: true, returnDocument: &#39;after&#39; }</code> cho <code>findByIdAndUpdate</code>, bỏ hẳn callback và gọi <code>Model.init()</code> khi cần đảm bảo chỉ mục <code>unique</code> đã dựng xong.</li>
<li>Xử lý lỗi tập trung: đổi <code>CastError</code> và <code>ValidationError</code> thành <code>400</code>, mã trùng <code>11000</code> thành <code>409</code>, không để nổ <code>500</code> thô.</li>
<li>Chặn rò rỉ bí mật bằng hai lớp: <code>select: false</code> trong schema cộng với danh sách trường tường minh trong <code>.populate()</code>.</li>
<li>Chạy kiểm thử tự động <code>verify.mjs</code> sau mỗi thay đổi và kiểm tra kỹ không nộp <code>.env</code> hay <code>node_modules/</code> khi thi PE.</li>
</ul>

<a class="link-card" href="https://www.mongodb.com/docs/manual/crud/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MongoDB Manual — Thao tác CRUD</span><span class="lc-sub">Tài liệu chính thức cho insertMany, find, updateOne ($set), replaceOne, deleteOne và các toán tử truy vấn.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/mongodb-shell/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu MongoDB Shell (mongosh)</span><span class="lc-sub">Hướng dẫn lệnh shell tương tác để kiểm tra và thao tác collection cục bộ hoặc trên Atlas.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/validation.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mongoose Docs — Validation &amp; Update Validators</span><span class="lc-sub">Giải thích validator có sẵn, vì sao unique không phải validator và cách bật runValidators khi cập nhật.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/populate.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mongoose Docs — Populate</span><span class="lc-sub">Tham chiếu chính thức cho populate nhiều path, chọn trường (select), populate mảng subdocument và trường hợp trả null.</span></span>
</a>
</div>
`,
};
