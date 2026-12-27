/**
 * nst-04-5 — NestJS · Chapter 4 · Lesson 4.5 "Lab: a booking form nobody can abuse" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 4 · Lab 4.5). Mã và output đều lấy từ bài web (chạy thật Node 22 / Nest 12 / Vitest 4.1.12).
 */
import { lamDeck, ts, term, bang, two, box, icards, iconSvg, layers, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-04-5',
  code: 'NEST 4.5',
  title: 'Lab: a booking form nobody can abuse',
  sub: 'Hardening DTOs, custom validators, allow-list responses & tamper-proof tests',
};

/* SVG 1: Airport security checkpoints analogy (Slide 3). */
const airportSvg = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs><marker id="apA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="20" width="245" height="185" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="132" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">1. Weight Scale</text>
  <text x="132" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Body limit ≤ 16 KB</text>
  <text x="132" y="122" text-anchor="middle" font-size="16" fill="#555">Express JSON parser</text>
  <rect x="34" y="146" width="196" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>
  <text x="132" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">20 KB bag → 413</text>

  <line x1="258" y1="112" x2="286" y2="112" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#apA)"/>

  <rect x="290" y="20" width="245" height="185" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="412" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">2. ID &amp; Bag Check</text>
  <text x="412" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#333">ValidationPipe</text>
  <text x="412" y="122" text-anchor="middle" font-size="16" fill="#555">Strict types &amp; whitelist</text>
  <rect x="310" y="146" width="205" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>
  <text x="412" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Extra fields → 400</text>

  <line x1="538" y1="112" x2="566" y2="112" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#apA)"/>

  <rect x="570" y="20" width="245" height="185" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="692" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">3. Schedule Rules</text>
  <text x="692" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Custom Validators</text>
  <text x="692" y="122" text-anchor="middle" font-size="16" fill="#555">Real date, TZ, ≤ 4 h</text>
  <rect x="590" y="146" width="205" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>
  <text x="692" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Feb 30 / &gt;4h → 400</text>

  <line x1="818" y1="112" x2="846" y2="112" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#apA)"/>

  <rect x="850" y="20" width="250" height="185" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="975" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">4. Exit Filter</text>
  <text x="975" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#333">BookingResponse</text>
  <text x="975" y="122" text-anchor="middle" font-size="16" fill="#555">Allow-list serializer</text>
  <rect x="870" y="146" width="210" height="36" rx="8" fill="#e2f3e8" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="975" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">6 public keys only</text>

  <text x="555" y="244" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">Every checkpoint stops a different abuse — and nothing internal ever leaves the building.</text>
</svg>`;

/* SVG 3: Decorator execution order with stopAtFirstError (Slide 8). */
const decOrderSvg = () => `<svg viewBox="0 0 1110 118" width="1110" height="118" font-family="Arial">
  <defs><marker id="doA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="10" width="350" height="98" rx="12" fill="#1e1e1e" stroke="#404040" stroke-width="2"/>
  <text x="185" y="46" text-anchor="middle" font-size="17" font-weight="700" fill="#c586c0" font-family="Menlo,monospace">@Max(40) @Min(1) @IsInt()</text>
  <text x="185" y="74" text-anchor="middle" font-size="17" fill="#9cdcfe" font-family="Menlo,monospace">attendees: number;</text>
  <text x="98" y="98" text-anchor="middle" font-size="16" font-weight="800" fill="#f2cc60">3rd</text>
  <text x="185" y="98" text-anchor="middle" font-size="16" font-weight="800" fill="#f2cc60">2nd</text>
  <text x="272" y="98" text-anchor="middle" font-size="16" font-weight="800" fill="#7ee787">1st</text>

  <line x1="364" y1="59" x2="404" y2="59" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#doA)"/>

  <rect x="410" y="14" width="205" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="512" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1. @IsInt()</text>
  <text x="512" y="80" text-anchor="middle" font-size="16" fill="#555">closest runs FIRST</text>

  <line x1="618" y1="59" x2="648" y2="59" stroke="#b85a2b" stroke-width="3" marker-end="url(#doA)"/>

  <rect x="654" y="14" width="205" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="756" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">2. @Min(1)</text>
  <text x="756" y="80" text-anchor="middle" font-size="16" fill="#555">if step 1 passes</text>

  <line x1="862" y1="59" x2="892" y2="59" stroke="#b85a2b" stroke-width="3" marker-end="url(#doA)"/>

  <rect x="898" y="14" width="202" height="90" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="999" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">3. @Max(40)</text>
  <text x="999" y="80" text-anchor="middle" font-size="16" fill="#555">stopAtFirstError</text>
</svg>`;

/* SVG 4: Feb 30 silent rollover vs calendar check (Slide 9). */
const feb30Svg = () => `<svg viewBox="0 0 1110 150" width="1110" height="150" font-family="Arial">
  <defs><marker id="fbA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="12" width="340" height="126" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="180" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Client sends Feb 30</text>
  <text x="180" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">"2027-02-30T07:30+07:00"</text>
  <text x="180" y="116" text-anchor="middle" font-size="16" fill="#555">matches ISO regex format</text>

  <line x1="354" y1="75" x2="394" y2="75" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#fbA)"/>

  <rect x="400" y="12" width="310" height="126" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">new Date(v) rolls over!</text>
  <text x="555" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">2027-03-02</text>
  <text x="555" y="116" text-anchor="middle" font-size="16" fill="#555">Valid timestamp — no NaN</text>

  <line x1="714" y1="75" x2="754" y2="75" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#fbA)"/>

  <rect x="760" y="12" width="340" height="126" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="930" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Compare calendar parts</text>
  <text x="930" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">02-30 ≠ 03-02 → false</text>
  <text x="930" y="116" text-anchor="middle" font-size="16" fill="#555">Rejected at +07:00 offset → 400</text>
</svg>`;

/* SVG 5: Allow-list response filter funnel (Slide 11). */
const allowListSvg = () => `<svg viewBox="0 0 1110 144" width="1110" height="144" style="flex-shrink:0" font-family="Arial">
  <defs><marker id="alA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="10" y="4" width="355" height="136" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="187" y="28" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">BookingRow (internal)</text>
  <text x="28" y="54" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">id, roomId, start, end</text>
  <text x="28" y="75" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">attendees, status</text>
  <line x1="26" y1="88" x2="346" y2="88" stroke="#e3c9ae" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="28" y="109" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">studentId, internalNote</text>
  <text x="28" y="130" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">approverEmail, createdIp</text>

  <line x1="368" y1="72" x2="416" y2="72" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#alA)"/>

  <rect x="422" y="12" width="266" height="120" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">BookingResponse</text>
  <text x="555" y="67" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">@Exclude() class</text>
  <text x="555" y="93" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">@Expose() 6 fields</text>
  <text x="555" y="119" text-anchor="middle" font-size="16" fill="#555">default: deny everything</text>

  <line x1="691" y1="72" x2="739" y2="72" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#alA)"/>

  <rect x="745" y="4" width="355" height="136" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="922" y="28" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">HTTP 201 / 200 JSON</text>
  <text x="765" y="56" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">id, roomId, start, end</text>
  <text x="765" y="78" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">attendees, status</text>
  <text x="765" y="109" font-size="16" fill="#555">New entity column added later?</text>
  <text x="765" y="130" font-size="16" font-weight="700" fill="#1f6b40">Stays hidden automatically.</text>
</svg>`;

/* SVG 6: Shared config between main.ts and Supertest (Slide 12). */
const sharedCfgSvg = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" style="flex-shrink:0" font-family="Arial">
  <defs><marker id="scA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="12" width="248" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="134" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">main.ts</text>
  <text x="134" y="59" text-anchor="middle" font-size="16" fill="#555">Production app</text>

  <rect x="10" y="84" width="248" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="134" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">lab45.spec.ts</text>
  <text x="134" y="131" text-anchor="middle" font-size="16" fill="#555">Vitest + Supertest</text>

  <line x1="262" y1="41" x2="342" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#scA)"/>
  <line x1="262" y1="113" x2="342" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#scA)"/>

  <rect x="348" y="4" width="752" height="146" rx="14" fill="#fafafa" stroke="#b85a2b" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="724" y="28" text-anchor="middle" font-size="16" font-weight="800" fill="#9a4a12">Shared in app.module.ts — both use AppModule + cauHinh(app)</text>

  <rect x="366" y="40" width="334" height="98" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="533" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">AppModule (APP_PIPE)</text>
  <text x="533" y="96" text-anchor="middle" font-size="17" fill="#333">Global ValidationPipe</text>
  <text x="533" y="122" text-anchor="middle" font-size="16" fill="#555">whitelist · forbid* · no echo</text>

  <text x="724" y="98" text-anchor="middle" font-size="28" font-weight="800" fill="#b85a2b">+</text>

  <rect x="748" y="40" width="334" height="98" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="915" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">cauHinh(app)</text>
  <text x="915" y="96" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">limit: '16kb'</text>
  <text x="915" y="122" text-anchor="middle" font-size="16" fill="#555">App-level JSON body cap</text>
</svg>`;

/* SVG 7: Break-it mutation test comparison (Slide 15). */
const breakItSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <rect x="10" y="6" width="1090" height="40" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="33" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">Mutation: remove forbidNonWhitelisted from pipe AND @Type(() =&gt; ThietBiDto) from DTO</text>

  <rect x="10" y="58" width="535" height="142" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Test checks STATUS only (400)</text>
  <text x="30" y="118" font-size="17" fill="#333">• status: "APPROVED" still got 400 —</text>
  <text x="44" y="142" font-size="17" fill="#555">forbidUnknownValues rejected thietBi instead!</text>
  <text x="277" y="180" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">1 failed · 13 passed → FALSE GREEN</text>

  <rect x="565" y="58" width="535" height="142" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="832" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Test checks STATUS + REASON regex</text>
  <text x="585" y="118" font-size="17" fill="#333">• Expects /status should not exist/ &amp; nested msg</text>
  <text x="585" y="142" font-size="17" fill="#555">• Missing @Type breaks valid 201 loudly too</text>
  <text x="832" y="180" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3 failed · 11 passed → ALL 3 CAUGHT</text>
</svg>`;

/* SVG 8: Edge validation vs Service business logic boundary (Slide 17). */
const boundarySvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <rect x="10" y="10" width="515" height="212" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="267" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Validation at the Edge (DTO)</text>
  <text x="267" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Stateless — needs ONLY the request payload</text>
  <text x="34" y="106" font-size="18" fill="#262626">• Types &amp; ranges: roomId ≥ 1, attendees 1–40</text>
  <text x="34" y="136" font-size="18" fill="#262626">• Format: studentId /^SE\\d{6}$/, ISO + timezone</text>
  <text x="34" y="166" font-size="18" fill="#262626">• Calendar &amp; grid: real date, 30-min steps</text>
  <text x="34" y="196" font-size="18" fill="#262626">• Cross-field: end after start, ≤ 4 hours</text>

  <line x1="555" y1="14" x2="555" y2="218" stroke="#e08a1e" stroke-width="3.5" stroke-dasharray="8 6"/>

  <rect x="585" y="10" width="515" height="212" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="842" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Business Logic in Service</text>
  <text x="842" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Stateful — needs DB, Clock, Auth, or Config</text>
  <text x="609" y="106" font-size="18" fill="#262626">• Is the room still free? (database query)</text>
  <text x="609" y="136" font-size="18" fill="#262626">• Is start in the future? (injected Clock)</text>
  <text x="609" y="166" font-size="18" fill="#262626">• Can this user edit it? (permissions)</text>
  <text x="609" y="196" font-size="18" fill="#262626">• Semester-specific policies (config / fakes)</text>
</svg>`;

/* SVG 9: Vietnam +07:00 weekday strip for Extra Exercise (Slide 19). */
const weekendSvg = () => {
  const days = [
    ['Mon', '1', false], ['Tue', '2', false], ['Wed', '3', false],
    ['Thu', '4', false], ['Fri', '5', false], ['Sat', '6', true], ['Sun', '0', true],
  ];
  let s = `<svg viewBox="0 0 1110 118" width="1110" height="118" font-family="Arial">`;
  s += `<text x="555" y="22" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Club bookings (loai: "clb") — compute weekday at +07:00, not server-local getDay()</text>`;
  days.forEach(([d, n, ok], i) => {
    const x = 11 + i * 158, bg = ok ? '#f1f9f4' : '#fdf0ee', bd = ok ? '#2f7d4f' : '#c0392b', tc = ok ? '#1f6b40' : '#a52a1d';
    s += `<rect x="${x}" y="36" width="140" height="74" rx="10" fill="${bg}" stroke="${bd}" stroke-width="2.5"/>`;
    s += `<text x="${x + 70}" y="68" text-anchor="middle" font-size="20" font-weight="800" fill="${tc}">${d} (${n})</text>`;
    s += `<text x="${x + 70}" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="${tc}">${ok ? '✓ 201 OK' : '✗ 400'}</text>`;
  });
  return s + '</svg>';
};

/* Crisp 24x24 outline icons for icards. */
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoLock   = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#c0392b');
const icoEyeOff = iconSvg('<path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C7 20 2.73 16.11 1 12c.73-1.74 1.85-3.32 3.24-4.6"/><path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.89 11 8a11.7 11.7 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>', '#336791');
const icoCheck  = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#e08a1e');
const icoClock  = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>', '#336791');
const icoCal    = iconSvg('<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>', '#e08a1e');
const icoRange  = iconSvg('<path d="M4 12h16"/><polyline points="15 7 20 12 15 17"/><polyline points="9 7 4 12 9 17"/>', '#2f7d4f');
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 4 — DTOs', bai: '4.5' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Lab: a booking form<br>nobody can abuse',
    sub: 'Hardening a NestJS endpoint with strict DTOs, custom validators,<br>allow-list responses, and tamper-proof negative tests.',
  },

  /* 2. Learning goals */
  {
    t: 'The mission: survive the security team',
    to: true,
    body: `
<p style="margin:0">Next semester the university’s lab-booking form opens to every student. Before launch, the security team throws malformed and malicious requests at it.</p>
${icards([
  [icoShield, 'Reject bad input accurately', 'Every invalid body fails with <b>400</b> and a message naming the exact offending field.'],
  [icoLock, 'Block tampering & floods', 'Forbid unknown fields (even nested) and cap payloads at <b>16 KB</b> (413).'],
  [icoEyeOff, 'Hide internal fields', 'Responses expose an allow-list of 6 keys; error messages never echo submitted values.'],
  [icoCheck, 'Prove it with tests', 'Write negative tests that assert status <i>and</i> reason — impossible to pass by accident.'],
], 2, { fs: 21 })}
${box('Scope (90-minute lab)', `Built in ${c('src/lab45')} using Nest 12 and Lessons 4.1–4.3. An in-memory service is enough here — PostgreSQL arrives in Chapter 6.`, 'lam')}`,
  },

  /* 3. Everyday analogy FIRST */
  {
    t: 'Everyday example first: airport security checkpoints',
    body: `
${airportSvg()}
<p style="font-size:22px;margin:0">Think of a hardened endpoint like an airport terminal. You never rely on one guard checking everything at the boarding gate — each checkpoint has one clear job, and passengers leave with only a boarding pass, never internal crew notes.</p>
${two(
  box('Defense in depth', 'An oversized 20 KB payload stops at the scale (<b>413</b>) before JSON validation even spends CPU.', 'xanh'),
  box('Zero accidental leaks', 'Even if the service adds a new internal column next month, the exit filter never lets it out.', 'lam'),
)}`,
  },

  /* 4. The 5 requirements (YC1–YC5) */
  {
    t: 'The brief: 5 requirements (YC1–YC5)',
    body: `
${bang(
  ['#', 'Requirement', 'Pass when'],
  [
    ['YC1', `Full DTO: ${c('roomId')} int ≥ 1; ${c('studentId')} SE+6 digits; ${c('start')}/${c('end')} ISO+TZ, real date, 30-min step, future, ${c('end > start')} ≤ 4 h; ${c('attendees')} 1–40; ${c('loai')} enum; optional ${c('thietBi')} ≤ 5; ${c('note')} ≤ 300`, '11 bad bodies → <b>400</b> naming the field'],
    ['YC2', 'No unknown fields anywhere, nested objects included', `${c('status: "APPROVED"')} → 400; forgotten ${c('@Type')} cannot pass silently`],
    ['YC3', 'Request body at most <b>16 KB</b>', '~20 KB body → <b>413</b>'],
    ['YC4', `Response shows only ${c('id, roomId, start, end, attendees, status')}; server sets ${c('status')}`, `Exact key list; no ${c('internalNote')}, ${c('approverEmail')}, ${c('createdIp')}`],
    ['YC5', 'Validation errors never repeat submitted data', `Note full of ${c('<script>')} → 400 without it in the body`],
  ],
  { co: 18, crit: true },
)}
${box('Workflow', `Start from an empty folder (${c('src/lab45')}), paste the <b>tests first</b> as your executable contract, then implement until all 14 tests pass.`, 'lam')}`,
  },

  /* 5. Architecture layers SVG */
  {
    t: 'Five defense layers inside NestJS',
    body: `
${layers([
  { t: '1. Express Body Parser', s: 'limit: 16kb (cauHinh)', mau: '#e08a1e', ben: 'YC3 → stops 20 KB floods with 413' },
  { t: '2. Global ValidationPipe', s: 'APP_PIPE in AppModule', mau: '#336791', ben: 'YC2 & YC5 → whitelist, forbid*, no echo' },
  { t: '3. DTO + Custom Rules', s: 'CreateBookingDto', mau: '#336791', ben: 'YC1 → types, ranges, TZ, real date, ≤ 4 h' },
  { t: '4. BookingsService', s: 'Explicit field mapping', mau: '#b85a2b', ben: 'YC4 → sets status: PENDING, no spread' },
  { t: '5. ClassSerializer', s: '@SerializeOptions', mau: '#2f7d4f', ben: 'YC4 → outputs 6-key BookingResponse' },
], { bh: 50, gap: 26, fs: 20, mui: ['JSON ≤ 16 KB', 'whitelisted body', 'validated DTO', 'BookingRow (10 keys)'] })}
${box('Why layers matter', 'Every requirement (YC1–YC5) maps cleanly to one NestJS mechanism — nothing is mixed together in controller glue code.', 'xanh')}`,
  },

  /* 6. Tests first: the 12 attack payloads (XAU) */
  {
    t: 'Tests first: 12 hostile payloads (XAU)',
    body: `
${ts(`const TOT = {
  roomId: 1, studentId: 'SE170001',
  start: '2027-01-05T07:30:00+07:00', end: '2027-01-05T09:30:00+07:00',
  attendees: 20, loai: 'hoc', thietBi: [{ loai: 'arduino', soLuong: 2 }],
};
const XAU: [string, unknown, number, RegExp][] = [
  ['tự đặt trạng thái APPROVED', { ...TOT, status: 'APPROVED' }, 400, /status should not exist/],
  ['roomId là chuỗi', { ...TOT, roomId: '1' }, 400, /roomId must be an integer/],
  ['ngày 30/02', { ...TOT, start: '2027-02-30T07:30:00+07:00', ... }, 400, /^start:/],
  ['giờ không múi', { ...TOT, start: '2027-01-05T07:30:00', ... }, 400, /^start:/],
  ['thiết bị lồng sai', { ...TOT, thietBi: [{ loai: 'arduino', soLuong: 999, mienPhi: true }] }, 400, …],
  ['thân 20 KB', { ...TOT, thietBi: Array.from({ length: 700 }, () => ({ … })) }, 413, /too large/],
]; // + 6 more: 41 people, 07:45 step, end < start, > 4 h, year 2020, note 5000 chars`, { sm: true, hl: [6, 7, 11, 12] })}
${two(
  box('One valid baseline (TOT)', `Every attack mutates <b>one</b> property of ${c('TOT')} so you know exactly which rule must reject it.`, 'lam'),
  box('Status AND reason regex', `Each row pairs the HTTP status <b>and</b> a ${c('r.body.message')} regex — blocking accidental green tests.`, 'xanh'),
)}`,
  },

  /* 7. Tests first: running Supertest & response assertions */
  {
    t: 'Tests first: asserting reason, keys & no echo',
    body: `
${ts(`beforeAll(async () => {
  const m = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = m.createNestApplication<NestExpressApplication>({ logger: false });
  cauHinh(app);  await app.init();                  // apply 16 KB limit in tests too!
});
it.each(XAU)('chặn: %s', async (_ten, than, ma, lyDo) => {
  const r = await request(app.getHttpServer()).post('/bookings').send(than as object);
  expect(r.status).toBe(ma);
  expect([r.body.message].flat()).toContainEqual(expect.stringMatching(lyDo));
});
it('hợp lệ ⇒ 201, phản hồi chỉ có trường công khai', async () => {
  const r = await request(app.getHttpServer()).post('/bookings').send(TOT).expect(201);
  expect(Object.keys(r.body).sort()).toEqual(['attendees','end','id','roomId','start','status']);
});`, { sm: true, hl: [4, 9, 13] })}
${box('Plus two more assertions', `The suite also checks ${c('GET /bookings/:id')} (no ${c('internalNote')}, ${c('approverEmail')}, ${c('createdIp')}) and a ${c('<script>')} note returning 400 without echoing ${c('<script>')}.`, 'xanh')}`,
  },

  /* 8. Input DTO & decorator order */
  {
    t: 'Input DTO & decorator execution order',
    body: `
${ts(`export class ThietBiDto {
  @IsEnum(['arduino', 'raspberry-pi', 'oscilloscope']) loai: string;
  @Max(5) @Min(1) @IsInt() soLuong: number;
}
export class CreateBookingDto {
  @Min(1) @IsInt() roomId: number;
  @Matches(/^SE\\d{6}$/, { message: 'studentId dạng SE + 6 chữ số' }) studentId: string;
  @KhungHopLe() start: string;  @KhungHopLe() @SauStart() end: string;
  @Max(40) @Min(1) @IsInt() attendees: number;  @IsEnum(Loai) loai: Loai;
  @IsOptional() @ValidateNested({ each: true }) @Type(() => ThietBiDto) @ArrayMaxSize(5)
  thietBi?: ThietBiDto[];  @IsOptional() @Length(0, 300) @IsString() note?: string;
}`, { sm: true, hl: [3, 6, 10] })}
${decOrderSvg()}
${box('Order matters with stopAtFirstError', `Put type checks (${c('@IsInt()')}, ${c('@IsString()')}) <b>closest</b> to the property name so they run first — and never omit ${c('@Type(() => ThietBiDto)')} on nested arrays.`, 'lam')}`,
  },

  /* 9. Custom validator 1: KhungHopLe & Feb 30 rollover */
  {
    t: 'Custom validator 1: @KhungHopLe() & Feb 30 rollover',
    body: `
${feb30Svg()}
${ts(`const ISO_CO_MUI = /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}(:\\d{2})?(\\.\\d{1,3})?(Z|[+-]\\d{2}:\\d{2})$/;
function KhungHopLe() {
  return (obj: object, prop: string) => registerDecorator({
    name: 'khungHopLe', target: obj.constructor, propertyName: prop,
    validator: { validate(v: unknown) {
      if (typeof v !== 'string' || !ISO_CO_MUI.test(v)) return false;
      const t = new Date(v); if (Number.isNaN(t.getTime())) return false;
      const [y, m, d] = v.slice(0, 10).split('-').map(Number);
      const local = new Date(t.getTime() + offsetPhut(v) * 60_000);
      if (local.getUTCFullYear()!==y || local.getUTCMonth()+1!==m || local.getUTCDate()!==d) return false;
      return t.getUTCMinutes() % 30 === 0 && t.getUTCSeconds() === 0 && t.getTime() > Date.now();
    }, // defaultMessage: \`\${a.property}: cần ISO 8601 có múi giờ, ngày có thật, bước 30 phút, ở tương lai\`
  } });
}`, { sm: true, hl: [1, 9, 10, 11] })}`,
  },

  /* 10. Custom validator 2: SauStart & date/time design rules */
  {
    t: 'Custom validator 2: @SauStart() & time traps',
    body: `
${ts(`/** end must be after start, and at most 4 hours long */
function SauStart() {
  return (obj: object, prop: string) => registerDecorator({
    name: 'sauStart', target: obj.constructor, propertyName: prop,
    validator: {
      validate(v: unknown, a: ValidationArguments) {
        const s = Date.parse((a.object as { start?: string }).start ?? '');
        const e = Date.parse(String(v));
        return e > s && e - s <= 4 * 3_600_000;
      },
      defaultMessage: () => 'end phải sau start và không quá 4 giờ',
  } });
}`, { sm: true, hl: [7, 8, 9] })}
${icards([
  [icoClock, 'Always require a timezone', `"07:30" without ${c('Z')} or ${c('±hh:mm')} means two different instants on a phone and a UTC server.`],
  [icoCal, 'Catch calendar rollover', `${c("new Date('2027-02-30')")} silently becomes 2 March — compare the parsed date at the given offset.`],
  [icoRange, 'Move Clock to service later', `${c('Date.now()')} works for brevity here; in Milestone 4, inject a ${c('Clock')} in the service so tests can freeze time.`],
], 3, { fs: 18 })}`,
  },

  /* 11. Output protection: allow-list DTO & explicit mapping */
  {
    t: 'Output protection: allow-list DTO & explicit mapping',
    body: `
${two(
  ts(`@Exclude()
export class BookingResponse {
  @Expose() id: string;
  @Expose() roomId: number;
  @Expose() start: string;
  @Expose() end: string;
  @Expose() attendees: number;
  @Expose() status: 'PENDING'|'APPROVED'|'REJECTED';
}`, { sm: true, hl: [1, 3] }),
  ts(`@Controller('bookings')
@UseInterceptors(ClassSerializerInterceptor)
@SerializeOptions({ type: BookingResponse })
export class BookingsController {
  constructor(private svc: BookingsService) {}
  @Post() create(@Body() dto: CreateBookingDto) {
    return this.svc.create(dto, '10.0.0.7'); }
  @Get(':id')
  one(@Param('id', ParseUUIDPipe) id: string) {
    return this.svc.get(id); }
}`, { sm: true, hl: [2, 3, 9] }),
)}
${allowListSvg()}
${box('Inside BookingsService.create()', `Map fields <b>explicitly</b> and set ${c("status: 'PENDING'")} — never spread ${c('{ ...dto }')} or ${c('Object.assign')}.`, 'xanh')}`,
  },

  /* 12. Shared configuration: APP_PIPE + cauHinh(app) */
  {
    t: 'Configure once: APP_PIPE & shared cauHinh(app)',
    body: `
${ts(`export const validationPipe = () => new ValidationPipe({
  whitelist: true, forbidNonWhitelisted: true, transform: true,
  forbidUnknownValues: true, stopAtFirstError: true,
  validationError: { target: false, value: false },  // YC5: never echo user input in errors
});
@Module({
  controllers: [BookingsController],
  providers: [BookingsService, { provide: APP_PIPE, useFactory: validationPipe }],
})
export class AppModule {}
export function cauHinh(app: { useBodyParser: (t: 'json', o: { limit: string }) => unknown }) {
  app.useBodyParser('json', { limit: '16kb' });      // YC3: shared by main.ts and tests
}`, { sm: true, hl: [2, 3, 4, 8, 12] })}
${sharedCfgSvg()}`,
  },

  /* 13. Real run: Vitest 14/14 passed */
  {
    t: 'Real run: 14/14 Vitest tests passing',
    body: `
${term(`$ npx vitest run src/lab45 --reporter=verbose
 RUN  v4.1.12 app
 ✓ chặn: tự đặt trạng thái APPROVED 40ms
 ✓ chặn: roomId là chuỗi 7ms
 ✓ chặn: 41 người 4ms
 ✓ chặn: ngày 30/02 3ms
 … (6 more rejected cases: no TZ, 07:45 step, end < start, > 4 h, past, nested)
 ✓ chặn: ghi chú 5.000 ký tự 3ms
 ✓ chặn: thân 20 KB 3ms
 ✓ hợp lệ ⇒ 201, phản hồi chỉ có trường công khai, status do server đặt 9ms
 ✓ lỗi kiểm dữ liệu không trả lại giá trị đã gửi 2ms
 Test Files  1 passed (1)
      Tests  14 passed (14)`, { sm: true, hl: [12, 13] })}
${two(
  box('Fast feedback', 'All 14 end-to-end HTTP checks (Supertest + real Nest app + Express body parser) finish in milliseconds.', 'xanh'),
  box('Every YC covered', '11 validation errors (400), 1 body-size cap (413), 1 happy-path key check (201/200), 1 no-echo check.', 'lam'),
)}`,
  },

  /* 14. Real run: every rejection reason from the live app */
  {
    t: 'Real run: exact rejection reasons from Node 22',
    body: `
${term(`$ node dist/lab45/in-loi.js
status      → 400 ["property status should not exist"]
roomId "1"  → 400 ["roomId must be an integer number"]
41 người    → 400 ["attendees must not be greater than 40"]
30/02       → 400 ["start: cần ISO 8601 có múi giờ, ngày có thật, bước 30 phút, ở tương lai", …]
không múi   → 400 ["start: cần ISO 8601 có múi giờ, ngày có thật, bước 30 phút, ở tương lai", …]
07:45       → 400 ["start: cần ISO 8601 có múi giờ, ngày có thật, bước 30 phút, ở tương lai"]
end < start → 400 ["end phải sau start và không quá 4 giờ"]
> 4 giờ     → 400 ["end phải sau start và không quá 4 giờ"]
lồng sai    → 400 ["thietBi.0.property mienPhi should not exist","thietBi.0.soLuong must not …"]
note 5000   → 400 ["note must be shorter than or equal to 300 characters"]
20 KB       → 413 "request entity too large"
HỢP LỆ      → 201 {"id":"00aa1965-…","roomId":1,"start":"2027-01-05T07:30:00+07:00",…,"status":"PENDING"}`, { sm: true, hl: [2, 10, 12, 13] })}
${box('Notice nested error paths', `For ${c('lồng sai')}, Nest reports <b>both</b> ${c('thietBi.0.property mienPhi should not exist')} and ${c('thietBi.0.soLuong must not be greater than 5')} — exact array index included.`, 'xanh')}`,
  },

  /* 15. Break it — mutation test */
  {
    t: 'Break it: why a green test can still lie',
    body: `
${breakItSvg()}
${term(`     × chặn: tự đặt trạng thái APPROVED 44ms
     × chặn: thiết bị lồng sai 4ms
     × hợp lệ ⇒ 201, phản hồi chỉ có trường công khai, status do server đặt 4ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
      Tests  3 failed | 11 passed (14)`, { sm: true, hl: [1, 2, 3, 5] })}
${box('Golden rule for negative tests', `Always assert <b>why</b> a request failed, not just that it failed. Notice ${c('forbidUnknownValues: true')} also did its job: forgetting ${c('@Type')} broke valid requests <b>loudly</b> instead of letting invalid data slip through quietly.`, 'xanh')}`,
  },

  /* 16. Common traps (vsd) */
  {
    t: 'Three traps that silently weaken validation',
    body: `
${vsd(
  `<ul style="font-size:19px;gap:10px;margin:0">
    <li><b>Status-only negative test:</b> ${c('expect(r.status).toBe(400)')} stays green even when the wrong rule failed.</li>
    <li><b>Spread / Object.assign + @Exclude on entity:</b> ${c('undefined')} fields overwrite data on PATCH; ${c('@Exclude()')} fails on plain Prisma objects.</li>
    <li><b>Echoing values &amp; main.ts-only config:</b> default errors reflect ${c('<script>')} back; tests skip the 16 KB limit if ${c('cauHinh(app)')} is omitted.</li>
  </ul>`,
  `<ul style="font-size:19px;gap:10px;margin:0">
    <li><b>Status + reason regex:</b> match ${c('r.body.message')} against the exact expected field/rule, and test by breaking protections once.</li>
    <li><b>Explicit mapping + allow-list DTO:</b> map fields by hand, return ${c('BookingResponse')} (${c('@Exclude')} class + ${c('@Expose')} fields), assert exact keys.</li>
    <li><b>No-echo + shared setup:</b> set ${c('validationError: { target: false, value: false }')}, register ${c('APP_PIPE')}, and call ${c('cauHinh(app)')} in tests.</li>
  </ul>`,
  '✗ Fragile (passes by accident)',
  '✓ Hardened (proves every guard)',
)}
${box('Security lens — OWASP API3:2023', 'Broken Object Property Level Authorization has two halves: <b>Mass Assignment</b> (input) and <b>Excessive Data Exposure</b> (output). This lab closes both at once.', 'do2')}`,
  },

  /* 17. Validation vs business logic + On the job */
  {
    t: 'Where validation ends — and how QA uses this',
    body: `
${boundarySvg()}
${two(
  box('On the job: executable QA plan', 'The 12-row negative-test table is what QA writes for an acceptance plan. Shipping it as Supertest code turns “re-test everything” into <b>one command</b> — proof instead of promises.', 'lam'),
  box('Testing with fakes', 'Keeping DB, Clock, and permission checks in services means DTOs stay pure and fast, while stateful rules remain easy to unit-test with fake clocks and repositories.', 'xanh'),
)}`,
  },

  /* 18. What interviewers ask about Chapter 4 */
  {
    t: 'What interviewers ask about Chapter 4',
    body: `
${bang(
  ['Interview question', 'Strong answer (include the trap!)'],
  [
    ['1. Why classes, not interfaces?', `TS types are erased; ${c('ValidationPipe')} reads ${c('design:paramtypes')} + decorator metadata. An interface or ${c('import type')} skips validation silently — test every route with a bad body.`],
    ['2. whitelist, forbidNonWhitelisted, transform?', `Strip unknown / reject unknown / pass a converted DTO instance. <b>Trap:</b> unsent fields become ${c('undefined')} — never ${c('Object.assign')} onto an entity on PATCH.`],
    ['3. Stop leaking passwordHash?', `Allow-list response DTO (${c('@Exclude')} class, ${c('@Expose')} per field) via ${c('@SerializeOptions({ type })')}. ${c('@Exclude')} on entities fails on Prisma plain objects; test exact key list (OWASP API3:2023).`],
    ['4. Keep API docs in sync?', `Generate from code with ${c('@nestjs/swagger')} + CLI plugin; import mapped types from swagger; generate client types from ${c('/docs-json')}; diff the spec in CI.`],
    ['5. Validation vs business logic?', 'Shape, ranges, formats & stateless cross-field rules at the edge (DTO); rules needing DB, Clock, or user permissions live in services (testable with fakes).'],
  ],
  { co: 17, crit: true },
)}
${box('Interview pattern', 'Never stop at the textbook definition — always pair it with the <b>production trap</b> and a <b>test</b>.', 'lam')}`,
  },

  /* 19. Extra exercise (30 min) */
  {
    t: 'Extra exercise (30 min): weekend-only club bookings',
    giua: true,
    body: `
<p style="font-size:23px;margin:0"><b>Challenge:</b> Add a rule so club bookings (${c('loai: "clb"')}) are allowed <b>only on Saturday and Sunday (Vietnam time)</b>. Decide where it lives — DTO or service — then write the rule and a test for a Friday club booking asserting both status and reason.</p>
${weekendSvg()}
${two(
  box('Where should it live?', 'It depends on two fields and a calendar (no DB or clock) → a <b>class-level custom validator on the DTO</b> is fine. If policy can change per semester (config), put it in the <b>service</b>.', 'lam'),
  box('Timezone trap (Hint)', `Compute the weekday at ${c('+07:00')} — never call ${c('getDay()')} on server-local time (a UTC server sees Saturday 01:00 VN as Friday 18:00 UTC!).`, 'xanh'),
)}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>When we removed ${c('forbidNonWhitelisted')} <b>and</b> ${c('@Type(() => ThietBiDto)')}, why did a status-only test for ${c('status: "APPROVED"')} still pass?</li>
  <li>Why register ${c('ValidationPipe')} with ${c('APP_PIPE')} and share ${c('cauHinh(app)')} instead of configuring them only in ${c('main.ts')}?</li>
  <li>Why does an allow-list response DTO (${c('@Exclude()')} on class + ${c('@Expose()')} per field) protect better than blacklisting fields?</li>
</ol>
${box('Answers', `1) ${c('forbidUnknownValues')} rejected the untyped nested ${c('thietBi')} objects with 400 — right status, wrong reason! 2) So Supertest and production run the exact same pipe and 16 KB limit (zero config drift). 3) Any new internal column added to the entity later stays hidden by default instead of leaking.`, 'xanh')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary & further reading',
    giua: true,
    body: `
${icards([
  [icoLayers, 'Configure once', `Register ${c('APP_PIPE')} in ${c('AppModule')} and share ${c('cauHinh(app)')} so tests and production behave identically.`],
  [icoCal, 'Strict dates & times', 'Require explicit timezones, verify real calendar dates against rollover, and move clock-based checks to services.'],
  [icoEyeOff, 'Allow-list responses', `Pair ${c('@Exclude()')} + ${c('@Expose()')} on a dedicated response DTO with an exact ${c('Object.keys')} test assertion.`],
  [icoCheck, 'Tamper-proof tests', 'Assert both HTTP status <i>and</i> rejection reason — then break a guard once to prove your test catches it.'],
], 2, { fs: 21 })}
${box('Keep exploring', `<b>Related lessons:</b> API Design 2.5 (Lab 2: schema &amp; bilingual errors) · Testing course (“a green test is not always right”) · NestJS Docs: Validation &amp; custom ${c('class-validator')} decorators.`, 'lam')}`,
  },
]);
