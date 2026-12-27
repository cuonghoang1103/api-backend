/**
 * sb-13-4 — Spring Boot · Chapter 13 · Lesson 13.4 "Chapter 13 lab + interview questions" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (phần ml-en + ml-vi). Mọi mã nguồn và output chấm (starter 1/10, bẫy 9/10, lời giải 10/10)
 * lấy trực tiếp từ kết quả chạy thật trong bài web.
 */
import {
  lamDeck, java, sql, term, bang, two, cot, box, cards, icards, iconSvg, steps, vsd, flow, hub, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-13-4',
  code: 'SB 13.4',
  title: 'Chapter 13 lab + interview questions',
  sub: 'Redis catalog cache · atomic rate limiting · outage resilience · 5 interview rounds',
};

/* Icon nét mảnh 1 màu cho icards */
const icBolt = (m = '#336791') => iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', m);
const icShield = (m = '#2f7d4f') => iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', m);
const icHeart = (m = '#e08a1e') => iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', m);
const icMic = (m = '#b85a2b') => iconSvg('<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>', m);
const icKey = (m = '#336791') => iconSvg('<path d="M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>', m);
const icClock = (m = '#b85a2b') => iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', m);
const icLock = (m = '#c0392b') => iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', m);
const icSliders = (m = '#2f7d4f') => iconSvg('<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>', m);

/* SVG 1 (Slide 3): Ba mối đe doạ tuần demo → Khiên Redis → LabFlow API */
const demoThreats = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="10" width="386" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <circle cx="48" cy="52" r="22" fill="#336791"/>
  <text x="48" y="59" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">1</text>
  <text x="84" y="44" font-size="21" font-weight="800" fill="#245077">Catalog read storm</text>
  <text x="84" y="72" font-size="17" fill="#555">Students refresh every few seconds</text>

  <rect x="10" y="111" width="386" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <circle cx="48" cy="153" r="22" fill="#e08a1e"/>
  <text x="48" y="160" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">2</text>
  <text x="84" y="145" font-size="21" font-weight="800" fill="#b85a2b">Booking spam script</text>
  <text x="84" y="173" font-size="17" fill="#555">Classmate books one lab 50 times</text>

  <rect x="10" y="212" width="386" height="84" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <circle cx="48" cy="254" r="22" fill="#c0392b"/>
  <text x="48" y="261" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">3</text>
  <text x="84" y="246" font-size="21" font-weight="800" fill="#a52a1d">Password guessing</text>
  <text x="84" y="274" font-size="17" fill="#555">Trying manager login all evening</text>

  <line x1="400" y1="52" x2="496" y2="96" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>
  <line x1="400" y1="153" x2="496" y2="153" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>
  <line x1="400" y1="254" x2="496" y2="210" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="502" y="16" width="244" height="274" rx="16" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="624" y="50" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Redis Shield</text>
  <rect x="522" y="68" width="204" height="54" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="624" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Cache catalog</text>
  <text x="624" y="113" text-anchor="middle" font-size="16" fill="#555">fresh + commit-safe</text>
  <rect x="522" y="136" width="204" height="54" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="624" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Limit bookings</text>
  <text x="624" y="181" text-anchor="middle" font-size="16" fill="#555">5 / user / minute</text>
  <rect x="522" y="204" width="204" height="54" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="624" y="228" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Limit logins</text>
  <text x="624" y="249" text-anchor="middle" font-size="16" fill="#555">5 / email / 15 min</text>

  <line x1="750" y1="153" x2="836" y2="153" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <text x="793" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">safe load</text>

  <rect x="842" y="54" width="258" height="198" rx="16" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="971" y="106" text-anchor="middle" font-size="23" font-weight="800" fill="#245077">LabFlow API</text>
  <text x="971" y="138" text-anchor="middle" font-size="20" font-weight="700" fill="#336791">+ PostgreSQL</text>
  <text x="971" y="182" text-anchor="middle" font-size="17" fill="#555">Fast under load</text>
  <text x="971" y="208" text-anchor="middle" font-size="17" fill="#555">Still up if Redis pauses</text>
</svg>`;

/* SVG 2 (Slide 5): Kiến trúc bộ chấm tự động cham.sh */
const graderArch = () => `<svg viewBox="0 0 1110 324" width="1110" height="324" font-family="Arial">
  <defs>
    <marker id="ag1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ag2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="18" width="280" height="292" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="150" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">cham.sh (Grader)</text>
  <rect x="28" y="74" width="244" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="150" y="102" text-anchor="middle" font-size="17" fill="#333">1. Real HTTP + 30x burst</text>
  <rect x="28" y="130" width="244" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="150" y="158" text-anchor="middle" font-size="17" fill="#333">2. Inspect via redis-cli</text>
  <rect x="28" y="186" width="244" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="150" y="214" text-anchor="middle" font-size="17" fill="#333">3. Direct SQL row edit</text>
  <rect x="28" y="242" width="244" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="150" y="270" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">4. docker pause Redis</text>

  <rect x="382" y="10" width="718" height="304" rx="16" fill="#f9fbfd" stroke="#336791" stroke-width="2.5" stroke-dasharray="8 6"/>
  <text x="404" y="40" font-size="18" font-weight="800" fill="#245077">Isolated Docker netns (fresh DB &amp; Redis, random passwords)</text>

  <rect x="404" y="64" width="276" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="542" y="96" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">LabFlow App (Java 21)</text>
  <text x="542" y="126" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">:8080 · profile dev</text>
  <text x="542" y="154" text-anchor="middle" font-size="16" fill="#555">LABFLOW_NOW fixed clock</text>

  <rect x="794" y="58" width="286" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="937" y="90" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Redis 7 (alpine)</text>
  <text x="937" y="118" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">localhost:6379</text>
  <text x="937" y="144" text-anchor="middle" font-size="16" fill="#555">no password · --save ""</text>

  <rect x="794" y="190" width="286" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="937" y="222" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">PostgreSQL 16</text>
  <text x="937" y="250" text-anchor="middle" font-size="17" fill="#333">Clean DB + sample labs</text>
  <text x="937" y="276" text-anchor="middle" font-size="16" fill="#555">edited directly in Item 4</text>

  <line x1="292" y1="112" x2="398" y2="112" stroke="#b85a2b" stroke-width="3" marker-end="url(#ag1)"/>
  <text x="336" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">HTTP</text>
  <line x1="682" y1="110" x2="788" y2="110" stroke="#336791" stroke-width="3" marker-end="url(#ag2)"/>
  <text x="735" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">cache</text>
  <path d="M682,148 L738,148 L738,242 L788,242" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#ag2)"/>
  <text x="762" y="230" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">SQL</text>
  <line x1="292" y1="254" x2="398" y2="254" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#ag1)"/>
  <text x="336" y="240" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">docker</text>
  <rect x="404" y="214" width="308" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="558" y="246" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Direct container checks</text>
  <text x="558" y="274" text-anchor="middle" font-size="16" fill="#555">redis-cli · psql · docker pause</text>
</svg>`;

/* SVG 3 (Slide 8): Luồng đọc cache (Items 1–5) & luồng xoá sau commit (Item 6) */
const cacheFlow = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="cf1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="cf2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <text x="12" y="22" font-size="18" font-weight="800" fill="#245077">READ PATH (Items 1–5): GET /api/v1/labs/IOT-01</text>
  <rect x="10" y="34" width="204" height="86" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="112" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">GET /labs/IOT-01</text>
  <text x="112" y="96" text-anchor="middle" font-size="16" fill="#555">via @Cacheable</text>

  <line x1="216" y1="77" x2="264" y2="77" stroke="#336791" stroke-width="3" marker-end="url(#cf1)"/>
  <rect x="270" y="34" width="276" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="408" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Redis (JSON + TTL)</text>
  <text x="408" y="92" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">labflow::lab::IOT-01</text>

  <line x1="548" y1="77" x2="604" y2="77" stroke="#336791" stroke-width="3" marker-end="url(#cf1)"/>
  <text x="576" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#555">miss</text>
  <rect x="610" y="34" width="214" height="86" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="717" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">PostgreSQL</text>
  <text x="717" y="96" text-anchor="middle" font-size="16" fill="#555">not hit when cached</text>

  <rect x="854" y="34" width="246" height="86" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="977" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">Item 4 Proof</text>
  <text x="977" y="90" text-anchor="middle" font-size="16" fill="#404040">DB edited behind back →</text>
  <text x="977" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">API still returns "Lab IoT"</text>

  <text x="12" y="162" font-size="18" font-weight="800" fill="#b85a2b">WRITE PATH (Item 6): PATCH /api/v1/labs/HW-04/status</text>
  <rect x="10" y="176" width="228" height="86" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="124" y="210" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Manager PATCH</text>
  <text x="124" y="238" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">status: MAINTENANCE</text>

  <line x1="240" y1="219" x2="290" y2="219" stroke="#b85a2b" stroke-width="3" marker-end="url(#cf2)"/>
  <rect x="296" y="176" width="222" height="86" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="407" y="210" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. UPDATE DB</text>
  <text x="407" y="238" text-anchor="middle" font-size="16" fill="#555">inside transaction</text>

  <line x1="520" y1="219" x2="570" y2="219" stroke="#b85a2b" stroke-width="3" marker-end="url(#cf2)"/>
  <rect x="576" y="176" width="212" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="682" y="210" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">2. COMMIT</text>
  <text x="682" y="238" text-anchor="middle" font-size="16" fill="#555">new status durable</text>

  <line x1="790" y1="219" x2="840" y2="219" stroke="#b85a2b" stroke-width="3" marker-end="url(#cf2)"/>
  <rect x="846" y="176" width="254" height="86" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="973" y="210" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">3. @CacheEvict</text>
  <text x="973" y="238" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">transactionAware()</text>
</svg>`;

/* SVG 4 (Slide 10): Cuộc đua GET-then-SET vs Lua nguyên tử */
const raceVsLua = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <rect x="10" y="6" width="535" height="236" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">GET then SET — Race Condition</text>
  <text x="30" y="76" font-size="17" font-weight="700" fill="#333">Req A</text>
  <rect x="102" y="54" width="140" height="32" rx="6" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="172" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">GET → 4</text>
  <rect x="262" y="54" width="150" height="32" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="337" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SET 5 (ok)</text>

  <text x="30" y="120" font-size="17" font-weight="700" fill="#333">Req B</text>
  <rect x="122" y="98" width="140" height="32" rx="6" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="192" y="120" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">GET → 4</text>
  <rect x="282" y="98" width="150" height="32" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="357" y="120" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SET 5 (ok)</text>

  <text x="30" y="164" font-size="17" font-weight="700" fill="#333">Req C</text>
  <rect x="142" y="142" width="140" height="32" rx="6" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="212" y="164" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">GET → 4</text>
  <rect x="302" y="142" width="150" height="32" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="377" y="164" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SET 5 (ok)</text>

  <rect x="28" y="190" width="499" height="38" rx="8" fill="#c0392b"/>
  <text x="277" y="215" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">30 concurrent → 8 slip past limit 5 (Item 8 FAILS)</text>

  <rect x="565" y="6" width="535" height="236" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="832" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Redis Lua INCR + PEXPIRE — Atomic</text>

  <rect x="588" y="60" width="488" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="832" y="90" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">Req 1..5  → INCR returns 1..5 → ALLOW</text>

  <rect x="588" y="122" width="488" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="832" y="152" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#a52a1d">Req 6..30 → INCR returns 6..30 → HTTP 429</text>

  <rect x="583" y="190" width="499" height="38" rx="8" fill="#2f7d4f"/>
  <text x="832" y="215" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Single-threaded Lua: 30 concurrent → exactly 5 pass</text>
</svg>`;

/* SVG 5 (Slide 12): So sánh thời gian chờ khi Redis bị docker pause (tỉ lệ thật tới mốc 3.0 s) */
const redisPauseSvg = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <text x="10" y="60" font-size="18" font-weight="700" fill="#a52a1d">Default client (60 s)</text>
  <rect x="240" y="36" width="858" height="36" rx="7" fill="#c0392b"/>
  <text x="555" y="60" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Blocks API thread up to 60 s → Item 10 FAILS</text>

  <text x="10" y="114" font-size="18" font-weight="700" fill="#1f6b40">GET /labs/NET-02</text>
  <rect x="240" y="90" width="111" height="36" rx="7" fill="#2f7d4f"/>
  <text x="363" y="114" font-size="17" font-weight="700" fill="#1f6b40">0.520 s → HTTP 200 (CacheErrorHandler → DB)</text>

  <text x="10" y="168" font-size="18" font-weight="700" fill="#245077">POST /bookings</text>
  <rect x="240" y="144" width="227" height="36" rx="7" fill="#336791"/>
  <text x="479" y="168" font-size="17" font-weight="700" fill="#245077">1.066 s → HTTP 201 (limiter fail-open)</text>

  <line x1="880" y1="24" x2="880" y2="186" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="880" y="17" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">3.0 s grader limit</text>
</svg>`;

/* SVG 6 (Slide 15): Luồng gọi @Cacheable qua proxy + bẫy self-invocation */
const cacheableFlow = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <defs>
    <marker id="q1a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="q1g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="q1b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="48" width="168" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="94" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Caller</text>
  <text x="94" y="110" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">getLab(code)</text>

  <line x1="180" y1="90" x2="222" y2="90" stroke="#b85a2b" stroke-width="3" marker-end="url(#q1a)"/>
  <rect x="228" y="48" width="200" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="328" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Spring Proxy</text>
  <text x="328" y="110" text-anchor="middle" font-size="16" fill="#555">builds key from args</text>

  <line x1="430" y1="90" x2="472" y2="90" stroke="#b85a2b" stroke-width="3" marker-end="url(#q1a)"/>
  <rect x="478" y="48" width="194" height="84" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="575" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Named Cache</text>
  <text x="575" y="110" text-anchor="middle" font-size="16" fill="#555">lookup in Redis</text>

  <path d="M674,74 L732,44" stroke="#2f7d4f" stroke-width="3" marker-end="url(#q1g)"/>
  <rect x="738" y="8" width="362" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="919" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">HIT → Return cached value</text>
  <text x="919" y="64" text-anchor="middle" font-size="16" fill="#555">Method body does NOT execute</text>

  <path d="M674,106 L732,136" stroke="#336791" stroke-width="3" marker-end="url(#q1b)"/>
  <rect x="738" y="100" width="362" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="919" y="130" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">MISS → Run method → Store</text>
  <text x="919" y="156" text-anchor="middle" font-size="16" fill="#555">Skip store if unless matches (e.g. null)</text>

  <rect x="10" y="190" width="1090" height="44" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="218" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Self-invocation pitfall: calling this.method() inside the same bean bypasses the proxy → cache never runs!</text>
</svg>`;

/* SVG 7 (Slide 16): Cache stampede 50 miss đồng thời vs locking writer */
const stampedeSvg = () => `<svg viewBox="0 0 1110 216" width="1110" height="216" font-family="Arial">
  <defs>
    <marker id="stR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="stG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="6" width="535" height="204" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">No lock — or sync alone with Spring Data Redis</text>
  <rect x="30" y="58" width="144" height="94" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="102" y="98" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">50 misses</text>
  <text x="102" y="126" text-anchor="middle" font-size="16" fill="#555">same instant</text>
  <line x1="178" y1="70" x2="346" y2="70" stroke="#c0392b" stroke-width="2.2" marker-end="url(#stR)"/>
  <line x1="178" y1="88" x2="346" y2="88" stroke="#c0392b" stroke-width="2.2" marker-end="url(#stR)"/>
  <line x1="178" y1="106" x2="346" y2="106" stroke="#c0392b" stroke-width="2.2" marker-end="url(#stR)"/>
  <line x1="178" y1="124" x2="346" y2="124" stroke="#c0392b" stroke-width="2.2" marker-end="url(#stR)"/>
  <line x1="178" y1="142" x2="346" y2="142" stroke="#c0392b" stroke-width="2.2" marker-end="url(#stR)"/>
  <rect x="354" y="58" width="170" height="94" rx="10" fill="#c0392b"/>
  <text x="439" y="98" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">PostgreSQL</text>
  <text x="439" y="128" text-anchor="middle" font-size="18" font-weight="700" fill="#ffe5e2">50 DB queries</text>
  <text x="277" y="190" text-anchor="middle" font-size="16" fill="#a52a1d">Measured: all 50 concurrent misses hammer the DB</text>

  <rect x="565" y="6" width="535" height="204" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="832" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Locking cache writer (across instances)</text>
  <rect x="585" y="58" width="144" height="94" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="657" y="98" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">50 misses</text>
  <text x="657" y="126" text-anchor="middle" font-size="16" fill="#555">same instant</text>
  <line x1="732" y1="105" x2="770" y2="105" stroke="#2f7d4f" stroke-width="3" marker-end="url(#stG)"/>
  <rect x="776" y="74" width="90" height="62" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="821" y="112" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">LOCK</text>
  <line x1="868" y1="105" x2="904" y2="105" stroke="#2f7d4f" stroke-width="3" marker-end="url(#stG)"/>
  <rect x="910" y="58" width="170" height="94" rx="10" fill="#2f7d4f"/>
  <text x="995" y="98" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">PostgreSQL</text>
  <text x="995" y="128" text-anchor="middle" font-size="18" font-weight="700" fill="#d9f5e3">1 DB query</text>
  <text x="832" y="190" text-anchor="middle" font-size="16" fill="#1f6b40">Measured: 1 query across nodes (cost: per-cache lock)</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 13 — Caching with Redis', bai: '13.4' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Chapter 13 lab +<br>interview questions',
    sub: 'Redis catalog cache, atomic rate limiting, outage resilience<br>— graded live on LabFlow, plus 5 interview rounds.',
  },

  /* 2 — Learning goals (icards + box) */
  {
    t: 'What you will build and prove',
    body: icards([
      [icBolt('#336791'), 'Catalog cache in Redis', 'Cache lab lookups as readable JSON with TTL and commit-safe eviction — never serving stale status or junk 404 keys.'],
      [icShield('#2f7d4f'), 'Atomic rate limiting', 'Cap bookings (5/min per user) and login attempts (5/15m per email) across instances — immune to concurrency races and spoofed IPs.'],
      [icHeart('#e08a1e'), 'Survive a frozen Redis', 'Configure fast timeouts, a cache error handler, and fail-open fallback so reads and bookings succeed under 3 s during an outage.'],
      [icMic('#b85a2b'), '5 interview answers', 'Walk through @Cacheable, cache consistency, stampede measurements, distributed login limits, and Redis security (HeadCrab).'],
    ], 2, { fs: 19 }) +
    box('How this lab is judged', 'An automated grader runs <b>10 live checks</b> against your API, PostgreSQL, and Redis — plus a <b>5-point review</b> of your cache contract, fail decision, and code.', 'lam'),
  },

  /* 3 — Everyday scenario FIRST (SVG #1) */
  {
    t: 'Everyday scenario: demo week under fire',
    body: `${demoThreats()}
<p style="font-size:22px;margin:0">Your team demo is next week, and three real traffic patterns hit LabFlow at the same time — heavy catalog reads, a script spamming 50 bookings, and password guesses on the manager account.</p>
${box('The engineering goal', 'Put <b>Redis</b> in front of the catalog without ever returning wrong data, enforce limits across <b>every app instance</b>, and keep the API alive if Redis freezes.', 'xanh')}`,
  },

  /* 4 — Starting point & grader contract */
  {
    t: 'Starting point & the grader contract',
    body: two(
      cot(
        box('Starting point', 'The <b>Chapter 18 LabFlow</b> starter, unchanged: no cache, no Redis dependency, no rate limiter. Everything from Chapter 13 is missing.', ''),
        `<ul style="font-size:21px">
          <li>You may refactor any internal class or config</li>
          <li>The grader only relies on the <b>contract</b> on the right</li>
          <li>Every run generates fresh random DB, JWT, and user passwords</li>
        </ul>`,
      ),
      bang(['Contract item', 'Grader assumes'], [
        ['Build & main', `${c('mvn compile')} · ${c('vn.labflow.LabflowApplication')}`],
        ['Profile & clock', `profile ${c('dev')} (sample labs) · ${c('LABFLOW_NOW')}`],
        ['DB & manager', `${c('LABFLOW_DB_*')} · ${c('LABFLOW_MANAGER_PASSWORD')}`],
        ['Redis address', `${c('localhost:6379')}, no password (private netns)`],
        ['Lab cache key', `${c('labflow::lab::<code>')}`],
        ['Limit error', `HTTP 429 · ${c('code: RATE_LIMITED')}`],
      ], { crit: true, co: 18 }),
      'r46',
    ) +
    box('Why the contract is minimal', `Only these 6 external boundaries are fixed so ${c('cham.sh')} can build, boot, and probe your API — every internal class, package, and Spring bean stays completely yours to design.`, 'xanh'),
  },

  /* 5 — How the grader tests your API (SVG #2) */
  {
    t: 'How the automated grader tests your API',
    body: `${graderArch()}
${box('Reviewer + attacker in ~35 seconds', 'The script copies your project, compiles it, boots clean PostgreSQL 16 + Redis 7, fires real HTTP calls (including 30 concurrent bookings and 6 spoofed IPs), inspects Redis directly, edits PostgreSQL behind your back, and runs <b>docker pause</b> on Redis.', 'lam')}`,
  },

  /* 6 — Part A: 5 tasks & 10 graded checks */
  {
    t: 'Part A: 5 tasks mapped to 10 graded checks',
    body: bang(['Task', 'Items', 'What must pass'], [
      ['1. Cache catalog', '1 – 5', `${c('GET /api/v1/labs/{code}')} → key ${c('labflow::lab::<code>')}, JSON value, TTL 60–900 s, true cache hit on DB edit, 404 creates no key`],
      ['2. Evict on write', '6', `${c('PATCH /api/v1/labs/{code}/status')} → next GET sees new status immediately; eviction runs <b>after commit</b>`],
      ['3. Limit bookings', '7 – 8', `≤ 5 ${c('POST /api/v1/bookings')} / user / min → 6th gets 429 ${c('problem+json')}, ${c('RATE_LIMITED')}, ${c('Retry-After')} 1–60; 30 concurrent ≤ 5 pass`],
      ['4. Limit logins (new)', '9', '≤ 5 attempts / <b>email</b> / 15 min regardless of spoofed X-Forwarded-For; other emails unaffected'],
      ['5. Survive Redis', '10', `With Redis paused (${c('docker pause')}), GET lab → 200 and POST booking → 201, each under <b>3 seconds</b>`],
    ], { crit: true, co: 18 }) +
    box('New challenge in this lab', 'Tasks 1–3 and 5 build directly on Lessons 13.1–13.3. <b>Task 4 (login limit)</b> is brand new — design it using the atomic Redis limiter pattern.', 'xanh'),
  },

  /* 7 — Baseline run: starter scores 1/10 (real output) */
  {
    t: 'Baseline run: starter scores 1 / 10',
    body: term(`$ bash lam.sh starter && bash cham.sh ~/lab13/starter
Mục 1: TRƯỢT — khoá labflow::lab::IOT-01 trong Redis: 0 (các khoá:  )
Mục 2: TRƯỢT — giá trị: ?
Mục 3: TRƯỢT — TTL = -2 s (cần 60–900)
Mục 4: TRƯỢT — sau khi sửa CSDL, API trả name = "null"
Mục 5: ĐẠT   — GET KHONG-99: HTTP 404, khoá rác: 0
Mục 6: TRƯỢT — sau PATCH MAINTENANCE, GET HW-04 trả status = 404
Mục 7: TRƯỢT — 5 lần đầu: 201 201 201 201 201 · lần 6: HTTP 201, Retry-After -, …
Mục 8: TRƯỢT — 30 request đồng thời: 30 cái không bị 429 (tối đa 5)
Mục 9: TRƯỢT — cùng email, 6 IP giả: 401 401 401 401 401 401 · email khác: 401
Mục 10: TRƯỢT — Redis dừng: GET NET-02 HTTP 404 (0.010193 s), POST đặt HTTP 201 (0.031703 s)
Điểm: 1/10   (thời gian chấm 0:31.46)`, { sm: true, hl: [6, 12] }) +
    two(
      box('Why Item 5 passed by luck', 'There is no cache yet, so an unknown code returns 404 and leaves zero keys in Redis.', 'lam'),
      box('Why everything else failed', 'No Redis key or TTL, all 30 concurrent bookings pass, all 6 bad logins return 401, and catalog GETs fail.', 'do2'),
    ),
  },

  /* 8 — Tasks 1–2: Catalog cache & commit-safe eviction (SVG #3) */
  {
    t: 'Tasks 1–2: Catalog cache & commit-safe eviction',
    body: `${cacheFlow()}
${two(
  box('Avoiding subtle cache bugs (Items 2–5)', `Use JSON serializer with a <b>type allow-list</b> (never JDK bytes), TTL with jitter (${c('10m ± 1m')}), and ${c('unless = "#result == null"')} so 404 never stores a junk key.`, 'xanh'),
  box('Why Item 4 edits PostgreSQL directly', 'If your code writes a Redis key manually but still queries PostgreSQL on GET, Item 4 catches it immediately by renaming IOT-01 in SQL.', 'lam'),
)}`,
  },

  /* 9 — The trap: GET-then-SET limiter (9/10, real code + output) */
  {
    t: 'The trap: GET-then-SET limiter scores 9 / 10',
    body: java(`public void kiem(String viec, String ai, int toiDa, Duration cua) {
    String k = "labflow::gh::" + viec + "::" + ai;
    try {
        String v = redis.opsForValue().get(k);
        int n = v == null ? 0 : Integer.parseInt(v);
        if (n >= toiDa) throw new QuaNhieu(cua.toSeconds());
        redis.opsForValue().set(k, String.valueOf(n + 1), cua);
    } catch (DataAccessException e) { /* Redis chết: cho qua */ }
}`, { sm: true, hl: [4, 7] }) +
    term(`$ bash cham.sh ~/lab13/bay   # same solution, but GET then SET limiter
Mục 1..6: ĐẠT — cache key, JSON, TTL 615 s, hit proof, no 404 junk, PATCH evict
Mục 7: ĐẠT   — 5 lần đầu: 201 … · lần 6: HTTP 429, Retry-After 60, code RATE_LIMITED
Mục 8: TRƯỢT — 30 request đồng thời: 8 cái không bị 429 (tối đa 5)
Mục 9..10: ĐẠT — login 6 spoofed IPs blocked; Redis paused GET 0.518 s, POST 1.030 s
Điểm: 9/10   (thời gian chấm 0:37.59)`, { sm: true, hl: [4] }) +
    box('Production consequence', 'Sequential tests (Item 7) pass 100%, hiding the bug. Under 30 simultaneous requests, <b>8 slipped past a limit of 5</b> — enough for a script to grab every slot in the week.', 'do2'),
  },

  /* 10 — Why 8 of 30 slipped through — and the Lua fix (SVG #4 + vsd) */
  {
    t: 'Why 8 of 30 slipped through — and the Lua fix',
    body: `${raceVsLua()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Two round-trips (GET → SET)</b></p>
   <p style="font-size:18px;margin:6px 0 0">Multiple threads read ${c('n = 4')} before any thread writes ${c('5')}. Every thread thinks it is #5 and overwrites the same value.</p>`,
  `<p style="font-size:19px;margin:0"><b>One atomic Redis Lua script</b></p>
   <p style="font-size:18px;margin:6px 0 0">Run ${c('INCR')} + ${c('PEXPIRE')} (on count == 1) inside Redis's single thread. No two requests can see the same count.</p>`,
  '✗ Wrong: Read–Modify–Write in Java',
  '✓ Right: Atomic Lua INCR + PEXPIRE',
)}`,
  },

  /* 11 — Task 4 (new): Login rate limiting in AuthController (real code) */
  {
    t: 'Task 4 (new): Login rate limiting in AuthController',
    body: java(`@PostMapping("/login")
Token dangNhap(@Valid @RequestBody DangNhap r) {
    // Max 5 attempts per normalized EMAIL per 15 min — independent of client IP headers
    gioiHan.kiem("dang-nhap", r.email().trim().toLowerCase(), 5, Duration.ofMinutes(15));
    Account a = accounts.findByEmail(r.email().trim().toLowerCase())
        .filter(x -> pe.matches(r.password(), x.getPasswordHash()))
        .orElseThrow(() -> new LoiNghiepVu(
            HttpStatus.UNAUTHORIZED, "BAD_CREDENTIALS", "sai email hoặc mật khẩu"));
    // … issue HS256 JWT with issuer "labflow", uid, roles, ttl …
    return new Token(at, "Bearer", ttl.toSeconds());
}`, { sm: true, hl: [4, 5, 6] }) +
    cards([
      ['1. Key by email', `Normalize with ${c('trim().toLowerCase()')}. Spoofing ${c('X-Forwarded-For')} across 6 IPs cannot bypass the limit, and other emails stay unaffected.`],
      ['2. Check FIRST', `Call ${c('gioiHan.kiem(...)')} <b>before</b> ${c('pe.matches(...)')} so wrong passwords count toward the cap and cannot burn password-hashing CPU.`],
      ['3. Uniform 401', `Wrong email and wrong password return the exact same ${c('BAD_CREDENTIALS')} message — attackers cannot enumerate valid accounts.`],
    ], 3),
  },

  /* 12 — Task 5: Surviving a frozen Redis (real config + SVG #5) */
  {
    t: 'Task 5: Surviving a frozen Redis (docker pause)',
    body: sql(`# application.properties — added for Chapter 13
spring.data.redis.host=\${LABFLOW_REDIS_HOST:localhost}
spring.data.redis.port=6379
spring.data.redis.timeout=500ms
spring.data.redis.connect-timeout=1s
labflow.cache.ttl=10m
labflow.cache.lech=1m`, { lang: 'properties', sm: true, hl: [4, 5] }) +
    redisPauseSvg() +
    box('Fail fast, never hang', 'The default Redis client waits up to <b>60 s</b> for a command — a frozen cache stalls your entire API. With a <b>500 ms</b> timeout, a custom <b>CacheErrorHandler</b>, and fail-open catch, both GET and POST finish well under 3 s.', 'xanh'),
  },

  /* 13 — Official solution: 10/10 & changed files map (real output) */
  {
    t: 'Official solution: 10 / 10 & changed files',
    body: term(`$ bash cham.sh ~/lab13/giai
Mục 1: ĐẠT   — khoá labflow::lab::IOT-01 trong Redis: 1 (các khoá: labflow::lab::IOT-01 )
Mục 2: ĐẠT   — giá trị: {"@class":"vn.labflow.catalog.LabInfo","id":1,"code":"IOT-01","name":"
Mục 3: ĐẠT   — TTL = 652 s (cần 60–900)
Mục 4: ĐẠT   — sau khi sửa CSDL, API trả name = "Lab IoT"
Mục 5: ĐẠT   — GET KHONG-99: HTTP 404, khoá rác: 0
Mục 6: ĐẠT   — sau PATCH MAINTENANCE, GET HW-04 trả status = MAINTENANCE
Mục 7: ĐẠT   — 5 lần đầu: 201 201 201 201 201 · lần 6: HTTP 429, Retry-After 60, code RATE_LIMITED
Mục 8: ĐẠT   — 30 request đồng thời: 5 cái không bị 429 (tối đa 5)
Mục 9: ĐẠT   — cùng email, 6 IP giả: 401 401 401 401 401 429 · email khác: 401
Mục 10: ĐẠT   — Redis dừng: GET NET-02 HTTP 200 (0.520362 s), POST đặt HTTP 201 (1.065947 s)
Điểm: 10/10   (thời gian chấm 0:35.74)`, { sm: true, hl: [4, 9, 11, 12] }) +
    `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${[
      ['pom.xml + properties', 'Cache & Redis starters · 500ms timeout · 10m TTL + 1m jitter'],
      ['shared/CacheCauHinh', 'JSON allow-list · labflow:: prefix · tx-aware · error handler'],
      ['Catalog + Controller', 'LabCatalogImpl @Cacheable (unless null) · @CacheEvict on PATCH'],
      ['shared/GioiHan + XuLyLoi', 'Lua INCR+PEXPIRE (fail-open) · 429 problem+json + Retry-After'],
      ['BookingController.dat', 'Calls gioiHan.kiem("dat", userId, 5, 1 min) before booking'],
      ['AuthController.dangNhap', 'NEW: gioiHan.kiem("dang-nhap", normalizedEmail, 5, 15 min)'],
    ].map(([h, p]) => `<div class="card" style="padding:8px 12px"><div class="h" style="font-size:18px;margin-bottom:3px">${h}</div><p style="font-size:17px;line-height:1.28">${p}</p></div>`).join('')}</div>`,
  },

  /* 14 — Part B & the 15-point grading rubric */
  {
    t: 'Part B & the 15-point grading rubric',
    body: two(
      bang(['Part', 'Pts', 'What earns full marks'], [
        ['Grader', '10', '1 point per automated check (Items 1–10)'],
        ['Cache contract', '2', 'Every cache in README: key, TTL + why, who evicts, outage behavior — matching code'],
        ['Fail decision', '1', 'Login when Redis is down: fail-open vs fail-closed + 1 sentence tied to the feature'],
        ['Code review', '2', 'No user data cached without user in key; no self-called @Cacheable; no unsafe default typing'],
      ], { crit: true, co: 18 }),
      cot(
        box('Cache contract in README', 'Write down every cache name, key format, TTL rationale, every eviction path, and Redis-down behavior so teammates never break it silently.', 'lam'),
        box('Login fail decision', 'Explicitly choose <b>fail-open</b> (availability) or <b>fail-closed</b> (brute-force protection) when Redis is down, and justify it in one sentence.', ''),
      ),
      'r64',
    ) +
    box('3 instant code-review red flags', `Caching per-user data under a shared key (data leak!) · Putting ${c('@Cacheable')} on a self-invoked method · Enabling unrestricted Jackson default typing (deserialization RCE).`, 'do2'),
  },

  /* 15 — Interview Q1 & Q2: @Cacheable flow & consistency (SVG #6) */
  {
    t: 'Interview Q1 & Q2: @Cacheable & consistency',
    body: `${cacheableFlow()}
${two(
  box('Q1 · Walk through @Cacheable', 'Spring proxy intercepts → builds key from args → checks named cache. <b>Hit</b> returns immediately (body skipped). <b>Miss</b> runs method and stores unless <b>unless</b> matches. Mention <b>self-invocation</b>.', 'lam'),
  box('Q2 · Keeping DB & cache consistent', `<b>Cache-aside</b>: update DB → commit → evict (${c('transactionAware()')}). Every writer evicts; TTL bounds drift; double-delete or versions handle slow-reader races. Name data you <b>refuse to cache</b>.`, 'xanh'),
)}`,
  },

  /* 16 — Interview Q3: Cache stampede — measured (SVG #7 + bang) */
  {
    t: 'Interview Q3: Cache stampede — measured',
    body: `${stampedeSvg()}
${bang(['Strategy', '50 concurrent misses', 'What to tell the interviewer'], [
  ['Plain @Cacheable', '50 DB queries', 'Every thread misses at once and executes the same expensive query'],
  ['@Cacheable(sync = true)', '50 DB queries (across nodes)', 'In-JVM lock only — useless by itself with Spring Data Redis across instances'],
  ['Locking cache writer', '1 DB query across instances', 'Coordinates reload globally; trade-off is a per-cache lock contention cost'],
], { crit: true, co: 18, hl: [2] })}`,
  },

  /* 17 — Interview Q4: Rate-limiting login behind a load balancer (SVG #8 + icards) */
  {
    t: 'Interview Q4: Login rate limit behind a load balancer',
    body: flow([
      { t: 'Load Balancer', s: 'do not trust XFF', mau: '#b85a2b' },
      { t: 'App Instances', s: 'normalize email', mau: '#336791' },
      { t: 'Redis Lua', s: 'INCR + PEXPIRE', mau: '#2f7d4f' },
      { t: 'Verify Password', s: 'only if allowed', mau: '#e08a1e' },
    ], { h: 132, fs: 21 }) +
    icards([
      [icKey('#336791'), 'Key by normalized account', 'Limit per account (not IP alone) — attackers rotate IPs and spoof X-Forwarded-For headers.'],
      [icClock('#b85a2b'), 'Atomic check before hashing', 'Use atomic INCR + expiry in Redis before verifying the password, returning HTTP 429 + Retry-After.'],
      [icLock('#c0392b'), 'Fail-open vs fail-closed', 'State the outage trade-off clearly: availability for real users vs blocking brute-force while Redis is down.'],
      [icSliders('#2f7d4f'), 'Window algorithms', 'Fixed window is simple; discuss sliding window or token bucket to smooth boundary bursts.'],
    ], 2, { fs: 18 }),
  },

  /* 18 — Interview Q5: Securing Redis & HeadCrab (SVG #9: hub) */
  {
    t: 'Interview Q5: Securing Redis (and HeadCrab)',
    body: hub(['Secure', 'Redis'], [
      { t: 'Private network', s: 'no public port exposed', mau: '#c0392b' },
      { t: 'ACL & password', s: 'require auth always', mau: '#336791' },
      { t: 'Protected mode', s: 'keep enabled by default', mau: '#e08a1e' },
      { t: 'TLS in transit', s: 'when crossing hosts', mau: '#2f7d4f' },
      { t: 'JSON + allow-list', s: 'no Java serialization', mau: '#b85a2b' },
    ], { w: 1110, h: 386, bw: 292, bh: 70, fs: 20 }) +
    box('Real incident to cite: HeadCrab', 'Exposed, unauthenticated Redis servers on public ports were actively compromised in the <b>HeadCrab</b> malware campaign. Treat Redis like a database: private network, authentication, TLS, and safe JSON serialization only.', 'do2'),
  },

  /* 19 — Check yourself (3 questions + answers) */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: steps([
      'How does the grader prove your GET endpoint truly reads from Redis instead of hitting PostgreSQL?',
      'Why does a GET-then-SET limiter pass Item 7 (6 sequential calls) yet fail Item 8 (30 concurrent calls)?',
      'Why must login rate limiting key on normalized email and run <b>before</b> password verification?',
    ]) +
    box('Answers', '1) Item 4 edits the lab name directly in PostgreSQL behind the cache — a real cache hit still returns the old name ("Lab IoT"). 2) Concurrent requests all read the same counter before any writes it back (8 of 30 slipped past limit 5); Redis Lua INCR+PEXPIRE fixes the race. 3) Attackers spoof X-Forwarded-For / rotate IPs, and checking first ensures wrong passwords consume quota instead of getting free unlimited guesses.', 'xanh'),
  },

  /* 20 — Summary & Chapter 13 wrap-up */
  {
    t: 'Summary: Chapter 13 lab & interview readiness',
    body: bang(['Version graded', 'Score', 'Key measurement from cham.sh'], [
      ['Starter (Ch 18 LabFlow)', '1 / 10', 'Only Item 5 passed by coincidence (404 + no key) · 0:31.46'],
      ['Trap (GET-then-SET limiter)', '9 / 10', 'Failed Item 8: 8 of 30 concurrent bookings slipped past 5 · 0:37.59'],
      ['Official solution (Lua + timeouts)', '10 / 10', 'TTL 652 s · 5/30 concurrent · paused Redis: 0.520 s / 1.066 s · 0:35.74'],
    ], { crit: true, co: 18, hl: [2] }) +
    `<ul style="font-size:21px">
      <li><b>Prove your cache</b>: edit DB behind it (hit proof) and <b>docker pause</b> Redis (resilience proof under 3 s)</li>
      <li><b>Protect logins properly</b>: normalized email key, checked before password, independent of client headers</li>
      <li><b>Interview ready</b>: proxy flow, commit-then-evict, stampede numbers, LB rate limits, and Redis hardening (HeadCrab)</li>
    </ul>` +
    box('Practice & next step', 'Run <b>cham.sh</b> on your own LabFlow implementation until you hit <b>10/10</b>, complete your README cache contract, and move on to Chapter 14.', 'lam'),
  },
]);
