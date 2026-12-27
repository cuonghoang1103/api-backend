/**
 * nst-12-5 — NestJS · Chapter 12 — Capstone · Lesson 12.5 "Tests, Docker and CI for the capstone".
 * Source: ngu-canh/bai-web.html (Chapter 12 · Lesson 5 — "12.5 — The brief becomes a CI step").
 */
import { lamDeck, yml, sql, term, bang, two, cot, box, steps, icards, iconSvg, layers, vsd, c, cap } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-12-5',
  code: 'NEST 12.5',
  title: 'Tests, Docker and CI for the capstone',
  sub: '70 tests · seed profile · 3-job CI · 15/15 grader · English README',
};

const zm = (h, z = 0.9) => `<div style="zoom:${z}">${h}</div>`;

/* Thin-stroke 24×24 SVG icons (single accent colour via iconSvg). */
const icoCheck = (m = '#336791') => iconSvg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 9l2 2 4-4"/><path d="M8 15h8"/>', m, 40);
const icoBox = (m = '#e08a1e') => iconSvg('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>', m, 40);
const icoPipe = (m = '#2f7d4f') => iconSvg('<circle cx="5" cy="12" r="2.5"/><circle cx="12" cy="12" r="2.5"/><circle cx="19" cy="12" r="2.5"/><path d="M7.5 12h2M14.5 12h2"/>', m, 40);
const icoDoc = (m = '#b85a2b') => iconSvg('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h6M9 16h6"/>', m, 40);
const icoShield = (m = '#c0392b') => iconSvg('<path d="M12 3l7 3v5c0 5-3.2 8.4-7 10-3.8-1.6-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>', m, 36);
const icoLock = (m = '#336791') => iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', m, 36);
const icoBolt = (m = '#e08a1e') => iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', m, 36);
const icoMail = (m = '#2f7d4f') => iconSvg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', m, 36);
const icoNodes = (m = '#e08a1e') => iconSvg('<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.3 11l9.4-4M7.3 13l9.4 4"/>', m, 38);
const icoKey = (m = '#2f7d4f') => iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M13 10l2 2"/>', m, 38);
const icoTag = (m = '#336791') => iconSvg('<path d="M4 12V5a1 1 0 0 1 1-1h7l8 8-7 7z"/><circle cx="8.5" cy="8.5" r="1.2"/>', m, 38);
const icoCode = (m = '#e08a1e') => iconSvg('<path d="M9 7L4 12l5 5M15 7l5 5-5 5"/>', m, 38);

/* SVG 1 (Slide 3): Everyday analogy — handing over a new flat. */
const handoverSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <g>
    <rect x="10" y="8" width="310" height="248" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <rect x="130" y="26" width="70" height="72" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
    <line x1="144" y1="45" x2="186" y2="45" stroke="#d88" stroke-width="3"/>
    <line x1="144" y1="59" x2="182" y2="59" stroke="#d88" stroke-width="3"/>
    <line x1="144" y1="73" x2="174" y2="73" stroke="#d88" stroke-width="3"/>
    <path d="M180 76 L204 100 M204 76 L180 100" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>
    <text x="165" y="134" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Builder’s diary</text>
    <text x="165" y="164" text-anchor="middle" font-size="17" fill="#555">“We worked hard all week”</text>
    <text x="165" y="206" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Effort ≠ proof</text>
    <text x="165" y="234" text-anchor="middle" font-size="16" fill="#666">owner does not stop here</text>
  </g>
  <circle cx="345" cy="132" r="19" fill="#fff" stroke="#888" stroke-width="2.5"/>
  <text x="345" y="140" text-anchor="middle" font-size="22" font-weight="800" fill="#555">≠</text>
  <g>
    <rect x="370" y="8" width="370" height="248" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <circle cx="495" cy="56" r="21" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
    <path d="M486 77h18M489 85h12" stroke="#b85a2b" stroke-width="3" stroke-linecap="round"/>
    <path d="M495 23v8M463 56h8M519 56h8M472 34l6 6M518 34l-6 6" stroke="#e08a1e" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M582 46h34v12h-10v10" fill="none" stroke="#336791" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M606 76 C600 86 600 92 606 92 C612 92 612 86 606 76 Z" fill="#336791"/>
    <circle cx="660" cy="60" r="18" fill="#2f7d4f"/>
    <path d="M651 60l6 6 12-13" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="555" y="134" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Walk-through check</text>
    <text x="555" y="164" text-anchor="middle" font-size="17" fill="#555">Switch every light, run every tap</text>
    <text x="555" y="206" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">= Grader script in CI</text>
    <text x="555" y="234" text-anchor="middle" font-size="16" fill="#666">runs on a fresh stack on every push</text>
  </g>
  <circle cx="765" cy="132" r="19" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="765" y="140" text-anchor="middle" font-size="22" font-weight="800" fill="#336791">+</text>
  <g>
    <rect x="790" y="8" width="310" height="248" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <rect x="908" y="24" width="74" height="76" rx="6" fill="#fff" stroke="#336791" stroke-width="2.5"/>
    <rect x="926" y="40" width="38" height="20" rx="4" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <line x1="945" y1="40" x2="945" y2="60" stroke="#e08a1e" stroke-width="3"/>
    <line x1="922" y1="74" x2="968" y2="74" stroke="#336791" stroke-width="2.5"/>
    <line x1="922" y1="86" x2="958" y2="86" stroke="#336791" stroke-width="2.5"/>
    <text x="945" y="134" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Sheet on the door</text>
    <text x="945" y="164" text-anchor="middle" font-size="17" fill="#555">Where the main switch lives</text>
    <text x="945" y="206" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">= English README</text>
    <text x="945" y="234" text-anchor="middle" font-size="16" fill="#666">guarantees + one-command boot</text>
  </g>
</svg>`;

/* SVG 2 (Slide 4): Three-tier proof pyramid (10 unit -> 60 PG+Redis -> 15 live grader). */
const proofPyramid = () => `<svg viewBox="0 0 1110 335" width="1110" height="335" font-family="Arial">
  <g>
    <rect x="100" y="14" width="320" height="88" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="260" y="50" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">15 Grader checks</text>
    <text x="260" y="78" text-anchor="middle" font-size="16" fill="#555">live stack (nginx + 2 APIs)</text>
    <line x1="420" y1="58" x2="555" y2="58" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="6 4"/>
    <rect x="555" y="14" width="545" height="88" rx="10" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
    <text x="575" y="48" font-size="17" font-weight="800" fill="#b85a2b">B1–B5 security · L1–L7 core · T1–T3 realtime/async</text>
    <text x="575" y="78" font-size="17" fill="#555">Runs in CI job anh (~3.7 s) on fresh containers</text>
  </g>
  <g>
    <rect x="55" y="122" width="410" height="88" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="260" y="158" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">60 Integration &amp; e2e tests</text>
    <text x="260" y="186" text-anchor="middle" font-size="16" fill="#555">real PostgreSQL + Redis (1 DB / worker)</text>
    <line x1="465" y1="166" x2="555" y2="166" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4"/>
    <rect x="555" y="122" width="545" height="88" rx="10" fill="#f7fafd" stroke="#c9dbec" stroke-width="2"/>
    <text x="575" y="156" font-size="17" font-weight="800" fill="#245077">SQL constraints, CASL, BullMQ, Socket.IO &amp; health</text>
    <text x="575" y="186" font-size="17" fill="#555">Runs against real postgres:16 + redis:7-alpine</text>
  </g>
  <g>
    <rect x="10" y="230" width="500" height="88" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="260" y="266" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">10 Unit tests</text>
    <text x="260" y="294" text-anchor="middle" font-size="16" fill="#555">no infrastructure · milliseconds</text>
    <line x1="510" y1="274" x2="555" y2="274" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4"/>
    <rect x="555" y="230" width="545" height="88" rx="10" fill="#f4fbf6" stroke="#b6dfc5" stroke-width="2"/>
    <text x="575" y="264" font-size="17" font-weight="800" fill="#1f6b40">gio-mo-cua.spec (5) · env.schema.spec (5)</text>
    <text x="575" y="294" font-size="17" fill="#555">Runs first in CI job kiem (1.2 s) — instant feedback</text>
  </g>
</svg>`;

/* SVG 3 (Slide 7): Docker Compose interpolation runs BEFORE profile filtering. */
const interpSvg = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <defs><marker id="mi" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="14" width="320" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="170" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Parse compose.yaml</text>
  <text x="170" y="86" text-anchor="middle" font-size="16" fill="#555">reads EVERY service in the file</text>
  <line x1="334" y1="66" x2="386" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#mi)"/>
  <rect x="392" y="14" width="340" height="104" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="562" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">2. Interpolate \${VAR}</text>
  <text x="562" y="86" text-anchor="middle" font-size="16" fill="#a52a1d">crashes here if \${VAR:?} is unset!</text>
  <line x1="736" y1="66" x2="788" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#mi)"/>
  <rect x="794" y="14" width="306" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="947" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Filter profiles</text>
  <text x="947" y="86" text-anchor="middle" font-size="16" fill="#555">too late — compose up failed</text>
</svg>`;

/* SVG 4 (Slide 9): 3-job CI pipeline DAG (kiem + e2e -> anh). */
const ciPipelineSvg = () => `<svg viewBox="0 0 1110 350" width="1110" height="350" font-family="Arial">
  <defs><marker id="mc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <g>
    <rect x="10" y="10" width="495" height="156" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <rect x="10" y="10" width="495" height="40" rx="10" fill="#336791"/>
    <text x="28" y="37" font-size="19" font-weight="800" fill="#fff">Job 1 · kiem (static, unit &amp; contract)</text>
    <text x="28" y="76" font-size="17" fill="#333">✓ npm ci (19.5 s) · prisma generate (1.6 s)</text>
    <text x="28" y="104" font-size="17" fill="#333">✓ lint (0 errors) · typecheck (3.8 s)</text>
    <text x="28" y="132" font-size="17" fill="#333">✓ test:unit 10/10 (1.2 s) · openapi diff (0.1 s)</text>
  </g>
  <g>
    <rect x="10" y="184" width="495" height="156" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <rect x="10" y="184" width="495" height="40" rx="10" fill="#e08a1e"/>
    <text x="28" y="211" font-size="19" font-weight="800" fill="#fff">Job 2 · e2e (real PostgreSQL + Redis)</text>
    <text x="28" y="250" font-size="17" fill="#333">✓ postgres:16 healthy (4.7 s)</text>
    <text x="28" y="278" font-size="17" fill="#333">✓ redis:7-alpine healthy (2.1 s)</text>
    <text x="28" y="306" font-size="17" fill="#333">✓ npm run test:db — 12 files, 58 tests passed</text>
  </g>
  <path d="M505 88 L552 88 L552 175 L610 175" fill="none" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mc)"/>
  <path d="M505 262 L552 262 L552 175" fill="none" stroke="#b85a2b" stroke-width="3.5"/>
  <rect x="520" y="161" width="64" height="28" rx="6" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="552" y="181" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">needs</text>
  <g>
    <rect x="615" y="10" width="485" height="330" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <rect x="615" y="10" width="485" height="42" rx="10" fill="#2f7d4f"/>
    <text x="633" y="38" font-size="19" font-weight="800" fill="#fff">Job 3 · anh (Docker stack + 15/15 grader)</text>
    <text x="633" y="82" font-size="17" fill="#333">1. docker build (45.6 s) + User = node (0.1 s)</text>
    <text x="633" y="114" font-size="17" fill="#333">2. Generate throwaway .env via openssl rand</text>
    <text x="633" y="146" font-size="17" fill="#333">3. docker compose up -d --wait (66.3 s)</text>
    <text x="633" y="178" font-size="17" fill="#333">4. Probe api1 /health/ready + curl /rooms</text>
    <text x="633" y="210" font-size="17" fill="#333">5. docker compose run --rm seed (6.2 s)</text>
    <text x="633" y="242" font-size="17" font-weight="800" fill="#1f6b40">6. node cham/cham.mjs → 15/15 PASS (3.7 s)</text>
    <rect x="633" y="264" width="448" height="58" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="650" y="290" font-size="16" fill="#444"><tspan font-weight="700" fill="#a52a1d">if: failure()</tspan> → docker compose logs --tail 80</text>
    <text x="650" y="313" font-size="16" fill="#555">Every push re-runs acceptance on a fresh stack</text>
  </g>
</svg>`;

/* SVG 5 (Slide 13): Full live Docker Compose topology tested in CI. */
const topologySvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="mt2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mt2g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mt2o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="256" y="8" width="844" height="324" rx="14" fill="#fafcff" stroke="#336791" stroke-width="2.5" stroke-dasharray="8 6"/>
  <text x="1084" y="32" text-anchor="end" font-size="16" font-weight="700" fill="#336791">Docker Compose network (internal)</text>
  <g>
    <rect x="10" y="95" width="166" height="150" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="93" y="137" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">cham.mjs</text>
    <text x="93" y="167" text-anchor="middle" font-size="16" fill="#555">15 grader checks</text>
    <text x="93" y="193" text-anchor="middle" font-size="16" fill="#555">HTTP + Socket.IO</text>
    <text x="93" y="223" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">outside caller</text>
  </g>
  <line x1="176" y1="170" x2="270" y2="170" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mt2)"/>
  <text x="216" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">:42150</text>
  <g>
    <rect x="276" y="83" width="160" height="174" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
    <text x="356" y="119" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">nginx</text>
    <text x="356" y="147" text-anchor="middle" font-size="16" fill="#555">reverse proxy</text>
    <text x="356" y="171" text-anchor="middle" font-size="16" fill="#555">splits traffic</text>
    <rect x="288" y="191" width="136" height="50" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
    <text x="356" y="213" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">/health/*</text>
    <text x="356" y="233" text-anchor="middle" font-size="16" fill="#a52a1d">blocked (404)</text>
  </g>
  <line x1="436" y1="138" x2="494" y2="100" stroke="#b85a2b" stroke-width="3" marker-end="url(#mt2)"/>
  <line x1="436" y1="202" x2="494" y2="240" stroke="#b85a2b" stroke-width="3" marker-end="url(#mt2)"/>
  <g>
    <rect x="500" y="44" width="185" height="102" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="592" y="80" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">api1</text>
    <text x="592" y="107" text-anchor="middle" font-size="16" fill="#555">NestJS replica 1</text>
    <text x="592" y="131" text-anchor="middle" font-size="16" fill="#1f6b40">/health/ready OK</text>
  </g>
  <g>
    <rect x="500" y="192" width="185" height="102" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="592" y="228" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">api2</text>
    <text x="592" y="255" text-anchor="middle" font-size="16" fill="#555">NestJS replica 2</text>
    <text x="592" y="279" text-anchor="middle" font-size="16" fill="#555">user: node</text>
  </g>
  <line x1="685" y1="78" x2="758" y2="78" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mt2g)"/>
  <line x1="685" y1="120" x2="758" y2="160" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#mt2o)"/>
  <line x1="685" y1="220" x2="758" y2="184" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#mt2o)"/>
  <line x1="685" y1="252" x2="758" y2="102" stroke="#2f7d4f" stroke-width="2.2" stroke-dasharray="5 4" marker-end="url(#mt2g)"/>
  <g>
    <rect x="764" y="44" width="320" height="74" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="924" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">db (PostgreSQL 16)</text>
    <text x="924" y="101" text-anchor="middle" font-size="16" fill="#555">EXCLUDE + advisory locks</text>
  </g>
  <g>
    <rect x="764" y="134" width="320" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="924" y="164" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">redis (7-alpine)</text>
    <text x="924" y="191" text-anchor="middle" font-size="16" fill="#555">throttle · WS adapter · queue</text>
  </g>
  <g>
    <rect x="764" y="238" width="320" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="924" y="268" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">worker · migrate · seed</text>
    <text x="924" y="295" text-anchor="middle" font-size="16" fill="#555">BullMQ emails · one-shot setup</text>
  </g>
  <line x1="924" y1="210" x2="924" y2="234" stroke="#b85a2b" stroke-width="3" marker-end="url(#mt2)"/>
</svg>`;

/* SVG 6 (Slide 17): Manual UAT vs Automated UAT in CI. */
const uatSvg = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <defs><marker id="mu" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#666"/></marker></defs>
  <rect x="10" y="8" width="1090" height="76" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <rect x="22" y="22" width="152" height="48" rx="8" fill="#c0392b"/>
  <text x="98" y="53" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Manual UAT</text>
  <rect x="196" y="22" width="215" height="48" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="303" y="52" text-anchor="middle" font-size="17" fill="#333">Code shipped</text>
  <line x1="414" y1="46" x2="452" y2="46" stroke="#666" stroke-width="2.5" marker-end="url(#mu)"/>
  <rect x="458" y="22" width="262" height="48" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="589" y="52" text-anchor="middle" font-size="17" fill="#333">Client clicks checklist</text>
  <line x1="723" y1="46" x2="761" y2="46" stroke="#666" stroke-width="2.5" marker-end="url(#mu)"/>
  <rect x="767" y="22" width="320" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="927" y="52" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Surprise bug before payment</text>

  <rect x="10" y="98" width="1090" height="76" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <rect x="22" y="112" width="152" height="48" rx="8" fill="#2f7d4f"/>
  <text x="98" y="143" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">UAT in CI</text>
  <rect x="196" y="112" width="215" height="48" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="303" y="142" text-anchor="middle" font-size="17" fill="#333">Every git push</text>
  <line x1="414" y1="136" x2="452" y2="136" stroke="#666" stroke-width="2.5" marker-end="url(#mu)"/>
  <rect x="458" y="112" width="262" height="48" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="589" y="142" text-anchor="middle" font-size="17" fill="#333">CI runs UAT script</text>
  <line x1="723" y1="136" x2="761" y2="136" stroke="#666" stroke-width="2.5" marker-end="url(#mu)"/>
  <rect x="767" y="112" width="320" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="927" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Green CI link on exact commit</text>
</svg>`;

/* Compact table for Slide 5 (prevents US-XX / Grader line wraps and vertical overflow). */
const storyTable = (cols, rows) =>
  `<table class="t" style="font-size:16px;line-height:1.28"><tr>${cols.map((x, j) =>
    `<th style="padding:5px 8px${j === 0 || j === 2 ? ';white-space:nowrap' : ''}">${x}</th>`
  ).join('')}</tr>` +
  rows.map((r) => `<tr>${r.map((v, j) =>
    `<td style="padding:4px 8px;${j === 0 ? 'background:#eef4fa;color:#245077;font-weight:700;white-space:nowrap;' : j === 2 ? 'white-space:nowrap;' : ''}">${v}</td>`
  ).join('')}</tr>`).join('') + `</table>`;

export const slides = lamDeck({ chuong: 'Chapter 12 — Capstone', bai: '12.5' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Tests, Docker &amp; CI<br>for the capstone',
    sub: 'The brief becomes a CI step —<br>70 tests, one-command Compose, and an automated 15/15 grader.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
<p style="font-size:21px;margin:0">Turn the capstone brief into automated, reproducible proof across four deliverables:</p>
${icards([
  [icoCheck('#336791'), '70 tests → 10 stories', 'Map all 10 user stories to 10 unit tests, 60 real PostgreSQL + Redis e2e tests, and 15 grader checks.'],
  [icoBox('#e08a1e'), 'One command + seed profile', `Start the full stack on a clean machine and load demo accounts/rooms without breaking ${c('docker compose up')}.`],
  [icoPipe('#2f7d4f'), 'The brief becomes a CI step', `Wire three CI jobs (${c('kiem')} → ${c('e2e')} → ${c('anh')}) so every push runs the panel’s grader on a fresh stack.`],
  [icoDoc('#b85a2b'), 'English README with guarantees', 'Lead with the 6 rules the system enforces and how each works, then exact commands to boot and verify.'],
], 2, { fs: 20 })}
${two(
  box('Rubric · 15 pts — Tests in CI', '<b>Tests: unit + e2e, run in CI</b> — graded on automated proof, not hours spent.', 'lam'),
  box('Rubric · 10 pts — Operations', `<b>docker compose up on a clean machine</b> — boots with ${c('.env.example')} + optional ${c('seed')}.`, 'xanh')
)}`,
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday analogy: handing over a new flat',
    body: `
${handoverSvg()}
<p style="font-size:22px;margin:0">At handover, the owner does not read the builder’s diary — they switch on every light and run every tap. Your <b>grader script</b> is that walk-through on every push; your <b>README</b> is the sheet on the door.</p>
${two(
  box('Automated walk-through', 'The panel’s grader runs in CI on a freshly built stack so regressions fail before handover.', 'xanh'),
  box('Main switch on the door', 'An English README tells reviewers what is guaranteed and how to boot the stack in one command.', 'lam')
)}`,
  },

  /* 4. Three layers of proof */
  {
    t: 'Three layers of proof: 70 tests + 15 checks',
    body: `
${proofPyramid()}
${two(
  box('A story with no test', 'Always the <b>first thing to fix</b> (zero uncovered stories here). A requirement without a test is an unverified claim.', 'do2'),
  box('A test with no story', 'Either shared <b>infrastructure</b> (US-10: health, env schema, pipeline, Redis throttler) or <b>dead weight</b> to remove.', 'lam')
)}`,
  },

  /* 5. Story -> Test traceability matrix */
  {
    t: 'Mapping all 10 user stories to tests',
    body: `
${storyTable(['Story', 'Test files (count)', 'Grader'], [
  ['US-01', `${c('common/moc7.e2e')} (10)`, 'B1 B2'],
  ['US-02', `${c('common/moc4.e2e')} (5), ${c('realtime/moc10.e2e')}`, '—'],
  ['US-03', `${c('bookings.service.db')} (3), ${c('common/moc6.e2e')} (3)`, 'L1'],
  ['US-04', `${c('common/moc7.e2e')}`, 'L2 L3'],
  ['US-05', `${c('luat/gio-mo-cua.spec')} (5, unit), ${c('bookings/moc12.e2e')} (4)`, 'L4 L5'],
  ['US-06', `${c('bookings/moc12.e2e')} (4)`, 'L6 L7'],
  ['US-07', `${c('bookings/dac-ta.e2e')} (6)`, '—'],
  ['US-08', `${c('notifications/moc9.e2e')} (4), ${c('notifications/moc12.e2e')} (3)`, 'T3'],
  ['US-09', `${c('realtime/moc10.e2e')} (5)`, 'T1 T2'],
  ['US-10', `${c('health/moc11.e2e')} (5), ${c('config/env.schema.spec')} (5), ${c('common/pipeline.e2e')} (4), ${c('common/moc5.e2e')} (2), ${c('auth/redis-throttler.storage.spec')} (2)`, '—'],
])}
${box('Every story covered', '<b>10 unit tests</b> (no infra, ms) + <b>60 PostgreSQL &amp; Redis tests</b> (1 DB per worker, lesson 8.3) + <b>15 live grader checks</b>.', 'xanh')}`,
  },

  /* 6. One command + seed Compose profile */
  {
    t: 'One command — plus a seed Compose profile',
    body: `
<p style="font-size:22px;margin:0">The grading panel needs demo accounts and rooms. Put ${c('seed')} in a <b>Compose profile</b> so it only runs when explicitly called:</p>
${yml(`  seed:                             # demo accounts + rooms — run on demand only
    <<: *app
    profiles: [demo]
    restart: 'no'
    command: [node, dist/seed.js]
    environment:
      <<: *env
      SEED_PASSWORD: \${SEED_PASSWORD:-}`, { hl: [3, 4, 8] })}
${two(
  box('Off by default', `${c('profiles: [demo]')} keeps ${c('seed')} out of normal ${c('docker compose up')}. ${c("restart: 'no'")} lets the one-shot container exit cleanly.`, 'lam'),
  box('Run on demand', `${c('docker compose run --rm seed')}<br>Creates <b>3 demo accounts</b> and <b>3 rooms</b>, then deletes the temporary container.`, 'xanh')
)}`,
  },

  /* 7. Trap: ${VAR:?} inside a profile service */
  {
    t: 'Trap: ${VAR:?} inside a disabled profile',
    body: `
${interpSvg()}
${term(`error while interpolating services.seed.environment.SEED_PASSWORD:
required variable SEED_PASSWORD is missing a value: đặt SEED_PASSWORD (≥ 12 ký tự) trong .env`, { sm: true, title: 'docker compose up', hl: [1, 2] })}
${vsd(
  `<p style="font-size:19px;margin:0">${c('SEED_PASSWORD: ${SEED_PASSWORD:?…}')}</p><p style="font-size:18px;margin:6px 0 0">Compose interpolates <b>every</b> service even in inactive profiles — a reviewer without ${c('SEED_PASSWORD')} cannot even run ${c('docker compose up')}.</p>`,
  `<p style="font-size:19px;margin:0">${c('SEED_PASSWORD: ${SEED_PASSWORD:-}')}</p><p style="font-size:18px;margin:6px 0 0">${c('docker compose up')} always succeeds. The check moves to ${c('seed.ts')}, which refuses to run without a <b>12+ char</b> password.</p>`,
  '✗ Required var in compose.yaml',
  '✓ Default empty + validate in seed.ts'
)}`,
  },

  /* 8. Secrets hygiene: .env.example vs .env */
  {
    t: 'Secrets hygiene: .env.example vs .env',
    body: two(
      cot(
        sql(`# .env.example — copy to .env, fill real values.
# .env is gitignored — NEVER committed to git.

# JWT signing key: random, >= 32 chars
# e.g. openssl rand -base64 33
JWT_SECRET=

# Password for demo accounts (>= 12 chars)
SEED_PASSWORD=

# Req/min/IP across ALL API replicas (in Redis)
# Grader fires ~120 req/min => set 1000 in CI
RATE_LIMIT_PER_MIN=100`, { lang: 'bash', sm: true, hl: [6, 9, 13] }),
        box('Only env file in git', `${c('.env.example')} documents variable names with empty values. Production uses the platform’s secret store.`, 'lam')
      ),
      cot(
        box('Throwaway CI secrets', `CI generates fresh random secrets per run using ${c('openssl rand')} — nothing secret lives in the repository or workflow YAML.`, 'xanh'),
        box('Why RATE_LIMIT_PER_MIN=1000?', `Redis counts requests across <b>all API replicas</b>. Default is <b>100/min</b>; ${c('cham.mjs')} fires <b>~120 req/min</b> from one IP, so CI raises it to <b>1000</b>.`, ''),
        box('Demo-only password', `${c('SEED_PASSWORD')} is used solely when invoking ${c('seed')} — never reused in production.`, 'do2')
      ),
      'r64'
    ),
  },

  /* 9. 3-job CI pipeline overview */
  {
    t: 'Three-job CI pipeline: static → DB → live stack',
    body: `
${ciPipelineSvg()}
${box('Local CI runner reproduction (lesson 11.3)', `Run with the same workflow YAML: ${c('kiem')} and ${c('e2e')} run in ${c('node:22')} containers sharing service networks; ${c('anh')} runs on the host because it needs Docker. <i>Reproduction for learning, not GitHub Actions.</i>`, 'lam')}`,
  },

  /* 10. Jobs 1 & 2 real CI logs */
  {
    t: 'Jobs 1 & 2 in action: kiem and e2e logs',
    body: `
${two(
  cot(
    cap('Job 1: kiem — lint, typecheck, unit tests &amp; OpenAPI diff'),
    term(`▶ checkout: 112 tệp (đã bỏ thứ .gitignore loại)
▶ run: npm ci
  ⏱ 19.5 s · mã thoát 0
…
▶ run: npm run lint
   Found 7 warnings and 0 errors.
▶ run: npm run test:unit
         Tests  10 passed (10)
▶ run: npm run build && npm run openapi
   openapi.json: 16 đường dẫn, 12 schema
▶ run: git diff --no-index --exit-code … openapi.json
✓ job kiem XANH`, { sm: true, title: 'local CI runner · job kiem', hl: [8, 10, 12] })
  ),
  cot(
    cap('Job 2: e2e — real PG 16 + Redis 7'),
    term(`▶ service postgres (postgres:16)
  healthy sau 4.7 s
▶ service redis (redis:7-alpine)
  healthy sau 2.1 s
▶ run: npm run test:db
    Test Files  12 passed (12)
         Tests  58 passed (58)
✓ job e2e XANH`, { sm: true, title: 'local CI runner · job e2e', hl: [7, 8] }),
    box('Contract drift guard', `${c('git diff --exit-code')} fails ${c('kiem')} if an endpoint or DTO changes without regenerating ${c('openapi.json')}.`, 'lam')
  ),
  'r64'
)}
${box('Fast gate before Docker', 'Both static/unit checks (10 tests, 1.2 s) and DB/Redis e2e tests (58 tests) pass before CI spends ~46 s building the image.', 'xanh')}`,
  },

  /* 11. Job 3 (anh): build, boot & verify */
  {
    t: 'Job 3 (anh): build, boot & verify the image',
    body: `
${yml(`  anh:
    needs: [kiem, e2e]
    runs-on: ubuntu-24.04
    env: { IMAGE: lab-booking:\${{ github.sha }} }
    steps:
      - uses: actions/checkout@v5
      - uses: docker/setup-buildx-action@v3
      - run: docker build -t $IMAGE .
      - run: test "$(docker image inspect -f '{{.Config.User}}' $IMAGE)" = node
      - run: |
          echo "JWT_SECRET=$(openssl rand -base64 33)" > .env
          echo "SEED_PASSWORD=$(openssl rand -hex 12)" >> .env
          echo "RATE_LIMIT_PER_MIN=1000" >> .env
          docker compose up -d --wait --wait-timeout 120`, { sm: true, hl: [2, 8, 9, 14] })}
${two(
  box('Non-root image gate', `${c('docker image inspect')} enforces ${c('Config.User = node')} — any accidental root image fails CI immediately (0.1 s).`, 'xanh'),
  box('Internal + external probes', `Inside: ${c('compose exec -T api1 wget -qO- …/health/ready')} (nginx returns <b>404</b> externally). Outside: ${c('curl -fsS :42150/rooms')}.`, 'lam')
)}`,
  },

  /* 12. Job 3 (anh): seed & run the panel's grader */
  {
    t: 'Job 3 (anh): seed & run the panel’s grader',
    body: `
${yml(`      - run: docker compose run --rm seed
      - uses: actions/setup-node@v5
        with: { node-version: 22 }
      - run: npm ci --prefix cham
      - run: |
          set -a; . ./.env; set +a
          CHAM_URL=http://127.0.0.1:42150 CHAM_MK=$SEED_PASSWORD \\
          CHAM_HOP_THU="docker compose exec -T redis redis-cli LRANGE hopthu 0 -1" node cham/cham.mjs
      - if: failure()
        run: docker compose logs --no-color --tail 80`, { sm: true, hl: [1, 8, 9] })}
${term(`▶ run: docker build -t $IMAGE .
  ⏱ 45.6 s · mã thoát 0
▶ run: echo "JWT_SECRET=$(openssl rand -base64 33)" > .env …
  ⏱ 66.3 s · mã thoát 0
▶ run: docker compose run --rm seed
   seed: tài khoản = 3 · phòng = 3
✓ job anh XANH`, { sm: true, title: 'local CI runner · job anh (real timings)', hl: [6, 7] })}
${cap('Timings: build 45.6 s · inspect 0.1 s · compose up --wait 66.3 s · seed 6.2 s · npm ci cham 1.2 s · grader 3.7 s.')}`,
  },

  /* 13. Live topology tested in CI */
  {
    t: 'Live topology tested in CI: nginx + 2 replicas',
    body: `
${topologySvg()}
${box('Why two replicas in CI prove more than unit tests', 'Every grader check enters through <b>nginx</b> across <b>api1</b> and <b>api2</b>. When <b>T2</b> passes — a socket connected to one replica sees a booking created via the other in <b>50 ms</b> — it proves the <b>Redis Socket.IO adapter</b> (lesson 10.2) works end-to-end.', 'xanh')}`,
  },

  /* 14. The 15/15 grader run */
  {
    t: 'The 15/15 grader run — proof through nginx',
    body: `
${icards([
  [icoShield('#c0392b'), 'Security · 5/5', 'B1–B5: 401 no token, 400 mass assignment, 404 IDOR, 403 self-approve.'],
  [icoLock('#336791'), 'Core · 7/7', 'L1–L7: 50-way race (1×201, 49×409), hours, 10-way pending cap (3×201, 7×409).'],
  [icoBolt('#e08a1e'), 'Realtime · 2/2', 'T1–T2: unauth socket rejected; live booking push in <b>50 ms</b> (≤ 3 s).'],
  [icoMail('#2f7d4f'), 'Async · 1/1', 'T3: approval sends <b>1 email</b> in <b>223 ms</b> (≤ 10 s), verified in Redis.'],
], 4, { fs: 16 })}
${term(`   ✓ B1 [Bảo mật] đặt lịch không token ⇒ 401 — nhận 401
   ✓ B2 [Bảo mật] mass assignment (status, userId trong body) ⇒ 400 — nhận 400
   …  (B3, B4 → 404 · B5 → 403)
   ✓ L1 [Lõi] 50 request đồng thời cùng khung ⇒ đúng một 201 — {"201":1,"409":49}
   …  (L2 → 404 · L3 → 200, 403 · L4 → 400 · L5 → 403, 200 · L6 → 3×201, 3×409)
   ✓ L7 [Lõi] một SV bắn 10 khung khác nhau CÙNG LÚC ⇒ chỉ 3 được nhận — {"201":3,"409":7}
   ✓ T1 [Thời gian thực] socket không token ⇒ bị từ chối — từ chối (unauthorized)
   ✓ T2 [Thời gian thực] người xem phòng thấy lịch mới qua socket ≤ 3 s — nhận slot #59 PENDING sau 50 ms
   ✓ T3 [Bất đồng bộ] duyệt ⇒ đúng MỘT email "đã được duyệt" trong 10 s — 1 email sau 223 ms
   KẾT QUẢ: 15/15 đạt
  ⏱ 3.7 s · mã thoát 0`, { sm: true, title: 'node cham/cham.mjs · real output', hl: [4, 6, 8, 9, 10] })}`,
  },

  /* 15. English README: lead with guarantees */
  {
    t: 'English README: lead with guarantees',
    body: `
<p style="font-size:20px;margin:0">Reviewers, recruiters and teammates read your <b>README</b> first — usually in English. Lead with <b>guarantees</b> and <b>how</b>:</p>
${zm(bang(['Rule guaranteed', 'Enforced by'], [
  ['Two active bookings of one room never overlap', `PostgreSQL ${c('EXCLUDE USING gist')} (${c('bookings_khong_trung')}) — not app code`],
  ['Bookings fit opening hours (Vietnam time, UTC+7)', `${c('ngoaiGioMoCua()')} in ${c('src/bookings/luat/')} + ${c('CHECK')} on ${c('rooms')}`],
  ['At most 3 pending requests/user under concurrency', `Transaction + ${c('pg_advisory_xact_lock(1, userId)')}`],
  ['Owner/admin views &amp; cancels; room lecturer approves', `CASL ${c('booking.policy.ts')}; hidden ⇒ <b>404</b>, forbidden ⇒ <b>403</b>`],
  ['Unknown body fields rejected (no mass assignment)', `Global ${c('ValidationPipe({ whitelist, forbidNonWhitelisted })')}`],
  ['Approval sends exactly 1 email even on worker crash', `Job id + ${c('email_log')} PK + provider idempotency key`],
], { crit: true, co: 17 }), 0.92)}
${box('Guarantees before buzzwords', 'A 6-row table shows <b>where every invariant lives</b> before anyone opens a single source file.', 'xanh')}`,
  },

  /* 16. English README: one command to run */
  {
    t: 'English README: one command to run',
    body: `
${sql(`# Requirements: Docker 24+ with Compose v2
cp .env.example .env          # then set JWT_SECRET and SEED_PASSWORD
docker compose up -d --build --wait
docker compose run --rm seed  # demo accounts and rooms (optional)
curl -s http://127.0.0.1:42150/rooms`, { lang: 'bash', hl: [3, 4] })}
${layers([
  { t: '1. Configure env', s: 'cp .env.example .env', mau: '#336791', ben: 'Set JWT_SECRET and SEED_PASSWORD' },
  { t: '2. Boot full stack', s: 'compose up -d --build --wait', mau: '#e08a1e', ben: 'db, redis, migrate, api1, api2, worker, nginx' },
  { t: '3. Load demo data', s: 'compose run --rm seed', mau: '#2f7d4f', ben: 'Optional — 3 accounts and 3 rooms' },
  { t: '4. Verify HTTP', s: 'curl :42150/rooms', mau: '#b85a2b', ben: '/health/* stays internal-only behind nginx' },
], { bh: 54, gap: 22, fs: 19 })}`,
  },

  /* 17. On the job (UAT) & interview questions */
  {
    t: 'On the job (UAT) & what interviewers ask',
    body: `
${uatSvg()}
<div style="font-size:20px;font-weight:800;color:#245077;margin:2px 0 -4px">Interviewers will ask</div>
${icards([
  [icoPipe('#336791'), '“What does your CI do?”', 'Three jobs: static + unit + OpenAPI diff; e2e with PG &amp; Redis; build image, boot stack, run the acceptance grader.'],
  [icoNodes('#e08a1e'), '“Test two replicas?”', 'Run the real topology in CI (Compose with nginx + two APIs) and assert behaviour from outside.'],
  [icoKey('#2f7d4f'), '“Where are secrets?”', `Not in git: ${c('.env.example')} lists names; CI generates throwaway values; production uses the platform secret store.`],
], 3, { fs: 17 })}`,
  },

  /* 18. Exercise & reading a red grader */
  {
    t: 'Exercise (45 min) & reading a red grader',
    body: `
${steps([
  `Build your own <b>story ↔ test table</b>. Any user story with zero tests? Write it first.`,
  `Add a ${c('seed')} profile and run ${c('docker compose config -q')} <b>without</b> setting ${c('SEED_PASSWORD')} — it must still succeed.`,
  `Add your grader to the image job in CI. Break one rule (e.g. remove a guard) and confirm CI fails <b>at the grader step</b>, not earlier.`,
])}
${term(`…
KẾT QUẢ: 14/15 đạt — trượt: B4`, { sm: true, title: 'cham/cham.mjs · exit code 1', hl: [2] })}
${box('Why a red grader step is valuable', `Because it runs <b>after</b> ${c('docker compose up --wait')}, red here means <i>“the stack boots, but violates a rule”</i> — a different signal from a red build or e2e job. The ${c('if: failure()')} step then prints the last 80 container log lines.`, 'do2')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why does putting ${c('${SEED_PASSWORD:?…}')} in a ${c('profiles: [demo]')} service break ${c('docker compose up')}?</li>
<li>Why does passing grader check <b>T2</b> in CI also prove the Redis Socket.IO adapter works?</li>
<li>Where should secrets live locally, in CI, and in production?</li>
</ol>
${box('Answers', `1) Compose interpolates <b>every</b> service before filtering profiles — use ${c('${SEED_PASSWORD:-}')} and validate in ${c('seed.ts')}. 2) Traffic enters via <b>nginx</b> across <b>api1/api2</b>, proving cross-replica sync. 3) Local ${c('.env')} (gitignored); throwaway ${c('openssl rand')} in CI; platform secret store in prod.`, 'xanh')}`,
  },

  /* 20. Key terms & summary */
  {
    t: 'Key terms & summary',
    body: `
${icards([
  [icoTag('#336791'), 'Compose profile', `Label that keeps a service off unless ${c('--profile')} or ${c('run')} names it.`],
  [icoCode('#e08a1e'), 'Interpolation', `Compose replacing ${c('${VAR}')} across the whole file before starting anything.`],
  [icoCheck('#2f7d4f'), 'UAT', 'User acceptance testing — the customer’s check before accepting delivery.'],
], 3, { fs: 17 })}
<ul style="font-size:21px">
<li><b>70 tests</b> mapped to 10 user stories + <b>15 live grader checks</b> on a running stack</li>
<li>Put ${c('seed')} in a Compose profile; validate ${c('SEED_PASSWORD')} in ${c('seed.ts')}, not ${c('${VAR:?}')}</li>
<li>CI: ${c('kiem')} (with OpenAPI diff) ✓ · ${c('e2e')} (58) ✓ · ${c('anh')} (build 46 s, up 66 s, grader <b>15/15</b> via nginx + 2 replicas)</li>
<li><b>English README</b> that leads with guaranteed rules, then one-command startup</li>
</ul>
${box('Related lessons &amp; docs', 'Review <b>11.3</b> (3-job CI) and <b>8.3</b> (e2e with real DB, 1 DB per worker). Docker Docs: <i>Profiles</i> &amp; <i>Variable interpolation</i>.', 'lam')}`,
  },
]);
