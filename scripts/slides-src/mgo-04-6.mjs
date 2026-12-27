/**
 * mgo-04-6 — MongoDB · Chapter 4 · Lesson 4.6 "Finding slow queries: profiler, slow query log, currentOp".
 * Source: ngu-canh/bai-web.html (MongoDB 8.0 real runs on ch4.don).
 */
import {
  lamDeck, mongosh, js, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, layers, flow, vsd, c, cap,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-04-6',
  code: 'MGO 4.6',
  title: 'Finding slow queries: profiler, slow query log, currentOp',
  sub: 'profiler · slow query log · currentOp · maxTimeMS · regex',
};

/* SVG 1 — Everyday road analogy: 4 tools side by side. */
const roadAnalogy = () => {
  const items = [
    {
      x: 0, mau: '#336791', fill: '#eef4fa',
      title: 'Slow query log', role: 'Dashcam',
      l1: 'Always on (level 0)', l2: 'Keeps bad moments',
      tag: 'default &gt; 100 ms',
      ico: `<rect x="96" y="34" width="66" height="42" rx="8" fill="#fff" stroke="#336791" stroke-width="3"/>
        <circle cx="129" cy="55" r="12" fill="#336791" opacity=".2" stroke="#336791" stroke-width="2.5"/>
        <circle cx="129" cy="55" r="5" fill="#336791"/>
        <circle cx="151" cy="43" r="3.5" fill="#c0392b"/>`,
    },
    {
      x: 284, mau: '#e08a1e', fill: '#fff7ef',
      title: 'Profiler', role: 'Traffic camera',
      l1: 'Mounted temporarily', l2: 'Detailed slow records',
      tag: 'system.profile',
      ico: `<rect x="104" y="28" width="50" height="36" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="3"/>
        <circle cx="129" cy="46" r="9" fill="#e08a1e" opacity=".25" stroke="#e08a1e" stroke-width="2.5"/>
        <line x1="129" y1="64" x2="129" y2="82" stroke="#e08a1e" stroke-width="4" stroke-linecap="round"/>
        <line x1="112" y1="82" x2="146" y2="82" stroke="#e08a1e" stroke-width="3.5" stroke-linecap="round"/>`,
    },
    {
      x: 568, mau: '#2f7d4f', fill: '#f1f9f4',
      title: 'currentOp', role: 'Window view',
      l1: 'Look outside right now', l2: 'Spot blocking truck',
      tag: 'live inprog[]',
      ico: `<rect x="98" y="30" width="62" height="48" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
        <line x1="129" y1="30" x2="129" y2="78" stroke="#2f7d4f" stroke-width="2.5"/>
        <line x1="98" y1="54" x2="160" y2="54" stroke="#2f7d4f" stroke-width="2.5"/>
        <circle cx="145" cy="42" r="5" fill="#e08a1e"/>`,
    },
    {
      x: 852, mau: '#c0392b', fill: '#fdf0ee',
      title: 'killOp', role: 'Traffic police',
      l1: 'Tows blocking truck', l2: 'Stops runaway query',
      tag: 'by opid',
      ico: `<polygon points="114,28 144,28 160,44 160,64 144,80 114,80 98,64 98,44" fill="#fff" stroke="#c0392b" stroke-width="3"/>
        <line x1="115" y1="44" x2="143" y2="64" stroke="#c0392b" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="143" y1="44" x2="115" y2="64" stroke="#c0392b" stroke-width="3.5" stroke-linecap="round"/>`,
    },
  ];
  let s = `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">`;
  for (const it of items) {
    s += `<g transform="translate(${it.x},0)">`
      + `<rect x="2" y="6" width="254" height="266" rx="14" fill="${it.fill}" stroke="${it.mau}" stroke-width="3"/>`
      + `${it.ico}`
      + `<text x="129" y="114" text-anchor="middle" font-size="22" font-weight="800" fill="${it.mau}">${it.title}</text>`
      + `<text x="129" y="142" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">${it.role}</text>`
      + `<text x="129" y="176" text-anchor="middle" font-size="17" fill="#555">${it.l1}</text>`
      + `<text x="129" y="200" text-anchor="middle" font-size="17" fill="#555">${it.l2}</text>`
      + `<rect x="34" y="220" width="190" height="34" rx="17" fill="#fff" stroke="${it.mau}" stroke-width="2"/>`
      + `<text x="129" y="243" text-anchor="middle" font-size="16" font-weight="700" fill="${it.mau}" font-family="Menlo,monospace">${it.tag}</text>`
      + `</g>`;
  }
  return s + '</svg>';
};

/* SVG 2 — Total time ranking vs worst single run. */
const totalTimeBars = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <rect x="2" y="4" width="1106" height="190" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2.5"/>
  <text x="24" y="34" font-size="20" font-weight="800" fill="#b85a2b">Why rank by total time, not worst single run</text>
  <text x="24" y="76" font-size="18" font-weight="700" fill="#262626">10,000 × 80 ms</text>
  <rect x="210" y="54" width="490" height="32" rx="6" fill="#c0392b"/>
  <text x="714" y="76" font-size="18" font-weight="800" fill="#c0392b">800,000 ms (13.3 min) ← fix first</text>
  <text x="24" y="128" font-size="18" font-weight="700" fill="#262626">1 × 3,000 ms</text>
  <rect x="210" y="106" width="20" height="32" rx="6" fill="#e08a1e"/>
  <text x="244" y="128" font-size="18" font-weight="700" fill="#555">3,000 ms (3 sec) — loud outlier, tiny total load</text>
  <text x="24" y="174" font-size="17" fill="#555">Thousands of profile entries in prod — group by shape and sort by sum(millis) to build your work list.</text>
</svg>`;

/* SVG 3 — Slow query log flow. */
const slowLogFlow = () => flow([
  { t: 'mongod', s: 'level 0 · slowms 100', mau: '#336791' },
  { t: 'JSON log line', s: '"msg":"Slow query"', mau: '#e08a1e' },
  { t: 'jq / Log stack', s: 'Loki · ELK · CloudWatch', mau: '#b85a2b' },
  { t: 'Managed UI', s: 'Atlas Query Profiler', mau: '#2f7d4f' },
], { h: 126, fs: 19 });

/* SVG 4 — API timeout vs DB runaway with/without maxTimeMS. */
const maxTimeTimeline = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <line x1="210" y1="28" x2="1070" y2="28" stroke="#bfbfbf" stroke-width="2"/>
  <text x="210" y="20" text-anchor="middle" font-size="16" font-weight="700" fill="#555">0 s</text>
  <text x="370" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">2 s (API timeout)</text>
  <text x="1050" y="20" text-anchor="middle" font-size="16" font-weight="700" fill="#555">30 s</text>
  <line x1="370" y1="28" x2="370" y2="196" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 5"/>

  <text x="12" y="76" font-size="19" font-weight="800" fill="#c0392b">No maxTimeMS</text>
  <rect x="210" y="48" width="160" height="44" rx="6" fill="#336791"/>
  <text x="290" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">API waits</text>
  <rect x="370" y="48" width="690" height="44" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="715" y="76" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">Client already timed out — DB still burns CPU for 28 s</text>

  <text x="12" y="154" font-size="19" font-weight="800" fill="#1f6b40">maxTimeMS(2000)</text>
  <rect x="210" y="126" width="160" height="44" rx="6" fill="#336791"/>
  <text x="290" y="154" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">API waits</text>
  <rect x="378" y="126" width="510" height="44" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="633" y="154" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">MaxTimeMSExpired (code 50) — resources freed</text>
</svg>`;

/* SVG 5 — Regex B-tree index range vs full key scan. */
const regexIndexScan = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <defs>
    <marker id="mrG" viewBox="0 0 14 14" refX="12" refY="7" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" orient="auto"><path d="M0,1 L13,7 L0,13 z" fill="#2f7d4f"/></marker>
    <marker id="mrR" viewBox="0 0 14 14" refX="12" refY="7" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" orient="auto"><path d="M0,1 L13,7 L0,13 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="190" y="60" width="900" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="14" y="88" font-size="19" font-weight="800" fill="#336791">khach index</text>
  <text x="210" y="88" font-size="17" font-family="Menlo,monospace" fill="#555">KH0001</text>
  <rect x="350" y="62" width="115" height="40" rx="4" fill="#2f7d4f" fill-opacity=".22" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="407" y="88" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">KH0123…</text>
  <text x="735" y="88" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#555">… 1,000,000 sorted keys …</text>
  <text x="1068" y="88" text-anchor="end" font-size="17" font-family="Menlo,monospace" fill="#555">KH9999</text>

  <line x1="350" y1="42" x2="465" y2="42" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mrG)"/>
  <text x="407" y="21" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">/^KH0123/ → index range: 198 keys (0 ms)</text>

  <line x1="194" y1="126" x2="1088" y2="126" stroke="#c0392b" stroke-width="3" marker-end="url(#mrR)"/>
  <text x="640" y="156" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">/0123/ or /^kh0123/i → scans ALL 1,000,000 keys (620–688 ms each)</text>
</svg>`;

/* SVG 6 — Cloudflare 2 July 2019 outage cascade. */
const cloudflareFlow = () => flow([
  { t: '13:42 UTC deploy', s: 'minor WAF XSS rule', mau: '#336791' },
  { t: '.*(?:.*=.*)', s: 'PCRE backtracking', mau: '#e08a1e' },
  { t: 'Global push', s: 'every server in seconds', mau: '#b85a2b' },
  { t: '27-min outage', s: '~100% CPU worldwide', mau: '#c0392b' },
], { h: 132, fs: 19 });

/* SVG 7 — 5-step investigation workflow (layers). */
const workflowLayers = () => layers([
  { t: '1 · Now', s: 'currentOp → killOp if runaway', mau: '#c0392b', ben: 'Which long op &amp; which client?' },
  { t: '2 · History', s: 'slow log / profiler by shape', mau: '#e08a1e', ben: 'Rank by total time, not worst single run' },
  { t: '3 · Explain', s: 'top shapes on prod data copy', mau: '#336791', ben: 'keys : docs : nReturned, SORT, FETCH' },
  { t: '4 · Fix', s: 'ESR index · rewrite · schema', mau: '#2f7d4f', ben: 'Build index off-peak; measure before/after' },
  { t: '5 · Prevent', s: 'maxTimeMS · notablescan CI', mau: '#b85a2b', ben: 'Alert on COLLSCAN; explain in PRs' },
], { bh: 56, gap: 25, fs: 20, mui: ['then', 'then', 'then', 'then'] });

/* Thin monochrome 24×24 SVG icons for icards. */
const icoSearch = iconSvg('<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', '#336791', 42);
const icoStop = iconSvg('<polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>', '#c0392b', 42);
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>', '#2f7d4f', 42);
const icoAlert = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#e08a1e', 42);
const icoPulse = iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', '#c0392b', 40);
const icoGit = iconSvg('<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M6 9v6a3 3 0 0 0 3 3h6"/>', '#e08a1e', 40);
const icoList = iconSvg('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>', '#336791', 40);

export const slides = lamDeck({ chuong: 'Chapter 4 — Indexes and explain', bai: '4.6' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Finding slow queries:<br>profiler, slow query log,<br>currentOp',
    sub: 'Go from “the system is slow since this morning”<br>to the exact culprit, the stop button, and the guardrails.',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
${icards([
  [icoSearch, 'Find slow shapes', 'Record slow ops with <b>profiler</b> level 1 and the always-on <b>slow query log</b>; rank by total time.'],
  [icoStop, 'Stop live runaways', 'Inspect running operations with <code class="i">currentOp</code>, trace the client IP, and stop them with <code class="i">killOp</code>.'],
  [icoClock, 'Enforce safety limits', 'Bound queries with <code class="i">maxTimeMS</code>, MongoDB 8.0 <code class="i">defaultMaxTimeMS</code>, and <code class="i">notablescan</code> in CI.'],
  [icoAlert, 'Defend against regex traps', 'See why unanchored or <code class="i">/i</code> regex scans every key — and dissect the <b>Cloudflare 2019</b> outage.'],
], 2, { fs: 21 })}
${box('Shift from Lessons 4.1–4.5', 'Earlier lessons started from a query you already suspected. In production nobody hands you the query — you get <b>“it is slow since this morning”</b>. This lesson is your investigation toolkit.', 'lam')}`,
  },

  /* 3 · Everyday picture */
  {
    t: 'Everyday picture: dashcam, camera & traffic police',
    body: `
${roadAnalogy()}
<p style="font-size:22px;margin:0">Each tool answers a different question: <b>history</b> (what was slow over the last hour?) vs <b>live state</b> (what is blocking the road right now?).</p>
${two(
  box('Look backward', 'Use the <b>slow query log</b> (always on) or a short <b>profiler</b> capture to rank recurring slow shapes.', 'lam'),
  box('Act right now', 'Use <code class="i">currentOp</code> to spot a blocking query and <code class="i">killOp</code> to tow it out of the way.', 'xanh'),
)}`,
  },

  /* 4 · Database profiler levels */
  {
    t: 'The database profiler: levels 0, 1, and 2',
    body: `
${bang(['Level', 'What gets written to system.profile', 'When to use'], [
  ['0 (off)', 'Nothing — slow query log still works normally', 'Default in production'],
  ['1 (slow)', `Ops slower than ${c('slowms')} (optional ${c('sampleRate')})`, 'Short production investigation'],
  ['2 (all)', 'Every operation into capped collection', 'Briefly on test server — never busy prod'],
], { crit: true, co: 20, hl: [1] })}
${runMongo(`const r = db.setProfilingLevel(1, { slowms: 50 });
const s = db.getProfilingStatus();
({ mucCu: r.was, slowmsCu: r.slowms, moi: { was: s.was, slowms: s.slowms, sampleRate: s.sampleRate } })`,
`{ mucCu: 0, slowmsCu: 100, moi: { was: 1, slowms: 50, sampleRate: 1 } }`, { sm: true })}
${box('Why Level 2 hurts production', 'Writing a profile document for <b>every</b> operation adds write load on top of an already struggling server. Use Level 1 temporarily, then switch back to 0.', 'do2')}`,
  },

  /* 5 · Reading system.profile */
  {
    t: 'Reading system.profile: three slow ops caught',
    body: `
${runMongo(`db.system.profile.aggregate([{ $sort: { ts: 1 } }, { $project: {
  _id: 0, op: 1, ns: 1, planSummary: 1, keysExamined: 1, docsExamined: 1,
  nreturned: 1, nModified: 1, millis: 1, dieuKien: { $ifNull: [
    '$command.filter', '$originatingCommand.filter', '$command.q', { $first: '$command.pipeline' }
  ] } } }]).toArray()`,
`[ { op: 'getmore', ns: 'ch4.don', keysExamined: 0, docsExamined: 865725,
    nreturned: 753, millis: 287, planSummary: 'COLLSCAN',
    dieuKien: { tinh: 'Huế', tong: { '$gte': 19900000 } } },
  … // + command (194 ms, 1,000,000 docs) + update (355 ms, 1,000,000 docs)
]`, { sm: true, hlOut: [1, 2] })}
${bang(['op (source)', 'docsExamined', 'millis', 'What to notice'], [
  [`${c('getmore')} (find)`, '865,725 (ret 753)', '287 ms', `First 101 docs were fast; read filter in ${c('originatingCommand')}`],
  [`${c('command')} (countDocs)`, '1,000,000 (ret 1)', '194 ms', `${c('countDocuments')} runs as aggregation with ${c('$match')}`],
  [`${c('update')} (updateMany)`, '1,000,000 (mod 1,684)', '355 ms', 'Unindexed write scans all docs while holding write intent'],
], { crit: true, co: 18, hl: [2] })}`,
  },

  /* 6 · Group by shape, rank by total time */
  {
    t: 'Group by shape, rank by total time',
    body: `
${two(
  mongosh(`db.system.profile.aggregate([
  { $match: { planSummary: 'COLLSCAN' } },
  { $group: {
    _id: { op: '$op', ns: '$ns' },
    soLan: { $sum: 1 },
    msTong: { $sum: '$millis' },
    quet: { $sum: '$docsExamined' },
    traVe: { $sum: { $ifNull: ['$nreturned', 0] } }
  }},
  { $sort: { msTong: -1 } }
]).toArray()`, { sm: true, hl: [6, 10] }),
  term(`[
  { _id: { op: 'update',  ns: 'ch4.don' },
    soLan: 1, msTong: 355, quet: 1000000, traVe: 0 },
  { _id: { op: 'getmore', ns: 'ch4.don' },
    soLan: 1, msTong: 287, quet: 865725,  traVe: 753 },
  { _id: { op: 'command', ns: 'ch4.don' },
    soLan: 1, msTong: 194, quet: 1000000, traVe: 1 }
]`, { sm: true, hl: [3] }),
)}
${totalTimeBars()}`,
  },

  /* 7 · Slow query log */
  {
    t: 'The slow query log: always on',
    body: `
${slowLogFlow()}
${term(`$ docker logs mgo-lab 2>&1 | grep '"msg":"Slow query"' | grep COLLSCAN | tail -1 | \\
  jq -c '.attr | {ns, planSummary, keysExamined, docsExamined, nreturned, durationMillis, filter: ...}'
{"ns":"ch4.don","planSummary":"COLLSCAN","keysExamined":0,"docsExamined":1000000,
 "nreturned":null,"durationMillis":355,"filter":{"tinh":"Cần Thơ","trangThai":"NEW"}}`, { sm: true, title: 'terminal · docker logs + jq', hl: [3, 4] })}
${two(
  box('Zero extra overhead', 'Even with profiler <b>off (level 0)</b>, <code class="i">mongod</code> logs every op slower than <code class="i">slowms</code> (default 100 ms) as structured JSON with the exact same counters.', 'xanh'),
  box('On MongoDB Atlas', '<b>Query Profiler</b> and <b>Performance Advisor</b> surface these same JSON fields — once you can read the log, you already understand Atlas.', 'lam'),
)}`,
  },

  /* 8 · currentOp and killOp */
  {
    t: 'currentOp and killOp: stop a runaway query live',
    body: `
<p style="font-size:21px;margin:0">A <code class="i">$where</code> query runs JavaScript on every document (here <code class="i">sleep(2)</code> → 30+ min). Find its <code class="i">opid</code> and stop it:</p>
${two(
  cot(
    mongosh(`db.currentOp({
  ns: 'ch4.don', secs_running: { $gte: 2 }
}).inprog.map(o => ({
  opid: o.opid, op: o.op,
  secs_running: o.secs_running,
  planSummary: o.planSummary,
  filter: o.command.filter, client: o.client
}))`, { sm: true }),
    term(`[ {
  opid: 3611649, op: 'query',
  secs_running: Long('4'),
  planSummary: 'COLLSCAN',
  filter: { '$where': 'sleep(2); return false' },
  client: '127.0.0.1:57170'
} ]`, { sm: true, hl: [2, 6] }),
  ),
  cot(
    mongosh(`const o = db.currentOp({
  ns: 'ch4.don', secs_running: { $gte: 2 }
}).inprog[0];
db.killOp(o.opid).ok   // → 1`, { sm: true, hl: [4] }),
    term(`$ docker exec mgo-lab cat /tmp/cham.log
MongoServerError: Executor error during find
command: ch4.don :: caused by ::
operation was interrupted`, { sm: true, title: 'client log', hl: [4] }),
    box('Careful what you kill', '<code class="i">client</code> points to the app server that sent it. Stop stray reports — never blindly kill an <b>index build</b> or <b>replication</b> op.', 'do2'),
  ),
)}`,
  },

  /* 9 · maxTimeMS */
  {
    t: 'Time budgets: maxTimeMS per query',
    body: `
${runMongo(`try {
  db.don.find({ tinh: 'Huế', tong: { $gte: 19900000 } }).maxTimeMS(50).toArray()
} catch (e) { \`\${e.codeName} (mã \${e.code}): \${e.message.replace(/^.*:: /, '')}\` }`,
`MaxTimeMSExpired (mã 50): operation exceeded time limit`, { sm: true, hl: [2], hlOut: [1] })}
${maxTimeTimeline()}
${box('Driver rule', 'Attach <code class="i">maxTimeMS</code> to every query behind an HTTP endpoint. If your API times out at 2 s, never let MongoDB keep scanning for 30 s.', 'xanh')}`,
  },

  /* 10 · defaultMaxTimeMS (MongoDB 8.0) & auth surprise */
  {
    t: 'defaultMaxTimeMS (8.0) and the --auth trap',
    body: `
${two(
  mongosh(`// MongoDB 8.0 cluster parameter
db.adminCommand({
  setClusterParameter: {
    defaultMaxTimeMS: { readOperations: 20 }
  }
}).ok   // → 1`, { sm: true, hl: [4] }),
  term(`# Unauthenticated lab (limit 100 ms):
lab KHÔNG bật xác thực: vẫn chạy xong 854 đơn
sau 330 ms — giới hạn 100 ms bị bỏ qua
# Throw-away server WITH --auth (limit 20 ms):
ungdung: MaxTimeMSExpired sau 50 ms
quantri: xong 21420 tài liệu, 224 ms`, { sm: true, title: 'real output · MongoDB 8.0', hl: [3, 5] }),
  'r46',
)}
${bang(['Connection profile', 'bypassDefaultMaxTimeMS?', 'Result under defaultMaxTimeMS'], [
  ['Unauthenticated lab', 'Yes (every action allowed)', '100 ms ignored → finished 854 docs in 330 ms'],
  [`${c('--auth')} + ${c('root')} (${c('quantri')})`, 'Yes (included in root role)', '20 ms ignored → finished 21,420 docs in 224 ms'],
  [`${c('--auth')} + ${c('readWrite')} (${c('ungdung')})`, 'No', 'Stopped → MaxTimeMSExpired after 50 ms'],
], { crit: true, co: 18, hl: [2] })}
${box('Two lessons in one', '<code class="i">defaultMaxTimeMS</code> protects you only with a <b>least-privilege app user</b> (Ch 9) — and an unauthenticated lab does not behave like production.', 'lam')}`,
  },

  /* 11 · notablescan */
  {
    t: 'notablescan: catch missing indexes in Dev & CI',
    body: `
${runMongo(`db.adminCommand({ setParameter: 1, notablescan: true });
let kq;
try { db.don.find({ tinh: 'Huế' }).limit(1).toArray() }
catch (e) { kq = \`\${e.codeName}: … \${e.message.replace(/^[\\s\\S]*:: /, '')}\` }
db.adminCommand({ setParameter: 1, notablescan: false }); kq`,
`NoQueryExecutionPlans: … No indexed plans available, and running with 'notablescan' 2`, { sm: true, hl: [1, 3], hlOut: [1] })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Enabling notablescan in production</b></p>
  <ul style="font-size:19px;margin-top:8px">
    <li>Admin, reporting, and maintenance queries legitimately scan collections</li>
    <li>Turning it on in prod breaks operational jobs with <code class="i">NoQueryExecutionPlans</code></li>
  </ul>`,
  `<p style="font-size:20px;margin:0"><b>Enabling notablescan in Dev / CI</b></p>
  <ul style="font-size:19px;margin-top:8px">
    <li>Integration tests fail <b>the day</b> someone adds an unindexed query</li>
    <li>Caught months before production data grows large enough to make it slow</li>
  </ul>`,
)}`,
  },

  /* 12 · Regex from a search box */
  {
    t: 'Regex from a search box: IXSCAN ≠ fast',
    body: `
${regexIndexScan()}
${bang(['Regex on indexed khach', 'Stage', 'Keys examined', 'Docs / Ret', 'Time'], [
  [c('/^KH0123/'), 'IXSCAN', '198', '197 / 197', '<span class="xanh">0 ms</span>'],
  [c('/0123/'), 'IXSCAN', '<span class="do">1,000,000</span>', '293 / 293', '<span class="do">620 ms</span>'],
  [c('/^kh0123/i'), 'IXSCAN', '<span class="do">1,000,000</span>', '197 / 197', '<span class="do">688 ms</span>'],
], { crit: true, co: 19, hl: [0] })}
${box('5 rules for a search box', '1) <b>Escape</b> user input · 2) Allow <b>anchored case-sensitive prefix</b> only · 3) Require <b>min length</b> · 4) Put <code class="i">maxTimeMS</code> on it · 5) Move real text search to a <b>search engine</b> (Lesson 4.4).', 'xanh')}`,
  },

  /* 13 · Real incident: Cloudflare 2 July 2019 */
  {
    t: 'Real incident: Cloudflare outage, 2 July 2019',
    body: `
${cloudflareFlow()}
${two(
  cot(
    runMongo(`db.r.insertOne({ s: 'x'.repeat(8000) });
const t = Date.now();
const n = db.r.find({
  s: { $regex: '.*.*=.*' }
}).toArray().length;
\`khớp \${n}, \${Date.now() - t} ms\``,
    `khớp 0, 9 ms`, { sm: true, title: 'MongoDB 8.0 · PCRE2 test' }),
    cap('MongoDB 8.0 embeds PCRE2 (since 6.1) — this input did not explode, but do NOT relax.'),
  ),
  box('What took Cloudflare down — and MongoDB equivalents', `<ul style="font-size:19px;margin:4px 0 0">
    <li><b>Root cause:</b> an expensive expression run on <b>every request</b>, with <b>no time limit</b>, deployed globally at once</li>
    <li><b>In MongoDB:</b> user-controlled <code class="i">$regex</code> or <code class="i">$where</code> without <code class="i">maxTimeMS</code>, unindexed hot paths, index rollouts without a canary</li>
    <li><b>Defenses:</b> per-query limits, least-privilege users, fast slow-log alerts, <code class="i">currentOp</code>/<code class="i">killOp</code></li>
  </ul>`, 'do2'),
)}`,
  },

  /* 14 · 5-step investigation procedure */
  {
    t: 'The 5-step investigation procedure',
    body: `
${workflowLayers()}
${box('Cross-database skill', 'The PostgreSQL course (Lesson 10.4) follows the exact same 5-step loop using <code class="i">pg_stat_statements</code> and <code class="i">EXPLAIN (ANALYZE, BUFFERS)</code>.', 'lam')}`,
  },

  /* 15 · Common traps */
  {
    t: 'Common traps: Wrong vs Right',
    body: `
${vsd(
  `<ul style="font-size:20px;margin:0">
    <li><b>Profiler at Level 2 or <code class="i">slowms: 0</code></b> “to be safe” — every op writes a profile doc; the tool becomes the outage</li>
    <li><b>Fixing the single 3 s outlier first</b> while ignoring a query running 10,000 × 80 ms</li>
    <li><b>Blindly running <code class="i">killOp</code></b> on any long-running op — can abort index builds or replication</li>
  </ul>`,
  `<ul style="font-size:20px;margin:0">
    <li><b>Level 1 + sensible <code class="i">slowms</code></b> (and <code class="i">sampleRate &lt; 1</code> if very busy), then reset back to <b>0</b></li>
    <li><b>Group by shape, rank by total ms</b> (<code class="i">$sum: '$millis'</code>) to target the real CPU consumer</li>
    <li><b>Inspect <code class="i">op</code>, <code class="i">ns</code>, and filter first</b> before calling <code class="i">killOp(opid)</code></li>
  </ul>`,
)}
${box('Routine monitoring default', 'Leave the profiler at <b>Level 0</b> day-to-day. The always-on <b>slow query log</b> at default <code class="i">slowms: 100</code> is usually all you need until an investigation starts.', 'xanh')}`,
  },

  /* 16 · At work: the incident channel */
  {
    t: 'At work: the 3 a.m. incident channel',
    body: `
<p style="font-size:22px;margin:0">Alert fires: <span class="do">p95 latency of /orders &gt; 2 s</span>. The channel needs <b>three facts in minutes</b>:</p>
${icards([
  [icoPulse, '1 · Running now', '<code class="i">currentOp</code> output + <code class="i">client</code> IP — which app server sent the blocking query?'],
  [icoGit, '2 · What changed?', 'A recent deploy, a brand-new report, or a bulk data import?'],
  [icoList, '3 · Top slow shapes', 'Last hour of the slow query log grouped by shape and total ms.'],
], 3, { fs: 20 })}
${box('Your playbook during the incident', steps([
  '<b>Stop the bleeding:</b> <code class="i">killOp(opid)</code> if a single runaway query is saturating CPU',
  '<b>Ship the real fix:</b> add the missing ESR index or rewrite the query (measure before/after)',
  '<b>Close the loop in post-mortem:</b> add <code class="i">maxTimeMS</code> or a CI <code class="i">notablescan</code> check',
]), 'lam')}
${box('Junior edge at 3 a.m.', 'Having this 3-fact checklist and copy-ready <code class="i">currentOp</code> / slow-log <code class="i">jq</code> commands practised on the lab is what makes you calm and useful under incident pressure.', 'xanh')}`,
  },

  /* 17 · Interview questions */
  {
    t: 'What an interviewer will ask',
    body: `
${bang(['Interview question', 'Strong, concise answer'], [
  ['How do you find slow queries in MongoDB?', `Always-on slow query log (${c('slowms: 100')}), profiler level 1 → ${c('system.profile')}, Atlas Query Profiler; group by shape & rank by <b>total time</b>.`],
  ['A query is hanging the server right now. What do you do?', `${c('db.currentOp()')} filtered by ${c('secs_running')} & ${c('ns')}, identify ${c('client')}, ${c('killOp(opid)')}, then ${c('explain()')} and fix.`],
  ['How do you stop one bad query from taking the server down?', `${c('maxTimeMS')} per query, ${c('defaultMaxTimeMS')} (8.0) with least-privilege users, avoid ${c('$where')} and raw user regex.`],
  ['When is a regex query fast?', `Anchored (${c('^')}), case-sensitive prefix on an indexed field — MongoDB turns it into an index range.`],
], { crit: true, co: 19 })}
${box('Stand-out signal', 'Mention <b>total time vs single worst run</b> and <b>least-privilege auth for defaultMaxTimeMS</b> — both show you have debugged real servers, not just read docs.', 'xanh')}`,
  },

  /* 18 · Practice & safe prefix search */
  {
    t: 'Practice: 30-minute lab & safe prefix search',
    body: `
${two(
  cot(
    steps([
      `Set profiler <b>level 1</b> (${c('slowms: 20')}), run 10 queries on ${c('ch4.don')}, group ${c('system.profile')} by total ms + ${c('docs/nreturned')} ratio, then reset to 0.`,
      `Run a long ${c('$where')} query in terminal 2; find it with ${c('currentOp')} (${c('secs_running')} + ${c('$where')}) and ${c('killOp')}.`,
      `Write a safe prefix-search endpoint on ${c('khach')}: escape regex, min 3 chars, ${c('maxTimeMS(200)')}.`,
    ]),
  ),
  cot(
    js(`// Task 3: safe prefix search (Node.js)
const s = String(q ?? '');
if (s.length < 3) return res.status(400).end();
const safe = s.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&');
const rows = await col
  .find({ khach: { $regex: '^' + safe } })
  .limit(20)
  .maxTimeMS(200)
  .toArray();`, { sm: true, hl: [3, 4, 6, 8] }),
    box('Chapter 9 preview', 'Also ensure <code class="i">q</code> is a string, not an object like <code class="i">{ "$ne": null }</code>. Anchored + escaped ⇒ index range; limit + timeout bound the cost.', 'lam'),
  ),
  'r46',
)}
${box('Suggested hints — Tasks 1 & 2', `<b>Task 1:</b> group by <code class="i">{ op, ns, planSummary }</code> + <code class="i">docs/tra</code> ratio, sort <code class="i">ms: -1</code>, reset level to <b>0</b>.<br><b>Task 2:</b> filter <code class="i">currentOp</code> on <code class="i">secs_running: { $gte: 3 }</code> and <code class="i">'command.filter.$where'</code> → <code class="i">killOp</code>.`, 'xanh')}`,
  },

  /* 19 · Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Why did <code class="i">find()</code> appear as <code class="i">getmore</code> in <code class="i">system.profile</code>, and where do you find its filter?</li>
  <li>Why did <code class="i">defaultMaxTimeMS: { readOperations: 100 }</code> have no effect on the unauthenticated lab server?</li>
  <li>Why does <code class="i">/^kh0123/i</code> scan all 1,000,000 index keys even though <code class="i">planSummary</code> says <code class="i">IXSCAN</code>?</li>
</ol>
${box('Answers', '1) The first batch of 101 docs returned fast; fetching the rest crossed <code class="i">slowms</code> — read <code class="i">originatingCommand.filter</code>. 2) Without <code class="i">--auth</code> (or with <code class="i">root</code>), sessions hold <code class="i">bypassDefaultMaxTimeMS</code>. 3) Case-insensitive regex cannot form a contiguous B-tree range, so MongoDB tests every index key.', 'xanh')}`,
  },

  /* 20 · Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li><b>Profiler level 1</b> + <code class="i">slowms</code> → <code class="i">system.profile</code>; group by shape, rank by <b>total time</b></li>
  <li><b>Slow query log</b> (<code class="i">"msg":"Slow query"</code>) is always on, even at profiler level 0</li>
  <li><code class="i">currentOp</code> finds the live runaway op and client; <code class="i">killOp</code> stops it</li>
  <li><code class="i">maxTimeMS</code> per query; <code class="i">defaultMaxTimeMS</code> (8.0) needs least-privilege auth</li>
  <li><code class="i">notablescan</code> in dev/CI catches missing indexes before production</li>
  <li>Only <b>anchored, case-sensitive</b> regex uses an index range — remember <b>Cloudflare 2019</b></li>
</ul>
${box('Done when…', 'You can go from “it is slow” to the guilty query shape in minutes, stop a runaway op safely, and add the guard that prevents a repeat.', 'xanh')}`,
  },
]);
