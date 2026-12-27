/**
 * mgo-08-1 — MongoDB · Chapter 8 · Lesson 8.1 "The official Node.js driver: connection strings and the pool"
 * Source: content/courses/mongodb (Chapter 8, Lesson 8.1). Outputs are real runs on MongoDB 8.0 + Node.js official driver.
 */
import { lamDeck, js, term, bang, two, cot, box, steps, icards, iconSvg, layers, kw, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-08-1',
  code: 'MGO 8.1',
  title: 'The official Node.js driver: connection strings and the pool',
  sub: 'Discovery, MongoClient pooling, WiredTiger tickets, cursors & BSON types',
};

/* SVG 1 — Everyday metaphor: calling a taxi per trip vs keeping a company fleet. */
const fleetSvg = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <defs>
    <marker id="m8f1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m8f2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: Taxi per trip -->
  <rect x="6" y="6" width="536" height="262" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Call a new taxi for every trip</text>
  <!-- Person -->
  <circle cx="82" cy="96" r="14" fill="#a52a1d"/>
  <path d="M64,150 L64,122 Q64,112 82,112 Q100,112 100,122 L100,150" fill="#a52a1d"/>
  <line x1="98" y1="124" x2="122" y2="100" stroke="#a52a1d" stroke-width="6" stroke-linecap="round"/>
  <text x="82" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Request</text>
  <!-- Dashed wait arrow -->
  <line x1="334" y1="126" x2="138" y2="126" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#m8f1)"/>
  <text x="238" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">wait · explain · pay</text>
  <text x="238" y="150" text-anchor="middle" font-size="16" fill="#666">then dismiss car</text>
  <!-- Lone taxi -->
  <rect x="348" y="102" width="142" height="44" rx="10" fill="#e08a1e" stroke="#b85a2b" stroke-width="2.5"/>
  <path d="M372,102 L386,78 L452,78 L466,102 Z" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <circle cx="380" cy="148" r="13" fill="#404040"/><circle cx="458" cy="148" r="13" fill="#404040"/>
  <text x="419" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">new MongoClient()</text>
  <!-- Bottom summary left -->
  <rect x="26" y="198" width="496" height="54" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="274" y="221" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">New pool + TCP + TLS + SCRAM auth every call</text>
  <text x="274" y="243" text-anchor="middle" font-size="16" fill="#555">Measured: 600 connections &amp; 11× slower on localhost</text>

  <!-- Right: Company fleet -->
  <rect x="568" y="6" width="536" height="262" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Keep a company fleet at the office</text>
  <!-- Lobby -->
  <rect x="590" y="66" width="150" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="665" y="94" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Office Lobby</text>
  <text x="665" y="120" text-anchor="middle" font-size="16" fill="#555">waitQueue</text>
  <text x="665" y="144" text-anchor="middle" font-size="16" fill="#555">wait too long?</text>
  <text x="665" y="166" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">"take the bus"</text>
  <!-- Arrow lobby to fleet -->
  <line x1="744" y1="122" x2="788" y2="122" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m8f2)"/>
  <!-- Fleet 2x2 cars -->
  <rect x="798" y="66" width="134" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="865" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Car 1 · idle</text>
  <rect x="946" y="66" width="134" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="1013" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Car 2 · idle</text>
  <rect x="798" y="130" width="134" height="50" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="865" y="160" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Car 3 · busy</text>
  <rect x="946" y="130" width="134" height="50" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="1013" y="160" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Car 4 · busy</text>
  <!-- Bottom summary right -->
  <rect x="588" y="198" width="496" height="54" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="836" y="221" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">One MongoClient kept open for the whole process</text>
  <text x="836" y="243" text-anchor="middle" font-size="16" fill="#555">Fleet = maxPoolSize · Lobby cap = waitQueueTimeoutMS</text>
</svg>`;

/* SVG 2 — Lifecycle of a query through MongoClient and the server. */
const lifecycleSvg = () => {
  const boxes = [
    { x: 4, m: '#336791', h: '1. new MongoClient()', sub: 'Once per process', l: ['Reads URI & options', '+1 monitor conn / server', 'Owns the connection pool'] },
    { x: 290, m: '#e08a1e', h: '2. findOne(…)', sub: 'Check out a conn', l: ['Reuses idle socket or', 'opens up to maxPoolSize', 'All busy → waitQueue'] },
    { x: 576, m: '#b85a2b', h: '3. MongoDB server', sub: 'Admit + execute', l: ['Needs a read or write', 'WiredTiger ticket', 'Too many → server queue'] },
    { x: 862, m: '#2f7d4f', h: '4. Reply & decode', sub: 'Return to pool', l: ['Socket returns idle', 'BSON → JS values', 'ObjectId, Decimal, Long'] },
  ];
  let s = `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">` +
    `<defs><marker id="m8lc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>` +
    `<marker id="m8lb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>`;
  boxes.forEach((b, i) => {
    s += `<rect x="${b.x}" y="12" width="244" height="222" rx="12" fill="${b.m}12" stroke="${b.m}" stroke-width="2.5"/>`;
    s += `<rect x="${b.x}" y="12" width="244" height="44" rx="12" fill="${b.m}"/>`;
    s += `<text x="${b.x + 122}" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">${b.h}</text>`;
    s += `<text x="${b.x + 122}" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="${b.m}">${b.sub}</text>`;
    b.l.forEach((line, j) => {
      s += `<text x="${b.x + 122}" y="${120 + j * 30}" text-anchor="middle" font-size="16" fill="#333">${line}</text>`;
    });
    if (i < 3) {
      s += `<line x1="${b.x + 246}" y1="124" x2="${b.x + 286}" y2="124" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m8lc)"/>`;
    }
  });
  s += `<path d="M984,234 L984,266 L412,266 L412,239" fill="none" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#m8lb)"/>`;
  s += `<text x="698" y="288" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">idle connection returns to the pool for the next request</text>`;
  return s + '</svg>';
};

/* SVG 3 — Connection string & replica-set discovery in Docker lab. */
const discoverySvg = () => `<svg viewBox="0 0 1110 258" width="1110" height="258" font-family="Arial">
  <defs>
    <marker id="m8d1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m8d2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m8d3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Track 1: Plain URI -->
  <rect x="6" y="8" width="248" height="106" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="130" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Node.js Driver</text>
  <text x="130" y="66" text-anchor="middle" font-size="16" fill="#333">Plain URI (discovery ON)</text>
  <text x="130" y="92" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">127.0.0.1:47017</text>

  <line x1="256" y1="42" x2="466" y2="42" stroke="#b85a2b" stroke-width="3" marker-end="url(#m8d1)"/>
  <text x="362" y="32" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1. ask seed: who is in rs?</text>
  <line x1="468" y1="84" x2="260" y2="84" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m8d1)"/>
  <text x="364" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#333">2. "localhost:27017"</text>

  <rect x="472" y="8" width="248" height="106" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="596" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Docker Lab (1-node rs)</text>
  <text x="596" y="66" text-anchor="middle" font-size="16" fill="#333">Published on :47017</text>
  <text x="596" y="92" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">Calls itself localhost:27017</text>

  <line x1="722" y1="60" x2="862" y2="60" stroke="#c0392b" stroke-width="3" marker-end="url(#m8d2)"/>
  <text x="792" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">3. try :27017</text>
  <text x="792" y="82" text-anchor="middle" font-size="16" fill="#c0392b">nothing there</text>

  <rect x="868" y="8" width="236" height="106" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="986" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ Timeout 3014 ms</text>
  <text x="986" y="66" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">ECONNREFUSED</text>
  <text x="986" y="92" text-anchor="middle" font-size="16" fill="#555">default timeout: 30 s</text>

  <!-- Track 2: directConnection=true -->
  <rect x="6" y="142" width="248" height="106" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="130" y="172" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Node.js Driver</text>
  <text x="130" y="200" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">?directConnection=true</text>
  <text x="130" y="226" text-anchor="middle" font-size="16" fill="#555">skip topology discovery</text>

  <line x1="256" y1="195" x2="466" y2="195" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m8d3)"/>
  <text x="362" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">talk straight to :47017</text>
  <text x="362" y="220" text-anchor="middle" font-size="16" fill="#555">ignore advertised name</text>

  <rect x="472" y="142" width="248" height="106" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="596" y="172" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Docker Lab (1-node rs)</text>
  <text x="596" y="200" text-anchor="middle" font-size="16" fill="#333">127.0.0.1:47017</text>
  <text x="596" y="226" text-anchor="middle" font-size="16" fill="#555">serves queries directly</text>

  <line x1="722" y1="195" x2="778" y2="195" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m8d3)"/>
  <rect x="784" y="152" width="320" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="944" y="188" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✔ 2000 orders in 10 ms</text>
  <text x="944" y="218" text-anchor="middle" font-size="16" fill="#555">For lab, SSH tunnel, single-node test</text>
</svg>`;

/* SVG 4 — Measured benchmark: per-request client vs shared client (300 requests). */
const perReqSvg = () => `<svg viewBox="0 0 1110 222" width="1110" height="222" font-family="Arial">
  <!-- Left panel: Latency -->
  <rect x="4" y="4" width="538" height="214" rx="12" fill="#fff" stroke="#d5d5d5" stroke-width="2"/>
  <text x="273" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Total time for 300 requests</text>
  <text x="20" y="88" font-size="17" font-weight="700" fill="#a52a1d">Per request</text>
  <rect x="132" y="62" width="300" height="36" rx="6" fill="#c0392b"/>
  <text x="444" y="87" font-size="18" font-weight="800" fill="#c0392b">1424 ms</text>
  <text x="20" y="144" font-size="17" font-weight="700" fill="#1f6b40">Shared pool</text>
  <rect x="132" y="118" width="27" height="36" rx="6" fill="#2f7d4f"/>
  <text x="172" y="143" font-size="18" font-weight="800" fill="#1f6b40">127 ms (0.42 ms/req)</text>
  <rect x="20" y="170" width="506" height="34" rx="7" fill="#fdf0ee"/>
  <text x="273" y="193" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">~11× slower — even on localhost, no TLS, no auth</text>

  <!-- Right panel: Server connections -->
  <rect x="568" y="4" width="538" height="214" rx="12" fill="#fff" stroke="#d5d5d5" stroke-width="2"/>
  <text x="837" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">New server connections opened</text>
  <text x="584" y="88" font-size="17" font-weight="700" fill="#a52a1d">Per request</text>
  <rect x="696" y="62" width="320" height="36" rx="6" fill="#c0392b"/>
  <text x="1028" y="87" font-size="18" font-weight="800" fill="#c0392b">600</text>
  <text x="584" y="144" font-size="17" font-weight="700" fill="#1f6b40">Shared pool</text>
  <rect x="696" y="118" width="10" height="36" rx="4" fill="#2f7d4f"/>
  <text x="720" y="143" font-size="18" font-weight="800" fill="#1f6b40">2 (1 monitor + 1 query)</text>
  <rect x="584" y="170" width="506" height="34" rx="7" fill="#fdf0ee"/>
  <text x="837" y="193" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">300× more connections opened and thrown away</text>
</svg>`;

/* SVG 5 — Two queues: Driver waitQueue vs Server WiredTiger tickets. */
const twoQueuesSvg = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs>
    <marker id="m8q1" viewBox="0 0 16 16" refX="14" refY="8" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,1 L16,8 L0,15 z" fill="#336791"/></marker>
    <marker id="m8q2" viewBox="0 0 16 16" refX="14" refY="8" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,1 L16,8 L0,15 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Top row: maxPoolSize 5 -->
  <rect x="4" y="4" width="1102" height="134" rx="12" fill="#f7fafc" stroke="#c9dbec" stroke-width="2"/>
  <rect x="18" y="20" width="174" height="102" rx="10" fill="#336791"/>
  <text x="105" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">maxPoolSize: 5</text>
  <text x="105" y="82" text-anchor="middle" font-size="16" fill="#dbe7f3">50 × 200ms queries</text>
  <text x="105" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#fff3c4">Total: 2066 ms</text>

  <rect x="218" y="20" width="236" height="102" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="336" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Driver Wait Queue</text>
  <text x="336" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">45 waiting in driver</text>
  <text x="336" y="104" text-anchor="middle" font-size="16" fill="#666">waitQueueTimeoutMS applies</text>

  <line x1="458" y1="71" x2="556" y2="71" stroke="#336791" stroke-width="3.5" marker-end="url(#m8q1)"/>
  <text x="506" y="56" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">5 conns</text>

  <rect x="562" y="20" width="236" height="102" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="680" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Server Ticket Queue</text>
  <text x="680" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">0 queued</text>
  <text x="680" y="104" text-anchor="middle" font-size="16" fill="#555">server stays calm</text>

  <line x1="802" y1="71" x2="840" y2="71" stroke="#336791" stroke-width="3" marker-end="url(#m8q1)"/>
  <rect x="846" y="20" width="246" height="102" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="969" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">WiredTiger Engine</text>
  <text x="969" y="78" text-anchor="middle" font-size="17" fill="#333">12 read tickets available</text>
  <text x="969" y="104" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">5 running · 7 spare</text>

  <!-- Bottom row: maxPoolSize 50 -->
  <rect x="4" y="152" width="1102" height="134" rx="12" fill="#fdf6f5" stroke="#e3a59c" stroke-width="2"/>
  <rect x="18" y="168" width="174" height="102" rx="10" fill="#c0392b"/>
  <text x="105" y="202" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">maxPoolSize: 50</text>
  <text x="105" y="230" text-anchor="middle" font-size="16" fill="#fde2e0">50 × 200ms queries</text>
  <text x="105" y="254" text-anchor="middle" font-size="16" font-weight="700" fill="#fff3c4">Total: 1012 ms (≈10!)</text>

  <rect x="218" y="168" width="236" height="102" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="336" y="198" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Driver Wait Queue</text>
  <text x="336" y="226" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">0 waiting</text>
  <text x="336" y="252" text-anchor="middle" font-size="16" fill="#555">every req got a socket</text>

  <line x1="458" y1="219" x2="556" y2="219" stroke="#c0392b" stroke-width="5.5" marker-end="url(#m8q2)"/>
  <text x="506" y="198" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">50 conns</text>
  <text x="506" y="248" text-anchor="middle" font-size="16" fill="#a52a1d">~50 MB RAM</text>

  <rect x="562" y="168" width="236" height="102" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="680" y="198" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Server Ticket Queue</text>
  <text x="680" y="226" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">40 queued here!</text>
  <text x="680" y="252" text-anchor="middle" font-size="16" fill="#a52a1d">queue moved, not removed</text>

  <line x1="802" y1="219" x2="840" y2="219" stroke="#c0392b" stroke-width="3" marker-end="url(#m8q2)"/>
  <rect x="846" y="168" width="246" height="102" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="969" y="198" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">WiredTiger Engine</text>
  <text x="969" y="226" text-anchor="middle" font-size="17" fill="#333">11 read tickets available</text>
  <text x="969" y="252" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">100% saturated</text>
</svg>`;

/* SVG 6 — 5 containers x 100 maxPoolSize slamming into 409 server ceiling. */
const overflowSvg = () => {
  let s = `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">` +
    `<defs><marker id="m8ov" viewBox="0 0 16 16" refX="14" refY="8" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,1 L16,8 L0,15 z" fill="#c0392b"/></marker></defs>`;
  for (let i = 0; i < 5; i++) {
    const y = 6 + i * 39;
    s += `<rect x="8" y="${y}" width="276" height="33" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>`;
    s += `<text x="146" y="${y + 22}" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">API Container ${i + 1} · pool 100</text>`;
    s += `<line x1="284" y1="${y + 16}" x2="370" y2="103" stroke="#e08a1e" stroke-width="2.5"/>`;
  }
  s += `<rect x="370" y="44" width="228" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>`;
  s += `<text x="484" y="76" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">5 × 100 + monitor</text>`;
  s += `<text x="484" y="112" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">&gt; 500 conns</text>`;
  s += `<text x="484" y="142" text-anchor="middle" font-size="16" fill="#555">during a traffic spike</text>`;

  s += `<line x1="600" y1="103" x2="688" y2="103" stroke="#c0392b" stroke-width="5" marker-end="url(#m8ov)"/>`;
  s += `<text x="644" y="88" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">hits wall</text>`;

  s += `<rect x="694" y="6" width="410" height="194" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>`;
  s += `<text x="899" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Server Ceiling: 409 connections</text>`;
  s += `<text x="899" y="64" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">(RLIMIT_NOFILE / 2) × 0.8</text>`;
  s += `<text x="899" y="88" text-anchor="middle" font-size="16" fill="#555">Docker default 1,024 files → 512 × 0.8 = 409.6</text>`;
  s += `<line x1="720" y1="104" x2="1078" y2="104" stroke="#e3a59c" stroke-width="1.5"/>`;
  s += `<text x="899" y="132" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Peak 409 → 264 connections refused</text>`;
  s += `<text x="899" y="158" text-anchor="middle" font-size="16" fill="#a52a1d">73 × MongoNetworkError: connection closed</text>`;
  s += `<text x="899" y="182" text-anchor="middle" font-size="16" fill="#555">Users see random HTTP 500s while DB is healthy</text>`;
  return s + '</svg>';
};

/* SVG 7 — Connection budget stacked bar with 70% alert and autoscaling headroom. */
const budgetSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <text x="16" y="26" font-size="17" font-weight="700" fill="#404040">Budgeting net.maxIncomingConnections (100% of server ceiling)</text>
  <!-- Alert & ceiling markers -->
  <line x1="766" y1="36" x2="766" y2="136" stroke="#e08a1e" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="766" y="28" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">70% alert</text>
  <line x1="1090" y1="36" x2="1090" y2="136" stroke="#c0392b" stroke-width="3.5"/>
  <text x="1084" y="28" text-anchor="end" font-size="16" font-weight="800" fill="#c0392b">Server limit</text>
  <!-- Stacked bar y=48..116 -->
  <rect x="16" y="48" width="440" height="68" rx="8" fill="#336791"/>
  <text x="236" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">API pods</text>
  <text x="236" y="102" text-anchor="middle" font-size="16" fill="#dbe7f3">instances × maxPoolSize</text>

  <rect x="462" y="48" width="150" height="68" rx="8" fill="#e08a1e"/>
  <text x="537" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Workers</text>
  <text x="537" y="102" text-anchor="middle" font-size="16" fill="#fff7ef">&amp; cron jobs</text>

  <rect x="618" y="48" width="142" height="68" rx="8" fill="#b85a2b"/>
  <text x="689" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Monitor</text>
  <text x="689" y="102" text-anchor="middle" font-size="16" fill="#fbe9dc">+ mongosh</text>

  <rect x="772" y="48" width="312" height="68" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="928" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">~30% Headroom</text>
  <text x="928" y="102" text-anchor="middle" font-size="16" fill="#555">autoscaling &amp; failover spikes</text>

  <rect x="16" y="146" width="1074" height="44" rx="8" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="553" y="174" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Formula: (instances × maxPoolSize) + workers + (clients × members) + admin &lt; server limit</text>
</svg>`;

/* SVG 8 — Peak heap memory bar chart across 4 cursor modes (200,000 docs). */
const cursorHeapSvg = () => {
  const rows = [
    { label: 'toArray()', mb: 272, col: '#c0392b', info: '272 MB · 1093 ms · 1 find + 8 getMore' },
    { label: 'for await (default)', mb: 130, col: '#e08a1e', info: '130 MB · 938 ms · 1 find + 8 getMore' },
    { label: 'for await + batchSize 1000', mb: 45, col: '#2f7d4f', info: '45 MB · 1095 ms · 200 getMore (max 1k)' },
    { label: 'for await + proj {muc:1}', mb: 197, col: '#336791', info: '197 MB · 435 ms · 1 getMore = 199,899 docs!' },
  ];
  const scale = 390 / 272;
  let s = `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">`;
  s += `<text x="276" y="20" font-size="16" font-weight="800" fill="#555">Peak V8 Heap Growth on 200,000 log docs (~600 B each)</text>`;
  rows.forEach((r, i) => {
    const y = 32 + i * 40, bw = Math.round(r.mb * scale);
    s += `<text x="266" y="${y + 22}" text-anchor="end" font-size="17" font-weight="700" fill="#262626">${r.label}</text>`;
    s += `<rect x="276" y="${y + 3}" width="${bw}" height="26" rx="6" fill="${r.col}"/>`;
    s += `<text x="${288 + bw}" y="${y + 22}" font-size="16" font-weight="700" fill="${r.col}">${r.info}</text>`;
  });
  return s + '</svg>';
};

/* Thin-stroke icons for icards */
const icLink = iconSvg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', '#336791');
const icPool = iconSvg('<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><circle cx="7" cy="7" r="1"/><circle cx="7" cy="17" r="1"/>', '#e08a1e');
const icTicket = iconSvg('<path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1a2 2 0 0 0 0 4v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1a2 2 0 0 0 0-4V9z"/><path d="M13 7v10"/>', '#b85a2b');
const icStream = iconSvg('<path d="M3 7h14l-3-3"/><path d="M21 17H7l3 3"/><path d="M3 12h18"/>', '#2f7d4f');
const icType = iconSvg('<path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>', '#336791');
const icPower = iconSvg('<path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/>', '#c0392b');
const icFile = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>', '#336791');
const icCloud = iconSvg('<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>', '#2f7d4f');
const icTag = iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 8 — From applications', bai: '8.1' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'The official Node.js driver:<br>connection strings and the pool',
    sub: 'How MongoClient discovers servers, pools connections,<br>streams cursors, and converts BSON types in real apps.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will measure and master in Lesson 8.1',
    body: icards([
      [icLink, 'Connection strings & discovery', 'Why a plain URI can fail in Docker — and why <b>directConnection</b> is a trap in production.'],
      [icPool, 'One MongoClient per process', 'Real numbers: per-request clients open <b>600</b> connections and run <b>11×</b> slower.'],
      [icTicket, 'Pool size vs server tickets', 'Why raising <b>maxPoolSize</b> moves the queue onto WiredTiger instead of removing it.'],
      [icStream, 'Cursors & heap memory', 'Streaming 200,000 docs with <b>for await</b> and <b>batchSize</b> instead of OOM with <b>toArray()</b>.'],
      [icType, 'BSON at the JS boundary', 'Handling <b>ObjectId</b>, <b>Decimal128</b>, <b>Int64 (Long)</b> and <b>Date</b> safely at the API edge.'],
      [icPower, 'Production-ready Express API', 'Budgeting <b>instances × maxPoolSize</b> and draining the pool cleanly on <b>SIGTERM</b>.'],
    ], 2, { fs: 18 }) +
      box('Why start with the official mongodb driver?', 'Mongoose (Lessons 8.2–8.3), Prisma, and every other Node.js library sit on top of ' + c('mongodb') + ' — its pool, cursor, and BSON behavior <b>is</b> your application’s behavior. (Failover timeouts &amp; retryable writes were measured in Lesson 7.2.)', 'lam'),
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday picture: a company fleet, not a taxi per trip',
    body: `${fleetSvg()}
<p style="font-size:21px;margin:0">${kw('MongoClient', 'your company’s car fleet')} — a <b>connection pool</b> kept open for the whole life of the process.<br>Calling ${c('new MongoClient()')} inside every route handler is hailing a brand-new taxi for every single trip.</p>
${box('Map the metaphor to driver options', '<b>Fleet size</b> = ' + c('maxPoolSize') + ' (default 100) · <b>Employees waiting in the lobby</b> = driver wait queue · <b>Office manager saying “take the bus”</b> = ' + c('waitQueueTimeoutMS') + ' so requests fail fast instead of hanging.', 'xanh')}`,
  },

  /* 4. Lifecycle SVG */
  {
    t: 'Lifecycle of a query through MongoClient',
    body: `${lifecycleSvg()}
${two(
  box('Built-in pool per server', 'Every ' + c('MongoClient') + ' automatically maintains a connection pool for <b>each server</b> in the topology (default ' + c('maxPoolSize: 100') + '), plus <b>1 monitoring connection</b> per server.', 'lam'),
  box('Two queues, one boundary', 'A busy app can queue in the <b>driver</b> (waiting for a socket) <i>and</i> on the <b>server</b> (waiting for a read/write ticket). On return, BSON decodes into JS objects — not always plain strings or numbers.', '')
)}`,
  },

  /* 5. Connection strings & discovery */
  {
    t: 'Connection strings decide what the driver discovers',
    body: `${discoverySvg()}
${term(`$ node node/s08-ket-noi.mjs
mongodb://127.0.0.1:47017/ctshop
  ✘ MongoServerSelectionError sau 3014 ms: connect ECONNREFUSED ::1:27017, …
  driver đã thấy: localhost:27017 (Unknown)
mongodb://127.0.0.1:47017/ctshop?directConnection=true
  ✔ 2000 đơn sau 10 ms`, { sm: true, hl: [3, 6], title: 'terminal · Node.js driver · Docker lab' })}`,
  },

  /* 6. Trap: directConnection in production */
  {
    t: 'Trap: copying directConnection=true into production',
    body: vsd(
      `<p style="font-size:20px;margin:0"><b>Pinned to a single node</b></p>
<p style="font-size:18px;margin:6px 0 0">${c('mongodb://node1:27017/app?directConnection=true')}</p>
<ul style="font-size:18px;margin-top:8px">
<li>“Fixes” a Docker/laptop connection error, then gets copied to production config</li>
<li>Driver stops discovering the replica set</li>
<li>When ${c('node1')} steps down (Lesson 7.2), <b>every write fails</b> with <span class="do">not primary</span> until someone edits config</li>
</ul>`,
      `<p style="font-size:20px;margin:0"><b>Replica-set discovery enabled</b></p>
<p style="font-size:18px;margin:6px 0 0">${c('mongodb://r1:27017,r2:27017/app?replicaSet=rs0')}</p>
<ul style="font-size:18px;margin-top:8px">
<li>List multiple seed hosts with ${c('replicaSet=…')} — or use a ${c('mongodb+srv://')} DNS record</li>
<li>Ensure every member’s advertised hostname resolves from the app (avoiding Lesson 7.1’s ${c('ENOTFOUND r1')})</li>
<li>Keep ${c('directConnection=true')} in <b>local env files only</b></li>
</ul>`,
      '✗ Wrong in production', '✓ Right in production'
    ) + bang(
      ['Environment', 'Recommended URI', 'Topology discovery', 'Failover behavior'],
      [
        ['Local Docker lab / SSH tunnel', c('…?directConnection=true'), 'Off (exact host)', 'Single node only'],
        ['Production replica set', c('mongodb+srv://…') + ' or seed list + ' + c('replicaSet='), 'On (auto-discovers)', 'Follows new primary automatically'],
      ],
      { crit: true, co: 18 }
    ),
  },

  /* 7. One MongoClient per process — measured */
  {
    t: 'One MongoClient per process — 300 requests measured',
    body: `${perReqSvg()}
${term(`$ node node/s08-moi-lan.mjs
mỗi request một MongoClient  300 request:  1424 ms (4.75 ms/request), máy chủ mở thêm 600 kết nối
một MongoClient dùng chung   300 request:   127 ms (0.42 ms/request), máy chủ mở thêm 2 kết nối`, { sm: true, hl: [2, 3], title: 'terminal · Node.js benchmark · localhost' })}
${box('Why 2 connections per client — and much worse over a real network', 'Each ' + c('MongoClient') + ' opens <b>1 monitoring connection</b> + <b>1 query connection</b> and throws both away on ' + c('close()') + '. Over a real network, every new connection also pays a <b>TCP handshake + TLS handshake + SCRAM auth</b> round trip (Chapter 9) before the first query byte is sent.', 'do2')}`,
  },

  /* 8. Wrong vs Right code: Singleton db.mjs */
  {
    t: 'Pattern: one shared db.mjs module across the process',
    body: vsd(
      js(`// Opens a new pool + monitor on EVERY call
app.get('/khach/:id', async (req, res) => {
  const c = new MongoClient(URI);
  try {
    const doc = await c.db()
      .collection('customers')
      .findOne({ _id: req.params.id });
    res.json(doc);
  } finally {
    await c.close(); // pool thrown away!
  }
});`, { sm: true, hl: [3, 10] }),
      js(`// _demo/node/db.mjs — ONE client per process
import { MongoClient } from 'mongodb';
const URI = process.env.MONGODB_URI
  ?? 'mongodb://127.0.0.1:47017/ctshop'
  + '?directConnection=true';
export const client = new MongoClient(URI, {
  maxPoolSize: Number(
    process.env.MONGO_POOL ?? 20),
  waitQueueTimeoutMS: 2000, // fail fast
  appName: 'ctshop-api',    // in currentOp
});
export const db = client.db(); // ctshop`, { sm: true, hl: [6, 7, 8, 9, 10] }),
      '✗ Classic tutorial bug (per request)', '✓ Production pattern (singleton module)'
    ) +
      box('Same rule in serverless (AWS Lambda, Vercel)', 'Create the ' + c('MongoClient') + ' <b>outside</b> the handler function (at module scope) so warm invocations reuse the open connection pool instead of paying handshakes on every invocation.', 'lam'),
  },

  /* 9. Pool size, waitQueueTimeoutMS, and read tickets */
  {
    t: 'Pool size & waitQueueTimeoutMS (50 × 200 ms)',
    body: term(`$ node node/s08-pool.mjs
{"maxPoolSize":5}     xong 50/50 trong 2066 ms, request chậm nhất 2066 ms, pool mở  5 kết nối
                      máy chủ: 12 vé đọc, 0 truy vấn phải xếp hàng chờ vé
{"maxPoolSize":10}    xong 50/50 trong 1054 ms, request chậm nhất 1053 ms, pool mở 10 kết nối
                      máy chủ: 10 vé đọc, 0 truy vấn phải xếp hàng chờ vé
{"maxPoolSize":50}    xong 50/50 trong 1012 ms, request chậm nhất 1008 ms, pool mở 50 kết nối
                      máy chủ: 11 vé đọc, 40 truy vấn phải xếp hàng chờ vé
{"maxPoolSize":5,"waitQueueTimeoutMS":1000} xong 25/50 trong 1022 ms, … 25 lỗi MongoWaitQueueTimeoutError`, { sm: true, hl: [6, 7, 8], title: 'terminal · 50 concurrent 200ms queries · serverStatus().queues.execution.read' }) +
      bang(
        ['Config', 'Total / Slowest', 'Tickets · Queued', 'Result'],
        [
          [c('maxPoolSize: 5'), '2066 / 2066 ms', '12 read · 0 queued', '50/50 — queued in driver (50×200÷5 ≈ 2 s)'],
          [c('maxPoolSize: 10'), '1054 / 1053 ms', '10 read · 0 queued', '50/50 — 2× faster, server still had spare tickets'],
          [c('maxPoolSize: 50'), '1012 / 1008 ms', '11 read · <span class="do">40 queued</span>', '50/50 — not faster than 10, queued on server!'],
          [c('pool 5 + timeout 1s'), '1022 / 1019 ms', '11 read · 0 queued', '<span class="do">25/50</span> — 25 failed fast (' + c('MongoWaitQueueTimeoutError') + ')'],
        ],
        { crit: true, co: 17, hl: [2] }
      ) +
      box('Failing fast is a feature', c('waitQueueTimeoutMS') + ' returns <b>503</b> after 1–2 s instead of hanging both the user and your web server for 30 s.', 'xanh'),
  },

  /* 10. Why raising maxPoolSize stops helping */
  {
    t: 'Why raising maxPoolSize stops helping: two queues',
    body: `${twoQueuesSvg()}
${two(
  box('Trap: “DB is slow → raise maxPoolSize”', 'When queries are slow due to missing indexes (Ch 4), opening more connections dumps more load on a saturated server. Each connection thread also consumes <b>~1 MB of stack RAM</b> on the server.', 'do2'),
  box('Rule: when to actually raise the pool', '<b>1. Fix slow queries &amp; indexes first.</b><br><b>2.</b> Raise ' + c('maxPoolSize') + ' only when the driver wait queue is long <i>and</i> the server still has spare CPU &amp; WiredTiger tickets (dynamic since MongoDB 7.0).', 'xanh')
)}`,
  },

  /* 11. instances x maxPoolSize overflow */
  {
    t: 'The hidden math: instances × maxPoolSize',
    body: `${overflowSvg()}
${term(`$ node node/s08-tran-ket-noi.mjs
trần máy chủ: current 2 + available 407 = 409 kết nối, rejected 759
500 truy vấn trong 10340 ms: 427 xong, 73 lỗi
  73 × MongoNetworkError: connection <số> to 127.0.0.1:47017 closed
đỉnh kết nối đo được 409; máy chủ từ chối thêm 264 kết nối
  264 "msg":"Connection refused because there are too many open connections"`, { sm: true, hl: [2, 4, 6], title: 'terminal · 5 clients × 100 slow queries · Docker container (1,024 open files)' })}
${box('Default maxPoolSize is 100 per client, per server', 'Five API containers × 100 connections + monitoring exceeded the container’s <b>409</b> ceiling — causing 73 ' + c('MongoNetworkError') + ' failures during the spike while mongod itself stayed healthy.', 'do2')}`,
  },

  /* 12. Budgeting connections safely */
  {
    t: 'Budgeting connections with headroom for spikes',
    body: `${budgetSvg()}
${icards([
  [icFile, 'Linux RLIMIT_NOFILE', 'Default ' + c('net.maxIncomingConnections') + ' is <b>(open-file limit ÷ 2) × 0.8</b>. Docker’s default 1,024 files gives only <b>409</b> (same limit as Lesson 3.5).'],
  [icCloud, 'Atlas tier ceilings', 'Every MongoDB Atlas tier publishes a hard connection cap. Leave room for <b>autoscaling</b>, cron jobs, and your own ' + c('mongosh') + '.'],
  [icTag, 'Always set appName', 'Pass ' + c('appName: "ctshop-api"') + ' in client options so DBAs can see in ' + c('currentOp') + ' and logs exactly which service owns which connections.'],
], 3, { fs: 18 })}
${box('Check the real ceiling before deploying', 'Run ' + c('db.serverStatus().connections') + ' to verify <b>current + available</b>, set ' + c('maxPoolSize') + ' explicitly, and alert when usage crosses <b>70%</b>.', 'xanh')}`,
  },

  /* 13. Cursors: toArray vs for await vs batchSize */
  {
    t: 'Cursors: toArray() pulls all; for await reads in batches',
    body: `${cursorHeapSvg()}
${term(`$ node --expose-gc node/s08-con-tro.mjs
toArray()                      200000 dòng, 1093 ms, heap tăng tới 272 MB, 1 find + 8 getMore …
for await (mặc định)           200000 dòng,  938 ms, heap tăng tới 130 MB, 1 find + 8 getMore …
for await, batchSize 1000      200000 dòng, 1095 ms, heap tăng tới  45 MB, 1 find + 200 getMore …
for await + projection {muc:1} 200000 dòng,  435 ms, heap tăng tới 197 MB, 1 find + 1 getMore …`, { sm: true, hl: [2, 4, 5], title: 'terminal · 200,000 log documents (~600 B each)' })}
${box('Wire bytes, not object count', 'First reply = <b>101 docs</b>; each ' + c('getMore') + ' = up to <b>16 MiB</b>. Tiny projected docs packed <b>199,899 objects</b> into 1 batch! For exports, combine ' + c('for await') + ' + ' + c('batchSize: 1000') + ' + projection.', 'lam')}`,
  },

  /* 14. BSON types 1/2: ObjectId & Decimal128 */
  {
    t: 'BSON at the JS boundary (1/2): ObjectId & Decimal128',
    body: term(`$ node node/s08-kieu.mjs
1. findOne({ _id: chuỗi })               → null
   findOne({ _id: new ObjectId(chuỗi) }) → Áo đẹp
   ObjectId.isValid("abc"), isValid("123456789012") → false false
   new ObjectId("khong-hop-le") ném BSONError: input must be a 24 character hex string, …
2. typeof gia = object | gia + 1 = 199000.501 | JSON: {"gia":{"$numberDecimal":"199000.50"}}
   Number(gia.toString()) * 3 = 597001.5 | nhân ở máy chủ: 597001.50`, { sm: true, hl: [2, 5, 6], title: 'terminal · BSON types in Node.js (parts 1 & 2)' }) +
      vsd(
        `<p style="font-size:19px;margin:0"><b>1. Raw string id:</b> ${c("findOne({ _id: req.params.id })")} silently returns <span class="do">null</span> (no error!). Unvalidated ${c('new ObjectId(bad)')} throws ${c('BSONError')} → HTTP 500.</p>
<p style="font-size:19px;margin:10px 0 0"><b>2. Doing JS math on Decimal128:</b> ${c('gia + 1')} turns into string <span class="do">"199000.501"</span>; ${c('JSON.stringify')} leaks ${c('{"$numberDecimal":…}')}.</p>`,
        `<p style="font-size:19px;margin:0"><b>1. Validate then convert:</b> check ${c('ObjectId.isValid(id)')} first (in BSON 7, strictly 24 hex chars → return <b>400</b>), then call ${c('new ObjectId(id)')}.</p>
<p style="font-size:19px;margin:10px 0 0"><b>2. Keep money exact:</b> compute on the server (${c('$multiply')} keeps ${c('"597001.50"')}) or integer minor units, and serialize to clients as <b>strings</b> (${c('gia.toString()')}).</p>`,
        '✗ Silent bugs & 500s', '✓ Safe edge handling'
      ),
  },

  /* 15. BSON types 2/2: Int64 (Long) & Date + summary table */
  {
    t: 'BSON at the JS boundary (2/2): Int64 (Long) & Date',
    body: term(`3. luotXem (Long 42, mặc định) = 42 number | luotThich (2^53+1) = new Long('9007199254740993') object
   promoteLongs:false ⇒ luotXem = 42 Long | JSON.stringify(luotThich) = {"high":2097152,"low":1,…}
4. lưu 2026-11-24T16:30:00.000Z | toString() trên máy TZ=(mặc định): Tue Nov 24 2026 23:30:00 GMT+0700`, { sm: true, hl: [1, 2, 3], title: 'terminal · BSON types in Node.js (parts 3 & 4)' }) +
      bang(
        ['BSON Type', 'Decoded in JS', 'Classic Surprise', 'Safe Pattern at API Edge'],
        [
          [c('ObjectId'), 'ObjectId object', 'String filter → ' + c('null') + '; bad id throws', c('ObjectId.isValid()') + ' → ' + c('new ObjectId()')],
          [c('Decimal128'), 'Decimal128 object', c('gia + 1') + ' → string; JSON ' + c('$numberDecimal'), 'Server math / minor units; ' + c('.toString()')],
          [c('Int64 / Long'), 'number ≤ 2⁵³, else Long', '2 types on 1 field; JSON ' + c('{high,low}'), c('promoteLongs: false') + ' or ' + c('.toString()')],
          [c('Date'), 'JS Date (UTC)', c('toString()') + ' uses host TZ (UTC ≠ laptop)', 'Keep ISO UTC; format with explicit TZ'],
        ],
        { crit: true, co: 17 }
      ) +
      box('Rule of thumb', 'Treat the driver boundary as a <b>typed edge</b>: validate inputs before querying, and explicitly format non-JSON BSON types before sending ' + c('res.json(...)') + '.', 'xanh'),
  },

  /* 16. Minimal API + Graceful Shutdown */
  {
    t: 'A minimal Express 5 API & graceful shutdown',
    body: js(`app.get('/binh-luan/:id', async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ loi: 'id không hợp lệ' });
  const col = client.db('ch8').collection('binhLuan');
  const b = await col.findOne({ _id: new ObjectId(req.params.id) });
  b ? res.json({ ...b, gia: b.gia?.toString(), luotThich: b.luotThich?.toString() })
    : res.status(404).json({ loi: 'không có' });
});
await client.connect();                        // expose config errors at startup, not 1st request
const server = app.listen(47081, '127.0.0.1');
process.on('SIGTERM', () => server.close(async () => { await client.close(); process.exit(0); }));`, { sm: true, hl: [2, 5, 8, 10] }) +
      two(
        term(`{"_id":"KH0001","name":"Hoàng Quốc An","city":"Huế"}
{"loi":"không có khách này"} HTTP 404
{"loi":"id không hợp lệ"} HTTP 400
{"_id":"6b05…","luotThich":"9007…","gia":"199000.50",…}
mã thoát 0
SIGTERM: ngừng nhận request mới
đã đóng pool MongoDB, thoát`, { sm: true, hl: [2, 3, 5, 7], title: 'real curl + SIGTERM run' }),
        cot(
          `<div style="font-weight:800;color:#245077;font-size:19px">Graceful shutdown sequence</div>`,
          steps([
            'Docker sends ' + c('SIGTERM'),
            c('server.close()') + ' stops new HTTP',
            'In-flight queries finish',
            c('client.close()') + ' → <b>exit 0</b>',
          ])
        ),
        'r64'
      ),
  },

  /* 17. At work: "the API dies every evening at 8 p.m." */
  {
    t: 'At work: “the API dies every evening at 8 p.m.”',
    body: `<p style="font-size:20px;margin:0"><b>Scenario:</b> 4 Node API pods + a MongoDB replica set; dashboards show <span class="do">connection refused</span> spikes at peak traffic. Typical root causes, ordered by how often they occur:</p>` +
      layers([
        { t: '1. new MongoClient per request', s: 'inside a route or helper', mau: '#c0392b', ben: 'opens 2 conns & discards every call' },
        { t: '2. Default pool 100 × pods', s: '4×100 + reporting job', mau: '#e08a1e', ben: 'exceeds container RLIMIT_NOFILE cap' },
        { t: '3. Slow unindexed query', s: 'COLLSCAN holds pool slots', mau: '#336791', ben: 'pool never drains → queue builds up' },
      ], { bh: 66, gap: 26, fs: 20, mui: ['if already singleton, check next', 'if budgeted, check slow queries'] }) +
      box('What belongs in your incident ticket reply', '<b>1. The arithmetic:</b> pods × pool vs ' + c('serverStatus().connections') + ' · <b>2. The fix:</b> singleton client, explicit ' + c('maxPoolSize') + ', ' + c('waitQueueTimeoutMS') + ', missing index, and ' + c('appName') + ' for ' + c('currentOp') + ' · <b>3. Proof:</b> a before/after load test reproducing the 8 p.m. spike.', 'xanh'),
  },

  /* 18. Practice */
  {
    t: 'Practice: budget a cluster & stream CSV safely',
    body: two(
      cot(
        box('Task A — Is this cluster safe?', '<span style="font-size:19px">6 API pods (default ' + c('maxPoolSize: 100') + ') + 2 workers (' + c('maxPoolSize: 50') + ') vs an <b>819</b>-connection cap. Safe? Pick better sizes.</span>', 'lam'),
        box('Task B — Stream ch8.nhatKy to CSV', '<span style="font-size:19px">Write ' + c('GET /xuat-nhat-ky') + ' with bounded memory; verify with ' + c('process.memoryUsage()') + ' under 2 concurrent downloads.</span>', ''),
        box('Answer A', '<span style="font-size:19px"><b>6×100 + 2×50 = 700</b> + monitoring — no room to autoscale to 8 pods (900 &gt; 819!). Set API pods <b>30–50</b>, workers <b>10</b>, ' + c('waitQueueTimeoutMS') + ', alert at <b>70%</b>.</span>', 'xanh')
      ),
      cot(
        `<div style="font-weight:800;color:#1f6b40;font-size:19px">Answer B — Bounded-memory CSV stream</div>`,
        js(`res.type('text/csv');
const cursor = nk.find({}, {
  batchSize: 1000,
  projection: { muc: 1, noiDung: 1 },
});
for await (const d of cursor) {
  const line = \`\${d._id},\${d.muc}\\n\`;
  if (!res.write(line)) {
    await once(res, 'drain'); // backpressure
  }
}
res.end();`, { sm: true, hl: [3, 4, 6, 9] }),
        box('Why await once(res, "drain")?', 'Honoring HTTP <b>backpressure</b> pauses cursor reads when a client downloads slowly, keeping V8 heap flat.', 'xanh')
      ),
      'r46'
    ),
  },

  /* 19. Check yourself (interview questions) */
  {
    t: 'Check yourself — 4 classic interview questions',
    to: true,
    giua: true,
    body: `<ol style="font-size:23px">
<li>Where do you create, connect, and close ${c('MongoClient')} in an Express application?</li>
<li>Does doubling ${c('maxPoolSize')} double throughput? Explain why or why not.</li>
<li>Why does ${c('findOne({ _id: req.params.id })')} return ${c('null')} even when the document exists?</li>
<li>How do you export 1,000,000 documents to CSV without crashing Node.js with OOM?</li>
</ol>
${box('Answers', '<div style="font-size:19px;line-height:1.45"><b>1)</b> Create once at startup in a shared module; ' + c('client.connect()') + ' before ' + c('app.listen()') + '; ' + c('client.close()') + ' on ' + c('SIGTERM') + ' after ' + c('server.close()') + '.<br><b>2)</b> Only if the server has spare capacity — WiredTiger caps concurrent work with read/write tickets, so slow queries queue on the server.<br><b>3)</b> ' + c('req.params.id') + ' is a string while ' + c('_id') + ' is an ' + c('ObjectId') + ' — validate with ' + c('ObjectId.isValid()') + ' then convert.<br><b>4)</b> Iterate with ' + c('for await') + ', bounded ' + c('batchSize') + ', projection, and ' + c('drain') + ' backpressure — never ' + c('toArray()') + '.</div>', 'xanh')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary — Lesson 8.1',
    body: icards([
      [icLink, 'Discovery & URI', 'Replica-set hostnames must resolve from the app; keep ' + c('directConnection=true') + ' for local labs only.'],
      [icPool, 'One client per process', 'Per-request clients opened ~600 conns for 300 requests and ran ~11× slower.'],
      [icTicket, 'Server ticket ceiling', 'Bigger pools help only while the server has spare capacity; past that, queries queue on WiredTiger tickets.'],
      [icFile, 'Budget your pool', 'Keep ' + c('instances × maxPoolSize + monitoring') + ' under the server cap (409 on Docker’s 1,024-file default).'],
      [icStream, 'Stream large results', 'Use ' + c('for await') + ' + bounded ' + c('batchSize') + ' + projection + ' + c('drain') + '; never ' + c('toArray()') + ' an export.'],
      [icType, 'Explicit BSON edge', 'Validate ' + c('ObjectId') + ', serialize ' + c('Decimal128') + '/' + c('Long') + '/UTC ' + c('Date') + ' cleanly, and close on ' + c('SIGTERM') + '.'],
    ], 2, { fs: 18 }) +
      box('Next lesson & practice', '<b>Next: Lesson 8.2 — Mongoose</b> (schemas, middleware, and how it wraps this exact driver). Done when your app creates <b>one</b> client, you know its max connections, and no endpoint buffers unbounded results.', 'lam'),
  },
]);
