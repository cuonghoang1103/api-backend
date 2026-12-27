/**
 * sb-05-4 — Spring Boot · Chapter 5 · Lesson 5.4 "Create vs update: groups or separate DTOs" (slide EN).
 * Source: ngu-canh/bai-web.html (V54App on Spring Boot 4.1.2 / Jackson 3, Hibernate Validator 9.1.5.Final; zod 4.6.7 on Node 22).
 */
import {
  lamDeck, java, js, term, bang, two, box, cards, steps, icards, iconSvg, flow, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-05-4',
  code: 'SB 5.4',
  title: 'Create vs update: groups or separate DTOs',
  sub: 'Validation groups · Default trap · PUT vs PATCH · Spring4Shell',
};

/* SVG 1: Everyday analogy — Alpha building's two separate forms vs one shared form + note. */
const twoFormsSvg = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <defs><marker id="fErr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="6" y="6" width="538" height="274" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="275" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Two separate forms (Alpha building)</text>
  <rect x="24" y="50" width="242" height="214" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="145" y="77" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">1. Register new lab</text>
  <rect x="38" y="92" width="214" height="34" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="50" y="115" font-size="16" font-weight="700" fill="#245077">Lab code: IOT-01</text>
  <rect x="38" y="136" width="214" height="34" rx="6" fill="#f9f9f9" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="50" y="159" font-size="16" fill="#404040">Name: Lab IoT</text>
  <rect x="38" y="180" width="214" height="34" rx="6" fill="#f9f9f9" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="50" y="203" font-size="16" fill="#404040">Capacity: 30</text>
  <text x="145" y="246" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Code set once on create</text>

  <rect x="284" y="50" width="242" height="214" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="405" y="77" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">2. Change lab details</text>
  <rect x="298" y="92" width="214" height="34" rx="6" fill="#f5f5f5" stroke="#999" stroke-width="1.5" stroke-dasharray="6 4"/>
  <text x="405" y="115" text-anchor="middle" font-size="16" fill="#777">(no lab code box)</text>
  <rect x="298" y="136" width="214" height="34" rx="6" fill="#f9f9f9" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="310" y="159" font-size="16" fill="#404040">Name: Lab IoT</text>
  <rect x="298" y="180" width="214" height="34" rx="6" fill="#f9f9f9" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="310" y="203" font-size="16" fill="#404040">Capacity: 35</text>
  <text x="405" y="246" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Rule visible in the form</text>

  <rect x="566" y="6" width="538" height="274" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="835" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">One shared form + small note</text>
  <rect x="588" y="50" width="246" height="214" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="711" y="77" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Create / Edit Lab</text>
  <rect x="602" y="92" width="218" height="34" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="614" y="115" font-size="16" font-weight="700" fill="#a52a1d">Lab code: NEW-99</text>
  <rect x="602" y="136" width="218" height="34" rx="6" fill="#f9f9f9" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="614" y="159" font-size="16" fill="#404040">Name: Lab IoT</text>
  <rect x="602" y="180" width="218" height="34" rx="6" fill="#f9f9f9" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="614" y="203" font-size="16" fill="#404040">Capacity: 35</text>
  <text x="711" y="246" text-anchor="middle" font-size="16" fill="#777">*Edit: leave code empty</text>

  <line x1="824" y1="109" x2="872" y2="109" stroke="#c0392b" stroke-width="3" marker-end="url(#fErr)"/>
  <text x="884" y="102" font-size="18" font-weight="800" fill="#c0392b">Within a week:</text>
  <text x="884" y="132" font-size="17" fill="#404040">A clerk wrote a</text>
  <text x="884" y="158" font-size="17" fill="#404040">new code in the</text>
  <text x="884" y="184" font-size="17" fill="#404040">box and renamed</text>
  <text x="884" y="210" font-size="17" font-weight="800" fill="#a52a1d">the lab door!</text>
</svg>`;

/* SVG 2: Why @Validated(OnCreate.class) skips Default constraints vs extends Default. */
const defaultGroupSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <rect x="6" y="6" width="536" height="282" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">@Validated(OnCreate.class)</text>
  <text x="274" y="62" text-anchor="middle" font-size="16" fill="#666">OnCreate does NOT extend Default</text>
  <rect x="24" y="80" width="222" height="156" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="135" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ OnCreate</text>
  <text x="135" y="154" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">@Null id</text>
  <text x="135" y="214" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">CHECKED</text>

  <rect x="268" y="80" width="254" height="156" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="395" y="108" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">✗ Default (SKIPPED)</text>
  <text x="395" y="138" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#888">@NotBlank code</text>
  <text x="395" y="164" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#888">@NotBlank name</text>
  <text x="395" y="190" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#888">@NotNull capacity</text>
  <text x="395" y="220" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">NOT RUN → HTTP 201!</text>
  <text x="274" y="268" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Empty code &amp; blank name slipped right through</text>

  <rect x="568" y="6" width="536" height="282" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">@Validated(OnCreateFixed.class)</text>
  <text x="836" y="62" text-anchor="middle" font-size="16" fill="#555">interface OnCreateFixed extends Default { }</text>
  <rect x="588" y="78" width="496" height="158" rx="12" fill="#e6f5ec" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="606" y="96" width="204" height="122" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="708" y="126" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ OnCreateFixed</text>
  <text x="708" y="162" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">@Null id</text>
  <text x="708" y="200" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">CHECKED</text>
  <text x="830" y="166" text-anchor="middle" font-size="28" font-weight="800" fill="#2f7d4f">+</text>
  <rect x="850" y="96" width="216" height="122" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="958" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">✓ Default</text>
  <text x="958" y="150" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">@NotBlank code</text>
  <text x="958" y="174" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">@NotBlank name</text>
  <text x="958" y="198" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">@NotNull capacity</text>
  <text x="836" y="268" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Both run → HTTP 400 with all 3 field errors</text>
</svg>`;

/* SVG 3: Three states of PATCH (absent vs explicit null vs value). */
const patchThreeStatesSvg = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <rect x="0" y="4" width="348" height="198" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="174" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">1 · ABSENT (key omitted)</text>
  <rect x="30" y="48" width="288" height="36" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="174" y="72" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">{"capacity": 35}</text>
  <text x="174" y="114" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">KEEP existing note</text>
  <text x="174" y="148" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#336791">field == null</text>
  <text x="174" y="182" text-anchor="middle" font-size="16" fill="#555">stays "Mang thẻ sinh viên"</text>

  <rect x="381" y="4" width="348" height="198" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">2 · EXPLICIT NULL</text>
  <rect x="411" y="48" width="288" height="36" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="1.5"/>
  <text x="555" y="72" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">{"note": null}</text>
  <text x="555" y="114" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">CLEAR the note</text>
  <text x="555" y="148" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">Optional.empty()</text>
  <text x="555" y="182" text-anchor="middle" font-size="16" fill="#555">note becomes null</text>

  <rect x="762" y="4" width="348" height="198" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="936" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">3 · VALUE SENT</text>
  <rect x="792" y="48" width="288" height="36" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="936" y="72" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">{"note": "Bring ID"}</text>
  <text x="936" y="114" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">VALIDATE &amp; SET</text>
  <text x="936" y="148" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">Optional.of("Bring ID")</text>
  <text x="936" y="182" text-anchor="middle" font-size="16" fill="#555">note becomes "Bring ID"</text>
</svg>`;

/* SVG 4: @ModelAttribute JavaBean object-graph binding vs record constructor binding. */
const binderGraphSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="mRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="4" y="36" width="268" height="140" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="138" y="66" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">POST form params</text>
  <text x="138" y="96" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">labId=1</text>
  <text x="138" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">note=mang+laptop</text>
  <text x="138" y="152" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">owner.role=ADMIN</text>

  <line x1="274" y1="78" x2="342" y2="52" stroke="#c0392b" stroke-width="3" marker-end="url(#mRed)"/>
  <rect x="348" y="4" width="240" height="92" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="468" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">BookingForm (bean)</text>
  <text x="468" y="58" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">labId, note</text>
  <text x="468" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">getOwner() →</text>

  <line x1="590" y1="50" x2="682" y2="50" stroke="#c0392b" stroke-width="3" marker-end="url(#mRed)"/>
  <text x="636" y="39" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">dot walk</text>
  <rect x="688" y="4" width="416" height="92" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="896" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Account (nested object)</text>
  <text x="896" y="58" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">setRole("ADMIN") invoked!</text>
  <text x="896" y="83" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">STUDENT → ADMIN (promoted!)</text>

  <line x1="274" y1="134" x2="342" y2="160" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mGrn)"/>
  <rect x="348" y="114" width="330" height="92" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="513" y="142" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">BookingFormRecord (record)</text>
  <text x="513" y="168" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">(Long labId, String note)</text>
  <text x="513" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">constructor binding only</text>

  <line x1="680" y1="160" x2="746" y2="160" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mGrn)"/>
  <rect x="752" y="114" width="352" height="92" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="928" y="144" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ owner.role ignored</text>
  <text x="928" y="171" text-anchor="middle" font-size="16" fill="#555">Only declared components are bound</text>
  <text x="928" y="194" text-anchor="middle" font-size="16" fill="#555">No nested setters to traverse</text>
</svg>`;

/* SVG 5: Spring4Shell (CVE-2022-22965) exploit chain. */
const spring4ShellSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs><marker id="mS4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="2" y="6" width="246" height="138" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="125" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">1. HTTP param</text>
  <text x="125" y="64" text-anchor="middle" font-size="16" fill="#555">JDK 9+ form / query</text>
  <text x="125" y="96" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">class.module.</text>
  <text x="125" y="120" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">classLoader…</text>

  <line x1="250" y1="75" x2="284" y2="75" stroke="#b85a2b" stroke-width="3" marker-end="url(#mS4)"/>
  <rect x="290" y="6" width="246" height="138" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="413" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. DataBinder</text>
  <text x="413" y="64" text-anchor="middle" font-size="16" fill="#555">Every Java object has</text>
  <text x="413" y="96" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#245077">getClass()</text>
  <text x="413" y="122" text-anchor="middle" font-size="16" fill="#555">walks getter chain</text>

  <line x1="538" y1="75" x2="572" y2="75" stroke="#b85a2b" stroke-width="3" marker-end="url(#mS4)"/>
  <rect x="578" y="6" width="246" height="138" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="701" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Tomcat config</text>
  <text x="701" y="64" text-anchor="middle" font-size="16" fill="#555">Reaches log pipeline</text>
  <text x="701" y="96" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">.pipeline.first</text>
  <text x="701" y="120" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">.pattern=…</text>

  <line x1="826" y1="75" x2="860" y2="75" stroke="#b85a2b" stroke-width="3" marker-end="url(#mS4)"/>
  <rect x="866" y="6" width="242" height="138" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="987" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">4. JSP shell → RCE</text>
  <text x="987" y="66" text-anchor="middle" font-size="16" fill="#404040">Writes a JSP web</text>
  <text x="987" y="92" text-anchor="middle" font-size="16" fill="#404040">shell to disk and</text>
  <text x="987" y="120" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">runs remote code</text>

  <rect x="2" y="160" width="1106" height="44" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="555" y="188" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">CVE-2022-22965 · March 2022 · Fixed 31 Mar 2022 (Spring 5.3.18 / 5.2.20) · Added to CISA KEV days later</text>
</svg>`;

/* Thin-stroke icons for icards. */
const icoShield = (m = '#2f7d4f') => iconSvg('<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', m, 40);
const icoLock = (m = '#336791') => iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', m, 40);
const icoFilter = (m = '#b85a2b') => iconSvg('<path d="M3 5h18l-7 8v5l-4 2v-7L3 5z"/>', m, 40);
const icoRefresh = (m = '#c0392b') => iconSvg('<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>', m, 40);
const icoPhone = (m = '#336791') => iconSvg('<rect x="7" y="2" width="10" height="20" rx="2"/><line x1="11" y1="18" x2="13" y2="18"/>', m, 40);
const icoUsers = (m = '#2f7d4f') => iconSvg('<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 3-5.5 6-5.5s6 2 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.5c2.2.3 4.5 1.8 4.5 5.5"/>', m, 40);
const icoFlag = (m = '#c0392b') => iconSvg('<path d="M5 21V4"/><path d="M5 4h12l-2 5 2 5H5"/>', m, 40);

export const slides = lamDeck({ chuong: 'Chapter 5 — Validation and error…', bai: '5.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Create vs update:<br>groups or separate DTOs',
    sub: 'Validation groups, the Default trap, three-state PATCH —<br>and how form binding caused Spring4Shell.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
${steps([
  '<b>Validation groups</b> (' + c('@Validated(Group.class)') + ') — and the ' + c('Default') + ' trap that silently accepts blank data',
  '<b>Separate DTOs per operation</b> (' + c('POST') + ' vs ' + c('PUT') + ') so the Java type <i>is</i> the API contract',
  '<b>Three-state PATCH</b> (absent vs ' + c('null') + ' vs value) and why Jackson 3 ' + c('record') + ' + ' + c('Optional') + ' breaks',
  '<b>Hacker corner:</b> ' + c('@ModelAttribute') + ' object-graph binding and <b>Spring4Shell</b> (CVE-2022-22965)',
  'How <b>Node.js + zod</b> handles partial updates — plus a hands-on LabFlow ' + c('PATCH /bookings/{id}') + ' exercise',
])}
${cards([
  ['POST · Create', 'Forbids ' + c('id') + '; requires ' + c('code') + ', ' + c('name') + ', ' + c('capacity') + '.'],
  ['PUT · Replace', 'Drops ' + c('code') + '; omitted ' + c('note') + ' resets to ' + c('null') + '.'],
  ['PATCH · Partial', 'Separates absent (keep), ' + c('null') + ' (clear), and value.'],
], 3)}
${box('Why one DTO is tempting — and risky', 'Creating and editing a lab share fields, but <b>not the same contract</b> — one shared shape hides which fields are forbidden, immutable, or clearable.', 'lam')}`,
  },

  /* 3. Everyday life first */
  {
    t: 'Everyday life first: two forms vs one shared form',
    body: `
${twoFormsSvg()}
<p style="font-size:21px;margin:0">In the Alpha building, a lab’s code is printed on the door and <b>never changes</b>. Separate forms make that rule physical; one shared form depends on every clerk reading the fine print.</p>
${two(
  box('Separate forms = separate DTOs', 'A field that cannot change is <b>not on the form</b> — no one can accidentally edit it.', 'xanh'),
  box('Shared form + note = groups', 'One shape with rules in the margin — works only when every reader remembers the note.', 'do2'),
)}`,
  },

  /* 4. Option 1 — one DTO, validation groups */
  {
    t: 'Option 1 — one DTO, validation groups',
    body: `
${java(`// Validation groups: empty marker interfaces used as tags
public interface Groups {
    interface OnCreate { }                       // does NOT extend Default
    interface OnUpdate { }
    interface OnCreateFixed extends Default { }  // keeps constraints without groups
}`, { sm: true, hl: [3, 5] })}
${java(`// ONE DTO shared by create and update, split via groups
public record LabDto(
        @Null(groups = {Groups.OnCreate.class, Groups.OnCreateFixed.class})
        @NotNull(groups = Groups.OnUpdate.class) Long id,
        @NotBlank @Size(max = 10) String code,
        @NotBlank @Size(max = 60) String name,
        @NotNull @Min(1) @Max(200) Integer capacity) {
}`, { sm: true, hl: [3, 4] })}
${two(
  box('How groups work', 'Constraints without a ' + c('groups') + ' attribute belong to ' + c('Default') + '. Tagged constraints belong only to their listed group(s).', 'lam'),
  box('@Validated vs @Valid', 'Groups require Spring’s ' + c('@Validated(Group.class)') + '. Jakarta’s ' + c('@Valid') + ' has <b>no group parameter</b>.', ''),
)}`,
  },

  /* 5. Option 1 live output — the Default trap */
  {
    t: 'The Default group trap — measured live',
    body: `
${term(`$ curl -X POST localhost:41870/g/labs -H 'Content-Type: application/json' \\
  -d '{"id":7,"code":"SEC-04","name":"Lab ATTT","capacity":40}'
{"detail":"Invalid request content.","status":400,…,"errors":[{"field":"id","message":"must be null"}]}
[HTTP 400]

$ curl -X POST localhost:41870/g/labs -d '{"code":"","name":"   "}'
{"id":2,"code":"","name":"   ","capacity":0,"note":null}
[HTTP 201]

$ curl -X POST localhost:41870/g2/labs -d '{"code":"","name":"   "}'
{"status":400,…,"errors":[{"field":"capacity","message":"must not be null"},
  {"field":"code","message":"must not be blank"},{"field":"name","message":"must not be blank"}]}
[HTTP 400]`, { sm: true, hl: [7, 8, 13], title: 'V54App · Spring Boot 4.1.2 · Hibernate Validator 9.1.5.Final' })}
${vsd(
  `<p style="font-size:19px;margin:0">${c('@Validated(OnCreate.class)')} on ${c('/g/labs')}: checked <b>only</b> ${c('@Null')} on ${c('id')}. Empty code, blank name, and missing capacity were <b>accepted with 201</b>.</p>`,
  `<p style="font-size:19px;margin:0">${c('interface OnCreateFixed extends Default')} on ${c('/g2/labs')}: one word fixes it — rejected with <b>400</b> and all 3 field errors.</p>`,
  '✗ Without extends Default',
  '✓ With extends Default',
)}`,
  },

  /* 6. Visual explanation of the Default trap */
  {
    t: 'Why the Default group trap happens',
    body: `
${defaultGroupSvg()}
<p style="font-size:21px;margin:0">When you pass a group to ${c('@Validated(OnCreate.class)')}, Hibernate Validator runs <b>only</b> constraints in that group — it does <b>not</b> implicitly include ${c('Default')}.</p>
${box('Code review rule', 'Whenever you see ' + c('@Validated(SomeGroup.class)') + ', immediately open ' + c('SomeGroup') + ' and check whether it ' + c('extends Default') + '. Missing that one keyword silently disables every plain constraint.', 'do2')}`,
  },

  /* 7. Option 2 — one DTO per operation */
  {
    t: 'Option 2 — one DTO per operation (POST & PUT)',
    body: `
${java(`public interface LabRequests {
    // POST: no id field at all — client cannot supply an id
    record CreateLab(@NotBlank @Size(max = 10) String code,
                     @NotBlank @Size(max = 60) String name,
                     @NotNull @Min(1) @Max(200) Integer capacity) { }

    // PUT: full replacement — all required; no code (immutable)
    record ReplaceLab(@NotBlank @Size(max = 60) String name,
                      @NotNull @Min(1) @Max(200) Integer capacity,
                      @Size(max = 200) String note) { }
}`, { sm: true, hl: [3, 8] })}
${bang(
  ['Field', 'CreateLab (POST)', 'ReplaceLab (PUT)'],
  [
    [c('id'), 'Absent — server generates it', 'In URL path (' + c('/labs/{id}') + ')'],
    [c('code'), 'Required (' + c('@NotBlank') + ', max 10)', '<b class="do">Absent</b> — lab code never changes'],
    [c('name') + ', ' + c('capacity'), 'Required & bounded', 'Required & bounded'],
    [c('note'), 'Not required on create', 'Optional — omitted ⇒ reset to ' + c('null')],
  ],
  { crit: true, co: 18 },
)}`,
  },

  /* 8. Separate DTOs live outputs (POST & PUT) */
  {
    t: 'Separate DTOs in action: POST and PUT outputs',
    body: `
${term(`$ curl -X POST localhost:41870/labs -H 'Content-Type: application/json' \\
  -d '{"id":7,"code":"SEC-04","name":"Lab ATTT","capacity":40}'
{"id":2,"code":"SEC-04","name":"Lab ATTT","capacity":40,"note":null}
[HTTP 201]

$ curl -X PUT localhost:41870/labs/1 -d '{"name":"Lab IoT"}'
{"status":400,…,"errors":[{"field":"capacity","message":"must not be null"}]}
[HTTP 400]

$ curl -X PUT localhost:41870/labs/1 -d '{"code":"HACK","name":"Lab IoT","capacity":30}'
{"id":1,"code":"IOT-01","name":"Lab IoT","capacity":30,"note":null}
[HTTP 200]`, { sm: true, hl: [3, 7, 11], title: 'V54App · Spring Boot 4.1.2 · Jackson 3' })}
${two(
  box('POST ignores client id', c('CreateLab') + ' has no ' + c('id') + ' field, so ' + c('"id":7') + ' is ignored (Boot’s Jackson allows unknown fields by default — lesson 4.2 shows how to reject them).', 'lam'),
  box('PUT replaces whole state', 'Missing ' + c('capacity') + ' ⇒ <b>400</b>. ' + c('"code":"HACK"') + ' has no effect. Omitted ' + c('note') + ' became ' + c('null') + ' — the body <i>is</i> the new state.', 'xanh'),
)}`,
  },

  /* 9. PATCH: three states, not two + naive PATCH failure */
  {
    t: 'PATCH: three states, not two',
    body: `
${patchThreeStatesSvg()}
${term(`$ curl localhost:41870/labs/1
{"id":1,"code":"IOT-01","name":"Lab IoT","capacity":30,"note":"Mang thẻ sinh viên"}
[HTTP 200]
$ curl -X PATCH localhost:41870/naive/labs/1 -d '{"note":null}'
{"id":1,"code":"IOT-01","name":"Lab IoT","capacity":30,"note":"Mang thẻ sinh viên"}
[HTTP 200]`, { sm: true, hl: [5], title: 'NaivePatch: record NaivePatch(@Size(max=60) String name, …, @Size(max=200) String note)' })}
${box('Trap 2 — Naive PATCH cannot clear a field', 'With plain ' + c('String note') + ' and ' + c('if (note != null)') + ', both “not sent” and ' + c('{"note":null}') + ' look identical — the server returns <b>200</b> while the old note stays forever.', 'do2')}`,
  },

  /* 10. Trap 3 — Jackson 3 record + Optional */
  {
    t: 'Trap 3 — Jackson 3: record Optional ⇒ empty()',
    body: `
${two(
  java(`// record: Jackson 3 passes Optional.empty()
// even when the JSON key is ABSENT
public record P(Optional<String> note) { }

// Same for PatchLabRecord on {"capacity":35}:
// absent name → Optional.empty() → 400!`, { sm: true, hl: [3, 6] }),
  java(`// class with setter: called ONLY if key is in JSON
public static class Q {
    private Optional<String> note;
    public Optional<String> getNote() {…}
    public void setNote(Optional<String> n) {…}
}`, { sm: true, hl: [3, 5] }),
)}
${term(`{}             record: note = Optional.empty() (gửi null)
{"note":null}  record: note = Optional.empty() (gửi null)
{"note":"x"}   record: note = Optional[x]
{}             class:  note = null (không gửi)
{"note":null}  class:  note = Optional.empty() (gửi null)
{"note":"x"}   class:  note = Optional[x]`, { sm: true, hl: [1, 4], title: 'EchoApi · /echo/record vs /echo/class · Jackson 3' })}
${box('Why /record/labs/1 failed on {"capacity":35}', 'Sending ' + c('{"capacity":35}') + ' returned <b>400: name must not be blank</b> — Jackson 3 filled absent ' + c('Optional<@NotBlank String> name') + ' with ' + c('Optional.empty()') + ', same as ' + c('"name":null') + '.', 'do2')}`,
  },

  /* 11. Working three-state PATCH with setter-based class */
  {
    t: 'Three-state PATCH with a setter-based class',
    body: `
${java(`public final class PatchLab {
    private Optional<@NotBlank @Size(max = 60) String> name;
    private Optional<@NotNull @Min(1) @Max(200) Integer> capacity;
    private Optional<@Size(max = 200) String> note;
    public Optional<String> getName() { return name; }
    public void setName(Optional<String> name) { this.name = name; } // … same for capacity, note
}`, { sm: true, hl: [2, 3, 4] })}
${term(`$ curl -X PATCH localhost:41870/labs/1 -d '{"capacity":35}'
{"id":1,"code":"IOT-01","name":"Lab IoT","capacity":35,"note":"Mang thẻ sinh viên"}   [HTTP 200]
$ curl -X PATCH localhost:41870/labs/1 -d '{"note":null}'
{"id":1,"code":"IOT-01","name":"Lab IoT","capacity":35,"note":null}                    [HTTP 200]
$ curl -X PATCH localhost:41870/labs/1 -d '{"name":null}'
{"status":400,…,"errors":[{"field":"name","message":"must not be blank"}]}             [HTTP 400]
$ curl -X PATCH localhost:41870/labs/1 -d '{"name":"","capacity":0}'
{"status":400,…,"errors":[{"field":"capacity","message":"must be greater than or equal to 1"},…]} [400]`, { sm: true, hl: [2, 4, 6], title: 'V54App · PatchLab (setter class)' })}
${box('Industry alternatives', c('JsonNullable<T>') + ' (openapi-generator ecosystem — same three states) or <b>JSON Merge Patch</b> (RFC 7396, ' + c('application/merge-patch+json') + ') applied to the current state and validated as a whole.', 'lam')}`,
  },

  /* 12. Decision matrix: Groups vs Separate DTOs vs PATCH */
  {
    t: 'Which one should you choose?',
    giua: true,
    body: `
${bang(
  ['Criterion', 'Validation groups', 'Separate DTOs', 'PATCH DTO'],
  [
    ['Classes', 'Fewer types + marker interfaces', 'More small ' + c('record') + ' classes', 'Dedicated 3-state class or Merge Patch'],
    ['Contract clarity', 'Must read controller + annotations', '<b>Type IS the contract</b> — absent = forbidden', 'Distinguishes keep / clear / set'],
    ['OpenAPI (Ch 12)', 'Harder to show per-endpoint rules', '<b>Clean schema</b> per operation', 'Explicit partial update schema'],
    ['Main risk', c('Default') + ' trap; leaks extra fields', 'Minor extra boilerplate', 'Never reuse ' + c('PUT') + ' DTO or naive ' + c('!= null')],
    ['Best fit', 'Tiny 1–2 rule differences only', '<b class="xanh">Default choice in most teams</b>', 'Partial updates (mobile, settings)'],
  ],
  { crit: true, co: 18, hl: [4] },
)}
${box('Rule of thumb', 'Start with <b>separate DTOs</b> (' + c('CreateLab') + ', ' + c('ReplaceLab') + ', ' + c('PatchLab') + '). Use validation groups only when create and update differ by one or two constraints.', 'xanh')}`,
  },

  /* 13. Hacker corner (1/2): @ModelAttribute object-graph binding */
  {
    t: 'Hacker corner: binding a form to an object graph',
    body: `
${binderGraphSvg()}
${term(`$ curl -X POST localhost:41870/form/bean -d 'labId=1&note=mang+laptop'
{"labId":1,"note":"mang laptop","owner":{"name":"lan","role":"STUDENT"}}   [HTTP 200]
$ curl -X POST localhost:41870/form/bean -d 'labId=1&note=mang+laptop&owner.role=ADMIN&owner.name=admin'
{"labId":1,"note":"mang laptop","owner":{"name":"admin","role":"ADMIN"}}   [HTTP 200]
$ curl -X POST localhost:41870/form/record -d 'labId=1&note=mang+laptop&owner.role=ADMIN'
{"labId":1,"note":"mang laptop"}                                           [HTTP 200]`, { sm: true, hl: [4, 6], title: 'BindApi · @ModelAttribute BookingForm vs BookingFormRecord' })}
${box('@RequestBody vs @ModelAttribute', c('@RequestBody') + ' uses Jackson (JSON). Forms and query strings use Spring’s <b>data binder</b> (' + c('@ModelAttribute') + '), which follows dots into nested JavaBeans — unless you use a <b>record</b> (constructor binding).', 'do2')}`,
  },

  /* 14. Hacker corner (2/2): Spring4Shell (CVE-2022-22965) */
  {
    t: 'Real incident: Spring4Shell (CVE-2022-22965)',
    body: `
${spring4ShellSvg()}
${icards([
  [icoShield('#2f7d4f'), 'Bind to records / small DTOs', 'Use <b>constructor binding</b> (' + c('record') + ') or dedicated form classes containing only fields you accept.'],
  [icoLock('#336791'), 'No security objects on forms', 'Never attach a logged-in user, session, or role object onto a bindable form bean.'],
  [icoFilter('#b85a2b'), 'Allow-list JavaBeans', 'If you must bind a JavaBean, restrict fields with ' + c('@InitBinder') + ' + ' + c('setAllowedFields(...)') + '.'],
  [icoRefresh('#c0392b'), 'Keep Spring patched', 'Spring 5.3.18 / 5.2.20 blocked ' + c('class.module.classLoader') + ' paths on 31 March 2022.'],
], 2, { fs: 18 })}`,
  },

  /* 15. Compared with Node.js (zod) */
  {
    t: 'Compared with Node.js (zod)',
    body: `
${js(`const Lab = z.object({
  name: z.string().trim().min(1).max(60),
  capacity: z.number().int().min(1).max(200),
  note: z.string().max(200).nullable(),
});
const Patch = Lab.partial().strict(); // all fields optional; unknown key ⇒ error`, { sm: true, hl: [6] })}
${term(`refine            ["endAt: phải sau startAt"]
{"capacity":35}   {"capacity":35} · có khoá note? false
{"note":null}     {"note":null} · có khoá note? true
{"name":null}     ["name: Invalid input: expected string, received null"]
{"code":"HACK"}   ["(gốc): Unrecognized key: \\"code\\""]`, { sm: true, hl: [2, 3, 5], title: 'Node 22 · zod 4.6.7' })}
${two(
  box('Three states for free in JS', 'JavaScript has two “nothing” values: absent key is ' + c('undefined') + ' (' + c("'note' in data") + ' = false), explicit ' + c('null') + ' stays ' + c('null') + '.', 'lam'),
  box('Derive & reject strictly', c('.partial()') + ' derives PATCH from create; ' + c('.strict()') + ' rejects ' + c('"code":"HACK"') + ' outright (Spring ignored it); ' + c('.refine') + ' puts cross-field errors on ' + c('endAt') + '.', 'xanh'),
)}`,
  },

  /* 16. In real life and at work */
  {
    t: 'In real life and at work',
    body: `
${icards([
  [icoPhone('#336791'), 'Mobile apps send PATCH', 'Saves bandwidth on mobile networks. A bug report “clearing the note does nothing” is almost always a naive null check.'],
  [icoUsers('#2f7d4f'), 'Admin vs self-service', c('AdminUpdateLab') + ' (may change ' + c('code') + ') vs ' + c('UpdateLab') + ' makes authorization visible right in the method signature (Ch 9).'],
  [icoFlag('#c0392b'), 'Code review red flags', 'Spot ' + c('@Validated(X.class)') + ' where ' + c('X') + ' skips ' + c('Default') + ', or a PATCH handler written with ' + c('if (x != null)') + '.'],
], 3, { fs: 18 })}
${vsd(
  `<ul style="font-size:19px;margin:0;padding-left:22px"><li>One shared DTO with ${c('OnCreate')} not extending ${c('Default')}</li><li>PATCH reusing the PUT DTO or ${c('if (dto.note() != null)')}</li><li>Binding ${c('@ModelAttribute')} into a bean holding ${c('Account owner')}</li></ul>`,
  `<ul style="font-size:19px;margin:0;padding-left:22px"><li>Separate records: ${c('CreateLab')}, ${c('ReplaceLab')}, ${c('AdminUpdateLab')}</li><li>Three-state ${c('PatchLab')} (setter class / ${c('JsonNullable')} / Merge Patch)</li><li>Constructor-bound ${c('record')} or ${c('setAllowedFields')} for forms</li></ul>`,
  '✗ Red flags in PR review',
  '✓ Production-ready patterns',
)}`,
  },

  /* 17. What the interviewer will ask */
  {
    t: 'What the interviewer will ask',
    giua: true,
    body: `
${bang(
  ['Interview question', 'Strong, concise answer'],
  [
    ['What are validation groups?', 'Marker interfaces selecting a subset of constraints; triggered by ' + c('@Validated(Group.class)') + '; untagged constraints live in ' + c('Default') + '.'],
    ['Groups or separate DTOs?', 'Separate DTOs make each operation’s contract explicit and avoid the ' + c('Default') + ' trap; use groups only for tiny differences.'],
    ['PUT vs PATCH?', c('PUT') + ' replaces the whole resource (idempotent); ' + c('PATCH') + ' applies a partial change and must separate absent from ' + c('null') + '.'],
    ['Absent vs null in Java?', 'Setter-based class with ' + c('Optional') + ' fields, ' + c('JsonNullable<T>') + ', or JSON Merge Patch (RFC 7396) on a ' + c('JsonNode') + '.'],
    ['What was Spring4Shell?', 'Data binding walked ' + c('class.module.classLoader') + ' into Tomcat logging config ⇒ RCE (<b>CVE-2022-22965</b>); fixed in Spring <b>5.3.18</b>.'],
  ],
  { crit: true, co: 19 },
)}`,
  },

  /* 18. Practice brief + Merge-then-validate flow */
  {
    t: 'Practice (20 min): PATCH /bookings/{id} for LabFlow',
    body: `
${flow([
  { t: '1. PATCH JSON', s: 'startAt / endAt / note', mau: '#e08a1e' },
  { t: '2. PatchBooking', s: '3-state setter class', mau: '#336791' },
  { t: '3. Merge with old', s: 'keep labId & studentId', mau: '#b85a2b' },
  { t: '4. Validate merged', s: '@BookingWindow check', mau: '#2f7d4f' },
], { h: 126, fs: 21 })}
${steps([
  'Add ' + c('PATCH /bookings/{id}') + ': a student may update ' + c('startAt') + ' / ' + c('endAt') + ' and set or clear ' + c('note') + '.',
  'Forbid changing ' + c('labId') + ' or ' + c('studentId') + ' through this endpoint.',
  'Enforce lesson 5.3 time rules (' + c('@BookingWindow') + ') on the <b>resulting booking</b> after applying the patch.',
])}
${box('Done when', c('{"note":null}') + ' clears the note · ' + c('{"endAt":…}') + ' earlier than stored ' + c('startAt') + ' returns <b>400</b> on ' + c('endAt') + ' · ' + c('{"labId":2}') + ' is either ignored or rejected (documented).', 'xanh')}`,
  },

  /* 19. Solution: PatchBooking & merged validation */
  {
    t: 'One solution: PatchBooking & merged validation',
    body: `
${java(`public final class PatchBooking {            // setter class: absent vs null
    private Optional<LocalDateTime> startAt, endAt;
    private Optional<@Size(max = 200) String> note;
    // getter + setter for each field …
}

// service: apply patch to stored booking, then validate the WHOLE merged object
Booking merged = new Booking(old.labId(), old.studentId(),
        p.getStartAt() == null ? old.startAt() : p.getStartAt().orElseThrow(),
        p.getEndAt()   == null ? old.endAt()   : p.getEndAt().orElseThrow(),
        p.getNote()    == null ? old.note()    : p.getNote().orElse(null));
var errors = validator.validate(merged);     // @BookingWindow runs on result
if (!errors.isEmpty()) throw new ConstraintViolationException(errors);`, { sm: true, hl: [8, 12, 13] })}
${two(
  box('Why validate the merged object?', 'Cross-field rules need both times: a PATCH may send <b>only</b> ' + c('endAt') + ', which must still be after the stored ' + c('startAt') + '. Map ' + c('ConstraintViolationException') + ' → 400 in advice.', 'lam'),
  box('Rejecting unknown fields', 'Want ' + c('{"labId":2}') + ' to fail with 400 instead of being ignored? Annotate ' + c('PatchBooking') + ' with ' + c('@JsonIgnoreProperties(ignoreUnknown = false)') + '.', 'xanh'),
)}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Why did ${c('@Validated(OnCreate.class)')} accept blank data with 201 — and what is the one-word fix?</li>
  <li>Why does a Java ${c('record')} with ${c('Optional<String>')} break three-state PATCH in Jackson 3?</li>
  <li>Why was ${c('BookingFormRecord')} safe from ${c('owner.role=ADMIN')} while ${c('BookingForm')} was not?</li>
</ol>
${box('Answers', '1) Plain constraints belong to ' + c('Default') + ', skipped unless ' + c('OnCreate extends Default') + '. 2) Jackson 3 passes ' + c('Optional.empty()') + ' for absent record params (same as explicit ' + c('null') + '); a setter class leaves them ' + c('null') + '. 3) Records use <b>constructor binding</b> for declared components only.', 'xanh')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary',
    giua: true,
    body: `
<ul>
  <li>A validation group without ${c('extends Default')} silently skips every plain constraint (blank data got <b>201</b>)</li>
  <li><b>Separate DTOs</b> make each contract visible: create without ${c('id')}, PUT without ${c('code')}, PATCH with three-state fields</li>
  <li>Measured on Jackson 3: naive PATCH cannot clear; ${c('record')} + ${c('Optional')} conflates absent with ${c('null')}; a <b>setter class</b> works</li>
  <li>Binding JavaBean graphs allowed ${c('owner.role=ADMIN')} (the Spring4Shell mechanism, 2022) — prefer <b>records</b></li>
  <li>Next: <b>5.5 — Lab 5</b> (validation, custom validators &amp; global error handling in LabFlow)</li>
</ul>
${box('Go deeper', '<b>RFC 7396</b> — JSON Merge Patch (rfc-editor.org/rfc/rfc7396) · <b>CVE-2022-22965</b> — Spring4Shell advisory (spring.io/security/cve-2022-22965)', 'lam')}`,
  },
]);
