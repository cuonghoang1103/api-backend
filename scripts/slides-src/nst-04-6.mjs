/**
 * nst-04-6 — NestJS · Chapter 4 · Lesson 4.6 "Project milestone 4: DTOs, validation and API docs for your topic"
 * Nguồn: ngu-canh/bai-web.html (lab-booking worked example, real Vitest 4.1.12, curl, and grep outputs).
 */
import {
  lamDeck, ts, json, term, bang, two, cot, box, steps, icards, iconSvg, layers, flow, vsd, c, cap,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-04-6',
  code: 'NEST 4.6',
  title: 'Milestone 4: DTOs, validation & API docs',
  sub: 'Validated inputs · explicit copies · allow-list outputs · RFC 9457 · /docs',
};

/* SVG 1: Everyday analogy — airport customs checkpoint (input inspection + sealed export list). */
const customsSvg = () => `<svg viewBox="0 0 1110 260" width="1110" height="260" font-family="Arial">
  <defs><marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="22" width="264" height="216" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="142" y="56" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Incoming Suitcase</text>
  <text x="142" y="80" text-anchor="middle" font-size="16" fill="#555">raw client JSON body</text>
  <rect x="24" y="96" width="236" height="32" rx="6" fill="#fff" stroke="#9ec0de" stroke-width="1.5"/>
  <text x="142" y="118" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">roomId: 1 ✓</text>
  <rect x="24" y="136" width="236" height="32" rx="6" fill="#fff" stroke="#9ec0de" stroke-width="1.5"/>
  <text x="142" y="158" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">attendees: 20 ✓</text>
  <rect x="24" y="176" width="236" height="38" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="142" y="201" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">status: APPROVED ✗</text>

  <line x1="280" y1="130" x2="350" y2="130" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar1)"/>
  <text x="315" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">≤ 16 KB</text>

  <rect x="358" y="10" width="394" height="240" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="555" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Customs Checkpoint</text>
  <text x="555" y="70" text-anchor="middle" font-size="16" fill="#555">self-defending API boundary</text>
  <rect x="376" y="88" width="358" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="555" y="114" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">1. Inspect every input field</text>
  <text x="555" y="138" text-anchor="middle" font-size="16" fill="#555">DTO + Pipe → 400 on unknown/bad keys</text>
  <rect x="376" y="164" width="358" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="190" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">2. Pack allow-listed output only</text>
  <text x="555" y="214" text-anchor="middle" font-size="16" fill="#555">@Exclude / @Expose hides server fields</text>

  <line x1="758" y1="130" x2="828" y2="130" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar1)"/>
  <text x="793" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">clean</text>

  <rect x="836" y="22" width="264" height="216" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="968" y="56" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Sealed Export Box</text>
  <text x="968" y="80" text-anchor="middle" font-size="16" fill="#555">BookingResponse JSON</text>
  <rect x="850" y="96" width="236" height="32" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="968" y="118" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">id, roomId, start, end</text>
  <rect x="850" y="136" width="236" height="32" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="968" y="158" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">status: PENDING ✓</text>
  <rect x="850" y="176" width="236" height="38" rx="6" fill="#f5f5f5" stroke="#999" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="968" y="201" text-anchor="middle" font-size="16" fill="#777" font-family="Menlo,monospace">createdBy hidden</text>
</svg>`;

/* SVG 2: Milestone 3 (open) vs Milestone 4 (self-defending). */
const beforeAfterSvg = () => `<svg viewBox="0 0 1110 220" width="1110" height="220" font-family="Arial">
  <defs><marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="522" height="204" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="269" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Milestone 3 — Open Contract</text>
  <rect x="26" y="54" width="486" height="42" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="40" y="81" font-size="16" fill="#333"><tspan font-weight="700" fill="#a52a1d">1. Input:</tspan> Omit&lt;Booking, 'id'&gt; — erased at runtime</text>
  <rect x="26" y="106" width="486" height="42" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="40" y="133" font-size="16" fill="#333"><tspan font-weight="700" fill="#a52a1d">2. Copy:</tspan> Object.assign / ...dto → overwrites id</text>
  <rect x="26" y="158" width="486" height="42" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="40" y="185" font-size="16" fill="#333"><tspan font-weight="700" fill="#a52a1d">3. Output:</tspan> raw entity leaks createdBy · no /docs</text>

  <line x1="536" y1="110" x2="572" y2="110" stroke="#b85a2b" stroke-width="4" marker-end="url(#ar2)"/>

  <rect x="580" y="8" width="522" height="204" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="841" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Milestone 4 — Self-Defending</text>
  <rect x="598" y="54" width="486" height="42" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="612" y="81" font-size="16" fill="#333"><tspan font-weight="700" fill="#1f6b40">1. Input:</tspan> DTO class + global APP_PIPE → 400</text>
  <rect x="598" y="106" width="486" height="42" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="612" y="133" font-size="16" fill="#333"><tspan font-weight="700" fill="#1f6b40">2. Copy:</tspan> explicit fields · server sets status</text>
  <rect x="598" y="158" width="486" height="42" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="612" y="185" font-size="16" fill="#333"><tspan font-weight="700" fill="#1f6b40">3. Output:</tspan> @Expose() DTO + dev-only /docs</text>
</svg>`;

/* SVG 3: Format validation (DTO) vs time/domain validation (Service + Clock). */
const splitRulesSvg = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <defs><marker id="ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="8" width="490" height="156" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="255" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">CreateBookingDto — Shape &amp; Format</text>
  <text x="28" y="70" font-size="16" fill="#333">• <tspan font-weight="700">roomId</tspan> ≥ 1, <tspan font-weight="700">attendees</tspan> 1..200 (integers)</text>
  <text x="28" y="98" font-size="16" fill="#333">• <tspan font-weight="700">studentId</tspan> matches /^SE\\d{6}$/</text>
  <text x="28" y="126" font-size="16" fill="#333">• <tspan font-weight="700">@KhungGio()</tspan>: ISO + TZ, real date, 30-min step</text>
  <text x="28" y="152" font-size="16" fill="#245077" font-weight="700">Stateless — needs no Clock or storage</text>

  <line x1="506" y1="86" x2="600" y2="86" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar3)"/>
  <text x="553" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">valid</text>
  <text x="553" y="108" text-anchor="middle" font-size="16" fill="#666">shape</text>

  <rect x="610" y="8" width="490" height="156" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="855" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">BookingsService + Clock — Domain</text>
  <text x="628" y="70" font-size="16" fill="#333">• <tspan font-weight="700">Not in the past</tspan>: checks injected Clock (M2)</text>
  <text x="628" y="98" font-size="16" fill="#333">• <tspan font-weight="700">No overlap</tspan>: throws 409 BOOKING_CONFLICT</text>
  <text x="628" y="126" font-size="16" fill="#333">• <tspan font-weight="700">Server fields</tspan>: sets status='PENDING', createdBy</text>
  <text x="628" y="152" font-size="16" fill="#1f6b40" font-weight="700">Testable — tests freeze Clock to any date</text>
</svg>`;

/* SVG 4: Why JS Date silently rolls over 2027-02-30 and how KhungGio catches it. */
const dateRolloverSvg = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <defs><marker id="ar4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="18" width="320" height="136" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="168" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">1. Client sends fake date</text>
  <text x="168" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">2027-02-30T07:30+07:00</text>
  <text x="168" y="124" text-anchor="middle" font-size="16" fill="#555">v.slice(0, 10) = "2027-02-30"</text>

  <line x1="334" y1="86" x2="390" y2="86" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar4)"/>
  <text x="362" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Date</text>

  <rect x="398" y="18" width="310" height="136" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="553" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. JS silently rolls over!</text>
  <text x="553" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">tai → 2027-03-02T07:30</text>
  <text x="553" y="124" text-anchor="middle" font-size="16" fill="#555">t.getTime() is NOT NaN!</text>

  <line x1="714" y1="86" x2="770" y2="86" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar4)"/>
  <text x="742" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">check</text>

  <rect x="778" y="18" width="324" height="136" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="940" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. Caught by @KhungGio()</text>
  <text x="940" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">2027-03-02 !== 2027-02-30</text>
  <text x="940" y="124" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">returns false → 400 naming field</text>
</svg>`;

/* SVG 5: Output allow-list sieve (Booking -> ClassSerializerInterceptor -> BookingResponse). */
const allowListSvg = () => `<svg viewBox="0 0 1110 138" width="1110" height="138" font-family="Arial">
  <defs><marker id="ar5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="326" height="122" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="171" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Internal Booking Entity</text>
  <text x="171" y="62" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">id, roomId, start, end</text>
  <text x="171" y="86" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">attendees, status</text>
  <text x="171" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">studentId, note, createdBy</text>

  <line x1="338" y1="69" x2="384" y2="69" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar5)"/>

  <rect x="392" y="8" width="326" height="122" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Allow-List Serializer</text>
  <text x="555" y="68" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">@Exclude() on class</text>
  <text x="555" y="94" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700" font-family="Menlo,monospace">@Expose() per safe field</text>
  <text x="555" y="118" text-anchor="middle" font-size="16" fill="#555">ClassSerializerInterceptor</text>

  <line x1="722" y1="69" x2="768" y2="69" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar5)"/>

  <rect x="776" y="8" width="326" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="939" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">BookingResponse JSON</text>
  <text x="939" y="62" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">id, roomId, start, end</text>
  <text x="939" y="86" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">attendees, status</text>
  <text x="939" y="114" text-anchor="middle" font-size="16" fill="#666">new internal fields stay hidden</text>
</svg>`;

/* Helper for numbered step lists starting at any number (used for 2-column 8-step roadmap). */
const stepsFrom = (start, items) => `<div class="steps">${items.map((t, i) =>
  `<div style="font-size:20px"><span class="n">${start + i}</span><span>${t}</span></div>`).join('')}</div>`;

export const slides = lamDeck({ chuong: 'Chapter 4 — DTOs', bai: '4.6' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Milestone 4: DTOs,<br>validation &amp; API docs',
    sub: 'A contract that defends itself — validated inputs,<br>allow-list outputs, and OpenAPI docs at /docs.',
  },

  /* 2. Learning & Milestone Goals */
  {
    t: 'What you will build in Milestone 4',
    body: `<p style="margin:0;font-size:23px">Upgrade your Milestone 3 API into a <b>self-defending contract</b> — walked through on <b>lab-booking</b>, then applied to your own topic.</p>
${icards([
  [iconSvg('<path d="M12 2l7 4v6c0 5-3.5 9-7 10-3.5-1-7-5-7-10V6l7-4z"/><path d="M9 12l2 2 4-4"/>', '#336791'),
    'Validated input DTOs', `Every ${c('@Body()')} uses a DTO class + global ${c('ValidationPipe')} (${c('APP_PIPE')}) rejecting unknown fields.`],
  [iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 9h8M8 13h6"/>', '#e08a1e'),
    'Explicit service mapping', `Delete every ${c('Object.assign')} and ${c('...dto')}; the server owns ${c('status')} and ${c('createdBy')}.`],
  [iconSvg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>', '#2f7d4f'),
    'Allow-list responses', `${c('@Exclude()')} + ${c('@Expose()')} response DTOs so internal fields never leak out.`],
  [iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>', '#b85a2b'),
    'RFC 9457 &amp; /docs', `Expose ${c('errors[]')} in ${c('ProblemFilter')}, dev-only Swagger UI, 16 KB body limit &amp; e2e tests.`],
], 2, { fs: 19 })}
${box('Why Milestone 4 matters', `After Milestone 3 you have one error format, logs, and a default-deny API-key guard — yet interfaces and ${c('Omit<Entity>')} disappear at runtime (Lesson 4.1), leaving every body unvalidated.`, 'lam')}`,
  },

  /* 3. Everyday Analogy FIRST */
  {
    t: 'Everyday example: an airport customs checkpoint',
    body: `${customsSvg()}
<p style="margin:0;font-size:22px">A <b>self-defending contract</b> works like customs: every bag coming in is checked against declared rules (contraband is rejected on the spot), and every box going out is sealed with an explicit allow-list.</p>
${two(
  box('Input defense (border in)', `Extra fields like ${c('status: "APPROVED"')} are rejected with <b>400</b> before reaching your service.`, 'xanh'),
  box('Output defense (border out)', `Internal fields like ${c('createdBy')} stay on the server — even if someone adds a column later.`, 'lam'),
)}`,
  },

  /* 4. Before vs After (Milestone 3 Audit) */
  {
    t: 'Before vs After: auditing Milestone 3',
    body: `${beforeAfterSvg()}
${term(`$ grep -rnE 'Object.assign|\\.\\.\\.(dto|b)\\b|import type .*Dto' src/ --include='*.ts' | grep -v spec
src/rooms/rooms.service.ts:15:    const room = { id: this.nextId++, ...dto };
src/rooms/rooms.service.ts:27:    if (room) Object.assign(room, dto); // ⚠ chương 4: DTO + whitelist…
src/bookings/bookings.service.ts:21:    const moi = { id: this.nextId++, ...b };`, { sm: true, hl: [2, 3, 4], title: 'terminal · Milestone 3 audit (lab-booking)' })}
${box('The fourth silent hole', `${c("BookingsController.create(@Body() b: Omit<Booking, 'id'>)")} used a TypeScript <b>type</b>, not a class — so Nest accepted any JSON payload without complaint.`, 'do2')}`,
  },

  /* 5. The 8-Step Roadmap */
  {
    t: 'The 8-step Milestone 4 roadmap',
    body: `${two(
      stepsFrom(1, [
        `Install ${c('npm i @nestjs/swagger')} (<span style="white-space:nowrap">${c('class-validator')}</span> &amp; <span style="white-space:nowrap">${c('class-transformer')}</span> ship with Nest&nbsp;12).`,
        `Per resource: ${c('CreateXDto')} (type check closest to name) &amp; ${c('UpdateXDto = PartialType(CreateXDto)')} from ${c('@nestjs/swagger')}.`,
        `Register ${c('ValidationPipe')} via ${c('APP_PIPE')} in ${c('AppModule')}: whitelist, forbid, transform, stopAtFirstError.`,
        `Copy fields explicitly in services; delete every ${c('Object.assign')} &amp; ${c('...dto')}. Server sets ${c('status')}, ${c('createdBy')}.`,
      ]),
      stepsFrom(5, [
        `Add a response DTO per resource (${c('@Exclude()')} + ${c('@Expose()')}) via <span style="white-space:nowrap">${c('@SerializeOptions({ type })')}</span>.`,
        `Update Milestone 3's ${c('ProblemFilter')} so validation messages go into an ${c('errors[]')} array.`,
        `Enable Swagger plugin in ${c('nest-cli.json')}, mount ${c('/docs')} outside production, set security scheme &amp; <b>16&nbsp;KB</b> limit.`,
        `Write e2e tests (unknown field, bad date, exact keys, safe PATCH) and commit Milestone 4.`,
      ]),
    )}
${box('How to follow along', 'The next slides walk through every step on <b>lab-booking</b> (rooms &amp; bookings). Apply the same pattern to your own project resources.', 'lam')}`,
  },

  /* 6. Rooms: CreateRoomDto & UpdateRoomDto */
  {
    t: 'Rooms: CreateRoomDto &amp; UpdateRoomDto',
    body: `${two(
      ts(`import { IsIn, IsInt, Matches, Max, Min }
  from 'class-validator';

export class CreateRoomDto {
  /** Mã phòng, ví dụ AL-201 */
  @Matches(/^[A-Z]{2}-\\d{3}$/, {
    message: 'code dạng AL-201',
  }) code: string;
  @IsIn(['Alpha', 'Beta', 'Gamma', 'Delta'])
  building: string;
  /** Sức chứa (người) */
  @Max(200) @Min(1) @IsInt() capacity: number;
}`, { sm: true, hl: [6, 12] }),
      cot(
        ts(`import { PartialType }
  from '@nestjs/swagger';
import { CreateRoomDto }
  from './create-room.dto.js';

export class UpdateRoomDto
  extends PartialType(CreateRoomDto) {}`, { sm: true, hl: [1, 2, 7] }),
        box('Why @nestjs/swagger?', `Importing ${c('PartialType')} from ${c('@nestjs/swagger')} preserves <b>both</b> validation decorators and OpenAPI property schemas.`, 'xanh'),
      ),
      'r64',
    )}
${box('Two silent gotchas', `1) Put the <b>type check closest to the property</b> (${c('@Max(200) @Min(1) @IsInt()')} runs bottom-up). 2) Import DTOs as <b>values</b> — never ${c('import type')}, or runtime metadata vanishes.`, 'do2')}`,
  },

  /* 7. Explicit Service Copy (RoomsService) */
  {
    t: 'Explicit service copy: killing mass assignment',
    body: `${vsd(
      `${ts(`// rooms.service.ts (Milestone 3)
const room = { id: this.nextId++, ...dto };

if (room) Object.assign(room, dto);
// ⚠ { id: 99 } overwrites the room's id!`, { sm: true, hl: [2, 4] })}
<p style="font-size:19px;margin:10px 0 0">Spreading or ${c('Object.assign')} blindly copies <b>every property</b> — a single pipe misconfiguration lets attackers overwrite ${c('id')}, ${c('status')}, or ${c('createdBy')}.</p>`,
      ts(`create(dto: CreateRoomDto): Room {
  const room: Room = { id: this.nextId++,
    code: dto.code, building: dto.building,
    capacity: dto.capacity };
  this.rooms.push(room); return room;
}
// update(id, dto): skip omitted fields
if (dto.code !== undefined)
  room.code = dto.code;
if (dto.building !== undefined)
  room.building = dto.building;
if (dto.capacity !== undefined)
  room.capacity = dto.capacity;`, { sm: true, hl: [8, 10, 12] }),
      '✗ Milestone 3 — Mass assignment risk',
      '✓ Milestone 4 — Explicit field copy',
    )}
${box('Why check !== undefined on PATCH?', `With ${c('transform: true')}, fields the client did not send still exist as ${c('undefined')} on the DTO instance. Guarding with ${c('!== undefined')} keeps untouched fields intact when patching a single field.`, 'lam')}`,
  },

  /* 8. Bookings: DTO Format Rules vs Service + Clock */
  {
    t: 'Bookings: format rules in DTO vs Clock in service',
    body: `${splitRulesSvg()}
${ts(`export class CreateBookingDto {
  @Min(1) @IsInt() roomId: number;
  @Matches(/^SE\\d{6}$/, { message: 'studentId dạng SE + 6 chữ số' })
  studentId: string;
  @KhungGio() start: string;
  @KhungGio() end: string;
  @Max(200) @Min(1) @IsInt() attendees: number;
  @IsOptional() @Length(0, 300) @IsString() note?: string;
}`, { sm: true, hl: [5, 6] })}
${box('Why keep "not in the past" out of the DTO?', `A DTO decorator cannot inject ${c('Clock')} (Milestone 2), so calling ${c('new Date()')} inside it would break tests over time. Keep format rules in the DTO and clock rules in the service.`, 'xanh')}`,
  },

  /* 9. Custom Decorator @KhungGio() & JS Date Rollover */
  {
    t: 'Custom decorator @KhungGio(): catching Date rollover',
    body: `${ts(`const ISO_CO_MUI = /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}(:\\d{2})?(Z|[+-]\\d{2}:\\d{2})$/;
// Inside registerDecorator({ name: 'khungGio', validator: { ... } })
validate(v: unknown) {
  if (typeof v !== 'string' || !ISO_CO_MUI.test(v)) return false;
  const t = new Date(v);
  if (Number.isNaN(t.getTime())) return false;
  const m = /([+-])(\\d{2}):(\\d{2})$/.exec(v);
  const lech = m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0;
  const tai = new Date(t.getTime() + lech * 60_000);
  if (tai.toISOString().slice(0, 10) !== v.slice(0, 10)) return false;
  return t.getUTCMinutes() % 30 === 0 && t.getUTCSeconds() === 0;
}`, { sm: true, hl: [1, 10, 11] })}
${dateRolloverSvg()}`,
  },

  /* 10. Global ValidationPipe via APP_PIPE */
  {
    t: 'Global ValidationPipe via APP_PIPE',
    body: `${ts(`// app.module.ts — providers
{
  provide: APP_PIPE, // inside AppModule ⇒ e2e tests load the exact same pipe
  useFactory: () => new ValidationPipe({
    whitelist: true, forbidNonWhitelisted: true, transform: true,
    stopAtFirstError: true,
    validationError: { target: false, value: false },
  }),
},`, { sm: true, hl: [3, 5, 7] })}
${bang(['Option', 'What it enforces'], [
  [c('whitelist: true'), 'Strips any property that has no validation decorator'],
  [c('forbidNonWhitelisted: true'), 'Rejects unknown fields with <b>400</b> instead of silently dropping them'],
  [c('transform: true'), `Converts plain JSON into DTO class instances (needed by ${c('UpdateRoomDto')})`],
  [c('stopAtFirstError: true'), 'Stops at first failing rule per property — avoids noisy error cascades'],
  [`<span style="white-space:nowrap">${c('validationError: { target: false, value: false }')}</span>`, 'Never echoes raw input objects or rejected values in error payloads'],
], { crit: true, co: 18 })}`,
  },

  /* 11. Output Allow-List: BookingResponse & BookingsController */
  {
    t: 'Output allow-list: BookingResponse &amp; controller',
    body: `${allowListSvg()}
${two(
  cot(
    ts(`@Exclude()
export class BookingResponse {
  @Expose() id: number;
  @Expose() roomId: number;
  @Expose() start: string;
  @Expose() end: string;
  @Expose() attendees: number;
  @Expose()
  status: 'PENDING'|'APPROVED'|'REJECTED';
}`, { sm: true, hl: [1, 3] }),
    box('', `<b>Server-owned:</b> ${c('bookings.service.ts')} copies fields explicitly and sets <span style="white-space:nowrap">${c("status: 'PENDING'")}</span> + ${c('createdBy')}.`, 'lam'),
  ),
  ts(`@ApiSecurity('api-key')
@Controller('bookings')
@UseInterceptors(ClassSerializerInterceptor)
@SerializeOptions({ type: BookingResponse })
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}
  @Post() create(@Body() b: CreateBookingDto): BookingResponse {
    return this.bookings.create(b, 'api-key');
  }
  @Get('room/:roomId') byRoom(
    @Param('roomId', ParseIntPipe) id: number,
  ): BookingResponse[] { return this.bookings.findByRoom(id); }
}`, { sm: true, hl: [3, 4, 7] }),
  'r46',
)}`,
  },

  /* 12. The Trap: ProblemFilter Swallowed Validation Messages */
  {
    t: 'The trap: ProblemFilter broke RFC 9457',
    body: `${layers([
      { t: 'ValidationPipe', s: 'throws BadRequestException', mau: '#336791', ben: 'body.message is string[] (array!)' },
      { t: 'ProblemFilter (M3)', s: 'put message into detail', mau: '#c0392b', ben: 'RFC 9457 requires detail to be string' },
      { t: 'ProblemFilter (M4)', s: 'detail = string · errors = []', mau: '#2f7d4f', ben: 'RFC 9457 allows extension members' },
    ], { bh: 50, gap: 20, fs: 20, mui: ['throws 400', 'fixed in M4'] })}
${vsd(
  `${json(`{
  "status": 400,
  "detail": ["property status should not exist"]
}`, { sm: true, hl: [3] })}
<p style="font-size:18px;margin:6px 0 0">Typed clients expecting ${c('string')} break; banners glue messages with commas.</p>`,
  `${json(`{
  "status": 400,
  "detail": "Dữ liệu gửi lên không hợp lệ",
  "errors": ["property status should not exist"]
}`, { sm: true, hl: [3, 4] })}
<p style="font-size:18px;margin:6px 0 0">${c('detail')} stays a sentence; ${c('errors')} carries per-field messages.</p>`,
  '✗ Milestone 3 — array in detail',
  '✓ Milestone 4 — RFC 9457 extension',
)}
<p style="font-size:20px;margin:0"><b>Lesson:</b> Whenever you add a new layer (${c('ValidationPipe')}), re-check the layers around it (${c('ProblemFilter')}).</p>`,
  },

  /* 13. Fixing ProblemFilter & Real curl Output */
  {
    t: 'Fixing ProblemFilter &amp; real curl output',
    body: `${ts(`// common/problem.filter.ts — inside catch()
const msg = typeof body === 'string'
  ? body : (body as any)?.message ?? (err as any)?.message;
const errors = Array.isArray(msg) ? msg : undefined;
const detail = status >= 500 ? 'Lỗi phía máy chủ — đã ghi log.'
  : errors ? 'Dữ liệu gửi lên không hợp lệ' : msg;`, { sm: true, hl: [4, 6] })}
${term(`$ curl -s -XPOST localhost:3000/bookings $K -d '{"roomId":1,…,"attendees":20,"status":"APPROVED"}'
{"type":"https://lab-booking.example/errors/400","title":"BadRequestException","status":400,
 "detail":"Dữ liệu gửi lên không hợp lệ","instance":"/bookings",
 "requestId":"bf17656e-ffcb-473e-8284-eead73be7819",
 "errors":["property status should not exist"]}
$ curl -s -XPOST localhost:3000/bookings $K -d '{"roomId":1,…,"attendees":20}'
{"id":1,"roomId":1,"start":"2027-01-05T07:30:00+07:00","end":"2027-01-05T09:30:00+07:00",
 "attendees":20,"status":"PENDING"}`, { sm: true, hl: [5, 8], title: 'terminal · real curl run (lab-booking)' })}
${box('Both borders proven live', `1st call: forging <span style="white-space:nowrap">${c('status: "APPROVED"')}</span> returns <b>400 problem+json</b> with ${c('errors[]')}. 2nd call: server sets <span style="white-space:nowrap">${c('status: "PENDING"')}</span> and hides ${c('createdBy')}.`, 'xanh')}`,
  },

  /* 14. Swagger /docs, Security Scheme & 16 KB Body Limit */
  {
    t: 'Swagger /docs, security scheme &amp; 16 KB limit',
    body: `${two(
      ts(`// src/main.ts
const app = await NestFactory
  .create<NestExpressApplication>(AppModule);
app.useBodyParser('json', { limit: '16kb' });
if (process.env.NODE_ENV !== 'production') {
  const cfg = new DocumentBuilder()
    .setTitle('lab-booking API').setVersion('0.4.0')
    .addApiKey({ type: 'apiKey', in: 'header',
      name: 'x-api-key' }, 'api-key')
    .build();
  const doc = SwaggerModule.createDocument(app, cfg);
  SwaggerModule.setup('docs', app, doc);
}
await app.listen(process.env.PORT ?? 3000);`, { sm: true, hl: [4, 5, 8, 9] }),
      cot(
        json(`{
  "compilerOptions": {
    "deleteOutDir": true,
    "plugins": [{
      "name": "@nestjs/swagger",
      "options": {
        "introspectComments": true,
        "classValidatorShim": true
      }
    }]
  }
}`, { sm: true, hl: [5, 7, 8] }),
        cap('nest-cli.json — turns JSDoc &amp; class-validator rules into OpenAPI schemas'),
      ),
      'r64',
    )}
${two(
  box('Body cap: 16 KB', `Rejects oversized JSON payloads before parsing — basic DoS hygiene at the edge.`, 'do2'),
  box('Dev-only /docs + guard match', `Disabled when ${c('NODE_ENV=production')}; declares <span style="white-space:nowrap">${c('x-api-key')}</span> now (Bearer JWT comes in Chapter 7).`, 'lam'),
)}`,
  },

  /* 15. e2e Tests: Proving the Contract */
  {
    t: 'e2e tests: proving the contract defends itself',
    body: `${ts(`const m = await Test.createTestingModule({ imports: [AppModule] })
  .overrideProvider(Clock)
  .useValue({ now: () => new Date('2026-12-01T00:00:00Z') }).compile();
// ...
it('tự đặt status ⇒ 400, lỗi theo dạng problem+json có errors[]', async () => {
  const r = await http().post('/bookings').set('x-api-key', 'test-key')
    .send({ ...B, status: 'APPROVED' }).expect(400);
  expect(r.body.errors).toEqual(['property status should not exist']);
});`, { sm: true, hl: [2, 3, 7, 8] })}
${bang(['Test case', 'Request input', 'Expected result'], [
  ['1. Forged status', c("{ ...B, status: 'APPROVED' }"), `<b>400</b> problem+json · ${c("errors: ['property status should not exist']")}`],
  ['2. Fake date / no TZ', `${c('2027-02-30…+07:00')}, no TZ`, `<b>400</b> · ${c('errors')} matches ${c('/^start:/')} and ${c('/^end:/')}`],
  ['3. Valid booking', `valid ${c('B')} (no status)`, `<b>201</b> · exact 6 keys, ${c("status: 'PENDING'")}, no ${c('createdBy')}`],
  ['4. Safe PATCH room', `${c('{ id: 99 }')} then ${c('{ capacity: 35 }')}`, `<b>400</b> on ${c('id')}; <b>200</b> keeps ${c('code')} &amp; ${c('building')}`],
  ['5. Invalid room', `${c('al201')}, ${c('Omega')}, ${c('capacity: 0')}`, `<b>400</b> · ${c('errors')} has length <b>3</b>`],
], { crit: true, co: 17 })}`,
  },

  /* 16. Real Verification Run: Vitest & grep */
  {
    t: 'Real verification run: Vitest &amp; grep audit',
    body: `${term(`$ npx vitest run --reporter=verbose
 RUN  v4.1.12 moc4
 … (6 Milestone 2–3 tests passed: Clock, 409 conflict, @Public, ParseIntPipe, 401)
 ✓ tự đặt status ⇒ 400, lỗi theo dạng problem+json có errors[] 37ms
 ✓ ngày 30/02 và giờ không múi ⇒ 400 đúng trường 6ms
 ✓ hợp lệ ⇒ 201, status do server đặt, không lộ createdBy 4ms
 ✓ PATCH phòng: không ghi đè id, trường không gửi giữ nguyên 6ms
 ✓ tạo phòng sai luật ⇒ 400 3ms
 Test Files  3 passed (3)
      Tests  11 passed (11)`, { sm: true, hl: [4, 5, 6, 7, 8, 10], title: 'terminal · Vitest 4.1.12 (lab-booking)' })}
${term(`$ grep -rnE 'Object.assign|\\.\\.\\.(dto|b)\\b|import type .*Dto' src/ \\
  --include='*.ts' | grep -v spec; echo "(exit $?)"
(exit 1)`, { sm: true, hl: [3], title: 'terminal · zero unsafe spreads or type-only DTO imports' })}
${box('Green across all milestones', `All <b>11 tests</b> pass (Milestone 2–3 regressions stay green) and ${c('grep')} exiting <b>1</b> confirms zero unsafe copies remain.`, 'xanh')}`,
  },

  /* 17. README Contract & Pre-Commit Checklist */
  {
    t: 'README contract &amp; pre-commit checklist',
    body: `${bang(['README section', 'What your Milestone 4 API promises'], [
      ['Docs', `${c('GET /docs')} (UI), ${c('GET /docs-json')} (OpenAPI) — disabled when ${c('NODE_ENV=production')}`],
      ['Validation', `Global ${c('ValidationPipe')} (${c('APP_PIPE')}): whitelist + forbidNonWhitelisted + transform; body ≤ <b>16 KB</b>`],
      ['Error format', `<b>400</b> ${c('application/problem+json')}, ${c('detail')} = summary sentence, ${c('errors')} = per-field list`],
      ['Date &amp; time', `ISO 8601 with <b>mandatory timezone</b> (${c('+07:00')} or ${c('Z')}), 30-minute step`],
      ['Responses', `Allow-list DTO (${c('BookingResponse')}) — internal fields (${c('createdBy')}) never leave the server`],
    ], { crit: true, co: 19, cap: 'Add "## API Contract (Milestone 4)" to README.md' })}
${box('Self-check before committing (7 checks)', `① Every ${c('@Body()')} uses a DTO class imported as a value · ② Unknown field returns <b>400</b> on every route · ③ ${c('PATCH')} one field leaves others unchanged (tested) · ④ Zero ${c('Object.assign')} / ${c('...dto')} left · ⑤ Every response returns a response DTO · ⑥ ${c('/docs-json')} shows non-empty schemas with ${c('required')} · ⑦ All previous tests still green.`, 'ok')}`,
  },

  /* 18. Exercise: Apply Milestone 4 to Your Topic */
  {
    t: 'Your turn: apply Milestone 4 to your topic',
    body: `<p style="margin:0;font-size:22px">Apply the exact <b>lab-booking</b> pattern to every resource in your own course project (Lesson 0.2):</p>
${steps([
  `Create ${c('CreateXDto')} (type decorator closest to name) &amp; ${c('UpdateXDto = PartialType(CreateXDto)')} from ${c('@nestjs/swagger')}.`,
  `Wire global ${c('APP_PIPE')} in ${c('AppModule')}, cap JSON bodies at <b>16 KB</b>, and enable dev-only ${c('/docs')} + CLI plugin.`,
  `Replace every ${c('Object.assign')} / ${c('...dto')} with explicit copies, add ${c('@Exclude()')}/${c('@Expose()')} response DTOs, and expose ${c('errors[]')} in ${c('ProblemFilter')}.`,
  `Write the 5 e2e tests, update ${c('README.md')}, verify ${c('grep')} exits <b>1</b>, and commit.`,
])}
${two(
  box('Attack curls to test manually', `Send a forged field (<span style="white-space:nowrap">${c('status: "APPROVED"')}</span>), an impossible date (${c('2027-02-30')}), and a ${c('PATCH')} trying to overwrite ${c('id')}.`, 'do2'),
  box('Commit message', `<code class="i" style="font-size:16.5px;white-space:nowrap">feat: DTO, kiểm dữ liệu, tài liệu API (mốc 4)</code><br><span class="nho">Confirm all Milestone 1–3 tests stay green before committing.</span>`, 'xanh'),
)}`,
  },

  /* 19. Check Yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why must ${c('UpdateRoomDto')} import ${c('PartialType')} from ${c('@nestjs/swagger')}, and why must DTOs never use ${c('import type')}?</li>
<li>Why does "not in the past" stay in ${c('BookingsService')} instead of moving into the ${c('@KhungGio()')} DTO decorator?</li>
<li>Why did adding ${c('ValidationPipe')} break Milestone 3's ${c('ProblemFilter')} under RFC&nbsp;9457, and how did we fix it?</li>
</ol>
${box('Answers', `1) ${c('@nestjs/swagger')} preserves both validation rules and OpenAPI schema docs; ${c('import type')} erases the class at runtime so ${c('ValidationPipe')} skips validation. 2) Decorators cannot inject ${c('Clock')}, so tests could not freeze time. 3) ${c('ValidationPipe')} puts a ${c('string[]')} in ${c('message')}, whereas RFC&nbsp;9457 requires ${c('detail')} to be a string — fix: keep ${c('detail')} a sentence and add ${c('errors[]')}.`, 'xanh')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary',
    body: `${flow([
      { t: 'Input DTOs', s: 'APP_PIPE + 16 KB', mau: '#336791' },
      { t: 'Explicit Copy', s: 'no assign / spread', mau: '#e08a1e' },
      { t: 'Allow-list Out', s: '@Exclude / @Expose', mau: '#2f7d4f' },
      { t: 'Errors & Docs', s: 'errors[] + /docs', mau: '#b85a2b' },
    ], { h: 132, fs: 21 })}
<ul style="font-size:22px">
<li><b>Inputs:</b> DTO classes imported as values + global ${c('APP_PIPE')} (${c('whitelist')}, ${c('forbidNonWhitelisted')}, ${c('transform')}) + <b>16 KB</b> limit</li>
<li><b>Services:</b> explicit field copying (${c('!== undefined')} on ${c('PATCH')}); ${c('Clock')}-dependent rules stay testable in services</li>
<li><b>Outputs &amp; errors:</b> ${c('@Exclude()')}/${c('@Expose()')} allow-list responses + RFC 9457 ${c('errors[]')} in ${c('ProblemFilter')}</li>
<li><b>Docs &amp; proof:</b> Swagger CLI plugin, dev-only ${c('/docs')}, <b>11 passing e2e tests</b>, and ${c('grep')} exit 1</li>
</ul>
${box('Next up', 'Your API contract now defends itself end-to-end. Next chapter swaps in-memory arrays for a real database — without breaking a single DTO or e2e test.', 'lam')}`,
  },
]);
