/**
 * nst-06-7 — NestJS · Chapter 6 · Lesson 6.7 "Milestone 6: a real database for your project" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (NestJS 6.7 — Milestone 6: your project remembers).
 * Mã & output terminal lấy từ bài web (chạy thật trên PostgreSQL + Prisma 7.10.1 + Vitest 4.1.12).
 */
import {
  lamDeck, ts, sql, term, bang, two, box, steps, icards, iconSvg, layers, flow, vsd, c,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-06-7',
  code: 'NEST 6.7',
  title: 'Milestone 6: a real database for your project',
  sub: 'PostgreSQL · Prisma 7 · EXCLUDE constraints · error translation · real DB tests',
};

/* SVG #1 — Slide 3: Sticky notes in RAM vs bound ledger in PostgreSQL. */
const stickyVsLedger = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs><marker id="m6-a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <g>
    <rect x="8" y="8" width="516" height="254" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="266" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Milestone 5: Sticky notes in RAM</text>
    <rect x="28" y="62" width="228" height="82" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
    <text x="142" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">rooms[], bookings[]</text>
    <text x="142" y="124" text-anchor="middle" font-size="16" fill="#666">arrays live only in RAM</text>
    <rect x="276" y="62" width="228" height="82" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
    <text x="390" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">2 clerks check at once</text>
    <text x="390" y="124" text-anchor="middle" font-size="16" fill="#666">both book the same slot</text>
    <rect x="28" y="162" width="476" height="82" rx="10" fill="#fde2e0"/>
    <text x="266" y="196" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Process restarts → all bookings vanish</text>
    <text x="266" y="226" text-anchor="middle" font-size="17" fill="#555">Concurrent rush → room double-booked</text>
  </g>
  <line x1="532" y1="135" x2="574" y2="135" stroke="#b85a2b" stroke-width="4" marker-end="url(#m6-a1)"/>
  <g>
    <rect x="586" y="8" width="516" height="254" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="844" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Milestone 6: Bound ledger in PostgreSQL</text>
    <rect x="606" y="62" width="228" height="82" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="720" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Tables on disk</text>
    <text x="720" y="124" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">rooms · bookings</text>
    <rect x="854" y="62" width="228" height="82" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="968" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">DB EXCLUDE guard</text>
    <text x="968" y="124" text-anchor="middle" font-size="16" fill="#555">1 wins · 29 get 409</text>
    <rect x="606" y="162" width="476" height="82" rx="10" fill="#dff2e6"/>
    <text x="844" y="196" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Process restarts → every booking stays</text>
    <text x="844" y="226" text-anchor="middle" font-size="17" fill="#444">30 concurrent requests → 1 × 201, 29 × 409</text>
  </g>
</svg>`;

/* SVG #3 — Slide 7: Half-open [) time ranges & partial EXCLUDE WHERE clause. */
const rangeTimeline = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <g stroke="#d8d8d8" stroke-width="1.5" stroke-dasharray="4 4">
    <line x1="120" y1="24" x2="120" y2="210"/><line x1="270" y1="24" x2="270" y2="210"/>
    <line x1="420" y1="24" x2="420" y2="210"/><line x1="570" y1="24" x2="570" y2="210"/>
    <line x1="720" y1="24" x2="720" y2="210"/>
  </g>
  <g font-size="16" fill="#666" text-anchor="middle" font-family="Menlo,monospace">
    <text x="120" y="17">07:00</text><text x="270" y="17">08:00</text>
    <text x="420" y="17">09:00</text><text x="570" y="17">10:00</text><text x="720" y="17">11:00</text>
  </g>
  <!-- Row 1: touching -->
  <text x="10" y="55" font-size="17" font-weight="700" fill="#333">Touching</text>
  <rect x="195" y="32" width="219" height="36" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="304" y="56" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">[07:30, 09:00)</text>
  <rect x="426" y="32" width="219" height="36" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="535" y="56" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">[09:00, 10:30)</text>
  <circle cx="195" cy="50" r="5" fill="#336791"/><circle cx="414" cy="50" r="5" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <circle cx="426" cy="50" r="5" fill="#2f7d4f"/><circle cx="645" cy="50" r="5" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="752" y="48" font-size="18" font-weight="800" fill="#1f6b40">✓ Allowed</text>
  <text x="752" y="70" font-size="16" fill="#555">half-open '[)' never touches</text>
  <!-- Row 2: overlapping -->
  <text x="10" y="111" font-size="17" font-weight="700" fill="#333">Overlap</text>
  <rect x="195" y="88" width="300" height="36" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="345" y="88" width="300" height="36" rx="6" fill="#fdf0ee" fill-opacity=".85" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="345" y="88" width="150" height="36" fill="#c0392b" fill-opacity=".24"/>
  <text x="270" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">07:30–09:30</text>
  <text x="570" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">08:30–10:30</text>
  <text x="752" y="104" font-size="18" font-weight="800" fill="#c0392b">✗ SQLSTATE 23P01</text>
  <text x="752" y="126" font-size="16" fill="#555">blocked by GiST EXCLUDE</text>
  <!-- Row 3: rejected (same time slot rebooked) -->
  <text x="10" y="179" font-size="17" font-weight="700" fill="#333">Rejected</text>
  <rect x="195" y="142" width="300" height="28" rx="6" fill="#f5f5f5" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="345" y="162" text-anchor="middle" font-size="16" fill="#777">REJECTED · 07:30–09:30</text>
  <rect x="195" y="176" width="300" height="28" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="345" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">new PENDING · same slot OK</text>
  <text x="752" y="168" font-size="18" font-weight="800" fill="#b85a2b">✓ Ignored by index</text>
  <text x="752" y="192" font-size="16" fill="#555" font-family="Menlo,monospace">WHERE status &lt;&gt; 'REJECTED'</text>
</svg>`;

/* SVG #5 — Slide 13: Timestamp representation contract change. */
const timestampContract = () => `<svg viewBox="0 0 1110 246" width="1110" height="246" font-family="Arial">
  <defs><marker id="m6-a5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="42" width="335" height="162" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="177" y="78" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Client POSTs</text>
  <rect x="28" y="96" width="299" height="48" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="177" y="126" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">2027-01-06T07:30:00+07:00</text>
  <text x="177" y="176" text-anchor="middle" font-size="17" fill="#555">07:30 Vietnam time (UTC+7)</text>

  <path d="M348,100 L422,64" stroke="#b85a2b" stroke-width="3" marker-end="url(#m6-a5)"/>
  <path d="M348,146 L422,182" stroke="#b85a2b" stroke-width="3" marker-end="url(#m6-a5)"/>

  <rect x="430" y="12" width="670" height="102" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="454" y="46" font-size="19" font-weight="800" fill="#b85a2b">Milestone 4–5 (in-memory string)</text>
  <text x="454" y="84" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">"2027-01-06T07:30:00+07:00"</text>
  <text x="805" y="84" font-size="17" fill="#666">echoes raw input string</text>

  <rect x="430" y="132" width="670" height="102" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="454" y="166" font-size="19" font-weight="800" fill="#1f6b40">Milestone 6 (PostgreSQL timestamptz → Date.toJSON)</text>
  <text x="454" y="204" font-size="18" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">"2027-01-06T00:30:00.000Z"</text>
  <text x="805" y="204" font-size="17" fill="#1f6b40" font-weight="700">same instant, UTC string</text>
</svg>`;

const icDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>', '#336791');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icAlert = iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#e08a1e');
const icCheck = iconSvg('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>', '#b85a2b');
const icPlus = iconSvg('<circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>', '#2f7d4f', 36);
const icEdit = iconSvg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>', '#e08a1e', 36);
const icLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#336791', 36);

export const slides = lamDeck({ chuong: 'Chapter 6 — Databases in Nest', bai: '6.7' }, [
  {
    cover: true,
    t: 'Milestone 6:<br>a real database<br>for your project',
    sub: 'Move lab-booking onto PostgreSQL + Prisma 7,<br>guard concurrency in SQL, and keep every test green.',
  },

  {
    t: 'What you will build in Milestone 6',
    body: `
<p style="margin:0">After Milestone 5, <b>lab-booking</b> has validated config and JSON logs — but forgets everything on restart and double-books under load. Milestone 6 fixes both:</p>
${icards([
  [icDb, 'PostgreSQL + Prisma 7', 'Replace in-memory arrays with <b>rooms</b> and <b>bookings</b> tables, committed migrations, and an idempotent seed.'],
  [icShield, 'DB-enforced concurrency', 'Move the overlap rule into a PostgreSQL <b>EXCLUDE</b> constraint so concurrent requests cannot double-book.'],
  [icAlert, 'Clean error translation', 'Map Prisma/PG errors (<code class="i">P2002</code>, <code class="i">P2003</code>, <code class="i">23P01</code>) to stable domain codes — <code class="i">ProblemFilter</code> stays untouched.'],
  [icCheck, 'Real-database tests', 'Run Vitest on a separate <code class="i">DATABASE_URL_TEST</code> with automatic migrations and a 30-request concurrency test.'],
], 2, { fs: 19 })}
${box('Apply to your own project', 'Swap your arrays for tables, and find the <b>one rule in your domain</b> that concurrent requests can break.', 'lam')}`,
  },

  {
    t: 'Everyday analogy: sticky notes vs a ledger',
    body: `
${stickyVsLedger()}
<p style="font-size:23px;margin:0">In-memory arrays are <b>sticky notes on a desk</b>: one restart wipes them out, and two clerks checking the same sheet at the same instant both approve the same room.</p>
${two(
  box('Durability', 'PostgreSQL writes rows to disk — stopping and starting the Nest process leaves bookings intact.', 'xanh'),
  box('Concurrency', 'A database constraint checks and inserts <b>atomically</b> — no race gap between read and write.', 'lam'),
)}`,
  },

  {
    t: 'What changes from Milestone 5 to 6',
    body: `
${term(`$ diff -r moc5/src moc6/src --brief   (bỏ src/generated)
Files moc5/src/app.module.ts and moc6/src/app.module.ts differ
Files moc5/src/bookings/bookings.service.ts and moc6/src/bookings/bookings.service.ts differ
Files moc5/src/common/moc4.e2e.spec.ts and moc6/src/common/moc4.e2e.spec.ts differ
Only in moc6/src/common: moc6.e2e.spec.ts
Files moc5/src/config/env.schema.ts and moc6/src/config/env.schema.ts differ
Only in moc6/src: prisma
Files moc5/src/rooms/rooms.service.ts and moc6/src/rooms/rooms.service.ts differ
Only in moc6/src: seed.ts   …   Only in moc6/src: test
$ thêm: prisma/schema.prisma, 2 migration, prisma.config.ts, .env (DATABASE_URL)`, { sm: true, hl: [5, 7, 9, 10] })}
${icards([
  [icPlus, 'Added', '<b>src/prisma</b>, <b>src/seed.ts</b>, <b>src/test</b>, <b>moc6.e2e.spec.ts</b>, Prisma schema, 2 migrations, <code class="i">prisma.config.ts</code>.'],
  [icEdit, 'Updated', 'Services query Prisma; controllers <code class="i">await</code> promises; <code class="i">EnvSchema</code> validates <code class="i">DATABASE_URL</code> &amp; <code class="i">DB_POOL</code>.'],
  [icLock, 'Untouched', '<b>ProblemFilter</b> (M3), <b>ApiKeyGuard</b>, <b>pino-http</b> logs, and DTO validation rules stay exactly as before.'],
], 3, { fs: 18 })}`,
  },

  {
    t: 'Architecture: where every piece fits',
    body: `
${layers([
  { t: 'Controllers & DTOs', s: 'HTTP, validation, ApiKeyGuard', mau: '#336791', ben: 'ProblemFilter stays untouched' },
  { t: 'Domain Services', s: 'RoomsService · BookingsService', mau: '#e08a1e', ben: 'Maps P2002 / P2003 / 23P01 → 409' },
  { t: 'PrismaService', s: '1 client + PrismaPg pool', mau: '#b85a2b', ben: 'URL & DB_POOL from ConfigService' },
  { t: 'PostgreSQL', s: 'rooms · bookings · EXCLUDE · CHECK', mau: '#2f7d4f', ben: 'Sole concurrency guard & storage' },
], { bh: 66, gap: 28, fs: 21, mui: ['calls async method', 'queries via adapter-pg', 'SQL over connection pool'] })}
${box('Clean boundary', 'Controllers and <code class="i">ProblemFilter</code> (Milestone 3) never learn a table name or ORM error code — services translate database failures into stable domain errors.', 'xanh')}`,
  },

  {
    t: 'The Prisma schema: Room & Booking',
    body: `
${two(
  ts(`generator client {
  provider     = "prisma-client"
  output       = "../src/generated/prisma"
  moduleFormat = "esm"
}
datasource db { provider = "postgresql" }
model Room {
  id       Int    @id @default(autoincrement())
  code     String @unique @db.VarChar(6)
  building String @db.VarChar(10)
  capacity Int
  bookings Booking[]
  @@map("rooms")
}`, { sm: true, hl: [4, 9, 13] }),
  ts(`model Booking {
  id        Int    @id @default(autoincrement())
  roomId    Int    @map("room_id")
  room      Room   @relation(fields: [roomId],
            references: [id], onDelete: Restrict)
  studentId String @map("student_id") @db.VarChar(20)
  start     DateTime @db.Timestamptz(0)
  end       DateTime @db.Timestamptz(0)
  attendees Int    // + note?, createdBy
  status    String @default("PENDING") @db.VarChar(10)
  version   Int    @default(1)
  createdAt DateTime @default(now()) @db.Timestamptz(3)
  @@index([roomId, start])  @@map("bookings")
}`, { sm: true, hl: [5, 7, 8, 13] }),
)}
${box('Design choices', '<code class="i">@@map</code>/<code class="i">@map</code> give PostgreSQL <b>snake_case</b> while TypeScript stays <b>camelCase</b>. <code class="i">VarChar(6)</code> mirrors the DTO rule (<code class="i">AL-201</code>); <code class="i">onDelete: Restrict</code> blocks deleting a room that still has bookings.', 'lam')}`,
  },

  {
    t: 'Hand-written SQL: rules Prisma cannot say',
    body: `
${sql(`CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "bookings" ADD CONSTRAINT "bookings_khong_trung"
  EXCLUDE USING gist (room_id WITH =, tstzrange("start", "end", '[)') WITH &&)
  WHERE (status <> 'REJECTED');

ALTER TABLE "bookings" ADD CONSTRAINT "bookings_start_truoc_end" CHECK ("start" < "end");
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_attendees_duong" CHECK (attendees > 0);`, { sm: true, hl: [4, 5] })}
${rangeTimeline()}
<p style="font-size:20px;margin:0">Prisma Schema cannot declare <b>EXCLUDE</b> or <b>CHECK</b> — write them in a second SQL migration so PostgreSQL enforces them for every client.</p>`,
  },

  {
    t: 'Migrations & the real seed trap',
    body: `
${term(`$ npx prisma migrate dev --name init
Applying migration \`20261123235019_init\`
$ npx prisma migrate dev            # áp migration viết tay
Applying migration \`20261123235029_khong_dat_trung\`
$ npx prisma generate && npx prisma db seed
✔ Generated Prisma Client (7.10.1) to ./src/generated/prisma
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../src/generated/prisma/enums.js'
…
$ sửa: seed vào src/seed.ts, prisma.config.ts → seed: "node dist/seed.js"
$ npx nest build && npx prisma db seed
seed: phòng = 3
$ npx prisma db seed     # chạy lần hai   →   seed: phòng = 3`, { sm: true, hl: [7, 11, 12] })}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Run <code class="i">prisma/seed.ts</code> via Node strip-types</b></p>
<p style="font-size:18px;margin:6px 0 0">Prisma 7's ESM client imports <code class="i">enums.js</code> — which exists only after compilation → <span class="do">ERR_MODULE_NOT_FOUND</span>.</p>`,
  `<p style="font-size:19px;margin:0"><b>Move to <code class="i">src/seed.ts</code>, run <code class="i">node dist/seed.js</code></b></p>
${ts(`for (const p of PHONG)
  await db.room.upsert({
    where: { code: p.code }, update: p, create: p,
  });`, { sm: true })}`,
  '✗ Trap hit in real run',
  '✓ Compiled & idempotent (upsert)',
)}`,
  },

  {
    t: 'One PrismaService wired from validated config',
    body: `
${ts(`@Injectable()
export class PrismaService extends PrismaClient
  implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger(PrismaService.name);
  constructor(c: ConfigService<Env, true>) {
    super({ adapter: new PrismaPg({
      connectionString: c.get('DATABASE_URL', { infer: true }),
      max: c.get('DB_POOL', { infer: true }),
    }) });
  }
  async onModuleInit() { await this.$queryRaw\`SELECT 1\`; this.log.log('PostgreSQL sẵn sàng'); }
  async onModuleDestroy() { await this.$disconnect(); }
}`, { sm: true, hl: [6, 7, 8, 11] })}
${two(
  box('Validated config & fail-fast', '<code class="i">DATABASE_URL</code> and <code class="i">DB_POOL</code> come from Milestone 5\'s <code class="i">EnvSchema</code>. Running <code class="i">SELECT 1</code> in <code class="i">onModuleInit</code> stops the app from booting against a dead DB.', 'xanh'),
  box('Exactly one PrismaService', 'One client = one connection pool. Verify with:<br><code class="i">grep -rn "providers:.*PrismaService" src</code><br>→ must print <b>one line</b> (<code class="i">prisma.module.ts</code>).', 'lam'),
)}`,
  },

  {
    t: 'Translating database errors into domain codes',
    body: `
${flow([
  { t: 'PostgreSQL', s: '23P01 · unique · FK', mau: '#2f7d4f' },
  { t: 'Prisma 7', s: 'P2002 · P2025 · P2003', mau: '#336791' },
  { t: 'Service', s: 'db-errors.ts → throw', mau: '#e08a1e' },
  { t: 'ProblemFilter', s: '409/404 problem+json', mau: '#b85a2b' },
], { h: 132, fs: 21 })}
${bang(
  ['DB / Prisma code', 'When it happens', 'HTTP', 'Domain errorCode'],
  [
    [c('P2002'), 'Duplicate <code class="i">Room.code</code> unique constraint', '<b>409</b>', c('ROOM_CODE_TAKEN')],
    [c('P2025'), 'Update or delete on missing room id', '<b>404</b>', 'returns <code class="i">null</code> / <code class="i">false</code>'],
    [c('P2003'), 'Delete room that still has bookings (FK)', '<b>409</b>', c('ROOM_HAS_BOOKINGS')],
    [c('23P01'), 'Overlapping slot hits <code class="i">EXCLUDE</code> constraint', '<b>409</b>', c('BOOKING_CONFLICT')],
  ],
  { crit: true, co: 20, hl: [3] },
)}
${box('Never leak internals', 'No response ever exposes a Prisma code, SQLSTATE, or table name — clients depend only on your domain <code class="i">errorCode</code>.', 'xanh')}`,
  },

  {
    t: 'RoomsService & db-errors.ts in code',
    body: `
${ts(`// src/prisma/db-errors.ts — read PG SQLSTATE behind Prisma 7 adapter-pg
export const maPg = (e: unknown): string | undefined =>
  (e as any)?.meta?.driverAdapterError?.cause?.originalCode ?? (e as any)?.cause?.originalCode;
export const laPrisma = (e: unknown, code: string) =>
  e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;`, { sm: true, hl: [3] })}
${ts(`// src/rooms/rooms.service.ts (excerpt)
const trungMa = (e: unknown, code?: string) => {
  if (laPrisma(e, 'P2002')) throw new ConflictException('…', { errorCode: 'ROOM_CODE_TAKEN' }); throw e; };
async update(id: number, dto: UpdateRoomDto) {
  const data = { code: dto.code, building: dto.building, capacity: dto.capacity };
  try { return await this.db.room.update({ where: { id }, data }); }
  catch (e) { if (laPrisma(e, 'P2025')) return null; return trungMa(e, dto.code); } }
async remove(id: number): Promise<boolean> {
  try { await this.db.room.delete({ where: { id } }); return true; }
  catch (e) { if (laPrisma(e, 'P2025')) return false;
  if (laPrisma(e, 'P2003')) throw new ConflictException('…', { errorCode: 'ROOM_HAS_BOOKINGS' }); throw e; } }`, { sm: true, hl: [3, 5, 7, 11] })}
${box('Explicit mapping', 'Passing only <code class="i">{ code, building, capacity }</code> lets Prisma skip <code class="i">undefined</code> and blocks mass assignment.', 'lam')}`,
  },

  {
    t: 'BookingsService: input checks vs DB guard',
    body: `
${ts(`async create(b: CreateBookingDto, createdBy = 'unknown') {
  const room = await this.db.room.findUnique({ where: { id: b.roomId } });
  if (!room) throw new NotFoundException(\`không có phòng \${b.roomId}\`, { errorCode: 'ROOM_NOT_FOUND' });
  const s = new Date(b.start), e = new Date(b.end);
  if (!(s < e)) throw new BadRequestException('start phải trước end');
  if (s <= this.clock.now()) throw new BadRequestException('…', { errorCode: 'BOOKING_IN_PAST' });
  if (b.attendees > room.capacity) throw new BadRequestException(\`phòng \${room.code} chỉ chứa ...\`);
  try {
    return await this.db.booking.create({ data: { roomId: b.roomId, studentId: b.studentId,
      start: s, end: e, attendees: b.attendees, note: b.note, createdBy } });
  } catch (err) {
    if (maPg(err) === '23P01')
      throw new ConflictException('khung giờ đã có người đặt', { errorCode: 'BOOKING_CONFLICT' });
    throw err; } }`, { sm: true, hl: [9, 12, 13] })}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Check overlap with <code class="i">findFirst</code> then <code class="i">create</code></b> — two concurrent requests both see no conflict and both insert.</p>`,
  `<p style="font-size:19px;margin:0"><b>Keep input checks in TS; let <code class="i">EXCLUDE</code> guard overlaps</b> — catch SQLSTATE <code class="i">23P01</code> → <code class="i">409 BOOKING_CONFLICT</code>.</p>`,
  '✗ Race condition (check-then-act)',
  '✓ Atomic DB guard',
)}`,
  },

  {
    t: 'One visible contract change: timestamps',
    body: `
${timestampContract()}
<p style="font-size:21px;margin:0">Milestone 4's e2e test expected <code class="i">"2027-01-06T07:30:00+07:00"</code>. PostgreSQL stores an instant in <code class="i">timestamptz</code> and JSON returns UTC <code class="i">Z</code> — the <b>exact same moment</b>, a different string.</p>
${two(
  box('Why clients can break', 'Any client comparing timestamps as raw strings (<code class="i">===</code>) fails. In <code class="i">moc4.e2e.spec.ts</code>, we updated the assertion deliberately with a comment.', 'do2'),
  box('Production rule', 'Decide this change <b>consciously</b>, document it in your API spec, and on a public API treat it as a breaking-change policy question (API Design 4.1).', 'xanh'),
)}`,
  },

  {
    t: 'Testing on a real DB: isolated & repeatable',
    body: `
${flow([
  { t: 'Test DB env', s: 'DATABASE_URL_TEST', mau: '#c0392b' },
  { t: 'globalSetup', s: 'prisma migrate deploy', mau: '#336791' },
  { t: 'db-reset.ts', s: 'TRUNCATE + 2 rooms', mau: '#e08a1e' },
  { t: 'Sequential run', s: 'fileParallelism: false', mau: '#2f7d4f' },
], { h: 126, fs: 21 })}
${two(
  ts(`// vitest.config.ts (excerpt)
test: {
  env: {
    DATABASE_URL: process.env.DATABASE_URL_TEST ?? '',
    DB_POOL: '10', API_KEYS: 'test-key',
  },
  globalSetup: ['src/test/global-setup.ts'],
  setupFiles: ['src/test/db-reset.ts'],
  fileParallelism: false,
}`, { sm: true, hl: [4, 7, 8, 9] }),
  ts(`// src/test/db-reset.ts
beforeAll(async () => {
  const db = new PrismaClient({ adapter:
    new PrismaPg({ connectionString:
      process.env.DATABASE_URL }) });
  await db.$executeRaw\`TRUNCATE bookings, rooms
    RESTART IDENTITY CASCADE\`;
  await db.room.createMany({ data: [/* 2 rooms */] });
  await db.$disconnect();
});`, { sm: true, hl: [6, 7] }),
)}
${box('Three safety rails', '<b>1)</b> Separate <code class="i">DATABASE_URL_TEST</code> so <code class="i">TRUNCATE</code> never touches dev data. <b>2)</b> <code class="i">globalSetup</code> runs <code class="i">prisma migrate deploy</code> (including hand-written SQL). <b>3)</b> <code class="i">fileParallelism: false</code> prevents files from wiping each other (scale later: 1 DB/schema per worker).', 'lam')}`,
  },

  {
    t: 'Proof under fire: 30 concurrent requests',
    body: `
${ts(`// src/common/moc6.e2e.spec.ts
it('trùng mã phòng ⇒ 409 ROOM_CODE_TAKEN (P2002), không phải 500', async () => {
  const r = await http().post('/rooms').set('x-api-key', K)
    .send({ code: 'AL-201', building: 'Alpha', capacity: 10 }).expect(409);
  expect(r.body.type).toMatch(/ROOM_CODE_TAKEN$/); });
it('30 request HTTP đồng thời cùng khung giờ ⇒ 1 × 201, 29 × 409', async () => {
  const C = { ...B, start: '2027-01-08T07:30:00+07:00', end: '2027-01-08T09:30:00+07:00' };
  const ma = await Promise.all(Array.from({ length: 30 }, () =>
    http().post('/bookings').set('x-api-key', K).send(C).then((r) => r.status)));
  expect(ma.sort()).toEqual([201, ...Array(29).fill(409)]); });`, { sm: true, hl: [8, 9, 10] })}
${term(`$ DATABASE_URL_TEST=postgresql://…/moc6_test npx vitest run
 RUN  v4.1.12 /home/sv/lab-booking
 ✓ src/common/moc6.e2e.spec.ts > … > trùng mã phòng ⇒ 409 ROOM_CODE_TAKEN (P2002), không phải 500
 ✓ src/common/moc6.e2e.spec.ts > … > 30 request HTTP đồng thời cùng khung giờ ⇒ 1 × 201, 29 × 409
 ✓ src/bookings/bookings.service.spec.ts > … > 20 lượt đặt đồng thời ⇒ 1 thành công, 19 BOOKING_CONFLICT
 Test Files  6 passed (6)
      Tests  21 passed (21)`, { sm: true, hl: [4, 5, 7] })}
${box('All earlier tests stay green', 'All <b>16 tests</b> from Milestones 3–5 still pass alongside the new PostgreSQL, FK restrict, and concurrency proofs.', 'xanh')}`,
  },

  {
    t: 'Survives a restart — and the tsbuildinfo trap',
    body: `
${term(`$ POST /bookings AL-201 7:30–9:30 → 201
$ POST lại đúng khung đó → {"status":409,"type":"https://lab-booking.example/errors/BOOKING_CONFLICT",…}
$ (dừng tiến trình, khởi động lại)
$ GET /bookings/room/1 → [{"id":1,"start":"2027-01-05T00:30:00.000Z","status":"PENDING"}]
$ DELETE /rooms/1 → {"status":409,"type":"https://lab-booking.example/errors/ROOM_HAS_BOOKINGS"}`, { sm: true, hl: [3, 4, 5] })}
${vsd(
  `<p style="font-size:20px;margin:0"><code class="i">rm -rf dist && tsc</code></p>
<p style="font-size:19px;margin:8px 0 0"><code class="i">tsconfig.build.tsbuildinfo</code> still says "up to date", so <code class="i">tsc</code> emits <b>nothing</b> → <span class="do">Cannot find module …/dist/main.js</span>.</p>`,
  `<p style="font-size:20px;margin:0"><code class="i">npx nest build</code> (or delete <code class="i">*.tsbuildinfo</code> too)</p>
<p style="font-size:19px;margin:8px 0 0">Cleans incremental build state and emits <code class="i">dist/main.js</code> and <code class="i">dist/seed.js</code> cleanly every time.</p>`,
  '✗ Real build trap hit in xem.sh',
  '✓ Reliable clean build',
)}
${box('End-to-end proof', 'Data survives a full process restart, duplicates stay blocked, and deleting room 1 returns <code class="i">409 ROOM_HAS_BOOKINGS</code>.', 'xanh')}`,
  },

  {
    t: 'Self-assessment rubric & your own project',
    body: `
${bang(
  ['Criterion (Milestone 6 — 10 points)', 'Pts'],
  [
    ['Schema + migrations committed; concurrency-breakable rule enforced in DB + test with <b>≥ 20 concurrent requests</b>', '<b class="lam">3</b>'],
    ['Exactly <b>one PrismaService</b> (<code class="i">grep -rn "providers:.*PrismaService" src</code> → 1 line); URL &amp; pool from validated config', '<b class="lam">2</b>'],
    ['DB errors mapped to stable domain codes (409/404); no ORM or table names leaked in any response', '<b class="lam">2</b>'],
    ['Tests run on a separate <code class="i">DATABASE_URL_TEST</code> migrated automatically; all earlier tests green', '<b class="lam">2</b>'],
    ['Idempotent re-runnable seed; README documents migrate, seed, and test commands', '<b class="lam">1</b>'],
  ],
  { crit: true, co: 19 },
)}
${box('Apply to your own topic', 'Ask yourself: <i>"If 30 users click submit at the exact same millisecond, what invariant could break?"</i> (double booking, oversold seat, duplicate voucher, negative balance) — put <b>that rule</b> into PostgreSQL and prove it with <code class="i">Promise.all</code>.', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
${steps([
  'Why delete the <code class="i">findFirst</code> overlap check once PostgreSQL has the <code class="i">EXCLUDE</code> constraint?',
  'Why did <code class="i">prisma/seed.ts</code> fail with <code class="i">ERR_MODULE_NOT_FOUND … enums.js</code>, and how did <code class="i">src/seed.ts</code> fix it?',
  'Why does <code class="i">vitest.config.ts</code> require both a separate <code class="i">DATABASE_URL_TEST</code> and <code class="i">fileParallelism: false</code>?',
])}
${box('Answers', '<b>1)</b> <code class="i">findFirst</code> + <code class="i">create</code> still races; <code class="i">EXCLUDE</code> is atomic and catching <code class="i">23P01</code> handles conflicts. <b>2)</b> Prisma 7\'s ESM client imports compiled <code class="i">.js</code> files, created by <code class="i">nest build</code>. <b>3)</b> Separate DB protects dev data from <code class="i">TRUNCATE</code>; sequential runs stop files wiping each other.', 'xanh')}`,
  },

  {
    t: 'Summary & what comes next',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>Schema + raw SQL</b>: Prisma models tables; a second migration adds <code class="i">EXCLUDE USING gist</code> and <code class="i">CHECK</code></li>
<li><b>One <code class="i">PrismaService</code></b>: validated <code class="i">DATABASE_URL</code> &amp; <code class="i">DB_POOL</code>, fails fast with <code class="i">SELECT 1</code></li>
<li><b>Clean boundaries</b>: services map <code class="i">P2002</code>/<code class="i">P2025</code>/<code class="i">P2003</code>/<code class="i">23P01</code>; <code class="i">ProblemFilter</code> never sees SQL</li>
<li><b>Real DB tests</b>: isolated <code class="i">DATABASE_URL_TEST</code>, proven with <b>30 concurrent requests</b> and restarts</li>
<li><b>Contract shift</b>: <code class="i">timestamptz</code> returns UTC <code class="i">Z</code> — document and handle consciously</li>
</ul>
${box('Related lessons', 'From <b>NestJS 5.6</b> (Milestone 5) · 100-point rubric in <b>NestJS 0.2</b> · Contract changes in <b>API Design 4.1</b>.', 'lam')}`,
  },
]);
