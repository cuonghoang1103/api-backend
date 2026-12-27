/**
 * mgo-11-3 — MongoDB · Chapter 11 · Lesson 11.3 "The MongoDB interview question bank" (slide EN, 2026).
 * Nguồn: ngu-canh/bai-web.html (Chapter 11 · Lesson 11.3). Mọi lệnh mongosh, output và con số lấy trực tiếp từ bài web.
 */
import {
  lamDeck, mongosh, term, runMongo, bang, two, box, steps, icards, iconSvg, hub, layers, flow, vsd, c,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-11-3',
  code: 'MGO 11.3',
  title: 'The MongoDB interview question bank',
  sub: '40 questions · 5 live demos · 2 whiteboard designs · STAR',
};

/* SVG 1 — Driving instructor analogy: textbook vs felt it. */
const skidSvg = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs><marker id="skA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="516" height="252" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="266" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Candidate A — read the manual</text>
  <path d="M135,108 Q195,72 255,104 T375,92" fill="none" stroke="#c0392b" stroke-width="4" stroke-dasharray="9 6"/>
  <rect x="225" y="68" width="84" height="34" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2.5" transform="rotate(-14 267 85)"/>
  <circle cx="244" cy="100" r="7" fill="#c0392b"/><circle cx="288" cy="90" r="7" fill="#c0392b"/>
  <text x="266" y="156" text-anchor="middle" font-size="24" font-weight="800" fill="#333">“Steer into the skid.”</text>
  <text x="266" y="198" text-anchor="middle" font-size="18" fill="#666">One textbook sentence — no feel, no number</text>
  <rect x="146" y="216" width="240" height="32" rx="16" fill="#c0392b"/>
  <text x="266" y="238" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Sounds memorized</text>

  <line x1="534" y1="134" x2="572" y2="134" stroke="#b85a2b" stroke-width="4" marker-end="url(#skA)"/>

  <rect x="586" y="8" width="516" height="252" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="844" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Candidate B — has felt the skid</text>
  <path d="M715,104 Q775,86 840,94 L970,94" fill="none" stroke="#2f7d4f" stroke-width="4"/>
  <rect x="822" y="72" width="84" height="34" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="842" cy="106" r="7" fill="#2f7d4f"/><circle cx="886" cy="106" r="7" fill="#2f7d4f"/>
  <text x="844" y="148" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">“Ease off, look where you want to go —</text>
  <text x="844" y="176" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">took ~1 s to stop over-correcting.”</text>
  <text x="844" y="205" text-anchor="middle" font-size="17" fill="#555">Real muscle memory + measured timing</text>
  <rect x="724" y="216" width="240" height="32" rx="16" fill="#2f7d4f"/>
  <text x="844" y="238" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Gets the job</text>
</svg>`;

/* SVG 2 — 12-byte ObjectId layout matching Demo 1. */
const oidBytesSvg = () => `<svg viewBox="0 0 1110 92" width="1110" height="92" font-family="Arial">
  <rect x="8" y="8" width="356" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="186" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">4 B timestamp (s since 1970)</text>
  <rect x="372" y="8" width="446" height="50" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="595" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">5 B random value (per process)</text>
  <rect x="826" y="8" width="276" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="964" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">3 B counter</text>
  <text x="186" y="82" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#336791">6b164b60</text>
  <text x="595" y="82" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">0000000000</text>
  <text x="964" y="82" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">000001</text>
</svg>`;

/* SVG 3 — ESR vs E-R-S keys examined (Q11, Lesson 4.3 & 11.2). */
const esrSvg = () => `<svg viewBox="0 0 1110 142" width="1110" height="142" font-family="Arial">
  <rect x="6" y="6" width="1098" height="130" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="20" y="48" font-size="20" font-weight="800" fill="#1f6b40">Q11 ESR (E → S → R)</text>
  <rect x="245" y="24" width="18" height="34" rx="5" fill="#2f7d4f"/>
  <text x="276" y="48" font-size="20" font-weight="800" fill="#1f6b40">42 keys examined</text>
  <text x="490" y="48" font-size="17" fill="#555">(Lesson 11.2 Q3: 2nd equality cut 9 → 4 keys)</text>

  <text x="20" y="108" font-size="20" font-weight="800" fill="#a52a1d">E–R–S (wrong order)</text>
  <rect x="245" y="84" width="535" height="34" rx="5" fill="#c0392b"/>
  <text x="796" y="108" font-size="20" font-weight="800" fill="#a52a1d">125,575 keys (~3,000×)</text>
</svg>`;

/* SVG 4 — P-S-S vs P-S-A (Arbiter trap, Q27). */
const arbiterSvg = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <rect x="6" y="6" width="532" height="144" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="272" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ P – S – S (3 data-bearing members)</text>
  <rect x="34" y="48" width="136" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="102" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Primary</text>
  <rect x="204" y="48" width="136" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="272" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Secondary</text>
  <rect x="374" y="48" width="136" height="48" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="442" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Sec (down)</text>
  <text x="272" y="130" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">2 data nodes alive → w:"majority" succeeds</text>

  <rect x="572" y="6" width="532" height="144" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="838" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ Q27: P – S – A (Arbiter holds NO data)</text>
  <rect x="600" y="48" width="136" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="668" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Primary</text>
  <rect x="770" y="48" width="136" height="48" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="838" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Sec (down)</text>
  <rect x="940" y="48" width="136" height="48" rx="8" fill="#f3f0ea" stroke="#888" stroke-width="2"/>
  <text x="1008" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#666">Arbiter</text>
  <text x="838" y="130" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">1 data node left → majority stalls + cache pressure</text>
</svg>`;

/* SVG 5 — Working set in RAM vs spilling to disk (Q39, Lesson 10.3). */
const ramDropSvg = () => `<svg viewBox="0 0 1110 140" width="1110" height="140" font-family="Arial">
  <rect x="6" y="6" width="1098" height="128" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="26" y="47" font-size="19" font-weight="800" fill="#1f6b40">Q39 Hot keys (RAM)</text>
  <rect x="275" y="23" width="490" height="34" rx="6" fill="#2f7d4f"/>
  <text x="780" y="47" font-size="19" font-weight="800" fill="#1f6b40">~7,000/s · p99 ~4 ms</text>

  <text x="26" y="106" font-size="19" font-weight="800" fill="#a52a1d">Random (&gt; cache)</text>
  <rect x="275" y="82" width="130" height="34" rx="6" fill="#c0392b"/>
  <text x="420" y="106" font-size="19" font-weight="800" fill="#a52a1d">~1,850/s · p99 ~73 ms  (reads hit disk)</text>
</svg>`;

/* SVG 6 — Whiteboard Design 1: Cinema booking data model. */
const cinemaSvg = () => `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">
  <defs><marker id="cmA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="10" width="338" height="216" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="4" y="10" width="338" height="42" rx="10" fill="#336791"/>
  <text x="173" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#fff" font-family="Menlo,monospace">showtimes</text>
  <text x="20" y="80" font-size="17" font-weight="700" fill="#245077">• Embed seats (≤ ~300, bounded)</text>
  <text x="20" y="108" font-size="17" fill="#333">• Seat map = 1 single read</text>
  <text x="20" y="136" font-size="17" fill="#333">• Atomic conditional update</text>
  <text x="20" y="164" font-size="17" fill="#333">• HELD + expiry in same filter</text>
  <text x="173" y="202" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">{filmId, cinemaId, startsAt}</text>

  <line x1="346" y1="118" x2="379" y2="118" stroke="#b85a2b" stroke-width="3" marker-end="url(#cmA)"/>

  <rect x="386" y="10" width="338" height="216" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="386" y="10" width="338" height="42" rx="10" fill="#e08a1e"/>
  <text x="555" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#fff" font-family="Menlo,monospace">tickets</text>
  <text x="402" y="80" font-size="17" font-weight="700" fill="#9a4a12">• Separate (unbounded / user)</text>
  <text x="402" y="108" font-size="17" fill="#333">• Extended ref: cinema, film,</text>
  <text x="402" y="134" font-size="17" fill="#333">  startsAt, price at purchase</text>
  <text x="402" y="164" font-size="17" fill="#333">• Keyset pagination w/ _id</text>
  <text x="555" y="202" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#9a4a12">{customerId,createdAt:-1,_id:-1}</text>

  <line x1="728" y1="118" x2="761" y2="118" stroke="#b85a2b" stroke-width="3" marker-end="url(#cmA)"/>

  <rect x="768" y="10" width="338" height="216" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="768" y="10" width="338" height="42" rx="10" fill="#2f7d4f"/>
  <text x="937" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#fff" font-family="Menlo,monospace">monthly_revenue</text>
  <text x="784" y="80" font-size="17" font-weight="700" fill="#1f6b40">• Nightly aggregation job</text>
  <text x="784" y="108" font-size="17" fill="#333">• Timezone Asia/Ho_Chi_Minh</text>
  <text x="784" y="136" font-size="17" fill="#333">• Writes via $merge stage</text>
  <text x="784" y="164" font-size="17" fill="#333">• Instant dashboard reads</text>
  <text x="937" y="202" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">tickets → $group → $merge</text>
</svg>`;

/* SVG 8 — Mini-exercise: failover write-concern duplicate flow. */
const retryRaceSvg = () => `<svg viewBox="0 0 1110 98" width="1110" height="98" font-family="Arial">
  <defs><marker id="rrA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="10" width="220" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="116" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Checkout API</text>
  <text x="116" y="68" text-anchor="middle" font-size="16" fill="#555">insertOne(order)</text>

  <line x1="228" y1="49" x2="264" y2="49" stroke="#b85a2b" stroke-width="3" marker-end="url(#rrA)"/>

  <rect x="270" y="10" width="244" height="78" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="392" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Primary writes doc</text>
  <text x="392" y="68" text-anchor="middle" font-size="16" fill="#555">applied &amp; NOT undone</text>

  <line x1="516" y1="49" x2="552" y2="49" stroke="#b85a2b" stroke-width="3" marker-end="url(#rrA)"/>

  <rect x="558" y="10" width="268" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="692" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Failover / repl lag</text>
  <text x="692" y="68" text-anchor="middle" font-size="16" fill="#555">WriteConcernError sent</text>

  <line x1="828" y1="49" x2="864" y2="49" stroke="#b85a2b" stroke-width="3" marker-end="url(#rrA)"/>

  <rect x="870" y="10" width="234" height="78" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="987" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Blind retry</text>
  <text x="987" y="68" text-anchor="middle" font-size="16" fill="#555">2nd order inserted!</text>
</svg>`;

/* SVG 7 — Whiteboard Design 2: Hybrid social feed fan-out. */
const feedSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs><marker id="fdA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="12" width="226" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="121" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Normal author</text>
  <text x="121" y="82" text-anchor="middle" font-size="16" fill="#555">hundreds of followers</text>

  <line x1="236" y1="60" x2="300" y2="60" stroke="#b85a2b" stroke-width="3" marker-end="url(#fdA)"/>
  <text x="268" y="46" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">write</text>

  <rect x="306" y="12" width="464" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="538" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Fan-out on write → feed_buckets</text>
  <text x="538" y="76" text-anchor="middle" font-size="17" fill="#444">~200 entries/doc (bucket pattern) + TTL</text>

  <rect x="8" y="142" width="226" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="121" y="182" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Celebrity</text>
  <text x="121" y="212" text-anchor="middle" font-size="16" fill="#555">2M followers (Outlier)</text>

  <line x1="236" y1="190" x2="300" y2="190" stroke="#b85a2b" stroke-width="3" marker-end="url(#fdA)"/>
  <text x="268" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">skip</text>

  <rect x="306" y="142" width="464" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="538" y="178" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Fan-out on read → posts collection</text>
  <text x="538" y="206" text-anchor="middle" font-size="17" fill="#444">Skips 2M writes/post; queried on read</text>

  <line x1="772" y1="60" x2="842" y2="112" stroke="#b85a2b" stroke-width="3" marker-end="url(#fdA)"/>
  <line x1="772" y1="190" x2="842" y2="138" stroke="#b85a2b" stroke-width="3" marker-end="url(#fdA)"/>

  <rect x="848" y="64" width="254" height="122" rx="14" fill="#336791"/>
  <text x="975" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">Merge at read</text>
  <text x="975" y="142" text-anchor="middle" font-size="17" fill="#dbe7f3">keyset (createdAt, _id)</text>
  <text x="975" y="168" text-anchor="middle" font-size="16" fill="#dbe7f3">fast for every user</text>
</svg>`;

/* Thin-stroke 24x24 icons for icards. */
const icoTarget = iconSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', '#336791');
const icoTerm = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>', '#2f7d4f');
const icoGrid = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#b85a2b');
const icoStar = iconSvg('<polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/>', '#e08a1e');
const icoFilter = iconSvg('<polygon points="22 3 2 3 10 12.5 10 19 14 21 14 12.5 22 3"/>', '#336791');
const icoList = iconSvg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', '#2f7d4f');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#b85a2b');
const icoPipe = iconSvg('<path d="M4 6h16M4 12h10M4 18h16M18 10l2 2-2 2"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoShare = iconSvg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>', '#336791');
const icoSpike = iconSvg('<path d="M3 19h18M5 16v-3M9 16v-5M13 16V4M17 16v-4"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 11 — Final project and…', bai: '11.3' }, [
  {
    cover: true,
    t: 'The MongoDB interview<br>question bank',
    sub: '40 questions · 5 one-minute live demos ·<br>2 whiteboard designs · STAR incident stories',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: icards([
      [icoTarget, '4-step answer formula', 'Define in one line, name the failure with a number, give the trade-off, and prove it live.'],
      [icoTerm, 'Five 1-minute demos', 'ObjectId time, Decimal128, $all, $elemMatch, and write concern errors in real mongosh.'],
      [icoGrid, '40 questions · 8 domains', 'Every model answer points back to real measurements you ran across this course.'],
      [icoStar, 'Whiteboard & STAR stories', 'Design a cinema booking system and a 2M-follower feed, plus tell a real PITR incident.'],
    ], 2, { fs: 21 }) +
      box('What interviewers actually test', 'Not whether you memorized the manual — whether you have <b>run</b> MongoDB: a <b>number</b>, a <b>trade-off</b>, and <i>“this is what I would check first.”</i>', 'lam'),
  },

  {
    t: 'Everyday example first: the driving instructor test',
    body: skidSvg() + two(
      box('Why the textbook loses', 'Saying <i>“use w:majority for durability”</i> proves you read a blog post — any candidate can recite it without touching a database.', 'do2'),
      box('Why experience wins', 'Saying <i>“w:1 writes rolled back when I killed the primary; w:majority costs one replication round trip”</i> proves you ran it.', 'xanh'),
    ),
  },

  {
    t: 'How to structure any 30–90 second answer',
    body: flow([
      { t: '1. What', s: '1-sentence rule', mau: '#336791' },
      { t: '2. Why it matters', s: 'failure + number', mau: '#c0392b' },
      { t: '3. Trade-off', s: 'cost & when not', mau: '#e08a1e' },
      { t: '4. Proof', s: 'verify it live', mau: '#2f7d4f' },
    ], { h: 112, fs: 21 }) +
      bang(['Step', 'Job in the answer', 'Example: w:"majority"'], [
        ['1. What', 'One-sentence definition', '“Acknowledges after most data-bearing members have the write.”'],
        ['2. Why', 'The failure it prevents + number', '“w:1 writes were rolled back when I killed the primary.”'],
        ['3. Trade-off', 'What it costs / when to skip', '“Latency of one replication round trip.”'],
        ['4. Proof', 'How you would verify it live', 'explain(), a concurrent test, or a failover drill.'],
      ], { crit: true, co: 19 }) +
      box('Habit', 'Time yourself out loud: a sharp answer takes <b>30–90 seconds</b> — always replace generic claims with your own course numbers.', 'xanh'),
  },

  {
    t: 'Live demos (1 & 2): ObjectId time & Decimal128',
    body: term(`$ docker exec mgo-lab mongosh --quiet /demo/pe11/nap.js
pe11: 6 rạp · 40 phim · 300 khách · 600 suất · 2734 vé (270 huỷ)`, { sm: true }) +
      oidBytesSvg() +
      runMongo(`ObjectId("6b164b600000000000000001").getTimestamp()`, `ISODate('2026-12-07T06:00:00.000Z')`) +
      runMongo(`db.aggregate([{ $documents: [{}] }, { $project: { _id: 0,
  double:  { $add: [0.1, 0.2] },
  decimal: { $add: [NumberDecimal("0.1"), NumberDecimal("0.2")] }
}}])`, `[ { double: 0.30000000000000004, decimal: Decimal128('0.3') } ]`, { hlOut: [1] }),
  },

  {
    t: 'Live demos (3 & 4): array & sub-document traps',
    body: runMongo(`[db.phim.countDocuments({ theLoai: ["Hành động", "Khoa học viễn tưởng"] }),
 db.phim.countDocuments({ theLoai: { $all: ["Hành động", "Khoa học viễn tưởng"] } })]`, `[ 1, 5 ]`, { hlOut: [1] }) +
      runMongo(`[db.suat.countDocuments({ "ghe.ma": "G1", "ghe.trangThai": "DAT" }),
 db.suat.countDocuments({ ghe: { $elemMatch: { ma: "G1", trangThai: "DAT" } } })]`, `[ 594, 34 ]`, { hlOut: [1] }) +
      vsd(
        `<p style="margin:0;font-size:19px"><b>Array literal</b> matches the <i>whole array in exact order</i> (<b>1</b> film).<br><b>Dot notation</b> lets each filter match a <i>different seat</i> (<b>594</b> showtimes!).</p>`,
        `<p style="margin:0;font-size:19px">Use ${c('$all')} for “contains both elements” (<b>5</b> films).<br>Use ${c('$elemMatch')} to match both fields on the <b>same</b> seat (<b>34</b> showtimes).</p>`,
        '✗ Common query bugs', '✓ Exact array operators',
      ),
  },

  {
    t: 'Live demo (5) & trap: write concern error ≠ not written',
    body: runMongo(`db.thu.insertOne({ x: 1 }, { writeConcern: { w: 3, wtimeout: 2000 } })`,
      `MongoWriteConcernError: Not enough data-bearing nodes`, { hlOut: [1] }) +
      runMongo(`db.thu.countDocuments()
db.thu.drop()`, `1
true`, { hlOut: [1] }) +
      vsd(
        `<p style="margin:0;font-size:19px"><b>Treating write concern error as “not written”:</b> the document was <b>already written</b> on the primary and is <b>not</b> undone. Blind retries create duplicates.</p>`,
        `<p style="margin:0;font-size:19px"><b>Treat it as “unknown outcome”:</b> make writes <b>idempotent</b> (a natural unique key or ${c('upsert')}) so retrying safely gives the same result.</p>`,
        '✗ Trap: blind retry', '✓ Fix: idempotent writes',
      ),
  },

  {
    t: 'The 40 questions: 8 interview domains',
    body: hub(['40 MongoDB', 'Questions'], [
      { t: '1. Basics & Docs', s: 'Q1–5 · BSON & limits', mau: '#336791' },
      { t: '2. Schema Design', s: 'Q6–10 · embed vs ref', mau: '#2f7d4f' },
      { t: '3. Indexes', s: 'Q11–15 · ESR & explain', mau: '#e08a1e' },
      { t: '4. Queries & Agg', s: 'Q16–20 · keyset & TZ', mau: '#b85a2b' },
      { t: '5. Transactions', s: 'Q21–25 · atomic & w', mau: '#c0392b' },
      { t: '6. Repl & Shard', s: 'Q26–30 · failover & key', mau: '#336791' },
      { t: '7. Apps & Sec', s: 'Q31–35 · pool & NoSQLi', mau: '#2f7d4f' },
      { t: '8. Operations', s: 'Q36–40 · PITR & RAM', mau: '#e08a1e' },
    ], { w: 1110, h: 410, bw: 252, bh: 68, fs: 20 }) +
      box('How to drill', 'Answer each question <b>out loud</b> before opening the model answer. Anchor every answer with a concrete number from the labs.', 'lam'),
  },

  {
    t: 'Q1–Q10: Document model & schema design',
    body: bang(['Questions', 'Key facts & course numbers to cite'], [
      ['Q1 MongoDB vs PG', 'MongoDB for whole varying-shape aggregates & horizontal scale; PostgreSQL for multi-way relations, DB-enforced FKs/constraints & ad-hoc joins.'],
      ['Q2–3 ObjectId & money', 'ObjectId = 12 B (4 B ts, 5 B random, 3 B counter) — use explicit date for business sort. Money = <b>Decimal128</b> or integer minor units, never double.'],
      ['Q4–5 Schema & limits', 'Enforce with ' + c('$jsonSchema') + ' (' + c('validationAction:"error"') + '). Limits: <b>16 MB</b> & <b>100 nesting levels</b> (4 KB comments hit error <b>10334</b> at push <b>4,166</b>).'],
      ['Q6–8 Embed, ref, TS', 'Read together & bounded → embed; shared/unbounded → reference. <b>Extended ref</b> copies display fields. Time series: <b>432,000</b> readings in <b>440</b> buckets (><b>10×</b> smaller) + TTL.'],
      ['Q9–10 Anti-patterns & migration', 'Avoid unbounded arrays & massive collections (~<b>450–500</b> hit open-file limit). Zero-downtime change: ' + c('schemaVersion') + ', read both / write new, batch backfill, ' + c('moderate') + ' validator.'],
    ], { crit: true, co: 17 }) +
      box('Design rule', 'Write the <b>access pattern</b> right next to every embed vs reference decision — and decide staleness per copied field.', 'xanh'),
  },

  {
    t: 'Q11–Q15: Indexes & query diagnostics',
    body: esrSvg() +
      bang(['Question', 'What to say (with numbers & plan checks)'], [
        ['Q12 explain() 3 numbers', 'Read ' + c('nReturned') + ', ' + c('totalKeysExamined') + ', ' + c('totalDocsExamined') + ' + plan (' + c('COLLSCAN') + '? ' + c('SORT') + '?). Healthy: <b>keys ≈ docs ≈ returned</b>.'],
        ['Q13 Index cost', 'Inserts <b>~2× slower</b> with 6 indexes; updating a field in 5 indexes <b>~1.7× slower</b> + working-set RAM. <b>Hide</b> a full business cycle before dropping.'],
        ['Q14 Covered query', 'Filtered & returned fields all in index + ' + c('_id: 0') + ' → ' + c('PROJECTION_COVERED') + ', ' + c('totalDocsExamined: 0') + '. Multikey cannot cover arrays.'],
        ['Q15 Fast yesterday, slow today', 'Slow-query log/profiler → ' + c('explain') + ' → check plan cache, index changes, working-set growth & ' + c('$currentOp') + ' → keep before/after proof.'],
      ], { crit: true, co: 18 }),
  },

  {
    t: 'Q16–Q20: Queries, pagination & aggregation',
    giua: true,
    body: icards([
      [icoFilter, 'Q16 · $elemMatch vs dot', 'Dot notation lets conditions match <i>different</i> array elements (<b>594</b> showtimes). ' + c('$elemMatch') + ' binds them to the same seat (<b>34</b>).'],
      [icoList, 'Q17 · Keyset vs skip()', c('skip(n)') + ' walks <i>n</i> index entries. Filter after the last sort key + tie-breaker ' + c('_id') + ' (missing ' + c('_id') + ' lost <b>5 of 35</b> tickets).'],
      [icoClock, 'Q18 · Vietnam-time revenue', 'Store UTC; group via ' + c('$dateTrunc') + ' / ' + c('$dateToString') + ' with ' + c('Asia/Ho_Chi_Minh') + '. Missing TZ shifted <b>850,000 đ</b> into the wrong month.'],
      [icoPipe, 'Q19–20 · $lookup & pipelines', c('$lookup') + ' is fine for reports (foreign index + projection), not hot paths. Put ' + c('$match/$sort') + ' first, watch <b>100 MB</b> limit (' + c('allowDiskUse') + '), precompute via ' + c('$merge') + '.'],
    ], 2, { fs: 19 }) +
      box('Pipeline habit', 'Always run ' + c('explain()') + ' on aggregation pipelines too — verify ' + c('$match') + ' and ' + c('$sort') + ' hit an index before documents fan out.', 'lam'),
  },

  {
    t: 'Q21–Q25: Transactions & consistency',
    body: mongosh(`// Q21 — Prevent overselling: atomic check + write (check-then-act double-booked 30 seats in 11.2)
db.products.updateOne(
  { _id, stock: { $gte: q } },
  { $inc: { stock: -q } }
) // verify res.modifiedCount === 1`, { sm: true, hl: [3, 4] }) +
      bang(['Question', 'Model answer & trade-offs'], [
        ['Q22 Multi-doc tx', 'Only when an invariant spans documents (e.g. transfer, multi-item order). Single-doc writes are already atomic. Keep short (<b>60 s</b> limit); ' + c('withTransaction') + ' retries ' + c('TransientTransactionError') + '.'],
        ['Q23 w:"majority" vs w:1', c('majority') + ' survives failover; ' + c('w:1') + ' can acknowledge then roll back if the primary dies. Remember: write concern errors do <b>not</b> undo the primary write.'],
        ['Q24 Stale secondaries', 'Replication is async so secondaries lag. Read your own writes on primary or use causally consistent sessions with majority; reserve secondaries for analytics.'],
        ['Q25 Lost updates', 'Read–modify–replace overwrites concurrent edits. Use atomic field operators (' + c('$inc') + ', ' + c('$set') + ') or optimistic locking with a ' + c('version') + ' field in the filter.'],
      ], { crit: true, co: 17 }),
  },

  {
    t: 'Q26–Q30: Replication & sharding',
    body: arbiterSvg() +
      bang(['Question', 'What happens & how to decide'], [
        ['Q26 Primary dies', 'Heartbeat timeout → election (<b>10–11 s</b>); app cannot write for <b>10–21 s</b>. Even with ' + c('retryWrites') + ', a network error can surface after applying → make writes idempotent.'],
        ['Q28 When to shard', 'Only after tuning schema, indexes & hardware — never first. Adds ' + c('mongos') + ', config servers, a permanent shard key, and scatter-gather queries without it.'],
        ['Q29 Good shard key', 'High cardinality, even frequency, non-monotonic (or hashed), and present in most queries so they are targeted. A timestamp alone creates a hot shard.'],
        ['Q30 Oplog size', 'Capped collection of idempotent operations replayed by secondaries. Its time window limits downtime catch-up and how far back PITR can recover.'],
      ], { crit: true, co: 18 }),
  },

  {
    t: 'Q31–Q35: Apps, security & the 2017 ransom wave',
    body: vsd(
      `<p style="margin:0 0 6px;font-size:18px"><b>Q33 · NoSQL injection on login:</b></p>` +
      mongosh(`// Request JSON body:
{ "email": "a@b.com",
  "password": { "$ne": null } }
// Matches ANY user when passed raw!`, { sm: true, hl: [3] }),
      `<p style="margin:0 0 6px;font-size:18px"><b>Q33 · Fix in every handler:</b></p>
<ul style="font-size:18px;gap:4px">
<li>Validate types strictly (password <b>must</b> be a string)</li>
<li>Use ${c('sanitizeFilter')} / reject keys starting with ${c('$')}</li>
<li>Never pass raw request objects into a filter</li>
<li>Hash passwords — never query plaintext passwords</li>
</ul>`,
      '✗ Attacker view (NoSQLi)', '✓ Defense in depth',
    ) + two(
      box('Real incident: 2017 MongoDB ransom wave (Q34)', '<p style="margin:0;font-size:19px">Tens of thousands of internet-exposed servers without auth were scanned, wiped, and replaced by a ransom note.<br><b>Rules:</b> auth on · private bind · firewall · never publish port <b>27017</b>.</p>', 'do2'),
      box('Drivers & least privilege (Q31, Q32, Q35)', '<p style="margin:0;font-size:19px"><b>1 MongoClient</b> per Node.js process (pool). Mongoose ' + c('populate()') + ' risks N+1 → ' + c('$lookup') + ' + ' + c('lean()') + '. App user: ' + c('readWrite') + ' on own DB max (or custom — ' + c('readWrite') + ' can drop collections!).</p>', 'lam'),
    ),
  },

  {
    t: 'Q36–Q40: Operations, RAM & honest load testing',
    body: ramDropSvg() +
      bang(['Question', 'Operational discipline & numbers'], [
        ['Q36 Verify backups', 'Auto-restore onto a scratch server; verify exit code & per-collection counts. A truncated archive still loaded hundreds of orders before failing (' + c('kiem-khoi-phuc.sh') + ').'],
        ['Q37 Bad deleteMany PITR', 'Find first delete entry timestamp in oplog → restore nightly backup on scratch → replay ' + c('--oplogLimit') + ' → copy only missing docs (<b>3,160/3,160</b>).'],
        ['Q38 4 monitoring groups', '<b>Connections</b> · <b>Cache</b> (dirty/used, evictions) · <b>Replication</b> (lag, oplog window) · <b>Queues/latency</b> (op latency, tickets). Alert on user symptoms & outage precursors.'],
        ['Q40 Honest load test', 'Open model at a target rate, report p50/p95/p99, ramp to the break point, and avoid coordinated omission — closed-loop testers hide a 2 s stall.'],
      ], { crit: true, co: 18 }),
  },

  {
    t: 'Whiteboard design 1: Cinema booking system',
    body: `<p style="margin:0;font-size:20px"><b>Prompt:</b> 200 cinemas · 5,000 showtimes/day · interactive seat map · zero double-booking · monthly revenue report.</p>` +
      cinemaSvg() +
      two(
        box('Queries first & scale', '<p style="margin:0;font-size:19px">Start from hot paths (showtimes, seat map, book, my tickets). <b>5,000/day fits 1 replica set</b>; if ever sharded: ' + c('showtimes') + ' by ' + c('{cinemaId, startsAt}') + ', ' + c('tickets') + ' hashed by ' + c('customerId') + '.</p>', 'lam'),
        box('Always ask the interviewer back', '<p style="margin:0;font-size:19px"><i>“Are there group bookings across multiple showtimes? How do refunds work?”</i> — clarifying questions show you spot hidden invariants before coding.</p>', 'xanh'),
      ),
  },

  {
    t: 'Whiteboard design 2: Social feed (2M followers)',
    body: feedSvg() +
      two(
        box('Graph, counts & paging', '<p style="margin:0;font-size:19px">Store ' + c('follows') + ' as 1 doc per edge ' + c('{follower, followee}') + ' indexed both ways — <b>never</b> an unbounded followers array. Keep like/follower counts via ' + c('$inc') + ' and page by keyset ' + c('(createdAt, _id)') + '.</p>', 'lam'),
        box('Compare honestly with PostgreSQL', '<p style="margin:0;font-size:19px">Say it out loud: in <b>PostgreSQL</b> the follow graph is completely natural; pre-built <b>feed buckets</b> are where MongoDB’s document model shines.</p>', 'xanh'),
      ),
  },

  {
    t: 'Tell an incident with STAR (Lab 10.7)',
    body: layers([
      { t: 'S · Situation', s: 'Lab 10.7 · 14:03 deleteMany', mau: '#c0392b', ben: '1,120 orders wiped; shop stayed live' },
      { t: 'T · Task', s: 'Zero data loss after 14:03', mau: '#e08a1e', ben: 'Restore deleted, keep newer writes' },
      { t: 'A · Action', s: 'Oplog ts · --network none', mau: '#336791', ben: '02:00 backup + --oplogLimit + diff' },
      { t: 'R · Result', s: '3,160/3,160 · ~13 s total', mau: '#2f7d4f', ben: '0 missing; naive --drop loses 160' },
    ], { w: 1110, bh: 68, gap: 28, fs: 20, mui: ['goal', 'how', 'proof'] }) +
      box('Follow-up guardrails (and honesty)', 'Personal prod accounts <b>read-only</b> · delete scripts print count &amp; ask confirmation · quarterly PITR drill. No work incident yet? A lab you truly ran is valid — <b>say it was a lab</b>.', 'xanh'),
  },

  {
    t: 'On the job & key interview terms',
    giua: true,
    body: box('On the job — how technical rounds actually run', 'At software outsourcing and product companies, the technical round is often led by the <b>project team lead</b>, sometimes with a client engineer listening. Read the job description for <b>MongoDB</b>, <b>Mongoose</b>, or <b>Spring Data</b>, pick the <b>10 matching questions</b>, and rehearse with your project open.', 'lam') +
      icards([
        [icoStar, 'STAR', 'Situation, Task, Action, Result — structured incident storytelling backed by real numbers.'],
        [icoShield, 'Idempotent write', 'A write giving the same result if applied twice — safe to retry after an unknown outcome.'],
        [icoShare, 'Fan-out on write / read', 'Copy a post into followers’ feed buckets on publish, or assemble the feed at read time.'],
        [icoSpike, 'Outlier pattern', 'Handle the few extreme cases (celebrity, viral item) differently from the normal majority.'],
      ], 2, { fs: 19 }),
  },

  {
    t: 'Mini-exercise: 60-second interview drill',
    body: `<p style="margin:0;font-size:21px"><b>Scenario:</b> During a primary failover, a checkout API receives ${c('MongoWriteConcernError')}, retries ${c('insertOne')}, and creates a duplicate order.</p>` +
      retryRaceSvg() +
      steps([
        'Explain <b>why</b> the duplicate happened (and what the primary actually did).',
        'Give the <b>concrete fix</b> so retries never create duplicates again.',
        'Name <b>one metric</b> to monitor and <b>one drill</b> to prove the fix works.',
      ]) +
      box('Model 60-second answer', '<p style="margin:0;font-size:19px"><b>1)</b> A write concern error means replication did not acknowledge in time — the primary <b>already applied</b> the write and did not undo it, so blind retry inserted a second row.<br><b>2)</b> Treat write concern errors as <b>unknown outcome</b> and make writes <b>idempotent</b> via a natural unique key or ' + c('upsert') + '.<br><b>3)</b> Alert on <b>replication lag &amp; oplog window</b>; verify with a live failover drill killing the primary under load (Lesson 7.2).</p>', 'xanh'),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Name the <b>four parts</b> of a strong interview answer — and why a course number beats a textbook quote.</li>
<li>Why did ${c('{ "ghe.ma": "G1", "ghe.trangThai": "DAT" }')} return <b>594</b> showtimes while ${c('$elemMatch')} returned <b>34</b>?</li>
<li>Why should a social feed use <b>hybrid fan-out</b> instead of an embedded ${c('followers')} array?</li>
</ol>` +
      box('Answers', '<b>1)</b> What · Why (with a number) · Trade-off · Proof — numbers show you have actually operated MongoDB. <b>2)</b> Dot notation matches G1 on one seat and DAT on another; ' + c('$elemMatch') + ' forces both onto the same seat. <b>3)</b> A followers array is unbounded (hits 16 MB); normal users fan out on write to 200-entry buckets, while 2M-follower celebrities (outlier pattern) fan out on read and merge.', 'xanh'),
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>Answer in 30–90 s: <b>What → Why (with a number) → Trade-off → Proof</b></li>
<li>Keep <b>five 1-minute demos</b> ready: ObjectId time, Decimal128, ${c('$all')}, ${c('$elemMatch')}, write concern error</li>
<li>Whiteboard designs start from <b>queries &amp; bounded growth</b> and end with clarifying questions</li>
<li>Tell one real incident (or lab) with <b>STAR + numbers</b> (Lab 10.7: 3,160/3,160 in ~13 s)</li>
<li>Next: <b>Finish &amp; defend your course project</b> — committee Q&amp;A on your own app</li>
</ul>` +
      box('Practice & references', 'Code Lab: <b>cuongthai.com/code-lab</b> · Cross-link: <b>PostgreSQL 17.4 — Which database to choose</b> · MongoDB Docs: <b>Write concern</b> &amp; <b>ObjectId</b>.', 'lam'),
  },
]);
