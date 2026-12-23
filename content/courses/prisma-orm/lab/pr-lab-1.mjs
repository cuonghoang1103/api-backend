/**
 * prisma-orm — 🧪 Lab 1 — Onboard, diagnose N+1, inspect generated code & migrate LabFlow safely / 🧪 Lab 1 — Tiếp nhận CSDL, bắt lỗi N+1, soi mã sinh ra và migrate an toàn cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-prisma-orm/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/pr-lab-1.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T16:00.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-prisma-orm/chay/pr-lab-1/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 1 — Onboard, diagnose N+1, inspect generated code & migrate LabFlow safely|||🧪 Lab 1 — Tiếp nhận CSDL, bắt lỗi N+1, soi mã sinh ra và migrate an toàn cho LabFlow",
  slug: "pr-lab-1",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Lab thực hành tổng hợp Chương 1 trên dự án LabFlow: nội soi CSDL bằng db pull, sửa lỗi relationMode mất khoá ngoại, soi mã prisma generate, vá N+1 qua log SQL, đọc EXPLAIN ANALYZE, và thêm cột bắt buộc bằng migration 3 bước không mất dữ liệu.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lab 1 · Hands-on LabFlow onboarding &amp; diagnosis</span>
<h2>Onboard, diagnose N+1, inspect generated code, and migrate LabFlow safely</h2>
<p class="lead">You are taking over the backend data layer of <strong>LabFlow</strong> (an FPTU SWP391 lab-room booking and equipment lending system). Before Sprint 1 review, you will introspect a legacy PostgreSQL database, fix a broken <code>datasource</code>/<code>generator</code> config that silently allows orphan rows, read what <code>prisma generate</code> actually writes, fix a 21-query N+1 bug, verify indexes with <code>EXPLAIN ANALYZE</code>, and ship a required column without losing a single row.</p>

<h3>🎬 Scenario</h3>
<p>Imagine it is Thursday evening before your Sprint 1 review for <strong>LabFlow</strong>. A teammate set up the PostgreSQL tables using a raw SQL script (<code>legacy-init.sql</code>), pasted a starter <code>schema.prisma</code> from an online tutorial, and wrote a quick Node.js script to list room bookings. Three alarms just went off at once:</p>
<ul>
<li><strong>No Prisma history yet:</strong> the live database already has <code>lab_rooms</code> and <code>bookings</code> with sample data, but no migrations folder and no cleanly mapped Prisma schema.</li>
<li><strong>Broken config and slow endpoint:</strong> the starter schema enables <code>relationMode = "prisma"</code>, which quietly disables real PostgreSQL foreign keys — a manual SQL script just inserted a booking for non-existent room <code>#9999</code>! Meanwhile, the booking list script fires <strong>21 SQL queries</strong> for 20 rows, and a room rename done in JavaScript memory never persisted to PostgreSQL.</li>
<li><strong>Data-loss scare:</strong> the product owner needs a new required, unique column <code>room_code</code> (e.g., <code>LAB-001</code>) on <code>lab_rooms</code>. Another teammate ran <code>prisma db push</code>, saw a prompt suggesting <code>--force-reset</code>, and nearly wiped the shared database.</li>
</ul>
<p><strong>Estimated time:</strong> 60–90 minutes. <strong>Chapter 1 lessons practised here:</strong> <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-1-lech-tro-khang">1.1 — Object-relational impedance mismatch</a> · <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-2-generate-viet-gi">1.2 — What prisma generate actually writes</a> · <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-3-thanh-sql">1.3 — How a query becomes SQL</a> · <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-4-datasource-generator">1.4 — datasource and generator blocks</a> · <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-5-ba-luong">1.5 — Three workflows: push, migrate, pull</a>.</p>

<div class="callout ok"><p><strong>Mental model to hold while working:</strong> think of <code>schema.prisma</code> as the <em>house blueprint</em>; <code>prisma generate</code> prints a <em>matching set of keys</em> (types + thin runtime proxy + query engine) for that exact blueprint; a <em>foreign key</em> is a physical steel cable tying two folders together inside PostgreSQL; <code>include</code> brings the child folder along in one trip instead of walking to the market N times for N items (N+1); and a <em>migration</em> is a numbered renovation log — you append new pages, never tear out old ones.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Introspect &amp; map</span><span class="lz-d">Run <code>db pull --print</code> on legacy tables and preserve clean names with <code>@map</code> / <code>@@map</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Fix FK &amp; inspect code</span><span class="lz-d">Catch orphan rows under <code>relationMode = "prisma"</code>, switch to <code>"foreignKeys"</code>, generate to custom <code>output</code>, and inspect files.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Fix identity &amp; N+1</span><span class="lz-d">Log real SQL events, persist changes via <code>update()</code>, and cut 21 queries down to 2 with <code>include</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Read EXPLAIN ANALYZE</span><span class="lz-d">Copy logged SQL into PostgreSQL, prove <code>@@index([roomId])</code> switches Seq Scan to Index Scan, and see why <code>contains</code> still scans.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Safe 3-step migration</span><span class="lz-d">Witness <code>db push</code> refuse a required column, then add <code>room_code</code> without data loss via <code>migrate deploy</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Detect schema drift</span><span class="lz-d">Verify clean history with <code>migrate status</code> and catch a manual <code>ALTER TABLE</code> using <code>migrate diff</code>.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>By the end of this lab, you can say:</p>
<ul>
<li>I can onboard an existing PostgreSQL database into Prisma using <code>db pull --print</code> and keep clean camelCase/PascalCase names with <code>@map</code> and <code>@@map</code>.</li>
<li>I can audit <code>datasource</code> and <code>generator</code> blocks, prove why <code>relationMode = "prisma"</code> drops real database foreign keys, and inspect the TypeScript types, thin runtime, and native engine produced by <code>prisma generate</code>.</li>
<li>I can turn on Prisma query event logging (<code>$on('query')</code>), prove that Prisma has no identity map or automatic dirty-tracking, and eliminate an N+1 query loop with <code>include</code>.</li>
<li>I can take Prisma's generated SQL into PostgreSQL's <code>EXPLAIN ANALYZE</code> to verify an index on a foreign key and explain why <code>contains</code> (<code>LIKE '%...%'</code>) triggers a sequential scan.</li>
<li>I can add a required unique column to a populated table using a 3-step SQL migration without wiping data, and detect manual database drift with <code>migrate status</code> and <code>migrate diff</code>.</li>
</ul>
<div class="callout ok"><p><strong>Whole-lab Done when:</strong></p><ul>
<li>A raw SQL insert with <code>room_id = 9999</code> is rejected by PostgreSQL with a foreign-key violation (<code>bookings_room_id_fkey</code>).</li>
<li><code>prisma generate</code> writes to a custom <code>../generated/prisma</code> folder and you can locate <code>$LabRoomPayload</code> in <code>index.d.ts</code> and <code>inlineSchema</code> in <code>index.js</code>.</li>
<li>The booking list script drops from <strong>21 SQL queries</strong> to <strong>2 SQL queries</strong>, and the room rename persists in PostgreSQL.</li>
<li><code>EXPLAIN ANALYZE</code> on 5,000 bookings switches from <code>Seq Scan</code> to <code>Bitmap Index Scan</code> (or <code>Index Scan</code>) on <code>bookings_room_id_idx</code> after adding <code>@@index([roomId])</code>.</li>
<li>All 5 existing lab rooms survive the <code>room_code</code> migration with values <code>LAB-001</code> through <code>LAB-005</code>, and <code>migrate diff</code> detects a simulated manual <code>ALTER TABLE</code>.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p><strong>Required tools:</strong> Node.js 22+ (Node 22.18+ or 23.6+ can run <code>.ts</code> directly; older Node 22 uses <code>npx tsx</code> or <code>.mjs</code> — this lab uses plain ES modules <code>.mjs</code> so it runs on every Node 22+ setup), PostgreSQL 16 (via Docker <code>postgres:16-alpine</code> or a local install — see <a href="/courses/prisma-orm/learn?lessonSlug=pr-0-2-cai-dat">Lesson 0.2</a>), and Prisma <code>6.19.3</code> matching the course.</p>
<p class="note-ct"><strong>Authoring environment note:</strong> every <code>.out</code> block in this lab was captured from real runs on the authoring machine (macOS arm64, Node 26.8.1, Prisma 6.19.3, PostgreSQL 18.4 on a temporary local cluster). Your machine runs PostgreSQL 16 (or another OS/arch), so execution times (ms), engine filenames (<code>.so.node</code> on Linux vs <code>.dylib.node</code> on macOS), and minor PostgreSQL <code>EXPLAIN</code> formatting lines (such as <code>Index Searches</code> in PG 18) will differ slightly. Every "Done when" check relies only on stable facts: query counts, scan types, constraint names, and SQL output.</p>

<p>On your own machine, start a disposable PostgreSQL 16 container and create a lab folder (do not point at any production database!):</p>
<pre><code class="language-bash"># 1. Start a local PostgreSQL 16 container (if you do not already have Postgres running)
docker run -d --name pg-lab1 &#92;
  -e POSTGRES_USER=student -e POSTGRES_PASSWORD=matkhau -e POSTGRES_DB=labflow &#92;
  -p 127.0.0.1:5432:5432 postgres:16-alpine

# 2. Initialize a project pinned to the course version (Prisma 6.19.3)
mkdir labflow-ch1 &amp;&amp; cd labflow-ch1
npm init -y
npm pkg set type=module
npm i -D prisma@6.19.3
npm i @prisma/client@6.19.3 pg

# 3. Create separate lab databases so each task starts from a clean state
docker exec pg-lab1 createdb -U student labflow_legacy
docker exec pg-lab1 createdb -U student labflow_bug
docker exec pg-lab1 createdb -U student labflow_fix
docker exec pg-lab1 createdb -U student labflow_explain
docker exec pg-lab1 createdb -U student labflow_dev
docker exec pg-lab1 createdb -U student labflow_mig

# 4. Export DATABASE_URL (switch the database name at the end when moving between tasks)
export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_legacy"</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>labflow-ch1/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete pr-lab-1 starter kit (5 starter files)
# Run this inside the labflow-ch1/ folder you created above
mkdir -p prisma

cat &gt; 03-n-plus-1.mjs &lt;&lt;'EOF'
// 03-n-plus-1.mjs — Mã khởi đầu có 2 lỗi từ thói quen Hibernate/JPA:
// Lỗi A (bản sắc): sửa đối tượng JS rồi tưởng nó tự đồng bộ sang đối tượng khác và lưu xuống DB
// Lỗi B (N+1): lấy 20 bookings rồi vòng lặp findUnique từng LabRoom -&gt; 21 câu SQL
//
// Chạy trên máy bạn (sau khi đặt DATABASE_URL và chạy prisma generate ở Nhiệm vụ 2):
//   node 03-n-plus-1.mjs

// Sau Nhiệm vụ 2, client được sinh ra ./generated/prisma nên import từ đây (không dùng '@prisma/client')
import { PrismaClient } from './generated/prisma/index.js';

// TODO: Bật log event { emit: 'event', level: 'query' } và gắn prisma.&#36;on('query', ...)
// để đếm số câu SQL thật và in ra SQL + params
const prisma = new PrismaClient();

async function main() {
  // --- Phần A: Lỗi hiểu nhầm bản sắc (identity) ---
  const a = await prisma.labRoom.findUnique({ where: { id: 1 } });
  const b = await prisma.labRoom.findUnique({ where: { id: 1 } });

  console.log('a === b:', a === b);
  if (b) {
    b.name = 'IoT Lab (da doi trong RAM)';
  }
  console.log('a.name sau khi sua b.name:', a?.name);

  // TODO: Gọi prisma.labRoom.update(...) nếu thật sự muốn lưu tên mới xuống PostgreSQL
  const fresh = await prisma.labRoom.findUnique({ where: { id: 1 } });
  console.log('DB name thuc te:', fresh?.name);

  // --- Phần B: Lỗi N+1 ---
  // TODO: Thay vòng lặp findUnique bên dưới bằng include: { room: true }
  const bookings = await prisma.booking.findMany({
    take: 20,
    orderBy: { id: 'asc' },
  });

  const lines = [];
  for (const bk of bookings) {
    const room = await prisma.labRoom.findUnique({ where: { id: bk.roomId } });
    lines.push(&#96;#&#36;{bk.id} | &#36;{bk.bookedBy} -&gt; &#36;{room?.name}&#96;);
  }
  console.log(&#96;Da nap &#36;{lines.length} lich dat. Dong dau:&#96;, lines[0]);
}

main()
  .catch((err) =&gt; {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() =&gt; prisma.&#36;disconnect());
EOF

cat &gt; 04-explain.mjs &lt;&lt;'EOF'
// 04-explain.mjs — Khung khởi đầu cho Nhiệm vụ 4:
// Mục tiêu:
// 1. Bắt SQL Prisma sinh ra cho 2 truy vấn: lọc theo roomId và tìm bookedBy với contains
// 2. Chạy EXPLAIN ANALYZE trên PostgreSQL cho cả 2 câu SQL
// 3. Thêm @@index([roomId]) vào schema, áp thay đổi rồi chạy lại để so sánh Seq Scan vs Index Scan

// Sau Nhiệm vụ 2, client nằm ở ./generated/prisma
import { PrismaClient } from './generated/prisma/index.js';
import pg from 'pg';

const prisma = new PrismaClient({
  log: [{ emit: 'event', level: 'query' }],
});

const captured = [];
prisma.&#36;on('query', (e) =&gt; {
  captured.push({ query: e.query, params: e.params, duration: e.duration });
});

async function main() {
  // TODO: Đảm bảo bảng bookings có khoảng 5.000 hàng và đã chạy ANALYZE bookings
  const byRoom = await prisma.booking.findMany({
    where: { roomId: 7 },
    take: 5,
  });

  const byEmail = await prisma.booking.findMany({
    where: { bookedBy: { contains: 'cuong' } },
    take: 5,
  });

  console.log('So ket qua byRoom:', byRoom.length, '| byEmail:', byEmail.length);
  for (const c of captured) {
    console.log('SQL   :', c.query);
    console.log('PARAMS:', c.params);
  }

  // TODO: Dùng pg.Client kết nối DATABASE_URL và chạy EXPLAIN ANALYZE cho 2 câu truy vấn trên
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  await client.end();
}

main()
  .catch((err) =&gt; {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() =&gt; prisma.&#36;disconnect());
EOF

cat &gt; kiem-khoi-dau.mjs &lt;&lt;'EOF'
// khoi-dau/kiem-khoi-dau.mjs — Chạy khung khởi đầu trên PostgreSQL tạm (cổng 19951)
// để ghi lại các LỖI THẬT của bộ khởi đầu đúng theo output thật của psql và prisma:
// 1) relationMode = "prisma" -&gt; 0 khoá ngoại thật -&gt; chèn được hàng mồ côi room_id = 9999
// 2) Lỗi bản sắc (a === b là false, sửa b không lưu xuống DB) + N+1 = 21 câu SQL
// 3) db push khi thêm cột bắt buộc room_code lên bảng đã có dữ liệu -&gt; từ chối, gợi ý --force-reset
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { batPgTam } from '../../../cong-cu/pg-tam.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const KHOI_DAU = path.join(ROOT, 'chay/pr-lab-1/khoi-dau');
const SCHEMA = path.join(KHOI_DAU, 'prisma/schema.prisma');
const lines = [];
const log = (...a) =&gt; {
  const s = a.join(' ');
  lines.push(s);
  console.log(s);
};

function runPrisma(args, env, { cwd = KHOI_DAU, allowFail = false } = {}) {
  try {
    return execFileSync('npx', ['--no-install', 'prisma', ...args], {
      cwd,
      env: { ...process.env, CHECKPOINT_DISABLE: '1', ...env },
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (e) {
    if (allowFail) {
      return &#96;&#36;{e.stdout || ''}&#92;n&#36;{e.stderr || ''}&#96;.trim();
    }
    throw new Error(&#96;prisma &#36;{args.join(' ')} lỗi:&#92;n&#36;{e.stdout}&#92;n&#36;{e.stderr}&#96;);
  }
}

function psqlRaw(pg, db, sql) {
  return execFileSync(
    pg.bin('psql'),
    ['-h', '127.0.0.1', '-p', String(pg.port), '-U', 'postgres', '-X', '-v', 'ON_ERROR_STOP=1', '-d', db, '-c', sql],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
  ).trimEnd();
}

const pg = await batPgTam(19951, { phienBan: 18 });
try {
  pg.psql('CREATE DATABASE labflow_bug');
  const dbUrl = &#96;postgresql://postgres@127.0.0.1:&#36;{pg.port}/labflow_bug&#96;;

  log('=== [KHOI-DAU 1] relationMode = "prisma" khong tao khoa ngoai that ===');
  const pushOut = runPrisma(['db', 'push', '--schema', 'prisma/schema.prisma', '--skip-generate'], { DATABASE_URL: dbUrl });
  log(pushOut.replace(/in &#92;d+ms/, 'in &lt;ms&gt;').replace(/127&#92;.0&#92;.0&#92;.1:&#92;d+/g, '127.0.0.1:5432'));

  log(
    psqlRaw(
      pg,
      'labflow_bug',
      "SELECT constraint_name, constraint_type FROM information_schema.table_constraints WHERE table_name = 'bookings' AND constraint_type = 'FOREIGN KEY';"
    )
  );
  log(
    psqlRaw(
      pg,
      'labflow_bug',
      "INSERT INTO bookings (room_id, booked_by, purpose, starts_at) VALUES (9999, 'orphan@fpt.edu.vn', 'Phong ma', '2026-12-10 09:00:00');"
    )
  );
  log(psqlRaw(pg, 'labflow_bug', 'SELECT id, room_id, booked_by FROM bookings WHERE room_id = 9999;'));

  log('&#92;n=== [KHOI-DAU 2] Loi ban sac + N+1 (21 cau SQL) ===');
  pg.psql('CREATE DATABASE labflow_legacy');
  const dbUrlLegacy = &#96;postgresql://postgres@127.0.0.1:&#36;{pg.port}/labflow_legacy&#96;;
  const initSql = fs.readFileSync(path.join(KHOI_DAU, 'legacy-init.sql'), 'utf8');
  pg.psql(initSql, { db: 'labflow_legacy' });

  runPrisma(['generate', '--schema', 'prisma/schema.prisma'], { DATABASE_URL: dbUrlLegacy });
  const { PrismaClient } = await import('@prisma/client');
  const prisma = new PrismaClient({
    datasources: { db: { url: dbUrlLegacy } },
    log: [{ emit: 'event', level: 'query' }],
  });

  let n1Count = 0;
  const n1Samples = [];
  prisma.&#36;on('query', (e) =&gt; {
    n1Count++;
    if (n1Samples.length &lt; 3) n1Samples.push(e.query);
  });

  // Identity check
  const a = await prisma.labRoom.findUnique({ where: { id: 1 } });
  const b = await prisma.labRoom.findUnique({ where: { id: 1 } });
  log('a === b:', a === b);
  b.name = 'IoT Lab (da doi trong RAM)';
  log('a.name sau khi sua b.name:', a.name);
  const fresh = await prisma.labRoom.findUnique({ where: { id: 1 } });
  log('DB name thuc te:', fresh.name);

  // Reset counter before N+1 test
  n1Count = 0;
  n1Samples.length = 0;
  const bookings = await prisma.booking.findMany({ take: 20, orderBy: { id: 'asc' } });
  const list = [];
  for (const bk of bookings) {
    const room = await prisma.labRoom.findUnique({ where: { id: bk.roomId } });
    list.push(&#96;#&#36;{bk.id} | &#36;{bk.bookedBy} -&gt; &#36;{room?.name}&#96;);
  }
  log('Tong so cau SQL (ban N+1):', n1Count);
  for (const s of n1Samples) log('prisma:query', s);
  log('... (18 cau SELECT lab_rooms nua)');
  log('Dong ket qua dau tien:', list[0]);
  await prisma.&#36;disconnect();

  log('&#92;n=== [KHOI-DAU 3] db push khi them cot bat buoc room_code ===');
  const tmpSchema = path.join(ROOT, 'tmp', 'push-fail-schema.prisma');
  const baseSchema = fs.readFileSync(SCHEMA, 'utf8');
  const addedCol = baseSchema.replace(
    '  name      String',
    '  name      String&#92;n  roomCode  String    @unique @map("room_code")'
  );
  fs.writeFileSync(tmpSchema, addedCol, 'utf8');
  const pushFail = runPrisma(['db', 'push', '--schema', tmpSchema, '--skip-generate'], { DATABASE_URL: dbUrlLegacy }, { cwd: ROOT, allowFail: true });
  fs.rmSync(tmpSchema, { force: true });
  const cleanedFail = pushFail
    .replace(/127&#92;.0&#92;.0&#92;.1:&#92;d+/g, '127.0.0.1:5432')
    .replace(/Prisma schema loaded from .*&#92;n/, '');
  log(cleanedFail);
  fs.writeFileSync(path.join(KHOI_DAU, 'kiem-khoi-dau.txt'), lines.join('&#92;n').trimEnd() + '&#92;n', 'utf8');
} finally {
  await pg.tat();
}
EOF

cat &gt; legacy-init.sql &lt;&lt;'EOF'
-- legacy-init.sql: CSDL LabFlow có sẵn từ script SQL cũ (chưa dùng Prisma Migrate)
CREATE TABLE lab_rooms (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  building TEXT NOT NULL,
  floor INT NOT NULL,
  capacity INT NOT NULL DEFAULT 30,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  room_id INT NOT NULL REFERENCES lab_rooms(id) ON DELETE CASCADE,
  booked_by TEXT NOT NULL,
  purpose TEXT NOT NULL,
  starts_at TIMESTAMP(3) NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO lab_rooms (name, building, floor, capacity) VALUES
  ('IoT Embedded Lab', 'Alpha', 2, 24),
  ('AI Compute Lab', 'Alpha', 3, 20),
  ('Network Security Lab', 'Beta', 1, 30),
  ('Robotics Workshop', 'Beta', 2, 16),
  ('Cloud Sandbox Room', 'Gamma', 4, 36);

INSERT INTO bookings (room_id, booked_by, purpose, starts_at)
SELECT
  ((g - 1) % 5) + 1,
  CASE WHEN g % 4 = 0 THEN 'cuong.thai@fpt.edu.vn' ELSE 'sv' || g || '@fpt.edu.vn' END,
  'Sprint ' || ((g - 1) % 3 + 1) || ' practice #' || g,
  TIMESTAMP '2026-12-10 08:00:00' + (g || ' hours')::interval
FROM generate_series(1, 20) AS g;
EOF

cat &gt; prisma/schema.prisma &lt;&lt;'EOF'
// Lược đồ khởi đầu có cố ý 3 vấn đề để bạn chẩn đoán ở Nhiệm vụ 2 và 4:
// TODO (Nhiệm vụ 2): Triệu chứng 1 — lịch đặt phòng với room_id = 9999 chui lọt vào PostgreSQL không báo lỗi
// TODO (Nhiệm vụ 2): Triệu chứng 2 — không thấy được mã client sinh ra ở ngoài node_modules để tự đọc
// TODO (Nhiệm vụ 4): Triệu chứng 3 — lọc bookings theo room_id bị Seq Scan trên toàn bộ 5.000 hàng

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider     = "postgresql"
  url          = env("DATABASE_URL")
  relationMode = "prisma"
}

model LabRoom {
  id        Int       @id @default(autoincrement())
  name      String
  building  String
  floor     Int
  capacity  Int       @default(30)
  createdAt DateTime  @default(now()) @map("created_at")
  bookings  Booking[]

  @@map("lab_rooms")
}

model Booking {
  id        Int      @id @default(autoincrement())
  roomId    Int      @map("room_id")
  bookedBy  String   @map("booked_by")
  purpose   String
  startsAt  DateTime @map("starts_at")
  createdAt DateTime @default(now()) @map("created_at")
  room      LabRoom  @relation(fields: [roomId], references: [id], onDelete: Cascade)

  @@map("bookings")
}
EOF</code></pre>



<p><strong>Database map (Task &rarr; Database name):</strong> Never run every task on one single database — for example, <code>labflow_legacy</code> already has a real SQL foreign key, so pushing the buggy <code>relationMode = "prisma"</code> schema onto it would hide the 0-FK bug. Switch <code>DATABASE_URL</code> according to this table:</p>
<table>
<thead><tr><th>Task</th><th>Database name</th><th>Initial data source</th></tr></thead>
<tbody>
<tr><td>Task 1 (<code>db pull</code>)</td><td><code>labflow_legacy</code></td><td>Loaded from starter <code>legacy-init.sql</code> (5 rooms, 20 bookings, real SQL FK)</td></tr>
<tr><td>Task 2A (broken <code>relationMode = "prisma"</code>)</td><td><code>labflow_bug</code></td><td>Clean empty DB &rarr; push buggy starter schema</td></tr>
<tr><td>Task 2B (fixed <code>relationMode = "foreignKeys"</code>)</td><td><code>labflow_fix</code></td><td>Clean empty DB &rarr; push fixed schema</td></tr>
<tr><td>Task 3 (identity &amp; N+1)</td><td><code>labflow_legacy</code></td><td>Reuse <code>labflow_legacy</code> from starter <code>legacy-init.sql</code> (20 bookings, IDs start at <code>#1</code>)</td></tr>
<tr><td>Task 4 (<code>EXPLAIN ANALYZE</code>)</td><td><code>labflow_explain</code></td><td>Clean empty DB &rarr; push Task 2 schema &rarr; seed 50 rooms &amp; 5,000 bookings (SQL in Task 4)</td></tr>
<tr><td>Task 5A (reproduce <code>db push</code> failure)</td><td><code>labflow_legacy</code></td><td>Populated DB with 5 rooms in <code>lab_rooms</code> (or a copy of it)</td></tr>
<tr><td>Task 5C (<code>migrate dev --create-only</code>)</td><td><code>labflow_dev</code></td><td>Clean empty DB &rarr; apply <code>0001_init</code> (0 rows) so Prisma creates a shadow DB &amp; generates SQL</td></tr>
<tr><td>Task 5B, 5D &amp; Task 6 (<code>migrate deploy</code> &amp; drift)</td><td><code>labflow_mig</code></td><td>Clean empty DB &rarr; apply <code>0001_init</code> &rarr; insert 5 rooms &rarr; apply 3-step <code>0002_add_room_code</code></td></tr>
</tbody>
</table>

<p><strong>Starter directory layout</strong> (create these 4 files inside <code>labflow-ch1/</code>):</p>
<pre><code class="language-text">labflow-ch1/
├── legacy-init.sql         # Legacy SQL creating lab_rooms (5 rows) + bookings (20 rows)
├── prisma/
│   └── schema.prisma       # Starter schema with intentional bugs (relationMode, no output, no FK index)
├── 03-n-plus-1.mjs         # Starter script with identity misconception + N+1 loop (TODOs)
└── 04-explain.mjs          # Starter script for query logging + EXPLAIN ANALYZE (TODOs)</code></pre>

<p><strong>Starter file 1 — <code>legacy-init.sql</code></strong> (simulates the existing database you are onboarding):</p>
<pre><code class="language-sql">-- legacy-init.sql: Existing LabFlow tables created with raw SQL before Prisma
CREATE TABLE lab_rooms (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  building TEXT NOT NULL,
  floor INT NOT NULL,
  capacity INT NOT NULL DEFAULT 30,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  room_id INT NOT NULL REFERENCES lab_rooms(id) ON DELETE CASCADE,
  booked_by TEXT NOT NULL,
  purpose TEXT NOT NULL,
  starts_at TIMESTAMP(3) NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO lab_rooms (name, building, floor, capacity) VALUES
  ('IoT Embedded Lab', 'Alpha', 2, 24),
  ('AI Compute Lab', 'Alpha', 3, 20),
  ('Network Security Lab', 'Beta', 1, 30),
  ('Robotics Workshop', 'Beta', 2, 16),
  ('Cloud Sandbox Room', 'Gamma', 4, 36);

INSERT INTO bookings (room_id, booked_by, purpose, starts_at)
SELECT
  ((g - 1) % 5) + 1,
  CASE WHEN g % 4 = 0 THEN 'cuong.thai@fpt.edu.vn' ELSE 'sv' || g || '@fpt.edu.vn' END,
  'Sprint ' || ((g - 1) % 3 + 1) || ' practice #' || g,
  TIMESTAMP '2026-12-10 08:00:00' + (g || ' hours')::interval
FROM generate_series(1, 20) AS g;</code></pre>

<p><strong>Starter file 2 — <code>prisma/schema.prisma</code></strong> (notice the 3 symptoms marked <code>TODO</code>):</p>
<pre><code class="language-prisma">// Starter schema with 3 intentional issues to diagnose in Tasks 2 and 4:
// TODO (Task 2): Symptom 1 — an orphan booking with room_id = 9999 slipped into PostgreSQL without error
// TODO (Task 2): Symptom 2 — generated client is hidden inside node_modules so the team cannot inspect it directly
// TODO (Task 4): Symptom 3 — filtering bookings by room_id triggers a Seq Scan across 5,000 rows

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider     = "postgresql"
  url          = env("DATABASE_URL")
  relationMode = "prisma"
}

model LabRoom {
  id        Int       @id @default(autoincrement())
  name      String
  building  String
  floor     Int
  capacity  Int       @default(30)
  createdAt DateTime  @default(now()) @map("created_at")
  bookings  Booking[]

  @@map("lab_rooms")
}

model Booking {
  id        Int      @id @default(autoincrement())
  roomId    Int      @map("room_id")
  bookedBy  String   @map("booked_by")
  purpose   String
  startsAt  DateTime @map("starts_at")
  createdAt DateTime @default(now()) @map("created_at")
  room      LabRoom  @relation(fields: [roomId], references: [id], onDelete: Cascade)

  @@map("bookings")
}</code></pre>

<p><strong>Starter file 3 — <code>03-n-plus-1.mjs</code></strong> (contains the identity bug and N+1 loop):</p>
<pre><code class="language-javascript">// 03-n-plus-1.mjs — Starter script with 2 bugs from Hibernate/JPA habits:
// Bug A (identity): mutating a JS object and expecting it to sync &amp; persist automatically
// Bug B (N+1): fetching 20 bookings then looping findUnique for each room -&gt; 21 SQL queries
// After Task 2, Prisma Client is generated into ./generated/prisma (not '@prisma/client')
import { PrismaClient } from './generated/prisma/index.js';

// TODO: Enable { emit: 'event', level: 'query' } and attach prisma.$on('query', ...)
// to count SQL queries and print SQL + params
const prisma = new PrismaClient();

async function main() {
  // --- Part A: Identity misconception ---
  const a = await prisma.labRoom.findUnique({ where: { id: 1 } });
  const b = await prisma.labRoom.findUnique({ where: { id: 1 } });

  console.log('a === b:', a === b);
  if (b) {
    b.name = 'IoT Lab (da doi trong RAM)';
  }
  console.log('a.name sau khi sua b.name:', a?.name);

  // TODO: Call prisma.labRoom.update(...) if you truly want to persist the new name
  const fresh = await prisma.labRoom.findUnique({ where: { id: 1 } });
  console.log('DB name thuc te:', fresh?.name);

  // --- Part B: N+1 loop ---
  // TODO: Replace the findUnique loop below with include: { room: true }
  const bookings = await prisma.booking.findMany({
    take: 20,
    orderBy: { id: 'asc' },
  });

  const lines = [];
  for (const bk of bookings) {
    const room = await prisma.labRoom.findUnique({ where: { id: bk.roomId } });
    lines.push(&#96;#&#36;{bk.id} | &#36;{bk.bookedBy} -&gt; &#36;{room?.name}&#96;);
  }
  console.log(&#96;Da nap &#36;{lines.length} lich dat. Dong dau:&#96;, lines[0]);
}

main()
  .catch((err) =&gt; {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() =&gt; prisma.$disconnect());</code></pre>

<p><strong>Starter file 4 — <code>04-explain.mjs</code></strong> (query logging and <code>EXPLAIN ANALYZE</code> scaffold for Task 4):</p>
<pre><code class="language-javascript">// 04-explain.mjs — Starter script for Task 4:
// Goals:
// 1. Capture the SQL Prisma generates for 2 queries: filtering by roomId and searching bookedBy with contains
// 2. Run EXPLAIN ANALYZE on PostgreSQL for both SQL queries
// 3. Add @@index([roomId]) to the schema, push the change, and re-run to compare Seq Scan vs Index Scan

// After Task 2, Prisma Client lives in ./generated/prisma
import { PrismaClient } from './generated/prisma/index.js';
import pg from 'pg';

const prisma = new PrismaClient({
  log: [{ emit: 'event', level: 'query' }],
});

const captured = [];
prisma.$on('query', (e) =&gt; {
  captured.push({ query: e.query, params: e.params, duration: e.duration });
});

async function main() {
  // TODO: Ensure the bookings table has ~5,000 rows and ANALYZE bookings has been run
  const byRoom = await prisma.booking.findMany({
    where: { roomId: 7 },
    take: 5,
  });

  const byEmail = await prisma.booking.findMany({
    where: { bookedBy: { contains: 'cuong' } },
    take: 5,
  });

  console.log('So ket qua byRoom:', byRoom.length, '| byEmail:', byEmail.length);
  for (const c of captured) {
    console.log('SQL   :', c.query);
    console.log('PARAMS:', c.params);
  }

  // TODO: Use pg.Client to connect to DATABASE_URL and run EXPLAIN ANALYZE for both queries above
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  await client.end();
}

main()
  .catch((err) =&gt; {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() =&gt; prisma.$disconnect());</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Introspect the legacy database with <code>db pull</code> and preserve clean names</h4>
<p><strong>Target database:</strong> <code>labflow_legacy</code> (<code>export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_legacy"</code>).</p>
<p><strong>Why this step matters:</strong> When you join an existing project or internship team, the database often predates Prisma (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-5-ba-luong">Lesson 1.5 — Workflow 3</a>). Running <code>db pull --print</code> lets you read the live database schema safely without overwriting any file, and testing a second pull proves that Prisma preserves your <code>@map</code>/<code>@@map</code> conventions.</p>
<p><strong>Notice granularity (Lesson 1.1):</strong> Look at <code>lab_rooms</code> — <code>building</code> and <code>floor</code> are flattened directly onto <code>lab_rooms</code> instead of living in a separate <code>locations</code> table, because every lab room has exactly one building and floor and you filter by them directly (Approach A in <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-1-lech-tro-khang">Lesson 1.1</a>).</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Load starter <code>legacy-init.sql</code> into <code>labflow_legacy</code>: <code>psql "$DATABASE_URL" -f legacy-init.sql</code>.</li>
<li>Create a minimal schema file <code>empty.prisma</code> containing only the <code>datasource db</code> block below, then run <code>npx prisma db pull --print --schema empty.prisma</code>.</li>
<li>Create <code>mapped.prisma</code> by copying the 1A output, renaming models and fields to clean PascalCase/camelCase (<code>LabRoom</code>, <code>Booking</code>, <code>roomId</code>, <code>bookedBy</code>, <code>startsAt</code>, <code>createdAt</code>), and mapping them back to the SQL names with <code>@@map("lab_rooms")</code>, <code>@@map("bookings")</code>, and <code>@map("...")</code> on each snake_case column (you can compare with the model blocks in starter <code>prisma/schema.prisma</code>). Run <code>db pull --print --schema mapped.prisma</code> and verify your clean names survive.</li>
</ol>
<pre><code class="language-prisma">// empty.prisma — minimal schema with only the datasource block
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}</code></pre>
<pre><code class="language-bash"># Step 1A: Introspect from empty.prisma
npx prisma db pull --print --schema empty.prisma

# Step 1B: Introspect again after creating mapped.prisma with @map and @@map
npx prisma db pull --print --schema mapped.prisma</code></pre>
<p><strong>Expected output (1A — raw snake_case from PostgreSQL):</strong></p>
<div class="out">datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model bookings {
  id         Int       @id @default(autoincrement())
  room_id    Int
  booked_by  String
  purpose    String
  starts_at  DateTime
  created_at DateTime  @default(now())
  lab_rooms  lab_rooms @relation(fields: [room_id], references: [id], onDelete: Cascade, onUpdate: NoAction)
}

model lab_rooms {
  id         Int        @id @default(autoincrement())
  name       String
  building   String
  floor      Int
  capacity   Int        @default(30)
  created_at DateTime   @default(now())
  bookings   bookings[]
}</div>
<p><strong>Expected output (1B — clean names preserved after adding <code>@map</code>/<code>@@map</code>):</strong></p>
<div class="out">datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model LabRoom {
  id        Int       @id @default(autoincrement())
  name      String
  building  String
  floor     Int
  capacity  Int       @default(30)
  createdAt DateTime  @default(now()) @map("created_at")
  bookings  Booking[]

  @@map("lab_rooms")
}

model Booking {
  id        Int      @id @default(autoincrement())
  roomId    Int      @map("room_id")
  bookedBy  String   @map("booked_by")
  purpose   String
  startsAt  DateTime @map("starts_at")
  createdAt DateTime @default(now()) @map("created_at")
  room      LabRoom  @relation(fields: [roomId], references: [id], onDelete: Cascade, onUpdate: NoAction)

  @@map("bookings")
}</div>
<p><em>Note on <code>onUpdate: NoAction</code>:</em> Even if you omit <code>onUpdate</code> in your <code>mapped.prisma</code>, PostgreSQL's default foreign key rule for <code>REFERENCES lab_rooms(id) ON DELETE CASCADE</code> is <code>ON UPDATE NO ACTION</code>, so <code>db pull --print</code> accurately prints <code>onUpdate: NoAction</code> in 1B — that is expected.</p>
<p><strong>Done when:</strong> <code>db pull --print</code> on your <code>mapped.prisma</code> prints the <code>datasource</code> block plus <code>LabRoom</code>, <code>Booking</code>, <code>roomId</code>, <code>bookedBy</code>, and <code>startsAt</code> intact instead of reverting to <code>lab_rooms</code> or <code>booked_by</code> (<code>onUpdate: NoAction</code> in the output is expected).</p>

<h4>Task 2 — Troubleshoot <code>relationMode = "prisma"</code>, generate to custom <code>output</code>, and inspect the generated client</h4>
<p><strong>Target databases:</strong> <code>labflow_bug</code> for Step 1 (broken starter schema) and <code>labflow_fix</code> for Step 3 (fixed schema). Do <strong>not</strong> push onto <code>labflow_legacy</code> — it already has a SQL foreign key from <code>legacy-init.sql</code>, so your FK count would not be 0.</p>
<p><strong>Why this step matters:</strong> This is Troubleshooting Task #1, combining <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-4-datasource-generator">Lesson 1.4</a> and <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-2-generate-viet-gi">Lesson 1.2</a>. A single wrong line in <code>datasource</code> (<code>relationMode = "prisma"</code>) silently strips database-level foreign keys — meaning any raw SQL job, admin script, or attacker with SQL access can insert corrupt orphan data without PostgreSQL blinking. Meanwhile, pointing <code>generator.output</code> outside <code>node_modules</code> lets you inspect what <code>prisma generate</code> actually builds.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Point <code>DATABASE_URL</code> at the empty <code>labflow_bug</code> database, push the <strong>buggy starter schema</strong> (<code>npx prisma db push --schema prisma/schema.prisma --skip-generate</code>), query <code>information_schema.table_constraints</code> for <code>FOREIGN KEY</code> constraints on <code>bookings</code>, and insert an orphan booking with <code>room_id = 9999</code>. Observe that PostgreSQL returns <code>(0 rows)</code> and <code>INSERT 0 1</code>!</li>
<li>Fix <code>prisma/schema.prisma</code>: change <code>relationMode</code> to <code>"foreignKeys"</code> (or remove the line, since <code>"foreignKeys"</code> is the default) and add <code>output = "../generated/prisma"</code> to <code>generator client</code> (note: <code>output</code> is relative to <code>schema.prisma</code>, not project root — add <code>generated/</code> to <code>.gitignore</code>!).</li>
<li>Switch <code>DATABASE_URL</code> to the clean <code>labflow_fix</code> database, run <code>npx prisma db push --schema prisma/schema.prisma --skip-generate</code>, re-check <code>information_schema.table_constraints</code>, and retry inserting <code>room_id = 9999</code>. Verify PostgreSQL rejects it with <code>bookings_room_id_fkey</code>.</li>
<li>Run <code>npx prisma generate</code>, inspect the generated folder (file list, byte sizes of <code>index.d.ts</code> vs <code>index.js</code>, <code>$LabRoomPayload</code> showing <code>objects</code> vs <code>scalars</code>, <code>inlineSchema</code> in <code>index.js</code>), check <code>npx prisma -v</code> for <code>Computed binaryTarget</code>, and practice multi-file schema organization: create a new folder <code>schema-dir/</code> (not in the starter files above) with two files — <code>schema-dir/schema.prisma</code> keeping <strong>only</strong> <code>generator client</code> + <code>datasource db</code>, and <code>schema-dir/lab.prisma</code> holding both models (<code>LabRoom</code> and <code>Booking</code>, no <code>import</code> needed). Notice that <code>output = "../generated/prisma"</code> is resolved <strong>relative to the schema directory</strong> (<code>schema-dir/</code> &rarr; <code>../generated/prisma</code>, the same project-root path as from <code>prisma/schema.prisma</code>). Validate it with <code>npx prisma validate --schema schema-dir</code>.</li>
</ol>
<pre><code class="language-bash"># Step 2A — on labflow_bug (broken starter schema with relationMode = "prisma")
export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_bug"
npx prisma db push --schema prisma/schema.prisma --skip-generate
psql "$DATABASE_URL" -c "SELECT constraint_name, constraint_type FROM information_schema.table_constraints WHERE table_name = 'bookings' AND constraint_type = 'FOREIGN KEY';"
psql "$DATABASE_URL" -c "INSERT INTO bookings (room_id, booked_by, purpose, starts_at) VALUES (9999, 'orphan@fpt.edu.vn', 'Phong ma', '2026-12-10 09:00:00');"
psql "$DATABASE_URL" -c "SELECT id, room_id, booked_by FROM bookings WHERE room_id = 9999;"

# Step 2B — after fixing schema.prisma, switch to clean labflow_fix
export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_fix"
npx prisma db push --schema prisma/schema.prisma --skip-generate
psql "$DATABASE_URL" -c "SELECT constraint_name, constraint_type FROM information_schema.table_constraints WHERE table_name = 'bookings' AND constraint_type = 'FOREIGN KEY';"
psql "$DATABASE_URL" -c "INSERT INTO bookings (room_id, booked_by, purpose, starts_at) VALUES (9999, 'orphan@fpt.edu.vn', 'Phong ma', '2026-12-10 09:00:00');"

# Step 2C — generate to custom output, inspect files, check engine target &amp; validate multi-file schema
npx prisma generate --schema prisma/schema.prisma
ls generated/prisma | xargs
wc -c generated/prisma/index.d.ts generated/prisma/index.js
grep -n -A 12 'export type &#92;$LabRoomPayload' generated/prisma/index.d.ts
grep -nE '"clientVersion"|"engineVersion"|"activeProvider"|"inlineSchema"|getPrismaClient&#92;(config' generated/prisma/index.js | cut -c1-110
npx prisma -v | grep -E 'prisma|@prisma/client|Computed binaryTarget|Query Engine'
npx prisma validate --schema schema-dir</code></pre>
<p><strong>Expected output (broken starter schema on <code>labflow_bug</code> — 0 foreign keys, orphan row slips through!):</strong></p>
<div class="out"> constraint_name | constraint_type 
-----------------+-----------------
(0 rows)
INSERT 0 1
 id | room_id |     booked_by     
----+---------+-------------------
  1 |    9999 | orphan@fpt.edu.vn
(1 row)</div>
<p><strong>Expected output (fixed schema on <code>labflow_fix</code> — PostgreSQL enforces real FK and blocks orphan row):</strong></p>
<div class="out">    constraint_name    | constraint_type 
-----------------------+-----------------
 bookings_room_id_fkey | FOREIGN KEY
(1 row)
ERROR:  insert or update on table "bookings" violates foreign key constraint "bookings_room_id_fkey"
DETAIL:  Key (room_id)=(9999) is not present in table "lab_rooms".</div>
<p><strong>Expected output (inspecting generated code, engine target, and multi-file schema validation):</strong></p>
<div class="out">Prisma schema loaded from prisma/schema.prisma
✔ Generated Prisma Client (v6.19.3) to ./generated/prisma in &lt;ms&gt;
client.d.ts client.js default.d.ts default.js edge.d.ts edge.js index-browser.js index.d.ts index.js libquery_engine-darwin-arm64.dylib.node package.json query_engine_bg.js query_engine_bg.wasm runtime schema.prisma wasm-edge-light-loader.mjs wasm-worker-loader.mjs wasm.d.ts wasm.js
  135389 generated/prisma/index.d.ts
   10595 generated/prisma/index.js
  145984 total
1238:  export type $LabRoomPayload&lt;ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs&gt; = {
1239-    name: "LabRoom"
1240-    objects: {
1241-      bookings: Prisma.$BookingPayload&lt;ExtArgs&gt;[]
1242-    }
1243-    scalars: $Extensions.GetPayloadResult&lt;{
1244-      id: number
1245-      name: string
1246-      building: string
1247-      floor: number
1248-      capacity: number
1249-      createdAt: Date
1250-    }, ExtArgs["result"]["labRoom"]&gt;
162:  "clientVersion": "6.19.3",
163:  "engineVersion": "c2990dca591cba766e3b7ef5d9e8a84796e47ab7",
167:  "activeProvider": "postgresql",
177:  "inlineSchema": "generator client {&#92;n  provider = &#92;"prisma-client-js&#92;"&#92;n  output   = &#92;"../generated/pris
212:const PrismaClient = getPrismaClient(config)
prisma                  : 6.19.3
@prisma/client          : 6.19.3
Computed binaryTarget   : darwin-arm64
Query Engine (Node-API) : libquery-engine c2990dca591cba766e3b7ef5d9e8a84796e47ab7 (at node_modules/@prisma/engines/libquery_engine-darwin-arm64.dylib.node)
Prisma schema loaded from schema-dir
The schemas at schema-dir are valid 🚀</div>

<p><strong>Deploying to Alpine Docker (illustration only — do not run this target download offline):</strong> Notice <code>Computed binaryTarget: darwin-arm64</code> above. If you build on macOS or Debian (glibc) and run in a <code>node:22-alpine</code> container (musl), you must list both targets in <code>generator client</code> (we do not execute this download on the offline authoring machine; run it when building your real Docker image — covered in depth in <a href="/courses/prisma-orm/learn?lessonSlug=pr-11-1-engine-trong-anh">Lesson 11.1</a> and <a href="/courses/docker/learn?lessonSlug=dk-4-1-dockerfile-dau-tien">Docker Lesson 4.1</a>):</p>
<pre><code class="language-prisma">// Production snippet for Alpine Docker (not executed on offline authoring host)
generator client {
  provider      = "prisma-client-js"
  output        = "../generated/prisma"
  binaryTargets = ["native", "linux-musl-openssl-3.0.x"]
}</code></pre>
<div class="note-ct"><strong>Real incident on cuongthai.com (18/08/2026):</strong> A deploy script accidentally ran <code>docker build .</code> using a default Alpine (musl) Dockerfile while the generated Prisma client carried a Debian (glibc) engine. Build passed, push passed, container swap passed — then the backend crashed in a restart loop and the API returned <strong>502 for ~7 minutes</strong>. Remember the rule written into the repo: <em>a green build does not mean a runnable image</em>.</div>
<p><strong>Done when:</strong> PostgreSQL enforces <code>bookings_room_id_fkey</code> on <code>labflow_fix</code> and rejects <code>room_id = 9999</code>; your custom <code>generated/prisma/</code> contains <code>index.d.ts</code> (~135 KB) and thin <code>index.js</code> (~10.6 KB) plus your platform's native engine binary; and <code>prisma validate</code> succeeds on the multi-file <code>schema-dir</code> folder.</p>

<h4>Task 3 — Catch the identity bug and fix the 21-query N+1 loop using query logs</h4>
<p><strong>Target database:</strong> <code>labflow_legacy</code> (loaded from <code>legacy-init.sql</code> with 5 rooms and 20 bookings: <code>export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_legacy"</code>).</p>
<p><strong>Why this step matters:</strong> This is Troubleshooting Task #2, practising <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-1-lech-tro-khang">Lesson 1.1</a> and <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-3-thanh-sql">Lesson 1.3</a>. Developers coming from Java/Spring Boot (Hibernate/JPA) often assume two reads of the same row return the same object reference and that mutating a field saves automatically. Prisma intentionally has <strong>no identity map, no change tracking, and no lazy loading</strong>. Turning on <code>$on('query')</code> also lets you see the exact parameterized SQL leaving the Rust query engine.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Your Node.js process</span><span class="lz-v">Generated <code>PrismaClient</code> (thin ~10.6 KB Proxy + TypeScript types). Builds a JSON protocol message — knows zero SQL.</span></div>
<div class="lz-layer"><span class="lz-k">Rust Query Engine (Node-API)</span><span class="lz-v">Validates against embedded <code>inlineSchema</code>, generates parameterized SQL (<code>$1, $2</code>), manages the connection pool, and reshapes flat rows into nested objects.</span></div>
<div class="lz-layer"><span class="lz-k">PostgreSQL</span><span class="lz-v">Parses SQL, chooses <code>Seq Scan</code> vs <code>Index Scan</code> in the planner, executes queries, and enforces real <code>FOREIGN KEY</code> / <code>UNIQUE</code> constraints.</span></div>
</div>

<p><strong>What to do:</strong></p>
<ol>
<li>Verify that <code>03-n-plus-1.mjs</code> imports <code>PrismaClient</code> from <code>./generated/prisma/index.js</code> (the custom <code>output</code> you generated in Task 2 — importing from <code>@prisma/client</code> now throws <code>@prisma/client did not initialize yet</code>). Turn on event logging (<code>log: [{ emit: 'event', level: 'query' }]</code>) and attach a counter in <code>prisma.$on('query', ...)</code>, then run <code>node 03-n-plus-1.mjs</code> against <code>labflow_legacy</code>. Confirm that <code>a === b</code> is <code>false</code>, mutating <code>b.name</code> leaves both <code>a.name</code> and the database unchanged, and loading 20 bookings triggers <strong>21 SQL queries</strong> (1 query for bookings + 20 individual <code>SELECT ... FROM lab_rooms</code> queries).</li>
<li>Fix Part A by calling <code>prisma.labRoom.update({ where: { id: 1 }, data: { name: 'IoT Embedded Lab (v2)' } })</code> explicitly.</li>
<li>Fix Part B by removing the inner <code>findUnique</code> loop and adding <code>include: { room: true }</code> directly to <code>prisma.booking.findMany(...)</code>.</li>
<li>Re-run and confirm the query count drops from <strong>21 to 2</strong>, with the second SQL query batching room IDs via <code>IN ($1,$2,$3,$4,$5)</code>.</li>
</ol>
<p><strong>Expected output (before fixing — broken starter):</strong></p>
<div class="out">a === b: false
a.name sau khi sua b.name: IoT Embedded Lab
DB name thuc te: IoT Embedded Lab
Tong so cau SQL (ban N+1): 21
prisma:query SELECT "public"."bookings"."id", "public"."bookings"."room_id", "public"."bookings"."booked_by", "public"."bookings"."purpose", "public"."bookings"."starts_at", "public"."bookings"."created_at" FROM "public"."bookings" WHERE 1=1 ORDER BY "public"."bookings"."id" ASC LIMIT $1 OFFSET $2
prisma:query SELECT "public"."lab_rooms"."id", "public"."lab_rooms"."name", "public"."lab_rooms"."building", "public"."lab_rooms"."floor", "public"."lab_rooms"."capacity", "public"."lab_rooms"."created_at" FROM "public"."lab_rooms" WHERE ("public"."lab_rooms"."id" = $1 AND 1=1) LIMIT $2 OFFSET $3
... (18 cau SELECT lab_rooms nua)
Dong ket qua dau tien: #1 | sv1@fpt.edu.vn -&gt; IoT Embedded Lab</div>
<p><strong>Expected output (after fixing — explicit <code>update()</code> + <code>include: { room: true }</code>):</strong></p>
<div class="out">a === b: false
DB name sau update: IoT Embedded Lab (v2)
Tong so cau SQL (ban include): 2
SQL #1: SELECT "public"."bookings"."id", "public"."bookings"."room_id", "public"."bookings"."booked_by", "public"."bookings"."purpose", "public"."bookings"."starts_at", "public"."bookings"."created_at" FROM "public"."bookings" WHERE 1=1 ORDER BY "public"."bookings"."id" ASC LIMIT $1 OFFSET $2
PARAMS : [20,0]
SQL #2: SELECT "public"."lab_rooms"."id", "public"."lab_rooms"."name", "public"."lab_rooms"."building", "public"."lab_rooms"."floor", "public"."lab_rooms"."capacity", "public"."lab_rooms"."created_at" FROM "public"."lab_rooms" WHERE "public"."lab_rooms"."id" IN ($1,$2,$3,$4,$5) OFFSET $6
PARAMS : [1,2,3,4,5,0]
Da nap 20 lich dat. Dong dau: #1 | sv1@fpt.edu.vn -&gt; IoT Embedded Lab (v2)</div>
<p><strong>Security note (why <code>$1, $2</code> matters):</strong> Look at <code>PARAMS: [20,0]</code> and <code>IN ($1,$2,$3,$4,$5)</code>. Prisma separates values from SQL text structurally, so an attacker passing <code>' OR 1=1 --</code> into a filter cannot break out of the query string. The one place where that protection disappears — <code>$queryRawUnsafe</code> — is covered in <a href="/courses/prisma-orm/learn?lessonSlug=pr-10-1-bon-ham-tho">Lesson 10.1</a>.</p>
<p><strong>Done when:</strong> Query count drops from 21 to 2, SQL #2 uses <code>IN ($1,...)</code>, every column is named explicitly (never <code>SELECT *</code>), and <code>LabRoom #1</code> reads back as <code>IoT Embedded Lab (v2)</code> from PostgreSQL.</p>

<h4>Task 4 — Copy logged SQL into PostgreSQL and verify indexes with <code>EXPLAIN ANALYZE</code></h4>
<p><strong>Target database:</strong> <code>labflow_explain</code> (<code>export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_explain"</code>).</p>
<p><strong>Why this step matters:</strong> Prisma's log tells you <em>what</em> SQL ran and how many milliseconds it took, never <em>why</em> it was slow (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-3-thanh-sql">Lesson 1.3</a>). PostgreSQL also does <strong>not</strong> automatically index foreign key columns (<a href="/courses/prisma-orm/learn?lessonSlug=pr-0-3-nam-phut">Lesson 0.3</a>). To test the query planner realistically, we seed 50 rooms and 5,000 bookings — on a tiny 20-row table, PostgreSQL rightly prefers a sequential scan anyway.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Push the Task 2 schema (which does <em>not</em> have <code>@@index([roomId])</code> yet) to <code>labflow_explain</code> via <code>npx prisma db push --skip-generate</code>, then run the SQL block below to seed 50 rooms and 5,000 bookings and run <code>ANALYZE</code> so PostgreSQL refreshes table statistics. Because <code>((g - 1) % 50) + 1</code> cycles room IDs 1..50 evenly across 5,000 rows, every room gets exactly <strong>100 bookings</strong> (<code>5,000 / 50 = 100</code>, so filtering <code>room_id = 7</code> discards 4,900 rows); and <code>g % 500 = 0</code> puts <code>cuong.thai@fpt.edu.vn</code> on rows 500, 1000, …, 5000 — exactly <strong>10 matching rows</strong> (4,990 discarded).</li>
<li>Run two Prisma queries with <code>$on('query')</code> (using <code>04-explain.mjs</code>): <code>where: { roomId: 7 }</code> and <code>where: { bookedBy: { contains: 'cuong' } }</code>. Inspect the exact SQL and <code>PARAMS</code> Prisma logs.</li>
<li>Copy the logged SQL into <code>psql</code> to run <code>EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF)</code>: <strong>replace the <code>$1</code> placeholder with the concrete value in <code>PARAMS</code></strong> (<code>7</code> for <code>room_id</code>, <code>'%cuong%'</code> for <code>booked_by</code>) and <strong>drop <code>ORDER BY ... LIMIT ... OFFSET ...</code></strong> so PostgreSQL scans all matching rows cleanly instead of stopping early after 5 rows. Confirm <code>WHERE "room_id" = 7</code> runs a <code>Seq Scan on bookings</code> and discards 4,900 rows.</li>
<li>Add <code>@@index([roomId])</code> inside <code>model Booking</code> in <code>prisma/schema.prisma</code>, <strong>apply it to PostgreSQL</strong> with <code>npx prisma db push --skip-generate</code> (which runs <code>CREATE INDEX "bookings_room_id_idx" ON "bookings"("room_id");</code> — editing the schema file alone does not change PostgreSQL!), run <code>psql "$DATABASE_URL" -c "ANALYZE bookings;"</code>, and re-run both <code>EXPLAIN ANALYZE</code> commands below.</li>
</ol>
<pre><code class="language-sql">-- Step 4.1: Seed 50 rooms and 5,000 bookings into labflow_explain (run via psql "$DATABASE_URL")
INSERT INTO lab_rooms (name, building, floor, capacity)
SELECT 'Lab ' || g, 'Alpha', (g % 4) + 1, 30
FROM generate_series(1, 50) AS g;

INSERT INTO bookings (room_id, booked_by, purpose, starts_at)
SELECT
  ((g - 1) % 50) + 1,
  CASE WHEN g % 500 = 0 THEN 'cuong.thai@fpt.edu.vn' ELSE 'student' || g || '@fpt.edu.vn' END,
  'Lab session #' || g,
  TIMESTAMP '2026-12-01 08:00:00' + (g || ' minutes')::interval
FROM generate_series(1, 5000) AS g;

ANALYZE lab_rooms;
ANALYZE bookings;</code></pre>
<pre><code class="language-bash"># Step 4.3: Run EXPLAIN ANALYZE before adding the index (replacing $1 with 7 and dropping ORDER BY/LIMIT)
psql "$DATABASE_URL" -c 'EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT "id", "room_id", "booked_by", "purpose", "starts_at" FROM "public"."bookings" WHERE "room_id" = 7;'

# Step 4.4: After adding @@index([roomId]) to prisma/schema.prisma, apply it to PostgreSQL &amp; refresh stats
npx prisma db push --skip-generate
psql "$DATABASE_URL" -c "ANALYZE bookings;"

# Re-run EXPLAIN ANALYZE for both queries (room_id = 7 and contains -&gt; LIKE '%cuong%')
psql "$DATABASE_URL" -c 'EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT "id", "room_id", "booked_by", "purpose", "starts_at" FROM "public"."bookings" WHERE "room_id" = 7;'
psql "$DATABASE_URL" -c "EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT &#92;"id&#92;", &#92;"room_id&#92;", &#92;"booked_by&#92;" FROM &#92;"public&#92;".&#92;"bookings&#92;" WHERE &#92;"booked_by&#92;"::text LIKE '%cuong%';"</code></pre>
<p><strong>Expected output (SQL generated by Prisma):</strong></p>
<div class="out">SQL (roomId = 7): SELECT "public"."bookings"."id", "public"."bookings"."room_id", "public"."bookings"."booked_by", "public"."bookings"."purpose", "public"."bookings"."starts_at", "public"."bookings"."created_at" FROM "public"."bookings" WHERE "public"."bookings"."room_id" = $1 ORDER BY "public"."bookings"."id" ASC LIMIT $2 OFFSET $3
PARAMS          : [7,5,0]
SQL (contains)  : SELECT "public"."bookings"."id", "public"."bookings"."room_id", "public"."bookings"."booked_by", "public"."bookings"."purpose", "public"."bookings"."starts_at", "public"."bookings"."created_at" FROM "public"."bookings" WHERE "public"."bookings"."booked_by"::text LIKE $1 ORDER BY "public"."bookings"."id" ASC LIMIT $2 OFFSET $3
PARAMS          : ["%cuong%",5,0]</div>
<p><strong>Expected output (<code>EXPLAIN ANALYZE</code> before index &rarr; after applying <code>@@index([roomId])</code> &rarr; <code>contains</code> still Seq Scan):</strong></p>
<div class="out">=== [4B] EXPLAIN ANALYZE truoc khi co @@index([roomId]) (5.000 hang) ===
Seq Scan on bookings (actual rows=100.00 loops=1)
  Filter: (room_id = 7)
  Rows Removed by Filter: 4900
…
=== [4C] Ap @@index([roomId]) bang prisma db push &amp; EXPLAIN ANALYZE sau khi co chi muc ===
Bitmap Heap Scan on bookings (actual rows=100.00 loops=1)
  Recheck Cond: (room_id = 7)
  -&gt;  Bitmap Index Scan on bookings_room_id_idx (actual rows=100.00 loops=1)
        Index Cond: (room_id = 7)
…
=== [4D] EXPLAIN ANALYZE cho contains (LIKE '%cuong%') ===
Seq Scan on bookings (actual rows=10.00 loops=1)
  Filter: (booked_by ~~ '%cuong%'::text)
  Rows Removed by Filter: 4990</div>
<p>Look at 4D: Prisma translated <code>contains: 'cuong'</code> into <code>booked_by::text LIKE '%cuong%'</code> (shown as <code>~~</code> inside Postgres). A leading wildcard <code>%</code> cannot use a regular B-tree index, so PostgreSQL scanned all 5,000 rows and threw away 4,990. You will learn how to fix substring search with trigram indexes in <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-3-chi-muc">Lesson 9.3</a> and read full query plans in <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL Lesson 10.1</a>.</p>
<p><strong>Done when:</strong> <code>WHERE room_id = 7</code> changes from <code>Seq Scan</code> to <code>Bitmap Index Scan on bookings_room_id_idx</code> (or <code>Index Scan</code>) after pushing <code>@@index([roomId])</code>, and you have verified that <code>contains</code> generates <code>LIKE '%cuong%'</code> and executes a <code>Seq Scan</code>.</p>

<h4>Task 5 — Avoid the <code>db push</code> data-loss trap, inspect <code>migrate dev --create-only</code>, and ship <code>room_code</code> safely</h4>
<p><strong>Target databases:</strong> <code>labflow_legacy</code> (Step 1 — reproducing <code>db push</code> failure on 5 existing rows), <code>labflow_dev</code> (Step 3 — practising <code>migrate dev --create-only</code> with a shadow database), and <code>labflow_mig</code> (Steps 2 &amp; 4 — production-safe <code>migrate deploy</code> keeping all 5 rooms).</p>
<p><strong>Why this step matters:</strong> This is Troubleshooting Task #3, practising <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-5-ba-luong">Lesson 1.5 — Workflows 1 and 2</a> and <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-4-datasource-generator">Lesson 1.4</a> (shadow database). Adding a required column without a default to a populated table is one of the most common day-to-day backend tickets — and running <code>db push --force-reset</code> on the wrong database is one of the fastest ways to wipe production.</p>
<div class="callout danger"><p><strong>DANGER — NEVER run <code>prisma db push --force-reset</code>, <code>prisma db push --accept-data-loss</code>, or <code>prisma migrate reset</code> against production or shared staging databases!</strong> Those flags drop tables or the entire database and wipe all rows. Run destructive experiments ONLY on your disposable local lab database. On production, the ONLY migration command allowed is <code>npx prisma migrate deploy</code> — and once a migration has been applied anywhere, <strong>never edit its SQL file</strong> (you will break its checksum; see <a href="/courses/prisma-orm/learn?lessonSlug=pr-6-1-migration-la-gi">Lesson 6.1</a>).</p></div>
<p><strong>What to do:</strong></p>
<ol>
<li><strong>Step 5A — Witness <code>db push</code> refuse a required column:</strong> Point <code>DATABASE_URL</code> at <code>labflow_legacy</code> (which already has 5 rows in <code>lab_rooms</code>), temporarily add <code>roomCode String @unique @map("room_code")</code> to <code>LabRoom</code>, and run <code>npx prisma db push --skip-generate</code>. Read the exact error message suggesting <code>--force-reset</code>, then <strong>remove the <code>roomCode</code> line temporarily</strong> before Step 2 so the baseline migration does not contain <code>room_code</code> yet.</li>
<li><strong>Step 5B — Generate baseline migration <code>0001_init</code> and seed 5 rooms on <code>labflow_mig</code>:</strong> Do <em>not</em> hand-write <code>0001_init/migration.sql</code> (omitting <code>ON UPDATE CASCADE</code> or misnaming a constraint causes drift in Task 6!). Generate it from your post-Task-4 <code>prisma/schema.prisma</code> (with <code>@@index([roomId])</code>, before <code>roomCode</code>) using <code>prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script</code>, place <code>migration_lock.toml</code> inside <code>prisma/migrations/</code>, apply it to <code>labflow_mig</code> with <code>npx prisma migrate deploy</code>, and insert the 5 real lab rooms using the SQL below.</li>
<li><strong>Step 5C — Practice <code>migrate dev --create-only</code> and the shadow database on <code>labflow_dev</code>:</strong> Apply <code>0001_init</code> to the empty <code>labflow_dev</code> database (0 rows), add <code>roomCode String @unique @map("room_code")</code> back into <code>prisma/schema.prisma</code>, and run <code>npx prisma migrate dev --create-only --name add_room_code</code>. Behind the scenes, Prisma automatically creates a temporary <strong>shadow database</strong>, replays <code>0001_init</code> on it, diffs against <code>schema.prisma</code>, and writes a new migration folder without applying it (on managed cloud DBs where your user lacks <code>CREATEDB</code>, you configure <code>shadowDatabaseUrl</code> — see <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-4-datasource-generator">Lesson 1.4</a> and Extra Challenge #3). Open the generated <code>migration.sql</code> and notice Prisma's warning: <code>ALTER TABLE "lab_rooms" ADD COLUMN "room_code" TEXT NOT NULL;</code> will fail if the table is not empty!</li>
<li><strong>Step 5D — Rewrite the migration into 3 safe steps, deploy to <code>labflow_mig</code>, and regenerate the client:</strong> Replace the generated <code>migration.sql</code> with the 3-step SQL below (nullable &rarr; backfill <code>LAB-001</code>..<code>LAB-005</code> &rarr; <code>SET NOT NULL</code> + <code>CREATE UNIQUE INDEX</code>), switch <code>DATABASE_URL</code> back to <code>labflow_mig</code>, run <code>npx prisma migrate deploy</code>, query <code>lab_rooms</code> and <code>_prisma_migrations</code> to verify all 5 rooms survived, and finish with <code>npx prisma generate --schema prisma/schema.prisma</code> (neither <code>migrate dev --create-only</code> nor <code>migrate deploy</code> regenerates the client, so this refreshes <code>generated/prisma/</code> with the new <code>roomCode</code> field).</li>
</ol>
<pre><code class="language-bash"># Step 5B: Generate 0001_init from schema.prisma (BEFORE adding roomCode!) &amp; create migration_lock.toml
mkdir -p prisma/migrations/20261206000001_init
printf 'provider = "postgresql"&#92;n' &gt; prisma/migrations/migration_lock.toml
npx prisma migrate diff &#92;
  --from-empty &#92;
  --to-schema-datamodel prisma/schema.prisma &#92;
  --script &gt; prisma/migrations/20261206000001_init/migration.sql

# Apply 0001_init to labflow_mig and insert the 5 real lab rooms
export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_mig"
npx prisma migrate deploy --schema prisma/schema.prisma
psql "$DATABASE_URL" -c "INSERT INTO lab_rooms (name, building, floor, capacity) VALUES
  ('IoT Embedded Lab', 'Alpha', 2, 24),
  ('AI Compute Lab', 'Alpha', 3, 20),
  ('Network Security Lab', 'Beta', 1, 30),
  ('Robotics Workshop', 'Beta', 2, 16),
  ('Cloud Sandbox Room', 'Gamma', 4, 36);"

# Step 5C: On empty labflow_dev, apply 0001_init, add roomCode to schema.prisma, then scaffold migration via shadow DB
export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_dev"
npx prisma migrate deploy --schema prisma/schema.prisma
# (Add roomCode String @unique @map("room_code") to LabRoom in prisma/schema.prisma now)
npx prisma migrate dev --create-only --name add_room_code --schema prisma/schema.prisma</code></pre>
<pre><code class="language-sql">-- Replace the generated *_add_room_code/migration.sql with this safe 3-step migration:
-- 1. Add as nullable so existing rows survive
ALTER TABLE "lab_rooms" ADD COLUMN "room_code" TEXT;

-- 2. Backfill existing rows from existing id values
UPDATE "lab_rooms"
SET "room_code" = 'LAB-' || LPAD("id"::text, 3, '0')
WHERE "room_code" IS NULL;

-- 3. Enforce NOT NULL and UNIQUE only after data is valid
ALTER TABLE "lab_rooms" ALTER COLUMN "room_code" SET NOT NULL;
CREATE UNIQUE INDEX "lab_rooms_room_code_key" ON "lab_rooms"("room_code");</code></pre>
<pre><code class="language-bash"># Step 5D: Deploy the 3-step migration to labflow_mig, verify rows, and regenerate Prisma Client
export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_mig"
npx prisma migrate deploy --schema prisma/schema.prisma
psql "$DATABASE_URL" -c "SELECT id, room_code, name, building, floor FROM lab_rooms ORDER BY id;"
psql "$DATABASE_URL" -c "SELECT migration_name, applied_steps_count FROM _prisma_migrations ORDER BY started_at;"
npx prisma generate --schema prisma/schema.prisma</code></pre>
<p><strong>Expected output (Step 5A — <code>db push</code> refuses and threatens data loss on <code>labflow_legacy</code>):</strong></p>
<div class="out">Error: 
⚠️ We found changes that cannot be executed:

  • Added the required column &#96;room_code&#96; to the &#96;lab_rooms&#96; table without a default value. There are 5 rows in this table, it is not possible to execute this step.

You may use the --force-reset flag to drop the database before push like prisma db push --force-reset
All data will be lost.</div>
<p><strong>Expected output (Step 5C — <code>migrate dev --create-only</code> uses a shadow DB to scaffold <code>migration.sql</code> before you edit it):</strong></p>
<div class="out">Prisma schema loaded from prisma/schema.prisma
Datasource "db": PostgreSQL database "labflow_dev", schema "public" at "127.0.0.1:5432"

⚠️  Warnings for the current datasource:

  • A unique constraint covering the columns &#96;[room_code]&#96; on the table &#96;lab_rooms&#96; will be added. If there are existing duplicate values, this will fail.

Prisma Migrate created the following migration without applying it 20261206000002_add_room_code

You can now edit it and apply it by running prisma migrate dev.
/*
  Warnings:

  - A unique constraint covering the columns &#96;[room_code]&#96; on the table &#96;lab_rooms&#96; will be added. If there are existing duplicate values, this will fail.
  - Added the required column &#96;room_code&#96; to the &#96;lab_rooms&#96; table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "lab_rooms" ADD COLUMN     "room_code" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "lab_rooms_room_code_key" ON "lab_rooms"("room_code");</div>
<p><strong>Expected output (Step 5D — after rewriting to 3 steps and running <code>migrate deploy</code> on populated <code>labflow_mig</code>; all 5 rooms survive):</strong></p>
<div class="out">2 migrations found in prisma/migrations

Applying migration &#96;20261206000002_add_room_code&#96;

The following migration(s) have been applied:

migrations/
  └─ 20261206000002_add_room_code/
    └─ migration.sql

All migrations have been successfully applied.
 id | room_code |         name         | building | floor 
----+-----------+----------------------+----------+-------
  1 | LAB-001   | IoT Embedded Lab     | Alpha    |     2
  2 | LAB-002   | AI Compute Lab       | Alpha    |     3
  3 | LAB-003   | Network Security Lab | Beta     |     1
  4 | LAB-004   | Robotics Workshop    | Beta     |     2
  5 | LAB-005   | Cloud Sandbox Room   | Gamma    |     4
(5 rows)
        migration_name        | applied_steps_count 
------------------------------+---------------------
 20261206000001_init          |                   1
 20261206000002_add_room_code |                   1
(2 rows)</div>
<p><strong>Done when:</strong> <code>migrate dev --create-only</code> scaffolded the migration via shadow DB, you edited it into 3 steps, <code>migrate deploy</code> applied it cleanly onto <code>labflow_mig</code>, all 5 original rows in <code>lab_rooms</code> survive with unique <code>room_code</code> values <code>LAB-001</code>..<code>LAB-005</code>, <code>_prisma_migrations</code> lists both migrations, and <code>npx prisma generate</code> has refreshed <code>generated/prisma/</code> with <code>roomCode</code>.</p>

<h4>Task 6 — Verify migration status and catch manual database drift with <code>migrate diff</code></h4>
<p><strong>Target database:</strong> <code>labflow_mig</code> (<code>export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_mig"</code>).</p>
<p><strong>Why this step matters:</strong> In real teams, someone eventually hotfixes a column directly in <code>psql</code> or a GUI tool without writing a migration. <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-5-ba-luong">Lesson 1.5</a> introduced two read-only diagnostic commands that are safe to run on any environment: <code>migrate status</code> and <code>migrate diff --script</code> (deep dive in <a href="/courses/prisma-orm/learn?lessonSlug=pr-6-4-troi-dat">Lesson 6.4</a>).</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Run <code>npx prisma migrate status</code> and confirm <code>Database schema is up to date!</code>.</li>
<li>Run <code>npx prisma migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --script</code> and confirm it prints <code>-- This is an empty migration.</code>.</li>
<li>Simulate a rogue manual edit directly in PostgreSQL: <code>ALTER TABLE "lab_rooms" ADD COLUMN "notes" TEXT;</code>.</li>
<li>Re-run the exact same <code>migrate diff</code> command and watch Prisma pinpoint the drift without touching a single row!</li>
</ol>
<pre><code class="language-bash"># 1. Check migration history status (safe read-only diagnostic)
npx prisma migrate status --schema prisma/schema.prisma

# 2. Check if live DB matches schema.prisma (empty = zero drift)
npx prisma migrate diff &#92;
  --from-schema-datasource prisma/schema.prisma &#92;
  --to-schema-datamodel prisma/schema.prisma &#92;
  --script

# 3. Simulate a rogue manual SQL change, then re-run migrate diff
psql "$DATABASE_URL" -c 'ALTER TABLE "lab_rooms" ADD COLUMN "notes" TEXT;'
npx prisma migrate diff &#92;
  --from-schema-datasource prisma/schema.prisma &#92;
  --to-schema-datamodel prisma/schema.prisma &#92;
  --script</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">2 migrations found in prisma/migrations

Database schema is up to date!
-- This is an empty migration.
-- AlterTable
ALTER TABLE "lab_rooms" DROP COLUMN "notes";</div>
<p>Notice the direction of the diff: going <em>from</em> the live datasource (which has <code>notes</code>) <em>to</em> <code>schema.prisma</code> (which does not), Prisma reports <code>DROP COLUMN "notes"</code> — immediately proving the live database has an untracked column. You would then inspect whether to keep <code>notes</code> (by pulling it into <code>schema.prisma</code> and formalizing a migration) rather than running <code>db push</code> blindly.</p>
<p><strong>Done when:</strong> <code>migrate status</code> reports 2 applied migrations and up-to-date status, clean <code>migrate diff</code> outputs <code>-- This is an empty migration.</code>, and after the simulated <code>ALTER TABLE</code>, <code>migrate diff</code> outputs <code>ALTER TABLE "lab_rooms" DROP COLUMN "notes";</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall"><p><strong>Trap — forgetting to run <code>prisma generate</code> after editing <code>schema.prisma</code> (stale client).</strong> <em>Symptom:</em> you added <code>roomCode</code> via migration, verified the column exists in PostgreSQL, yet Prisma Client throws an unknown field error or does not return <code>roomCode</code>. <em>Cause:</em> the Rust query engine validates every query against the embedded <code>inlineSchema</code> baked into <code>index.js</code> at generate time — NOT against the live database (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-3-thanh-sql">Lesson 1.3</a>). <em>Fix:</em> always re-run <code>npx prisma generate</code> after every schema change, and put it into your CI build step (custom <code>output</code> folders are not covered by <code>node_modules</code> postinstall hooks).</p></div>
<div class="pitfall"><p><strong>Trap — importing from <code>@prisma/client</code> or <code>.prisma/client</code> after setting custom <code>output</code>.</strong> <em>Symptom:</em> Node crashes immediately with <code>@prisma/client did not initialize yet. Please run "prisma generate" and try to import it again.</code>, or imports from <code>.prisma/client</code> / the wrong relative path fail with missing module/model errors. <em>Cause:</em> once you set <code>output = "../generated/prisma"</code>, Prisma stops generating into <code>node_modules/.prisma/client</code> — that internal path moves away completely (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-2-generate-viet-gi">Lesson 1.2</a>), so <code>@prisma/client</code> has no generated client to load. <em>Fix:</em> update every import to point to your custom generated folder (e.g., <code>./generated/prisma/index.js</code>), never import from <code>.prisma/client</code>, and add <code>generated/</code> to <code>.gitignore</code>.</p></div>
<ul>
<li><strong>Mistake 3 — Mixing <code>db push</code> locally with <code>migrate deploy</code> in CI/production.</strong> <em>Symptom:</em> everything works on your laptop, then production deploy fails with missing tables/columns or drift. <em>Cause:</em> <code>db push</code> writes zero files to <code>prisma/migrations/</code> and zero rows to <code>_prisma_migrations</code>. <em>Fix:</em> use <code>db push</code> only for throwaway prototypes or ephemeral CI test databases; as soon as a second person or environment exists, switch strictly to <code>migrate dev</code> (local) and <code>migrate deploy</code> (production).</li>
<li><strong>Mistake 4 — Testing <code>EXPLAIN ANALYZE</code> on a 20-row table and concluding your index is broken.</strong> <em>Symptom:</em> you added <code>@@index([roomId])</code>, ran <code>EXPLAIN ANALYZE</code> on 20 bookings, and still saw <code>Seq Scan</code>. <em>Cause:</em> PostgreSQL's planner knows reading 1 heap page sequentially is faster than traversing a B-tree index plus a heap fetch for 20 rows. <em>Fix:</em> seed realistic row counts (e.g., 5,000+ rows) and run <code>ANALYZE bookings;</code> before reading query plans.</li>
<li><strong>Mistake 5 — Hardcoding <code>DATABASE_URL</code> in <code>schema.prisma</code> or instantiating <code>new PrismaClient()</code> inside a route handler.</strong> <em>Symptom:</em> credentials leak into git history, or PostgreSQL runs out of connections under load. <em>Cause:</em> each <code>new PrismaClient()</code> spins up its own connection pool inside the query engine (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-3-thanh-sql">Lesson 1.3</a>). <em>Fix:</em> always use <code>url = env("DATABASE_URL")</code> and share one singleton <code>PrismaClient</code> per Node.js process.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open only one hint level at a time if you get stuck.</p>
<details><summary>Hint 1 — Direction of thinking (where to look for each bug)</summary>
<ul>
<li><strong>Task 1:</strong> Remember <code>db pull --print</code> outputs to stdout without editing files. Look up the Prisma model-level and field-level mapping attributes that link clean PascalCase/camelCase names to underlying <code>snake_case</code> SQL table and column names.</li>
<li><strong>Task 2:</strong> Inspect the <code>datasource db</code> block for a non-default setting that turns off database-level foreign keys, and inspect <code>generator client</code> for the setting that writes the generated client outside <code>node_modules</code> (remember paths are calculated relative to <code>schema.prisma</code>).</li>
<li><strong>Task 3:</strong> Turn on Prisma's query event logging so you can count every SQL statement, check why mutating a plain JS object does not write to PostgreSQL, and look at the loop inside <code>03-n-plus-1.mjs</code> — every <code>await</code> inside a <code>for</code> loop over database rows is a red flag for N+1.</li>
<li><strong>Task 4–6:</strong> PostgreSQL needs <code>ANALYZE</code> and enough rows to pick an index, and remember editing <code>schema.prisma</code> alone does not create the index in PostgreSQL until you push it. For Task 5, generate the baseline migration with <code>migrate diff</code> instead of hand-writing it, use <code>migrate dev --create-only</code> on an empty dev DB to see what Prisma generates, and rewrite adding a NOT NULL column into three phases: nullable &rarr; backfill &rarr; tighten constraints.</li>
</ul>
</details>
<details><summary>Hint 2 — Exact Prisma constructs and SQL clauses to use</summary>
<ul>
<li><strong>Task 1:</strong> Put <code>@@map("lab_rooms")</code> / <code>@@map("bookings")</code> at the bottom of each model and <code>@map("room_id")</code>, <code>@map("booked_by")</code>, <code>@map("starts_at")</code>, <code>@map("created_at")</code> on the camelCase fields.</li>
<li><strong>Task 2:</strong> Set <code>relationMode = "foreignKeys"</code> in <code>datasource db</code> and <code>output = "../generated/prisma"</code> in <code>generator client</code>. Query <code>information_schema.table_constraints WHERE table_name = 'bookings' AND constraint_type = 'FOREIGN KEY'</code> to prove whether a real FK exists.</li>
<li><strong>Task 3:</strong> Pass <code>{ log: [{ emit: 'event', level: 'query' }] }</code> to <code>new PrismaClient(...)</code>, register <code>prisma.$on('query', ...)</code>, replace the <code>for</code> loop with <code>prisma.booking.findMany({ take: 20, orderBy: { id: 'asc' }, include: { room: true } })</code>, and call <code>prisma.labRoom.update({ where: { id: 1 }, data: { name: 'IoT Embedded Lab (v2)' } })</code>.</li>
<li><strong>Task 4:</strong> Add <code>@@index([roomId])</code> inside <code>model Booking</code> and push it with <code>npx prisma db push --skip-generate</code>. Use <code>EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF)</code> after substituting <code>$1</code> with <code>7</code> or <code>'%cuong%'</code> and dropping <code>ORDER BY/LIMIT</code>.</li>
<li><strong>Task 5–6:</strong> Generate <code>0001_init/migration.sql</code> with <code>npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script</code>. In <code>*_add_room_code/migration.sql</code>, backfill with <code>UPDATE "lab_rooms" SET "room_code" = 'LAB-' || LPAD("id"::text, 3, '0') WHERE "room_code" IS NULL;</code> before <code>ALTER COLUMN "room_code" SET NOT NULL</code>. Check drift with <code>npx prisma migrate diff --from-schema-datasource ... --to-schema-datamodel ... --script</code>.</li>
</ul>
</details>
<details><summary>Hint 3 — Almost full solution (command sequence &amp; key lines)</summary>
<p>Complete schema shape for <code>prisma/schema.prisma</code> (before Task 5 adds <code>roomCode</code>, omit the <code>roomCode</code> line):</p>
<pre><code class="language-prisma">generator client {
  provider = "prisma-client-js"
  output   = "../generated/prisma"
}

datasource db {
  provider     = "postgresql"
  url          = env("DATABASE_URL")
  relationMode = "foreignKeys"
}

model Booking {
  id       Int      @id @default(autoincrement())
  roomId   Int      @map("room_id")
  bookedBy String   @map("booked_by")
  // ...
  room     LabRoom  @relation(fields: [roomId], references: [id], onDelete: Cascade)

  @@index([roomId])
  @@map("bookings")
}</code></pre>
<p>For Task 6, make sure <code>prisma/migrations/migration_lock.toml</code> contains <code>provider = "postgresql"</code> so <code>npx prisma migrate deploy</code> and <code>npx prisma migrate status</code> recognize the migration history.</p>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1: Introspect legacy DB with <code>db pull --print</code> and preserve <code>@map</code>/<code>@@map</code> names</td><td>1.5</td><td>Second <code>db pull --print</code> keeps <code>LabRoom</code>, <code>Booking</code>, <code>roomId</code>, <code>bookedBy</code>, <code>startsAt</code></td></tr>
<tr><td>Task 2: Diagnose <code>relationMode = "prisma"</code>, restore real FK, generate to custom <code>output</code>, inspect files &amp; validate multi-file schema</td><td>2</td><td><code>room_id = 9999</code> fails with <code>bookings_room_id_fkey</code>; <code>generated/prisma/index.d.ts</code> has <code>$LabRoomPayload</code>; <code>prisma validate</code> passes on <code>schema-dir</code></td></tr>
<tr><td>Task 3: Fix identity misconception and eliminate N+1 loop via <code>$on('query')</code> + <code>include</code></td><td>2</td><td>Query count drops from 21 to 2 (<code>IN ($1,...)</code>); <code>LabRoom #1</code> persists new name in DB</td></tr>
<tr><td>Task 4: Run <code>EXPLAIN ANALYZE</code> on logged SQL before/after <code>@@index([roomId])</code> and on <code>contains</code></td><td>1.5</td><td>Plan changes from <code>Seq Scan</code> to <code>Bitmap Index Scan</code>/<code>Index Scan</code> on <code>bookings_room_id_idx</code>; <code>LIKE '%cuong%'</code> stays <code>Seq Scan</code></td></tr>
<tr><td>Task 5: Reproduce <code>db push</code> refusal on required column, then apply safe 3-step migration via <code>migrate deploy</code></td><td>2</td><td>All 5 rooms survive with <code>LAB-001</code>..<code>LAB-005</code>; <code>_prisma_migrations</code> has 2 applied rows</td></tr>
<tr><td>Task 6: Verify clean status with <code>migrate status</code> and catch manual <code>ALTER TABLE</code> drift via <code>migrate diff</code></td><td>1</td><td>Clean diff shows <code>-- This is an empty migration.</code>; after manual column add, diff prints <code>DROP COLUMN "notes"</code></td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Pass threshold: &ge; 8/10 (0 points on Task 5 if existing room rows were wiped)</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Below are the complete reference files for this lab: the final <code>prisma/schema.prisma</code>, the fixed <code>03-n-plus-1-fixed.mjs</code>, and the complete <code>04-explain-fixed.mjs</code> (for the 3-step SQL migration, see Task 5 above).</p>

<p><strong>1. Final fixed <code>prisma/schema.prisma</code>:</strong></p>
<pre><code class="language-prisma">generator client {
  provider = "prisma-client-js"
  output   = "../generated/prisma"
}

datasource db {
  provider     = "postgresql"
  url          = env("DATABASE_URL")
  relationMode = "foreignKeys"
}

model LabRoom {
  id        Int       @id @default(autoincrement())
  name      String
  roomCode  String    @unique @map("room_code")
  building  String
  floor     Int
  capacity  Int       @default(30)
  createdAt DateTime  @default(now()) @map("created_at")
  bookings  Booking[]

  @@map("lab_rooms")
}

model Booking {
  id        Int      @id @default(autoincrement())
  roomId    Int      @map("room_id")
  bookedBy  String   @map("booked_by")
  purpose   String
  startsAt  DateTime @map("starts_at")
  createdAt DateTime @default(now()) @map("created_at")
  room      LabRoom  @relation(fields: [roomId], references: [id], onDelete: Cascade)

  @@index([roomId])
  @@map("bookings")
}</code></pre>

<p><strong>2. Fixed <code>03-n-plus-1-fixed.mjs</code> (explicit update + <code>include</code> + query counter):</strong></p>
<pre><code class="language-javascript">import { PrismaClient } from './generated/prisma/index.js';

const prisma = new PrismaClient({
  log: [{ emit: 'event', level: 'query' }],
});

let queryCount = 0;
prisma.$on('query', (e) =&gt; {
  queryCount++;
  console.log(&#96;SQL #&#36;{queryCount}:&#96;, e.query);
  console.log(&#96;PARAMS :&#96;, e.params);
});

async function main() {
  const a = await prisma.labRoom.findUnique({ where: { id: 1 } });
  const b = await prisma.labRoom.findUnique({ where: { id: 1 } });
  console.log('a === b:', a === b);

  const updated = await prisma.labRoom.update({
    where: { id: 1 },
    data: { name: 'IoT Embedded Lab (v2)' },
  });
  console.log('DB name sau update:', updated.name);

  queryCount = 0;
  const bookings = await prisma.booking.findMany({
    take: 20,
    orderBy: { id: 'asc' },
    include: { room: true },
  });

  const lines = bookings.map((bk) =&gt; &#96;#&#36;{bk.id} | &#36;{bk.bookedBy} -&gt; &#36;{bk.room.name}&#96;);
  console.log('Tong so cau SQL (ban include):', queryCount);
  console.log(&#96;Da nap &#36;{lines.length} lich dat. Dong dau:&#96;, lines[0]);
}

main()
  .catch((err) =&gt; {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() =&gt; prisma.$disconnect());</code></pre>

<p><strong>3. Complete <code>04-explain-fixed.mjs</code> (capture Prisma SQL + run <code>EXPLAIN ANALYZE</code> via <code>pg</code>):</strong></p>
<pre><code class="language-javascript">// 04-explain-fixed.mjs — Reference solution for Task 4:
// Capture the SQL Prisma generates, then run EXPLAIN ANALYZE directly on PostgreSQL
// to verify the @@index([roomId]) index and the Seq Scan behavior of contains (LIKE '%...%').

import { PrismaClient } from './generated/prisma/index.js';
import pg from 'pg';

const prisma = new PrismaClient({
  log: [{ emit: 'event', level: 'query' }],
});

const captured = [];
prisma.$on('query', (e) =&gt; {
  captured.push({ query: e.query, params: e.params });
});

async function main() {
  const byRoom = await prisma.booking.findMany({
    where: { roomId: 7 },
    take: 5,
  });
  const byEmail = await prisma.booking.findMany({
    where: { bookedBy: { contains: 'cuong' } },
    take: 5,
  });

  console.log('So ket qua byRoom:', byRoom.length, '| byEmail:', byEmail.length);
  for (const c of captured) {
    console.log('SQL   :', c.query);
    console.log('PARAMS:', c.params);
  }

  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const p1 = await client.query(
      'EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT "id", "room_id", "booked_by", "purpose", "starts_at" FROM "public"."bookings" WHERE "room_id" = 7;'
    );
    console.log('&#92;n--- EXPLAIN ANALYZE: WHERE room_id = 7 ---');
    for (const r of p1.rows) console.log(r['QUERY PLAN']);

    const p2 = await client.query(
      &#96;EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT "id", "room_id", "booked_by" FROM "public"."bookings" WHERE "booked_by"::text LIKE '%cuong%';&#96;
    );
    console.log('&#92;n--- EXPLAIN ANALYZE: WHERE booked_by::text LIKE &#92;'%cuong%&#92;' ---');
    for (const r of p2.rows) console.log(r['QUERY PLAN']);
  } finally {
    await client.end();
  }
}

main()
  .catch((err) =&gt; {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() =&gt; prisma.$disconnect());</code></pre>

<p><strong>4. Key verification output from running the full reference solution:</strong></p>
<div class="out">Tong so cau SQL (ban include): 2
SQL #2: SELECT "public"."lab_rooms"."id", "public"."lab_rooms"."name", "public"."lab_rooms"."building", "public"."lab_rooms"."floor", "public"."lab_rooms"."capacity", "public"."lab_rooms"."created_at" FROM "public"."lab_rooms" WHERE "public"."lab_rooms"."id" IN ($1,$2,$3,$4,$5) OFFSET $6
Database schema is up to date!
-- This is an empty migration.
ALTER TABLE "lab_rooms" DROP COLUMN "notes";</div>

<p><strong>Why each design decision was made:</strong></p>
<ul>
<li><strong><code>relationMode = "foreignKeys"</code>:</strong> keeps referential integrity inside PostgreSQL where no raw SQL script or bug can bypass it, and avoids Prisma's extra pre-write <code>SELECT</code> queries.</li>
<li><strong>Custom <code>output = "../generated/prisma"</code>:</strong> aligns with Prisma 6's recommendation, makes generated types and engine binaries visible for inspection, and forces explicit <code>prisma generate</code> in build scripts instead of relying on fragile <code>postinstall</code> hooks.</li>
<li><strong><code>include: { room: true }</code>:</strong> leverages Prisma's built-in dataloader batching (<code>WHERE id IN (...)</code>), slashing round-trips from N+1 to 2 queries without hand-writing a join mapper.</li>
<li><strong><code>@@index([roomId])</code>:</strong> PostgreSQL never auto-indexes foreign keys; adding this single line converts a full table scan over 5,000 rows into a targeted <code>Bitmap Index Scan</code>.</li>
<li><strong>3-step manual SQL migration:</strong> preserves 100% of live rows while enforcing <code>NOT NULL</code> and <code>UNIQUE</code> cleanly, leaving a reviewable, replayable record in <code>_prisma_migrations</code>.</li>
</ul>
</details>

<h3>🚀 Extra challenge</h3>
<p>Finished early and want to push deeper into Chapter 1?</p>
<ol>
<li><strong>Measure how relations inflate <code>index.d.ts</code> (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-2-generate-viet-gi">Lesson 1.2</a>):</strong> Run <code>wc -c generated/prisma/index.d.ts</code> now (after running <code>npx prisma generate</code> at the end of Step 5D — on the authoring machine: <strong>135,389 bytes</strong> in Task 2 before <code>roomCode</code>, rising to <strong>136,471 bytes</strong> after Task 5 adds <code>roomCode</code> and regenerates — only +1,082 bytes for 1 scalar column!). First add 3 more scalar fields to <code>LabRoom</code>, re-run <code>prisma generate</code>, and note how tiny the byte jump is. Then add a third model <code>Equipment</code> with a 1-to-many relation to <code>LabRoom</code>, regenerate, and compare the jump. <strong>Done when:</strong> you have three byte measurements proving that adding 1 relation inflates <code>index.d.ts</code> far more than adding 3 scalar columns.</li>
<li><strong>Model single-table inheritance for LabFlow assets (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-1-lech-tro-khang">Lesson 1.1</a>):</strong> LabFlow lends two kinds of items: <code>HARDWARE_KIT</code> (needs <code>serialNumber</code>) and <code>SOFTWARE_LICENSE</code> (needs <code>seatCount</code>). Model a single <code>LabAsset</code> table with an <code>enum AssetType</code> and nullable subtype columns, generate the client, and write a short note explaining which invariant PostgreSQL can no longer enforce alone (and where your Express service must enforce it). <strong>Done when:</strong> <code>npx prisma validate</code> passes and your note clearly names the trade-off between single-table vs per-type tables.</li>
<li><strong>Configure <code>directUrl</code> and <code>shadowDatabaseUrl</code> for a hosted database (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-4-datasource-generator">Lesson 1.4</a>):</strong> Extend <code>datasource db</code> with <code>directUrl = env("DIRECT_URL")</code> and <code>shadowDatabaseUrl = env("SHADOW_DATABASE_URL")</code>, validate the schema, and write 3 sentences explaining why PgBouncer in transaction mode breaks <code>migrate deploy</code> if <code>directUrl</code> is missing. <strong>Done when:</strong> <code>npx prisma validate</code> passes and your explanation correctly separates app runtime pooling (<code>url</code>) from CLI session DDL (<code>directUrl</code>).</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>How this lab maps to real backend work:</strong> During your first week at an internship (such as FPT Software OJT) or on a capstone project, you rarely start from an empty database — you inherit existing tables, inspect unfamiliar ORM setups, debug N+1 endpoints reported by QA, and write safe migrations for tables that already hold user data. Every single task in this lab is a real ticket you will encounter on the job.</p>
<p><strong>Three common backend interview questions (with concise model answers):</strong></p>
<ul>
<li><strong>Q1: "How does Prisma differ from Hibernate/JPA or TypeORM regarding object identity and lazy loading?"</strong><br>
<em>Model answer:</em> Prisma intentionally omits an identity map, change tracking, and lazy loading. Every query returns plain JavaScript objects (<code>a === b</code> is <code>false</code>), writes happen only when you explicitly call a write method, and unrequested relations are <code>undefined</code> rather than silently firing hidden N+1 queries.</li>
<li><strong>Q2: "When do you use <code>prisma db push</code> vs <code>prisma migrate dev</code> vs <code>prisma migrate deploy</code>?"</strong><br>
<em>Model answer:</em> <code>db push</code> is only for rapid solo prototyping or disposable CI test databases because it skips migration history and can suggest <code>--force-reset</code>. <code>migrate dev</code> creates and applies migrations locally using a shadow database. <code>migrate deploy</code> is the only command for staging/production — it applies pending migration files without touching a shadow database or resetting data.</li>
<li><strong>Q3: "Why did our Docker build succeed locally, yet the Prisma backend crashed on Alpine Linux in production?"</strong><br>
<em>Model answer:</em> Prisma's default Node-API query engine is a native Rust binary compiled for a specific OS and C library (glibc vs musl). Generating on macOS or Debian bundles a glibc binary that cannot load on Alpine (musl) unless <code>binaryTargets</code> includes <code>"linux-musl-openssl-3.0.x"</code> (or you generate inside the matching target stage).</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Impedance mismatch</span><span class="v">The structural gap between flat relational table rows and nested in-memory objects (identity, granularity, associations, inheritance).</span></div>
<div class="kv"><span class="k">N+1 query problem</span><span class="v">Running 1 query to fetch N parent rows, then N separate queries inside a loop to fetch related rows — solved with <code>include</code> batching.</span></div>
<div class="kv"><span class="k">Delegate</span><span class="v">The per-model object on <code>PrismaClient</code> (e.g., <code>prisma.labRoom</code>) created dynamically by a runtime Proxy from the embedded schema.</span></div>
<div class="kv"><span class="k">Query Engine (Node-API)</span><span class="v">The native Rust library (<code>libquery_engine-*.node</code>) that validates queries, generates parameterized SQL, and owns the default connection pool.</span></div>
<div class="kv"><span class="k">relationMode</span><span class="v">Datasource setting choosing real SQL <code>FOREIGN KEY</code> constraints (<code>"foreignKeys"</code>, default) versus engine-emulated relations (<code>"prisma"</code>).</span></div>
<div class="kv"><span class="k">Schema drift</span><span class="v">Any discrepancy between the live database structure and your <code>schema.prisma</code> / migration history — detected read-only via <code>migrate diff</code>.</span></div>
<div class="kv"><span class="k">Introspection (db pull)</span><span class="v">Reading tables, columns, indexes, and foreign keys from an existing database to generate or update <code>schema.prisma</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Prisma trades magic (no identity map, no dirty-tracking, no lazy loading) for predictability: every SQL query in your log corresponds directly to a call in your code.</li>
<li><code>prisma generate</code> writes heavy TypeScript types (<code>index.d.ts</code>), a tiny runtime Proxy with an embedded schema (<code>index.js</code>), and a platform-specific native query engine — always re-generate after schema edits and match <code>binaryTargets</code> to your Docker libc.</li>
<li>Keep <code>relationMode = "foreignKeys"</code> on PostgreSQL so the database itself rejects orphan rows, and add explicit <code>@@index</code> on foreign keys because PostgreSQL never creates them automatically.</li>
<li>Use <code>$on('query')</code> plus PostgreSQL's <code>EXPLAIN ANALYZE</code> as your standard diagnostic loop: inspect the real SQL first, then verify whether Postgres uses an index or falls back to <code>Seq Scan</code>.</li>
<li>Never run <code>db push --force-reset</code> on real data; add required columns to populated tables with a 3-step SQL migration (nullable → backfill → <code>NOT NULL</code> + <code>UNIQUE</code>), deploy via <code>migrate deploy</code>, and audit drift with <code>migrate status</code> and <code>migrate diff</code>.</li>
</ul>

<a class="link-card" href="https://www.prisma.io/docs/orm/reference/prisma-schema-reference" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Prisma Schema Reference</span><span class="lc-sub">Official reference for every datasource, generator, relationMode, binaryTargets, and @map/@@map option.</span></span>
</a>
<a class="link-card" href="https://www.prisma.io/docs/orm/prisma-migrate" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">Prisma Migrate documentation</span><span class="lc-sub">How db push, migrate dev, migrate deploy, migrate status, and migrate diff work together in development and production.</span></span>
</a>
<a class="link-card" href="https://www.prisma.io/docs/orm/prisma-client/queries/relation-queries" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Prisma Relation Queries</span><span class="lc-sub">How include and select resolve related rows cleanly without writing N+1 loops.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/16/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL 16 Documentation</span><span class="lc-sub">Official PostgreSQL 16 reference for EXPLAIN ANALYZE, foreign key constraints, and B-tree indexes.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Lab 1 · Thực hành tiếp nhận &amp; chẩn đoán dự án LabFlow</span>
<h2>Tiếp nhận CSDL, bắt lỗi N+1, soi mã sinh ra và migrate an toàn cho LabFlow</h2>
<p class="lead">Bạn vừa nhận bàn giao tầng dữ liệu backend cho <strong>LabFlow</strong> (hệ thống đặt phòng lab và mượn thiết bị — đồ án SWP391). Trước buổi review Sprint 1, bạn sẽ tự tay nội soi một cơ sở dữ liệu PostgreSQL có sẵn, sửa lỗi cấu hình <code>datasource</code>/<code>generator</code> làm lọt hàng mồ côi, mở xem <code>prisma generate</code> thật sự viết ra gì, vá lỗi N+1 đang bắn 21 câu SQL, kiểm chứng chỉ mục bằng <code>EXPLAIN ANALYZE</code>, và thêm cột bắt buộc mà không mất một hàng dữ liệu nào.</p>

<h3>🎬 Bối cảnh</h3>
<p>Tưởng tượng tối thứ Năm trước buổi review Sprint 1 của đồ án <strong>LabFlow</strong>. Một bạn trong nhóm đã tạo hai bảng PostgreSQL bằng script SQL thô (<code>legacy-init.sql</code>), dán tạm một tệp <code>schema.prisma</code> lấy trên mạng, rồi viết nhanh đoạn Node.js liệt kê lịch đặt phòng. Ba hồi chuông báo động vừa kêu cùng lúc:</p>
<ul>
<li><strong>Chưa có lịch sử Prisma:</strong> cơ sở dữ liệu đang chạy đã có sẵn bảng <code>lab_rooms</code> và <code>bookings</code> kèm dữ liệu mẫu, nhưng chưa có thư mục <code>migrations</code> và chưa có lược đồ Prisma đặt tên sạch sẽ.</li>
<li><strong>Cấu hình hỏng và endpoint chậm bất thường:</strong> tệp lược đồ khởi đầu đang bật <code>relationMode = "prisma"</code> (chế độ mô phỏng quan hệ), âm thầm tắt mất khoá ngoại thật dưới PostgreSQL — một câu SQL chạy tay vừa chèn lọt một lịch đặt cho phòng không tồn tại <code>#9999</code>! Cùng lúc đó, script lấy danh sách lịch đặt phòng đang bắn tới <strong>21 câu SQL</strong> chỉ để lấy 20 dòng, và đoạn sửa tên phòng trong bộ nhớ JavaScript tưởng đã lưu nhưng thực tế không hề ghi xuống PostgreSQL.</li>
<li><strong>Suýt mất sạch dữ liệu:</strong> Product Owner (người phụ trách yêu cầu sản phẩm) cần thêm cột bắt buộc và duy nhất <code>room_code</code> (mã phòng, ví dụ <code>LAB-001</code>) vào bảng <code>lab_rooms</code>. Một thành viên khác gõ <code>prisma db push</code>, thấy thông báo gợi ý cờ <code>--force-reset</code>, suýt chút nữa thì xoá trắng cả cơ sở dữ liệu dùng chung.</li>
</ul>
<p><strong>Thời lượng dự kiến:</strong> 60–90 phút. <strong>Các bài Chương 1 được luyện trong lab này:</strong> <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-1-lech-tro-khang">1.1 — Lệch trở kháng giữa hàng và đối tượng</a> · <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-2-generate-viet-gi">1.2 — prisma generate thật sự viết ra cái gì</a> · <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-3-thanh-sql">1.3 — Một câu truy vấn thành SQL như thế nào</a> · <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-4-datasource-generator">1.4 — Khối datasource và generator</a> · <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-5-ba-luong">1.5 — Ba luồng làm việc: push, migrate, pull</a>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường cần giữ trong đầu suốt bài lab:</strong> hãy coi <code>schema.prisma</code> như <em>bản vẽ nhà</em>; <code>prisma generate</code> là việc <em>in bộ chìa khoá đúng theo bản vẽ</em> (hệ kiểu TypeScript + lớp chạy mỏng + query engine); <em>khoá ngoại (foreign key)</em> là <em>sợi dây thép buộc chặt hai hồ sơ</em> ngay trong PostgreSQL để không tồn tại lịch đặt phòng "ma"; <code>include</code> là <em>mang luôn cả hồ sơ con theo</em> trong một lượt thay vì đi chợ N lần mỗi lần mua đúng một món (lỗi <em>N+1</em>); còn <em>migration</em> (di trú lược đồ) là <em>biên bản sửa nhà có đánh số</em> — chỉ ghi thêm trang mới, tuyệt đối không xé trang cũ.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Nội soi &amp; ánh xạ tên</span><span class="lz-d">Chạy <code>db pull --print</code> đọc bảng có sẵn và giữ tên sạch bằng <code>@map</code> / <code>@@map</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Sửa khoá ngoại &amp; soi mã</span><span class="lz-d">Bắt tận tay hàng mồ côi dưới <code>relationMode = "prisma"</code>, đổi về <code>"foreignKeys"</code>, sinh mã ra <code>output</code> riêng rồi mở đọc.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Vá bản sắc &amp; lỗi N+1</span><span class="lz-d">Bật log sự kiện SQL thật, ghi tường minh bằng <code>update()</code>, và giảm 21 câu truy vấn xuống 2 câu bằng <code>include</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Đọc EXPLAIN ANALYZE</span><span class="lz-d">Chép SQL từ log sang PostgreSQL, chứng minh <code>@@index([roomId])</code> đổi Seq Scan thành Index Scan, và xem vì sao <code>contains</code> vẫn quét toàn bảng.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Migration 3 bước an toàn</span><span class="lz-d">Xem <code>db push</code> từ chối cột bắt buộc, rồi thêm <code>room_code</code> không mất dữ liệu bằng <code>migrate deploy</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Bắt trôi dạt (drift)</span><span class="lz-d">Kiểm tra lịch sử bằng <code>migrate status</code> và phát hiện lệnh <code>ALTER TABLE</code> chạy tay nhờ <code>migrate diff</code>.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong lab này, bạn tự tin nói được:</p>
<ul>
<li>Tôi tiếp nhận được một cơ sở dữ liệu PostgreSQL có sẵn vào Prisma bằng <code>db pull --print</code> và giữ sạch quy ước tên camelCase/PascalCase bằng <code>@map</code> và <code>@@map</code>.</li>
<li>Tôi kiểm toán được hai khối <code>datasource</code> và <code>generator</code>, chứng minh được vì sao <code>relationMode = "prisma"</code> làm mất khoá ngoại thật dưới PostgreSQL, và tự mở đọc được kiểu TypeScript, lớp chạy mỏng và engine native do <code>prisma generate</code> viết ra.</li>
<li>Tôi bật được log sự kiện truy vấn (<code>$on('query')</code>), chứng minh được Prisma không có bản đồ bản sắc (identity map) hay tự theo dõi thay đổi (change tracking), và triệt tiêu được vòng lặp N+1 bằng <code>include</code>.</li>
<li>Tôi mang được câu SQL do Prisma sinh ra sang <code>EXPLAIN ANALYZE</code> của PostgreSQL để xác minh chỉ mục khoá ngoại và giải thích được vì sao <code>contains</code> (<code>LIKE '%...%'</code>) gây quét tuần tự (Seq Scan).</li>
<li>Tôi thêm được cột bắt buộc và duy nhất vào bảng đã có dữ liệu bằng migration SQL 3 bước không mất hàng nào, đồng thời phát hiện được trôi dạt lược đồ (schema drift) bằng <code>migrate status</code> và <code>migrate diff</code>.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (cho toàn bộ lab):</strong></p><ul>
<li>Câu lệnh SQL chèn hàng mồ côi <code>room_id = 9999</code> bị chính PostgreSQL chặn lại với lỗi vi phạm khoá ngoại (<code>bookings_room_id_fkey</code>).</li>
<li><code>prisma generate</code> ghi mã ra thư mục riêng <code>../generated/prisma</code> và bạn tìm thấy được <code>$LabRoomPayload</code> trong <code>index.d.ts</code> cùng <code>inlineSchema</code> trong <code>index.js</code>.</li>
<li>Script liệt kê lịch đặt phòng giảm từ <strong>21 câu SQL</strong> xuống còn <strong>2 câu SQL</strong>, và thao tác đổi tên phòng được lưu thật xuống PostgreSQL.</li>
<li><code>EXPLAIN ANALYZE</code> trên bảng 5.000 lịch đặt chuyển từ <code>Seq Scan</code> sang <code>Bitmap Index Scan</code> (hoặc <code>Index Scan</code>) trên <code>bookings_room_id_idx</code> sau khi thêm <code>@@index([roomId])</code>.</li>
<li>Cả 5 phòng lab cũ sống sót nguyên vẹn sau migration thêm <code>room_code</code> với mã <code>LAB-001</code> đến <code>LAB-005</code>, và <code>migrate diff</code> bắt đúng cột giả lập do chạy tay <code>ALTER TABLE</code>.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Phiên bản cần trên máy bạn:</strong> Node.js 22 trở lên (Node 22.18+ hoặc 23.6+ chạy thẳng tệp <code>.ts</code>; Node 22 bản cũ hơn cần <code>--experimental-strip-types</code> hoặc <code>npx tsx</code> — lab này dùng ES module <code>.mjs</code> thuần để chạy ngay trên mọi bản Node 22+), PostgreSQL 16 (chạy qua Docker <code>postgres:16-alpine</code> hoặc cài thẳng trên máy — xem lại <a href="/courses/prisma-orm/learn?lessonSlug=pr-0-2-cai-dat">Bài 0.2</a>), và Prisma bản <code>6.19.3</code> đúng chuẩn khoá học.</p>
<p class="note-ct"><strong>Lưu ý môi trường đo:</strong> mọi khối output (<code>.out</code>) trong bài này đều được chạy thật và chép nguyên văn từ máy soạn (macOS arm64, Node 26.8.1, Prisma 6.19.3, PostgreSQL 18.4 trên cụm tạm cục bộ). Trên máy bạn dùng PostgreSQL 16 (hoặc hệ điều hành/CPU khác), thời gian chạy (ms), tên tệp nhị phân engine (<code>.so.node</code> trên Linux khác với <code>.dylib.node</code> trên macOS) và vài dòng phụ của <code>EXPLAIN</code> (như dòng <code>Index Searches</code> mới có ở PG 18) sẽ hơi khác. Mọi tiêu chí "Đạt khi" đều dựa vào những yếu tố bất biến: số câu truy vấn, kiểu quét bảng/chỉ mục, tên ràng buộc và câu SQL sinh ra.</p>

<p>Trên máy cá nhân của bạn, hãy bật một container PostgreSQL 16 dùng riêng cho lab và khởi tạo thư mục làm việc (tuyệt đối không trỏ vào CSDL production!):</p>
<pre><code class="language-bash"># 1. Bật một container PostgreSQL 16 cục bộ (nếu máy bạn chưa có Postgres đang chạy)
docker run -d --name pg-lab1 &#92;
  -e POSTGRES_USER=student -e POSTGRES_PASSWORD=matkhau -e POSTGRES_DB=labflow &#92;
  -p 127.0.0.1:5432:5432 postgres:16-alpine

# 2. Tạo thư mục dự án và ghim đúng bản Prisma 6.19.3 của khoá học
mkdir labflow-ch1 &amp;&amp; cd labflow-ch1
npm init -y
npm pkg set type=module
npm i -D prisma@6.19.3
npm i @prisma/client@6.19.3 pg

# 3. Tạo riêng từng CSDL cho mỗi nhiệm vụ để trạng thái không đè lên nhau
docker exec pg-lab1 createdb -U student labflow_legacy
docker exec pg-lab1 createdb -U student labflow_bug
docker exec pg-lab1 createdb -U student labflow_fix
docker exec pg-lab1 createdb -U student labflow_explain
docker exec pg-lab1 createdb -U student labflow_dev
docker exec pg-lab1 createdb -U student labflow_mig

# 4. Đặt biến môi trường DATABASE_URL (đổi tên CSDL ở cuối mỗi khi chuyển nhiệm vụ)
export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_legacy"</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>labflow-ch1/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu pr-lab-1 (5 tệp khởi đầu)
# Chạy bên trong thư mục labflow-ch1/ vừa tạo ở trên
mkdir -p prisma

cat &gt; 03-n-plus-1.mjs &lt;&lt;'EOF'
// 03-n-plus-1.mjs — Mã khởi đầu có 2 lỗi từ thói quen Hibernate/JPA:
// Lỗi A (bản sắc): sửa đối tượng JS rồi tưởng nó tự đồng bộ sang đối tượng khác và lưu xuống DB
// Lỗi B (N+1): lấy 20 bookings rồi vòng lặp findUnique từng LabRoom -&gt; 21 câu SQL
//
// Chạy trên máy bạn (sau khi đặt DATABASE_URL và chạy prisma generate ở Nhiệm vụ 2):
//   node 03-n-plus-1.mjs

// Sau Nhiệm vụ 2, client được sinh ra ./generated/prisma nên import từ đây (không dùng '@prisma/client')
import { PrismaClient } from './generated/prisma/index.js';

// TODO: Bật log event { emit: 'event', level: 'query' } và gắn prisma.&#36;on('query', ...)
// để đếm số câu SQL thật và in ra SQL + params
const prisma = new PrismaClient();

async function main() {
  // --- Phần A: Lỗi hiểu nhầm bản sắc (identity) ---
  const a = await prisma.labRoom.findUnique({ where: { id: 1 } });
  const b = await prisma.labRoom.findUnique({ where: { id: 1 } });

  console.log('a === b:', a === b);
  if (b) {
    b.name = 'IoT Lab (da doi trong RAM)';
  }
  console.log('a.name sau khi sua b.name:', a?.name);

  // TODO: Gọi prisma.labRoom.update(...) nếu thật sự muốn lưu tên mới xuống PostgreSQL
  const fresh = await prisma.labRoom.findUnique({ where: { id: 1 } });
  console.log('DB name thuc te:', fresh?.name);

  // --- Phần B: Lỗi N+1 ---
  // TODO: Thay vòng lặp findUnique bên dưới bằng include: { room: true }
  const bookings = await prisma.booking.findMany({
    take: 20,
    orderBy: { id: 'asc' },
  });

  const lines = [];
  for (const bk of bookings) {
    const room = await prisma.labRoom.findUnique({ where: { id: bk.roomId } });
    lines.push(&#96;#&#36;{bk.id} | &#36;{bk.bookedBy} -&gt; &#36;{room?.name}&#96;);
  }
  console.log(&#96;Da nap &#36;{lines.length} lich dat. Dong dau:&#96;, lines[0]);
}

main()
  .catch((err) =&gt; {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() =&gt; prisma.&#36;disconnect());
EOF

cat &gt; 04-explain.mjs &lt;&lt;'EOF'
// 04-explain.mjs — Khung khởi đầu cho Nhiệm vụ 4:
// Mục tiêu:
// 1. Bắt SQL Prisma sinh ra cho 2 truy vấn: lọc theo roomId và tìm bookedBy với contains
// 2. Chạy EXPLAIN ANALYZE trên PostgreSQL cho cả 2 câu SQL
// 3. Thêm @@index([roomId]) vào schema, áp thay đổi rồi chạy lại để so sánh Seq Scan vs Index Scan

// Sau Nhiệm vụ 2, client nằm ở ./generated/prisma
import { PrismaClient } from './generated/prisma/index.js';
import pg from 'pg';

const prisma = new PrismaClient({
  log: [{ emit: 'event', level: 'query' }],
});

const captured = [];
prisma.&#36;on('query', (e) =&gt; {
  captured.push({ query: e.query, params: e.params, duration: e.duration });
});

async function main() {
  // TODO: Đảm bảo bảng bookings có khoảng 5.000 hàng và đã chạy ANALYZE bookings
  const byRoom = await prisma.booking.findMany({
    where: { roomId: 7 },
    take: 5,
  });

  const byEmail = await prisma.booking.findMany({
    where: { bookedBy: { contains: 'cuong' } },
    take: 5,
  });

  console.log('So ket qua byRoom:', byRoom.length, '| byEmail:', byEmail.length);
  for (const c of captured) {
    console.log('SQL   :', c.query);
    console.log('PARAMS:', c.params);
  }

  // TODO: Dùng pg.Client kết nối DATABASE_URL và chạy EXPLAIN ANALYZE cho 2 câu truy vấn trên
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  await client.end();
}

main()
  .catch((err) =&gt; {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() =&gt; prisma.&#36;disconnect());
EOF

cat &gt; kiem-khoi-dau.mjs &lt;&lt;'EOF'
// khoi-dau/kiem-khoi-dau.mjs — Chạy khung khởi đầu trên PostgreSQL tạm (cổng 19951)
// để ghi lại các LỖI THẬT của bộ khởi đầu đúng theo output thật của psql và prisma:
// 1) relationMode = "prisma" -&gt; 0 khoá ngoại thật -&gt; chèn được hàng mồ côi room_id = 9999
// 2) Lỗi bản sắc (a === b là false, sửa b không lưu xuống DB) + N+1 = 21 câu SQL
// 3) db push khi thêm cột bắt buộc room_code lên bảng đã có dữ liệu -&gt; từ chối, gợi ý --force-reset
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { batPgTam } from '../../../cong-cu/pg-tam.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const KHOI_DAU = path.join(ROOT, 'chay/pr-lab-1/khoi-dau');
const SCHEMA = path.join(KHOI_DAU, 'prisma/schema.prisma');
const lines = [];
const log = (...a) =&gt; {
  const s = a.join(' ');
  lines.push(s);
  console.log(s);
};

function runPrisma(args, env, { cwd = KHOI_DAU, allowFail = false } = {}) {
  try {
    return execFileSync('npx', ['--no-install', 'prisma', ...args], {
      cwd,
      env: { ...process.env, CHECKPOINT_DISABLE: '1', ...env },
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (e) {
    if (allowFail) {
      return &#96;&#36;{e.stdout || ''}&#92;n&#36;{e.stderr || ''}&#96;.trim();
    }
    throw new Error(&#96;prisma &#36;{args.join(' ')} lỗi:&#92;n&#36;{e.stdout}&#92;n&#36;{e.stderr}&#96;);
  }
}

function psqlRaw(pg, db, sql) {
  return execFileSync(
    pg.bin('psql'),
    ['-h', '127.0.0.1', '-p', String(pg.port), '-U', 'postgres', '-X', '-v', 'ON_ERROR_STOP=1', '-d', db, '-c', sql],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
  ).trimEnd();
}

const pg = await batPgTam(19951, { phienBan: 18 });
try {
  pg.psql('CREATE DATABASE labflow_bug');
  const dbUrl = &#96;postgresql://postgres@127.0.0.1:&#36;{pg.port}/labflow_bug&#96;;

  log('=== [KHOI-DAU 1] relationMode = "prisma" khong tao khoa ngoai that ===');
  const pushOut = runPrisma(['db', 'push', '--schema', 'prisma/schema.prisma', '--skip-generate'], { DATABASE_URL: dbUrl });
  log(pushOut.replace(/in &#92;d+ms/, 'in &lt;ms&gt;').replace(/127&#92;.0&#92;.0&#92;.1:&#92;d+/g, '127.0.0.1:5432'));

  log(
    psqlRaw(
      pg,
      'labflow_bug',
      "SELECT constraint_name, constraint_type FROM information_schema.table_constraints WHERE table_name = 'bookings' AND constraint_type = 'FOREIGN KEY';"
    )
  );
  log(
    psqlRaw(
      pg,
      'labflow_bug',
      "INSERT INTO bookings (room_id, booked_by, purpose, starts_at) VALUES (9999, 'orphan@fpt.edu.vn', 'Phong ma', '2026-12-10 09:00:00');"
    )
  );
  log(psqlRaw(pg, 'labflow_bug', 'SELECT id, room_id, booked_by FROM bookings WHERE room_id = 9999;'));

  log('&#92;n=== [KHOI-DAU 2] Loi ban sac + N+1 (21 cau SQL) ===');
  pg.psql('CREATE DATABASE labflow_legacy');
  const dbUrlLegacy = &#96;postgresql://postgres@127.0.0.1:&#36;{pg.port}/labflow_legacy&#96;;
  const initSql = fs.readFileSync(path.join(KHOI_DAU, 'legacy-init.sql'), 'utf8');
  pg.psql(initSql, { db: 'labflow_legacy' });

  runPrisma(['generate', '--schema', 'prisma/schema.prisma'], { DATABASE_URL: dbUrlLegacy });
  const { PrismaClient } = await import('@prisma/client');
  const prisma = new PrismaClient({
    datasources: { db: { url: dbUrlLegacy } },
    log: [{ emit: 'event', level: 'query' }],
  });

  let n1Count = 0;
  const n1Samples = [];
  prisma.&#36;on('query', (e) =&gt; {
    n1Count++;
    if (n1Samples.length &lt; 3) n1Samples.push(e.query);
  });

  // Identity check
  const a = await prisma.labRoom.findUnique({ where: { id: 1 } });
  const b = await prisma.labRoom.findUnique({ where: { id: 1 } });
  log('a === b:', a === b);
  b.name = 'IoT Lab (da doi trong RAM)';
  log('a.name sau khi sua b.name:', a.name);
  const fresh = await prisma.labRoom.findUnique({ where: { id: 1 } });
  log('DB name thuc te:', fresh.name);

  // Reset counter before N+1 test
  n1Count = 0;
  n1Samples.length = 0;
  const bookings = await prisma.booking.findMany({ take: 20, orderBy: { id: 'asc' } });
  const list = [];
  for (const bk of bookings) {
    const room = await prisma.labRoom.findUnique({ where: { id: bk.roomId } });
    list.push(&#96;#&#36;{bk.id} | &#36;{bk.bookedBy} -&gt; &#36;{room?.name}&#96;);
  }
  log('Tong so cau SQL (ban N+1):', n1Count);
  for (const s of n1Samples) log('prisma:query', s);
  log('... (18 cau SELECT lab_rooms nua)');
  log('Dong ket qua dau tien:', list[0]);
  await prisma.&#36;disconnect();

  log('&#92;n=== [KHOI-DAU 3] db push khi them cot bat buoc room_code ===');
  const tmpSchema = path.join(ROOT, 'tmp', 'push-fail-schema.prisma');
  const baseSchema = fs.readFileSync(SCHEMA, 'utf8');
  const addedCol = baseSchema.replace(
    '  name      String',
    '  name      String&#92;n  roomCode  String    @unique @map("room_code")'
  );
  fs.writeFileSync(tmpSchema, addedCol, 'utf8');
  const pushFail = runPrisma(['db', 'push', '--schema', tmpSchema, '--skip-generate'], { DATABASE_URL: dbUrlLegacy }, { cwd: ROOT, allowFail: true });
  fs.rmSync(tmpSchema, { force: true });
  const cleanedFail = pushFail
    .replace(/127&#92;.0&#92;.0&#92;.1:&#92;d+/g, '127.0.0.1:5432')
    .replace(/Prisma schema loaded from .*&#92;n/, '');
  log(cleanedFail);
  fs.writeFileSync(path.join(KHOI_DAU, 'kiem-khoi-dau.txt'), lines.join('&#92;n').trimEnd() + '&#92;n', 'utf8');
} finally {
  await pg.tat();
}
EOF

cat &gt; legacy-init.sql &lt;&lt;'EOF'
-- legacy-init.sql: CSDL LabFlow có sẵn từ script SQL cũ (chưa dùng Prisma Migrate)
CREATE TABLE lab_rooms (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  building TEXT NOT NULL,
  floor INT NOT NULL,
  capacity INT NOT NULL DEFAULT 30,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  room_id INT NOT NULL REFERENCES lab_rooms(id) ON DELETE CASCADE,
  booked_by TEXT NOT NULL,
  purpose TEXT NOT NULL,
  starts_at TIMESTAMP(3) NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO lab_rooms (name, building, floor, capacity) VALUES
  ('IoT Embedded Lab', 'Alpha', 2, 24),
  ('AI Compute Lab', 'Alpha', 3, 20),
  ('Network Security Lab', 'Beta', 1, 30),
  ('Robotics Workshop', 'Beta', 2, 16),
  ('Cloud Sandbox Room', 'Gamma', 4, 36);

INSERT INTO bookings (room_id, booked_by, purpose, starts_at)
SELECT
  ((g - 1) % 5) + 1,
  CASE WHEN g % 4 = 0 THEN 'cuong.thai@fpt.edu.vn' ELSE 'sv' || g || '@fpt.edu.vn' END,
  'Sprint ' || ((g - 1) % 3 + 1) || ' practice #' || g,
  TIMESTAMP '2026-12-10 08:00:00' + (g || ' hours')::interval
FROM generate_series(1, 20) AS g;
EOF

cat &gt; prisma/schema.prisma &lt;&lt;'EOF'
// Lược đồ khởi đầu có cố ý 3 vấn đề để bạn chẩn đoán ở Nhiệm vụ 2 và 4:
// TODO (Nhiệm vụ 2): Triệu chứng 1 — lịch đặt phòng với room_id = 9999 chui lọt vào PostgreSQL không báo lỗi
// TODO (Nhiệm vụ 2): Triệu chứng 2 — không thấy được mã client sinh ra ở ngoài node_modules để tự đọc
// TODO (Nhiệm vụ 4): Triệu chứng 3 — lọc bookings theo room_id bị Seq Scan trên toàn bộ 5.000 hàng

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider     = "postgresql"
  url          = env("DATABASE_URL")
  relationMode = "prisma"
}

model LabRoom {
  id        Int       @id @default(autoincrement())
  name      String
  building  String
  floor     Int
  capacity  Int       @default(30)
  createdAt DateTime  @default(now()) @map("created_at")
  bookings  Booking[]

  @@map("lab_rooms")
}

model Booking {
  id        Int      @id @default(autoincrement())
  roomId    Int      @map("room_id")
  bookedBy  String   @map("booked_by")
  purpose   String
  startsAt  DateTime @map("starts_at")
  createdAt DateTime @default(now()) @map("created_at")
  room      LabRoom  @relation(fields: [roomId], references: [id], onDelete: Cascade)

  @@map("bookings")
}
EOF</code></pre>



<p><strong>Bảng bản đồ CSDL (Nhiệm vụ &rarr; tên CSDL):</strong> Đừng chạy dồn mọi nhiệm vụ lên cùng một CSDL — chẳng hạn <code>labflow_legacy</code> đã có sẵn khoá ngoại SQL thật từ <code>legacy-init.sql</code>, nên nếu đẩy lược đồ lỗi <code>relationMode = "prisma"</code> đè lên đó thì đếm FK sẽ không ra 0. Hãy đổi <code>DATABASE_URL</code> theo bảng sau:</p>
<table>
<thead><tr><th>Nhiệm vụ</th><th>Tên CSDL</th><th>Nguồn dữ liệu ban đầu</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 (<code>db pull</code>)</td><td><code>labflow_legacy</code></td><td>Nạp từ tệp khung <code>legacy-init.sql</code> (5 phòng, 20 lịch đặt, có khoá ngoại SQL thật)</td></tr>
<tr><td>Nhiệm vụ 2A (lỗi <code>relationMode = "prisma"</code>)</td><td><code>labflow_bug</code></td><td>CSDL trống sạch &rarr; đẩy lược đồ khởi đầu đang lỗi</td></tr>
<tr><td>Nhiệm vụ 2B (sửa <code>relationMode = "foreignKeys"</code>)</td><td><code>labflow_fix</code></td><td>CSDL trống sạch &rarr; đẩy lược đồ đã sửa</td></tr>
<tr><td>Nhiệm vụ 3 (bản sắc &amp; N+1)</td><td><code>labflow_legacy</code></td><td>Dùng lại <code>labflow_legacy</code> nạp từ khung <code>legacy-init.sql</code> (20 lịch đặt, mã bắt đầu từ <code>#1</code>)</td></tr>
<tr><td>Nhiệm vụ 4 (<code>EXPLAIN ANALYZE</code>)</td><td><code>labflow_explain</code></td><td>CSDL trống sạch &rarr; đẩy lược đồ Nhiệm vụ 2 &rarr; nạp 50 phòng &amp; 5.000 lịch đặt (SQL ở Nhiệm vụ 4)</td></tr>
<tr><td>Nhiệm vụ 5A (tái hiện lỗi <code>db push</code>)</td><td><code>labflow_legacy</code></td><td>CSDL đã có sẵn 5 phòng trong <code>lab_rooms</code> (hoặc bản sao của nó)</td></tr>
<tr><td>Nhiệm vụ 5C (<code>migrate dev --create-only</code>)</td><td><code>labflow_dev</code></td><td>CSDL trống sạch &rarr; áp <code>0001_init</code> (0 hàng) để Prisma tạo shadow DB &amp; sinh tệp SQL</td></tr>
<tr><td>Nhiệm vụ 5B, 5D &amp; Nhiệm vụ 6 (<code>migrate deploy</code> &amp; trôi dạt)</td><td><code>labflow_mig</code></td><td>CSDL trống sạch &rarr; áp <code>0001_init</code> &rarr; chèn 5 phòng &rarr; áp migration 3 bước <code>0002_add_room_code</code></td></tr>
</tbody>
</table>

<p><strong>Cây thư mục khởi đầu</strong> (tạo 4 tệp sau trong thư mục <code>labflow-ch1/</code>):</p>
<pre><code class="language-text">labflow-ch1/
├── legacy-init.sql         # SQL cũ tạo sẵn lab_rooms (5 hàng) + bookings (20 hàng)
├── prisma/
│   └── schema.prisma       # Lược đồ khởi đầu cố ý cài 3 lỗi (relationMode, chưa có output, thiếu index FK)
├── 03-n-plus-1.mjs         # Script khởi đầu có lỗi hiểu nhầm bản sắc + vòng lặp N+1 (đánh dấu TODO)
└── 04-explain.mjs          # Khung khởi đầu cho Nhiệm vụ 4: log SQL + EXPLAIN ANALYZE (đánh dấu TODO)</code></pre>

<p><strong>Tệp khởi đầu 1 — <code>legacy-init.sql</code></strong> (giả lập cơ sở dữ liệu cũ bạn vừa nhận bàn giao):</p>
<pre><code class="language-sql">-- legacy-init.sql: CSDL LabFlow có sẵn từ script SQL cũ (chưa dùng Prisma Migrate)
CREATE TABLE lab_rooms (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  building TEXT NOT NULL,
  floor INT NOT NULL,
  capacity INT NOT NULL DEFAULT 30,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  room_id INT NOT NULL REFERENCES lab_rooms(id) ON DELETE CASCADE,
  booked_by TEXT NOT NULL,
  purpose TEXT NOT NULL,
  starts_at TIMESTAMP(3) NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO lab_rooms (name, building, floor, capacity) VALUES
  ('IoT Embedded Lab', 'Alpha', 2, 24),
  ('AI Compute Lab', 'Alpha', 3, 20),
  ('Network Security Lab', 'Beta', 1, 30),
  ('Robotics Workshop', 'Beta', 2, 16),
  ('Cloud Sandbox Room', 'Gamma', 4, 36);

INSERT INTO bookings (room_id, booked_by, purpose, starts_at)
SELECT
  ((g - 1) % 5) + 1,
  CASE WHEN g % 4 = 0 THEN 'cuong.thai@fpt.edu.vn' ELSE 'sv' || g || '@fpt.edu.vn' END,
  'Sprint ' || ((g - 1) % 3 + 1) || ' practice #' || g,
  TIMESTAMP '2026-12-10 08:00:00' + (g || ' hours')::interval
FROM generate_series(1, 20) AS g;</code></pre>

<p><strong>Tệp khởi đầu 2 — <code>prisma/schema.prisma</code></strong> (chú ý 3 triệu chứng được đánh dấu <code>TODO</code>):</p>
<pre><code class="language-prisma">// Lược đồ khởi đầu có cố ý 3 vấn đề để bạn chẩn đoán ở Nhiệm vụ 2 và 4:
// TODO (Nhiệm vụ 2): Triệu chứng 1 — lịch đặt phòng với room_id = 9999 chui lọt vào PostgreSQL không báo lỗi
// TODO (Nhiệm vụ 2): Triệu chứng 2 — không thấy được mã client sinh ra ở ngoài node_modules để tự đọc
// TODO (Nhiệm vụ 4): Triệu chứng 3 — lọc bookings theo room_id bị Seq Scan trên toàn bộ 5.000 hàng

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider     = "postgresql"
  url          = env("DATABASE_URL")
  relationMode = "prisma"
}

model LabRoom {
  id        Int       @id @default(autoincrement())
  name      String
  building  String
  floor     Int
  capacity  Int       @default(30)
  createdAt DateTime  @default(now()) @map("created_at")
  bookings  Booking[]

  @@map("lab_rooms")
}

model Booking {
  id        Int      @id @default(autoincrement())
  roomId    Int      @map("room_id")
  bookedBy  String   @map("booked_by")
  purpose   String
  startsAt  DateTime @map("starts_at")
  createdAt DateTime @default(now()) @map("created_at")
  room      LabRoom  @relation(fields: [roomId], references: [id], onDelete: Cascade)

  @@map("bookings")
}</code></pre>

<p><strong>Tệp khởi đầu 3 — <code>03-n-plus-1.mjs</code></strong> (chứa lỗi bản sắc và vòng lặp N+1):</p>
<pre><code class="language-javascript">// 03-n-plus-1.mjs — Mã khởi đầu có 2 lỗi từ thói quen Hibernate/JPA:
// Lỗi A (bản sắc): sửa đối tượng JS rồi tưởng nó tự đồng bộ sang đối tượng khác và lưu xuống DB
// Lỗi B (N+1): lấy 20 bookings rồi vòng lặp findUnique từng LabRoom -&gt; 21 câu SQL
// Sau Nhiệm vụ 2, client được sinh ra ./generated/prisma nên import từ đây (không dùng '@prisma/client')
import { PrismaClient } from './generated/prisma/index.js';

// TODO: Bật log event { emit: 'event', level: 'query' } và gắn prisma.$on('query', ...)
// để đếm số câu SQL thật và in ra SQL + params
const prisma = new PrismaClient();

async function main() {
  // --- Phần A: Lỗi hiểu nhầm bản sắc (identity) ---
  const a = await prisma.labRoom.findUnique({ where: { id: 1 } });
  const b = await prisma.labRoom.findUnique({ where: { id: 1 } });

  console.log('a === b:', a === b);
  if (b) {
    b.name = 'IoT Lab (da doi trong RAM)';
  }
  console.log('a.name sau khi sua b.name:', a?.name);

  // TODO: Gọi prisma.labRoom.update(...) nếu thật sự muốn lưu tên mới xuống PostgreSQL
  const fresh = await prisma.labRoom.findUnique({ where: { id: 1 } });
  console.log('DB name thuc te:', fresh?.name);

  // --- Phần B: Lỗi N+1 ---
  // TODO: Thay vòng lặp findUnique bên dưới bằng include: { room: true }
  const bookings = await prisma.booking.findMany({
    take: 20,
    orderBy: { id: 'asc' },
  });

  const lines = [];
  for (const bk of bookings) {
    const room = await prisma.labRoom.findUnique({ where: { id: bk.roomId } });
    lines.push(&#96;#&#36;{bk.id} | &#36;{bk.bookedBy} -&gt; &#36;{room?.name}&#96;);
  }
  console.log(&#96;Da nap &#36;{lines.length} lich dat. Dong dau:&#96;, lines[0]);
}

main()
  .catch((err) =&gt; {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() =&gt; prisma.$disconnect());</code></pre>

<p><strong>Tệp khởi đầu 4 — <code>04-explain.mjs</code></strong> (khung bắt log SQL và chạy <code>EXPLAIN ANALYZE</code> cho Nhiệm vụ 4):</p>
<pre><code class="language-javascript">// 04-explain.mjs — Khung khởi đầu cho Nhiệm vụ 4:
// Mục tiêu:
// 1. Bắt SQL Prisma sinh ra cho 2 truy vấn: lọc theo roomId và tìm bookedBy với contains
// 2. Chạy EXPLAIN ANALYZE trên PostgreSQL cho cả 2 câu SQL
// 3. Thêm @@index([roomId]) vào schema, áp thay đổi rồi chạy lại để so sánh Seq Scan vs Index Scan

// Sau Nhiệm vụ 2, client nằm ở ./generated/prisma
import { PrismaClient } from './generated/prisma/index.js';
import pg from 'pg';

const prisma = new PrismaClient({
  log: [{ emit: 'event', level: 'query' }],
});

const captured = [];
prisma.$on('query', (e) =&gt; {
  captured.push({ query: e.query, params: e.params, duration: e.duration });
});

async function main() {
  // TODO: Đảm bảo bảng bookings có khoảng 5.000 hàng và đã chạy ANALYZE bookings
  const byRoom = await prisma.booking.findMany({
    where: { roomId: 7 },
    take: 5,
  });

  const byEmail = await prisma.booking.findMany({
    where: { bookedBy: { contains: 'cuong' } },
    take: 5,
  });

  console.log('So ket qua byRoom:', byRoom.length, '| byEmail:', byEmail.length);
  for (const c of captured) {
    console.log('SQL   :', c.query);
    console.log('PARAMS:', c.params);
  }

  // TODO: Dùng pg.Client kết nối DATABASE_URL và chạy EXPLAIN ANALYZE cho 2 câu truy vấn trên
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  await client.end();
}

main()
  .catch((err) =&gt; {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() =&gt; prisma.$disconnect());</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Nội soi CSDL có sẵn bằng <code>db pull</code> và giữ sạch quy ước tên</h4>
<p><strong>CSDL sử dụng:</strong> <code>labflow_legacy</code> (<code>export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_legacy"</code>).</p>
<p><strong>Vì sao làm bước này:</strong> Khi vào dự án cũ hoặc đi thực tập OJT, cơ sở dữ liệu thường đã tồn tại trước khi nhóm đưa Prisma vào (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-5-ba-luong">Bài 1.5 — Luồng 3</a>). Lệnh <code>db pull --print</code> (introspection — nội soi lược đồ) đọc cấu trúc bảng sống rồi in ra màn hình mà không ghi đè tệp nào, và chạy lại lần hai giúp bạn chứng minh Prisma tôn trọng tên <code>@map</code>/<code>@@map</code> bạn đã đặt.</p>
<p><strong>Quan sát độ hạt (granularity — Bài 1.1):</strong> Nhìn vào <code>lab_rooms</code> — hai cột vị trí <code>building</code> (toà nhà) và <code>floor</code> (tầng) được <em>trải phẳng</em> ngay trên bảng phòng thay vì tách thành bảng <code>locations</code> riêng, vì mỗi phòng lab chỉ có đúng một vị trí và bạn hay lọc trực tiếp theo toà/tầng (Cách A ở <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-1-lech-tro-khang">Bài 1.1</a>).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Nạp tệp khung <code>legacy-init.sql</code> vào CSDL <code>labflow_legacy</code>: <code>psql "$DATABASE_URL" -f legacy-init.sql</code>.</li>
<li>Tạo tệp lược đồ tối giản <code>empty.prisma</code> chỉ gồm duy nhất khối <code>datasource db</code> như mẫu bên dưới, rồi chạy <code>npx prisma db pull --print --schema empty.prisma</code>.</li>
<li>Tạo tệp <code>mapped.prisma</code> bằng cách chép kết quả 1A, đổi tên các model và trường sang PascalCase/camelCase (<code>LabRoom</code>, <code>Booking</code>, <code>roomId</code>, <code>bookedBy</code>, <code>startsAt</code>, <code>createdAt</code>) và gắn ánh xạ ngược về tên bảng/cột SQL bằng <code>@@map("lab_rooms")</code>, <code>@@map("bookings")</code> cùng <code>@map("...")</code> cho từng cột snake_case (bạn có thể đối chiếu với phần model trong tệp khởi đầu <code>prisma/schema.prisma</code>). Chạy lại <code>db pull --print --schema mapped.prisma</code> để kiểm chứng tên sạch sống sót.</li>
</ol>
<pre><code class="language-prisma">// empty.prisma — lược đồ tối giản chỉ gồm khối datasource
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}</code></pre>
<pre><code class="language-bash"># Bước 1A: Nội soi từ tệp empty.prisma
npx prisma db pull --print --schema empty.prisma

# Bước 1B: Nội soi lại sau khi đã tạo mapped.prisma kèm @map và @@map
npx prisma db pull --print --schema mapped.prisma</code></pre>
<p><strong>Output mong đợi (1A — tên snake_case thô do máy đọc từ PostgreSQL):</strong></p>
<div class="out">datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model bookings {
  id         Int       @id @default(autoincrement())
  room_id    Int
  booked_by  String
  purpose    String
  starts_at  DateTime
  created_at DateTime  @default(now())
  lab_rooms  lab_rooms @relation(fields: [room_id], references: [id], onDelete: Cascade, onUpdate: NoAction)
}

model lab_rooms {
  id         Int        @id @default(autoincrement())
  name       String
  building   String
  floor      Int
  capacity   Int        @default(30)
  created_at DateTime   @default(now())
  bookings   bookings[]
}</div>
<p><strong>Output mong đợi (1B — tên sạch được giữ nguyên sau khi gắn <code>@map</code>/<code>@@map</code>):</strong></p>
<div class="out">datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model LabRoom {
  id        Int       @id @default(autoincrement())
  name      String
  building  String
  floor     Int
  capacity  Int       @default(30)
  createdAt DateTime  @default(now()) @map("created_at")
  bookings  Booking[]

  @@map("lab_rooms")
}

model Booking {
  id        Int      @id @default(autoincrement())
  roomId    Int      @map("room_id")
  bookedBy  String   @map("booked_by")
  purpose   String
  startsAt  DateTime @map("starts_at")
  createdAt DateTime @default(now()) @map("created_at")
  room      LabRoom  @relation(fields: [roomId], references: [id], onDelete: Cascade, onUpdate: NoAction)

  @@map("bookings")
}</div>
<p><em>Lưu ý về <code>onUpdate: NoAction</code>:</em> Dù trong <code>mapped.prisma</code> của bạn không ghi <code>onUpdate</code>, hành vi mặc định của PostgreSQL với câu <code>REFERENCES lab_rooms(id) ON DELETE CASCADE</code> là <code>ON UPDATE NO ACTION</code>, nên <code>db pull --print</code> sẽ tự in thêm <code>onUpdate: NoAction</code> ở kết quả 1B — điều đó hoàn toàn bình thường.</p>
<p><strong>Đạt khi:</strong> Lần chạy <code>db pull --print</code> trên <code>mapped.prisma</code> in ra khối <code>datasource</code> cùng các tên sạch <code>LabRoom</code>, <code>Booking</code>, <code>roomId</code>, <code>bookedBy</code>, <code>startsAt</code> mà không bị máy đổi ngược về <code>lab_rooms</code> hay <code>booked_by</code> (việc xuất hiện <code>onUpdate: NoAction</code> trong output là đúng mong đợi).</p>

<h4>Nhiệm vụ 2 — Bắt lỗi <code>relationMode = "prisma"</code> làm lọt hàng mồ côi, sinh mã ra <code>output</code> riêng và mở soi bên trong</h4>
<p><strong>CSDL sử dụng:</strong> <code>labflow_bug</code> cho Bước 1 (lược đồ khởi đầu đang lỗi) và <code>labflow_fix</code> cho Bước 3 (lược đồ đã sửa). <strong>Không</strong> đẩy lên <code>labflow_legacy</code> vì CSDL đó vốn đã có khoá ngoại SQL thật từ <code>legacy-init.sql</code> nên đếm FK sẽ không ra 0.</p>
<p><strong>Vì sao làm bước này:</strong> Đây là <strong>nhiệm vụ bắt lỗi #1</strong>, kết hợp <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-4-datasource-generator">Bài 1.4</a> và <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-2-generate-viet-gi">Bài 1.2</a>. Chỉ một dòng cấu hình nhầm <code>relationMode = "prisma"</code> trong khối <code>datasource</code> đã âm thầm bỏ sạch ràng buộc khoá ngoại thật dưới PostgreSQL — bất kỳ script SQL, công cụ quản trị hay kẻ xấu nào chạm được vào CSDL đều chèn lọt dữ liệu mồ côi (orphan rows) mà PostgreSQL không hề cản. Đồng thời, đưa <code>generator.output</code> ra ngoài <code>node_modules</code> giúp bạn mở tận mắt xem <code>prisma generate</code> thật sự viết ra những gì.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Trỏ <code>DATABASE_URL</code> tới CSDL trống <code>labflow_bug</code>, đẩy <strong>lược đồ khởi đầu đang lỗi</strong> (<code>npx prisma db push --schema prisma/schema.prisma --skip-generate</code>), truy vấn <code>information_schema.table_constraints</code> để đếm ràng buộc <code>FOREIGN KEY</code> trên bảng <code>bookings</code>, rồi chèn tay một hàng mồ côi với <code>room_id = 9999</code>. Chứng kiến PostgreSQL trả <code>(0 rows)</code> và <code>INSERT 0 1</code>!</li>
<li>Sửa <code>prisma/schema.prisma</code>: đổi <code>relationMode</code> thành <code>"foreignKeys"</code> (hoặc xoá dòng đó vì mặc định là <code>"foreignKeys"</code>) và thêm <code>output = "../generated/prisma"</code> vào khối <code>generator client</code> (nhớ: <code>output</code> tính tương đối theo tệp <code>schema.prisma</code>, không phải gốc dự án — và phải thêm <code>generated/</code> vào <code>.gitignore</code>!).</li>
<li>Chuyển <code>DATABASE_URL</code> sang CSDL sạch <code>labflow_fix</code>, chạy <code>npx prisma db push --schema prisma/schema.prisma --skip-generate</code>, kiểm lại <code>information_schema.table_constraints</code> và thử chèn lại <code>room_id = 9999</code>. Xác nhận chính PostgreSQL chặn lỗi khoá ngoại <code>bookings_room_id_fkey</code>.</li>
<li>Chạy <code>npx prisma generate</code>, kiểm kê thư mục vừa sinh (danh sách tệp, kích thước byte của <code>index.d.ts</code> so với <code>index.js</code>, tìm <code>$LabRoomPayload</code> tách rạch ròi <code>objects</code> với <code>scalars</code>, tìm <code>inlineSchema</code> trong <code>index.js</code>), chạy <code>npx prisma -v</code> xem <code>Computed binaryTarget</code>, và thực hành chẻ lược đồ nhiều tệp: tự tạo thư mục mới <code>schema-dir/</code> (chưa có trong 4 tệp khởi đầu ở trên) gồm hai tệp — <code>schema-dir/schema.prisma</code> <strong>chỉ giữ</strong> khối <code>generator client</code> + <code>datasource db</code>, còn <code>schema-dir/lab.prisma</code> chứa hai model (<code>LabRoom</code> và <code>Booking</code>, không cần <code>import</code>). Lưu ý giá trị <code>output = "../generated/prisma"</code> được tính <strong>tương đối theo thư mục schema</strong> (<code>schema-dir/</code> &rarr; <code>../generated/prisma</code>, trỏ đúng về <code>generated/prisma</code> ở gốc dự án giống như từ <code>prisma/schema.prisma</code>). Kiểm tra bằng <code>npx prisma validate --schema schema-dir</code>.</li>
</ol>
<pre><code class="language-bash"># Bước 2A — trên labflow_bug (lược đồ khởi đầu lỗi relationMode = "prisma")
export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_bug"
npx prisma db push --schema prisma/schema.prisma --skip-generate
psql "$DATABASE_URL" -c "SELECT constraint_name, constraint_type FROM information_schema.table_constraints WHERE table_name = 'bookings' AND constraint_type = 'FOREIGN KEY';"
psql "$DATABASE_URL" -c "INSERT INTO bookings (room_id, booked_by, purpose, starts_at) VALUES (9999, 'orphan@fpt.edu.vn', 'Phong ma', '2026-12-10 09:00:00');"
psql "$DATABASE_URL" -c "SELECT id, room_id, booked_by FROM bookings WHERE room_id = 9999;"

# Bước 2B — sau khi sửa schema.prisma, chuyển sang CSDL sạch labflow_fix
export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_fix"
npx prisma db push --schema prisma/schema.prisma --skip-generate
psql "$DATABASE_URL" -c "SELECT constraint_name, constraint_type FROM information_schema.table_constraints WHERE table_name = 'bookings' AND constraint_type = 'FOREIGN KEY';"
psql "$DATABASE_URL" -c "INSERT INTO bookings (room_id, booked_by, purpose, starts_at) VALUES (9999, 'orphan@fpt.edu.vn', 'Phong ma', '2026-12-10 09:00:00');"

# Bước 2C — sinh mã ra thư mục riêng, soi tệp sinh ra, xem engine target &amp; kiểm lược đồ nhiều tệp
npx prisma generate --schema prisma/schema.prisma
ls generated/prisma | xargs
wc -c generated/prisma/index.d.ts generated/prisma/index.js
grep -n -A 12 'export type &#92;$LabRoomPayload' generated/prisma/index.d.ts
grep -nE '"clientVersion"|"engineVersion"|"activeProvider"|"inlineSchema"|getPrismaClient&#92;(config' generated/prisma/index.js | cut -c1-110
npx prisma -v | grep -E 'prisma|@prisma/client|Computed binaryTarget|Query Engine'
npx prisma validate --schema schema-dir</code></pre>
<p><strong>Output mong đợi (bản khởi đầu lỗi trên <code>labflow_bug</code> — 0 khoá ngoại, hàng mồ côi chui lọt!):</strong></p>
<div class="out"> constraint_name | constraint_type 
-----------------+-----------------
(0 rows)
INSERT 0 1
 id | room_id |     booked_by     
----+---------+-------------------
  1 |    9999 | orphan@fpt.edu.vn
(1 row)</div>
<p><strong>Output mong đợi (sau khi sửa về <code>relationMode = "foreignKeys"</code> trên <code>labflow_fix</code> — PostgreSQL tự chặn đứng):</strong></p>
<div class="out">    constraint_name    | constraint_type 
-----------------------+-----------------
 bookings_room_id_fkey | FOREIGN KEY
(1 row)
ERROR:  insert or update on table "bookings" violates foreign key constraint "bookings_room_id_fkey"
DETAIL:  Key (room_id)=(9999) is not present in table "lab_rooms".</div>
<p><strong>Output mong đợi (soi mã sinh ra từ <code>prisma generate</code>, target engine và kiểm lược đồ nhiều tệp):</strong></p>
<div class="out">Prisma schema loaded from prisma/schema.prisma
✔ Generated Prisma Client (v6.19.3) to ./generated/prisma in &lt;ms&gt;
client.d.ts client.js default.d.ts default.js edge.d.ts edge.js index-browser.js index.d.ts index.js libquery_engine-darwin-arm64.dylib.node package.json query_engine_bg.js query_engine_bg.wasm runtime schema.prisma wasm-edge-light-loader.mjs wasm-worker-loader.mjs wasm.d.ts wasm.js
  135389 generated/prisma/index.d.ts
   10595 generated/prisma/index.js
  145984 total
1238:  export type $LabRoomPayload&lt;ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs&gt; = {
1239-    name: "LabRoom"
1240-    objects: {
1241-      bookings: Prisma.$BookingPayload&lt;ExtArgs&gt;[]
1242-    }
1243-    scalars: $Extensions.GetPayloadResult&lt;{
1244-      id: number
1245-      name: string
1246-      building: string
1247-      floor: number
1248-      capacity: number
1249-      createdAt: Date
1250-    }, ExtArgs["result"]["labRoom"]&gt;
162:  "clientVersion": "6.19.3",
163:  "engineVersion": "c2990dca591cba766e3b7ef5d9e8a84796e47ab7",
167:  "activeProvider": "postgresql",
177:  "inlineSchema": "generator client {&#92;n  provider = &#92;"prisma-client-js&#92;"&#92;n  output   = &#92;"../generated/pris
212:const PrismaClient = getPrismaClient(config)
prisma                  : 6.19.3
@prisma/client          : 6.19.3
Computed binaryTarget   : darwin-arm64
Query Engine (Node-API) : libquery-engine c2990dca591cba766e3b7ef5d9e8a84796e47ab7 (at node_modules/@prisma/engines/libquery_engine-darwin-arm64.dylib.node)
Prisma schema loaded from schema-dir
The schemas at schema-dir are valid 🚀</div>

<p><strong>Đóng gói cho Docker Alpine (đoạn mã minh hoạ — bước tải engine Linux này không chạy trên máy soạn vì không mở mạng ngoài):</strong> Hãy nhìn dòng <code>Computed binaryTarget: darwin-arm64</code> ở trên. Nếu bạn sinh mã trên macOS hoặc tầng build Debian (dùng thư viện chuẩn C <code>glibc</code>) rồi chép sang ảnh chạy <code>node:22-alpine</code> (dùng <code>musl</code>), bạn bắt buộc phải khai đủ cả hai target trong <code>generator client</code> (khi build Docker thật trên máy bạn có mạng, <code>prisma generate</code> sẽ tải thêm tệp <code>libquery_engine-linux-musl-openssl-3.0.x.so.node</code> — học sâu ở <a href="/courses/prisma-orm/learn?lessonSlug=pr-11-1-engine-trong-anh">Bài 11.1</a> và <a href="/courses/docker/learn?lessonSlug=dk-4-1-dockerfile-dau-tien">Khoá Docker Bài 4.1</a>):</p>
<pre><code class="language-prisma">// Cấu hình khi deploy lên Docker Alpine (chỉ minh hoạ, không tải trên máy soạn offline)
generator client {
  provider      = "prisma-client-js"
  output        = "../generated/prisma"
  binaryTargets = ["native", "linux-musl-openssl-3.0.x"]
}</code></pre>
<div class="note-ct"><strong>Sự cố thật trên cuongthai.com (18/08/2026):</strong> Một script deploy vô tình chạy <code>docker build .</code> lấy nhầm Dockerfile mặc định nền Alpine (musl) trong khi Prisma Client vừa sinh ra mang engine Debian (glibc). Build xanh, đẩy ảnh xanh, tráo container xanh — rồi backend khởi động lại vô tận và <strong>API chết 502 suốt khoảng 7 phút</strong>. Bài học đóng khung trong kho mã: <em>build xanh không đồng nghĩa với ảnh chạy được</em>.</div>
<p><strong>Đạt khi:</strong> PostgreSQL có ràng buộc <code>bookings_room_id_fkey</code> trên <code>labflow_fix</code> và từ chối chèn <code>room_id = 9999</code>; thư mục <code>generated/prisma/</code> có <code>index.d.ts</code> (~135 KB), phần chạy mỏng <code>index.js</code> (~10,6 KB) cùng tệp engine của nền tảng máy bạn; và <code>prisma validate</code> báo hợp lệ trên thư mục lược đồ nhiều tệp <code>schema-dir</code>.</p>

<h4>Nhiệm vụ 3 — Bắt tận tay lỗi bản sắc (identity) và sửa lỗi N+1 (21 câu SQL → 2 câu) bằng log truy vấn</h4>
<p><strong>CSDL sử dụng:</strong> <code>labflow_legacy</code> (nạp từ <code>legacy-init.sql</code> với 5 phòng và 20 lịch đặt: <code>export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_legacy"</code>).</p>
<p><strong>Vì sao làm bước này:</strong> Đây là <strong>nhiệm vụ bắt lỗi #2</strong>, luyện trực tiếp <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-1-lech-tro-khang">Bài 1.1</a> và <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-3-thanh-sql">Bài 1.3</a>. Người mới chuyển từ Java/Spring Boot (Hibernate/JPA) hay mặc định rằng đọc cùng một hàng hai lần sẽ trả về cùng một đối tượng và sửa thuộc tính trong RAM là tự lưu. Prisma cố ý <strong>không có bản đồ bản sắc (identity map), không theo dõi thay đổi (change tracking), và không lazy loading (tải lười)</strong>. Bật <code>$on('query')</code> còn cho bạn nhìn thấy chính xác đường đi của một lời gọi JavaScript thành SQL.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tiến trình Node.js của bạn</span><span class="lz-v"><code>PrismaClient</code> sinh ra (lớp Proxy mỏng ~10,6 KB + kiểu TypeScript). Chỉ đóng gói yêu cầu thành thông điệp JSON — không hề biết cú pháp SQL.</span></div>
<div class="lz-layer"><span class="lz-k">Rust Query Engine (Node-API)</span><span class="lz-v">Kiểm tra truy vấn theo <code>inlineSchema</code> nhúng sẵn, sinh SQL tách tham số (<code>$1, $2</code>), giữ <em>connection pool</em> (bể kết nối), rồi ghép các hàng phẳng thành đối tượng lồng nhau.</span></div>
<div class="lz-layer"><span class="lz-k">PostgreSQL</span><span class="lz-v">Phân tích SQL, để bộ lập kế hoạch (planner) chọn <code>Seq Scan</code> hay <code>Index Scan</code>, thực thi truy vấn và thi hành khoá ngoại / ràng buộc <code>UNIQUE</code> thật.</span></div>
</div>

<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Kiểm tra rằng <code>03-n-plus-1.mjs</code> đang nạp <code>PrismaClient</code> từ <code>./generated/prisma/index.js</code> (thư mục <code>output</code> riêng vừa sinh ở Nhiệm vụ 2 — nếu vẫn import từ <code>@prisma/client</code> thì Node sẽ báo lỗi <code>@prisma/client did not initialize yet</code>). Gắn <code>log: [{ emit: 'event', level: 'query' }]</code> cùng bộ đếm trong <code>prisma.$on('query', ...)</code>, rồi chạy <code>node 03-n-plus-1.mjs</code> trên <code>labflow_legacy</code>. Xác nhận <code>a === b</code> là <code>false</code>, sửa <code>b.name</code> không làm đổi <code>a.name</code> lẫn CSDL, và lấy 20 lịch đặt phòng đang bắn ra tới <strong>21 câu SQL</strong> (1 câu lấy <code>bookings</code> + 20 câu <code>SELECT ... FROM lab_rooms</code> lẻ tẻ).</li>
<li>Sửa Phần A bằng cách gọi tường minh <code>prisma.labRoom.update({ where: { id: 1 }, data: { name: 'IoT Embedded Lab (v2)' } })</code>.</li>
<li>Sửa Phần B bằng cách xoá vòng lặp <code>findUnique</code> bên trong và thêm <code>include: { room: true }</code> ngay trong <code>prisma.booking.findMany(...)</code>.</li>
<li>Chạy lại và xác nhận tổng số câu SQL tụt từ <strong>21 câu xuống đúng 2 câu</strong>, với câu số 2 gom toàn bộ mã phòng vào một mệnh đề <code>IN ($1,$2,$3,$4,$5)</code>.</li>
</ol>
<p><strong>Output mong đợi (trước khi sửa — bản khởi đầu lỗi):</strong></p>
<div class="out">a === b: false
a.name sau khi sua b.name: IoT Embedded Lab
DB name thuc te: IoT Embedded Lab
Tong so cau SQL (ban N+1): 21
prisma:query SELECT "public"."bookings"."id", "public"."bookings"."room_id", "public"."bookings"."booked_by", "public"."bookings"."purpose", "public"."bookings"."starts_at", "public"."bookings"."created_at" FROM "public"."bookings" WHERE 1=1 ORDER BY "public"."bookings"."id" ASC LIMIT $1 OFFSET $2
prisma:query SELECT "public"."lab_rooms"."id", "public"."lab_rooms"."name", "public"."lab_rooms"."building", "public"."lab_rooms"."floor", "public"."lab_rooms"."capacity", "public"."lab_rooms"."created_at" FROM "public"."lab_rooms" WHERE ("public"."lab_rooms"."id" = $1 AND 1=1) LIMIT $2 OFFSET $3
... (18 cau SELECT lab_rooms nua)
Dong ket qua dau tien: #1 | sv1@fpt.edu.vn -&gt; IoT Embedded Lab</div>
<p><strong>Output mong đợi (sau khi sửa — ghi tường minh <code>update()</code> + <code>include: { room: true }</code>):</strong></p>
<div class="out">a === b: false
DB name sau update: IoT Embedded Lab (v2)
Tong so cau SQL (ban include): 2
SQL #1: SELECT "public"."bookings"."id", "public"."bookings"."room_id", "public"."bookings"."booked_by", "public"."bookings"."purpose", "public"."bookings"."starts_at", "public"."bookings"."created_at" FROM "public"."bookings" WHERE 1=1 ORDER BY "public"."bookings"."id" ASC LIMIT $1 OFFSET $2
PARAMS : [20,0]
SQL #2: SELECT "public"."lab_rooms"."id", "public"."lab_rooms"."name", "public"."lab_rooms"."building", "public"."lab_rooms"."floor", "public"."lab_rooms"."capacity", "public"."lab_rooms"."created_at" FROM "public"."lab_rooms" WHERE "public"."lab_rooms"."id" IN ($1,$2,$3,$4,$5) OFFSET $6
PARAMS : [1,2,3,4,5,0]
Da nap 20 lich dat. Dong dau: #1 | sv1@fpt.edu.vn -&gt; IoT Embedded Lab (v2)</div>
<p><strong>Góc bảo mật (vì sao tách <code>$1, $2</code> rất quan trọng):</strong> Nhìn vào <code>PARAMS: [20,0]</code> và <code>IN ($1,$2,$3,$4,$5)</code>. Prisma luôn tách dữ liệu khỏi thân câu SQL bằng tham số hoá (parameterization), nên kẻ xấu có truyền chuỗi <code>' OR 1=1 --</code> vào ô tìm kiếm cũng không thể gây tấn công chèn SQL (SQL injection). Chỗ duy nhất lớp bảo vệ đó biến mất — hàm <code>$queryRawUnsafe</code> — sẽ được mổ xẻ ở <a href="/courses/prisma-orm/learn?lessonSlug=pr-10-1-bon-ham-tho">Bài 10.1</a>.</p>
<p><strong>Đạt khi:</strong> Tổng số câu SQL giảm từ 21 xuống 2, câu SQL #2 dùng <code>IN ($1,...)</code>, mọi cột được liệt kê tường minh (không bao giờ <code>SELECT *</code>), và phòng <code>LabRoom #1</code> đọc lại từ PostgreSQL đã mang tên <code>IoT Embedded Lab (v2)</code>.</p>

<h4>Nhiệm vụ 4 — Chép SQL từ log sang PostgreSQL chạy <code>EXPLAIN ANALYZE</code></h4>
<p><strong>CSDL sử dụng:</strong> <code>labflow_explain</code> (<code>export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_explain"</code>).</p>
<p><strong>Vì sao làm bước này:</strong> Log của Prisma chỉ cho biết <em>câu SQL nào đã chạy</em> và tốn bao nhiêu mili-giây, chứ không bao giờ nói <em>tại sao nó chậm</em> (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-3-thanh-sql">Bài 1.3</a>). Hơn nữa, PostgreSQL <strong>không tự đánh chỉ mục cho cột khoá ngoại</strong> (<a href="/courses/prisma-orm/learn?lessonSlug=pr-0-3-nam-phut">Bài 0.3</a>). Để bộ lập kế hoạch (planner) phản ánh đúng thực tế, ta nạp 50 phòng và 5.000 lịch đặt phòng — vì với bảng bé xíu 20 hàng, PostgreSQL cố tình quét thẳng cả bảng cho nhanh.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Đẩy lược đồ Nhiệm vụ 2 (<em>chưa</em> có <code>@@index([roomId])</code>) lên <code>labflow_explain</code> bằng <code>npx prisma db push --skip-generate</code>, rồi chạy khối SQL bên dưới để nạp 50 phòng và 5.000 hàng vào <code>bookings</code> kèm <code>ANALYZE</code> để PostgreSQL cập nhật thống kê bảng. Vì công thức <code>((g - 1) % 50) + 1</code> xoay vòng đều 1..50 qua 5.000 hàng, mỗi phòng nhận đúng <strong>100 lịch đặt</strong> (<code>5.000 / 50 = 100</code>, nên lọc <code>room_id = 7</code> loại bỏ đúng 4.900 hàng); còn nhánh <code>g % 500 = 0</code> gán <code>cuong.thai@fpt.edu.vn</code> ở các hàng 500, 1000, …, 5000 — ra đúng <strong>10 hàng khớp</strong> (loại bỏ 4.990 hàng).</li>
<li>Chạy hai câu truy vấn Prisma có gắn <code>$on('query')</code> (dùng <code>04-explain.mjs</code>): lọc <code>where: { roomId: 7 }</code> và tìm chuỗi con <code>where: { bookedBy: { contains: 'cuong' } }</code>. Đọc đúng câu SQL và <code>PARAMS</code> Prisma in ra.</li>
<li>Chép câu SQL từ log sang <code>psql</code> để chạy <code>EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF)</code>: <strong>thay tham số <code>$1</code> bằng giá trị cụ thể trong <code>PARAMS</code></strong> (<code>7</code> cho <code>room_id</code> và <code>'%cuong%'</code> cho <code>booked_by</code>) và <strong>bỏ <code>ORDER BY ... LIMIT ... OFFSET ...</code> cho gọn</strong> để PostgreSQL quét hết toàn bộ các hàng khớp thay vì dừng sớm sau 5 hàng. Quan sát <code>WHERE "room_id" = 7</code> đang chạy <code>Seq Scan on bookings</code> và loại bỏ 4.900 hàng.</li>
<li>Thêm <code>@@index([roomId])</code> vào <code>model Booking</code> trong <code>prisma/schema.prisma</code>, <strong>áp xuống PostgreSQL</strong> bằng lệnh <code>npx prisma db push --skip-generate</code> (lệnh này chạy <code>CREATE INDEX "bookings_room_id_idx" ON "bookings"("room_id");</code> — chỉ sửa tệp schema thì PostgreSQL vẫn giữ <code>Seq Scan</code>!), chạy <code>psql "$DATABASE_URL" -c "ANALYZE bookings;"</code>, rồi chạy lại hai lệnh <code>EXPLAIN ANALYZE</code> bên dưới.</li>
</ol>
<pre><code class="language-sql">-- Bước 4.1: Nạp 50 phòng và 5.000 lịch đặt vào labflow_explain (chạy qua psql "$DATABASE_URL")
INSERT INTO lab_rooms (name, building, floor, capacity)
SELECT 'Lab ' || g, 'Alpha', (g % 4) + 1, 30
FROM generate_series(1, 50) AS g;

INSERT INTO bookings (room_id, booked_by, purpose, starts_at)
SELECT
  ((g - 1) % 50) + 1,
  CASE WHEN g % 500 = 0 THEN 'cuong.thai@fpt.edu.vn' ELSE 'student' || g || '@fpt.edu.vn' END,
  'Lab session #' || g,
  TIMESTAMP '2026-12-01 08:00:00' + (g || ' minutes')::interval
FROM generate_series(1, 5000) AS g;

ANALYZE lab_rooms;
ANALYZE bookings;</code></pre>
<pre><code class="language-bash"># Bước 4.3: Chạy EXPLAIN ANALYZE trước khi có chỉ mục (thay $1 bằng 7, bỏ ORDER BY/LIMIT)
psql "$DATABASE_URL" -c 'EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT "id", "room_id", "booked_by", "purpose", "starts_at" FROM "public"."bookings" WHERE "room_id" = 7;'

# Bước 4.4: Sau khi thêm @@index([roomId]) vào prisma/schema.prisma, áp xuống PostgreSQL &amp; cập nhật thống kê
npx prisma db push --skip-generate
psql "$DATABASE_URL" -c "ANALYZE bookings;"

# Chạy lại EXPLAIN ANALYZE cho cả hai câu (room_id = 7 và contains -&gt; LIKE '%cuong%')
psql "$DATABASE_URL" -c 'EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT "id", "room_id", "booked_by", "purpose", "starts_at" FROM "public"."bookings" WHERE "room_id" = 7;'
psql "$DATABASE_URL" -c "EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT &#92;"id&#92;", &#92;"room_id&#92;", &#92;"booked_by&#92;" FROM &#92;"public&#92;".&#92;"bookings&#92;" WHERE &#92;"booked_by&#92;"::text LIKE '%cuong%';"</code></pre>
<p><strong>Output mong đợi (câu SQL thật Prisma gửi đi):</strong></p>
<div class="out">SQL (roomId = 7): SELECT "public"."bookings"."id", "public"."bookings"."room_id", "public"."bookings"."booked_by", "public"."bookings"."purpose", "public"."bookings"."starts_at", "public"."bookings"."created_at" FROM "public"."bookings" WHERE "public"."bookings"."room_id" = $1 ORDER BY "public"."bookings"."id" ASC LIMIT $2 OFFSET $3
PARAMS          : [7,5,0]
SQL (contains)  : SELECT "public"."bookings"."id", "public"."bookings"."room_id", "public"."bookings"."booked_by", "public"."bookings"."purpose", "public"."bookings"."starts_at", "public"."bookings"."created_at" FROM "public"."bookings" WHERE "public"."bookings"."booked_by"::text LIKE $1 ORDER BY "public"."bookings"."id" ASC LIMIT $2 OFFSET $3
PARAMS          : ["%cuong%",5,0]</div>
<p><strong>Output mong đợi (<code>EXPLAIN ANALYZE</code> trước khi có chỉ mục &rarr; sau khi áp <code>@@index([roomId])</code> &rarr; <code>contains</code> vẫn Seq Scan):</strong></p>
<div class="out">=== [4B] EXPLAIN ANALYZE truoc khi co @@index([roomId]) (5.000 hang) ===
Seq Scan on bookings (actual rows=100.00 loops=1)
  Filter: (room_id = 7)
  Rows Removed by Filter: 4900
…
=== [4C] Ap @@index([roomId]) bang prisma db push &amp; EXPLAIN ANALYZE sau khi co chi muc ===
Bitmap Heap Scan on bookings (actual rows=100.00 loops=1)
  Recheck Cond: (room_id = 7)
  -&gt;  Bitmap Index Scan on bookings_room_id_idx (actual rows=100.00 loops=1)
        Index Cond: (room_id = 7)
…
=== [4D] EXPLAIN ANALYZE cho contains (LIKE '%cuong%') ===
Seq Scan on bookings (actual rows=10.00 loops=1)
  Filter: (booked_by ~~ '%cuong%'::text)
  Rows Removed by Filter: 4990</div>
<p>Hãy để ý mục 4D: Prisma dịch <code>contains: 'cuong'</code> thành <code>booked_by::text LIKE '%cuong%'</code> (PostgreSQL hiển thị là toán tử <code>~~</code>). Dấu đại diện <code>%</code> ở đầu chuỗi không thể dùng chỉ mục B-tree thường, nên PostgreSQL buộc phải quét cả 5.000 hàng và bỏ đi 4.990 hàng. Bạn sẽ học cách trị dứt điểm tìm kiếm chuỗi con bằng chỉ mục trigram ở <a href="/courses/prisma-orm/learn?lessonSlug=pr-9-3-chi-muc">Bài 9.3</a> và đọc sâu kế hoạch truy vấn ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">Khoá PostgreSQL Bài 10.1</a>.</p>
<p><strong>Đạt khi:</strong> Câu <code>WHERE room_id = 7</code> đổi từ <code>Seq Scan</code> sang <code>Bitmap Index Scan on bookings_room_id_idx</code> (hoặc <code>Index Scan</code>) sau khi đẩy <code>@@index([roomId])</code> xuống PostgreSQL, và bạn tự thấy <code>contains</code> sinh ra <code>LIKE '%cuong%'</code> và vẫn chạy <code>Seq Scan</code>.</p>

<h4>Nhiệm vụ 5 — Tránh bẫy <code>db push</code> mất dữ liệu, thử <code>migrate dev --create-only</code> và thêm <code>room_code</code> an toàn</h4>
<p><strong>CSDL sử dụng:</strong> <code>labflow_legacy</code> (Bước 5A — tái hiện lỗi <code>db push</code> trên 5 phòng có sẵn), <code>labflow_dev</code> (Bước 5C — luyện <code>migrate dev --create-only</code> với shadow database), và <code>labflow_mig</code> (Bước 5B &amp; 5D — áp <code>migrate deploy</code> an toàn giữ trọn 5 phòng).</p>
<p><strong>Vì sao làm bước này:</strong> Đây là <strong>nhiệm vụ bắt lỗi #3</strong>, thực hành trực tiếp <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-5-ba-luong">Bài 1.5 — Luồng 1 và Luồng 2</a> cùng <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-4-datasource-generator">Bài 1.4</a> (shadow database). Thêm một cột bắt buộc (<code>NOT NULL</code>) không có giá trị mặc định vào bảng đã có dữ liệu thật là yêu cầu gặp hằng tuần khi đi làm — còn gõ <code>db push --force-reset</code> nhầm vào môi trường thật là cách nhanh nhất để xoá sổ dữ liệu người dùng.</p>
<div class="callout danger"><p><strong>NGUY HIỂM — KHÔNG BAO GIỜ chạy <code>prisma db push --force-reset</code>, <code>prisma db push --accept-data-loss</code>, hay <code>prisma migrate reset</code> lên cơ sở dữ liệu production hoặc staging dùng chung!</strong> Các cờ này xoá bảng hoặc xoá trắng toàn bộ cơ sở dữ liệu. Chỉ chạy thử nghiệm phá huỷ trên CSDL tạm ở máy cá nhân trong bài lab này. Trên production, lệnh migration DUY NHẤT được phép chạy là <code>npx prisma migrate deploy</code> — và một khi migration đã áp dụng ở bất kỳ đâu, <strong>tuyệt đối không sửa tệp SQL cũ</strong> vì sẽ làm lệch mã kiểm tra (checksum; xem <a href="/courses/prisma-orm/learn?lessonSlug=pr-6-1-migration-la-gi">Bài 6.1</a>).</p></div>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li><strong>Bước 5A — Chứng kiến <code>db push</code> từ chối cột bắt buộc:</strong> Trỏ <code>DATABASE_URL</code> vào <code>labflow_legacy</code> (đã có sẵn 5 hàng trong <code>lab_rooms</code>), tạm thêm trường <code>roomCode String @unique @map("room_code")</code> vào <code>LabRoom</code> rồi chạy <code>npx prisma db push --skip-generate</code>. Đọc kỹ thông báo gợi ý <code>--force-reset</code>, sau đó <strong>tạm gỡ dòng <code>roomCode</code> ra</strong> trước Bước 2 để migration khởi tạo chưa có cột <code>room_code</code>.</li>
<li><strong>Bước 5B — Sinh migration nền <code>0001_init</code> và chèn 5 phòng thật vào <code>labflow_mig</code>:</strong> Đừng tự viết tay <code>0001_init/migration.sql</code> (rất dễ thiếu <code>ON UPDATE CASCADE</code> hoặc sai tên ràng buộc làm Nhiệm vụ 6 hiện trôi dạt!). Hãy sinh tự động từ <code>prisma/schema.prisma</code> sau Nhiệm vụ 4 (đã có <code>@@index([roomId])</code>, chưa có <code>roomCode</code>) bằng <code>npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script</code>, đặt tệp <code>migration_lock.toml</code> ngay trong thư mục <code>prisma/migrations/</code>, áp lên <code>labflow_mig</code> bằng <code>npx prisma migrate deploy</code>, rồi chèn 5 phòng lab thật bằng câu <code>INSERT</code> bên dưới.</li>
<li><strong>Bước 5C — Luyện <code>migrate dev --create-only</code> và shadow database trên <code>labflow_dev</code>:</strong> Áp <code>0001_init</code> lên CSDL tạm <code>labflow_dev</code> (trống, 0 hàng), thêm lại <code>roomCode String @unique @map("room_code")</code> vào <code>prisma/schema.prisma</code>, rồi chạy <code>npx prisma migrate dev --create-only --name add_room_code</code>. Phía sau hậu trường, Prisma tự tạo một <strong>shadow database</strong> (CSDL bóng tạm), phát lại <code>0001_init</code> lên đó, so chênh lệch với <code>schema.prisma</code>, và sinh sẵn thư mục migration mà chưa áp dụng (trên CSDL thuê không có quyền <code>CREATEDB</code>, bạn khai báo <code>shadowDatabaseUrl</code> — xem <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-4-datasource-generator">Bài 1.4</a> và Thử thách #3). Mở tệp <code>migration.sql</code> vừa sinh và chú ý dòng cảnh báo của Prisma: <code>ALTER TABLE "lab_rooms" ADD COLUMN "room_code" TEXT NOT NULL;</code> sẽ lỗi nếu bảng đã có dữ liệu!</li>
<li><strong>Bước 5D — Sửa tệp migration thành 3 bước an toàn, triển khai lên <code>labflow_mig</code> và sinh lại client:</strong> Thay nội dung <code>migration.sql</code> vừa sinh bằng mẫu 3 bước bên dưới (cho phép NULL &rarr; đổ <code>LAB-001</code>..<code>LAB-005</code> &rarr; siết <code>SET NOT NULL</code> + <code>CREATE UNIQUE INDEX</code>), chuyển <code>DATABASE_URL</code> về <code>labflow_mig</code>, chạy <code>npx prisma migrate deploy</code>, truy vấn <code>lab_rooms</code> và <code>_prisma_migrations</code> để xác nhận cả 5 phòng cũ sống sót nguyên vẹn, rồi chạy <code>npx prisma generate --schema prisma/schema.prisma</code> ở cuối (vì cả <code>migrate dev --create-only</code> lẫn <code>migrate deploy</code> đều không tự sinh lại client, bước này cập nhật <code>generated/prisma/</code> có thêm trường <code>roomCode</code>).</li>
</ol>
<pre><code class="language-bash"># Bước 5B: Sinh 0001_init từ schema.prisma (TRƯỚC khi thêm roomCode!) &amp; tạo migration_lock.toml
mkdir -p prisma/migrations/20261206000001_init
printf 'provider = "postgresql"&#92;n' &gt; prisma/migrations/migration_lock.toml
npx prisma migrate diff &#92;
  --from-empty &#92;
  --to-schema-datamodel prisma/schema.prisma &#92;
  --script &gt; prisma/migrations/20261206000001_init/migration.sql

# Áp 0001_init lên labflow_mig rồi chèn 5 phòng lab thật
export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_mig"
npx prisma migrate deploy --schema prisma/schema.prisma
psql "$DATABASE_URL" -c "INSERT INTO lab_rooms (name, building, floor, capacity) VALUES
  ('IoT Embedded Lab', 'Alpha', 2, 24),
  ('AI Compute Lab', 'Alpha', 3, 20),
  ('Network Security Lab', 'Beta', 1, 30),
  ('Robotics Workshop', 'Beta', 2, 16),
  ('Cloud Sandbox Room', 'Gamma', 4, 36);"

# Bước 5C: Trên labflow_dev trống, áp 0001_init, thêm roomCode vào schema.prisma, rồi sinh tệp bằng shadow DB
export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_dev"
npx prisma migrate deploy --schema prisma/schema.prisma
# (Lúc này thêm roomCode String @unique @map("room_code") vào model LabRoom trong prisma/schema.prisma)
npx prisma migrate dev --create-only --name add_room_code --schema prisma/schema.prisma</code></pre>
<pre><code class="language-sql">-- Thay nội dung tệp *_add_room_code/migration.sql vừa sinh bằng migration 3 bước an toàn:
-- 1. Thêm ở dạng cho phép NULL để mọi hàng hiện có sống sót
ALTER TABLE "lab_rooms" ADD COLUMN "room_code" TEXT;

-- 2. Đổ dữ liệu cho các hàng cũ từ id sẵn có
UPDATE "lab_rooms"
SET "room_code" = 'LAB-' || LPAD("id"::text, 3, '0')
WHERE "room_code" IS NULL;

-- 3. Giờ mới siết NOT NULL và ràng buộc UNIQUE
ALTER TABLE "lab_rooms" ALTER COLUMN "room_code" SET NOT NULL;
CREATE UNIQUE INDEX "lab_rooms_room_code_key" ON "lab_rooms"("room_code");</code></pre>
<pre><code class="language-bash"># Bước 5D: Triển khai migration 3 bước lên labflow_mig, kiểm dữ liệu và sinh lại Prisma Client
export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_mig"
npx prisma migrate deploy --schema prisma/schema.prisma
psql "$DATABASE_URL" -c "SELECT id, room_code, name, building, floor FROM lab_rooms ORDER BY id;"
psql "$DATABASE_URL" -c "SELECT migration_name, applied_steps_count FROM _prisma_migrations ORDER BY started_at;"
npx prisma generate --schema prisma/schema.prisma</code></pre>
<p><strong>Output mong đợi (Bước 5A — <code>db push</code> từ chối và cảnh báo mất toàn bộ dữ liệu trên <code>labflow_legacy</code>):</strong></p>
<div class="out">Error: 
⚠️ We found changes that cannot be executed:

  • Added the required column &#96;room_code&#96; to the &#96;lab_rooms&#96; table without a default value. There are 5 rows in this table, it is not possible to execute this step.

You may use the --force-reset flag to drop the database before push like prisma db push --force-reset
All data will be lost.</div>
<p><strong>Output mong đợi (Bước 5C — <code>migrate dev --create-only</code> dùng shadow DB sinh sẵn <code>migration.sql</code> trước khi bạn sửa tay):</strong></p>
<div class="out">Prisma schema loaded from prisma/schema.prisma
Datasource "db": PostgreSQL database "labflow_dev", schema "public" at "127.0.0.1:5432"

⚠️  Warnings for the current datasource:

  • A unique constraint covering the columns &#96;[room_code]&#96; on the table &#96;lab_rooms&#96; will be added. If there are existing duplicate values, this will fail.

Prisma Migrate created the following migration without applying it 20261206000002_add_room_code

You can now edit it and apply it by running prisma migrate dev.
/*
  Warnings:

  - A unique constraint covering the columns &#96;[room_code]&#96; on the table &#96;lab_rooms&#96; will be added. If there are existing duplicate values, this will fail.
  - Added the required column &#96;room_code&#96; to the &#96;lab_rooms&#96; table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "lab_rooms" ADD COLUMN     "room_code" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "lab_rooms_room_code_key" ON "lab_rooms"("room_code");</div>
<p><strong>Output mong đợi (Bước 5D — sau khi sửa thành 3 bước và chạy <code>migrate deploy</code> lên <code>labflow_mig</code>; cả 5 phòng sống sót):</strong></p>
<div class="out">2 migrations found in prisma/migrations

Applying migration &#96;20261206000002_add_room_code&#96;

The following migration(s) have been applied:

migrations/
  └─ 20261206000002_add_room_code/
    └─ migration.sql

All migrations have been successfully applied.
 id | room_code |         name         | building | floor 
----+-----------+----------------------+----------+-------
  1 | LAB-001   | IoT Embedded Lab     | Alpha    |     2
  2 | LAB-002   | AI Compute Lab       | Alpha    |     3
  3 | LAB-003   | Network Security Lab | Beta     |     1
  4 | LAB-004   | Robotics Workshop    | Beta     |     2
  5 | LAB-005   | Cloud Sandbox Room   | Gamma    |     4
(5 rows)
        migration_name        | applied_steps_count 
------------------------------+---------------------
 20261206000001_init          |                   1
 20261206000002_add_room_code |                   1
(2 rows)</div>
<p><strong>Đạt khi:</strong> <code>migrate dev --create-only</code> sinh được tệp migration qua shadow DB, bạn sửa thành 3 bước rồi <code>migrate deploy</code> áp trơn tru lên <code>labflow_mig</code>, đủ 5 phòng ban đầu trong <code>lab_rooms</code> giữ nguyên với mã duy nhất <code>LAB-001</code>..<code>LAB-005</code>, bảng <code>_prisma_migrations</code> ghi nhận đủ 2 dòng, và bạn đã chạy <code>npx prisma generate</code> để cập nhật trường <code>roomCode</code> vào <code>generated/prisma/</code>.</p>

<h4>Nhiệm vụ 6 — Kiểm tra trạng thái lịch sử và bắt trôi dạt (drift) bằng <code>migrate status</code> và <code>migrate diff</code></h4>
<p><strong>CSDL sử dụng:</strong> <code>labflow_mig</code> (<code>export DATABASE_URL="postgresql://student:matkhau@127.0.0.1:5432/labflow_mig"</code>).</p>
<p><strong>Vì sao làm bước này:</strong> Khi làm việc nhóm, sớm muộn cũng có người mở <code>psql</code> hoặc công cụ giao diện sửa thẳng một cột dưới CSDL mà quên viết migration. <a href="/courses/prisma-orm/learn?lessonSlug=pr-1-5-ba-luong">Bài 1.5</a> trang bị hai câu lệnh chẩn đoán chỉ-đọc, an toàn tuyệt đối trên mọi môi trường: <code>migrate status</code> và <code>migrate diff --script</code> (học sâu xử lý trôi dạt ở <a href="/courses/prisma-orm/learn?lessonSlug=pr-6-4-troi-dat">Bài 6.4</a>).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Chạy <code>npx prisma migrate status</code> và xác nhận dòng <code>Database schema is up to date!</code>.</li>
<li>Chạy <code>npx prisma migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --script</code> và xác nhận kết quả rỗng <code>-- This is an empty migration.</code>.</li>
<li>Giả lập một thành viên tự ý sửa tay dưới PostgreSQL: <code>ALTER TABLE "lab_rooms" ADD COLUMN "notes" TEXT;</code>.</li>
<li>Chạy lại đúng câu lệnh <code>migrate diff</code> trên và xem Prisma chỉ đích danh sự trôi dạt mà không hề chạm vào dữ liệu!</li>
</ol>
<pre><code class="language-bash"># 1. Kiểm tra lịch sử migration (chẩn đoán chỉ-đọc, an toàn trên mọi môi trường)
npx prisma migrate status --schema prisma/schema.prisma

# 2. Kiểm tra CSDL sống có khớp 100% với schema.prisma không (rỗng = không trôi dạt)
npx prisma migrate diff &#92;
  --from-schema-datasource prisma/schema.prisma &#92;
  --to-schema-datamodel prisma/schema.prisma &#92;
  --script

# 3. Giả lập đồng đội sửa tay CSDL bằng SQL, rồi chạy lại migrate diff
psql "$DATABASE_URL" -c 'ALTER TABLE "lab_rooms" ADD COLUMN "notes" TEXT;'
npx prisma migrate diff &#92;
  --from-schema-datasource prisma/schema.prisma &#92;
  --to-schema-datamodel prisma/schema.prisma &#92;
  --script</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">2 migrations found in prisma/migrations

Database schema is up to date!
-- This is an empty migration.
-- AlterTable
ALTER TABLE "lab_rooms" DROP COLUMN "notes";</div>
<p>Chú ý chiều so sánh của lệnh: đi <em>từ</em> CSDL đang sống (đang có cột <code>notes</code>) <em>tới</em> tệp <code>schema.prisma</code> (không có cột <code>notes</code>), nên Prisma in ra <code>DROP COLUMN "notes"</code> — lập tức chỉ mặt đặt tên cột bị thêm chui ngoài lịch sử. Gặp tình huống thật, bạn sẽ hỏi đồng đội xem cột đó có giữ không (kéo về <code>schema.prisma</code> bằng <code>db pull</code> rồi hợp thức hoá bằng migration), tuyệt đối không gõ <code>db push</code> để "vá đại".</p>
<p><strong>Đạt khi:</strong> <code>migrate status</code> báo đủ 2 migration và đã cập nhật, <code>migrate diff</code> lúc sạch in <code>-- This is an empty migration.</code>, và sau khi giả lập <code>ALTER TABLE</code>, <code>migrate diff</code> in đúng <code>ALTER TABLE "lab_rooms" DROP COLUMN "notes";</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall"><p><strong>Bẫy — quên chạy lại <code>prisma generate</code> sau khi sửa <code>schema.prisma</code> (client bị lạc hậu).</strong> <em>Triệu chứng:</em> bạn vừa thêm cột <code>roomCode</code> bằng migration, kiểm tra trong PostgreSQL thấy cột sờ sờ ra đó, nhưng Prisma Client vẫn báo lỗi không biết trường <code>roomCode</code> hoặc không trả trường đó về. <em>Nguyên nhân:</em> query engine Rust kiểm mọi truy vấn dựa theo bản sao <code>inlineSchema</code> nhúng trong <code>index.js</code> lúc generate, KHÔNG đọc trực tiếp từ CSDL sống (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-3-thanh-sql">Bài 1.3</a>). <em>Cách sửa:</em> luôn chạy lại <code>npx prisma generate</code> sau mỗi lần đổi lược đồ, và nhớ đưa nó vào bước build CI (vì khi dùng <code>output</code> riêng ngoài <code>node_modules</code>, móc <code>postinstall</code> không còn tự chạy hộ bạn nữa).</p></div>
<div class="pitfall"><p><strong>Bẫy — vẫn import từ <code>@prisma/client</code> hoặc <code>.prisma/client</code> sau khi đặt <code>output</code> riêng.</strong> <em>Triệu chứng:</em> chạy script báo ngay lỗi <code>@prisma/client did not initialize yet. Please run "prisma generate" and try to import it again.</code>, hoặc import từ <code>.prisma/client</code> / sai đường dẫn tương đối làm thiếu module hoặc thiếu model. <em>Nguyên nhân:</em> khi đặt <code>output = "../generated/prisma"</code>, Prisma không còn sinh mã vào <code>node_modules/.prisma/client</code> nữa — đường <code>.prisma</code> dời đi hẳn (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-2-generate-viet-gi">Bài 1.2</a>), nên <code>@prisma/client</code> không có client sinh ra để nạp. <em>Cách sửa:</em> đổi toàn bộ lệnh <code>import</code> sang thư mục sinh mã riêng (vd <code>./generated/prisma/index.js</code>), tuyệt đối không import thẳng từ <code>.prisma/client</code>, và đưa <code>generated/</code> vào <code>.gitignore</code>.</p></div>
<ul>
<li><strong>Lỗi 3 — Dùng <code>db push</code> ở máy cá nhân trong khi CI/production chạy <code>migrate deploy</code>.</strong> <em>Triệu chứng:</em> máy bạn chạy mượt, đẩy lên server deploy thì vỡ bảng/thiếu cột hoặc báo trôi dạt. <em>Nguyên nhân:</em> <code>db push</code> không tạo bất kỳ tệp nào trong <code>prisma/migrations/</code> và không ghi dòng nào vào <code>_prisma_migrations</code>. <em>Cách sửa:</em> chỉ dùng <code>db push</code> khi làm mẫu một mình với dữ liệu vứt được hoặc CSDL test tạm trong CI; ngay khi có người thứ hai hoặc môi trường thứ hai, chuyển hẳn sang <code>migrate dev</code> (máy dev) và <code>migrate deploy</code> (production).</li>
<li><strong>Lỗi 4 — Chạy <code>EXPLAIN ANALYZE</code> trên bảng chỉ có 20 hàng rồi kết luận chỉ mục bị hỏng.</strong> <em>Triệu chứng:</em> đã thêm <code>@@index([roomId])</code> nhưng <code>EXPLAIN ANALYZE</code> vẫn ra <code>Seq Scan</code>. <em>Nguyên nhân:</em> với 20 hàng gói gọn trong 1 trang đĩa, bộ lập kế hoạch PostgreSQL biết đọc thẳng 1 trang đó nhanh hơn tra cây B-tree rồi nhảy về bảng. <em>Cách sửa:</em> nạp dữ liệu đủ lớn (từ vài nghìn hàng trở lên) và chạy <code>ANALYZE bookings;</code> trước khi đọc kế hoạch.</li>
<li><strong>Lỗi 5 — Ghi thẳng <code>DATABASE_URL</code> trong <code>schema.prisma</code> hoặc gọi <code>new PrismaClient()</code> bên trong từng route Express.</strong> <em>Triệu chứng:</em> lộ mật khẩu CSDL lên git, hoặc PostgreSQL cạn kết nối (connection pool exhaustion) khi nhiều người dùng cùng lúc. <em>Nguyên nhân:</em> mỗi <code>new PrismaClient()</code> tạo hẳn một bể kết nối (connection pool) riêng bên trong query engine (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-3-thanh-sql">Bài 1.3</a>). <em>Cách sửa:</em> luôn dùng <code>url = env("DATABASE_URL")</code> và dùng chung đúng MỘT thực thể <code>PrismaClient</code> cho cả tiến trình Node.js.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự giải trước. Chỉ mở từng bậc gợi ý một khi thật sự bị kẹt.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ (tìm lỗi ở đâu cho từng nhiệm vụ)</summary>
<ul>
<li><strong>Nhiệm vụ 1:</strong> Nhớ cờ <code>--print</code> của <code>db pull</code> chỉ in ra màn hình không đè tệp. Tra cứu thuộc tính ánh xạ mức model và mức trường trong Prisma để nối tên PascalCase/camelCase sạch về tên bảng và cột <code>snake_case</code> dưới SQL.</li>
<li><strong>Nhiệm vụ 2:</strong> Soi kỹ khối <code>datasource db</code> xem tuỳ chọn nào đang tắt khoá ngoại thật, và soi khối <code>generator client</code> xem tuỳ chọn nào chuyển thư mục sinh mã ra ngoài <code>node_modules</code> (nhớ đường dẫn tính tương đối theo vị trí tệp <code>schema.prisma</code>).</li>
<li><strong>Nhiệm vụ 3:</strong> Bật log sự kiện truy vấn của Prisma để đếm từng câu SQL, nghĩ xem vì sao sửa thuộc tính một đối tượng JS thuần không tự ghi xuống PostgreSQL, và nhìn vòng <code>for</code> trong <code>03-n-plus-1.mjs</code> — hễ có <code>await</code> truy vấn CSDL bên trong vòng lặp là dấu hiệu đỏ của N+1.</li>
<li><strong>Nhiệm vụ 4–6:</strong> PostgreSQL cần đủ hàng và cần <code>ANALYZE</code> để chọn chỉ mục, đồng thời nhớ chỉ sửa tệp <code>schema.prisma</code> chưa tạo chỉ mục thật dưới CSDL cho tới khi bạn đẩy nó xuống. Ở Nhiệm vụ 5, hãy sinh migration khởi tạo bằng <code>migrate diff</code> thay vì viết tay, chạy thử <code>migrate dev --create-only</code> trên CSDL tạm để xem Prisma sinh gì, rồi chia việc thêm cột <code>NOT NULL</code> thành 3 bước: cho phép NULL &rarr; đổ dữ liệu cũ &rarr; siết ràng buộc.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Cú pháp Prisma và câu lệnh SQL cụ thể</summary>
<ul>
<li><strong>Nhiệm vụ 1:</strong> Đặt <code>@@map("lab_rooms")</code> / <code>@@map("bookings")</code> ở cuối mỗi model và <code>@map("room_id")</code>, <code>@map("booked_by")</code>, <code>@map("starts_at")</code>, <code>@map("created_at")</code> ngay cạnh các trường camelCase.</li>
<li><strong>Nhiệm vụ 2:</strong> Sửa <code>relationMode = "foreignKeys"</code> trong <code>datasource db</code> và thêm <code>output = "../generated/prisma"</code> trong <code>generator client</code>. Kiểm tra khoá ngoại bằng <code>SELECT constraint_name, constraint_type FROM information_schema.table_constraints WHERE table_name = 'bookings' AND constraint_type = 'FOREIGN KEY';</code>.</li>
<li><strong>Nhiệm vụ 3:</strong> Truyền <code>{ log: [{ emit: 'event', level: 'query' }] }</code> vào <code>new PrismaClient(...)</code>, gắn <code>prisma.$on('query', ...)</code>, thay vòng lặp bằng <code>prisma.booking.findMany({ take: 20, orderBy: { id: 'asc' }, include: { room: true } })</code>, và ghi tên phòng mới bằng <code>prisma.labRoom.update({ where: { id: 1 }, data: { name: 'IoT Embedded Lab (v2)' } })</code>.</li>
<li><strong>Nhiệm vụ 4:</strong> Thêm <code>@@index([roomId])</code> trong <code>model Booking</code> rồi đẩy xuống CSDL bằng <code>npx prisma db push --skip-generate</code>. Dùng <code>EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF)</code> sau khi thay <code>$1</code> bằng <code>7</code> hoặc <code>'%cuong%'</code> và bỏ <code>ORDER BY/LIMIT</code>.</li>
<li><strong>Nhiệm vụ 5–6:</strong> Sinh <code>0001_init/migration.sql</code> bằng <code>npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script</code>. Trong <code>*_add_room_code/migration.sql</code>, đổ dữ liệu cũ bằng <code>UPDATE "lab_rooms" SET "room_code" = 'LAB-' || LPAD("id"::text, 3, '0') WHERE "room_code" IS NULL;</code> rồi mới <code>ALTER COLUMN "room_code" SET NOT NULL</code>. Bắt trôi dạt bằng <code>npx prisma migrate diff --from-schema-datasource ... --to-schema-datamodel ... --script</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Gần lời giải (khung lược đồ &amp; tệp cần chú ý)</summary>
<p>Hình dáng chính của <code>prisma/schema.prisma</code> (trước Nhiệm vụ 5 thì chưa thêm trường <code>roomCode</code>):</p>
<pre><code class="language-prisma">generator client {
  provider = "prisma-client-js"
  output   = "../generated/prisma"
}

datasource db {
  provider     = "postgresql"
  url          = env("DATABASE_URL")
  relationMode = "foreignKeys"
}

model Booking {
  id       Int      @id @default(autoincrement())
  roomId   Int      @map("room_id")
  bookedBy String   @map("booked_by")
  // ...
  room     LabRoom  @relation(fields: [roomId], references: [id], onDelete: Cascade)

  @@index([roomId])
  @@map("bookings")
}</code></pre>
<p>Với Nhiệm vụ 5–6, nhớ đặt tệp <code>prisma/migrations/migration_lock.toml</code> có nội dung <code>provider = "postgresql"</code> để <code>npx prisma migrate deploy</code> và <code>migrate status</code> nhận diện đúng hệ quản trị CSDL.</p>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1: Nội soi CSDL cũ bằng <code>db pull --print</code> và giữ sạch tên qua <code>@map</code>/<code>@@map</code></td><td>1.5</td><td>Lần <code>db pull --print</code> thứ hai giữ nguyên <code>LabRoom</code>, <code>Booking</code>, <code>roomId</code>, <code>bookedBy</code>, <code>startsAt</code></td></tr>
<tr><td>Nhiệm vụ 2: Chẩn đoán <code>relationMode = "prisma"</code>, khôi phục khoá ngoại thật, sinh mã ra <code>output</code> riêng, soi tệp &amp; kiểm lược đồ nhiều tệp</td><td>2</td><td>Chèn <code>room_id = 9999</code> bị chặn với lỗi <code>bookings_room_id_fkey</code>; thấy <code>$LabRoomPayload</code> trong <code>generated/prisma/index.d.ts</code>; <code>prisma validate</code> xanh trên <code>schema-dir</code></td></tr>
<tr><td>Nhiệm vụ 3: Sửa lỗi hiểu nhầm bản sắc và triệt tiêu N+1 bằng <code>$on('query')</code> + <code>include</code></td><td>2</td><td>Số câu SQL giảm từ 21 xuống 2 (<code>IN ($1,...)</code>); tên mới của <code>LabRoom #1</code> lưu thật xuống PostgreSQL</td></tr>
<tr><td>Nhiệm vụ 4: Chạy <code>EXPLAIN ANALYZE</code> trên SQL từ log trước/sau <code>@@index([roomId])</code> và với <code>contains</code></td><td>1.5</td><td>Kế hoạch đổi từ <code>Seq Scan</code> sang <code>Bitmap Index Scan</code>/<code>Index Scan</code> trên <code>bookings_room_id_idx</code>; <code>LIKE '%cuong%'</code> vẫn là <code>Seq Scan</code></td></tr>
<tr><td>Nhiệm vụ 5: Tái hiện lỗi <code>db push</code> với cột bắt buộc, rồi áp migration 3 bước an toàn bằng <code>migrate deploy</code></td><td>2</td><td>Đủ 5 phòng cũ sống sót kèm mã <code>LAB-001</code>..<code>LAB-005</code>; bảng <code>_prisma_migrations</code> có 2 dòng đã áp</td></tr>
<tr><td>Nhiệm vụ 6: Kiểm trạng thái sạch bằng <code>migrate status</code> và bắt trôi dạt <code>ALTER TABLE</code> tay bằng <code>migrate diff</code></td><td>1</td><td>Diff sạch in <code>-- This is an empty migration.</code>; sau khi thêm cột tay, diff in <code>DROP COLUMN "notes"</code></td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mức đạt: &ge; 8/10 (tự động 0 điểm Nhiệm vụ 5 nếu làm mất 5 phòng lab có sẵn)</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Dưới đây là toàn bộ các tệp lời giải hoàn chỉnh cho bài lab: <code>prisma/schema.prisma</code> sau khi sửa hết lỗi, <code>03-n-plus-1-fixed.mjs</code> và <code>04-explain-fixed.mjs</code> (xem tệp SQL migration 3 bước ngay trong Nhiệm vụ 5 ở trên).</p>

<p><strong>1. Tệp <code>prisma/schema.prisma</code> hoàn chỉnh sau khi sửa hết lỗi:</strong></p>
<pre><code class="language-prisma">generator client {
  provider = "prisma-client-js"
  output   = "../generated/prisma"
}

datasource db {
  provider     = "postgresql"
  url          = env("DATABASE_URL")
  relationMode = "foreignKeys"
}

model LabRoom {
  id        Int       @id @default(autoincrement())
  name      String
  roomCode  String    @unique @map("room_code")
  building  String
  floor     Int
  capacity  Int       @default(30)
  createdAt DateTime  @default(now()) @map("created_at")
  bookings  Booking[]

  @@map("lab_rooms")
}

model Booking {
  id        Int      @id @default(autoincrement())
  roomId    Int      @map("room_id")
  bookedBy  String   @map("booked_by")
  purpose   String
  startsAt  DateTime @map("starts_at")
  createdAt DateTime @default(now()) @map("created_at")
  room      LabRoom  @relation(fields: [roomId], references: [id], onDelete: Cascade)

  @@index([roomId])
  @@map("bookings")
}</code></pre>

<p><strong>2. Tệp <code>03-n-plus-1-fixed.mjs</code> (ghi tường minh bằng <code>update()</code> + <code>include</code> + đếm số câu SQL):</strong></p>
<pre><code class="language-javascript">import { PrismaClient } from './generated/prisma/index.js';

const prisma = new PrismaClient({
  log: [{ emit: 'event', level: 'query' }],
});

let queryCount = 0;
prisma.$on('query', (e) =&gt; {
  queryCount++;
  console.log(&#96;SQL #&#36;{queryCount}:&#96;, e.query);
  console.log(&#96;PARAMS :&#96;, e.params);
});

async function main() {
  const a = await prisma.labRoom.findUnique({ where: { id: 1 } });
  const b = await prisma.labRoom.findUnique({ where: { id: 1 } });
  console.log('a === b:', a === b);

  const updated = await prisma.labRoom.update({
    where: { id: 1 },
    data: { name: 'IoT Embedded Lab (v2)' },
  });
  console.log('DB name sau update:', updated.name);

  queryCount = 0;
  const bookings = await prisma.booking.findMany({
    take: 20,
    orderBy: { id: 'asc' },
    include: { room: true },
  });

  const lines = bookings.map((bk) =&gt; &#96;#&#36;{bk.id} | &#36;{bk.bookedBy} -&gt; &#36;{bk.room.name}&#96;);
  console.log('Tong so cau SQL (ban include):', queryCount);
  console.log(&#96;Da nap &#36;{lines.length} lich dat. Dong dau:&#96;, lines[0]);
}

main()
  .catch((err) =&gt; {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() =&gt; prisma.$disconnect());</code></pre>

<p><strong>3. Tệp <code>04-explain-fixed.mjs</code> hoàn chỉnh (bắt SQL Prisma sinh ra + chạy <code>EXPLAIN ANALYZE</code> qua <code>pg</code>):</strong></p>
<pre><code class="language-javascript">// 04-explain-fixed.mjs — Lời giải Nhiệm vụ 4:
// Bắt SQL Prisma sinh ra, rồi chạy EXPLAIN ANALYZE trực tiếp trên PostgreSQL
// để kiểm chứng chỉ mục @@index([roomId]) và hành vi Seq Scan của contains (LIKE '%...%').

import { PrismaClient } from './generated/prisma/index.js';
import pg from 'pg';

const prisma = new PrismaClient({
  log: [{ emit: 'event', level: 'query' }],
});

const captured = [];
prisma.$on('query', (e) =&gt; {
  captured.push({ query: e.query, params: e.params });
});

async function main() {
  const byRoom = await prisma.booking.findMany({
    where: { roomId: 7 },
    take: 5,
  });
  const byEmail = await prisma.booking.findMany({
    where: { bookedBy: { contains: 'cuong' } },
    take: 5,
  });

  console.log('So ket qua byRoom:', byRoom.length, '| byEmail:', byEmail.length);
  for (const c of captured) {
    console.log('SQL   :', c.query);
    console.log('PARAMS:', c.params);
  }

  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const p1 = await client.query(
      'EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT "id", "room_id", "booked_by", "purpose", "starts_at" FROM "public"."bookings" WHERE "room_id" = 7;'
    );
    console.log('&#92;n--- EXPLAIN ANALYZE: WHERE room_id = 7 ---');
    for (const r of p1.rows) console.log(r['QUERY PLAN']);

    const p2 = await client.query(
      &#96;EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT "id", "room_id", "booked_by" FROM "public"."bookings" WHERE "booked_by"::text LIKE '%cuong%';&#96;
    );
    console.log('&#92;n--- EXPLAIN ANALYZE: WHERE booked_by::text LIKE &#92;'%cuong%&#92;' ---');
    for (const r of p2.rows) console.log(r['QUERY PLAN']);
  } finally {
    await client.end();
  }
}

main()
  .catch((err) =&gt; {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() =&gt; prisma.$disconnect());</code></pre>

<p><strong>4. Output kiểm chứng then chốt khi chạy trọn bộ lời giải:</strong></p>
<div class="out">Tong so cau SQL (ban include): 2
SQL #2: SELECT "public"."lab_rooms"."id", "public"."lab_rooms"."name", "public"."lab_rooms"."building", "public"."lab_rooms"."floor", "public"."lab_rooms"."capacity", "public"."lab_rooms"."created_at" FROM "public"."lab_rooms" WHERE "public"."lab_rooms"."id" IN ($1,$2,$3,$4,$5) OFFSET $6
Database schema is up to date!
-- This is an empty migration.
ALTER TABLE "lab_rooms" DROP COLUMN "notes";</div>

<p><strong>Giải thích VÌ SAO chọn từng quyết định:</strong></p>
<ul>
<li><strong><code>relationMode = "foreignKeys"</code>:</strong> giữ ràng buộc toàn vẹn tham chiếu ngay trong tầng PostgreSQL để không script SQL tay hay lỗi ứng dụng nào chèn được hàng mồ côi, đồng thời tránh các câu <code>SELECT</code> kiểm trước tốn kém mà chế độ mô phỏng phát sinh.</li>
<li><strong><code>output = "../generated/prisma"</code>:</strong> theo đúng khuyến nghị của Prisma 6, giúp bạn mở soi trực tiếp tệp kiểu và nhị phân engine, đồng thời buộc quy trình build phải chạy <code>prisma generate</code> tường minh thay vì phó mặc cho móc <code>postinstall</code> dễ bỏ sót.</li>
<li><strong><code>include: { room: true }</code>:</strong> tận dụng cơ chế gom lô (dataloader batching) có sẵn của Prisma (<code>WHERE id IN (...)</code>), giảm 21 lượt đi về xuống còn 2 câu SQL mà không phải tự viết tay bộ ghép hàng phẳng thành đối tượng.</li>
<li><strong><code>@@index([roomId])</code>:</strong> PostgreSQL không bao giờ tự đánh chỉ mục cho khoá ngoại; một dòng duy nhất này biến cú quét tuần tự 5.000 hàng thành <code>Bitmap Index Scan</code> đi thẳng vào đúng phòng cần tìm.</li>
<li><strong>Migration SQL viết tay 3 bước:</strong> bảo toàn 100% dữ liệu đang chạy trong khi vẫn siết chặt được <code>NOT NULL</code> và <code>UNIQUE</code>, đồng thời lưu vết rõ ràng, review được trên Pull Request và ghi lại trong <code>_prisma_migrations</code>.</li>
</ul>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Làm xong sớm và muốn đào sâu hơn nữa vào kiến thức Chương 1?</p>
<ol>
<li><strong>Đo tận tay xem quan hệ làm phình <code>index.d.ts</code> nhanh hơn cột thường cỡ nào (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-2-generate-viet-gi">Bài 1.2</a>):</strong> Đo dung lượng byte hiện tại của <code>generated/prisma/index.d.ts</code> bằng <code>wc -c generated/prisma/index.d.ts</code> (sau khi đã chạy <code>npx prisma generate</code> ở cuối Bước 5D — trên máy soạn: <strong>135.389 byte</strong> ở Nhiệm vụ 2 khi chưa có <code>roomCode</code>, tăng lên <strong>136.471 byte</strong> sau khi Nhiệm vụ 5 thêm <code>roomCode</code> và sinh lại mã — chỉ thêm 1.082 byte cho 1 cột thường!). Thử thêm 3 trường vô hướng nữa vào <code>LabRoom</code>, chạy <code>prisma generate</code> rồi đo độ tăng — rất nhỏ. Sau đó thêm model thứ 3 là <code>Equipment</code> có quan hệ 1–nhiều với <code>LabRoom</code>, sinh lại mã rồi so sánh độ phình. <strong>Đạt khi:</strong> bạn ghi được 3 con số byte chứng minh thêm 1 quan hệ làm <code>index.d.ts</code> phình lớn hơn hẳn thêm 3 cột thường.</li>
<li><strong>Mô hình hoá kế thừa một bảng (single-table inheritance) cho tài sản LabFlow (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-1-lech-tro-khang">Bài 1.1</a>):</strong> LabFlow cho mượn hai loại tài sản: <code>HARDWARE_KIT</code> (bộ phần cứng — cần <code>serialNumber</code>) và <code>SOFTWARE_LICENSE</code> (giấy phép phần mềm — cần <code>seatCount</code>). Hãy khai báo một bảng chung <code>LabAsset</code> kèm <code>enum AssetType</code> và các cột riêng cho phép <code>null</code>, chạy <code>prisma validate</code>, rồi viết 3 dòng ghi chú chỉ ra luật nghiệp vụ nào PostgreSQL không còn tự kiểm được nữa (và tầng dịch vụ Express phải tự kiểm). <strong>Đạt khi:</strong> <code>npx prisma validate</code> báo xanh và ghi chú của bạn phân tích đúng đánh đổi giữa 1 bảng chung so với mỗi loại 1 bảng.</li>
<li><strong>Cấu hình <code>directUrl</code> và <code>shadowDatabaseUrl</code> cho CSDL thuê (<a href="/courses/prisma-orm/learn?lessonSlug=pr-1-4-datasource-generator">Bài 1.4</a>):</strong> Bổ sung <code>directUrl = env("DIRECT_URL")</code> và <code>shadowDatabaseUrl = env("SHADOW_DATABASE_URL")</code> vào khối <code>datasource db</code>, chạy <code>prisma validate</code>, rồi viết 3 câu giải thích vì sao chạy <code>migrate deploy</code> qua PgBouncer ở chế độ transaction bị lỗi nếu thiếu <code>directUrl</code>. <strong>Đạt khi:</strong> <code>npx prisma validate</code> báo xanh và lời giải thích phân biệt đúng kết nối app qua pool (<code>url</code>) với kết nối CLI chạy DDL theo phiên (<code>directUrl</code>).</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này ứng với việc gì khi đi làm:</strong> Trong tuần đầu đi thực tập OJT (ví dụ ở FPT Software) hoặc khi vào đồ án nhóm, bạn hiếm khi được viết CSDL từ trang giấy trắng — bạn sẽ nhận lại bảng có sẵn, đọc cấu hình ORM người trước để lại, sửa API chậm do N+1 mà QA vừa báo, và viết migration an toàn trên bảng đã có dữ liệu thật. Cả 6 nhiệm vụ trong lab này đều là những ticket thực tế ngoài công ty.</p>
<p><strong>Ba câu phỏng vấn backend hay gặp (kèm câu trả lời mẫu ngắn):</strong></p>
<ul>
<li><strong>Câu 1: "Prisma khác gì Hibernate/JPA hay TypeORM ở khoản bản sắc đối tượng (identity) và lazy loading?"</strong><br>
<em>Trả lời mẫu:</em> Prisma cố ý bỏ hẳn identity map, change tracking và lazy loading. Mỗi truy vấn trả về đối tượng JavaScript thuần (<code>a === b</code> là <code>false</code>), chỉ ghi xuống CSDL khi bạn gọi tường minh phương thức ghi, và quan hệ chưa <code>include</code> sẽ là <code>undefined</code> thay vì âm thầm bắn N+1 câu SQL ẩn trong vòng lặp.</li>
<li><strong>Câu 2: "Khi nào dùng <code>prisma db push</code>, khi nào dùng <code>prisma migrate dev</code>, khi nào dùng <code>prisma migrate deploy</code>?"</strong><br>
<em>Trả lời mẫu:</em> <code>db push</code> chỉ dùng khi làm nguyên mẫu một mình hoặc dựng CSDL test tạm trong CI vì nó không tạo lịch sử migration và hay đòi <code>--force-reset</code>. <code>migrate dev</code> dùng ở máy phát triển để so với shadow database và sinh tệp migration. <code>migrate deploy</code> là lệnh duy nhất chạy trên staging/production — chỉ áp các migration chưa chạy, không cần shadow database và không bao giờ reset dữ liệu.</li>
<li><strong>Câu 3: "Vì sao build Docker ở máy xanh lét nhưng đẩy ảnh nền Alpine lên server thì backend dùng Prisma lại crash 502?"</strong><br>
<em>Trả lời mẫu:</em> Query engine mặc định của Prisma là thư viện Rust native (Node-API) biên dịch cứng theo hệ điều hành và thư viện C (<code>glibc</code> khác với <code>musl</code>). Nếu sinh mã trên macOS hoặc Debian (glibc) rồi chạy trong Alpine (musl) mà thiếu <code>"linux-musl-openssl-3.0.x"</code> trong <code>binaryTargets</code> (hoặc không sinh mã ngay trên nền đích), engine không nạp được và container sẽ restart liên tục.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Impedance mismatch (lệch trở kháng)</span><span class="v">Sự khác biệt cấu trúc giữa hàng bảng phẳng trong SQL và đối tượng lồng nhau trong bộ nhớ (bản sắc, độ hạt, liên kết, kế thừa).</span></div>
<div class="kv"><span class="k">N+1 query problem (lỗi truy vấn N+1)</span><span class="v">Bắn 1 câu lấy N hàng cha rồi lặp N câu lẻ để lấy dữ liệu con — sửa bằng <code>include</code> để Prisma gom lô bằng <code>IN (...)</code>.</span></div>
<div class="kv"><span class="k">Delegate (đối tượng đại diện model)</span><span class="v">Thuộc tính tương ứng từng model trên <code>PrismaClient</code> (vd <code>prisma.labRoom</code>), được dựng động lúc chạy bằng Proxy từ lược đồ nhúng.</span></div>
<div class="kv"><span class="k">Query Engine (Node-API)</span><span class="v">Thư viện Rust native (<code>libquery_engine-*.node</code>) kiểm truy vấn, sinh SQL tham số hoá và giữ connection pool mặc định.</span></div>
<div class="kv"><span class="k">relationMode (chế độ quan hệ)</span><span class="v">Thiết lập của <code>datasource</code> chọn khoá ngoại SQL thật (<code>"foreignKeys"</code>, mặc định) hay mô phỏng ở tầng engine (<code>"prisma"</code>).</span></div>
<div class="kv"><span class="k">Schema drift (trôi dạt lược đồ)</span><span class="v">Mọi sai lệch giữa cấu trúc CSDL đang sống với <code>schema.prisma</code> / lịch sử migration — phát hiện an toàn bằng <code>migrate diff</code>.</span></div>
<div class="kv"><span class="k">Introspection / db pull (nội soi CSDL)</span><span class="v">Đọc bảng, cột, chỉ mục và khoá ngoại từ CSDL có sẵn để sinh hoặc cập nhật <code>schema.prisma</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Prisma đổi "phép màu" (không identity map, không change tracking, không lazy loading) lấy tính dễ đoán: mọi câu SQL trong log đều tương ứng trực tiếp với một lời gọi trong mã của bạn.</li>
<li><code>prisma generate</code> sinh ra tệp kiểu TypeScript nặng ký (<code>index.d.ts</code>), lớp chạy Proxy mỏng dính có nhúng lược đồ (<code>index.js</code>), và nhị phân engine gắn chặt nền tảng — luôn chạy lại sau mỗi lần đổi lược đồ và khớp <code>binaryTargets</code> với libc của ảnh Docker.</li>
<li>Giữ nguyên <code>relationMode = "foreignKeys"</code> trên PostgreSQL để chính CSDL chặn hàng mồ côi, và tự thêm <code>@@index</code> cho khoá ngoại vì PostgreSQL không bao giờ tạo tự động.</li>
<li>Biến cặp <code>$on('query')</code> + <code>EXPLAIN ANALYZE</code> thành phản xạ chẩn đoán hiệu năng: xem đúng SQL Prisma gửi trước, rồi kiểm chứng xem PostgreSQL dùng chỉ mục hay phải <code>Seq Scan</code>.</li>
<li>Tuyệt đối không dùng <code>db push --force-reset</code> trên dữ liệu thật; thêm cột bắt buộc lên bảng đã có hàng bằng migration SQL 3 bước (cho NULL → đổ dữ liệu → siết <code>NOT NULL</code> + <code>UNIQUE</code>), đẩy lên production bằng <code>migrate deploy</code>, và soát trôi dạt bằng <code>migrate status</code> cùng <code>migrate diff</code>.</li>
</ul>

<a class="link-card" href="https://www.prisma.io/docs/orm/reference/prisma-schema-reference" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Prisma Schema Reference</span><span class="lc-sub">Tài liệu chính thức tra cứu mọi tuỳ chọn của datasource, generator, relationMode, binaryTargets và @map/@@map.</span></span>
</a>
<a class="link-card" href="https://www.prisma.io/docs/orm/prisma-migrate" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Prisma Migrate</span><span class="lc-sub">Giải thích rõ vai trò của db push, migrate dev, migrate deploy, migrate status và migrate diff giữa dev và production.</span></span>
</a>
<a class="link-card" href="https://www.prisma.io/docs/orm/prisma-client/queries/relation-queries" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Prisma Relation Queries</span><span class="lc-sub">Cách include và select nạp dữ liệu quan hệ gọn gàng mà không rơi vào vòng lặp N+1.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/16/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL 16</span><span class="lc-sub">Tài liệu chính thức về EXPLAIN ANALYZE, ràng buộc khoá ngoại (FOREIGN KEY) và chỉ mục B-tree.</span></span>
</a>
</div>
`,
};
