/**
 * nst-06-4 — NestJS · Chapter 6 · Lesson 6.4 "Database errors and lists: unique violations → 409, not found → 404, pagination"
 * Source: ngu-canh/bai-web.html (Chapter 6 · Lesson 6.4). All code and outputs taken from real runs in the source lesson.
 */
import { lamDeck, ts, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-06-4',
  code: 'NEST 6.4',
  title: 'Database errors & lists',
  sub: 'unique → 409 · not found → 404 · cursor pagination',
};

/* SVG #1: Post office counter analogy — good clerk vs default 500 vs naive leaky clerk. */
const postOfficeSvg = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs><marker id="poArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="145" y="4" width="820" height="54" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Customer hands in a parcel with an address that does not exist</text>
  <line x1="250" y1="58" x2="180" y2="96" stroke="#b85a2b" stroke-width="3" marker-end="url(#poArr)"/>
  <line x1="555" y1="58" x2="555" y2="96" stroke="#b85a2b" stroke-width="3" marker-end="url(#poArr)"/>
  <line x1="860" y1="58" x2="930" y2="96" stroke="#b85a2b" stroke-width="3" marker-end="url(#poArr)"/>

  <g>
    <rect x="10" y="102" width="340" height="184" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="180" y="136" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Good clerk (Proper filter)</text>
    <text x="180" y="170" text-anchor="middle" font-size="18" fill="#404040">“This address does not exist”</text>
    <rect x="70" y="188" width="220" height="38" rx="8" fill="#2f7d4f"/>
    <text x="180" y="214" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="Menlo,monospace">404 NOT_FOUND</text>
    <text x="180" y="262" text-anchor="middle" font-size="17" fill="#555">Clear, safe, actionable for client</text>
  </g>

  <g>
    <rect x="385" y="102" width="340" height="184" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="555" y="136" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Bad clerk #1 (No filter)</text>
    <text x="555" y="170" text-anchor="middle" font-size="18" fill="#404040">“System error — try again”</text>
    <rect x="445" y="188" width="220" height="38" rx="8" fill="#e08a1e"/>
    <text x="555" y="214" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="Menlo,monospace">500 Server Error</text>
    <text x="555" y="262" text-anchor="middle" font-size="17" fill="#555">Client has no idea what to fix</text>
  </g>

  <g>
    <rect x="760" y="102" width="340" height="184" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
    <text x="930" y="136" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Bad clerk #2 (Naive filter)</text>
    <text x="930" y="170" text-anchor="middle" font-size="18" fill="#404040">Turns internal screen around</text>
    <rect x="795" y="188" width="270" height="38" rx="8" fill="#c0392b"/>
    <text x="930" y="214" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Menlo,monospace">500 + Room_code_key</text>
    <text x="930" y="262" text-anchor="middle" font-size="17" fill="#555">Leaks internal codes &amp; schema</text>
  </g>
</svg>`;

/* SVG #2: Anatomy of PrismaClientKnownRequestError — what to read vs what stays in server logs. */
const errorAnatomySvg = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <g>
    <rect x="10" y="12" width="340" height="162" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <rect x="26" y="24" width="166" height="28" rx="6" fill="#336791"/>
    <text x="109" y="44" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">READ IN FILTER</text>
    <text x="26" y="84" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">e.code = 'P2002'</text>
    <text x="26" y="116" font-size="18" fill="#404040">Prisma error code — stable</text>
    <text x="26" y="142" font-size="18" fill="#404040">lookup key for known failures</text>
  </g>
  <g>
    <rect x="385" y="12" width="340" height="162" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <rect x="401" y="24" width="194" height="28" rx="6" fill="#2f7d4f"/>
    <text x="498" y="44" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">PG SQLSTATE KEY</text>
    <text x="401" y="84" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">originalCode: '23505'</text>
    <text x="401" y="116" font-size="18" fill="#404040">Under driver adapter:</text>
    <text x="401" y="142" font-size="16" fill="#555" font-family="Menlo,monospace">meta.driverAdapterError.cause</text>
  </g>
  <g>
    <rect x="760" y="12" width="340" height="162" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <rect x="776" y="24" width="192" height="28" rx="6" fill="#c0392b"/>
    <text x="872" y="44" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">SERVER LOG ONLY</text>
    <text x="776" y="84" font-size="20" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">Room_code_key + stack</text>
    <text x="776" y="116" font-size="18" fill="#404040">ORM call, index &amp; file paths:</text>
    <text x="776" y="142" font-size="18" font-weight="700" fill="#a52a1d">never send in HTTP JSON</text>
  </g>
</svg>`;

/* SVG #3: Two-tier mapping — Service layer (domain) vs Global filter (safety net). */
const whereMappingSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs><marker id="wmArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <rect x="8" y="88" width="244" height="120" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="130" y="128" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">PostgreSQL</text>
  <text x="130" y="156" text-anchor="middle" font-size="18" fill="#404040">rejects write / read</text>
  <text x="130" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">P2002 · P2025 · P2003</text>

  <path d="M252,128 L306,76" stroke="#b85a2b" stroke-width="3" marker-end="url(#wmArr)"/>
  <path d="M252,168 L306,220" stroke="#b85a2b" stroke-width="3" marker-end="url(#wmArr)"/>

  <rect x="312" y="10" width="396" height="126" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="510" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">1. Service layer (Domain)</text>
  <text x="510" y="72" text-anchor="middle" font-size="18" fill="#404040">Knows business meaning of table</text>
  <text x="510" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">throw ConflictException(errorCode)</text>
  <text x="510" y="124" text-anchor="middle" font-size="16" fill="#555">ROOM_CODE_TAKEN · BOOKING_CONFLICT</text>

  <rect x="312" y="160" width="396" height="126" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="510" y="192" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2. Global PrismaErrorFilter</text>
  <text x="510" y="222" text-anchor="middle" font-size="18" fill="#404040">Safety net for uncaught DB errors</text>
  <text x="510" y="250" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">P2002→409 · P2025→404 · other→500</text>
  <text x="510" y="274" text-anchor="middle" font-size="16" fill="#555">Never needs to know table names</text>

  <path d="M708,76 L764,126" stroke="#b85a2b" stroke-width="3" marker-end="url(#wmArr)"/>
  <path d="M708,220 L764,170" stroke="#b85a2b" stroke-width="3" marker-end="url(#wmArr)"/>

  <rect x="770" y="68" width="332" height="160" rx="14" fill="#336791"/>
  <text x="936" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">HTTP Response</text>
  <text x="936" y="138" text-anchor="middle" font-size="17" fill="#dbe7f3" font-family="Menlo,monospace">application/problem+json</text>
  <text x="936" y="170" text-anchor="middle" font-size="18" fill="#fff">409 / 404 / 400 + stable code</text>
  <text x="936" y="202" text-anchor="middle" font-size="17" fill="#ffd54f" font-weight="700">Zero ORM or schema leaked</text>
</svg>`;

/* SVG #5: Visual walkthrough of cursor pagination (5 rows, limit=2, take limit+1). */
const cursorWalkSvg = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <text x="10" y="34" font-size="19" font-weight="800" fill="#245077">Bookings table (ORDER BY id ASC):</text>
  ${[1, 2, 3, 4, 5].map((id, i) => {
    const x = 360 + i * 148;
    const fill = id <= 2 ? '#eef4fa' : id <= 4 ? '#fff7ef' : '#f1f9f4';
    const stroke = id <= 2 ? '#336791' : id <= 4 ? '#e08a1e' : '#2f7d4f';
    return `<rect x="${x}" y="8" width="132" height="42" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>` +
      `<text x="${x + 66}" y="35" text-anchor="middle" font-size="19" font-weight="800" fill="${stroke}" font-family="Menlo,monospace">id: ${id}</text>`;
  }).join('')}

  <g>
    <rect x="10" y="68" width="348" height="172" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="184" y="98" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Page 1 · ?limit=2</text>
    <text x="184" y="128" text-anchor="middle" font-size="17" fill="#404040" font-family="Menlo,monospace">take: 3 → [1, 2, 3]</text>
    <text x="184" y="158" text-anchor="middle" font-size="17" fill="#555">row 3 = lookahead (dropped)</text>
    <rect x="26" y="176" width="316" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="1.5"/>
    <text x="184" y="206" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">items:[1,2] · nextCursor:2</text>
  </g>

  <g>
    <rect x="381" y="68" width="348" height="172" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="555" y="98" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Page 2 · ?limit=2&amp;cursor=2</text>
    <text x="555" y="128" text-anchor="middle" font-size="17" fill="#404040" font-family="Menlo,monospace">skip 2, take 3 → [3, 4, 5]</text>
    <text x="555" y="158" text-anchor="middle" font-size="17" fill="#555">row 5 = lookahead (dropped)</text>
    <rect x="397" y="176" width="316" height="48" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="1.5"/>
    <text x="555" y="206" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">items:[3,4] · nextCursor:4</text>
  </g>

  <g>
    <rect x="752" y="68" width="348" height="172" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="926" y="98" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Page 3 · ?limit=2&amp;cursor=4</text>
    <text x="926" y="128" text-anchor="middle" font-size="17" fill="#404040" font-family="Menlo,monospace">skip 4, take 3 → [5]</text>
    <text x="926" y="158" text-anchor="middle" font-size="17" fill="#555">length 1 ≤ 2 → no more pages</text>
    <rect x="768" y="176" width="316" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.5"/>
    <text x="926" y="206" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">items:[5] · nextCursor:null</text>
  </g>
</svg>`;

/* SVG #6: One sanitized contract, two readers — attacker blocked vs frontend team empowered. */
const twoReadersSvg = () => `<svg viewBox="0 0 1110 215" width="1110" height="215" font-family="Arial">
  <defs><marker id="trArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <rect x="10" y="22" width="295" height="170" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="157" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Attacker (OWASP API8)</text>
  <text x="157" y="92" text-anchor="middle" font-size="18" fill="#404040">Probes for ORM, table</text>
  <text x="157" y="118" text-anchor="middle" font-size="18" fill="#404040">&amp; constraint names</text>
  <text x="157" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Blocked: zero internal leak</text>

  <line x1="360" y1="107" x2="312" y2="107" stroke="#b85a2b" stroke-width="3" marker-end="url(#trArr)"/>

  <rect x="365" y="12" width="380" height="190" rx="14" fill="#336791"/>
  <text x="555" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">Problem JSON Contract</text>
  <rect x="387" y="62" width="336" height="122" rx="10" fill="#1e1e1e"/>
  <text x="405" y="92" font-size="16" fill="#9cdcfe" font-family="Menlo,monospace">"status": <tspan fill="#b5cea8">409</tspan>,</text>
  <text x="405" y="122" font-size="16" fill="#9cdcfe" font-family="Menlo,monospace">"code": <tspan fill="#ce9178">"UNIQUE_VIOLATION"</tspan>,</text>
  <text x="405" y="152" font-size="16" fill="#9cdcfe" font-family="Menlo,monospace">"title": <tspan fill="#ce9178">"Value already exists"</tspan></text>

  <line x1="750" y1="107" x2="798" y2="107" stroke="#b85a2b" stroke-width="3" marker-end="url(#trArr)"/>

  <rect x="805" y="22" width="295" height="170" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="952" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Frontend / Mobile App</text>
  <text x="952" y="92" text-anchor="middle" font-size="18" fill="#404040">Switches on stable code</text>
  <text x="952" y="118" text-anchor="middle" font-size="18" fill="#404040">from OpenAPI (Lesson 4.4)</text>
  <text x="952" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Shows clean UX message</text>
</svg>`;

/* Thin-line SVG icons for icards. */
const icoMap = iconSvg('<path d="M4 6h7M4 12h7M4 18h7"/><path d="M14 6l6 6-6 6"/>', '#336791');
const icoShield = iconSvg('<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/><path d="M9.5 12l2 2 3.5-4"/>', '#c0392b');
const icoLayer = iconSvg('<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 18l9 5 9-5"/>', '#2f7d4f');
const icoList = iconSvg('<path d="M4 6h16M4 12h10M4 18h6"/><path d="M17 15l3 3-3 3"/>', '#e08a1e');
const icoCap = iconSvg('<path d="M4 5h16"/><path d="M12 19V9"/><path d="M8 13l4-4 4 4"/>', '#c0392b');
const icoPlus = iconSvg('<rect x="3" y="4" width="12" height="16" rx="2"/><path d="M19 9v6M16 12h6"/>', '#336791');
const icoCursor = iconSvg('<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/><circle cx="5" cy="12" r="2"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 6 — Databases in Nest', bai: '6.4' }, [
  {
    cover: true,
    t: 'Database errors &amp; lists:<br>409, 404 and pagination',
    sub: 'Map Prisma &amp; PostgreSQL refusals to clean HTTP status codes —<br>and paginate lists without returning the whole table.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    to: true,
    body: `<p style="font-size:23px;margin:0">Two everyday problems in every NestJS + PostgreSQL API — verified on live runs:</p>` +
    icards([
      [icoMap, 'Translate DB refusals', 'Turn unique violations, missing rows, and FK errors into <b>409</b>, <b>404</b>, and <b>400</b> instead of 500.'],
      [icoShield, 'Stop leaking internals', 'Avoid naive filters that expose ORM calls and index names (<b>OWASP API8:2023</b>).'],
      [icoLayer, 'Filter vs Service boundary', 'Use a global filter as the safety net and throw domain exceptions inside services.'],
      [icoList, 'Cursor pagination in Nest', 'Cap <code class="i">limit</code> with <code class="i">@Max(100)</code>, fetch <code class="i">limit + 1</code>, and walk rows by cursor.'],
    ], 2, { fs: 20 }) +
    box('Measured for real', 'Every HTTP response, Nest log, and TypeORM exercise in this deck was run against a live PostgreSQL server (Node 22 · Nest 12 · Prisma 7).', 'lam'),
  },

  {
    t: 'Everyday analogy: the post office counter',
    body: `${postOfficeSvg()}
<p style="font-size:22px;margin:0">Databases reject writes for good reasons — duplicate code, missing row, room still referenced. The <b>exception filter</b> is the clerk standing between PostgreSQL and your HTTP client.</p>
${two(
  box('What a good filter does', 'Translates known database refusals into exact HTTP codes (<b>409</b>, <b>404</b>) and a stable machine-readable <code class="i">code</code>.', 'xanh'),
  box('What bad filters do', 'Either hide everything behind <b>500</b>, or print raw exception messages that reveal table and constraint names.', 'do2'),
)}`,
  },

  {
    t: 'Test app: three routes where PostgreSQL says no',
    giua: true,
    body: ts(`class CreateRoomDto { @IsString() code: string; @IsInt() @Min(1) capacity: number; }
@Controller()
class AppController {
  constructor(private readonly db: PrismaService) {}
  @Post('rooms') create(@Body() b: CreateRoomDto) {
    return this.db.room.create({ data: b });
  }
  @Get('rooms/:id') one(@Param('id', ParseIntPipe) id: number) {
    return this.db.room.findUniqueOrThrow({ where: { id } });
  }
  @Delete('rooms/:id') del(@Param('id', ParseIntPipe) id: number) {
    return this.db.room.delete({ where: { id } });
  }
}`, { sm: true, hl: [6, 9, 12] }) +
    two(
      box('Three client mistakes', `${c('POST /rooms')} duplicate code · ${c('GET /rooms/99')} missing row · ${c('DELETE /rooms/1')} room still has bookings.`, 'lam'),
      box('Three runs to compare', `We hit these same endpoints with <b>no filter</b> (${c('tran')}), a <b>naive filter</b> (${c('ngay-tho')}), and a <b>proper filter</b> (${c('dung')}).`, ''),
    ),
  },

  {
    t: 'Run 1 — No filter: three mistakes, three 500s',
    body: term(`$ KICH=tran node dist/b64/app.js 2>/dev/null
  POST /rooms → 201 {"id":1,"code":"AL-301","capacity":30}
  POST /rooms → 500 {"statusCode":500,"message":"Internal server error"}
  GET /rooms/99 → 500 {"statusCode":500,"message":"Internal server error"}
  DELETE /rooms/1 → 500 {"statusCode":500,"message":"Internal server error"}`, { sm: true, hl: [3, 4, 5] }) +
    bang(['Request', 'What happened in DB', 'Default Nest', 'Should be'], [
      [c('POST /rooms') + ' (duplicate)', 'Unique constraint violated', '<span class="do">500</span>', '<span class="xanh">409 Conflict</span>'],
      [c('GET /rooms/99'), 'Row not found (findUniqueOrThrow)', '<span class="do">500</span>', '<span class="xanh">404 Not Found</span>'],
      [c('DELETE /rooms/1'), 'Foreign key still referenced', '<span class="do">500</span>', '<span class="xanh">409 Conflict</span>'],
    ], { co: 19, crit: true }) +
    box('Why 500 hurts twice', 'Monitoring alerts scream “server error” for normal user mistakes — and the client cannot distinguish <b>“retry later”</b> from <b>“change your input”</b>.', 'do2'),
  },

  {
    t: 'Run 2 — The “naive” filter leaks your schema',
    body: ts(`@Catch() class NgayThoFilter { // pattern often copied from the internet
  catch(e: any, host: ArgumentsHost) {
    host.switchToHttp().getResponse().status(500).json({ error: e.message });
  }
}`, { sm: true, hl: [3] }) +
    term(`$ KICH=ngay-tho node dist/b64/app.js
  POST /rooms → 201 {"id":1,"code":"AL-301","capacity":30}
  POST /rooms → 500 {"error":"\\nInvalid \`prisma.room.create()\` invocation:…
    Unique constraint failed on the constraint: \`Room_code_key\`"}
  GET /rooms/99 → 500 {"error":"\\nInvalid \`prisma.room.findUniqueOrThrow()\`…
    No record was found for a query."}
  DELETE /rooms/1 → 500 {"error":"\\nInvalid \`prisma.room.delete()\` invocation:…
    Foreign key constraint violated on the constraint: \`Booking_roomId_fkey\`"}`, { sm: true, hl: [4, 8] }) +
    box('OWASP API8:2023 — Security Misconfiguration', `Still <b>500</b>, and now every error tells an attacker your ORM (${c('prisma.room.create()')}), constraint/index names (${c('Room_code_key')}, ${c('Booking_roomId_fkey')}), and therefore your table and column names.`, 'do2'),
  },

  {
    t: 'Inside the server log: what Prisma really throws',
    body: term(`$ KICH=tran node dist/b64/app.js
[Nest] ERROR [ExceptionsHandler] PrismaClientKnownRequestError:
Unique constraint failed on the constraint: \`Room_code_key\`
  code: 'P2002',
  meta: {
    driverAdapterError: DriverAdapterError: UniqueConstraintViolation
        at PrismaPgAdapter.onError (…/@prisma/adapter-pg/dist/index.mjs:666:11)
        … {
      cause: {
        originalCode: '23505',
        originalMessage: 'duplicate key value violates unique constraint "Room_code_key"',
        constraint: { index: 'Room_code_key' } } } }`, { sm: true, hl: [4, 10] }) +
    errorAnatomySvg(),
  },

  {
    t: 'Mapping database codes to HTTP status codes',
    giua: true,
    body: bang(['Database refusal', 'Prisma', 'PG SQLSTATE', 'HTTP', 'Stable code'], [
      ['Unique constraint violated', c('P2002'), c('23505'), '<b>409</b> Conflict', c('UNIQUE_VIOLATION')],
      ['Required record not found', c('P2025'), '<i>ORM check</i>', '<b>404</b> Not Found', c('NOT_FOUND')],
      ['Foreign key violated (in use)', c('P2003'), c('23503'), '<b>409</b> Conflict', c('STILL_REFERENCED')],
      ['Value too long for column', c('P2000'), c('22001'), '<b>400</b> Bad Request', c('VALUE_TOO_LONG')],
      ['Any unknown DB error', '<i>other</i>', '<i>other</i>', '<b>500</b> Internal', '<i>log details only</i>'],
    ], { co: 19, crit: true, hl: [0, 1, 2] }) +
    two(
      box('Why 409, not 400?', 'The request JSON is well-formed (passes DTO validation) — it simply <b>conflicts with current database state</b>.', 'lam'),
      box('RFC 9457 content type', `Respond with ${c('application/problem+json')} containing ${c('{ status, code, title }')}. Never forward ${c('e.message')}.`, 'xanh'),
    ),
  },

  {
    t: 'Run 3 — PrismaErrorFilter implementation',
    body: ts(`@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaErrorFilter implements ExceptionFilter {
  private readonly log = new Logger('PrismaErrorFilter');
  catch(e: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const map = BANG[e.code];
    if (!map) { // unknown code: 500, details only in server log
      this.log.error(\`\${e.code} \${e.message.split('\\n').filter(Boolean).at(-1)}\`);
      return res.status(500).type('application/problem+json')
        .json({ status: 500, title: 'Internal Server Error' });
    }
    const [status, code, title] = map;
    res.status(status).type('application/problem+json').json({ status, code, title });
  } }`, { sm: true, hl: [1, 6, 8, 13] }) +
    two(
      box('Known codes (BANG lookup)', `${c('P2002')}, ${c('P2025')}, ${c('P2003')}, ${c('P2000')} map straight to ${c('[status, code, title]')} with zero internal text exposed.`, 'xanh'),
      box('Unknown codes stay 500', 'Log the code and last non-empty message line on the server; return a generic <b>500 Internal Server Error</b> to the client.', 'lam'),
    ),
  },

  {
    t: 'Run 3 measured: comparing all three runs',
    body: term(`$ KICH=dung node dist/b64/app.js
  POST /rooms → 201 {"id":1,"code":"AL-301","capacity":30}
  POST /rooms → 409 {"status":409,"code":"UNIQUE_VIOLATION","title":"Giá trị đã tồn tại"}
  GET /rooms/99 → 404 {"status":404,"code":"NOT_FOUND","title":"Không tìm thấy bản ghi"}
  DELETE /rooms/1 → 409 {"status":409,"code":"STILL_REFERENCED","title":"Bản ghi đang được tham chiếu"}`, { sm: true, hl: [3, 4, 5] }) +
    bang(['Behavior', 'No filter (tran)', 'Naive (ngay-tho)', 'PrismaErrorFilter (dung)'], [
      ['HTTP status', '<span class="do">500 for all three</span>', '<span class="do">500 for all three</span>', '<span class="xanh">409 · 404 · 409</span>'],
      ['Leaks ORM / schema?', 'No', '<span class="do">Yes (OWASP API8)</span>', '<span class="xanh">No</span>'],
      ['Machine-readable code', 'No', 'No', '<span class="xanh">UNIQUE_VIOLATION…</span>'],
      ['Server alerts', 'False 500 alarms', 'False 500 alarms', '<span class="xanh">Only real 500s</span>'],
    ], { co: 18, crit: true }) +
    box('One subtle win', 'Known client mistakes now log cleanly as 4xx without waking up on-call engineers — real database outages still surface as 500.', 'xanh'),
  },

  {
    t: 'Where should mapping live? Service vs Global Filter',
    body: `${whereMappingSvg()}
${two(
  box('Domain conflicts → Service layer', `When an error carries business meaning (“room code taken”, “room still has bookings”), catch it in the service and throw ${c('ConflictException')} with your own ${c('errorCode')} (Milestone 6).`, 'xanh'),
  box('Generic safety net → Global filter', 'The global filter catches anything a service did not translate explicitly — and <b>never needs to know table or column names</b>.', 'lam'),
)}`,
  },

  {
    t: 'Part 2 — Lists that do not return the whole table',
    body: flow([
      { t: 'Query string', s: '?limit=2&amp;cursor=2', mau: '#e08a1e' },
      { t: 'PageQuery DTO', s: '@Type + @Max(100)', mau: '#336791' },
      { t: 'Prisma findMany', s: 'take: limit + 1', mau: '#b85a2b' },
      { t: 'JSON page', s: '{ items, nextCursor }', mau: '#2f7d4f' },
    ], { h: 126, fs: 21 }) +
    icards([
      [icoCap, 'Hard ceiling (@Max(100))', 'Query DTO caps <code class="i">limit</code> so nobody downloads an entire table with <code class="i">limit=1000000</code>.'],
      [icoPlus, 'take: limit + 1', 'Fetch one extra row to check if a next page exists — no second <code class="i">COUNT(*)</code> query needed.'],
      [icoCursor, 'cursor + skip: 1', 'Resume right after the last seen <code class="i">id</code>, ordered by a unique column.'],
    ], 3, { fs: 19 }) +
    box('Why cursor instead of skip/take offset?', 'Offset pagination duplicates/skips rows as new records arrive and gets slow on deep pages (measured in <b>API Design 3.1 &amp; 3.2</b>). Cursor pagination stays stable and fast.', 'lam'),
  },

  {
    t: 'Cursor pagination in Nest + Prisma',
    body: ts(`class PageQuery {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 20;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) cursor?: number;
}
@Get('bookings')
async page(@Query() q: PageQuery) {
  const rows = await this.db.booking.findMany({
    take: q.limit + 1, orderBy: { id: 'asc' },
    ...(q.cursor ? { cursor: { id: q.cursor }, skip: 1 } : {}),
    select: { id: true, roomId: true, start: true },
  });
  const items = rows.slice(0, q.limit);
  return { items, nextCursor: rows.length > q.limit ? items.at(-1)!.id : null };
}`, { sm: true, hl: [2, 8, 9, 13] }) +
    two(
      box('Why @Type(() => Number)?', 'HTTP query strings always arrive as strings (Lesson 4.2). Transform them to numbers before ' + c('@IsInt()') + ' and ' + c('@Max(100)') + ' validate.', 'lam'),
      box('How nextCursor works', `${c('rows.slice(0, q.limit)')} drops the lookahead row; if ${c('rows.length > q.limit')}, the last item’s ${c('id')} becomes ${c('nextCursor')}, else ${c('null')}.`, 'xanh'),
    ),
  },

  {
    t: 'Walking 5 bookings with limit = 2 (real run)',
    body: `${cursorWalkSvg()}
${term(`GET /bookings?limit=2 → 200 {"items":[{"id":1,…},{"id":2,…}],"nextCursor":2}
GET /bookings?limit=2&cursor=2 → 200 {"items":[{"id":3,…},{"id":4,…}],"nextCursor":4}
GET /bookings?limit=2&cursor=4 → 200 {"items":[{"id":5,…}],"nextCursor":null}
GET /bookings?limit=1000000 → 400
  {"message":["limit must not be greater than 100"],"error":"Bad Request","statusCode":400}`, { sm: true, hl: [3, 4, 5] })}
<p style="font-size:20px;margin:0">Pages come back as <b>2 + 2 + 1</b> with <code class="i">nextCursor: null</code> at the end, and <code class="i">limit=1000000</code> is rejected with <b>400</b> before any SQL runs.</p>`,
  },

  {
    t: 'Common traps: wrong vs right',
    giua: true,
    body: vsd(
      `<ul style="font-size:20px;gap:6px"><li>Return ${c('e.message')} directly in JSON — leaks ORM, constraints, and schema (<b>OWASP API8</b>)</li><li>Only check “exists?” before ${c('create()')} without catching ${c('P2002')} — racy (Lesson 6.5)</li></ul>`,
      `<ul style="font-size:20px;gap:6px"><li>Map known codes (${c('P2002/P2025/P2003')}) to <b>409/404</b>; keep raw details in server logs only</li><li>Treat the DB unique constraint as the <b>guarantee</b>; a pre-check is only an early hint</li></ul>`,
      '✗ Wrong — Database errors', '✓ Right — Database errors',
    ) +
    vsd(
      `<ul style="font-size:20px;gap:6px"><li>Expose ${c('findMany()')} with no ceiling — one client asking for ${c('limit=1000000')} drains memory</li><li>Run a second ${c('COUNT(*)')} query on every page just to draw a “Next” button</li></ul>`,
      `<ul style="font-size:20px;gap:6px"><li>Validate ${c('PageQuery')} with ${c('@Max(100)')} so bad limits fail with <b>400</b> before hitting Postgres</li><li>Fetch ${c('take: limit + 1')} and resume via ${c('cursor: { id }')} + ${c('skip: 1')} on a unique column</li></ul>`,
      '✗ Wrong — List pagination', '✓ Right — List pagination',
    ) +
    box('Rule of thumb', 'Let PostgreSQL enforce data invariants and DTO validation enforce query bounds — filters and cursors simply turn those guarantees into clean HTTP contracts.', 'lam'),
  },

  {
    t: 'Security & on the job: one format, two readers',
    giua: true,
    body: `${twoReadersSvg()}
${two(
  box('Security lens — OWASP API8:2023', 'Verbose error messages are a classic <b>Security Misconfiguration</b>. Stack traces, SQL errors, and index names belong in structured server logs, never in HTTP responses.', 'do2'),
  box('On the job — Never rename a code', `Frontend teams build error UX on your ${c('code')} field (${c('UNIQUE_VIOLATION')}, ${c('NOT_FOUND')}, ${c('BOOKING_CONFLICT')}). Agree early in OpenAPI (Lesson 4.4); once shipped, only edit human ${c('title')}.`, 'xanh'),
)}`,
  },

  {
    t: 'Exercise & solution: the same filter in TypeORM',
    body: `<p style="font-size:19px;margin:0"><b>Exercise (TypeORM):</b> Map duplicate → 409, FK → 409, too long → 400, and <code class="i">findOneByOrFail</code> → 404:</p>
${ts(`const PG: Record<string, [number, string]> = { '23505': [409, 'UNIQUE_VIOLATION'],
  '23503': [409, 'STILL_REFERENCED'], '22001': [400, 'VALUE_TOO_LONG'] };
@Catch(QueryFailedError, EntityNotFoundError)
class TypeOrmErrorFilter implements ExceptionFilter {
  catch(e: QueryFailedError | EntityNotFoundError, host: ArgumentsHost) {
    const [status, code] = e instanceof EntityNotFoundError
      ? [404, 'NOT_FOUND'] : PG[(e.driverError as any).code] ?? [500, 'INTERNAL'];
    host.switchToHttp().getResponse().status(status)
      .type('application/problem+json').json({ status, code });
  } }`, { sm: true, hl: [1, 3, 6, 7] })}
${term(`$ node dist/b64/bt-typeorm.js
POST /rooms {"code":"LB-101","capacity":20} → 201 {"identifiers":[{"id":3}],…}
POST /rooms {"code":"LB-101","capacity":20} → 409 {"status":409,"code":"UNIQUE_VIOLATION"}
POST /rooms/xem {"id":999} → 404 {"status":404,"code":"NOT_FOUND"}`, { sm: true, hl: [3, 4] })}
${box('', `TypeORM puts PostgreSQL SQLSTATE in ${c('driverError.code')} and throws ${c('EntityNotFoundError')} for ${c('…OrFail')}. Mapping by SQLSTATE works for <b>any</b> PostgreSQL library.`, 'xanh')}`,
  },

  {
    t: 'Interviewers will ask — check yourself',
    giua: true,
    body: steps([
      'A unique constraint fails — which HTTP status should the API return, and why not 500 or 400?',
      'Why should you never return the raw exception message in an API response?',
      'Should you check “exists?” before inserting instead of catching <code class="i">P2002</code>?',
      'How do you know whether a next page exists without running <code class="i">COUNT(*)</code>?',
    ]) +
    box('Answers',
      `<div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;font-size:20px;line-height:1.38">` +
      `<div><b>1)</b> <b>409 Conflict</b> with a stable code — not 500 (not a server bug) and not 400 (input is well-formed, conflicts with current state).</div>` +
      `<div><b>2)</b> Leaks ORM, constraint, and table names (<b>OWASP API8:2023</b>) — log raw details internally and return a sanitized JSON body.</div>` +
      `<div><b>3)</b> A pre-check alone is racy under concurrency (Lesson 6.5) — the DB unique constraint + catching ${c('P2002')} is the guarantee.</div>` +
      `<div><b>4)</b> Fetch ${c('limit + 1')} rows — if the extra lookahead row comes back, a next page exists (no ${c('COUNT(*)')} query needed).</div>` +
      `</div>`, 'xanh'),
  },

  {
    t: 'Key terms & Summary',
    giua: true,
    body: two(
      bang(['Term', 'Meaning'], [
        [c('P2002 / 23505'), 'Unique constraint violated ⇒ <b>409</b>'],
        [c('P2025'), 'Required record not found ⇒ <b>404</b>'],
        [c('P2003 / 23503'), 'Foreign key still referenced ⇒ <b>409</b>'],
        [c('originalCode'), 'PG SQLSTATE under Prisma 7 adapter'],
        ['Cursor pagination', c('cursor + skip: 1') + ', ' + c('take: limit + 1')],
        ['OWASP API8:2023', 'Misconfiguration incl. verbose errors'],
      ], { co: 18, crit: true, cap: 'Key terms' }),
      cot(
        box('Summary', `<ul style="font-size:19px;margin:4px 0 0;gap:5px">
<li>No filter → all 500s; naive filter → leaks internals</li>
<li>Map known Prisma/SQLSTATE codes to 409/404; unknown → log &amp; 500</li>
<li>Translate domain conflicts in the service layer</li>
<li>Lists: <code class="i">@Max(100)</code>, <code class="i">take: limit + 1</code>, unique cursor</li>
</ul>`, 'lam'),
        box('Next &amp; related', '<b>Next: Lesson 6.5</b> — Transactions &amp; race conditions.<br>Also see: NestJS 3.2 · Prisma 12.2 · API Design 3.1–3.2.', 'xanh'),
      ),
      'r64',
    ),
  },
]);
