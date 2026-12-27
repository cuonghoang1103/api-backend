/**
 * sb-16-3 — Spring Boot · Chapter 16 · Lesson 16.3 "Load testing and profiling" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (LabFlow: Spring Boot 4.1.2, Java 21, datasource-micrometer 2.3.1, PostgreSQL 16, k6 2.4.0).
 */
import {
  lamDeck, java, js, term, bang, two, cot, box, cards, steps, icards, iconSvg, flow, kw, vsd, c, cap,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-16-3',
  code: 'SB 16.3',
  title: 'Load testing and profiling',
  sub: 'k6 · coordinated omission · pg_stat_statements · JFR · ReDoS',
};

/* 1. Coffee shop analogy: closed vs open model (Slide 3). */
const coffeeShop = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: Method A (Closed) -->
  <rect x="8" y="6" width="530" height="294" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="273" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Method A — Closed (10 friends)</text>
  <text x="273" y="66" text-anchor="middle" font-size="16" fill="#555">order, wait for drink, then get back in line</text>
  <rect x="366" y="88" width="150" height="96" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="441" y="128" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Barista</text>
  <text x="441" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">3-min pause!</text>
  <g fill="#c0392b" opacity=".82">
    <circle cx="88" cy="118" r="10"/><circle cx="118" cy="118" r="10"/><circle cx="148" cy="118" r="10"/><circle cx="178" cy="118" r="10"/><circle cx="208" cy="118" r="10"/>
    <circle cx="88" cy="150" r="10"/><circle cx="118" cy="150" r="10"/><circle cx="148" cy="150" r="10"/><circle cx="178" cy="150" r="10"/><circle cx="208" cy="150" r="10"/>
  </g>
  <line x1="230" y1="134" x2="352" y2="134" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <text x="291" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">wait once</text>
  <path d="M441,184 L441,210 L148,210 L148,170" fill="none" stroke="#c0392b" stroke-width="2.2" stroke-dasharray="5 4" marker-end="url(#arR)"/>
  <text x="295" y="203" text-anchor="middle" font-size="16" fill="#777">re-queue only after served</text>
  <text x="273" y="252" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Only 10 slow orders recorded</text>
  <text x="273" y="280" text-anchor="middle" font-size="16" fill="#555">Default in most load tools — hides the pause</text>

  <!-- Right: Method B (Open) -->
  <rect x="572" y="6" width="530" height="294" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Method B — Open (3 people / sec)</text>
  <text x="837" y="66" text-anchor="middle" font-size="16" fill="#555">new customers arrive outside on schedule</text>
  <rect x="930" y="88" width="150" height="96" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="1005" y="128" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Barista</text>
  <text x="1005" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">3-min pause!</text>
  <line x1="588" y1="136" x2="646" y2="136" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <text x="615" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">3/s</text>
  <g fill="#2f7d4f" opacity=".82">
    <circle cx="672" cy="106" r="9"/><circle cx="696" cy="106" r="9"/><circle cx="720" cy="106" r="9"/><circle cx="744" cy="106" r="9"/><circle cx="768" cy="106" r="9"/><circle cx="792" cy="106" r="9"/><circle cx="816" cy="106" r="9"/><circle cx="840" cy="106" r="9"/><circle cx="864" cy="106" r="9"/><circle cx="888" cy="106" r="9"/>
    <circle cx="672" cy="134" r="9"/><circle cx="696" cy="134" r="9"/><circle cx="720" cy="134" r="9"/><circle cx="744" cy="134" r="9"/><circle cx="768" cy="134" r="9"/><circle cx="792" cy="134" r="9"/><circle cx="816" cy="134" r="9"/><circle cx="840" cy="134" r="9"/><circle cx="864" cy="134" r="9"/><circle cx="888" cy="134" r="9"/>
    <circle cx="672" cy="162" r="9"/><circle cx="696" cy="162" r="9"/><circle cx="720" cy="162" r="9"/><circle cx="744" cy="162" r="9"/><circle cx="768" cy="162" r="9"/><circle cx="792" cy="162" r="9"/><circle cx="816" cy="162" r="9"/><circle cx="840" cy="162" r="9"/><circle cx="864" cy="162" r="9"/><circle cx="888" cy="162" r="9"/>
  </g>
  <text x="780" y="204" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">queue piles up: 540 people in 3 min</text>
  <text x="837" y="252" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Hundreds of slow waits recorded</text>
  <text x="837" y="280" text-anchor="middle" font-size="16" fill="#555">This is what real users experience</text>
</svg>`;

/* 2. Coordinated omission timeline (Slide 6). */
const coordOmission = () => {
  const x0 = 200, wT = 660; // 0s..20s => 33 px/s
  const p1 = x0 + 9 * 33, p2 = x0 + 12 * 33; // 497 .. 596
  let closedTicks = '', openTicks = '', queueBars = '';
  for (let x = x0 + 8; x < x0 + wT; x += 22) {
    if (x < p1 - 4 || x > p2 + 4) closedTicks += `<rect x="${x}" y="86" width="8" height="32" rx="2" fill="#336791" opacity=".8"/>`;
  }
  for (let x = x0 + 6; x < x0 + wT; x += 14) {
    const inP = x >= p1 && x <= p2 - 6;
    openTicks += `<rect x="${x}" y="${inP ? 182 : 198}" width="7" height="${inP ? 48 : 32}" rx="2" fill="${inP ? '#c0392b' : '#2f7d4f'}" opacity=".85"/>`;
  }
  for (let i = 0; i < 6; i++) {
    const h = 10 + i * 7;
    queueBars += `<rect x="${p1 + 6 + i * 15}" y="${178 - h}" width="11" height="${h}" rx="2" fill="#e08a1e" opacity=".85"/>`;
  }
  return `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
    <rect x="${p1}" y="38" width="${p2 - p1}" height="236" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="${(p1 + p2) / 2}" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">3 s freeze (docker pause)</text>

    <!-- Row 1: Closed -->
    <rect x="6" y="58" width="180" height="86" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
    <text x="96" y="94" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Closed model</text>
    <text x="96" y="122" text-anchor="middle" font-size="16" fill="#555">10 VUs loop</text>
    <line x1="${x0}" y1="102" x2="${x0 + wT}" y2="102" stroke="#bfbfbf" stroke-width="2"/>
    ${closedTicks}
    <text x="${(p1 + p2) / 2}" y="97" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">0 sent</text>
    <text x="${(p1 + p2) / 2}" y="119" text-anchor="middle" font-size="16" fill="#a52a1d">(omitted!)</text>
    <rect x="880" y="58" width="224" height="86" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="992" y="95" text-anchor="middle" font-size="23" font-weight="800" fill="#c0392b">p99 = 62 ms</text>
    <text x="992" y="124" text-anchor="middle" font-size="16" fill="#555">3,251 req · hides stall</text>

    <!-- Row 2: Open -->
    <rect x="6" y="172" width="180" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="96" y="208" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Open model</text>
    <text x="96" y="236" text-anchor="middle" font-size="16" fill="#555">200 req/s</text>
    <line x1="${x0}" y1="214" x2="${x0 + wT}" y2="214" stroke="#bfbfbf" stroke-width="2"/>
    ${queueBars}${openTicks}
    <rect x="880" y="172" width="224" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="992" y="209" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">p99 = 2,973 ms</text>
    <text x="992" y="238" text-anchor="middle" font-size="16" fill="#555">3,715 req · real wait</text>

    <!-- Time axis -->
    <line x1="${x0}" y1="274" x2="${x0 + wT}" y2="274" stroke="#666" stroke-width="2"/>
    <text x="${x0}" y="298" text-anchor="middle" font-size="16" fill="#555">0 s</text>
    <text x="${p1}" y="298" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">9 s</text>
    <text x="${p2}" y="298" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">12 s</text>
    <text x="${x0 + wT}" y="298" text-anchor="middle" font-size="16" fill="#555">20 s</text>
  </svg>`;
};

/* 3. Cold JVM JIT warm-up bars (Slide 8). */
const jitWarmup = () => {
  const rows = [
    ['Run 1 (cold JVM)', 73, 170, '#c0392b', '#e89990'],
    ['Run 2 (warming)', 8.1, 17, '#e08a1e', '#f3c58b'],
    ['Run 3 (warm JIT)', 5.7, 11, '#2f7d4f', '#92cba9'],
  ];
  const sc = 3.7; // 170ms * 3.7 = 629px
  let s = `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">`;
  rows.forEach(([lbl, p99, mx, c1, c2], i) => {
    const y = 12 + i * 64;
    const w1 = Math.max(18, Math.round(p99 * sc)), w2 = Math.max(24, Math.round(mx * sc));
    s += `<text x="195" y="${y + 32}" text-anchor="end" font-size="19" font-weight="800" fill="${c1}">${lbl}</text>`;
    s += `<rect x="210" y="${y + 2}" width="${w1}" height="22" rx="4" fill="${c1}"/>`;
    s += `<text x="${218 + w1}" y="${y + 19}" font-size="16" font-weight="700" fill="${c1}">p99: ${p99} ms</text>`;
    s += `<rect x="210" y="${y + 28}" width="${w2}" height="22" rx="4" fill="${c2}"/>`;
    s += `<text x="${218 + w2}" y="${y + 45}" font-size="16" fill="#555">max: ${mx} ms</text>`;
  });
  s += `<rect x="750" y="92" width="350" height="100" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>`;
  s += `<text x="925" y="126" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">p99 drops 13× (max 15×)</text>`;
  s += `<text x="925" y="155" text-anchor="middle" font-size="17" fill="#333">73 ms → 8.1 ms → 5.7 ms</text>`;
  s += `<text x="925" y="180" text-anchor="middle" font-size="16" fill="#555">same load, right after startup</text>`;
  return s + '</svg>';
};

/* 4. Three-stage EXPLAIN progression (Slide 10). */
const explainSteps = () => {
  const st = [
    ['1. No B-tree index', 'Parallel Seq Scan (2 workers) on 200k rows', '66,665 rows removed / worker · 3,547 buffers', '15.476 ms', 'baseline', '#c0392b', '#fdf0ee'],
    ['2. Index (lab_id, start_at)', 'Bitmap Index + Heap Scan on bookings_lab_start', 'start_at &lt; day_end still hits old rows (6,872 removed)', '2.600 ms', '6× faster', '#b85a2b', '#fff7ef'],
    ['3. + BR-04 (day − 4 h)', 'Index Scan with tight 28-hour start_at range', 'max booking = 240 min ⇒ only 4 rows removed!', '0.068 ms', '227× faster', '#1f6b40', '#f1f9f4'],
  ];
  let s = `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">` +
    `<defs><marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  st.forEach(([h, l1, l2, ms, sub, m, bg], i) => {
    const y = 6 + i * 112;
    s += `<rect x="6" y="${y}" width="1098" height="88" rx="12" fill="${bg}" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="26" y="${y + 52}" font-size="21" font-weight="800" fill="${m}">${h}</text>`;
    s += `<line x1="306" y1="${y + 14}" x2="306" y2="${y + 74}" stroke="${m}" stroke-width="1.5" opacity=".35"/>`;
    s += `<text x="326" y="${y + 38}" font-size="18" font-weight="700" fill="#262626">${l1}</text>`;
    s += `<text x="326" y="${y + 66}" font-size="16" fill="#555">${l2}</text>`;
    s += `<rect x="910" y="${y + 12}" width="178" height="64" rx="10" fill="#fff" stroke="${m}" stroke-width="2"/>`;
    s += `<text x="999" y="${y + 42}" text-anchor="middle" font-size="22" font-weight="800" fill="${m}">${ms}</text>`;
    s += `<text x="999" y="${y + 65}" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
    if (i < 2) s += `<line x1="555" y1="${y + 90}" x2="555" y2="${y + 109}" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>`;
  });
  return s + '</svg>';
};

/* 5. JFR latency drops + Flame Graph diagram (Slide 14). */
const jfrAndFlame = () => {
  const bars = [
    ['Baseline', 190, 417, '#c0392b', '#ebb0a8'],
    ['3 code fixes', 138, 333, '#e08a1e', '#f4cca0'],
    ['+ no FETCH', 69, 94, '#2f7d4f', '#9ad0b0'],
  ];
  const sc = 0.77; // 417 * 0.77 = 321px
  let left = `<rect x="4" y="4" width="538" height="328" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>` +
    `<text x="273" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Monthly report (25,001 rows · 4 req/s)</text>`;
  bars.forEach(([lbl, p50, p95, c1, c2], i) => {
    const y = 60 + i * 80;
    const w1 = Math.round(p50 * sc), w2 = Math.round(p95 * sc);
    left += `<text x="128" y="${y + 34}" text-anchor="end" font-size="18" font-weight="800" fill="${c1}">${lbl}</text>`;
    left += `<rect x="138" y="${y + 4}" width="${w1}" height="24" rx="4" fill="${c1}"/>`;
    left += `<text x="${146 + w1}" y="${y + 22}" font-size="16" font-weight="700" fill="${c1}">${p50} ms</text>`;
    left += `<rect x="138" y="${y + 32}" width="${w2}" height="24" rx="4" fill="${c2}"/>`;
    left += `<text x="${146 + w2}" y="${y + 50}" font-size="16" fill="#555">${p95} ms</text>`;
  });
  left += `<rect x="138" y="302" width="18" height="14" rx="3" fill="#555"/><text x="162" y="315" font-size="16" fill="#404040">p50 (median)</text>`;
  left += `<rect x="295" y="302" width="18" height="14" rx="3" fill="#bbb"/><text x="319" y="315" font-size="16" fill="#404040">p95 (tail)</text>`;

  const boxF = (x, y, w, bg, fg, t) =>
    `<rect x="${x}" y="${y}" width="${w}" height="42" rx="6" fill="${bg}" stroke="#fff" stroke-width="2"/>` +
    `<text x="${x + w / 2}" y="${y + 27}" text-anchor="middle" font-size="16" font-weight="700" fill="${fg}">${t}</text>`;

  const right = `<rect x="564" y="4" width="542" height="328" rx="12" fill="#eef4fa" stroke="#c9dbec" stroke-width="2"/>` +
    `<text x="835" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Flame graph (width = share of CPU)</text>` +
    `<text x="690" y="76" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">biggest surprise win ↓</text>` +
    boxF(584, 90, 212, '#c0392b', '#fff', 'ds-micrometer') +
    boxF(798, 90, 122, '#e08a1e', '#fff', 'TypeDesc.') +
    boxF(922, 90, 164, '#336791', '#fff', 'Pattern.atom') +
    boxF(584, 136, 212, '#d9534f', '#fff', 'AOP Proxy / FETCH') +
    boxF(798, 136, 122, '#f0ad4e', '#262626', 'RowMapper') +
    boxF(922, 136, 164, '#5b8fb9', '#fff', 'Pattern.compile') +
    boxF(584, 182, 336, '#e08a1e', '#fff', 'JdbcClient.list()  [ResultSet loop]') +
    boxF(922, 182, 164, '#336791', '#fff', 'for (Dong d)') +
    boxF(584, 228, 502, '#b85a2b', '#fff', 'BaoCao.tao()  —  100% of sampled CPU') +
    `<text x="835" y="294" text-anchor="middle" font-size="16" fill="#404040">Stack grows upward; read widths, not height.</text>` +
    `<text x="835" y="317" text-anchor="middle" font-size="16" fill="#555">Cutting FETCH dropped p50 138 → 69 ms (p95 333 → 94 ms)</text>`;

  return `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">${left}${right}</svg>`;
};

/* 6. ReDoS quadratic latency curve (Slide 16). */
const redosCurve = () => {
  // Real points: (1k, 7ms), (5k, 153ms), (10k, 656ms), (20k, 2098ms), (40k, 9613ms)
  // X: 80..590 (510px => 12.75px per 1k), Y: 252..34 (218px => 21.8px per 1s)
  const pts = [
    [1, 0.007, '7 ms', 15, -14],
    [5, 0.153, '153 ms', 18, -22],
    [10, 0.656, '656 ms', 16, -24],
    [20, 2.098, '2,098 ms', -44, -14],
    [40, 9.613, '9,613 ms', -76, 6],
  ];
  const px = (k) => Math.round(80 + k * 12.75);
  const py = (sec) => Math.round(252 - sec * 21.8);
  const poly = pts.map(([k, s]) => `${px(k)},${py(s)}`).join(' ');
  let dots = '';
  pts.forEach(([k, sec, lbl, dx, dy]) => {
    const x = px(k), y = py(sec);
    dots += `<circle cx="${x}" cy="${y}" r="6.5" fill="#c0392b" stroke="#fff" stroke-width="2"/>`;
    dots += `<text x="${x + dx}" y="${y + dy}" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">${lbl}</text>`;
  });
  return `<svg viewBox="0 0 640 302" width="640" height="302" font-family="Arial">
    <rect x="4" y="4" width="632" height="294" rx="12" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
    <!-- Grid -->
    <line x1="80" y1="252" x2="604" y2="252" stroke="#404040" stroke-width="2.5"/>
    <line x1="80" y1="252" x2="80" y2="26" stroke="#404040" stroke-width="2.5"/>
    <line x1="80" y1="143" x2="604" y2="143" stroke="#eee" stroke-width="1.5"/>
    <line x1="80" y1="34" x2="604" y2="34" stroke="#eee" stroke-width="1.5"/>
    <text x="70" y="257" text-anchor="end" font-size="16" fill="#555">0s</text>
    <text x="70" y="148" text-anchor="end" font-size="16" fill="#555">5s</text>
    <text x="70" y="40" text-anchor="end" font-size="16" fill="#555">10s</text>
    <text x="208" y="276" text-anchor="middle" font-size="16" fill="#555">10k</text>
    <text x="335" y="276" text-anchor="middle" font-size="16" fill="#555">20k</text>
    <text x="584" y="276" text-anchor="middle" font-size="16" fill="#555">40k chars</text>
    <polyline points="${poly}" fill="none" stroke="#c0392b" stroke-width="4" stroke-linejoin="round"/>
    ${dots}
    <rect x="104" y="34" width="280" height="92" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
    <text x="244" y="64" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">O(n²) backtracking</text>
    <text x="244" y="90" text-anchor="middle" font-size="16" fill="#333">1 × 40 KB request → 9.6 s</text>
    <text x="244" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">4 requests → 199.55% CPU</text>
  </svg>`;
};

export const slides = lamDeck({ chuong: 'Chapter 16 — Performance and load…', bai: '16.3' }, [
  {
    cover: true,
    t: 'Load testing<br>and profiling',
    sub: 'Measure like real users, find bottlenecks with data —<br>k6, pg_stat_statements, EXPLAIN, JFR &amp; ReDoS.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
${flow([
  { t: '1. Load test', s: 'k6 open model + CI gate', mau: '#336791' },
  { t: '2. Honest data', s: 'warm JVM · p95 / p99', mau: '#e08a1e' },
  { t: '3. Profile', s: 'pg_stat + EXPLAIN · JFR', mau: '#b85a2b' },
  { t: '4. Fix & verify', s: 'measure before & after', mau: '#2f7d4f' },
], { h: 132, fs: 21 })}
<ul>
<li>Write a <b>k6</b> load test with realistic user mix, open arrival rate, and <b>CI thresholds</b></li>
<li>Avoid the two classic measurement lies: <b>coordinated omission</b> and a <b>cold JVM</b></li>
<li>Pinpoint SQL bottlenecks with ${c('pg_stat_statements')} + ${c('EXPLAIN (ANALYZE, BUFFERS)')}</li>
<li>Profile JVM CPU in production with <b>Java Flight Recorder (JFR)</b> — and read flame graphs</li>
<li>Defend against <b>ReDoS</b> (Cloudflare’s 2019 outage reproduced on LabFlow)</li>
</ul>
${box('Engineering rule', '“It feels slow” is not a bug report, and “I added a cache, it feels faster” is not a fix. Measure before, profile, fix, measure after.', 'lam')}`,
  },

  {
    t: 'Everyday example first: timing a coffee shop',
    body: `
${coffeeShop()}
${two(
  box('Closed model (Method A)', 'Ten friends send–wait–send. During a 3-minute stall they stop ordering — so the stall barely dents p99.', 'do2'),
  box('Open model (Method B)', 'Customers keep arriving at 3/sec regardless of the stall. Everyone who arrives during the pause waits — matching production.', 'xanh'),
)}`,
  },

  {
    t: 'A load test that looks like users (labflow.js)',
    body: `
${js(`export const options = {
  scenarios: { doc: {
    executor: 'ramping-arrival-rate', startRate: 0, timeUnit: '1s',
    preAllocatedVUs: 50, maxVUs: 500,
    stages: [{ target: RATE, duration: '10s' }, { target: RATE, duration: '30s' }],
  } },
  thresholds: {
    http_req_failed: ['rate<0.01'],           checks: ['rate>0.99'],
    'http_req_duration{loai:lich}': ['p(95)<200'],
    'http_req_duration{loai:cua-toi}': ['p(95)<200'],
  },
  summaryTrendStats: ['avg', 'p(50)', 'p(95)', 'p(99)', 'max'],
};`, { sm: true, hl: [3, 5, 7, 9] })}
<ul style="font-size:21px">
<li>${c('setup()')} runs <b>once</b> before measuring: 20 accounts, 20 JWT tokens (login is outside the test)</li>
<li><b>Mix of tagged reads</b>: 20% ${c('/labs')}, 60% ${c('/bookings/schedule')} (${c('lich')}), 20% ${c('/bookings/mine')} (${c('cua-toi')})</li>
<li><b>Thresholds</b> turn performance into a contract: breach any rule ⇒ k6 exits <b>99</b> ⇒ CI turns red</li>
</ul>`,
  },

  {
    t: 'Reading real k6 output (200 req/s)',
    body: `
${term(`$ k6 run labflow.js -e RATE=200 -e MK="$MAT_KHAU_SV"
  █ THRESHOLDS
    ✓ checks                           rate=100.00%    ('rate>0.99')
    ✓ http_req_duration{loai:cua-toi}  p(95)=11.03ms   ('p(95)<200')
    ✓ http_req_duration{loai:lich}     p(95)=29.68ms   ('p(95)<200')
    ✓ http_req_failed                  rate=0.28%      ('rate<0.01')
  █ TOTAL RESULTS
    http_req_duration..........: avg=13.71ms p(50)=12.69ms p(95)=27.23ms p(99)=84.81ms max=465.84ms
      { loai:cua-toi }.........: avg=5.72ms  p(50)=3.07ms  p(95)=11.03ms p(99)=51.94ms max=246.97ms
      { loai:lich }............: avg=18.84ms p(50)=15.44ms p(95)=29.68ms p(99)=92.37ms max=465.84ms
    http_req_failed............: 0.28%   20 out of 7039
    http_reqs..................: 7039    168.24/s          # k6 exit code: 0`, { sm: true, hl: [5, 9, 10, 11], title: 'k6 2.4.0 · labflow.js (LabFlow · 200k bookings)' })}
${two(
  box('Read failures before trusting latency', 'The 20 failed calls (0.28%) are <b>HTTP 409</b> from <code>register</code> in <code>setup()</code> on existing accounts — always explain every error.', ''),
  box('Never decide with avg', 'Overall avg is 13.71 ms, while schedule p95 is <b>29.68 ms</b>, p99 <b>92.37 ms</b>, max <b>465.84 ms</b>. Thresholds check percentiles.', 'lam'),
)}`,
  },

  {
    t: 'Mistake #1: Coordinated omission (3 s server freeze)',
    body: `
${coordOmission()}
<p style="font-size:22px;margin:0">Same 50 ms endpoint, same 3-second freeze (${c('docker pause')} — like a stop-the-world GC pause or a noisy VM neighbour). The closed tool paused <i>with</i> the server and omitted the requests users would have sent.</p>
${box('Coordinated omission (coined by Gil Tene)', 'Closed-model tools hide latency spikes by slowing down when the server slows down — reporting <b>62 ms</b> when real users waited <b>2,973 ms</b>.', 'do2')}`,
  },

  {
    t: 'Closed vs open model: real dung.js output',
    body: `
${js(`scenarios: { s: __ENV.MO
  ? { executor: 'constant-arrival-rate', rate: 200, timeUnit: '1s', duration: '20s',
      preAllocatedVUs: 50, maxVUs: 1000 }        // OPEN model
  : { executor: 'constant-vus', vus: 10, duration: '20s' } },  // CLOSED model`, { sm: true, hl: [2, 4] })}
${term(`$ k6 run dung.js        # + 3 s docker pause at t=9s
CLOSED (10 VUs)     3251 req  avg  61  p50 52  p95 56  p99    62  max 3090 ms

$ k6 run dung.js -e MO=1 # + same 3 s docker pause at t=9s
OPEN   (200 req/s)  3715 req  avg 156  p50 51  p95 56  p99  2973  max 3101 ms`, { sm: true, hl: [2, 5], title: 'k6 · /api/v1/demo16/cho?ms=50' })}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Closed tools</b>: ${c('wrk')}, ${c('ab')}, k6 ${c('constant-vus')} — fine for max throughput, <b>wrong</b> for user latency under stalls.</p>`,
  `<p style="font-size:19px;margin:0"><b>Open tools</b>: k6 ${c('constant-arrival-rate')} / ${c('ramping-arrival-rate')}, ${c('wrk2')} — use when asking “what do users see?”.</p>`,
)}`,
  },

  {
    t: 'Mistake #2: Measuring a cold JVM (JIT warm-up)',
    body: `
${jitWarmup()}
${term(`$ taimo "run 1 (cold)" "/api/v1/demo16/db" 50 10s
run 1 (cold)  501 req  50.1 req/s  err 0.0%  p50 3.6  p95 11.0  p99 73.0  max 170 ms
run 2         501 req  50.1 req/s  err 0.0%  p50 2.4  p95  5.3  p99  8.1  max  17 ms
run 3         500 req  50.0 req/s  err 0.0%  p50 2.0  p95  4.2  p99  5.7  max  11 ms`, { sm: true, hl: [2, 4], title: 'LabFlow · 3 consecutive runs right after startup' })}
${box('Warm-up rule', 'Java starts by interpreting bytecode and compiles hot methods with the <b>JIT</b> while running. Never compare Run 1 of A with Run 3 of B — ramp up first (10 s in <code>labflow.js</code>) or discard the first minute.', 'xanh')}`,
  },

  {
    t: 'Finding DB bottlenecks: pg_stat_statements',
    body: `
${term(`$ psql -c "select calls, round(mean_exec_time::numeric,2) as mean_ms,
   round(total_exec_time::numeric) as total_ms, left(query, 55) as sql
   from pg_stat_statements order by total_exec_time desc limit 4"
 calls | mean_ms | total_ms | sql
-------+---------+----------+---------------------------------------------------------
  3005 |   10.93 |    32845 | select b1_0.id,b1_0.end_at,b1_0.idempotency_key,b1_0.la…
  5000 |    0.01 |       43 | BEGIN READ ONLY
   987 |    0.04 |       36 | select l1_0.id,l1_0.building,l1_0.capacity,l1_0.code,…
  1008 |    0.02 |       21 | select b1_0.id,b1_0.end_at,b1_0.idempotency_key,b1_0.la…
(4 rows)`, { sm: true, hl: [6], title: 'PostgreSQL 16 · RATE=200 for 20 s (200,000 bookings)' })}
${two(
  box('One query owns 99.7% of DB time', 'The schedule query ate <b>32.8 s</b> of DB time during a 20 s test (<b>10.93 ms × 3,005 calls</b>). Everything else is noise.', 'do2'),
  box('Sort by total_exec_time', 'A <b>10 ms</b> query called 3,000 times beats a <b>2 s</b> report called once. Always start with total impact, not slowest single run.', 'xanh'),
)}
${cap('Next step: run <b>EXPLAIN (ANALYZE, BUFFERS)</b> on that #1 statement — do not guess which index to add.')}`,
  },

  {
    t: 'EXPLAIN (ANALYZE, BUFFERS): 15.5 ms → 0.068 ms',
    body: `
${explainSteps()}
${box('Why the GiST index did not help — and why BR-04 did', 'Chapter 7’s exclusion constraint uses a GiST index on a <code>tsrange</code> expression, which <code>start_at &lt; :to AND end_at &gt; :from</code> cannot use. Adding domain rule <b>BR-04</b> (max booking = 240 min ⇒ <code>start_at &gt;= day − 4h</code>) cuts scanned rows from 6,877 to 9.', 'xanh')}`,
  },

  {
    t: 'Verifying the database fix under k6 load',
    body: `
${term(`-- Before: Parallel Seq Scan on bookings b  (2 workers)
   Rows Removed by Filter: 66665    Buffers: shared hit=3547
   Execution Time: 15.476 ms

-- After CREATE INDEX bookings_lab_start ON bookings (lab_id, start_at) + BR-04 bound:
   Index Scan using bookings_lab_start on bookings b
   Index Cond: (lab_id = 1 AND start_at >= '2023-05-09 20:00' AND start_at < '2023-05-11')
   Rows Removed by Filter: 4        Execution Time: 0.068 ms`, { sm: true, hl: [3, 8], title: 'psql · EXPLAIN (ANALYZE, BUFFERS, COSTS OFF)' })}
${bang(
  ['Metric (k6 RATE=200 · 20 s)', 'Before index', 'After (lab_id, start_at)', 'Result'],
  [
    [`k6 schedule p95 (${c('loai:lich')})`, '21.55 ms', '<b>7.32 ms</b>', '<span class="xanh">−66% latency</span>'],
    [`k6 my bookings p95 (${c('loai:cua-toi')})`, '4.68 ms', '<b>3.59 ms</b>', '<span class="xanh">−23% latency</span>'],
    [`${c('pg_stat_statements')} mean`, '10.93 ms', '<b>1.76 ms</b>', '<span class="xanh">6.2× faster</span>'],
    [`${c('pg_stat_statements')} total (20 s)`, '32,845 ms', '<b>5,219 ms</b>', '<span class="xanh">−84% DB time</span>'],
  ],
  { crit: true, co: 19 },
)}`,
  },

  {
    t: 'Finding JVM bottlenecks: BaoCao.java & JFR',
    body: `
${java(`// Monthly usage report for 1 lab (25,001 CONFIRMED bookings)
for (Dong d : ds) {
  String thang; boolean laDoAn;
  if (nhanh) {
    thang = d.startAt().format(THANG);                        // pre-built formatter
    laDoAn = DO_AN.matcher(d.purpose()).matches();            // Pattern compiled ONCE
  } else {
    thang = d.startAt().format(DateTimeFormatter.ofPattern("yyyy-MM"));   // per row!
    laDoAn = d.purpose().matches("(?i).*\\\\b(do an|đồ án|swp|capstone)\\\\b.*");
  }
  int p = (int) Duration.between(d.startAt(), d.endAt()).toMinutes();
  phut.merge(nhanh ? thang : String.format("%s", thang), p, Integer::sum); // extra!
}`, { sm: true, hl: [8, 9, 12] })}
${two(
  box('Baseline at 4 req/s (25,001 rows)', 'p50 = <b>190 ms</b> · p95 = <b>417 ms</b> · p99 = <b>534 ms</b> · max = <b>563 ms</b>. Three obvious suspects in the loop.', ''),
  box('Java Flight Recorder (JFR)', 'Built into the JDK. Samples thread stacks every 10–20 ms at <b>~1–2% overhead</b> (production-safe): <code>jcmd 1 JFR.start duration=20s …</code>', 'lam'),
)}`,
  },

  {
    t: 'What JFR actually found: the surprise culprit',
    body: `
${term(`$ jfr view hot-methods /jfr/bao-cao.jfr | head -16
Method                                                          Samples  Percent
--------------------------------------------------------------- -------  -------
java.lang.String.hashCode()                                          39    6.91%
org.springframework.aop.framework.JdkDynamicAopProxy.invoke(…)       38    6.74%
net.ttddyy.observation.tracing.DataSourceObservationListener…        24    4.26%
java.util.regex.Pattern.atom()                                       23    4.08%
net.ttddyy.observation.boot.SpringJdbcProxyFactory…                  20    3.55%`, { sm: true, hl: [4, 5, 6], title: 'jfr view hot-methods (baseline)' })}
${term(`$ jfr print --events jdk.ExecutionSample /jfr/bao-cao.jfr   # stack of HashMap.getNode
java.util.HashMap.getNode(Object) -> TypeDescriptor.valueOf -> ConversionService.convert
  -> SimplePropertyRowMapper.mapRow(ResultSet, int) -> DefaultJdbcClient…list()`, { sm: true, title: 'full stack trace of hottest sample' })}
${box('Never guess — the #1 cost was NOT our regex!', '<b>datasource-micrometer</b> (Ch 15, SQL spans) wrapped <code>ResultSet</code> in a proxy and fired an observation on every <code>next()</code>/<code>getXxx()</code> — <b>25,000 rows × 3 columns</b>!', 'do2')}`,
  },

  {
    t: 'Fixing the JVM hotspot & reading Flame Graphs',
    body: `
${jfrAndFlame()}
${box('Production fix & tooling', 'LabFlow sets <code>jdbc.includes=CONNECTION,QUERY</code>: traces still record every SQL statement and its duration, just not per-row FETCH events. Build flame graphs via <code>t/lua.py</code>, <b>async-profiler</b>, or IntelliJ’s profiler.', 'xanh')}`,
  },

  {
    t: 'Checklist for an honest measurement',
    giua: true,
    body: `
${icards([
  [iconSvg('<rect x="3" y="4" width="7" height="16" rx="1"/><rect x="14" y="4" width="7" height="16" rx="1"/>', '#336791'),
    'Separate load-gen CPUs',
    'Run k6 on its own CPUs (separate container with 2–3 CPUs) — otherwise you measure k6 fighting your app.'],
  [iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#2f7d4f'),
    'Production-sized data',
    'The schedule query took <b>0.1 ms</b> on 4 bookings and <b>11 ms</b> on <b>200,000</b>. Always seed realistic volume.'],
  [iconSvg('<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/>', '#e08a1e'),
    'Warm up · open model · 2×',
    'Warm up the JIT, use an arrival-rate executor, inspect errors + p95/p99, and run every version at least twice.'],
  [iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#b85a2b'),
    'Change 1 thing & log env',
    'Record CPU, versions, and data size. Background load shifts absolutes ±10%, while back-to-back comparisons hold.'],
], 2, { fs: 20 })}
${box('Performance ticket standard', 'Always write a before/after line: <i>“GET /schedule p95 at 200 req/s on staging data: 29.7 ms → 7.3 ms.”</i> Without it, a change is just an opinion.', 'lam')}`,
  },

  {
    t: 'Hacker corner: Cloudflare (2 July 2019) & ReDoS',
    body: `
${two(
  cot(
    `<p style="font-size:19px;margin:0"><b>Cloudflare, 2 Jul 2019</b>: WAF rule ${c('.*(?:.*=.*)')} pinned edge CPUs at 100% — <b>27 min</b> of global 502s. (<b>Stack Overflow, 20 Jul 2016</b>: 34 min, same family.)</p>`,
    java(`// LabFlow /kiem-muc-dich (blocks "a=b")
static final Pattern LOC =
  Pattern.compile(".*(?:.*=.*)");
boolean nghi = LOC.matcher(s).matches();`, { sm: true, hl: [3] }),
    `<p style="font-size:18px;margin:0;color:#555"><b>Java 21 note</b>: ${c('(a+)+')} runs in 0 ms (Java 9+ memoises), but polynomial ${c('.*(?:.*=.*)')} still explodes — and ${c('java.util.regex')} has <b>no timeout</b>.</p>`,
  ),
  redosCurve(),
  'r46',
)}
${term(`$ # 4 concurrent 40 KB inputs (no '='): unrelated cached endpoint stalls!
GET /labs/IOT-01 (cache): HTTP 200 after 1.163490s     |   App CPU: 199.55% (2 CPUs full)`, { sm: true, hl: [2], title: 'LabFlow · 4 × 40,000-char ReDoS attack' })}`,
  },

  {
    t: 'Defending against ReDoS',
    giua: true,
    body: `
${vsd(
  `<p style="font-size:19px;margin:0">Run ${c('.*(?:.*=.*)')} on an unbounded ${c('String purpose')} using ${c('java.util.regex')}.</p>
   <p style="font-size:18px;margin:8px 0 0;color:#555">4 × 40 KB requests saturate 2 CPUs (199.6%) and stall even cached endpoints to 1.16 s.</p>`,
  `<p style="font-size:19px;margin:0">Bound input with ${c('@Size(max = 200)')} + HTTP body limits; check ${c('s.contains("=")')} or use linear-time <b>RE2/J</b>.</p>
   <p style="font-size:18px;margin:8px 0 0;color:#555">Linear O(n) time — immune to backtracking DoS.</p>`,
)}
${steps([
  `<b>Limit input size before any regex</b>: ${c('@Size(max = 200)')} on DTO fields plus server request-body limits`,
  `<b>Avoid nested or adjacent wildcards</b>: never put ${c('.*')} next to ${c('.*')} — prefer plain string checks`,
  `<b>Use a linear-time engine (${kw('RE2/J')})</b> whenever patterns are complex or user-supplied`,
  `<b>Keep CPU profiling ready</b>: JFR puts ${c('java.util.regex.Pattern$…')} at the top within seconds`,
])}
${box('Treat every regex as untrusted code', 'Even on Java 21, <code>java.util.regex</code> has <b>no timeout</b> and still backtracks quadratically on adjacent wildcards. Cap length first, prefer plain string checks, and verify CPU spikes with JFR.', 'lam')}`,
  },

  {
    t: 'Compared with Node.js — and at work',
    giua: true,
    body: `
${bang(
  ['Dimension', 'Spring Boot (Java 21)', 'Node.js (Express)'],
  [
    ['Load testing', `${c('k6')} (open model), ${c('wrk2')}`, `${c('k6')} works the same; ${c('autocannon')} is closed (like wrk)`],
    ['CPU profiling', `<b>JFR</b> (${c('jcmd')}), async-profiler, IntelliJ`, `${c('node --cpu-prof')}, ${c('clinic flame')}, Chrome DevTools`],
    ['DB profiling', `${c('pg_stat_statements')} + ${c('EXPLAIN')}`, `Identical — ${c('pg_stat_statements')} + ${c('EXPLAIN')}`],
    ['Cold start / JIT', 'JVM compiles hot bytecode', 'V8 warms up too (Ignition → TurboFan)'],
    ['ReDoS impact', 'Pins worker threads &amp; CPUs', 'Blocks the <b>single event loop</b> (hurts even more)'],
  ],
  { crit: true, co: 20 },
)}
${cap('<b>At work</b> — habits to keep on every backend service:')}
${cards([
  ['k6 thresholds in CI', 'Keep a load script in the repo (nightly / pre-release) — a red threshold catches regressions before users do.'],
  ['Enable pg_stat_statements', 'Turn it on in every PostgreSQL you own; it is always the first query of any database investigation.'],
  ['Staging JFR + ticket proof', 'Archive a staging JFR recording each release, and close performance tickets with a before → after p95 line.'],
], 3)}`,
  },

  {
    t: 'Exercise: design, index & diagnose',
    body: `
${steps([
  `Add <b>5% booking writes</b> (with ${c('Idempotency-Key')}) to ${c('labflow.js')} using 20 accounts. What breaks with Chapter 13’s rate limiter &amp; Chapter 7’s exclusion constraint?`,
  `Add the <b>BR-04 lower bound</b> (${c('from.minusMinutes(240)')}) to the schedule JPQL and write the Flyway migration for ${c('(lab_id, start_at)')}.`,
  `JFR shows <b>40% samples in ${c('com.fasterxml.jackson…')}</b> on ${c('GET /bookings/mine?size=100')}. Name two possible causes and how to confirm each.`,
])}
${box('Solutions',
  `<b>1)</b> Limit is 5 bookings/min per account → <b>429</b> at 200 req/s: seed hundreds of accounts in <code>setup()</code> (or disable the limiter via a test profile &amp; note it) and use distinct slots to avoid <b>409</b>.<br>` +
  `<b>2)</b> Add <code>b.startAt &gt;= :tuSom</code>; migrate with <code>CREATE INDEX CONCURRENTLY</code> in a non-transactional migration on large prod tables.<br>` +
  `<b>3)</b> Huge/lazy-loaded JSON payload (check SQL count per request + smaller page) or creating a new <code>ObjectMapper</code> per request (check <code>jfr view allocation-by-class</code>).`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>What is <b>coordinated omission</b>, and how did it distort the 3-second freeze test?</li>
<li>Why do we sort ${c('pg_stat_statements')} by ${c('total_exec_time')} instead of the slowest single query?</li>
<li>An endpoint is slow in production. Walk through the exact order of tools you use to diagnose and verify a fix.</li>
</ol>
${box('Answers',
  '<b>1)</b> A closed-model generator pauses with the server and omits user requests — reporting p99 <b>62 ms</b> instead of <b>2,973 ms</b>.<br>' +
  '<b>2)</b> A 10 ms query called 3,000 times (32.8 s total) hurts far more than a 2 s report called once.<br>' +
  '<b>3)</b> Metrics/traces to isolate layer → <code>pg_stat_statements</code> + <code>EXPLAIN ANALYZE</code> for SQL → <b>JFR</b> (or async-profiler) for JVM CPU → re-run load test to verify.', 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>Test like users: <b>open model</b>, <b>warm JVM</b>, real data, <b>CI thresholds</b></li>
<li>Closed tools &amp; cold JVMs lie: p99 <b>62 vs 2,973 ms</b> · <b>73 → 5.7 ms</b></li>
<li>Profile DB first: ${c('pg_stat_statements')} + ${c('EXPLAIN')} (<b>15.5 → 0.068 ms</b>)</li>
<li>Profile JVM with <b>JFR</b>: dropping FETCH cut p50 <b>190 → 69 ms</b></li>
<li><b>ReDoS</b>: bound input, avoid ${c('.*.*')}, use RE2/J · Next: <b>16.4 — Spring vs Node</b></li>
</ul>
${box('Go deeper', 'k6 Open vs Closed models · JDK 21 Flight Recorder guide · Cloudflare July 2, 2019 outage post-mortem (details &amp; fixes).', 'lam')}`,
  },
]);
