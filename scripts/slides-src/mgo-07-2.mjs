/**
 * mgo-07-2 — MongoDB · Chapter 7 · Lesson 7.2 "Failover for real: kill the primary, rollback and majority".
 * Source: ngu-canh/bai-web.html. Every code snippet and terminal output is copied verbatim from real runs in the lesson.
 */
import { lamDeck, js, yml, term, bang, two, cot, box, steps, icards, iconSvg, layers, flow, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-07-2',
  code: 'MGO 7.2',
  title: 'Failover for real: kill the primary, rollback and majority',
  sub: 'SIGKILL · stepDown · docker stop 137 · silent network loss · w: "majority"',
};

/* SVG 1: Everyday analogy — phone call hang-up vs elevator silence. */
const phoneAnalogy = () => `<svg viewBox="0 0 1110 266" width="1110" height="266" font-family="Arial">
  <rect x="10" y="6" width="530" height="254" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="275" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">1. They hang up  →  Crash (SIGKILL)</text>
  <rect x="42" y="60" width="146" height="58" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="96" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Your app</text>
  <rect x="362" y="60" width="146" height="58" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="435" y="96" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Primary r1</text>
  <line x1="188" y1="89" x2="362" y2="89" stroke="#336791" stroke-width="3"/>
  <circle cx="275" cy="89" r="17" fill="#c0392b"/>
  <path d="M267,81 L283,97 M283,81 L267,97" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
  <text x="275" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">dial tone / TCP reset</text>
  <text x="275" y="174" text-anchor="middle" font-size="20" font-weight="700" fill="#262626">You hear the disconnect immediately</text>
  <text x="275" y="204" text-anchor="middle" font-size="18" fill="#555">OS closes open sockets (ECONNRESET)</text>
  <text x="275" y="236" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Other side learns at once and can react</text>

  <rect x="570" y="6" width="530" height="254" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="835" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">2. Enter a lift  →  Silent network loss</text>
  <rect x="602" y="60" width="146" height="58" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="675" y="96" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Your app</text>
  <rect x="922" y="60" width="146" height="58" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="995" y="96" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Primary r1</text>
  <line x1="748" y1="89" x2="922" y2="89" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 7"/>
  <rect x="795" y="71" width="80" height="36" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="835" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">?  ?  ?</text>
  <text x="835" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">packets vanish silently</text>
  <text x="835" y="174" text-anchor="middle" font-size="20" font-weight="700" fill="#262626">No tone — only silence ("hello?...")</text>
  <text x="835" y="204" text-anchor="middle" font-size="18" fill="#555">Process is alive; zero reset, zero error</text>
  <text x="835" y="236" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">Nobody knows until a timer expires</text>
</svg>`;

/* SVG 2: Scenario A timeline — election (11s) + driver discovery (~10s) = 21s app gap. */
const failoverTimeline = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <rect x="115" y="16" width="415" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="322" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">1. Cluster election (~11 s)</text>
  <text x="322" y="76" text-anchor="middle" font-size="16" fill="#555">electionTimeout → r2 becomes PRIMARY</text>

  <rect x="540" y="16" width="430" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="755" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">2. Driver discovery (~10 s)</text>
  <text x="755" y="76" text-anchor="middle" font-size="16" fill="#555">periodic member checks find new primary r2</text>

  <line x1="60" y1="126" x2="1050" y2="126" stroke="#8a8a8a" stroke-width="4"/>
  <circle cx="115" cy="126" r="11" fill="#c0392b" stroke="#fff" stroke-width="3"/>
  <circle cx="535" cy="126" r="11" fill="#e08a1e" stroke="#fff" stroke-width="3"/>
  <circle cx="970" cy="126" r="11" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>

  <text x="115" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">8.9 s · SIGKILL r1</text>
  <text x="535" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">~20 s · r2 elected</text>
  <text x="970" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">29.8 s · writes resume</text>

  <rect x="115" y="176" width="855" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="542" y="202" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Application write gap: 20,944 ms (~21 s) — one insert waited 20,943 ms</text>
  <text x="542" y="225" text-anchor="middle" font-size="16" fill="#555">Across runs of this lab, gap ranged from ~10 s to ~21 s while pools filled</text>
</svg>`;

/* SVG 4: Scenario D — mongod 15s quiesce vs Docker 10s grace period (exit 137). */
const quiesceBar = () => `<svg viewBox="0 0 1110 164" width="1110" height="164" font-family="Arial">
  <line x1="190" y1="6" x2="190" y2="158" stroke="#bfbfbf" stroke-width="2"/>
  <line x1="457" y1="6" x2="457" y2="158" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <line x1="590" y1="6" x2="590" y2="158" stroke="#336791" stroke-width="2" stroke-dasharray="4 4"/>

  <text x="12" y="36" font-size="19" font-weight="800" fill="#245077">mongod 5.0+</text>
  <rect x="190" y="10" width="400" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="390" y="35" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">quiesce period: up to 15 s (drain ops)</text>

  <text x="12" y="88" font-size="19" font-weight="800" fill="#a52a1d">Docker default</text>
  <rect x="190" y="62" width="267" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="323" y="87" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">grace: 10 s</text>
  <text x="472" y="87" font-size="18" font-weight="800" fill="#c0392b">← SIGKILL! Exit 137 (128+9) → crash recovery</text>

  <text x="12" y="140" font-size="19" font-weight="800" fill="#1f6b40">Grace ≥ 20–30 s</text>
  <rect x="190" y="114" width="800" height="38" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="590" y="139" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">stop_grace_period: 30s  →  quiesce finishes cleanly (exit 0)</text>
</svg>`;

/* SVG 5: Scenarios E, F, G latency comparison waterfall. */
const timeoutBars = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <text x="270" y="20" text-anchor="middle" font-size="16" fill="#777">0 s</text>
  <text x="470" y="20" text-anchor="middle" font-size="16" fill="#777">10 s</text>
  <text x="670" y="20" text-anchor="middle" font-size="16" fill="#777">20 s</text>
  <text x="870" y="20" text-anchor="middle" font-size="16" fill="#777">30 s</text>
  <line x1="270" y1="28" x2="270" y2="234" stroke="#bfbfbf" stroke-width="2"/>
  <line x1="470" y1="28" x2="470" y2="234" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="670" y1="28" x2="670" y2="234" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="870" y1="28" x2="870" y2="234" stroke="#e5e5e5" stroke-width="1.5"/>

  <text x="10" y="60" font-size="19" font-weight="800" fill="#a52a1d">E. Defaults</text>
  <text x="10" y="82" font-size="16" fill="#666">socket=0 · connect=30s</text>
  <rect x="270" y="38" width="640" height="46" rx="8" fill="#c0392b"/>
  <text x="590" y="67" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">open socket hangs until monitoring marks r1 unreachable</text>
  <text x="926" y="68" font-size="20" font-weight="800" fill="#c0392b">32.0 s</text>

  <text x="10" y="130" font-size="19" font-weight="800" fill="#b85a2b">F. socket=3000</text>
  <text x="10" y="152" font-size="16" fill="#666">connect still 30 s!</text>
  <rect x="270" y="108" width="60" height="46" rx="6" fill="#e08a1e"/>
  <text x="300" y="137" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">3 s</text>
  <rect x="332" y="108" width="602" height="46" rx="8" fill="#c0392b"/>
  <text x="633" y="137" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">retry opens new TCP conn → waits connectTimeoutMS (30 s)</text>
  <text x="948" y="138" font-size="20" font-weight="800" fill="#c0392b">33.2 s!</text>

  <text x="10" y="200" font-size="19" font-weight="800" fill="#1f6b40">G. Both = 3000</text>
  <text x="10" y="222" font-size="16" fill="#666">socket=3s · connect=3s</text>
  <rect x="270" y="178" width="200" height="46" rx="6" fill="#e08a1e"/>
  <text x="370" y="207" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">election (~10 s)</text>
  <rect x="472" y="178" width="228" height="46" rx="8" fill="#336791"/>
  <text x="586" y="207" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">driver discovery</text>
  <text x="716" y="208" font-size="20" font-weight="800" fill="#1f6b40">21.5 s (bounded)</text>
</svg>`;

/* SVG 6: Rollback vs Majority under a network partition. */
const rollbackSplit = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <rect x="16" y="14" width="372" height="236" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="202" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Isolated minority: r1</text>
  <text x="202" y="76" text-anchor="middle" font-size="17" fill="#555">still thinks it is PRIMARY for ~10 s</text>
  <rect x="34" y="96" width="336" height="54" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="202" y="129" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">w: "majority" → cannot ack (safe)</text>
  <rect x="34" y="164" width="336" height="66" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="202" y="192" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">w: 1 → accepts &amp; acks writes!</text>
  <text x="202" y="217" text-anchor="middle" font-size="16" fill="#555">rolled back when r1 rejoins cluster</text>

  <line x1="444" y1="12" x2="444" y2="252" stroke="#c0392b" stroke-width="4" stroke-dasharray="10 8"/>
  <rect x="394" y="108" width="100" height="44" rx="8" fill="#c0392b"/>
  <text x="444" y="136" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">NET CUT</text>

  <rect x="506" y="14" width="588" height="236" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="800" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">New majority: r2 + r3 (2 of 3)</text>
  <rect x="536" y="72" width="224" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="648" y="103" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">r3 · NEW PRIMARY</text>
  <text x="648" y="128" text-anchor="middle" font-size="16" fill="#555">has all majority writes</text>
  <rect x="840" y="72" width="224" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="952" y="103" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">r2 · SECONDARY</text>
  <text x="952" y="128" text-anchor="middle" font-size="16" fill="#555">replicates from r3</text>
  <line x1="762" y1="108" x2="834" y2="108" stroke="#2f7d4f" stroke-width="3"/>
  <path d="M824,100 L838,108 L824,116 z" fill="#2f7d4f"/>
  <text x="800" y="186" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Never receives r1’s un-replicated w: 1 writes</text>
  <text x="800" y="218" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Majority-acked writes are on r2/r3 → never rolled back</text>
</svg>`;

const icBolt = iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#c0392b');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');
const icShield = iconSvg('<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icChart = iconSvg('<path d="M4 19h16M7 16V9M12 16V5M17 16v-4"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 7 — Replica sets and sharding', bai: '7.2' }, [
  {
    cover: true,
    t: 'Failover for real:<br>kill the primary,<br>rollback &amp; majority',
    sub: 'What your application actually experiences across 7 chaos runs —<br>from a polite step-down to a cable silently pulled.',
  },

  {
    t: 'What you will get from this lesson',
    body: `<p style="font-size:22px;margin:0">Live Node.js order writer vs 3-node replica set — primary removed <b>7 ways (A–G)</b>:</p>
${icards([
      [icBolt, 'Crash vs silent loss', 'Why a killed process alerts your app at once while a pulled network cable leaves requests hanging.'],
      [icChart, '7 real chaos runs (A–G)', 'Measured gaps from <b>40 ms</b> (step-down) to <b>33 s</b> (silent loss) on a live 3-node replica set.'],
      [icClock, 'Hidden timeout traps', 'Why <b>exit code 137</b> happens on <code class="i">docker stop</code> and why <code class="i">socketTimeoutMS</code> alone fails.'],
      [icShield, 'Majority &amp; rehearsal', 'Why <code class="i">w: "majority"</code> lost 0 orders and how to run a staging failover rehearsal before launch.'],
    ], 2, { fs: 20 })}
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;font-size:17px;font-weight:700;text-align:center">
  <div style="background:#fdf0ee;border:1.5px solid #e3a59c;color:#a52a1d;border-radius:8px;padding:8px">A–B · SIGKILL (10–21 s)</div>
  <div style="background:#f1f9f4;border:1.5px solid #9fd0b2;color:#1f6b40;border-radius:8px;padding:8px">C · stepDown (47 ms)</div>
  <div style="background:#fff7ef;border:1.5px solid #e3c9ae;color:#9a4a12;border-radius:8px;padding:8px">D · docker stop (137)</div>
  <div style="background:#eef4fa;border:1.5px solid #c9dbec;color:#245077;border-radius:8px;padding:8px">E–G · Net cut (21–33 s)</div>
</div>
${box('Why “failover takes ~10 seconds” is not enough', 'That describes the <b>cluster</b>. What matters to users is what <b>your application</b> sees: a 21 s pause, a 32 s hang, or a network error whose outcome is unknown.', 'lam')}`,
  },

  {
    t: 'Everyday picture: a phone call that drops',
    body: `${phoneAnalogy()}
<p style="font-size:22px;margin:0">Software fails in the exact same two ways. Most production surprises come from the <b>second</b> one, because default network timeouts are very long.</p>
${two(
  box('Fast detection (crash)', 'Process dies → kernel resets sockets → driver hears <code class="i">ECONNRESET</code> right away.', 'lam'),
  box('Slow detection (network loss)', 'Cable unplugged → packets vanish → driver waits until a socket or connect timer expires.', 'do2'),
)}`,
  },

  {
    t: 'The application under test',
    body: `${js(`// _demo/node/ghi-lien-tuc.mjs (core)
const client = new MongoClient(URI, { retryWrites, writeConcern: { w } });
client.on('topologyDescriptionChanged', (ev) => {
  const p = [...ev.newDescription.servers.values()]
    .find((sv) => sv.type === 'RSPrimary')?.address ?? 'KHÔNG CÓ';
  if (p !== primary) { console.log(\`\${s()}s driver thấy primary: \${p}\`); primary = p; }
});
while (Date.now() - t0 < GIAY * 1000) {
  const id = \`\${NHAN}-\${++i}\`;
  try { await don.insertOne({ _id: id, i, luc: new Date() }); ok.push(id); }
  catch (e) { loi.push(id); /* print the first error of each outage */ }
  await new Promise((r) => setTimeout(r, NGHI));
}`, { sm: true, hl: [2, 3, 10] })}
${two(
  term(`$ cd rs && bash hon-loan.sh on-dinh
09:23:57 cụm ổn định: r1 là primary`, { sm: true, title: 'terminal · chaos lab setup' }),
  box('How the lab measures truth', 'Runs inside the Compose network (Lesson 7.1), inserts continuously while <code class="i">hon-loan.sh</code> breaks the cluster, then reconciles <b>ok but LOST</b> vs <b>error but WRITTEN</b>.', 'lam'),
  'r46',
)}`,
  },

  {
    t: 'Scenario A: kill the primary (SIGKILL), defaults',
    body: `${term(`$ sleep 9; bash hon-loan.sh giet; bash hon-loan.sh cho-primary; sleep 10; bash hon-loan.sh bat r1
09:24:06 đã GIẾT r1
09:24:17 primary: r2 (chờ 11 s)
09:24:27 đã BẬT LẠI r1
09:23:57   0.1s bắt đầu: retryWrites=true w=majority trong 50s
09:24:06   8.9s driver thấy primary: KHÔNG CÓ
09:24:27  29.8s driver thấy primary: r2:27017
09:24:27  29.8s ghi được lại (lệnh này chờ 20943 ms)
09:24:47  50.0s hết giờ. Gửi 4696 đơn: báo thành công 4696, báo lỗi 0 {}
khoảng lâu nhất không ghi được: 20944 ms (từ giây 8.9); một lệnh chờ lâu nhất 20943 ms
đối chiếu: báo thành công mà MẤT = 0; báo lỗi mà thật ra ĐÃ GHI = 0`, { sm: true, hl: [3, 8, 10], title: 'Scenario A · retryWrites=true · w=majority' })}
${two(
  box('Cluster vs application', 'Cluster elected <code class="i">r2</code> in <b>11 s</b> (<code class="i">r2=PRIMARY</code>, <code class="i">r1/r3=SECONDARY</code>, <code class="i">electionTimeout</code>). App paused <b>20,944 ms (~21 s)</b>.', ''),
  box('Zero errors reached the app', '<code class="i">retryWrites=true</code> (default) retried the interrupted insert once on <code class="i">r2</code> — the caller simply waited 21 s.', 'xanh'),
)}`,
  },

  {
    t: 'Why 11 s election became a 21 s app gap',
    body: `${failoverTimeline()}
${two(
  box('Trap — “10 s failover, 30 s timeout — we’re fine”', 'The app’s gap is <b>election + driver discovery</b> (10–21&nbsp;s in this lab). Requests pile up, connection pools fill, and an upstream load balancer may start its own retries. <b>Measure your own stack.</b>', 'do2'),
  box('Second switch: priorityTakeover', 'When <code class="i">r1</code> restarts, it joins as <code class="i">SECONDARY</code>. Once caught up, its higher priority (<b>2</b>) triggers <code class="i">priorityTakeover</code> — a brief second primary switch back to <code class="i">r1</code>.', 'lam'),
)}`,
  },

  {
    t: 'Scenario B: SIGKILL with retryWrites turned off',
    body: `${term(`09:25:04 đã GIẾT r1
09:24:55   0.0s bắt đầu: retryWrites=false w=majority trong 30s
09:25:03   8.8s driver thấy primary: KHÔNG CÓ
09:25:03   8.8s LỖI MongoNetworkError: read ECONNRESET (sau 15 ms)
09:25:14  19.6s driver thấy primary: r3:27017
09:25:14  19.6s ghi được lại (lệnh này chờ 10809 ms)
09:25:25  30.0s hết giờ. Gửi 1642 đơn: báo thành công 1641, báo lỗi 1 {"MongoNetworkError":1}
khoảng lâu nhất không ghi được: 10826 ms (từ giây 8.8); một lệnh chờ lâu nhất 10809 ms
đối chiếu: báo thành công mà MẤT = 0; báo lỗi mà thật ra ĐÃ GHI = 0`, { sm: true, hl: [4, 7], title: 'Scenario B · RETRY=0 · w=majority' })}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Treat ECONNRESET as “not written”</b></p><p style="font-size:18px;margin:6px 0 0">Retrying with a <b>new</b> ${c('_id')} can create a duplicate order; telling the user “failed” may be a lie. Even with ${c('retryWrites=true')}, another run errored yet wrote the order.</p>`,
  `<p style="font-size:19px;margin:0"><b>Network error = unknown outcome</b></p><p style="font-size:18px;margin:6px 0 0">The insert may or may not have landed before the socket broke. Retry idempotently with the <b>same</b> unique key — ${c('E11000')} proves the first attempt succeeded (Lab 7.6).</p>`,
)}`,
  },

  {
    t: 'Scenario C: planned step-down (rs.stepDown)',
    body: `${term(`$ sleep 9; bash hon-loan.sh nhuong
09:25:55 r1 đã NHƯỜNG chức primary
09:25:46   0.1s bắt đầu: retryWrites=true w=majority trong 20s
09:25:55   9.0s driver thấy primary: KHÔNG CÓ
09:25:55   9.0s driver thấy primary: r2:27017
09:26:06  20.0s hết giờ. Gửi 643 đơn: báo thành công 643, báo lỗi 0 {}
khoảng lâu nhất không ghi được: 47 ms (từ giây 9.0); một lệnh chờ lâu nhất 27 ms
đối chiếu: báo thành công mà MẤT = 0; báo lỗi mà thật ra ĐÃ GHI = 0`, { sm: true, hl: [5, 7], title: 'Scenario C · cooperative step-down' })}
${flow([
  { t: '1. stepDown()', s: 'primary picks moment', mau: '#336791' },
  { t: '2. Catch up', s: 'electable secondary', mau: '#e08a1e' },
  { t: '3. Notify app', s: 'replies "not primary"', mau: '#b85a2b' },
  { t: '4. Re-route', s: 'writes resume (~47 ms)', mau: '#2f7d4f' },
], { w: 1110, h: 132, fs: 21 })}
${box('Rule for every planned operation', 'Patching, resizing, or rolling upgrades (Lesson 10.6): <b>always begin with <code class="i">rs.stepDown()</code></b> — tens of milliseconds instead of 10–21 seconds.', 'xanh')}`,
  },

  {
    t: 'Scenario D: docker stop (SIGTERM) & exit 137',
    body: `${term(`09:26:29 đã TẮT r2 (docker stop mất 10 s, mã thoát 137)
09:26:10   0.0s driver thấy primary: r2:27017
09:26:19   8.9s driver thấy primary: KHÔNG CÓ
09:26:19   8.9s driver thấy primary: r3:27017
09:26:35  25.0s hết giờ. Gửi 1059 đơn: báo thành công 1059, báo lỗi 0 {}
khoảng lâu nhất không ghi được: 40 ms (từ giây 19.1); một lệnh chờ lâu nhất 20 ms`, { sm: true, hl: [1, 6], title: 'Scenario D · docker stop r2' })}
${quiesceBar()}
${box('The hidden trap & the fix', 'App paused only <b>40 ms</b> (<code class="i">SIGTERM</code> triggers step-down), but Docker killed <code class="i">mongod</code> at 10 s (<b>exit 137</b>) during its 15 s quiesce period. Set Compose <code class="i">stop_grace_period: 30s</code>, <code class="i">docker stop -t 30</code>, or K8s <code class="i">terminationGracePeriodSeconds</code>.', 'xanh')}`,
  },

  {
    t: 'Scenario E: silent network loss, default settings',
    body: `<p style="font-size:21px;margin:0">Unplugging <b>r1</b> from every network leaves its process alive — packets vanish with no reset and no error.</p>
${two(
  term(`09:27:16 đã RÚT r1 khỏi MỌI mạng
r1 thấy: r1=PRIMARY r2=MẤT LIÊN LẠC r3=MẤT LIÊN LẠC
r2 thấy: r1=PRIMARY r2=SECONDARY r3=SECONDARY
r3 thấy: r1=PRIMARY r2=SECONDARY r3=SECONDARY
r1 thấy: r1=SECONDARY r2=MẤT LIÊN LẠC r3=MẤT LIÊN LẠC
r2 thấy: r1=MẤT LIÊN LẠC r2=SECONDARY r3=PRIMARY
r3 thấy: r1=MẤT LIÊN LẠC r2=SECONDARY r3=PRIMARY`, { sm: true, hl: [5, 6], title: 'Cluster view (+3 s top · +15 s bottom)' }),
  term(`09:27:07   0.1s driver thấy primary: r1:27017
09:27:07   0.1s bắt đầu: retryWrites=true w=majority…
09:27:26  19.0s driver thấy primary: r3:27017
09:27:48  40.6s ghi được lại (lệnh này chờ 32017 ms)
09:27:52  45.0s hết giờ. Gửi 539 đơn: thành công 539…
khoảng lâu nhất không ghi được: 32037 ms (từ giây 8.5)
đối chiếu: MẤT = 0; báo lỗi mà thật ra ĐÃ GHI = 0`, { sm: true, hl: [4, 6], title: 'App view · defaults (socketTimeoutMS=0)' }),
)}
${two(
  box('Inside the cluster: by the book', 'After ~10 s without a majority, <code class="i">r1</code> stepped down to <code class="i">SECONDARY</code> on its own; <code class="i">r2</code> and <code class="i">r3</code> elected <code class="i">r3</code>.', 'xanh'),
  box('Inside the app: 32-second hang', 'An in-flight insert sat on a silent socket to <code class="i">r1</code> (default <code class="i">socketTimeoutMS=0</code>, unlimited) until monitoring marked <code class="i">r1</code> unreachable and retried on <code class="i">r3</code>.', 'do2'),
)}`,
  },

  {
    t: 'Scenarios F & G: two timeouts, the long one wins',
    body: `${timeoutBars()}
${bang(
  ['Run', 'Driver URI options', 'Longest gap', 'Why it took that long'],
  [
    ['<b>E</b>', 'defaults (<code class="i">socket=0</code>, <code class="i">connect=30000</code>)', '<span class="do">32,037 ms</span>', 'Open socket waited until driver monitoring dropped <code class="i">r1</code>'],
    ['<b>F</b>', '<code class="i">socketTimeoutMS=3000</code> only', '<span class="do">33,233 ms</span>', 'Timed out in 3 s, then retry hit <b>30 s</b> <code class="i">connectTimeoutMS</code>!'],
    ['<b>G</b>', '<code class="i">socketTimeoutMS=3000&amp;connectTimeoutMS=3000</code>', '<span class="xanh">21,472 ms</span>', 'Both capped at 3 s — only election (~10 s) + discovery remain'],
  ],
  { crit: true, co: 18, hl: [1] },
)}`,
  },

  {
    t: 'Scenario G real run & the timeoutMS trap',
    body: `<p style="font-size:21px;margin:0">Setting <b>both</b> timeouts to 3 s drops the silent-loss gap from 33.2 s to <b>21.5 s</b> — the election + discovery floor.</p>
${term(`$ …replicaSet=rs1&socketTimeoutMS=3000&connectTimeoutMS=3000
09:29:41 đã RÚT r1 khỏi MỌI mạng
09:29:45  13.5s driver thấy primary: KHÔNG CÓ
09:30:02  30.1s driver thấy primary: r3:27017
09:30:02  30.1s ghi được lại (lệnh này chờ 21452 ms)
09:30:17  45.0s hết giờ. Gửi 991 đơn: báo thành công 991, báo lỗi 0 {}
khoảng lâu nhất không ghi được: 21472 ms (từ giây 8.6); một lệnh chờ lâu nhất 21452 ms
đối chiếu: báo thành công mà MẤT = 0; báo lỗi mà thật ra ĐÃ GHI = 0`, { sm: true, hl: [5, 7], title: 'Scenario G · both timeouts set to 3000 ms' })}
${two(
  box('You cannot make it 0 — bound &amp; handle it', 'Set an <b>application deadline</b> (e.g. 10–15 s). If still pending, return <b>HTTP 503</b> (“we are confirming your order”) and let the client poll by order ID.', 'xanh'),
  box('Trap — timeoutMS in the URI', 'Docs describe a unified <code class="i">timeoutMS</code> option, but Node.js driver <b>7.9.1</b> warned it <i>“has no effect and will be removed in a future release”</i> — test by pulling the cable!', 'do2'),
)}`,
  },

  {
    t: 'What about rollback? w: "majority" vs w: 1',
    body: `${rollbackSplit()}
${two(
  box('Zero lost orders across all 7 runs', 'Every run (A–G) used <code class="i">w: "majority"</code> (the default) — once acknowledged by a majority, a write is <b>never rolled back</b>. Lesson 6.3 showed <code class="i">w: 1</code> rollback with 4 docs; Lab 7.6 scales it to hundreds.', 'xanh'),
  box('Real-world reminder: GitHub 2018', 'A <b>43-second</b> network partition triggered a split-brain failover and a full day of degraded service (cross-link: Distributed Systems 3.2). Network cuts are never harmless.', 'do2'),
)}`,
  },

  {
    t: 'All four failure modes at a glance',
    body: `${bang(
  ['How primary disappears', 'App sees (this lab)', 'What to set'],
  [
    ['<code class="i">rs.stepDown()</code>', '<span class="xanh">tens of ms</span> (47 ms)', 'Always step down before planned maintenance'],
    ['<code class="i">docker stop</code> (SIGTERM)', 'tens of ms (40 ms), <b>killed at 10 s (137)</b>', 'Container grace period <b>≥ 20–30 s</b>'],
    ['Crash (<code class="i">SIGKILL</code>)', '<b>~10–21 s</b>; maybe a network error with unknown outcome', '<code class="i">retryWrites=true</code>, idempotent writes (same key)'],
    ['Silent network loss', '<span class="do">~32 s</span> with defaults (<b>~21 s</b> tuned)', '<code class="i">socketTimeoutMS</code> + <code class="i">connectTimeoutMS</code> + app deadline'],
  ],
  { crit: true, co: 20 },
)}
${two(
  box('Key takeaway #1', '<b>Planned</b> failover is measured in milliseconds; <b>unplanned</b> failover is measured in tens of seconds.', 'lam'),
  box('Key takeaway #2', 'Default driver settings optimize for not breaking slow queries — <b>not</b> for surviving a silent cable pull.', ''),
)}`,
  },

  {
    t: 'Checklist: hardening an order API',
    body: `${layers([
  { t: '1. Driver URI', s: 'retryWrites=true · w=majority', mau: '#336791', ben: 'socketTimeoutMS + connectTimeoutMS (few s)' },
  { t: '2. Idempotent API', s: 'client-supplied unique key', mau: '#2f7d4f', ben: 'retry same key; E11000 = already saved' },
  { t: '3. App deadline', s: 'cap wait at 10–15 s', mau: '#e08a1e', ben: 'HTTP 503 + poll status (never "failed")' },
  { t: '4. Operations', s: 'rs.stepDown() + grace 30 s', mau: '#b85a2b', ben: 'ms handover, exit 0, no crash recovery' },
], { w: 1110, bh: 62, gap: 28, fs: 21, mui: ['prevents duplicates', 'bounds hanging requests', 'keeps maintenance clean'] })}
${box('Separate long reports from OLTP', 'Keep <code class="i">socketTimeoutMS</code> above your slowest valid OLTP query (give heavy analytics/reports their own client), and keep <code class="i">serverSelectionTimeoutMS</code> below your API gateway’s HTTP timeout.', 'lam')}`,
  },

  {
    t: 'At work: the failover rehearsal',
    body: `${two(
  cot(
    '<p style="font-size:21px;margin:0;font-weight:700;color:#245077">Run this in staging under real load before launch:</p>',
    steps([
      'Start a continuous write script against staging',
      'Trigger <b>step-down</b>, <b>SIGKILL</b>, and <b>network cut</b> — one at a time',
      'Measure longest request &amp; client error count per scenario',
      'Reconcile database: <b>lost = 0</b> and <b>duplicated = 0</b>',
    ]),
  ),
  icards([
    [icChart, 'The deliverable', 'A short table: scenario · longest request · errors returned · lost/duplicate orders (<b>must be 0</b>).'],
    [icShield, 'High-impact OJT task', 'Volunteer to write this script — small effort, visible value. Catches bad URIs (7.1), missing timeouts, and non-idempotent endpoints before users do.'],
  ], 1, { fs: 19 }),
)}
${box('Why teams skip it — and regret it', 'Failover bugs live in connection strings, driver timeouts, and non-idempotent handlers — none of which ever show up in unit tests.', '')}`,
  },

  {
    t: 'What interviewers will ask',
    body: `${bang(
  ['Interview question', 'Strong, lab-backed answer'],
  [
    ['How long is MongoDB failover from the app?', 'Election (~10 s) <b>+ driver discovery</b>. Measured 10–21 s for crash, tens of ms for step-down.'],
    ['What do retryable writes do — and not do?', 'Retry a single write <b>once</b> after network error or step-down (server deduplicates). Don’t help if retry fails, don’t make <code class="i">w: 1</code> safe.'],
    ['A write failed with a network error. Written?', '<b>Unknown.</b> Retry idempotently with the same unique key (<code class="i">E11000</code> = already written).'],
    ['Why can a request hang 30+ s on failover?', 'Silent network loss + unlimited <code class="i">socketTimeoutMS</code> + 30 s <code class="i">connectTimeoutMS</code>. Set both + app deadline.'],
    ['How to restart a primary with zero errors?', '<code class="i">rs.stepDown()</code> first, plus a container stop grace period <b>&gt; 15 s</b> (e.g. 30 s).'],
  ],
  { crit: true, co: 18 },
)}
${box('How to stand out', 'Quote concrete measurements (47 ms step-down vs 10–21 s crash vs 32 s silent loss) instead of repeating “about 10 seconds”.', 'lam')}`,
  },

  {
    t: 'Exercise: diagnose & harden an order API',
    body: `<ol style="font-size:19.5px;gap:6px">
<li>From the outputs, explain why killing the primary costs <b>seconds</b> while stepping down costs <b>milliseconds</b>.</li>
<li>With <code class="i">retryWrites=false</code>, an insert fails with <code class="i">ECONNRESET</code>. What do you know about the order, and what must your code do?</li>
<li>List the URI options + app rules for an order API, add <code class="i">stop_grace_period</code> to Compose, re-run Scenario D &amp; check the exit code.</li>
</ol>
${two(
  yml(`services:
  r1:
    # … existing replica-set config …
    stop_grace_period: 30s`, { sm: true, hl: [4] }),
  box('Done when', 'You have measured at least <b>3 scenarios</b> yourself and can state how long your app could not write — and why.', 'lam'),
  'r46',
)}
${box('Suggested answers', '<div style="font-size:18px;line-height:1.38"><b>1)</b> Kill closes sockets; cluster waits ~10 s election timeout + driver discovery. Step-down hands over cooperatively and replies “not primary” immediately. <b>2)</b> Unknown outcome — retry with the <b>same</b> unique key; <code class="i">E11000</code> means attempt #1 succeeded. <b>3)</b> <code class="i">retryWrites=true</code>, <code class="i">w=majority</code>, short <code class="i">connectTimeoutMS</code> &amp; <code class="i">socketTimeoutMS</code>, <code class="i">serverSelectionTimeoutMS</code> &lt; gateway timeout, idempotent key, HTTP 503 deadline + polling.</div>', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why did adding <code class="i">socketTimeoutMS=3000</code> alone still leave a request hanging for <b>~33 seconds</b> in Scenario F?</li>
<li>Why did <code class="i">docker stop</code> exit with code <b>137</b> even though the application only paused for 40 ms?</li>
<li>Why did none of the seven chaos scenarios lose a single acknowledged order?</li>
</ol>
${box('Answers', '<b>1)</b> The socket timed out in 3 s, but the retry tried to open a new TCP connection to the vanished <code class="i">r1</code> and waited for the 30 s default <code class="i">connectTimeoutMS</code>. <b>2)</b> <code class="i">mongod</code> 5.0+ enters a quiesce period up to 15 s, while Docker’s default grace period is 10 s — so Docker sent SIGKILL (128 + 9 = 137). <b>3)</b> Every write used <code class="i">w: "majority"</code>, and majority-acknowledged writes are never rolled back.', 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `${two(
  `<ul style="font-size:20px;gap:8px">
<li>Cluster recovers in ~10 s; the <b>app gap</b> is longer and depends on driver settings — <b>measure it</b></li>
<li><b>Step down</b> before maintenance (ms, not s); set stop grace period <b>&gt; 15 s</b></li>
<li>Network error during write = <b>unknown</b>: retry with the same unique key</li>
<li><b>Silent network loss</b> is worst: set both <code class="i">socketTimeoutMS</code> &amp; <code class="i">connectTimeoutMS</code> + app deadline</li>
<li><code class="i">w: "majority"</code> kept every acknowledged order safe across all 7 runs</li>
</ul>`,
  bang(
    ['Term', 'Meaning'],
    [
      ['Failover', 'Election + driver discovery'],
      ['Step-down', 'Voluntary handover (<code class="i">rs.stepDown</code>)'],
      ['Retryable writes', '1 automatic retry; server deduplicates'],
      ['Unknown outcome', 'Network error may or may not have written'],
      ['<code class="i">socket</code> / <code class="i">connectTimeoutMS</code>', 'Open-socket (none) vs TCP connect (30 s)'],
      ['Quiesce period', 'Up to 15 s drain on <code class="i">mongod</code> 5.0+ shutdown'],
    ],
    { crit: true, co: 17 },
  ),
)}
${box('Next up', '<b>Lab 7.6</b> turns “unknown outcome” into idempotent order code and demonstrates a real <code class="i">w: 1</code> split-brain rollback with hundreds of orders.', 'lam')}`,
  },
]);
