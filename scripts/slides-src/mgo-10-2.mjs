/**
 * mgo-10-2 — MongoDB · Chapter 10 · Lesson 10.2 "Monitoring: serverStatus, mongostat, mongotop and what to alert on".
 * Source: ngu-canh/bai-web.html (MongoDB 8.0 real runs on mgo-lab, Percona mongodb_exporter 0.47).
 */
import { lamDeck, yml, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-10-2',
  code: 'MGO 10.2',
  title: 'Monitoring: serverStatus, mongostat, mongotop & alerts',
  sub: 'connections · WiredTiger cache · execution queues · oplog window · Prometheus',
};

/* SVG 1 — Everyday picture: car dashboard vs mechanic's laptop. */
const dashboardSvg = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs><marker id="mDash" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="494" height="248" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="255" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Car Dashboard = Monitoring</text>
  <!-- Gauge 1: Speed -->
  <circle cx="105" cy="116" r="46" fill="#fff" stroke="#336791" stroke-width="3"/>
  <path d="M72,138 A40,40 0 1,1 138,138" fill="none" stroke="#dbe7f3" stroke-width="7" stroke-linecap="round"/>
  <path d="M72,138 A40,40 0 0,1 118,78" fill="none" stroke="#2f7d4f" stroke-width="7" stroke-linecap="round"/>
  <line x1="105" y1="116" x2="122" y2="86" stroke="#336791" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="105" cy="116" r="5" fill="#336791"/>
  <text x="105" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">Speed</text>
  <!-- Gauge 2: Fuel -->
  <circle cx="255" cy="116" r="46" fill="#fff" stroke="#e08a1e" stroke-width="3"/>
  <path d="M222,138 A40,40 0 1,1 288,138" fill="none" stroke="#fbe9dc" stroke-width="7" stroke-linecap="round"/>
  <path d="M222,138 A40,40 0 0,1 232,84" fill="none" stroke="#c0392b" stroke-width="7" stroke-linecap="round"/>
  <line x1="255" y1="116" x2="228" y2="104" stroke="#c0392b" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="255" cy="116" r="5" fill="#c0392b"/>
  <text x="255" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">Fuel</text>
  <!-- Gauge 3: Temp -->
  <circle cx="405" cy="116" r="46" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <path d="M372,138 A40,40 0 1,1 438,138" fill="none" stroke="#e6f4ea" stroke-width="7" stroke-linecap="round"/>
  <path d="M415,77 A40,40 0 0,1 438,138" fill="none" stroke="#e08a1e" stroke-width="7" stroke-linecap="round"/>
  <line x1="405" y1="116" x2="405" y2="82" stroke="#2f7d4f" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="405" cy="116" r="5" fill="#2f7d4f"/>
  <text x="405" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">Temp</text>
  <!-- Warning lights bar -->
  <rect x="44" y="200" width="422" height="38" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="1.8"/>
  <circle cx="72" cy="219" r="7" fill="#c0392b"/><text x="88" y="225" font-size="16" font-weight="700" fill="#a52a1d">Warning light</text>
  <text x="220" y="225" font-size="16" fill="#555">· A few gauges at a glance</text>

  <!-- Arrow between -->
  <line x1="510" y1="132" x2="596" y2="132" stroke="#b85a2b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#mDash)"/>
  <text x="553" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">light on?</text>
  <text x="553" y="158" text-anchor="middle" font-size="16" fill="#666">dig deep</text>

  <!-- Right: Mechanic's laptop -->
  <rect x="608" y="8" width="494" height="248" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="855" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Mechanic's Laptop = Debugging</text>
  <rect x="655" y="58" width="400" height="128" rx="10" fill="#1e2936" stroke="#336791" stroke-width="2.5"/>
  <rect x="635" y="186" width="440" height="12" rx="5" fill="#9fb3c8"/>
  <polyline points="675,112 705,112 720,86 738,130 756,96 774,112 815,112 830,90 846,124 862,112" fill="none" stroke="#7ee787" stroke-width="3"/>
  <text x="885" y="96" font-size="16" font-weight="700" fill="#f2cc60" font-family="Menlo,monospace">60 sections</text>
  <text x="885" y="122" font-size="16" fill="#d6dde6" font-family="Menlo,monospace">serverStatus</text>
  <text x="675" y="164" font-size="16" fill="#9cdcfe" font-family="Menlo,monospace">mongostat · mongotop · $currentOp</text>
  <text x="855" y="232" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Every cylinder's pressure — read when fixing</text>
</svg>`;

/* SVG 2 — WiredTiger cache proportional bar (512 MiB on 2 GB container). */
const cacheBarSvg = () => `<svg viewBox="0 0 1110 170" width="1110" height="170" font-family="Arial">
  <text x="30" y="26" font-size="17" font-weight="800" fill="#c0392b">1.1% dirty (6.0 MB)</text>
  <line x1="36" y1="32" x2="36" y2="52" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1080" y="26" text-anchor="end" font-size="17" font-weight="800" fill="#b85a2b">95% sustained → app threads evict</text>
  <!-- Outer bar: 1050px = 512 MiB -->
  <rect x="30" y="52" width="1050" height="54" rx="10" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="2.5"/>
  <rect x="32" y="54" width="793" height="50" rx="8" fill="#336791"/>
  <rect x="32" y="54" width="14" height="50" rx="6" fill="#c0392b"/>
  <text x="430" y="87" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">75.5% used (386 / 512 MiB)</text>
  <text x="926" y="87" text-anchor="middle" font-size="18" font-weight="700" fill="#555">24.5% free</text>
  <!-- 95% eviction threshold line (drawn on top of bar) -->
  <line x1="1028" y1="34" x2="1028" y2="114" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4"/>
  <!-- 20% dirty stall line -->
  <line x1="240" y1="46" x2="240" y2="124" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="240" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">20% dirty → writes stall</text>
  <text x="720" y="144" text-anchor="middle" font-size="17" fill="#555">Default size on 2 GB container: 50% × (RAM − 1 GB) = 512 MiB</text>
</svg>`;

/* SVG 3 — Execution tickets gate inside WiredTiger. */
const ticketsSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs><marker id="mTik" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="38" width="215" height="128" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="88" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">App Threads</text>
  <text x="117" y="118" text-anchor="middle" font-size="17" fill="#555">concurrent reads</text>
  <text x="117" y="142" text-anchor="middle" font-size="17" fill="#555">&amp; writes arrive</text>
  <line x1="227" y1="102" x2="274" y2="102" stroke="#b85a2b" stroke-width="3" marker-end="url(#mTik)"/>

  <rect x="280" y="38" width="225" height="128" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="392" y="80" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Waiting Queue</text>
  <text x="392" y="112" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">queueLength: 0</text>
  <text x="392" y="142" text-anchor="middle" font-size="16" fill="#666">grows at 0 tickets</text>
  <line x1="507" y1="102" x2="554" y2="102" stroke="#b85a2b" stroke-width="3" marker-end="url(#mTik)"/>

  <rect x="560" y="14" width="275" height="176" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="697" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Execution Tickets</text>
  <rect x="580" y="62" width="235" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="697" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">read:  0 / 12 out</text>
  <rect x="580" y="118" width="235" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="697" y="146" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">write: 0 / 12 out</text>
  <line x1="837" y1="102" x2="884" y2="102" stroke="#b85a2b" stroke-width="3" marker-end="url(#mTik)"/>

  <rect x="890" y="38" width="210" height="128" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="995" y="84" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">WiredTiger</text>
  <text x="995" y="114" text-anchor="middle" font-size="17" fill="#555">storage engine</text>
  <text x="995" y="140" text-anchor="middle" font-size="16" fill="#555">(CPU · disk · locks)</text>
</svg>`;

/* SVG 4 — Oplog window timeline and the three things it bounds. */
const oplogSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <!-- Timeline bar -->
  <rect x="20" y="14" width="1070" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="8 5"/>
  <rect x="22" y="16" width="380" height="54" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="212" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Actual window: 5.13 hours</text>
  <text x="212" y="62" text-anchor="middle" font-size="16" fill="#555">03:51 → 08:58 UTC (~1 GB oplog)</text>
  <text x="745" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Target ≥ 24 hours (alert below threshold)</text>
  <text x="745" y="62" text-anchor="middle" font-size="16" fill="#555">Fix: replSetResizeOplog or set min retention hours</text>

  <!-- Three dependents -->
  <rect x="20" y="96" width="340" height="92" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="190" y="130" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Point-in-time recovery</text>
  <text x="190" y="158" text-anchor="middle" font-size="17" fill="#555">Bounds how far back PITR</text>
  <text x="190" y="179" text-anchor="middle" font-size="17" fill="#555">can replay (Lesson 10.1)</text>

  <rect x="385" y="96" width="340" height="92" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="130" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Secondary catch-up</text>
  <text x="555" y="158" text-anchor="middle" font-size="17" fill="#555">Down longer than window ⇒</text>
  <text x="555" y="179" text-anchor="middle" font-size="17" fill="#555">full initial sync required</text>

  <rect x="750" y="96" width="340" height="92" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="920" y="130" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Change streams</text>
  <text x="920" y="158" text-anchor="middle" font-size="17" fill="#555">Offline longer than window ⇒</text>
  <text x="920" y="179" text-anchor="middle" font-size="17" fill="#555">resume token invalid (10.5)</text>
</svg>`;

/* SVG 5 — Long-term monitoring architecture: exporter + Prometheus + FTDC. */
const archSvg = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <defs><marker id="mArch" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Top row -->
  <rect x="10" y="12" width="210" height="78" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="115" y="45" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">mongod :27017</text>
  <text x="115" y="72" text-anchor="middle" font-size="16" fill="#555">serverStatus · repl</text>
  <line x1="222" y1="51" x2="268" y2="51" stroke="#b85a2b" stroke-width="3" marker-end="url(#mArch)"/>

  <rect x="274" y="12" width="286" height="78" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="417" y="45" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">mongodb_exporter :9216</text>
  <text x="417" y="72" text-anchor="middle" font-size="16" fill="#555">Percona 0.47 · --collect-all</text>
  <line x1="562" y1="51" x2="608" y2="51" stroke="#b85a2b" stroke-width="3" marker-end="url(#mArch)"/>

  <rect x="614" y="12" width="212" height="78" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="720" y="45" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Prometheus</text>
  <text x="720" y="72" text-anchor="middle" font-size="16" fill="#555">scrapes every few s</text>
  <line x1="828" y1="51" x2="874" y2="51" stroke="#b85a2b" stroke-width="3" marker-end="url(#mArch)"/>

  <rect x="880" y="12" width="220" height="78" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="990" y="45" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Alerts</text>
  <text x="990" y="72" text-anchor="middle" font-size="16" fill="#555">few rules · low noise</text>

  <!-- Bottom FTDC branch -->
  <path d="M115,92 L115,148 L268,148" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#mArch)"/>
  <text x="190" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">every 1 s</text>
  <rect x="274" y="114" width="552" height="68" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="550" y="143" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">/data/db/diagnostic.data  (FTDC · 3.5 MB)</text>
  <text x="550" y="168" text-anchor="middle" font-size="16" fill="#555">Built-in 1-second flight recorder — never delete</text>

  <line x1="828" y1="148" x2="874" y2="148" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mArch)"/>
  <rect x="880" y="114" width="220" height="68" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="990" y="143" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Incident replay</text>
  <text x="990" y="168" text-anchor="middle" font-size="16" fill="#555">you or Support</text>
</svg>`;

/* SVG 6 — On-call 3-step triage workflow. */
const runbookSvg = () => `<svg viewBox="0 0 1110 260" width="1110" height="260" font-family="Arial">
  <defs><marker id="mRun" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Trigger -->
  <rect x="8" y="76" width="166" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="91" y="118" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Alert or</text>
  <text x="91" y="148" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">"DB is slow!"</text>
  <line x1="176" y1="129" x2="212" y2="129" stroke="#b85a2b" stroke-width="3" marker-end="url(#mRun)"/>

  <!-- Step 1 -->
  <rect x="218" y="14" width="260" height="232" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <path d="M218,26 Q218,14 230,14 H466 Q478,14 478,26 V58 H218 Z" fill="#336791"/>
  <text x="348" y="43" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">1 · Health snapshot</text>
  <text x="348" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">suc-khoe.js</text>
  <text x="232" y="124" font-size="17" fill="#333">• Connections &gt; 80%?</text>
  <text x="232" y="152" font-size="17" fill="#333">• Dirty cache / eviction?</text>
  <text x="232" y="180" font-size="17" fill="#333">• Tickets full / queued?</text>
  <text x="232" y="208" font-size="17" fill="#333">• Oplog window &lt; 24 h?</text>
  <line x1="480" y1="129" x2="516" y2="129" stroke="#b85a2b" stroke-width="3" marker-end="url(#mRun)"/>

  <!-- Step 2 -->
  <rect x="522" y="14" width="266" height="232" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <path d="M522,26 Q522,14 534,14 H776 Q788,14 788,26 V58 H522 Z" fill="#e08a1e"/>
  <text x="655" y="43" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">2 · Live traffic</text>
  <text x="655" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">mongostat + mongotop</text>
  <text x="536" y="124" font-size="17" fill="#333">• Ops/sec above baseline?</text>
  <text x="536" y="152" font-size="17" fill="#333">• Queued qrw growing?</text>
  <text x="536" y="180" font-size="17" fill="#333">• One hot collection?</text>
  <text x="536" y="208" font-size="17" fill="#a52a1d" font-weight="700">• Verify repl on server!</text>
  <line x1="790" y1="129" x2="826" y2="129" stroke="#b85a2b" stroke-width="3" marker-end="url(#mRun)"/>

  <!-- Step 3 -->
  <rect x="832" y="14" width="270" height="232" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <path d="M832,26 Q832,14 844,14 H1090 Q1102,14 1102,26 V58 H832 Z" fill="#2f7d4f"/>
  <text x="967" y="43" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">3 · Pinpoint culprit</text>
  <text x="967" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">$currentOp · appName</text>
  <text x="846" y="124" font-size="17" fill="#333">• Group by appName &amp; IP</text>
  <text x="846" y="152" font-size="17" fill="#333">• Spot idle pool leaks</text>
  <text x="846" y="180" font-size="17" fill="#333">• Message owner w/ stats</text>
  <text x="846" y="208" font-size="17" fill="#1f6b40" font-weight="700">• Never restart blindly</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 10 — Operations', bai: '10.2' }, [
  {
    cover: true,
    t: 'Monitoring: serverStatus,<br>mongostat, mongotop<br>&amp; what to alert on',
    sub: 'Turn thousands of MongoDB counters into a clear dashboard —<br>and alerts that wake someone only when it matters.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
  <li>The <b>four metric groups</b> in ${c('db.serverStatus()')} that answer real operational questions</li>
  <li>A <b>one-second health check</b> (${c('suc-khoe.js')}) and why the <b>oplog window</b> matters</li>
  <li>Live triage with ${c('mongostat')} &amp; ${c('mongotop')} — plus a <b>tool-vs-server trap</b> on 8.0</li>
  <li>Finding a connection leak in one query with ${c('$currentOp')} grouped by ${c('appName')}</li>
  <li>Long-term monitoring: ${c('mongodb_exporter')}, minimal <b>Prometheus alerts</b>, and <b>FTDC</b></li>
</ul>
${box('The core problem', '<i>"The database is slow"</i> is the most common sentence in operations. Without monitoring, nobody can tell whether it is true — or where to look first.', 'lam')}`,
  },

  {
    t: "Everyday picture: dashboard vs mechanic's laptop",
    body: `
${dashboardSvg()}
<p style="font-size:22px;margin:0">MongoDB exposes <b>thousands of counters</b>. Your monitoring should be the driver's dashboard; your CLI commands are the mechanic's laptop when a warning light turns on.</p>
${two(
  box('Dashboard (always on)', 'Prometheus + a few alert rules + a 1-second health script — answers four key questions continuously.', 'xanh'),
  box("Mechanic's laptop (on demand)", `${c('serverStatus')}, ${c('mongostat')}, ${c('mongotop')}, ${c('$currentOp')} — inspect deep internals when fixing.`, 'lam')
)}`,
  },

  {
    t: 'The four groups that answer real questions',
    giua: true,
    body: `
${icards([
  [
    iconSvg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', '#336791'),
    '1. Connections',
    `${c('current / available')}, ${c('totalCreated')} rate. Near the limit ⇒ apps get connection errors; rapid creation ⇒ pool not reused.`,
  ],
  [
    iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>', '#e08a1e'),
    '2. WiredTiger Cache',
    'Used %, dirty %, <b>application-thread eviction</b>. Working set larger than cache ⇒ disk latency and stalled writes.',
  ],
  [
    iconSvg('<line x1="4" y1="6" x2="14" y2="6"/><line x1="4" y1="12" x2="11" y2="12"/><line x1="4" y1="18" x2="11" y2="18"/><circle cx="17" cy="15" r="4"/><path d="M17 13v2l1.5 1"/>', '#b85a2b'),
    '3. Execution Queues',
    `Tickets ${c('out')} vs ${c('totalTickets')}, ${c('queueLength')}. Server saturated ⇒ adding app threads only lengthens the queue.`,
  ],
  [
    iconSvg('<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>', '#2f7d4f'),
    '4. Replication & Oplog',
    'Member health, replication lag, <b>oplog window</b>. Window too short ⇒ PITR, secondary catch-up, and change streams fail.',
  ],
], 2, { fs: 20 })}
${box('Four questions every alert maps back to', 'Are we running out of connections? · Is the cache too small? · Are operations queueing? · Can we still recover to a point in time?', 'lam')}`,
  },

  {
    t: 'serverStatus (1/3): connections & opcounters',
    body: `
<p style="font-size:21px;margin:0">${c('db.serverStatus()')} returns <b>60 sections</b> on MongoDB 8.0 (${c('connections')}, ${c('opcounters')}, ${c('wiredTiger')}, ${c('queues')}, ${c('repl')}, …).</p>
${runMongo(
  `const s = db.serverStatus();
printjson({ connections: s.connections, opcounters: s.opcounters });`,
  `{
  connections: {
    current: 10, available: 399, totalCreated: 3329, rejected: 0, active: 2, …
  },
  opcounters: {
    insert: Long('2639530'), query: Long('18460'), update: Long('3601'),
    delete: Long('92'), getmore: Long('848'), command: Long('7948')
  }
}`,
  { hlOut: [3, 6] }
)}
${two(
  box('Why only 409 total connections?', `Not a MongoDB limit — Docker defaults soft ${c('ulimit -n')} to <b>1024</b> (${c('mongod')} warns). Set ${c('ulimits: { nofile: 64000 }')} in production.`, 'do2'),
  box('Graph rates, not raw totals', `${c('totalCreated')} climbing fast ⇒ app is not reusing a pool (Lesson 8.1). ${c('opcounters')} are cumulative since start — always graph their <b>rate</b>.`, 'lam')
)}`,
  },

  {
    t: 'serverStatus (2/3): WiredTiger cache',
    body: `
${term(
  `maximum bytes configured               536870912
bytes currently in the cache           405213494
tracked dirty bytes in the cache       6040091
pages read into cache                  21392
pages requested from the cache         3080482
page evict attempts by application threads 1
application thread time evicting (usecs) 4`,
  { sm: true, title: 'mongosh · db.serverStatus().wiredTiger.cache', hl: [2, 3, 6, 7] }
)}
${cacheBarSvg()}
${box('The most telling metric: application-thread eviction', 'When the working set outgrows cache, <b>your queries stop to evict pages themselves</b> instead of background workers — adding direct disk latency (measured in Lesson 10.3).', 'do2')}`,
  },

  {
    t: 'serverStatus (3/3): execution tickets & queues',
    body: `
${ticketsSvg()}
${two(
  term(
    `ctshop> printjson(db.serverStatus().queues.execution)
{
  write: { out: 0, available: 12, totalTickets: 12,
    normalPriority: { queueLength: Long('0'), … } },
  read:  { out: 0, available: 12, totalTickets: 12,
    normalPriority: { queueLength: Long('0'), … } },
  monitor: { timesDecreased: Long('1'), timesIncreased: Long('0') }
}`,
    { sm: true, title: 'mongosh · queues.execution', hl: [3, 5] }
  ),
  box('When tickets run out', `<p style="margin:0;font-size:20px">${c('out')} near ${c('totalTickets')} plus a growing ${c('queueLength')} means the server is <b>saturated</b> (CPU, disk, or locks).</p><p style="margin:8px 0 0;font-size:20px">Adding more app threads will only <b>lengthen the queue</b> (Lesson 10.4).</p>`, 'do2'),
  'r64'
)}`,
  },

  {
    t: 'A one-second health check (suc-khoe.js)',
    body: `
<p style="font-size:21px;margin:0">Run one script at 2 a.m. without remembering field names — compares live counters against starting thresholds:</p>
${term(
  `$ docker exec mgo-lab mongosh --quiet /demo/suc-khoe.js
ok        kết nối đang mở                 9 / 409          (đã tạo từ lúc chạy: 3343)
ok        cache đang dùng                 75.5 %           (> 95 % kéo dài ⇒ tự dọn cache)
ok        cache bẩn (chưa ghi đĩa)        1.1 %            (> 20 % ⇒ ghi bị chặn chờ)
ok        luồng ứng dụng phải tự dọn      0.0 s            (> 1 s và tăng ⇒ cache quá nhỏ)
ok        vé thực thi đang dùng           0 / 24           (hết vé ⇒ thao tác xếp hàng)
ok        replica set                     rs0: PRIMARY
CẢNH BÁO  cửa sổ oplog                    5.1 giờ          (< 24 giờ ⇒ PITR/secondary hụt)
…         trễ TB đọc/ghi: 0.71 / 21.98 ms · assert người dùng: 9204  ⇒ 1 cảnh báo`,
  { sm: true, title: 'terminal · one-second health check (mgo-lab)', hl: [8] }
)}
${bang(
  ['Metric group', 'Measured', 'Warn when', 'Impact if ignored'],
  [
    ['Open connections', '9 / 409', '&gt; 80%', 'Apps receive connection errors'],
    ['Cache used / dirty / app evict', '75.5% / 1.1% / 0.0 s', '&gt;95% / &gt;20% / &gt;1 s', 'Writes stall; queries pay disk latency'],
    ['Execution tickets &amp; queue', '0 / 24 · queue 0', 'near full / &gt; 0', 'Storage engine saturated'],
    ['Oplog window', '5.1 hours (WARNING)', '&lt; 24 hours', 'PITR &amp; secondary catch-up fail'],
  ],
  { co: 17, crit: true, hl: [3] }
)}`,
  },

  {
    t: 'Replication & the oplog window',
    body: `
${runMongo(
  `const r = db.getReplicationInfo();
printjson({ logSizeMB: r.logSizeMB, usedMB: r.usedMB,
            timeDiffHours: r.timeDiffHours, tFirst: r.tFirst, tLast: r.tLast });`,
  `{
  logSizeMB: 997.16357421875,
  usedMB: 412.19,
  timeDiffHours: 5.13,
  tFirst: 'Tue Nov 24 2026 03:51:19 GMT+0000 (Coordinated Universal Time)',
  tLast:  'Tue Nov 24 2026 08:58:58 GMT+0000 (Coordinated Universal Time)'
}`,
  { hlOut: [4] }
)}
${oplogSvg()}`,
  },

  {
    t: 'Live triage: mongostat & mongotop under load',
    body: `
<p style="font-size:21px;margin:0">With a load generator sending <b>800 reads/sec</b> to ${c('ctshop.orders')}, these are the first two commands to run:</p>
${term(
  `insert query update delete getmore command dirty  used flushes vsize  res qrw arw net_in net_out conn set repl
    *0   798     *0     *0       0     1|0  0.0% 75.7%       0 3.89G 755M 0|0 0|0   231k    614k   17 rs0  SLV
    *0   798     *0     *0       0     4|0  0.0% 75.7%       0 3.89G 755M 0|0 0|0   232k    617k   21 rs0  SLV

                     ns    total     read    write    2026-11-24T08:59:15Z
          ctshop.orders    145ms    145ms      0ms
config.image_collection      9ms      9ms      0ms
    config.transactions      4ms      4ms      0ms`,
  { sm: true, title: 'terminal · mongostat --rowcount 4 1 & mongotop --rowcount 1 2 (time col trimmed)', hl: [2, 6] }
)}
${bang(
  ['Command / Column', 'What it answers immediately'],
  [
    ['mongostat · query / net_out', 'Ops/sec by type (~800 reads/s) and bandwidth — is the load unusual?'],
    ['mongostat · dirty / used', 'WiredTiger cache pressure right now (0.0% dirty, 75.7% used)'],
    ['mongostat · qrw / arw / conn', 'Queued &amp; active readers|writers (0|0) and open connections (17–21)'],
    ['mongotop · ns / read / write', 'Where time is spent per collection — <b>ctshop.orders</b> (145 ms) leads'],
  ],
  { co: 18, crit: true }
)}`,
  },

  {
    t: "Trap: trusting a tool's label over the server",
    body: `
${runMongo(
  `const r = db.serverStatus().repl;
'mongostat ghi "SLV", còn máy chủ nói: isWritablePrimary='
  + r.isWritablePrimary + ', trường ismaster: ' + r.ismaster`,
  `mongostat ghi "SLV", còn máy chủ nói: isWritablePrimary=true, trường ismaster: undefined`,
  { hlOut: [1] }
)}
${vsd(
  `<p style="margin:0;font-size:20px">${c('mongostat')} (Database Tools 100.x) prints <b class="do">SLV</b> (secondary) in the ${c('repl')} column for our <b>primary</b>.</p><p style="margin:8px 0 0;font-size:19px">In an incident, a teammate sees "SLV" and wastes 20 minutes debugging a failover that never happened.</p>`,
  `<p style="margin:0;font-size:20px">MongoDB 8.0 removed the legacy ${c('ismaster')} field from ${c('serverStatus')}; older tools still check it.</p><p style="margin:8px 0 0;font-size:19px">Whenever a tool and the server disagree, <b>ask the server</b>: ${c('db.hello()')} or ${c('rs.status()')}.</p>`,
  '✗ Wrong — believe the tool label',
  '✓ Right — verify with the server'
)}
${box('Same rule for exporters', 'Always verify metrics against the server before trusting an alert built on them (we will hit the exact same trap with exporter oplog timestamps on Slide 14).', 'lam')}`,
  },

  {
    t: 'On call: who is holding all the connections?',
    body: `
<p style="font-size:21px;margin:0">Connections spike from ~10 to <b class="do">162 / 409</b> (${c('totalCreated: 3560')}). Ask the server who owns them in one query:</p>
${runMongo(
  `db.aggregate([{ $currentOp: { allUsers: true, idleConnections: true } },
  { $match: { client: { $exists: true } } },
  { $group: { _id: '$appName', ketNoi: { $sum: 1 },
      tuDau: { $addToSet: { $arrayElemAt: [{ $split: ['$client', ':'] }, 0] } } } },
  { $sort: { ketNoi: -1 } }])`,
  `[
  { _id: 'bao-cao-dem',    ketNoi: 156, tuDau: [ '172.25.0.1' ] },
  { _id: 'mongosh 2.14.3', ketNoi: 5,   tuDau: [ '127.0.0.1' ] },
  { _id: null,             ketNoi: 5,   tuDau: [ '127.0.0.1' ] }
]`,
  { hl: [1], hlOut: [2] }
)}
${vsd(
  `<p style="margin:0;font-size:19px">Blindly restarting the API "to free connections" — the API isn't even the culprit, and you just caused extra downtime.</p>`,
  `<p style="margin:0;font-size:19px">${c('bao-cao-dem')} (nightly report) opens a new client (${c('minPoolSize: 50')}) per run without closing it. Always set ${c('appName')} + per-app DB user (9.2).</p>`,
  '✗ Wrong — restart the API blindly',
  '✓ Right — $currentOp grouped by appName'
)}`,
  },

  {
    t: 'Long-term monitoring: Exporter, Prometheus & FTDC',
    body: `
${archSvg()}
${two(
  term(
    `lần quét 1: 48 dòng chỉ số
lần quét 2: 6587 dòng chỉ số
mongodb_up{cluster_role="mongod"} 1
mongodb_members_health{...,member_state="PRIMARY",...} 1
mongodb_ss_connections{...,conn_type="current",...} 8
mongodb_ss_opcounters{...,legacy_op_type="query",...} 35431
$ du -sh /data/db/diagnostic.data
3.5M    /data/db/diagnostic.data`,
    { sm: true, title: 'terminal · exporter scrape & FTDC size', hl: [1, 2, 8] }
  ),
  cot(
    box('Lazy first scrape', 'Scrape 1 returned <b>48</b> lines; scrape 2 (15 s later) returned <b>6,587</b>. Never conclude a metric is missing from scrape 1.', ''),
    box('Keep diagnostic.data', 'FTDC uses only a few MB and lets you or Support reconstruct the seconds right before an outage.', 'do2')
  ),
  'r64'
)}`,
  },

  {
    t: 'What to alert on: a minimal Prometheus rule set',
    body: `
${yml(
  `- { alert: MongoDown,          expr: 'mongodb_up == 0',             for: 1m }
- { alert: MongoThanhVienKhoe, expr: 'mongodb_members_health == 0', for: 2m }
- alert: MongoKetNoiGanHet     # > 80% connections used -> app gets errors
  expr: mongodb_ss_connections{conn_type="current"} / ignoring(conn_type)
    (mongodb_ss_connections{conn_type="current"} + ignoring(conn_type)
     mongodb_ss_connections{conn_type="available"}) > 0.8
  for: 5m
- alert: MongoCacheBan         # dirty bytes > 20% -> writes about to stall
  expr: mongodb_ss_wt_cache_tracked_dirty_bytes_in_the_cache
      / mongodb_ss_wt_cache_maximum_bytes_configured > 0.2
  for: 10m`,
  { sm: true, hl: [1, 2, 3, 8] }
)}
${two(
  box('More important than any DB metric', 'Alert on the <b>application side</b> too: API <b>p99 latency</b> and <b>error rate</b> (Lesson 10.4) — those measure real user pain.', 'xanh'),
  box('Verify exporter metrics first!', `On exporter 0.47 + MongoDB 8.0, ${c('mongodb_oplog_stats_start')} and ${c('…_end')} both report "now" (diff = 0). Export ${c('getReplicationInfo().timeDiff')} yourself and alert ${c('< 86400')} for 15m.`, 'do2')
)}`,
  },

  {
    t: "Attacker's view: monitoring is also security",
    body: `
<p style="font-size:21px;margin:0">The same metrics that catch slow queries also flag <b>scanning, credential attacks, and data exfiltration</b>:</p>
${icards([
  [
    iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', '#c0392b'),
    'totalCreated spike',
    `A sudden jump in ${c('connections.totalCreated')} points to automated port scanning or brute-force connection floods.`,
  ],
  [
    iconSvg('<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="18" y1="8" x2="23" y2="13"/><line x1="23" y1="8" x2="18" y2="13"/>', '#b85a2b'),
    'Unknown appName or IP',
    `A new ${c('appName')} or unfamiliar client IP showing up in ${c('$currentOp')} is an immediate red flag.`,
  ],
  [
    iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#e08a1e'),
    'Failed authentications',
    'Repeated auth failures in server logs (Lesson 9.2) indicate password spraying or leaked credentials being tested.',
  ],
  [
    iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#336791'),
    '10× query rate at 3 a.m.',
    `An abnormal off-hours spike in the ${c('query')} opcounter rate is a classic signature of bulk data exfiltration.`,
  ],
], 2, { fs: 19 })}
${box('Real incident — the 2017 MongoDB ransom wave (Lesson 9.1)', 'Most victims discovered the attack <b>only after their data was already gone</b> — none of them had an alert on <i>"a database was dropped"</i>.', 'do2')}`,
  },

  {
    t: 'On the job: your one-page on-call runbook',
    body: `
${runbookSvg()}
${two(
  box('Record your own baseline', `Thresholds in ${c('suc-khoe.js')} are only starting points. Before your on-call week, write down what <b>normal</b> looks like on your system — plus who to escalate to.`, 'lam'),
  box('What OJT / junior engineers actually do', 'You are rarely asked to build monitoring from scratch — you are asked to <b>explain a graph in a meeting</b> or handle your first alert cleanly.', 'xanh')
)}`,
  },

  {
    t: 'Practice: replication lag check & incident note',
    body: `
${steps([
  `Add a <b>replication lag</b> check to ${c('suc-khoe.js')}: warn if any ${c('SECONDARY')} lags ${c('PRIMARY')} by &gt; 10 s (test: ${c('rs3.sh ngung-chep 27020')} + 15 s inserts).`,
  `Re-run ${c('giu-ket-noi.mjs')} and write a <b>2-line team channel update</b> with concrete numbers.`,
])}
${runMongo(
  `const st = rs.status(), p = st.members.find(m => m.stateStr === 'PRIMARY');
for (const m of st.members.filter(m => m.stateStr === 'SECONDARY')) {
  const tre = (p.optimeDate - m.optimeDate) / 1000;
  dong('trễ ' + m.name, tre + ' s', tre > 10); }`,
  `ok        trễ localhost:27019   0 s
CẢNH BÁO  trễ localhost:27020   16 s`,
  { hlOut: [2] }
)}
${box('Model incident message & SIGSTOP note', '<i>"Connections on ctshop-prod jumped ~10 → 162 at 14:20. $currentOp shows 156 idle conns from bao-cao-dem (172.x, 50-conn pool never closed). Owner asked to add client.close(); API unaffected."</i> (Also alert on unreachable members paused via <b>SIGSTOP</b>.)', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Connections suddenly doubled on production. What do you run first — and what should you <b>not</b> do?</li>
  <li>What does it mean when <b>application threads</b> are evicting WiredTiger cache pages?</li>
  <li>Why is the <b>oplog window</b> important — name the three things it bounds.</li>
</ol>
${box('Answers', `1) Run ${c('$currentOp')} with ${c('idleConnections: true')} grouped by ${c('appName')} and client IP to find the culprit; do <b>not</b> blindly restart the API. 2) Cache cannot keep up (working set &gt; cache or heavy writes) — user queries pay the price in latency. 3) Point-in-time recovery (PITR), how long a secondary can stay down and still catch up, and how long a change-stream listener can be offline.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li>Watch <b>four groups</b>: connections, WiredTiger cache, queues, and oplog window</li>
  <li>One <b>health script</b> (${c('suc-khoe.js')}) + ${c('mongostat')}, ${c('mongotop')}, and ${c('$currentOp')} by ${c('appName')} answer most "it's slow" calls</li>
  <li>When a tool and the server disagree (e.g. ${c('SLV')}), <b>believe the server</b></li>
  <li>Alert on <b>few, meaningful rules</b> + app p99 latency &amp; error rate — never delete <b>FTDC</b> (${c('diagnostic.data')})</li>
  <li>Next: <b>Lesson 10.3</b> — when the working set outgrows WiredTiger cache</li>
</ul>
${box('Key terms', '<b>serverStatus</b> · <b>WiredTiger cache &amp; dirty bytes</b> · <b>execution tickets</b> · <b>oplog window</b> · <b>appName</b> · <b>mongodb_exporter / FTDC</b>', 'lam')}`,
  },
]);
