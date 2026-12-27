/**
 * mgo-07-3 — MongoDB · Chapter 7 · Lesson 7.3 "Member types: hidden, delayed, arbiter traps, priority" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0 replica set 3 container r1/r2/r3 + arbiter r4).
 */
import { lamDeck, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, vsd, c, kw } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-07-3',
  code: 'MGO 7.3',
  title: 'Member types: hidden, delayed, arbiter traps, priority',
  sub: 'priority · votes · hidden · secondaryDelaySecs · arbiter · tags',
};

/* SVG 1 — Everyday analogy: a company's board (Slide 3). */
const boardSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <g>
    <rect x="10" y="8" width="256" height="192" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="138" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Chair-eligible</text>
    <rect x="30" y="54" width="216" height="28" rx="6" fill="#336791"/>
    <text x="138" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">priority &gt; 0 · votes: 1</text>
    <text x="138" y="114" text-anchor="middle" font-size="17" fill="#333">Holds full files</text>
    <text x="138" y="140" text-anchor="middle" font-size="17" fill="#333">Votes in elections</text>
    <text x="138" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Can become chair</text>
    <text x="138" y="190" text-anchor="middle" font-size="16" fill="#666">(normal primary/secondary)</text>
  </g>
  <g>
    <rect x="288" y="8" width="256" height="192" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="416" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Non-chair voter</text>
    <rect x="308" y="54" width="216" height="28" rx="6" fill="#2f7d4f"/>
    <text x="416" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">priority: 0 · votes: 1</text>
    <text x="416" y="114" text-anchor="middle" font-size="17" fill="#333">Holds full files</text>
    <text x="416" y="140" text-anchor="middle" font-size="17" fill="#333">Votes in elections</text>
    <text x="416" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Never becomes chair</text>
    <text x="416" y="190" text-anchor="middle" font-size="16" fill="#666">(e.g. reporting node)</text>
  </g>
  <g>
    <rect x="566" y="8" width="256" height="192" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="694" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Archivist</text>
    <rect x="586" y="54" width="216" height="28" rx="6" fill="#e08a1e"/>
    <text x="694" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">hidden · delayed · v:0</text>
    <text x="694" y="114" text-anchor="middle" font-size="17" fill="#333">Locked drawer with</text>
    <text x="694" y="140" text-anchor="middle" font-size="17" fill="#333">last week’s minutes</text>
    <text x="694" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Attends no meetings</text>
    <text x="694" y="190" text-anchor="middle" font-size="16" fill="#666">(safety net copy)</text>
  </g>
  <g>
    <rect x="844" y="8" width="256" height="192" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="972" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Outside tie-breaker</text>
    <rect x="864" y="54" width="216" height="28" rx="6" fill="#c0392b"/>
    <text x="972" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">arbiter · votes: 1</text>
    <text x="972" y="114" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Holds ZERO files</text>
    <text x="972" y="140" text-anchor="middle" font-size="17" fill="#333">Only casts a vote</text>
    <text x="972" y="166" text-anchor="middle" font-size="17" fill="#333">Sounds cheap —</text>
    <text x="972" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">until a bad day hits</text>
  </g>
  <rect x="10" y="216" width="1090" height="54" rx="10" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="555" y="249" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">If the only other file-holder falls ill, the board can still vote — but nobody can produce the documents.</text>
</svg>`;

/* SVG 2 — Hidden & delayed member architecture (Slide 6). */
const hiddenArchSvg = () => `<svg viewBox="0 0 1110 282" width="1110" height="282" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="10" y="72" width="225" height="132" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="122" y="108" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">App / Driver</text>
  <text x="122" y="138" text-anchor="middle" font-size="16" fill="#444">calls db.hello()</text>
  <text x="122" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">hosts: [r1, r2]</text>
  <text x="122" y="188" text-anchor="middle" font-size="16" fill="#666">r3 is invisible</text>

  <rect x="315" y="16" width="255" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="442" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">r1 · PRIMARY</text>
  <text x="442" y="78" text-anchor="middle" font-size="16" fill="#333">priority: 2 · votes: 1</text>
  <text x="442" y="104" text-anchor="middle" font-size="16" fill="#555">writes + oplog source</text>

  <rect x="315" y="162" width="255" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="442" y="196" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">r2 · SECONDARY</text>
  <text x="442" y="224" text-anchor="middle" font-size="16" fill="#333">priority: 1 · votes: 1</text>
  <text x="442" y="250" text-anchor="middle" font-size="16" fill="#555">copies oplog in ms</text>

  <line x1="235" y1="112" x2="310" y2="74" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <text x="266" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">R/W</text>
  <line x1="235" y1="164" x2="310" y2="206" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arB)"/>
  <text x="264" y="212" text-anchor="middle" font-size="16" fill="#336791">reads</text>

  <line x1="442" y1="122" x2="442" y2="156" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <text x="515" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">oplog (ms)</text>

  <line x1="605" y1="12" x2="605" y2="270" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 6"/>
  <text x="622" y="256" font-size="16" font-weight="700" fill="#c0392b">Hidden curtain — omitted from hello().hosts</text>

  <rect x="635" y="38" width="166" height="62" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="718" y="64" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Delay 60 s</text>
  <text x="718" y="88" text-anchor="middle" font-size="16" fill="#555">(1 h+ in prod)</text>

  <line x1="570" y1="69" x2="630" y2="69" stroke="#e08a1e" stroke-width="3" marker-end="url(#arO)"/>
  <line x1="801" y1="69" x2="844" y2="69" stroke="#e08a1e" stroke-width="3" marker-end="url(#arO)"/>

  <rect x="849" y="16" width="250" height="202" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="974" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">r3 · HIDDEN</text>
  <text x="974" y="82" text-anchor="middle" font-size="17" fill="#333">priority: 0</text>
  <text x="974" y="110" text-anchor="middle" font-size="17" fill="#333">hidden: true</text>
  <text x="974" y="138" text-anchor="middle" font-size="17" fill="#333">secondaryDelaySecs: 60</text>
  <text x="974" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">votes: 0 (recommended)</text>
  <text x="974" y="198" text-anchor="middle" font-size="16" fill="#666">backups · analytics · net</text>
</svg>`;

/* SVG 3 — Accidental delete & rescue timeline (Slide 7). */
const rescueTimelineSvg = () => `<svg viewBox="0 0 1110 274" width="1110" height="274" font-family="Arial">
  <defs><marker id="arT" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <line x1="40" y1="42" x2="1070" y2="42" stroke="#bfbfbf" stroke-width="4"/>
  <circle cx="135" cy="42" r="10" fill="#336791"/><text x="135" y="22" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">09:16:05</text>
  <circle cx="415" cy="42" r="10" fill="#c0392b"/><text x="415" y="22" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">09:17:15 (+70 s)</text>
  <circle cx="695" cy="42" r="10" fill="#e08a1e"/><text x="695" y="22" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">09:17:18 (+3 s)</text>
  <circle cx="975" cy="42" r="10" fill="#2f7d4f"/><text x="975" y="22" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Before 09:18:15</text>

  <rect x="10" y="66" width="250" height="196" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="135" y="100" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Seed data</text>
  <text x="135" y="132" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">insertMany(1000)</text>
  <text x="135" y="168" text-anchor="middle" font-size="17" fill="#333">r1: 1,000 docs</text>
  <text x="135" y="196" text-anchor="middle" font-size="17" fill="#333">r2: 1,000 docs</text>
  <text x="135" y="224" text-anchor="middle" font-size="17" fill="#555">r3: catches up +60 s</text>

  <rect x="290" y="66" width="250" height="196" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="415" y="100" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2. Mistake on r1</text>
  <text x="415" y="132" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">deleteMany(all)</text>
  <text x="415" y="168" text-anchor="middle" font-size="16" font-style="italic" fill="#555">“Thought I was</text>
  <text x="415" y="192" text-anchor="middle" font-size="16" font-style="italic" fill="#555">on staging!”</text>
  <text x="415" y="228" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">1,000 docs wiped</text>

  <rect x="570" y="66" width="250" height="196" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="695" y="100" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">3. 3 seconds later</text>
  <text x="695" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">r2: 0 docs</text>
  <text x="695" y="164" text-anchor="middle" font-size="16" fill="#555">copied mistake in ms</text>
  <text x="695" y="204" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">r3: 1,000 docs</text>
  <text x="695" y="232" text-anchor="middle" font-size="16" fill="#555">still 57 s in the past</text>

  <rect x="850" y="66" width="250" height="196" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="975" y="100" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">4. Dump &amp; restore</text>
  <text x="975" y="136" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">mongodump (r3)</text>
  <text x="975" y="166" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">mongorestore</text>
  <text x="975" y="196" text-anchor="middle" font-size="16" fill="#555">back to r1, r2</text>
  <text x="975" y="230" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1,000 docs back!</text>

  <line x1="262" y1="164" x2="286" y2="164" stroke="#b85a2b" stroke-width="3" marker-end="url(#arT)"/>
  <line x1="542" y1="164" x2="566" y2="164" stroke="#b85a2b" stroke-width="3" marker-end="url(#arT)"/>
  <line x1="822" y1="164" x2="846" y2="164" stroke="#b85a2b" stroke-width="3" marker-end="url(#arT)"/>
</svg>`;

/* SVG 4 — Voting delayed member stalls w: "majority" (Slide 9). */
const delayedVoteTrapSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs><marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="10" y="42" width="235" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="127" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">r1 · PRIMARY</text>
  <text x="127" y="106" text-anchor="middle" font-size="17" fill="#333">votes: 1 · delay: 0 s</text>
  <text x="127" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">needs 2 of 3 votes</text>

  <rect x="295" y="42" width="230" height="122" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="410" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">r2 · STOPPED ✕</text>
  <text x="410" y="106" text-anchor="middle" font-size="17" fill="#555">votes: 1</text>
  <text x="410" y="136" text-anchor="middle" font-size="16" fill="#a52a1d">cannot acknowledge</text>

  <rect x="575" y="42" width="245" height="122" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="697" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">r3 · DELAYED 60 s</text>
  <text x="697" y="106" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">votes: 1 (TRAP!)</text>
  <text x="697" y="136" text-anchor="middle" font-size="16" fill="#555">applies writes 60 s late</text>

  <rect x="870" y="42" width="230" height="122" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="985" y="74" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">w: "majority"</text>
  <text x="985" y="104" text-anchor="middle" font-size="17" fill="#333">waits for r3 →</text>
  <text x="985" y="138" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">TIMEOUT 8022 ms</text>

  <path d="M127,40 Q410,-10 692,38" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <rect x="255" y="4" width="310" height="26" rx="6" fill="#fff"/>
  <text x="410" y="23" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">must wait for r3 to reach majority (2/3)</text>
  <line x1="822" y1="103" x2="865" y2="103" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <text x="555" y="194" text-anchor="middle" font-size="17" fill="#555">Without wtimeout, every majority write blocks for a full 60 s (or 1 hour with a production delay).</text>
</svg>`;

/* SVG 5 — PSA failure: primary stays up, majority commit point stalls (Slide 12). */
const psaStallSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <rect x="15" y="10" width="285" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="157" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">r1 · PRIMARY</text>
  <text x="157" y="72" text-anchor="middle" font-size="17" fill="#333">Data: YES · votes: 1</text>
  <text x="157" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">isWritablePrimary: true</text>

  <line x1="302" y1="69" x2="412" y2="69" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="310" y="44" width="96" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="358" y="66" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">2 / 3</text>
  <text x="358" y="86" text-anchor="middle" font-size="16" fill="#1f6b40">votes</text>

  <rect x="415" y="10" width="285" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="557" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">r4 · ARBITER</text>
  <text x="557" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Data: NONE · votes: 1</text>
  <text x="557" y="102" text-anchor="middle" font-size="16" fill="#555">cannot satisfy w: "majority"</text>

  <rect x="810" y="10" width="285" height="118" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="952" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">r2 · SECONDARY ✕</text>
  <text x="952" y="72" text-anchor="middle" font-size="17" fill="#a52a1d">STOPPED / UNREACHABLE</text>
  <text x="952" y="102" text-anchor="middle" font-size="16" fill="#555">only other data copy is gone</text>

  <rect x="15" y="150" width="1080" height="118" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2"/>
  <text x="36" y="178" font-size="18" font-weight="800" fill="#b85a2b">Primary’s oplog &amp; cache timeline (while r2 is down)</text>
  <rect x="36" y="194" width="330" height="34" rx="5" fill="#d4edda" stroke="#2f7d4f" stroke-width="2"/>
  <text x="201" y="217" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">safely committed</text>
  <rect x="366" y="194" width="708" height="34" rx="5" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="720" y="217" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">uncommitted history piles up in cache → memory pressure &amp; slowdowns</text>
  <line x1="366" y1="186" x2="366" y2="236" stroke="#c0392b" stroke-width="3"/>
  <text x="366" y="256" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">lastCommittedOpTime: 1795486681 (FROZEN)</text>
  <text x="945" y="256" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">appliedOpTime: 1795486696 →</text>
</svg>`;

/* SVG 6 — Placing members across 1, 2, or 3 sites (Slide 15). */
const sitesSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <g>
    <rect x="10" y="6" width="346" height="266" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="183" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">1 site · 3 in one DC</text>
    <rect x="40" y="56" width="286" height="120" rx="10" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
    <text x="183" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#666">Data Centre A</text>
    <rect x="58" y="96" width="74" height="58" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/><text x="95" y="131" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">P</text>
    <rect x="146" y="96" width="74" height="58" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/><text x="183" y="131" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">S</text>
    <rect x="234" y="96" width="74" height="58" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/><text x="271" y="131" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">S</text>
    <text x="183" y="212" text-anchor="middle" font-size="17" fill="#1f6b40" font-weight="700">✓ Survives 1 server failure</text>
    <text x="183" y="242" text-anchor="middle" font-size="17" fill="#c0392b" font-weight="700">✗ Fails on building power cut</text>
  </g>
  <g>
    <rect x="382" y="6" width="346" height="266" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="555" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">2 sites · 2 + 1</text>
    <rect x="402" y="56" width="174" height="120" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="489" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Site A (lost ✕)</text>
    <rect x="418" y="96" width="64" height="58" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/><text x="450" y="131" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">P</text>
    <rect x="496" y="96" width="64" height="58" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/><text x="528" y="131" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">S</text>
    <rect x="592" y="56" width="116" height="120" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
    <text x="650" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Site B</text>
    <rect x="618" y="96" width="64" height="58" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/><text x="650" y="131" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">S</text>
    <text x="555" y="212" text-anchor="middle" font-size="17" fill="#555">Losing Site A leaves 1 of 3</text>
    <text x="555" y="242" text-anchor="middle" font-size="17" fill="#c0392b" font-weight="700">✗ No majority → writes STOP</text>
  </g>
  <g>
    <rect x="754" y="6" width="346" height="266" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="927" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">3 sites · 2 + 2 + 1 (5)</text>
    <rect x="770" y="56" width="108" height="120" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="824" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">A (p:2)</text>
    <rect x="780" y="92" width="40" height="58" rx="6" fill="#d4edda" stroke="#2f7d4f" stroke-width="2"/><text x="800" y="127" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">P</text>
    <rect x="828" y="92" width="40" height="58" rx="6" fill="#d4edda" stroke="#2f7d4f" stroke-width="2"/><text x="848" y="127" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">S</text>
    <rect x="888" y="56" width="108" height="120" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
    <text x="942" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Site B</text>
    <rect x="898" y="92" width="40" height="58" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/><text x="918" y="127" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">S</text>
    <rect x="946" y="92" width="40" height="58" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/><text x="966" y="127" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">S</text>
    <rect x="1006" y="56" width="80" height="120" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
    <text x="1046" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Site C</text>
    <rect x="1026" y="92" width="40" height="58" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/><text x="1046" y="127" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">S</text>
    <text x="927" y="212" text-anchor="middle" font-size="17" fill="#1f6b40" font-weight="700">✓ Any 1 site can fail (3/5 left)</text>
    <text x="927" y="242" text-anchor="middle" font-size="17" fill="#333">Primary prefers Site A by priority</text>
  </g>
</svg>`;

/* Thin-stroke icons for interview Q&A cards (Slide 17). */
const icoEyeOff = iconSvg('<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>', '#336791', 38);
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>', '#2f7d4f', 38);
const icoAlert = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b', 38);
const icoVote = iconSvg('<rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><line x1="12" y1="15" x2="12" y2="17"/>', '#b85a2b', 38);
const icoGlobe = iconSvg('<circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', '#336791', 38);

export const slides = lamDeck({ chuong: 'Chapter 7 — Replica sets and sharding', bai: '7.3' }, [
  {
    cover: true,
    t: 'Member types:<br>hidden, delayed, arbiter<br>traps &amp; priority',
    sub: 'How replica set roles solve real problems —<br>and the traps that only show up on a bad day.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>Six options: ${c('priority')}, ${c('votes')}, ${c('hidden')}, ${c('secondaryDelaySecs')}, <b>arbiter</b>, ${c('tags')}</li>
<li>Rescuing an accidental ${c('deleteMany')} with a <b>hidden, delayed</b> node</li>
<li>Why a <b>voting</b> delayed node stalls ${c('w: "majority"')} writes on failure</li>
<li>Why an <b>arbiter (PSA)</b> breaks durability while looking healthy</li>
<li>Placing voters across <b>1, 2, or 3 sites</b> so any single site can fail</li>
</ul>
${box('Real MongoDB 8.0 lab', `Every command and output in this deck ran live on the three-container replica set (${c('r1')}, ${c('r2')}, ${c('r3')}, plus arbiter ${c('r4')}) — including the rescue of 1,000 accidentally deleted customers.`, 'lam')}`,
  },

  {
    t: 'Everyday picture: a company’s board',
    body: `
${boardSvg()}
<p style="font-size:22px;margin:0">In Lessons 7.1–7.2 every member looked equal. Real replica sets mix roles — just like a board mixes chairs, non-chair voters, an archivist, and an outside tie-breaker.</p>
${two(
  box('Why mix roles?', 'Each option solves a real problem: keep the primary in the main site, isolate heavy reporting, or buy time against human error.', 'xanh'),
  box('Why study the traps?', 'Every role carries a failure mode that stays <b>completely invisible</b> while all servers are healthy — and bites on the worst day.', 'do2')
)}`,
  },

  {
    t: 'The six member options at a glance',
    body: `
${bang(
  ['Option', 'What it does', 'Typical use'],
  [
    [`${c('priority')} (0–1000)`, 'Preference in elections; <b>0 = never primary</b>', 'Keep primary in main DC; reporting nodes'],
    [`${c('votes')} (0 or 1)`, 'Counts toward elections &amp; majority writes (max 7 voters)', `More than 7 members; delayed members (${c('votes: 0')})`],
    [`${c('hidden')}`, `Omitted from ${c('hello().hosts')}: drivers never route reads; needs ${c('priority: 0')}`, 'Backups, analytics, delayed copies'],
    [`${c('secondaryDelaySecs')}`, `Applies oplog <b>N</b> seconds late; needs ${c('priority: 0')}, should be hidden &amp; ${c('votes: 0')}`, 'Short-term safety net against human error'],
    ['<b>arbiter</b>', 'Votes in elections, holds <b>no data</b>', 'Almost never a good idea (see PSA trap)'],
    [`${c('tags')}`, `Labels like ${c("{ dc: 'hn' }")} for read preference &amp; custom write concerns`, 'Read from local site; write to two sites'],
  ],
  { co: 18, crit: true }
)}
${box('Three levers to keep separate', '<b>priority</b> decides who leads · <b>votes</b> decide who counts · <b>hidden</b> decides who serves application reads.', 'lam')}`,
  },

  {
    t: 'Configuring a delayed, hidden member',
    body: `
${two(
  cot(
    runMongo(
      `const c = rs.conf();
const m = c.members.find((x) => x.host === 'r3:27017');
Object.assign(m, {
  priority: 0, hidden: true, secondaryDelaySecs: 60
});
rs.reconfig(c).ok;`,
      `1
r1:27017  priority 2  votes 1  hidden false  delay 0 s
r2:27017  priority 1  votes 1  hidden false  delay 0 s
r3:27017  priority 0  votes 1  hidden true  delay 60 s`,
      { hl: [4], hlOut: [4] }
    )
  ),
  cot(
    runMongo(
      `const h = db.hello();
({ hosts: h.hosts,
   passives: h.passives,
   hidden: h.hidden })`,
      `{
  hosts: [ 'r1:27017', 'r2:27017' ],
  passives: undefined,
  hidden: undefined
}`,
      { hlOut: [2] }
    ),
    box('Spot the hidden trap', `Notice ${c('r3')} still has <b>${c('votes: 1')}</b> right now — we will see what happens when ${c('r2')} stops.`, 'do2')
  ),
  'r64'
)}
${box('Result', `${c('r3')} vanished from ${c('db.hello().hosts')}, so no driver will ever send reads there. It stays 60 s behind on purpose (1 hour+ in production).`, 'xanh')}`,
  },

  {
    t: 'How hidden & delayed work under the hood',
    body: `
${hiddenArchSvg()}
${two(
  box('Why hidden requires priority: 0', `Drivers discover the replica set via ${c('db.hello().hosts')}. If a hidden member could win an election, clients would never see the primary they need to write to.`, 'lam'),
  box('Delay window vs oplog window', `In production, set ${c('secondaryDelaySecs')} to <b>1 hour or more</b> — and verify the primary’s oplog window is well above the delay, or the delayed node falls off the oplog.`, 'xanh')
)}`,
  },

  {
    t: 'The accidental delete: timeline of a rescue',
    body: `
${rescueTimelineSvg()}
${two(
  box('The catch: the delay window', `You only have ${c('secondaryDelaySecs')} to notice, decide, and dump. If the dump takes longer, stop it applying the delete with ${c('db.fsyncLock()')} or shut it down first.`, 'do2'),
  box('Quick safety net, not a backup', 'A normal secondary replicates mistakes in <b>milliseconds</b>. A delayed member buys short-term rescue time — real point-in-time recovery (PITR) needs backups (Lesson 10.1).', 'lam')
)}`,
  },

  {
    t: 'Accidental delete & rescue: real cluster output',
    body: `
${runMongo(
  `// 09:16:05 — seed 1,000 customers, wait 70 s, then run a bad filter!
const kq = db.khach.deleteMany({ diem: { $gte: 0 } });
// 3 s later — check secondary r2 vs delayed hidden r3`,
  `09:16:05 — đã ghi 1000 khách
09:17:15 — LỠ TAY: xoá 1000 khách (quên điều kiện)
r2 còn: 0 khách
r3 còn: 1000 khách`,
  { hl: [2], hlOut: [3, 4] }
)}
${term(
  `$ mongodump --quiet --host localhost --db ct7 --collection khach --out /tmp/cuu
-rw-r--r--. 1 root root 43890 Nov 24 02:17 khach.bson
-rw-r--r--. 1 root root   172 Nov 24 02:17 khach.metadata.json
$ mongorestore --quiet --uri "mongodb://r1:27017,r2:27017/?replicaSet=rs1" \\
    --nsInclude ct7.khach /tmp/cuu
xong
1000 khách trên primary sau khi khôi phục từ r3`,
  { sm: true, title: 'mgo-r3 · bash · mongodump & mongorestore', hl: [7] }
)}
<p style="font-size:20px;margin:0">Within the 60-second window, dumping from ${c('r3')} and restoring to ${c('r1,r2')} brought all <b>1,000</b> customers back.</p>`,
  },

  {
    t: 'Trap 1: a delayed member that still votes',
    body: `
${delayedVoteTrapSvg()}
${runMongo(
  `// Stop r2 -> only r1 (primary) and r3 (delayed 60 s, votes: 1) remain
db.don.insertOne({ _id: 'X1' },
  { writeConcern: { w: 'majority', wtimeout: 8000 } });`,
  `09:17:30 đã tắt r2 — còn r1 (primary) và r3 (trễ 60 s, có phiếu)
w:majority -> WriteConcernFailed | waiting for replication timed out | 8022 ms`,
  { hl: [3], hlOut: [2] }
)}`,
  },

  {
    t: 'Fixing the delayed voter — and the cost on 3 nodes',
    body: `
${runMongo(
  `// Restart r2 first (09:17:46), then remove r3's vote
const c = rs.conf();
c.members.find((x) => x.host === 'r3:27017').votes = 0;
rs.reconfig(c).ok;`,
  `1
r1: priority 2, votes 1, trễ 0 s
r2: priority 1, votes 1, trễ 0 s
r3: priority 0, votes 0, hidden, trễ 60 s`,
  { hl: [3], hlOut: [4] }
)}
${two(
  box('Cost on a 3-member set', `With ${c('r3.votes = 0')}, only <b>2</b> members vote — losing either stops writes. In production, a delayed copy is an <b>extra</b> member: e.g. 5 voting data nodes + 1 delayed, non-voting copy.`, ''),
  box('Trap: “priority 0” ≠ “harmless”', `A ${c('priority: 0')} or ${c('hidden')} member with ${c('votes: 1')} still changes election and majority math. Before adding any reporting or backup node, write down voter count &amp; fault tolerance before and after.`, 'do2')
)}`,
  },

  {
    t: 'Trap 2: the arbiter (PSA) & MongoDB 8.0’s guardrail',
    body: `
<p style="font-size:21px;margin:0">An ${kw('arbiter', 'votes in elections, holds no data')} looks tempting: three votes for the price of two data servers. Replace ${c('r3')} with arbiter ${c('r4')}:</p>
${runMongo(
  `rs.remove('r3:27017').ok;                        // 1
rs.addArb('r4:27017');                           // refused at first!
db.adminCommand({ setDefaultRWConcern: 1,
  defaultWriteConcern: { w: 'majority' } }).ok;  // 1 — declare explicitly
rs.addArb('r4:27017').ok;                        // now succeeds`,
  `LỖI: Reconfig attempted to install a config that would change the implicit
     default write concern. Use the setDefaultRWConcern command to set a
     cluster-wide write concern and try the reconfig again.
r1=PRIMARY r2=SECONDARY r4=ARBITER`,
  { hl: [2, 4], hlOut: [1, 4] }
)}
${box('Why MongoDB 8.0 refused at first', `Adding an arbiter makes the <b>implicit</b> default write concern fall back to ${c('w: 1')}. MongoDB 8.0 forces you to declare a cluster-wide default explicitly via ${c('setDefaultRWConcern')} before adding the arbiter.`, 'lam')}`,
  },

  {
    t: 'PSA secondary loss: “up”, yet durability is gone',
    body: `
${psaStallSvg()}
${two(
  box('w: 1 succeeds — on ONE disk only', `${c('r1 + arbiter')} hold 2 of 3 votes, so ${c('r1')} stays primary and ${c('w: 1')} returns in milliseconds. The dashboard looks green while every new write lives on a single disk.`, 'do2'),
  box('w: “majority” stalls &amp; fills cache', 'An arbiter holds no data, so it cannot acknowledge a majority write. The <b>majority commit point</b> freezes while writes keep arriving, forcing the primary to retain uncommitted history in cache.', 'lam')
)}`,
  },

  {
    t: 'PSA failure: real cluster output',
    body: `
${runMongo(
  `// Stop the only secondary (r2) at 09:18:03, then test w:1 vs w:"majority"
rs.status().members.map((x) => x.name.split(':')[0] + '=' + x.stateStr);
db.psa.insertOne({ a: 1 }, { writeConcern: { w: 1 } });
db.psa.insertOne({ a: 2 },
  { writeConcern: { w: 'majority', wtimeout: 5000 } });
// Inspect rs.status().optimes: lastCommittedOpTime vs appliedOpTime`,
  `09:18:03 đã tắt secondary duy nhất (r2)  |  0 dòng lỗi nặng trong log arbiter
r1=PRIMARY r2=(not reachable/healthy) r4=ARBITER — primary còn đa số phiếu: true
w:1 -> 25 ms
w:majority -> WriteConcernFailed | waiting for replication timed out | 5012 ms
điểm commit majority đứng yên: 1795486681 < điểm ghi mới nhất: 1795486696`,
  { hl: [3, 5], hlOut: [2, 4, 5] }
)}
${box('Read those two timestamps', `Zero fatal errors in the arbiter log and ${c('isWritablePrimary: true')} — yet ${c('lastCommittedOpTime')} (1795486681) is stuck behind ${c('appliedOpTime')} (1795486696).`, 'do2')}`,
  },

  {
    t: 'Common traps vs safe production setups',
    body: `
${vsd(
  `<ul style="font-size:20px;margin:0;gap:8px">
<li><b>Delayed member with ${c('votes: 1')}</b> — losing one ordinary secondary makes every ${c('w: "majority"')} write wait for the delay</li>
<li><b>PSA (Primary–Secondary–Arbiter)</b> to save a VM — losing the secondary freezes the commit point &amp; leaves 1 data copy</li>
<li><b>Treating a delayed node as a backup</b> — once the delay window expires, the delete is applied there too</li>
<li><b>Running an arbiter on the same host</b> as a data member — one host crash kills two votes</li>
</ul>`,
  `<ul style="font-size:20px;margin:0;gap:8px">
<li><b>Delayed node as an extra member</b>: ${c('priority: 0')}, ${c('hidden: true')}, ${c('votes: 0')}, oplog window &gt; delay</li>
<li><b>PSS (3 data-bearing members)</b> or 5 voting data nodes — survives failures with full ${c('w: "majority"')} durability</li>
<li><b>Combine</b> a delayed quick net with tested backups &amp; point-in-time recovery (Lesson 10.1)</li>
<li><b>Verify voter math</b> before every ${c('rs.reconfig()')}: voters &amp; failure tolerance before vs after</li>
</ul>`
)}
${box('Bottom line', 'An arbiter keeps a primary elected, <b>not</b> your data safe. Always prefer three data-bearing members (PSS) in production.', 'xanh')}`,
  },

  {
    t: 'Placing members across sites — and using tags',
    body: `
${sitesSvg()}
${two(
  box('Managed cloud (MongoDB Atlas)', 'Atlas spreads replica set members across different <b>availability zones</b> of a region for this exact reason — no single zone outage drops the majority.', 'lam'),
  box('Tags for locality &amp; custom durability', `Tag members (e.g. ${c("{ dc: 'hn' }")}) so read preference reads from the nearest site, and custom write concerns can require <b>a copy in two sites</b> for payments.`, 'xanh')
)}`,
  },

  {
    t: 'In the wild: GitLab (2017) & the “saved VM” arbiter',
    body: `
${two(
  box('🔎 Real incident: GitLab, 31 January 2017', `<ul style="font-size:19px;margin:6px 0 0;gap:7px">
<li>An engineer fixing replication ran a delete meant for a secondary on the <b>primary</b> instead — <b>~300 GB</b> of production data vanished in 1–2 seconds.</li>
<li>Configured backups proved unusable; recovery came from a <b>manual snapshot ~6 hours old</b>.</li>
<li><i>PostgreSQL, not MongoDB — same lesson:</i> replicas copy mistakes in milliseconds. Verify delayed copies &amp; backups before the bad day.</li>
</ul>`, 'do2'),
  box('💼 At work: “we saved a VM with an arbiter”', `<ul style="font-size:19px;margin:6px 0 0;gap:7px">
<li>A small client ran <b>PSA</b> with ${c('w: 1')}. One weekend, the secondary’s disk filled up and stopped. Dashboard still showed a primary — nobody noticed.</li>
<li>Monday: provider rebooted the primary VM. All weekend writes lived on <b>one disk</b> (lucky it survived).</li>
<li><b>Your fix:</b> upgrade to <b>PSS</b>, alert when <b>healthy data members &lt; 3</b>, and rehearse failover monthly.</li>
</ul>`, 'lam')
)}
${box('Shared lesson', 'Both stories share the same root cause: relying on a protection that <b>nobody tested before the outage</b>. Rehearse failover and restore drills on a schedule.', 'xanh')}`,
  },

  {
    t: 'What an interviewer will ask',
    body: `
${icards([
  [icoEyeOff, '“What is a hidden member for?”', `Workloads that must never receive app reads: backups, analytics, delayed copies. Omitted from ${c('hello().hosts')}; requires ${c('priority: 0')}.`],
  [icoClock, '“Protect against accidental deletes?”', `A delayed hidden member (${c('priority: 0')}, ${c('votes: 0')}) as a short-term net — plus real backups with point-in-time recovery.`],
  [icoAlert, '“Why avoid arbiters?”', `When one data node is down, ${c('w: "majority"')} fails and the commit point stalls; durability drops to one copy while looking healthy.`],
  [icoVote, '“Why must a delayed node have votes: 0?”', `Otherwise it can become part of the majority and force every ${c('w: "majority"')} write to wait for the full delay.`],
], 2, { fs: 18 })}
<div class="card" style="display:flex;gap:14px;align-items:center">
  <div style="flex:0 0 auto">${icoGlobe}</div>
  <div><div class="h">“How do you place a replica set across data centres?”</div>
  <p style="font-size:19px">Place voters so losing <b>any single site</b> still leaves a strict majority — e.g. <b>2 + 2 + 1</b> (5 voting data members) across three sites, with higher ${c('priority')} in the primary site.</p></div>
</div>`,
  },

  {
    t: 'Practice: design a resilient 3-site replica set',
    body: `
${steps([
  '<b>Three sites</b> (Hà Nội, Đà Nẵng, TP.HCM), app runs in Hà Nội: design a replica set that survives losing any one site and normally keeps the primary in Hà Nội.',
  '<b>Accidental-delete net:</b> add a 1-hour delayed copy without making any write slower.',
  '<b>PSA client:</b> refuses to pay for a 3rd data server — write the 3-sentence recommendation.',
])}
${box('Suggested answers', `<p style="margin:0 0 6px;font-size:19px"><b>1.</b> <b>5 data-bearing members</b>: Hà Nội <b>2</b> (higher ${c('priority')}), Đà Nẵng <b>2</b>, TP.HCM <b>1</b> — losing any site leaves 3/5 votes. (With only 2 sites, place the 5th vote in a 3rd cloud region.)</p>
<p style="margin:0 0 6px;font-size:19px"><b>2.</b> Add a <b>6th</b> member: ${c('priority: 0, hidden: true, secondaryDelaySecs: 3600, votes: 0')}. Verify the oplog window is well above 1 hour.</p>
<p style="margin:0;font-size:19px"><b>3.</b> Replace the arbiter with a data secondary (PSS). If budget truly forbids it, warn that losing the secondary stalls <span style="white-space:nowrap">${c('w: "majority"')}</span> and builds primary cache pressure; set an explicit default write concern and alert urgently on secondary loss.</p>`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why must a ${c('hidden')} node have ${c('priority: 0')}, and a delayed node have ${c('votes: 0')}?</li>
<li>In PSA when the secondary stops, why does ${c('w: 1')} succeed while <span style="white-space:nowrap">${c('w: "majority"')}</span> fails?</li>
<li>Why does a <b>2 + 1</b> layout across two data centres fail if the main site goes down?</li>
</ol>
${box('Answers', `<p style="margin:0 0 8px;font-size:22px"><b>1.</b> Hidden nodes are omitted from ${c('hello().hosts')} so drivers could never find them as primary; ${c('votes: 0')} keeps delayed nodes out of majority quorum.</p>
<p style="margin:0 0 8px;font-size:22px"><b>2.</b> Primary + arbiter = 2/3 votes (so ${c('w: 1')} succeeds), but an arbiter holds no data so <span style="white-space:nowrap">${c('w: "majority"')}</span> stalls.</p>
<p style="margin:0;font-size:22px"><b>3.</b> Losing the 2-node site leaves only 1 of 3 votes — no majority, so writes stop.</p>`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `
${two(
  cot(
    `<ul style="font-size:20px;gap:8px">
<li><b>priority</b> picks who leads, <b>votes</b> pick who counts, <b>hidden</b> picks who serves reads</li>
<li>A <b>delayed hidden</b> node rescues accidental deletes inside its window — real backups still needed</li>
<li>Delayed nodes must have ${c('votes: 0')}, or majority writes wait for the delay</li>
<li><b>Arbiters</b> keep a primary elected, not data safe — prefer <b>PSS</b> (3 data nodes)</li>
<li>Place voters so losing <b>any one site</b> leaves a majority (e.g. 2 + 2 + 1)</li>
</ul>`
  ),
  bang(
    ['Term', 'One-line definition'],
    [
      ['Priority', 'Election preference (0–1000); 0 = never primary'],
      ['Votes', '1 or 0; counts in elections &amp; majority writes (max 7)'],
      ['Hidden', 'Not in hello().hosts; never serves app reads; priority 0'],
      ['Delayed', 'Applies oplog secondaryDelaySecs late; hidden, p:0, v:0'],
      ['Arbiter', 'Votes without data; PSA stalls majority on secondary loss'],
      ['Commit point', 'Newest write on majority; stalling piles up primary cache'],
      ['Tags', 'Member labels for local reads &amp; multi-site write concerns'],
    ],
    { co: 16, crit: true }
  ),
  'r46'
)}
${box('Next & Practice', 'Hands-on: recover deleted docs from a delayed node and reproduce both majority-write traps on your 3-container lab — <b>cuongthai.com/courses/mongodb</b>', 'lam')}`,
  },
]);
