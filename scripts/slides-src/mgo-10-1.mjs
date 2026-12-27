/**
 * mgo-10-1 — MongoDB · Chapter 10 · Lesson 10.1 "Backup and restore: mongodump, --oplog and point-in-time recovery".
 * Source: ngu-canh/bai-web.html (real lab outputs on MongoDB 8.0 / ctshop).
 */
import { lamDeck, term, bang, two, box, steps, icards, iconSvg, flow, layers, kw, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-10-1',
  code: 'MGO 10.1',
  title: 'Backup and restore: mongodump, --oplog & PITR',
  sub: 'mongodump · --oplog · automated restore tests · encryption · snapshots · point-in-time recovery',
};

/* SVG 1 (Slide 3): Everyday picture — 02:00 room photo + CCTV recording → 14:02:59. */
const photoCctv = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="mgo3a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <g>
    <rect x="8" y="8" width="320" height="252" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="168" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">02:00 — Room photo</text>
    <rect x="93" y="58" width="150" height="96" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
    <rect x="115" y="110" width="106" height="10" rx="3" fill="#336791"/>
    <rect x="142" y="80" width="52" height="30" rx="4" fill="#e08a1e" opacity=".85"/>
    <circle cx="116" cy="78" r="9" fill="#2f7d4f" opacity=".8"/>
    <text x="168" y="186" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">= Scheduled backup</text>
    <text x="168" y="214" text-anchor="middle" font-size="17" fill="#555">Room intact at 02:00,</text>
    <text x="168" y="238" text-anchor="middle" font-size="17" fill="#555">but loses all morning work</text>
  </g>
  <text x="353" y="142" text-anchor="middle" font-size="34" font-weight="800" fill="#b85a2b">+</text>
  <g>
    <rect x="378" y="8" width="346" height="252" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="551" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">02:00 → 14:03 — CCTV</text>
    <rect x="406" y="68" width="290" height="72" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
    <line x1="426" y1="104" x2="676" y2="104" stroke="#bfbfbf" stroke-width="4"/>
    <circle cx="448" cy="104" r="9" fill="#2f7d4f"/>
    <circle cx="502" cy="104" r="9" fill="#2f7d4f"/>
    <circle cx="556" cy="104" r="9" fill="#2f7d4f"/>
    <circle cx="628" cy="104" r="12" fill="#c0392b"/>
    <text x="628" y="109" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">×</text>
    <text x="628" y="86" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">14:03</text>
    <text x="514" y="130" text-anchor="middle" font-size="16" fill="#555">every change recorded</text>
    <text x="551" y="186" text-anchor="middle" font-size="19" font-weight="700" fill="#b85a2b">= The oplog</text>
    <text x="551" y="214" text-anchor="middle" font-size="17" fill="#555">Laptop thrown out at 14:03:</text>
    <text x="551" y="238" text-anchor="middle" font-size="17" fill="#555">every write is in exact order</text>
  </g>
  <line x1="728" y1="134" x2="774" y2="134" stroke="#b85a2b" stroke-width="4" marker-end="url(#mgo3a)"/>
  <g>
    <rect x="782" y="8" width="320" height="252" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="942" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">14:02:59 — Replay</text>
    <rect x="850" y="58" width="184" height="96" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
    <path d="M894,86 L928,106 L894,126 Z" fill="#2f7d4f"/>
    <rect x="938" y="84" width="10" height="44" rx="2" fill="#c0392b"/>
    <text x="990" y="113" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">OK</text>
    <text x="942" y="186" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">= Point-in-time recovery</text>
    <text x="942" y="214" text-anchor="middle" font-size="17" fill="#555">Photo + CCTV up to 14:02:59</text>
    <text x="942" y="238" text-anchor="middle" font-size="17" fill="#555">1 second before the mistake</text>
  </g>
</svg>`;

/* SVG 2 (Slide 4): What mongodump writes to /tmp/sl/ctshop/. */
const dumpLayout = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="mgo4a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="42" width="228" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="122" y="82" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">/tmp/sl/ctshop/</text>
  <text x="122" y="112" text-anchor="middle" font-size="17" fill="#555">816 KB folder</text>
  <text x="122" y="140" text-anchor="middle" font-size="16" fill="#666">3 collections + prelude.json</text>
  <path d="M236,88 L294,54" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgo4a)"/>
  <path d="M236,124 L294,158" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgo4a)"/>
  <rect x="302" y="6" width="474" height="94" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="322" y="34" font-size="20" font-weight="800" fill="#245077" font-family="Menlo,monospace">*.bson  (documents)</text>
  <text x="322" y="60" font-size="17" fill="#404040">orders 780 KB · customers 24 KB · products 10 KB</text>
  <text x="322" y="85" font-size="16" fill="#c0392b" font-weight="700">Plain BSON — readable by anyone via bsondump</text>
  <rect x="302" y="112" width="474" height="94" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="322" y="140" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">*.metadata.json  (index specs)</text>
  <text x="322" y="166" font-size="17" fill="#404040">_id_ · customerId_1_createdAt_-1 (175–305 B)</text>
  <text x="322" y="191" font-size="16" fill="#1f6b40" font-weight="700">Index B-trees are NOT copied — rebuilt on restore</text>
  <line x1="778" y1="53" x2="834" y2="92" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgo4a)"/>
  <line x1="778" y1="159" x2="834" y2="120" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgo4a)"/>
  <rect x="842" y="34" width="260" height="144" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="972" y="72" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">mongorestore</text>
  <text x="972" y="104" text-anchor="middle" font-size="17" fill="#404040">1. Inserts all BSON docs</text>
  <text x="972" y="132" text-anchor="middle" font-size="17" fill="#404040">2. Rebuilds indexes from</text>
  <text x="972" y="158" text-anchor="middle" font-size="16" fill="#666">metadata.json definitions</text>
</svg>`;

/* SVG 3 (Slide 6): Live dump without --oplog vs with --oplog + --oplogReplay. */
const oplogConsistency = () => `<svg viewBox="0 0 1110 225" width="1110" height="225" font-family="Arial">
  <defs>
    <marker id="mgo6a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="mgo6g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="8" y="8" width="1094" height="98" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="26" y="40" font-size="19" font-weight="800" fill="#a52a1d">WITHOUT --oplog</text>
  <text x="26" y="66" font-size="16" fill="#555">busy DB shifts during dump</text>
  <rect x="275" y="24" width="180" height="64" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="365" y="51" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">02:00 dump orders</text>
  <text x="365" y="75" text-anchor="middle" font-size="16" fill="#555">no Order #2001 yet</text>
  <line x1="457" y1="56" x2="500" y2="56" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgo6a)"/>
  <rect x="506" y="24" width="174" height="64" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="593" y="51" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">02:02 live write</text>
  <text x="593" y="75" text-anchor="middle" font-size="16" fill="#555">Order + Payment</text>
  <line x1="682" y1="56" x2="725" y2="56" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgo6a)"/>
  <rect x="731" y="24" width="352" height="64" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="907" y="51" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">02:04 dump payments → MISMATCH</text>
  <text x="907" y="75" text-anchor="middle" font-size="16" fill="#555">Payment #2001 dumped, Order #2001 missing</text>

  <rect x="8" y="118" width="1094" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="150" font-size="19" font-weight="800" fill="#1f6b40">WITH --oplog</text>
  <text x="26" y="176" font-size="16" fill="#555">full replica-set dump</text>
  <rect x="275" y="134" width="230" height="64" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="390" y="161" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Full dump [02:00→02:04]</text>
  <text x="390" y="185" text-anchor="middle" font-size="16" fill="#555">all databases + collections</text>
  <text x="524" y="174" text-anchor="middle" font-size="26" font-weight="800" fill="#2f7d4f">+</text>
  <rect x="544" y="134" width="206" height="64" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="647" y="161" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">oplog.bson</text>
  <text x="647" y="185" text-anchor="middle" font-size="16" fill="#555">writes during dump</text>
  <line x1="752" y1="166" x2="795" y2="166" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mgo6g)"/>
  <rect x="801" y="134" width="282" height="64" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="942" y="161" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">--oplogReplay → 02:04</text>
  <text x="942" y="185" text-anchor="middle" font-size="16" fill="#555">consistent single-moment copy</text>
</svg>`;

/* SVG 4 (Slide 9): Security trap — plain vs gzip vs AES-256 encryption. */
const gzipVsEnc = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">
  <g>
    <rect x="8" y="6" width="346" height="142" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="181" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1. Plain archive</text>
    <text x="181" y="66" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">mongodump --archive</text>
    <text x="181" y="96" text-anchor="middle" font-size="17" fill="#404040">Attacker runs plain grep →</text>
    <text x="181" y="126" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">EXPOSED: kh1@example.com</text>
  </g>
  <g>
    <rect x="382" y="6" width="346" height="142" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="555" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. gzip only (false safety!)</text>
    <text x="555" y="66" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">mongodump --archive --gzip</text>
    <text x="555" y="96" text-anchor="middle" font-size="17" fill="#404040">grep returns 0, BUT gunzip</text>
    <text x="555" y="126" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">NEEDS NO KEY → EXPOSED</text>
  </g>
  <g>
    <rect x="756" y="6" width="346" height="142" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="929" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Encrypted archive</text>
    <text x="929" y="66" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">openssl aes-256-cbc -pbkdf2</text>
    <text x="929" y="96" text-anchor="middle" font-size="17" fill="#404040">Header: Salted__ (89,696 B)</text>
    <text x="929" y="126" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">SAFE: wrong key → exit 1</text>
  </g>
</svg>`;

/* SVG 5 (Slide 11): Timeline of the 14:03 accidental deleteMany. */
const incidentTimeline = () => `<svg viewBox="0 0 1110 196" width="1110" height="196" font-family="Arial">
  <line x1="65" y1="78" x2="1045" y2="78" stroke="#bfbfbf" stroke-width="6" stroke-linecap="round"/>
  <line x1="115" y1="78" x2="430" y2="78" stroke="#2f7d4f" stroke-width="6"/>
  <line x1="720" y1="78" x2="1005" y2="78" stroke="#e08a1e" stroke-width="6"/>

  <circle cx="115" cy="78" r="15" fill="#336791" stroke="#fff" stroke-width="4"/>
  <text x="115" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">02:00 backup</text>
  <text x="115" y="55" text-anchor="middle" font-size="16" fill="#555">2,000 orders</text>
  <text x="115" y="118" text-anchor="middle" font-size="16" fill="#245077" font-weight="700">903 PAID</text>

  <circle cx="430" cy="78" r="13" fill="#2f7d4f" stroke="#fff" stroke-width="4"/>
  <text x="430" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Morning sales</text>
  <text x="430" y="55" text-anchor="middle" font-size="16" fill="#555">+50 orders (2001–2050)</text>
  <text x="430" y="118" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">2,050 total · 953 PAID</text>

  <circle cx="720" cy="78" r="17" fill="#c0392b" stroke="#fff" stroke-width="4"/>
  <text x="720" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">!</text>
  <text x="720" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">14:03 deleteMany</text>
  <text x="720" y="55" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">-953 PAID orders gone</text>
  <text x="720" y="118" text-anchor="middle" font-size="16" fill="#a52a1d">forgot _id filter</text>

  <circle cx="1005" cy="78" r="13" fill="#e08a1e" stroke="#fff" stroke-width="4"/>
  <text x="1005" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">After mistake</text>
  <text x="1005" y="55" text-anchor="middle" font-size="16" fill="#555">+20 orders (2101–2120)</text>
  <text x="1005" y="118" text-anchor="middle" font-size="16" fill="#b85a2b" font-weight="700">only 20 PAID left!</text>

  <rect x="65" y="140" width="980" height="48" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="170" text-anchor="middle" font-size="18.5" font-weight="700" fill="#a52a1d">Overwriting prod with 02:00 backup would wipe 70 legitimate orders (50 + 20)!</text>
</svg>`;

/* SVG 6 (Slide 15): The oplog window trap — 24h backup vs 5h oplog = 19h gap. */
const oplogWindow = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs>
    <marker id="mgo15a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <text x="45" y="44" font-size="19" font-weight="800" fill="#245077">02:00 (Day 1)</text>
  <text x="45" y="66" font-size="16" fill="#555">last nightly dump</text>
  <text x="854" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">21:00</text>
  <text x="854" y="66" text-anchor="middle" font-size="16" fill="#555">oldest entry</text>
  <text x="1065" y="44" text-anchor="end" font-size="19" font-weight="800" fill="#1f6b40">02:00 (Day 2)</text>
  <text x="1065" y="66" text-anchor="end" font-size="16" fill="#555">now</text>

  <rect x="45" y="80" width="808" height="56" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="449" y="115" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b">19-hour UNRECOVERABLE GAP (oplog already overwritten)</text>

  <rect x="855" y="80" width="210" height="56" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="960" y="115" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">5h oplog</text>

  <line x1="449" y1="142" x2="449" y2="168" stroke="#c0392b" stroke-width="3" marker-end="url(#mgo15a)"/>
  <text x="449" y="192" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">PITR cannot replay across a missing oplog segment — lab measured ~5h window</text>
</svg>`;

/* Clean thin-stroke SVG icons for Slide 2 (icards). */
const icoDump = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#336791');
const icoShield = iconSvg('<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoSnap = iconSvg('<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><circle cx="7" cy="7" r="1"/><circle cx="7" cy="17" r="1"/>', '#e08a1e');
const icoPitr = iconSvg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 10 — Operations', bai: '10.1' }, [
  {
    cover: true,
    t: 'Backup and restore:<br>mongodump, --oplog &amp; PITR',
    sub: 'Why replicas do not save you from human mistakes —<br>and how to recover to the exact second.',
  },

  {
    t: 'What you will get from this lesson',
    body: `${icards([
      [icoDump, 'Logical backup & consistency', `Use ${c('mongodump')} / ${c('mongorestore')}, safe namespaces (${c('--nsFrom/--nsTo')}), and ${c('--oplog')} for single-moment snapshots.`],
      [icoShield, 'Proven restores & encryption', `Verify backups automatically in an isolated container, catch silent failures, and encrypt archives (why ${c('gzip')} is not enough).`],
      [icoSnap, 'Snapshots & RPO / RTO', `Use ${c('db.fsyncLock()')} and volume snapshots for 100s GB datasets, and speak the language of RPO &amp; RTO on the job.`],
      [icoPitr, 'Point-in-time recovery (PITR)', `Recover from an accidental ${c('deleteMany')} at 14:03 without losing legitimate orders written after the mistake.`],
    ], 2, { fs: 20 })}
${box('Replication (Chapter 7) is NOT backup', `Replication protects you from a <b>dead server</b>. It does not protect you from a <b>person</b>: a ${c('deleteMany')} with a missing condition replicates to every member within milliseconds. Only a <b>tested backup</b> brings data back.`, 'do2')}`,
  },

  {
    t: 'Everyday picture: a 2 a.m. photo + CCTV',
    body: `${photoCctv()}
<p style="font-size:22px;margin:0">Someone throws your laptop out of the window at <b>14:03</b>. The 2 a.m. photo alone loses everything you did this morning. Photo <b>plus</b> CCTV played up to <b>14:02:59</b> restores the room exactly one second before the mistake.</p>
${two(
  box('Photo alone = nightly dump', 'Simple to take, but you lose every write between the last backup and the accident.', ''),
  box('Photo + CCTV = backup + oplog', 'Replay recorded operations up to the exact second before the bad command.', 'xanh')
)}`,
  },

  {
    t: 'Inside mongodump: BSON + index metadata',
    body: `${term(`$ mongodump --db ctshop --out /tmp/sl
2026-11-24T08:56:01.142+0000  writing \`ctshop.orders\` to \`/tmp/sl/ctshop/orders.bson\`
2026-11-24T08:56:01.145+0000  done dumping \`ctshop.products\` (60 documents)
2026-11-24T08:56:01.145+0000  done dumping \`ctshop.customers\` (200 documents)
2026-11-24T08:56:01.166+0000  done dumping \`ctshop.orders\` (2000 documents)
$ bsondump --quiet /tmp/sl/ctshop/customers.bson | head -2
{"_id":"KH0001","name":"Hoàng Quốc An","email":"kh1@example.com",…,"phone":"0946155540"}
{"_id":"KH0002","name":"Ngô Ngọc Khoa","email":"kh2@example.com",…,"phone":"0968428288"}`, { sm: true, hl: [5, 7] })}
${dumpLayout()}
<p style="font-size:20px;margin:0">${c('mongodump')} reads through the normal query path. Indexes (e.g. ${c('customerId_1_createdAt_-1')}) are stored only as JSON specs and <b>rebuilt</b> on restore.</p>`,
  },

  {
    t: 'mongorestore: safe target vs the --drop trap',
    body: `${term(`$ mongorestore --nsFrom 'ctshop.*' --nsTo 'ctshop_kp.*' /tmp/sl 2>&1 | tail -3
… restoring indexes for collection \`ctshop_kp.orders\` from metadata
… 2260 document(s) restored successfully. 0 document(s) failed to restore.
ctshop_kp> db.orders.countDocuments() + ' đơn, index: ' + db.orders.getIndexes().map(i => i.name).join(', ')
2000 đơn, index: _id_, customerId_1_createdAt_-1
$ mongorestore --nsFrom 'ctshop.*' --nsTo 'ctshop_kp.*' /tmp/sl          # 2nd run, NO --drop
… 0 document(s) restored successfully. 2260 document(s) failed to restore.
$ mongorestore --drop --nsFrom 'ctshop.*' --nsTo 'ctshop_kp.*' /tmp/sl   # WITH --drop
… 2260 document(s) restored successfully. 0 document(s) failed to restore.`, { sm: true, hl: [3, 7, 9] })}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Without ${c('--drop')} on existing data:</b> ${c('mongorestore')} only <b>inserts</b>. Duplicate ${c('_id')}s fail — “0 restored, 2260 failed” — yet the command looks finished.</p><p style="font-size:19px;margin:8px 0 0"><b>${c('--drop')} on the wrong target:</b> drops every collection first, wiping all writes since the backup.</p>`,
  `<p style="font-size:19px;margin:0"><b>Inspect safely first:</b> restore into another database with <code class="i" style="white-space:nowrap">--nsFrom 'ctshop.*'</code> <code class="i" style="white-space:nowrap">--nsTo 'ctshop_kp.*'</code> without touching production.</p><p style="font-size:19px;margin:8px 0 0"><b>Reserve ${c('--drop')}</b> strictly for scratch servers or deliberate clean replacements.</p>`,
  '✗ Two classic traps', '✓ Safe restore habits'
)}`,
  },

  {
    t: 'Consistency: --oplog and --archive --gzip',
    body: `${oplogConsistency()}
${two(
  term(`$ mongodump --oplog --db ctshop --out /tmp/x
Failed: bad option: --oplog mode only supported on full dumps
$ du -sh /tmp/sl
816K    /tmp/sl
$ mongodump --archive --gzip --oplog --quiet | wc -c
90506`, { sm: true, hl: [2, 6] }),
  box('Two flags to pair every night', `<ul style="margin:4px 0 0;font-size:19px;gap:5px"><li>${c('--oplog')} requires a <b>full-instance dump</b> on a replica set — never ${c('--db')}</li><li>${c('--archive --gzip')} streams 816 KB of folders into <b>one ~90 KB file</b> for cloud upload</li><li>Same snapshot principle as PostgreSQL 15.1 (${c('pg_dump')})</li></ul>`, 'lam'),
  'r64'
)}`,
  },

  {
    t: 'A backup you have never restored does not exist',
    body: `${flow([
      { t: '1. Dump + counts', s: '--archive --gzip --oplog', mau: '#336791' },
      { t: '2. Test restore', s: 'isolated mongod', mau: '#2f7d4f' },
      { t: '3. Encrypt', s: 'AES-256 + separate key', mau: '#e08a1e' },
      { t: '4. Offsite + alert', s: 'rclone R2 · webhook', mau: '#b85a2b' },
    ], { h: 108, fs: 21 })}
${term(`$ ./sao-luu.sh /tmp/mgo-sl/dem-1.archive.gz && cat /tmp/mgo-sl/dem-1.archive.gz.dem.json
sao lưu xong: 92K — 90506 byte, 3 collection
{"ctshop.products":60,"ctshop.orders":2000,"ctshop.customers":200}
$ ./kiem-khoi-phuc.sh /tmp/mgo-sl/dem-1.archive.gz; echo "mã thoát: $?"
khôi phục mất 0 s — 2260 document(s) restored successfully
  ok   ctshop.products        lúc sao lưu     60 — khôi phục     60
  ok   ctshop.orders          lúc sao lưu   2000 — khôi phục   2000
  ok   ctshop.customers       lúc sao lưu    200 — khôi phục    200
DÙNG ĐƯỢC: mọi collection đủ
mã thoát: 0`, { sm: true, hl: [3, 9, 10] })}
${box('Automate it in cron (02:00 nightly)', `<span style="font-size:19px">Record ${c('estimatedDocumentCount()')} in ${c('.dem.json')} → restore into a throwaway ${c('mongod')} (<code class="i" style="white-space:nowrap">--network none</code>) with <code class="i" style="white-space:nowrap">--oplogReplay</code> → encrypt &amp; upload via ${c('rclone')} → alert on a <b>non-email webhook</b>.</span>`, 'xanh')}`,
  },

  {
    t: 'Three silent failures an auto-test catches',
    body: `${bang(['Failure mode', 'What looks “normal”', 'How kiem-khoi-phuc.sh catches it'], [
      ['Truncated file (disk full / drop)', '40 KB file exists; mongorestore loaded hundreds of orders first', '<b>archive io error</b> → exit 1 + count mismatch'],
      ['Empty file (0 bytes)', 'File &amp; timestamp still created on disk', '<b>Failed: EOF</b> → exit 1'],
      ['Stale cron (<code class="i" style="white-space:nowrap">--db ctshop</code>)', 'Valid 92 KB file (90,209 B) — silently misses new DB <code class="i">ctshop_anh</code> (300 docs)', '<b>no oplog file to replay</b> → exit 1 (plus missing DB)'],
    ], { co: 18, crit: true })}
${term(`$ ./kiem-khoi-phuc.sh /tmp/mgo-sl/cut.archive.gz; echo "mã thoát: $?"
HỎNG: mongorestore lỗi — Failed: ctshop.orders: … error demultiplexing archive; archive io error
mã thoát: 1
$ ./kiem-khoi-phuc.sh /tmp/mgo-sl/rong.archive.gz; echo "mã thoát: $?"
HỎNG: mongorestore lỗi — Failed: EOF
mã thoát: 1
$ CU=1 ./sao-luu.sh /tmp/mgo-sl/cu.archive.gz && ./kiem-khoi-phuc.sh /tmp/mgo-sl/cu.archive.gz
sao lưu xong: 92K — 90209 byte, 4 collection
HỎNG: mongorestore lỗi — Failed: no oplog file to replay; make sure you run mongodump with --oplog`, { sm: true, hl: [2, 5, 9] })}
<p style="font-size:20px;margin:0">Checking “is some data there?” misses truncated archives — always verify <b>both the exit code AND every collection count</b>.</p>`,
  },

  {
    t: 'Security trap: gzip is not encryption',
    body: `${gzipVsEnc()}
${term(`$ mongodump --archive -d ctshop --quiet | grep -a -o 'kh1[0-9]*@example.com' | head -3
kh1@example.com  (… kh10@example.com, kh11@example.com)
$ mongodump --archive --gzip -d ctshop --quiet | grep -a -c 'example.com'
0
$ … | openssl enc -aes-256-cbc -pbkdf2 -salt -pass file:/tmp/mgo-sl/khoa.txt > /tmp/mgo-sl/ctshop.enc
Salted__    # 89696 bytes — decrypts back to kh1@example.com with the right key
$ openssl enc -d -aes-256-cbc -pbkdf2 -pass pass:doan-sai < ctshop.enc > /dev/null 2>&1
khoá sai ⇒ mã thoát 1`, { sm: true, hl: [2, 4, 6, 8] })}
${box('Defense in depth', `<span style="font-size:19px">Encrypt with ${c('openssl enc -aes-256-cbc -pbkdf2')}, ${c('age')}, or cloud KMS. Keep the key in a <b>secrets manager — never next to the backup</b>, restrict/log bucket access, and include key decryption in your restore test.</span>`, 'xanh')}`,
  },

  {
    t: 'Snapshots: fast backup for big data',
    body: `${bang(['Method', 'Speed at 100s GB', 'Indexes on restore', 'Best fit'], [
      ['<code class="i">mongodump</code>', 'Slow (reads via query path)', '<b>Rebuilt</b> from metadata.json', 'Small/medium DBs, logical export, selective restore'],
      ['Volume snapshot', '<b>Fast</b> (LVM / EBS / ZFS)', '<b>Already on disk</b> (fast start)', 'Large production DBs (100s GB–TB)'],
    ], { co: 19, crit: true })}
${term(`$ docker exec mgo-kp mongosh --quiet --eval 'db.fsyncLock().info'
now locked against writes, use db.fsyncUnlock() to unlock
# insertOne({ _id: 9999 }) blocks while tar copies /data/db, until fsyncUnlock():
đã chép thư mục dữ liệu: 301M
fsyncUnlock completed
real    0m4.307s
# Start fresh mongo:8.0 from the snapshot directory:
2000 đơn trong bản snapshot; đơn 9999: null`, { sm: true, hl: [2, 4, 6, 8] })}
${box('Never lock the primary in production', `Take volume snapshots on a <b>secondary</b> or a <b>hidden member</b> (Lesson 7.3) so primary writes never pause. When the journal sits on the same volume, cloud snapshots (EBS/ZFS) are consistent even without ${c('fsyncLock()')}.`, 'lam')}`,
  },

  {
    t: 'The 14:03 delete: what happened?',
    body: `${incidentTimeline()}
${term(`$ mongodump --oplog --out /tmp/sl          # "02:00" full backup: 2,000 orders (903 PAID)
sau-sao-luu: đã ghi 50 đơn (_id 2001–2050)
ctshop> db.orders.deleteMany({ status: 'PAID' })   // meant 1 test order, forgot _id!
{ acknowledged: true, deletedCount: 953 }
sau-xoa-nham: đã ghi 20 đơn (_id 2101–2120)
20 đơn PAID — khách gọi tổng đài: "đơn tôi biến mất"`, { sm: true, hl: [4, 6] })}
${box('Recovery goal', '<span style="font-size:20px">Restore all <b>953 deleted PAID orders</b> to one second before 14:03 — while keeping the <b>50 morning orders</b> and the <b>20 orders placed after the mistake</b> intact.</span>', 'xanh')}`,
  },

  {
    t: 'Point-in-time recovery (PITR) in 4 steps',
    body: `${flow([
      { t: '02:00 backup', s: '2,000 orders', mau: '#336791' },
      { t: 'Oplog', s: '50+ · 96 del · 20+', mau: '#e08a1e' },
      { t: 'Stop point', s: 'first delete ts', mau: '#c0392b' },
      { t: 'Scratch server', s: '--oplogLimit', mau: '#2f7d4f' },
      { t: 'Copy back', s: '953 missing docs', mau: '#b85a2b' },
    ], { h: 112, fs: 21 })}
${steps([
  `<b>Find the mistake in ${c('local.oplog.rs')}</b> — locate the first delete entry and record its BSON ${c('Timestamp')} (${c('ts')}).`,
  `<b>Slice the oplog</b> — dump ${c('local.oplog.rs')} from the backup’s start ${c('ts')} up to now into a separate ${c('oplog.bson')}.`,
  `<b>Restore + replay on a scratch server</b> — load the 02:00 backup, then replay with ${c('--oplogLimit <ts>')} (stops strictly <i>before</i> the delete).`,
  `<b>Copy back only what was lost</b> — export the missing documents from scratch and restore them into production; later writes stay untouched.`,
])}
${box('Golden rule', 'Never replay or run <code class="i">--drop</code> directly on production — always prove the recovered counts on an isolated <b>scratch</b> <code class="i">mongod</code> first.', 'do2')}`,
  },

  {
    t: 'PITR Steps 1 & 2: find ts and slice the oplog',
    body: `${term(`local> db.oplog.rs.find({ op:'c', 'o.applyOps.ns':'ctshop.orders', 'o.applyOps.op':'d', … }).count()
96 mục oplog cho một lệnh deleteMany
local> // First entry sorted by { $natural: 1 }:
{ ts: Timestamp({ t: 1795510730, i: 1 }),
  wall: ISODate('2026-11-24T08:58:50.088Z'),
  soThaoTac: 10, thaoTacDau: { op: 'd', ns: 'ctshop.orders', o: { _id: 25 } } }
$ # Saved cutoff timestamp (/tmp/mgo-sl/moc.txt):
1795510730:1`, { sm: true, hl: [2, 4, 8] })}
${term(`$ bsondump --quiet /tmp/sl/oplog.bson | head -1       # backup start → t:1795510726, i:1
$ mongodump -d local -c oplog.rs -q '{"ts":{"$gte":{"$timestamp":{"t":1795510726,"i":1}}}}' -o /tmp/op
2026-11-24T08:58:54.216+0000  done dumping \`local.oplog.rs\` (167 documents)
$ mkdir /tmp/opr && mv /tmp/op/local/oplog.rs.bson /tmp/opr/oplog.bson    # 125,309 bytes`, { sm: true, hl: [3] })}
${box('MongoDB 8.0 detail: batched applyOps', `A large ${c('deleteMany')} is logged as batched ${c('applyOps')} entries (${c("op: 'c'")}) of 10 deletes each — <b>96 entries</b> for 953 docs. The ${c('ts')} of the <b>first</b> entry (${c('1795510730:1')}) is our exact stopping point.`, 'lam')}`,
  },

  {
    t: 'PITR Steps 3 & 4: replay on scratch, copy back',
    body: `${term(`$ # Step 3 — on SCRATCH server (mgo-kp), never production:
$ mongorestore --oplogReplay /tmp/sl
… 2260 document(s) restored successfully. 0 document(s) failed to restore.
chỉ bản 02:00: 2000 đơn, 903 PAID
$ mongorestore --oplogReplay --oplogLimit 1795510730:1 /tmp/opr
… applied 50 oplog entries
tới ngay trước lệnh xoá: 2050 đơn, 953 PAID, sau-sao-luu 50 , sau-xoa-nham 0
$ # Step 4 — export ONLY lost PAID orders from scratch → insert into production:
$ mongodump -d ctshop -c orders -q '{"status":"PAID"}' --archive > /tmp/mgo-sl/paid.archive
$ mongorestore --archive --nsInclude ctshop.orders < /tmp/mgo-sl/paid.archive
… 953 document(s) restored successfully. 0 document(s) failed to restore.
2070 đơn, 973 PAID, sau-xoa-nham 20`, { sm: true, hl: [6, 7, 11, 12] })}
${two(
  box('How --oplogLimit works', `Applies only entries <b>strictly before</b> ${c('1795510730:1')} — replaying the 50 morning orders and stopping right before the delete.`, 'xanh'),
  box('Production recovered (< 1 min on lab)', '<b>2,070 orders</b> total · <b>973 PAID</b> (953 restored + 20 after-incident orders untouched). Rehearse before you need it.', 'lam')
)}`,
  },

  {
    t: 'Trap: the oplog window gap',
    body: `${oplogWindow()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>24h nightly backup + 5h oplog</b></p><p style="font-size:19px;margin:8px 0 0">PITR can only reach the oldest entry still in ${c('local.oplog.rs')} (~5 hours on our lab after heavy loads). That leaves a <b>19-hour blind spot</b> you cannot recover into.</p>`,
  `<p style="font-size:20px;margin:0"><b>Close the gap permanently</b></p><p style="font-size:19px;margin:8px 0 0">Size the oplog comfortably larger than your backup interval, <b>or archive the oplog continuously</b> (Atlas Continuous Backup / Percona Backup for MongoDB — like PostgreSQL 15.2 WAL archiving).</p>`,
  '✗ Unrecoverable gap', '✓ Continuous coverage'
)}`,
  },

  {
    t: 'Real incident: GitLab, 31 January 2017',
    body: `${layers([
      { t: '1. Wrong server', s: 'rm -rf on primary PostgreSQL data dir', mau: '#c0392b', ben: '~300 GB deleted before engineer stopped' },
      { t: '2. Silent backup fail', s: 'pg_dump 9.2 against Postgres 9.6', mau: '#e08a1e', ben: 'nightly dumps had been failing silently' },
      { t: '3. Broken alerts', s: 'failure emails rejected by DMARC', mau: '#b85a2b', ben: 'nobody ever saw a single alert email' },
      { t: '4. Lucky rescue', s: 'staging LVM snapshot (~6h earlier)', mau: '#336791', ben: 'only working copy — taken by pure chance' },
      { t: '5. Permanent loss', s: '~6 hours of production data gone', mau: '#c0392b', ben: '~5,000 projects · 5,000 comments · 700 users' },
    ], { bh: 56, gap: 20, fs: 20 })}
${box('Every habit in this lesson maps to this postmortem', 'Test restores automatically every night · verify exit code &amp; counts · alert through a <b>channel other than email</b> · know your real recovery point.', 'lam')}`,
  },

  {
    t: 'On the job: RPO, RTO & backup strategy',
    body: `<div class="hai" style="align-items:stretch">${box('Two numbers every client asks for', `${kw('RPO', 'Recovery Point Objective')} — max data loss allowed (e.g. “at most 5 minutes”)<div style="margin-top:8px">${kw('RTO', 'Recovery Time Objective')} — max downtime to recover (e.g. “within 1 hour”)</div>`, 'lam')}${box('First-week OJT power move', 'Ask the team: <i>“When was the last time someone restored a backup, and how long did it take?”</i> — then automate the answer with a nightly restore check.', 'xanh')}</div>
${bang(['Backup strategy', 'Typical RPO', 'Typical RTO', 'Best fit'], [
  ['Nightly <code class="i">mongodump</code>', 'Up to <b>24 hours</b>', 'Minutes–hours (rebuilds indexes)', 'Small DBs, staging, daily loss acceptable'],
  ['Dump + oplog archiving', '<b>Minutes / seconds</b>', 'Medium (restore + replay)', 'Production DBs up to tens of GB needing PITR'],
  ['Volume snapshot + oplog', '<b>Minutes / seconds</b>', '<b>Fastest</b> (indexes on disk)', 'Large DBs (100s GB–TB) with strict RTO'],
], { co: 19, crit: true })}`,
  },

  {
    t: 'Practice: break it, verify it, recover updates',
    body: `${steps([
      `<b>Corrupt 1 byte:</b> run ${c('sao-luu.sh')}, overwrite one byte (${c("printf '\\x00' | dd of=… bs=1 seek=50000 conv=notrunc")}), and run ${c('kiem-khoi-phuc.sh')}. Caught?`,
      `<b>Check databases:</b> extend ${c('kiem-khoi-phuc.sh')} so a database present at backup time but missing after restore triggers exit code 1.`,
      `<b>Bad ${c('updateMany')}:</b> repeat §6 with ${c("db.orders.updateMany({}, { $set: { status: 'CANCELLED' } })")}. What do you copy back — and what is the trap?`,
    ])}
${box('Suggested answers', `<p style="margin:0;font-size:19px"><b>1)</b> Caught (exit 1): ${c('mongorestore')} aborts on damaged BSON (<i>“document end byte found before end of document”</i>) while reading ${c('ctshop.orders')}; counts are the second line of defence.</p><p style="margin:6px 0 0;font-size:19px"><b>2)</b> Loop over ${c('db.collection')} keys in ${c('.dem.json')}, fail if ${c('getCollectionNames()')} lacks any, and compare ${c('listDatabases')} names against the count file.</p><p style="margin:6px 0 0;font-size:19px"><b>3)</b> Find first ${c('applyOps')} with ${c("op: 'u'")} on ${c('orders')}; PITR on scratch; copy ${c('status')} back — <b>without overwriting orders legitimately updated after the mistake</b> (compare post-incident oplog / ${c('updatedAt')} — Lab 10.7).</p>`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    giua: true,
    body: `<ol>
<li>“We already run a 3-node replica set — do we still need backups?” And how do you prove a backup works?</li>
<li>What does ${c('--oplog')} do, and why did ${c('mongodump --oplog --db ctshop')} fail?</li>
<li>Is a gzipped dump in S3 safe? And how do you recover from a 14:03 ${c('deleteMany')} without losing later orders?</li>
</ol>
${box('Answers', `<p style="margin:0"><b>1)</b> Yes — replicas copy human mistakes in milliseconds. Prove backups by auto-restoring nightly to a scratch server, verifying exit code &amp; counts, and alerting outside email.</p><p style="margin:6px 0 0"><b>2)</b> Captures writes during the dump so ${c('--oplogReplay')} builds one consistent snapshot; supported only on full-instance replica-set dumps.</p><p style="margin:6px 0 0"><b>3)</b> No — ${c('gzip')} is not encryption; encrypt and store the key elsewhere. For 14:03: find delete ${c('ts')} in ${c('local.oplog.rs')} → restore + ${c('--oplogLimit <ts>')} on scratch → copy back only missing docs.</p>`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `${bang(['Term', 'What it means'], [
      ['<code class="i">mongodump / mongorestore</code>', 'Logical backup &amp; restore via queries; indexes rebuilt from <code class="i">.metadata.json</code>'],
      ['<code class="i">--oplog / --oplogReplay</code>', 'Capture writes during a full dump / replay for one consistent snapshot'],
      ['<code class="i">--oplogLimit &lt;ts&gt;</code>', 'Replay only oplog entries strictly before <code class="i">ts</code> — the PITR stop point'],
      ['<b>PITR</b>', 'Point-in-time recovery: last backup + oplog replayed to a chosen second'],
      ['<code class="i">fsyncLock</code>', 'Flush &amp; block writes so a filesystem/volume snapshot is consistent'],
      ['<b>RPO / RTO</b>', 'Maximum acceptable data loss / maximum time to recover'],
    ], { co: 17, crit: true })}
<ul style="font-size:19px;gap:4px">
<li><b>Replication is not backup</b> — a backup counts only after an automated restore test passes.</li>
<li>Use ${c('--oplog')} on full dumps; ${c('--drop')} only on scratch targets; check <b>exit code and counts</b>.</li>
<li><b>Compression is not encryption</b> — encrypt archives and keep keys in a separate secrets manager.</li>
<li><b>PITR</b> = backup + oplog up to the mistake on a <b>scratch server</b>, then copy back only what was lost.</li>
</ul>
${box('Next lesson', '<b>10.2 — Monitoring &amp; inspecting the oplog window</b> · Hands-on update-recovery challenge in <b>Lab 10.7</b>.', 'lam')}`,
  },
]);
