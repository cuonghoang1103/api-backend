/**
 * nst-01-6 — NestJS · Chapter 1 · Lesson 1.6 "Project milestone 1: skeleton and first resource of your topic"
 * Source: ngu-canh/bai-web.html (ml-en / ml-vi). All code & curl outputs come directly from the lesson.
 */
import {
  lamDeck, ts, sql, term, bang, two, cot, box, steps, icards, iconSvg, hub, layers, flow, vsd, c,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-01-6',
  code: 'NEST 1.6',
  title: 'Milestone 1: skeleton & first resource',
  sub: 'ESM NestJS skeleton · in-memory CRUD · clean layers · curl evidence',
};

/* SVG 1: Everyday analogy — build the house frame & one room before locks (Ch 4) and plumbing (Ch 6). */
const houseSvg = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs><marker id="mH" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="10" width="330" height="245" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="173" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Milestone 1 (Now)</text>
  <g stroke="#b85a2b" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M123,108 L173,68 L223,108"/>
    <rect x="133" y="108" width="80" height="52" fill="#e08a1e" fill-opacity=".18"/>
    <rect x="158" y="128" width="30" height="32" fill="#fff"/>
  </g>
  <text x="173" y="190" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">Frame + 1 working room</text>
  <text x="173" y="216" text-anchor="middle" font-size="17" fill="#555">ESM skeleton + in-memory</text>
  <text x="173" y="239" text-anchor="middle" font-size="17" fill="#555">rooms resource (5 routes)</text>

  <line x1="342" y1="132" x2="384" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mH)"/>

  <rect x="390" y="10" width="330" height="245" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Chapter 4 (Validation)</text>
  <g stroke="#336791" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <rect x="525" y="104" width="60" height="52" rx="8" fill="#336791" fill-opacity=".15"/>
    <path d="M539,104 V88 a16,16 0 0 1 32,0 V104"/>
    <circle cx="555" cy="128" r="5" fill="#336791"/>
  </g>
  <text x="555" y="190" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">Locks &amp; guard rails</text>
  <text x="555" y="216" text-anchor="middle" font-size="17" fill="#555">DTO validation &amp; whitelist</text>
  <text x="555" y="239" text-anchor="middle" font-size="17" fill="#555">closes the PATCH hole</text>

  <line x1="724" y1="132" x2="766" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mH)"/>

  <rect x="772" y="10" width="330" height="245" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="937" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Chapter 6 (Database)</text>
  <g stroke="#2f7d4f" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="937" cy="84" rx="34" ry="12" fill="#2f7d4f" fill-opacity=".18"/>
    <path d="M903,84 V144 a34,12 0 0 0 68,0 V84"/>
    <path d="M903,114 a34,12 0 0 0 68,0"/>
  </g>
  <text x="937" y="190" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">Plumbing &amp; power grid</text>
  <text x="937" y="216" text-anchor="middle" font-size="17" fill="#555">Swap array for real DB</text>
  <text x="937" y="239" text-anchor="middle" font-size="17" fill="#555">controller stays untouched</text>
</svg>`;

/* SVG 4: In-memory rooms array before and after POST /rooms. */
const memStateSvg = () => `<svg viewBox="0 0 1110 138" width="1110" height="138" font-family="Arial">
  <defs><marker id="mS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="6" y="8" width="405" height="122" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="208" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Seeded rooms[] (nextId = 3)</text>
  <text x="24" y="68" font-size="16" font-family="Menlo,monospace" fill="#333">id:1 · AL-201 · Alpha · cap 30</text>
  <text x="24" y="98" font-size="16" font-family="Menlo,monospace" fill="#333">id:2 · BE-105 · Beta  · cap 24</text>

  <text x="526" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">POST /rooms [201]</text>
  <line x1="418" y1="66" x2="628" y2="66" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mS)"/>
  <text x="526" y="96" text-anchor="middle" font-size="16" fill="#555">assigns id = 3, nextId → 4</text>

  <rect x="638" y="8" width="466" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="871" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">After POST (3 rooms in memory)</text>
  <text x="656" y="62" font-size="16" font-family="Menlo,monospace" fill="#555">id:1 · AL-201 · Alpha · cap 30</text>
  <text x="656" y="86" font-size="16" font-family="Menlo,monospace" fill="#555">id:2 · BE-105 · Beta  · cap 24</text>
  <text x="656" y="114" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">id:3 · AL-305 · Alpha · cap 40 ← new</text>
</svg>`;

/* SVG 6: Mass assignment overwrite — Object.assign(room, dto) mutates id from 1 to 99. */
const massAssignSvg = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <defs><marker id="mR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="10" width="318" height="146" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="167" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Room 1 before PATCH</text>
  <text x="28" y="74" font-size="17" font-family="Menlo,monospace" fill="#333">id:       1</text>
  <text x="28" y="104" font-size="17" font-family="Menlo,monospace" fill="#333">code:     "AL-201"</text>
  <text x="28" y="134" font-size="17" font-family="Menlo,monospace" fill="#333">capacity: 30</text>

  <rect x="364" y="8" width="356" height="64" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="542" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Unfiltered PATCH /rooms/1 body</text>
  <text x="542" y="59" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">{ id: 99, capacity: "rất nhiều" }</text>

  <line x1="334" y1="106" x2="742" y2="106" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mR)"/>
  <text x="542" y="138" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">Object.assign(room, dto)</text>

  <rect x="752" y="10" width="350" height="146" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="927" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Same object after PATCH</text>
  <text x="772" y="74" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">id:       99  (was 1!)</text>
  <text x="772" y="104" font-size="17" font-family="Menlo,monospace" fill="#333">code:     "AL-201"</text>
  <text x="772" y="134" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">capacity: "rất nhiều"</text>
</svg>`;

const icLayers = iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>', '#e08a1e');
const icGrid = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#336791');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icDoc = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 1 — Nest under the hood', bai: '1.6' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Project milestone 1:<br>skeleton &amp; first resource',
    sub: 'Take the topic from lesson 0.2 and give it a running NestJS skeleton<br>with one clean in-memory resource — verified with real curl calls.',
  },

  /* 2. Learning goals / deliverables */
  {
    t: 'What you will ship in Milestone 1',
    body: `
<p style="margin:0;font-size:23px">Four concrete deliverables turn your topic into a working backend project — using the capstone <b>Lab Booking API</b> (${c('rooms')}) as our worked example:</p>
${icards([
  [icLayers, 'Running ESM skeleton', `Scaffold with ${c('nest new <topic> --type esm')} and verify all ${c('Mapped')} routes at startup.`],
  [icGrid, 'One anchor resource', `Generate ${c('nest g resource <name>')} with 2 seeded items, 5 CRUD ops, and 1 query filter.`],
  [icShield, 'Clean layer boundary', `Service imports <b>only</b> ${c('Injectable')} — zero HTTP code; controller owns 201, 204, and 404.`],
  [icDoc, 'Repo evidence', `Save ${c('curl')} outputs, ${c('README.md')}, ${c('MOI-TRUONG.md')}, a Known-issues note, and your first commit.`],
], 2, { fs: 20 })}
${box('Coming from Node.js 0.4 (Express)?', 'Already built your topic in Express? Rewrite it in Nest starting from this exact milestone — every chapter builds directly on this repo.', 'lam')}`,
  },

  /* 3. Everyday analogy FIRST */
  {
    t: 'Everyday analogy: frame the house before plumbing',
    body: `
${houseSvg()}
<p style="margin:0;font-size:23px">Builders raise a solid <b>frame and one working room</b> before installing locks or city water pipes. Milestone 1 does the same: prove the architecture runs end-to-end while data stays in memory.</p>
${two(
  box('Why stay in memory now?', 'Zero database setup friction — you focus 100% on <b>Nest modules, DI, routing, and clean boundaries</b>.', 'xanh'),
  box('Why it pays off in Ch 6', 'Because HTTP lives only in the controller, swapping the array for PostgreSQL later touches <b>only the service</b>.', 'lam'),
)}`,
  },

  /* 4. The 5 steps */
  {
    t: 'Five steps to complete Milestone 1',
    body: `
${steps([
  `Run ${c('nest new <topic> --type esm')} (upgrade npm first — Lesson 0.1). Delete ${c('AppController')} / ${c('AppService')} if unused.`,
  `Pick the <b>one entity everything else hangs on</b>, then run ${c('nest g resource <name>')}.`,
  `Replace the stub strings with a real <b>in-memory service</b>: seed 2 items, implement 5 ops, return ${c('undefined')}/${c('false')} on miss.`,
  `Wire the <b>controller</b>: 404 via ${c('NotFoundException')}, <b>204</b> on delete, and one useful ${c('@Query()')} filter.`,
  `Write ${c('README.md')} + ${c('MOI-TRUONG.md')} (${c('npx nest info')}) and commit: ${c('milestone 1: skeleton + rooms in memory')}.`,
])}
${box('Worked example throughout this lesson', `Capstone topic: <b>Lab Booking API</b> — our first resource is ${c('rooms')}. Follow the same structure for your registered topic.`, 'lam')}`,
  },

  /* 5. Hub: choosing the anchor entity */
  {
    t: 'Step 2: pick the one entity everything hangs on',
    body: `
${hub(['Anchor', 'Entity'], [
  { t: 'rooms (capstone)', s: 'lab booking system', mau: '#e08a1e' },
  { t: 'doctors', s: 'clinic appointments', mau: '#336791' },
  { t: 'events', s: 'ticketing & check-in', mau: '#2f7d4f' },
  { t: 'devices', s: 'equipment lending', mau: '#b85a2b' },
  { t: 'jobs', s: 'job board postings', mau: '#336791' },
  { t: 'projects', s: 'team task tracking', mau: '#2f7d4f' },
], { w: 1110, h: 392, bw: 270, bh: 72, fs: 20 })}
${box('Selection rule', 'Pick the core noun that future resources will reference — bookings point to <b>rooms</b>, appointments point to <b>doctors</b>. Generate it with ' + c('nest g resource <name>') + '.', 'xanh')}`,
  },

  /* 6. Architecture layers */
  {
    t: 'Clean boundary: Controller vs Service',
    body: `
${layers([
  { t: 'HTTP Client', s: 'curl · browser · Postman', mau: '#e08a1e', ben: 'sends GET, POST, PATCH, DELETE' },
  { t: 'RoomsController', s: '@Controller · @Param · 404 / 204', mau: '#336791', ben: 'translates HTTP ↔ TypeScript' },
  { t: 'RoomsService', s: '@Injectable() only — NO HTTP', mau: '#2f7d4f', ben: 'returns Room | undefined | boolean' },
  { t: 'In-memory Room[]', s: '2 seeded items · nextId = 3', mau: '#b85a2b', ben: 'swapped for PostgreSQL in Ch 6' },
], { w: 1110, bh: 62, gap: 24, fs: 21, mui: ['HTTP request / JSON', 'plain TS method calls', 'reads / mutates array'] })}
${two(
  box('Controller owns HTTP', `Extracts ${c('@Body')}, ${c('@Param')}, ${c('@Query')}; turns ${c('undefined')}/${c('false')} into ${c('NotFoundException')}.`, 'lam'),
  box('Hard rule for Milestone 1', `The service imports <b>nothing</b> from ${c('@nestjs/common')} except ${c('Injectable')}.`, 'xanh'),
)}`,
  },

  /* 7. API contract table */
  {
    t: 'The rooms API contract (5 operations)',
    body: `
${bang(
  ['Endpoint', 'Operation', 'Success', 'When missing', 'Service method'],
  [
    [c('GET /rooms?building='), 'List / filter', '<b>200 OK</b> (array)', '200 OK (<code class="i">[]</code>)', c('findAll(building?)')],
    [c('GET /rooms/:id'), 'Read one', '<b>200 OK</b> (room)', '<span class="do">404 Not Found</span>', c('findOne(id)')],
    [c('POST /rooms'), 'Create', '<span class="xanh">201 Created</span>', '—', c('create(dto)')],
    [c('PATCH /rooms/:id'), 'Partial update', '<b>200 OK</b> (room)', '<span class="do">404 Not Found</span>', c('update(id, dto)')],
    [c('DELETE /rooms/:id'), 'Delete', '<span class="lam">204 No Content</span>', '<span class="do">404 Not Found</span>', c('remove(id)')],
  ],
  { crit: true, co: 20 },
)}
${two(
  box('Why 204 on DELETE?', `Nest defaults to 200. Adding ${c('@HttpCode(204)')} signals “deleted, no body returned” — clean REST semantics.`, 'lam'),
  box('Why add ?building=?', 'One useful query filter proves your resource handles optional query parameters, not only path IDs.', 'xanh'),
)}`,
  },

  /* 8. RoomsService (1/2) */
  {
    t: 'RoomsService (1/2): ESM imports & seeded state',
    body: `
${ts(`import { Injectable } from '@nestjs/common';
import { CreateRoomDto } from './dto/create-room.dto.js';
import { UpdateRoomDto } from './dto/update-room.dto.js';
import { Room } from './entities/room.entity.js';

@Injectable()
export class RoomsService {
  private rooms: Room[] = [
    { id: 1, code: 'AL-201', building: 'Alpha', capacity: 30 },
    { id: 2, code: 'BE-105', building: 'Beta', capacity: 24 },
  ];
  private nextId = 3;`, { hl: [1, 2, 8, 9, 10, 12] })}
${two(
  box('Notice the .js extensions', `Because we created the project with ${c('--type esm')}, Node ESM requires ${c('.js')} on relative imports — even inside ${c('.ts')} files.`, 'lam'),
  box('Seed 2 items right away', `Starting with 2 rooms (${c('AL-201')}, ${c('BE-105')}) lets you test ${c('GET')} and ${c('?building=Beta')} immediately after boot.`, 'xanh'),
)}`,
  },

  /* 9. RoomsService (2/2) */
  {
    t: 'RoomsService (2/2): five in-memory CRUD methods',
    body: `
${two(
  ts(`create(dto: CreateRoomDto): Room {
  const room = { id: this.nextId++, ...dto };
  this.rooms.push(room);
  return room;
}
findAll(building?: string): Room[] {
  return building
  ? this.rooms.filter((r) => r.building === building)
  : this.rooms;
}
findOne(id: number): Room | undefined {
  return this.rooms.find((r) => r.id === id);
}`, { sm: true, hl: [2, 8, 12] }),
  ts(`update(
  id: number, dto: UpdateRoomDto,
): Room | undefined {
  const room = this.findOne(id);
  if (room) Object.assign(room, dto); // ⚠ Ch 4
  return room;
}
remove(id: number): boolean {
  const i = this.rooms.findIndex((r) => r.id === id);
  if (i === -1) return false;
  this.rooms.splice(i, 1);
  return true;
}`, { sm: true, hl: [5, 10] }),
)}
${two(
  box('Pure TypeScript signals', `${c('findOne')} / ${c('update')} return ${c('Room | undefined')}; ${c('remove')} returns ${c('boolean')}. Zero HTTP imports.`, 'xanh'),
  box('Watch line 5 on the right', `${c('Object.assign(room, dto)')} is a <b>deliberate trap</b> — we will test how it breaks in Slide 15 and fix it in Chapter 4.`, 'do2'),
)}`,
  },

  /* 10. RoomsController (1/2) */
  {
    t: 'RoomsController (1/2): DI, create & filtered list',
    body: `
${ts(`import { Controller, Get, Post, Body, Patch, Param, Delete,
         HttpCode, NotFoundException, Query } from '@nestjs/common';
import { RoomsService } from './rooms.service.js';
import { CreateRoomDto } from './dto/create-room.dto.js';
import { UpdateRoomDto } from './dto/update-room.dto.js';
@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  create(@Body() dto: CreateRoomDto) { return this.roomsService.create(dto); }

  @Get()
  findAll(@Query('building') building?: string) { return this.roomsService.findAll(building); }`, { sm: true, hl: [6, 8, 10, 13, 14] })}
${two(
  box('POST defaults to 201 Created', `Nest automatically returns status <b>201</b> for ${c('@Post()')} handlers — no extra decorator needed.`, 'xanh'),
  box('Optional query filter', `${c("@Query('building')")} passes ${c('undefined')} when omitted, so ${c('findAll()')} returns every room.`, 'lam'),
)}`,
  },

  /* 11. RoomsController (2/2) */
  {
    t: 'RoomsController (2/2): read one, patch, delete & 404',
    body: `
${ts(`@Get(':id')
findOne(@Param('id') id: string) {
  const room = this.roomsService.findOne(+id);
  if (!room) throw new NotFoundException(\`Room \${id} not found\`);
  return room;
}
@Patch(':id')
update(@Param('id') id: string, @Body() dto: UpdateRoomDto) {
  const room = this.roomsService.update(+id, dto);
  if (!room) throw new NotFoundException(\`Room \${id} not found\`);
  return room;
}`, { sm: true, hl: [3, 4, 10] })}
${two(
  ts(`@Delete(':id')
@HttpCode(204)
remove(@Param('id') id: string) {
  if (!this.roomsService.remove(+id))
    throw new NotFoundException(\`Room \${id} not found\`);
}`, { sm: true, hl: [2, 5] }),
  box('Three details to notice', `<ul style="margin:4px 0 0;font-size:19px"><li>Params arrive as strings — ${c('+id')} casts to number.</li><li>Any miss throws ${c('NotFoundException')} → 404 JSON.</li><li>${c('@HttpCode(204)')} returns an empty delete body.</li></ul>`, 'lam'),
  'r64',
)}`,
  },

  /* 12. Real curl output (1/2) + in-memory state SVG */
  {
    t: 'Testing with curl (1/2): list, filter & create',
    body: `
${term(`$ curl localhost:3000/rooms
[{"id":1,"code":"AL-201","building":"Alpha","capacity":30},
 {"id":2,"code":"BE-105","building":"Beta","capacity":24}]   [200]
$ curl localhost:3000/rooms?building=Beta
[{"id":2,"code":"BE-105","building":"Beta","capacity":24}]   [200]
$ curl -X POST localhost:3000/rooms -H Content-Type: application/json \\
  -d {"code":"AL-305","building":"Alpha","capacity":40}
{"id":3,"code":"AL-305","building":"Alpha","capacity":40}   [201]`, { sm: true, hl: [3, 5, 8] })}
${memStateSvg()}
${box('Save this output', 'Keep the exact curl commands and responses for your Milestone 1 checklist — proof that list, filter, and create (201) work.', 'xanh')}`,
  },

  /* 13. Real curl output (2/2) + HTTP lifecycle flow SVG */
  {
    t: 'Testing with curl (2/2): patch, delete & 404',
    body: `
${term(`$ curl -X PATCH localhost:3000/rooms/3 -H Content-Type: application/json \\
  -d {"capacity":36}
{"id":3,"code":"AL-305","building":"Alpha","capacity":36}   [200]
$ curl -X DELETE localhost:3000/rooms/2
   [204]
$ curl localhost:3000/rooms/2
{"message":"Room 2 not found","error":"Not Found","statusCode":404}   [404]`, { hl: [3, 5, 7] })}
${flow([
  { t: 'POST /rooms', s: '201 Created · id: 3', mau: '#2f7d4f' },
  { t: 'PATCH /rooms/3', s: '200 OK · cap → 36', mau: '#336791' },
  { t: 'DELETE /rooms/2', s: '204 No Content', mau: '#e08a1e' },
  { t: 'GET /rooms/2', s: '404 Not Found', mau: '#c0392b' },
], { w: 1110, h: 126, fs: 21 })}
${box('Standard Nest error shape', `Throwing ${c('NotFoundException')} produces a consistent JSON response: ${c('message')}, ${c('error')}, and ${c('statusCode: 404')}.`, 'lam')}`,
  },

  /* 14. Common trap: HTTP leaks inside the service */
  {
    t: 'Common trap: leaking HTTP into the service',
    body: `
${vsd(
  `<p style="margin:0 0 8px;font-size:19px">Service imports ${c('NotFoundException')} and throws HTTP errors:</p>` +
  ts(`import { Injectable,
  NotFoundException } from '@nestjs/common';

findOne(id: number): Room {
  const r = this.rooms.find((x) => x.id === id);
  if (!r) throw new NotFoundException();
  return r;
}`, { sm: true, hl: [2, 6] }) +
  `<p style="margin:8px 0 0;font-size:18px;color:#8c2318">Breaks Milestone 1 checklist &amp; ties domain logic to HTTP.</p>`,
  `<p style="margin:0 0 8px;font-size:19px">Service imports <b>only</b> ${c('Injectable')} and returns plain TS:</p>` +
  ts(`import { Injectable } from '@nestjs/common';

findOne(id: number): Room | undefined {
  return this.rooms.find((r) => r.id === id);
}
// RoomsController converts undefined → 404
// if (!room) throw new NotFoundException(...);`, { sm: true, hl: [1, 3, 4] }) +
  `<p style="margin:8px 0 0;font-size:18px;color:#1f6b40">Pure TypeScript — easy to unit-test and reuse anywhere.</p>`,
  '✗ Wrong — HTTP coupled to service',
  '✓ Right — pure domain service',
)}
${box('Why enforce this rule from day one?', 'A service may later be called from a CLI command, background worker, or unit test where HTTP status codes make no sense. Keep HTTP strictly in the controller.', 'xanh')}`,
  },

  /* 15. Security corner: deliberate mass assignment hole */
  {
    t: 'Attacker’s view: the deliberate PATCH hole',
    body: `
${term(`# deliberate hole saved for chapter 4:
$ curl -X PATCH localhost:3000/rooms/1 -H Content-Type: application/json \\
  -d {"id":99,"capacity":"rất nhiều"}
{"id":99,"code":"AL-201","building":"Alpha","capacity":"rất nhiều"}   [200]
$ curl localhost:3000/rooms/1
{"message":"Room 1 not found","error":"Not Found","statusCode":404}   [404]`, { sm: true, hl: [4, 6] })}
${massAssignSvg()}
${box('Mass assignment (Lesson 0.9) — leave it & document it!', `${c('Object.assign(room, dto)')} overwrote ${c('id')} to 99 and accepted a string capacity (“rất nhiều” = “a lot”) — room 1 vanished! Log it under <b>Known issues</b> in ${c('README.md')}; Chapter 4 closes it with DTOs + whitelist.`, 'do2')}`,
  },

  /* 16. README template + MOI-TRUONG.md + first commit */
  {
    t: 'Documentation, environment & first commit',
    body: `
${two(
  sql(`# Lab Booking API (NestJS)
Students book, lecturers approve, admins manage rooms.

## Run
npm install
npm run start:dev        # http://localhost:3000
npm test                 # unit tests (Vitest)

## Resource (milestone 1)
GET    /rooms?building=  # list / filter rooms
GET    /rooms/:id        # one room (404 if missing)
POST   /rooms            # create room (201)
PATCH  /rooms/:id        # update room
DELETE /rooms/:id        # delete room (204)`, { lang: 'markdown', sm: true, hl: [6, 10, 14] }),
  cot(
    box('MOI-TRUONG.md', `Save the output of ${c('npx nest info')} so anyone can verify your exact Node, npm, and Nest versions.`, 'lam'),
    box('Known issues line', `Add one line in ${c('README.md')} noting the open ${c('PATCH')} mass assignment hole (tracked for Chapter 4).`, 'do2'),
    box('First git commit', `${c('milestone 1: skeleton + rooms in memory')}`, 'xanh'),
  ),
  'r64',
)}
${box('Habit worth keeping', 'A repo with run commands, endpoint list, environment snapshot, and known issues reads like a production codebase from commit #1.', 'lam')}`,
  },

  /* 17. Done-when checklist */
  {
    t: 'Done when: Milestone 1 checklist',
    body: `
<p style="margin:0;font-size:22px">Tick every row on your topic repo before advancing to Chapter 2 — every later milestone builds directly on this skeleton:</p>
${bang(
  ['#', 'Requirement', 'How you know it passes'],
  [
    ['1', 'App starts cleanly', `${c('npm run start:dev')} runs; startup log prints every ${c('Mapped')} route of your resource`],
    ['2', 'curl outputs saved', 'Captured all 6 calls: list, filter, create (201), update, delete (204), get deleted (404)'],
    ['3', 'HTTP-free service', `Service imports <b>nothing</b> from ${c('@nestjs/common')} except ${c('Injectable')}`],
    ['4', 'Docs & known issue', `${c('README.md')} + ${c('MOI-TRUONG.md')} (${c('npx nest info')}) + “Known issues” note on PATCH`],
    ['5', 'Milestone commit', `One clean commit: ${c('milestone 1: skeleton + <resource> in memory')}`],
  ],
  { crit: true, co: 20 },
)}
${two(
  box('Quick self-audit before committing', `Verify ${c('Mapped')} startup routes, confirm ${c('*.service.ts')} imports only ${c('Injectable')}, and check ${c('git log -1')}.`, 'xanh'),
  box('Where this skeleton goes next', 'Chapter 2 deepens Nest internals, <b>Chapter 4</b> closes the PATCH hole with DTOs, and <b>Chapter 6</b> swaps memory for PostgreSQL.', 'lam'),
)}`,
  },

  /* 18. Mini-exercise + solution */
  {
    t: 'Exercise: design Milestone 1 for a devices resource',
    body: `
${two(
  box('Your task (equipment lending topic)', `<ol style="margin:6px 0 0;font-size:20px"><li>List the <b>5 endpoints</b>, status codes, and 1 useful query filter for ${c('devices')}.</li><li>What should ${c('DevicesService.remove(id)')} return on miss — and who throws 404?</li><li>What happens if a client sends ${c('PATCH /devices/1')} with ${c('{"id": 999}')}?</li></ol>`, 'lam'),
  box('Solution', `<ul style="margin:6px 0 0;font-size:20px"><li>${c('GET /devices?status=')} (200), ${c('GET /devices/:id')} (200/404), ${c('POST /devices')} (201), ${c('PATCH /devices/:id')} (200/404), ${c('DELETE /devices/:id')} (204/404).</li><li>Service returns ${c('false')}; ${c('DevicesController')} throws ${c('NotFoundException')}.</li><li>${c('Object.assign')} overwrites ${c('id')} to 999 — device 1 vanishes! Document it under <b>Known issues</b>.</li></ul>`, 'xanh'),
)}
${flow([
  { t: 'nest g resource', s: 'devices (REST)', mau: '#336791' },
  { t: 'DevicesService', s: '2 seeded · no HTTP', mau: '#2f7d4f' },
  { t: 'DevicesController', s: '404 · 204 · ?status=', mau: '#e08a1e' },
  { t: 'Verify & commit', s: '6 curls + README', mau: '#b85a2b' },
], { w: 1110, h: 120, fs: 21 })}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Why must ${c('RoomsService')} import nothing from ${c('@nestjs/common')} except ${c('Injectable')}?</li>
  <li>Which status code should ${c('DELETE /rooms/:id')} return, and which Nest decorator sets it?</li>
  <li>Why do we intentionally leave the ${c('Object.assign(room, dto)')} mass-assignment hole open in Milestone 1?</li>
</ol>
${box('Answers', `1) Keeping HTTP out of the service lets you test or reuse it outside HTTP and swap the storage layer in Ch 6 cleanly. 2) <b>204 No Content</b>, set with ${c('@HttpCode(204)')}. 3) Recording the mass assignment hole now under “Known issues” lets you fix it with DTOs + whitelist in Ch 4 and show a clear before/after in interviews.`, 'xanh')}`,
  },

  /* 20. Summary & next */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li>Scaffold ${c('nest new <topic> --type esm')} + one <b>anchor resource</b></li>
  <li>Keep data <b>in memory</b> (2 seeds, 5 CRUD ops) — <b>no HTTP</b> in service</li>
  <li>Controller owns HTTP: <b>201</b> POST, <b>204</b> DELETE, <b>404</b>, query filter</li>
  <li>Log the open <b>PATCH mass assignment</b> bug under <i>Known issues</i></li>
  <li>Ship ${c('README.md')}, ${c('MOI-TRUONG.md')}, 6 ${c('curl')} calls, and your commit</li>
</ul>
${box('Next up', 'With Milestone 1 committed, move to <b>Chapter 2</b> — DTO validation arrives in Chapter 4, and the real database in Chapter 6.', 'lam')}`,
  },
]);
