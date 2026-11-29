/**
 * sb-02-1 — Spring Boot · Chapter 2 · Lesson 2.1 "The Stream API" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Mọi mã nguồn và output lấy từ bài web (chạy thật 18/11/2026 trên Temurin 21.0.12.1, container 4 CPU, Node.js 22.22.2).
 */
import {
  lamDeck, java, js, term, runJava,
  tbl, bang, two, cot, box, cards, icards, iconSvg, steps, vsd, c, cap,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-02-1',
  code: 'SB 2.1',
  title: 'The Stream API',
  sub: 'filter · map · collect · laziness · parallel · when to use for',
};

/* SVG 1 — Coffee-shop assembly line (Slide 3). */
const coffeeLine = () => {
  const st = [
    { x: 10,  c: '#336791', bg: '#eef4fa', n: '1. Cashier',      op: 'Source',       d: 'takes orders' },
    { x: 295, c: '#e08a1e', bg: '#fff7ef', n: '2. Filter bar',   op: 'filter()',     d: 'drops cancelled' },
    { x: 580, c: '#2f7d4f', bg: '#f1f9f4', n: '3. Milk station', op: 'map()',        d: 'adds steamed milk' },
    { x: 865, c: '#b85a2b', bg: '#fdf3ec', n: '4. Counter',      op: 'Terminal op',  d: 'hands cup to guest' },
  ];
  const w = 235;
  let s = `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
    <defs>
      <marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
      </marker>
      <marker id="arPull" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
      </marker>
    </defs>`;
  st.forEach((b, i) => {
    const cx = b.x + w / 2;
    s += `<rect x="${b.x}" y="12" width="${w}" height="156" rx="14" fill="${b.bg}" stroke="${b.c}" stroke-width="3"/>`;
    s += `<rect x="${b.x + 18}" y="24" width="${w - 36}" height="32" rx="8" fill="${b.c}"/>`;
    s += `<text x="${cx}" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">${b.n}</text>`;
    s += `<text x="${cx}" y="102" text-anchor="middle" font-size="22" font-weight="800" fill="${b.c}" font-family="Menlo,monospace">${b.op}</text>`;
    s += `<text x="${cx}" y="138" text-anchor="middle" font-size="18" fill="#444">${b.d}</text>`;
    if (i < 3) {
      s += `<line x1="${b.x + w + 5}" y1="90" x2="${b.x + w + 45}" y2="90" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar1)"/>`;
    }
  });
  // Bottom pull-demand arrow (laziness)
  s += `<path d="M982,170 L982,212 L128,212 L128,171" fill="none" stroke="#336791" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#arPull)"/>`;
  s += `<rect x="275" y="194" width="560" height="36" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>`;
  s += `<text x="555" y="218" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Customer waits → pulls one cup at a time (lazy &amp; short-circuiting)</text>`;
  return s + '</svg>';
};

/* SVG 2 — Stream pipeline anatomy (Slide 4). */
const pipelineSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="10" width="314" height="190" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="8" y="10" width="314" height="46" rx="14" fill="#336791"/>
  <text x="165" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">1 · SOURCE</text>
  <text x="165" y="84" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">list.stream()</text>
  <text x="165" y="112" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">Stream.of(…) · Files.lines</text>
  <text x="165" y="140" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">IntStream.range(0, n)</text>
  <text x="165" y="168" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">map.entrySet().stream()</text>

  <line x1="326" y1="105" x2="370" y2="105" stroke="#b85a2b" stroke-width="4" marker-end="url(#ar2)"/>

  <rect x="376" y="10" width="328" height="190" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="376" y="10" width="328" height="46" rx="14" fill="#e08a1e"/>
  <text x="540" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">2 · INTERMEDIATE (0..N)</text>
  <text x="540" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">lazy — returns a new Stream</text>
  <text x="540" y="116" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">filter · map · flatMap</text>
  <text x="540" y="146" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">distinct · sorted · peek</text>
  <text x="540" y="176" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">limit · skip · mapToInt</text>

  <line x1="708" y1="105" x2="752" y2="105" stroke="#b85a2b" stroke-width="4" marker-end="url(#ar2)"/>

  <rect x="758" y="10" width="344" height="190" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="758" y="10" width="344" height="46" rx="14" fill="#2f7d4f"/>
  <text x="930" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">3 · TERMINAL (1)</text>
  <text x="930" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">triggers execution &amp; closes</text>
  <text x="930" y="116" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">toList · collect · reduce</text>
  <text x="930" y="146" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">sum · count · min / max</text>
  <text x="930" y="176" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">findFirst · anyMatch · forEach</text>
</svg>`;

/* SVG 3 — map vs flatMap (Slide 6). */
const mapVsFlatMap = () => `<svg viewBox="0 0 1110 144" width="1110" height="144" font-family="Arial">
  <defs>
    <marker id="ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#404040"/>
    </marker>
  </defs>
  <rect x="4" y="6" width="526" height="132" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="267" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">map: 1 element → 1 element</text>
  <rect x="26" y="54" width="60" height="36" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/><text x="56" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">B1</text>
  <rect x="96" y="54" width="60" height="36" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/><text x="126" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">B2</text>
  <rect x="166" y="54" width="60" height="36" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/><text x="196" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">B3</text>
  <line x1="234" y1="72" x2="296" y2="72" stroke="#404040" stroke-width="3" marker-end="url(#ar3)"/>
  <text x="265" y="62" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">map</text>
  <rect x="306" y="54" width="64" height="36" rx="7" fill="#336791"/><text x="338" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">"an"</text>
  <rect x="378" y="54" width="64" height="36" rx="7" fill="#336791"/><text x="410" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">"binh"</text>
  <rect x="450" y="54" width="64" height="36" rx="7" fill="#336791"/><text x="482" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">"chi"</text>
  <text x="267" y="122" text-anchor="middle" font-size="16" fill="#555">3 bookings in → 3 student names out</text>

  <rect x="556" y="6" width="550" height="132" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="831" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">flatMap: 1 element → stream → flattened</text>
  <rect x="574" y="54" width="106" height="36" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="627" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">[B1, B3]</text>
  <rect x="688" y="54" width="96" height="36" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="736" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">[B2]</text>
  <line x1="792" y1="72" x2="872" y2="72" stroke="#404040" stroke-width="3" marker-end="url(#ar3)"/>
  <text x="832" y="62" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">flatMap</text>
  <rect x="882" y="54" width="64" height="36" rx="7" fill="#2f7d4f"/><text x="914" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">B1</text>
  <rect x="954" y="54" width="64" height="36" rx="7" fill="#2f7d4f"/><text x="986" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">B3</text>
  <rect x="1026" y="54" width="64" height="36" rx="7" fill="#2f7d4f"/><text x="1058" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">B2</text>
  <text x="831" y="122" text-anchor="middle" font-size="16" fill="#555">labs → each lab's bookings → one flat Stream&lt;Booking&gt;</text>
</svg>`;

/* SVG 4 — Vertical processing & short-circuiting (Slide 10). */
const verticalSvg = () => `<svg viewBox="0 0 1110 136" width="1110" height="136" font-family="Arial">
  <defs>
    <marker id="ar4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="8" y="6" width="235" height="124" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="125" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">1. "Lab AI"</text>
  <text x="125" y="68" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">filter("o") → false</text>
  <text x="125" y="106" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">✗ dropped (no map)</text>

  <rect x="262" y="6" width="388" height="124" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="456" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">2. "Lab IoT"</text>
  <rect x="278" y="46" width="114" height="36" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="335" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">filter ✓</text>
  <line x1="395" y1="64" x2="418" y2="64" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ar4)"/>
  <rect x="424" y="46" width="96" height="36" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="472" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">map ✓</text>
  <line x1="523" y1="64" x2="546" y2="64" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ar4)"/>
  <rect x="552" y="46" width="84" height="36" rx="7" fill="#e08a1e"/>
  <text x="594" y="70" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">STOP!</text>
  <text x="456" y="112" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">findFirst() returns "LAB IOT"</text>

  <rect x="668" y="6" width="434" height="124" rx="11" fill="#f5f5f5" stroke="#999" stroke-width="2.5" stroke-dasharray="8 6"/>
  <text x="885" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#666">3. "Lab Mạng"   &amp;   4. "Lab Robot"</text>
  <text x="885" y="74" text-anchor="middle" font-size="18" font-weight="700" fill="#555">NEVER TOUCHED</text>
  <text x="885" y="108" text-anchor="middle" font-size="16" fill="#666">Short-circuiting ops: findFirst · anyMatch · limit</text>
</svg>`;

/* SVG 5 — Lazy vertical vs Eager horizontal (Slide 11). */
const lazyVsEagerSvg = () => `<svg viewBox="0 0 1110 112" width="1110" height="112" font-family="Arial">
  <rect x="6" y="6" width="538" height="100" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="275" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Java Stream — lazy, vertical (1 pass)</text>
  <text x="275" y="66" text-anchor="middle" font-size="18" font-weight="700" fill="#333">2 filter calls + 1 map call · 0 intermediate lists</text>
  <text x="275" y="92" text-anchor="middle" font-size="16" fill="#555">Matters hugely on 1M rows streamed from a file</text>

  <rect x="566" y="6" width="538" height="100" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="835" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">JS Array — eager, horizontal (step by step)</text>
  <text x="835" y="66" text-anchor="middle" font-size="18" font-weight="700" fill="#333">4 filter calls + 2 map calls · 2 temp arrays</text>
  <text x="835" y="92" text-anchor="middle" font-size="16" fill="#555">filter() finishes the whole array before map() starts</text>
</svg>`;

/* SVG 6 — Benchmark bar chart for n=10,000,000 (Slide 14). */
const perfChartSvg = () => {
  // Max value = 11.89 ms -> bar width scale = 19.5 px/ms (max bar 232px, plenty of right margin)
  const sc = (ms) => Math.round(ms * 19.5);
  const rows = [
    { lbl: 'for',      r1: 6.74, r2: 8.86,  c: '#336791' },
    { lbl: 'stream',   r1: 8.85, r2: 11.89, c: '#e08a1e' },
    { lbl: 'parallel', r1: 3.70, r2: 7.09,  c: '#2f7d4f' },
  ];
  let s = `<svg viewBox="0 0 436 284" width="436" height="284" font-family="Arial">
    <rect x="2" y="2" width="432" height="280" rx="12" fill="#fafafa" stroke="#d5d5d5" stroke-width="2"/>
    <text x="218" y="30" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">n = 10,000,000 (lower is faster)</text>
    <rect x="112" y="42" width="16" height="12" rx="3" fill="#404040"/>
    <text x="134" y="53" font-size="16" fill="#444">Run 1</text>
    <rect x="220" y="42" width="16" height="12" rx="3" fill="#404040" opacity=".4"/>
    <text x="242" y="53" font-size="16" fill="#444">Run 2</text>`;
  rows.forEach((r, i) => {
    const y = 76 + i * 68;
    const w1 = sc(r.r1), w2 = sc(r.r2);
    s += `<text x="92" y="${y + 24}" text-anchor="end" font-size="18" font-weight="800" fill="${r.c}">${r.lbl}</text>`;
    s += `<rect x="104" y="${y}" width="${w1}" height="22" rx="4" fill="${r.c}"/>`;
    s += `<text x="${112 + w1}" y="${y + 17}" font-size="16" font-weight="700" fill="${r.c}">${r.r1.toFixed(2)} ms</text>`;
    s += `<rect x="104" y="${y + 26}" width="${w2}" height="22" rx="4" fill="${r.c}" opacity=".42"/>`;
    s += `<text x="${112 + w2}" y="${y + 43}" font-size="16" fill="#555">${r.r2.toFixed(2)} ms</text>`;
  });
  return s + '</svg>';
};

/* SVG 7 — Blocking I/O in ForkJoinPool.commonPool() (Slide 15). */
const starveSvg = () => {
  const lanes = ['worker-1', 'worker-2', 'worker-3', 'main (caller)'];
  const ticks = [
    [152, '0ms'], [365, '200ms'], [583, '400ms'], [801, '600ms'], [1014, '800ms'],
  ];
  let s = `<svg viewBox="0 0 1110 222" width="1110" height="222" font-family="Arial">
    <text x="16" y="24" font-size="17" font-weight="800" fill="#a52a1d">4 threads (4-CPU container) × 4 rounds × 200 ms = ~804 ms</text>
    <text x="1014" y="24" text-anchor="end" font-size="16" fill="#666">time (ms) →</text>`;
  lanes.forEach((name, r) => {
    const y = 36 + r * 33;
    s += `<text x="138" y="${y + 20}" text-anchor="end" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">${name}</text>`;
    for (let k = 0; k < 4; k++) {
      const x = 152 + k * 218;
      s += `<rect x="${x}" y="${y}" width="208" height="26" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>`;
      s += `<text x="${x + 104}" y="${y + 18}" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">call #${r + 1 + k * 4} · 200ms</text>`;
    }
  });
  ticks.forEach(([x, lbl]) => {
    s += `<text x="${x}" y="184" text-anchor="middle" font-size="16" fill="#666">${lbl}</text>`;
  });
  s += `<rect x="152" y="192" width="862" height="28" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.5"/>`;
  s += `<text x="583" y="211" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">Every other Spring request's parallel stream shares this same commonPool — and waits!</text>`;
  return s + '</svg>';
};

/* Crisp 24x24 thin-stroke SVG icons for icards. */
const icoFilter = iconSvg('<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>', '#336791');
const icoZap    = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#e08a1e');
const icoGauge  = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>', '#c0392b');
const icoScale  = iconSvg('<path d="M12 3v18M5 8h14M7 8l-3 7h6l-3-7zm10 0l-3 7h6l-3-7z"/>', '#2f7d4f');
const icoStop   = iconSvg('<circle cx="12" cy="12" r="9"/><line x1="8" y1="8" x2="16" y2="16"/>', '#c0392b');
const icoVars   = iconSvg('<line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="11" cy="18" r="2"/>', '#e08a1e');
const icoEye    = iconSvg('<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 2 — Modern Java (2)', bai: '2.1' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'The Stream API',
    sub: 'filter · map · collect · laziness · parallel —<br>and when a plain for loop is still better.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: icards([
      [icoFilter, 'Core operations', `Build pipelines with ${c('filter')}, ${c('map')}, ${c('flatMap')}, ${c('mapToInt')}, ${c('reduce')}, ${c('groupingBy')}, ${c('partitioningBy')}, ${c('toMap')}, and ${c('joining')}.`],
      [icoZap, 'Three beginner surprises', `See laziness &amp; short-circuiting, single-use streams, and unmodifiable ${c('Stream.toList()')} on real runs.`],
      [icoGauge, 'Parallel traps &amp; numbers', `Measure ${c('for')} vs ${c('stream')} vs ${c('parallel')}, spot shared ${c('ArrayList')} races, and avoid ${c('commonPool')} I/O starvation.`],
      [icoScale, 'Engineering judgment', `Know when to group in PostgreSQL SQL instead of Java, and when a plain ${c('for')} loop is clearer.`],
    ], 2, { fs: 20 }) +
    box('Why it matters in Spring Boot', 'A backend spends most of its day turning one list into another: rows into DTOs, bookings into reports, items into totals. Every Spring codebase is full of streams — and interviewers test them.', 'lam'),
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: a coffee-shop assembly line',
    body: coffeeLine() +
    two(
      box('Lazy &amp; short-circuiting', 'Nobody starts brewing until a customer is waiting. If the first guest only wants <b>the first latte</b>, the line stops after one cup.', 'xanh'),
      box('Shared state = spilled milk', `Four baristas grabbing <b>one milk jug</b> without taking turns is a parallel ${c('ArrayList')}: spilled milk and missing cups.`, 'do2'),
    ) +
    `<p style="font-size:21px;margin:0">A stream is a <b>processing line</b>, not a shelf of cups: items flow through stations and disappear once served.</p>`,
  },

  /* 4. Pipeline anatomy */
  {
    t: 'A pipeline: source → intermediate → terminal',
    body: pipelineSvg() +
    cards([
      ['Not a collection', 'A stream stores <b>nothing</b>. It describes a computation over a source without modifying the source list.'],
      ['Lazy by design', 'Intermediate ops only attach steps to the recipe. Nothing executes until a terminal op pulls a result.'],
      ['Consumed once', `Once the terminal op finishes, the stream is closed. Keep the <b>List</b>, not the <b>Stream</b>, and call ${c('.stream()')} again.`],
    ], 3) +
    box('Java 8 vocabulary', `Every demo in Chapter 2 runs directly with ${c('java File.java')} (Java 21) — no build tool needed.`, 'lam'),
  },

  /* 5. Sample data & first pipeline */
  {
    t: 'Sample data &amp; your first pipeline',
    body: two(
      cot(
        java(`record Booking(long id, String lab,
  String student, String status,
  int hours, LocalDate date) {}`, { sm: true }),
        tbl(['id', 'lab', 'student', 'status', 'h', 'date'], [
          ['1', 'Lab AI',   'an',   'APPROVED',  '2', '11-20'],
          ['2', 'Lab IoT',  'binh', 'PENDING',   '3', '11-20'],
          ['3', 'Lab AI',   'chi',  'APPROVED',  '1', '11-21'],
          ['4', 'Lab Mạng', 'an',   'REJECTED',  '2', '11-21'],
          ['5', 'Lab IoT',  'dung', 'APPROVED',  '4', '11-22'],
          ['6', 'Lab AI',   'binh', 'CANCELLED', '2', '11-22'],
          ['7', 'Lab Mạng', 'chi',  'APPROVED',  '3', '11-23'],
        ], { cap: 'Data.BOOKINGS (7 LabFlow records · Nov 2026)', hl: [0, 2, 4, 6] }),
      ),
      cot(
        java(`// 1. filter → map → toList
List<String> approvedStudents = all.stream()
    .filter(b -> b.status().equals("APPROVED"))
    .map(Booking::student)
    .distinct()
    .sorted()
    .toList();`, { sm: true, hl: [3, 4] }),
        term(`$ java Streams.java
approved students = [an, chi, dung]`, { sm: true }),
        box('Bread and butter', `Reads like English: keep approved bookings, take each student via method reference ${c('Booking::student')}, deduplicate, sort, collect.`, 'xanh'),
      ),
    ),
  },

  /* 6. map vs flatMap, mapToInt & reduce */
  {
    t: 'Transforming &amp; aggregating: map, flatMap, reduce',
    body: mapVsFlatMap() +
    runJava(`// 2. primitive sum vs boxed reduce + one-pass summaryStatistics
int totalHours = all.stream().mapToInt(Booking::hours).sum();
int viaReduce  = all.stream().map(Booking::hours).reduce(0, Integer::sum);
IntSummaryStatistics st = all.stream().mapToInt(Booking::hours).summaryStatistics();`,
`total hours = 17 (reduce: 17)
stats = IntSummaryStatistics{count=7, sum=17, min=1, average=2.428571, max=4}`, { hl: [2, 4] }) +
    box('Avoid autoboxing', `${c('mapToInt(…).sum()')} gives the same 17 as ${c('map(…).reduce(0, Integer::sum)')} without wrapping every primitive ${c('int')} into an ${c('Integer')}. ${c('summaryStatistics()')} computes count, sum, min, average, and max in <b>one pass</b>.`, 'xanh'),
  },

  /* 7. Grouping, partitioning & joining */
  {
    t: 'Grouping, partitioning &amp; joining (Collectors)',
    body: runJava(`var perLab = all.stream().collect(
    Collectors.groupingBy(Booking::lab, TreeMap::new, Collectors.counting()));
var approvedHours = all.stream().filter(b -> b.status().equals("APPROVED")).collect(
    Collectors.groupingBy(Booking::lab, TreeMap::new, Collectors.summingInt(Booking::hours)));
var split = all.stream().collect(Collectors.partitioningBy(
    b -> b.hours() >= 3, Collectors.mapping(Booking::id, Collectors.toList())));
String labs = all.stream().map(Booking::lab).distinct().collect(Collectors.joining(", ", "[", "]"));`,
`bookings per lab = {Lab AI=3, Lab IoT=2, Lab Mạng=2}
approved hours per lab = {Lab AI=3, Lab IoT=4, Lab Mạng=3}
long (>=3h) vs short = {false=[1, 3, 4, 6], true=[2, 5, 7]}
labs = [Lab AI, Lab IoT, Lab Mạng]`, { hl: [2, 4, 6] }) +
    bang(['Collector', 'What it does'], [
      [c('groupingBy(key, map, downstream)'), `SQL ${c('GROUP BY')}; ${c('TreeMap::new')} sorts keys; downstream: ${c('counting')}, ${c('summingInt')}, ${c('mapping')}.`],
      [c('partitioningBy(pred, downstream)'), `Special ${c('groupingBy')} with <b>exactly two keys</b>: ${c('false')} and ${c('true')}.`],
      [c('joining(delim, prefix, suffix)'), 'Joins a stream of strings cleanly with no trailing comma.'],
    ], { crit: true, co: 16 }),
  },

  /* 8. Trap: Collectors.toMap */
  {
    t: 'Trap: Collectors.toMap and duplicate keys',
    body: runJava(`// 6. Unique key (id) → works
Map<Long, String> byId = all.stream()
    .collect(Collectors.toMap(Booking::id, Booking::student));
// 7. Duplicate key ("an" has 2 bookings) → explodes without a merge function
all.stream().collect(Collectors.toMap(Booking::student, Booking::hours));
// Fix: supply a merge function (and optional TreeMap)
Map<String, Integer> hoursByStudent = all.stream().collect(Collectors.toMap(
    Booking::student, Booking::hours, Integer::sum, TreeMap::new));`,
`byId.get(5) = dung
toMap without merge -> java.lang.IllegalStateException: Duplicate key an (attempted merging values 2 and 2)
toMap with Integer::sum = {an=4, binh=5, chi=4, dung=4}`, { hl: [5, 8], hlOut: [2] }) +
    vsd(
      `<p style="font-size:19px;margin:0">${c('Collectors.toMap(Booking::student, Booking::hours)')}</p>
       <p style="font-size:18px;margin:6px 0 0">Passes on toy data, crashes with <b>IllegalStateException</b> in production the first time two records share a key.</p>`,
      `<p style="font-size:19px;margin:0">${c('toMap(k, v, Integer::sum)')} or ${c('(a, b) -> a')}</p>
       <p style="font-size:18px;margin:6px 0 0">Real data always has duplicates you did not expect. Pass a <b>merge function</b> to sum values or keep the first.</p>`,
      '✗ 2-arg toMap on non-unique keys',
      '✓ Always pass a merge function',
    ),
  },

  /* 9. Streams vs SQL */
  {
    t: 'Compared with SQL: same ideas, different engine',
    giua: true,
    body: bang(['Goal', 'Java Stream (in memory)', 'PostgreSQL SQL (in DB)'], [
      ['Keep matching rows', c('filter(b -> ...)'), c('WHERE ...')],
      ['Pick / reshape fields', c('map(Booking::student)'), c('SELECT student ...')],
      ['Remove duplicates', c('distinct()'), c('SELECT DISTINCT ...')],
      ['Group &amp; aggregate', c('collect(groupingBy(..., counting()))'), c('GROUP BY ... COUNT(*)')],
      ['Sort results', c('sorted(...)'), c('ORDER BY ...')],
      ['Take first N', c('limit(n)'), c('LIMIT n')],
    ], { crit: true, co: 20 }) +
    box('Production rule (Chapter 6+)', `If the data lives in <b>PostgreSQL</b>, let the database do the grouping and send back <b>3 rows</b> — instead of loading <b>300,000 rows</b> into Java to group them with a stream. Streams are for data already in memory.`, 'do2'),
  },

  /* 10. Surprise 1: Laziness & vertical processing */
  {
    t: 'Surprise 1 — streams are lazy and work vertically',
    body: runJava(`List<String> labs = List.of("Lab AI", "Lab IoT", "Lab Mạng", "Lab Robot");
// 1. No terminal op → filter lambda never runs
Stream<String> s = labs.stream().filter(l -> { System.out.println("  filter " + l); return true; });
// 2. findFirst → one element at a time, stops early
Optional<String> first = labs.stream()
    .filter(l -> { System.out.println("  filter " + l); return l.contains("o"); })
    .map(l -> { System.out.println("  map    " + l); return l.toUpperCase(); }).findFirst();`,
`-- 1. no terminal operation:  (stream built, nothing printed above)
  filter Lab AI
  filter Lab IoT
  map    Lab IoT
  result = LAB IOT`, { hl: [3, 7], hlOut: [1, 4, 5] }) +
    verticalSvg(),
  },

  /* 11. Stateful barrier (sorted) & Java lazy vs JS eager */
  {
    t: 'The sorted() barrier &amp; Java lazy vs JS eager',
    body: two(
      cot(
        `<div style="font-weight:800;font-size:19px;color:#336791">Java: sorted() is a stateful barrier</div>`,
        java(`labs.stream().peek(before).sorted()
    .peek(after).limit(1).forEach(l -> {});`, { sm: true }),
        term(`  before sorted Lab AI
  before sorted Lab IoT
  before sorted Lab Mạng
  before sorted Lab Robot
  after  sorted Lab AI`, { sm: true, title: 'java Lazy.java · section 3', hl: [5] }),
        `<p style="font-size:18px;margin:0"><b>Stateful</b> ops like ${c('sorted')} must see all elements first — even with ${c('limit(1)')}; ${c('distinct')} tracks seen items.</p>`,
      ),
      cot(
        `<div style="font-weight:800;font-size:19px;color:#b85a2b">JavaScript: Array methods are eager</div>`,
        js(`labs.filter(l => l.includes('o'))
    .map(l => l.toUpperCase())[0];`, { sm: true }),
        term(`  filter Lab AI
  filter Lab IoT
  filter Lab Mạng
  filter Lab Robot
  map    Lab IoT
  map    Lab Robot
  result = LAB IOT`, { sm: true, title: 'node eager.mjs · Node.js 22.22.2' }),
      ),
    ) + lazyVsEagerSvg(),
  },

  /* 12. Single use & unmodifiable toList() */
  {
    t: 'Single-use streams &amp; unmodifiable toList()',
    body: runJava(`Stream<String> once = labs.stream();
System.out.println("  count = " + once.count());    // 4
once.count();                                       // 💥 already operated upon or closed
// Stream.toList() (Java 16) vs Collectors.toList()
List<String> a = labs.stream().toList();            // a.add("Lab mới") → 💥
List<String> b = labs.stream().collect(Collectors.toList()); // ArrayList accepted add`,
`  count = 4
  java.lang.IllegalStateException: stream has already been operated upon or closed
  Collectors.toList() ArrayList accepted add: 5
  Stream.toList() add -> java.lang.UnsupportedOperationException`, { hl: [3, 5], hlOut: [2, 4] }) +
    bang(['Method', 'Mutable?', 'Javadoc guarantee', 'When to use'], [
      [c('stream.toList()') + ' (Java 16)', '<span class="do">No</span>', 'Guaranteed unmodifiable', '<b>Default</b> — safe DTOs &amp; return values'],
      [c('Collectors.toList()'), 'Today ArrayList', '<b>None</b> (unspecified)', 'Older Java 8–15 codebases'],
      [c('Collectors.toCollection(ArrayList::new)'), '<span class="xanh">Yes</span>', 'Guaranteed ArrayList', 'When you explicitly need ' + c('.add()')],
    ], { crit: true, co: 16 }),
  },

  /* 13. Surprise 2: Parallel streams & shared state */
  {
    t: 'Surprise 2 — parallel streams &amp; shared state',
    body: runJava(`// 1. WRONG: mutating a shared ArrayList from parallel threads
List<Integer> shared = new ArrayList<>();
IntStream.range(0, 100_000).parallel().forEach(shared::add);
// 2. RIGHT: let the terminal collector assemble the result
List<Integer> ok = IntStream.range(0, 100_000).parallel().boxed().toList();`,
`run 1: forEach(shared::add) size = 48310 (expected 100000)
run 2: forEach(shared::add) size = 74265 (expected 100000)
run 3: forEach(shared::add) size = 22578 (expected 100000)
toList() size = 100000
cores = 4, commonPool parallelism = 3
threads used = [ForkJoinPool.commonPool-worker-N, main]`, { hl: [3, 5], hlOut: [1, 2, 3], title: 'java Parallel.java · container limited to 4 CPUs' }) +
    vsd(
      `<p style="font-size:18px;margin:0">Three runs, three wrong sizes. ${c('ArrayList')} is not thread-safe — concurrent ${c('add')} calls overwrite each other (or throw ${c('ArrayIndexOutOfBoundsException')}). Do not "fix" with a synchronized list.</p>`,
      `<p style="font-size:18px;margin:0">Stop mutating shared state. Let ${c('toList()')} / ${c('collect()')} combine thread-local results. Note: ${c('commonPool')} has <b>cores − 1</b> workers + the calling thread.</p>`,
      '✗ Side effects into shared state',
      '✓ Stateless pipeline + collector',
    ),
  },

  /* 14. Measured: for vs stream vs parallel */
  {
    t: 'Measured: for vs stream vs parallel',
    body: `<p style="font-size:20px;margin:0">Task: sum ${c('(long) x * x')} for ${c('x % 3 == 0')} over ${c('int[n]')} (20 JIT warmups, best of 10, Temurin 21, 4 CPUs):</p>` +
    two(
      cot(
        term(`# run 1
for      n=      1,000  best   0.02 ms
stream   n=      1,000  best   0.03 ms
parallel n=      1,000  best   0.04 ms
for      n= 10,000,000  best   6.74 ms
stream   n= 10,000,000  best   8.85 ms
parallel n= 10,000,000  best   3.70 ms
# run 2 (10M · n=1,000: 0.01 / 0.04 / 0.05)
for      best   8.86 ms
stream   best  11.89 ms
parallel best   7.09 ms`, { sm: true, title: 'java Perf.java · all runs exact same sum', hl: [7, 11] }),
        cap('Numbers vary between runs — use JMH (lesson 1.5) for serious benchmarks.'),
      ),
      perfChartSvg(),
      'r64',
    ) +
    two(
      box('Small lists (1,000 items)', `${c('parallel')} is <b>slower</b> (0.04–0.05 ms vs 0.01–0.02 ms): splitting &amp; joining cost more than the work.`, ''),
      box('In a Spring request', 'Requests usually handle tens of DTOs. <b>Choose by readability</b>, not microseconds.', 'xanh'),
    ),
  },

  /* 15. On the job: blocking I/O in parallel stream */
  {
    t: 'On the job: never block inside a parallel stream',
    body: starveSvg() +
    two(
      cot(
        java(`// Classic bad PR: 16 blocking 200ms HTTP calls
IntStream.range(0, 16).parallel()
    .forEach(Starve::callSlowApi);`, { sm: true, hl: [2] }),
        term(`$ java Starve.java
tiny parallel sum=999000 took 1 ms
16 slow calls via parallel stream: 804 ms`, { sm: true, title: 'java Starve.java · 4-CPU container', hl: [3] }),
      ),
      box('Use the right tool for concurrent I/O',
        `<p style="font-size:19px;margin:0">On a <b>2-CPU</b> production container (1 worker + caller), 16 calls take <b>1.6 s</b> while starving every other parallel stream in the JVM.</p>
         <p style="font-size:19px;margin:8px 0 0">Use an <b>Executor / CompletableFuture</b> (lesson 2.3) or <b>Virtual Threads</b> (lesson 2.5 — same 16 calls take <b>≈ 200 ms</b>).</p>`,
        'do2'),
      'r64',
    ),
  },

  /* 16. When a for loop is better */
  {
    t: 'When a plain for loop is the better choice',
    body: icards([
      [icoStop, 'Break or checked exceptions', `Need complex early ${c('break')}, or must throw a <b>checked exception</b> (lambdas cannot throw checked exceptions — lesson 1.4).`],
      [icoVars, 'Multiple accumulators', 'Updating several variables together in one pass — e.g., a running total <i>and</i> a counter <i>and</i> a max.'],
      [icoEye, 'Readability limit', 'The pipeline grew past <b>~5 steps</b> with nested lambdas and nobody can read it in a PR review.'],
    ], 3, { fs: 18 }) +
    bang(['Criterion', 'Prefer Stream', 'Prefer for loop'], [
      ['Best for', 'Transforming &amp; aggregating data', 'Algorithms with control flow'],
      ['Spring examples', 'Entities → DTOs, filter, grouping reports', 'Early exit, multi-state loops, checked I/O'],
      ['Is it "modern Java"?', '<span class="xanh">Yes</span> — concise declarative pipeline', '<span class="xanh">Yes</span> — clear, direct, zero nesting'],
    ], { crit: true, co: 19 }) +
    box('Rule of thumb', 'Streams are for <b>transforming data</b>; loops are for <b>control flow</b>. Both belong in modern Java.', 'lam'),
  },

  /* 17. Interview corner */
  {
    t: 'What the interviewer will ask',
    giua: true,
    body: steps([
      `<b>Intermediate vs terminal?</b> — Intermediate ops are lazy &amp; return a ${c('Stream')}; nothing runs until a terminal op (${c('collect')}, ${c('toList')}, ${c('reduce')}, ${c('findFirst')}…) consumes the stream once.`,
      `<b>${c('map')} vs ${c('flatMap')}?</b> — ${c('map')} turns each element into <b>one</b> element; ${c('flatMap')} turns each element into a stream and flattens them (labs → their bookings → one flat stream).`,
      `<b>${c('Collectors.toMap')} with duplicate keys?</b> — Throws ${c('IllegalStateException: Duplicate key')} unless you pass a merge function (${c('Integer::sum')}, ${c('(a, b) -> a')}).`,
      `<b>Parallel stream on a server?</b> — Rarely: only large CPU-bound work, no shared mutable state, measured first. <b>Never blocking I/O</b> (shares ${c('commonPool')}, ${c('cores − 1')} threads).`,
      `<b>Is a stream faster than a ${c('for')} loop?</b> — Usually slightly slower on simple primitive loops, irrelevant for typical request sizes. Choose by readability.`,
    ]) +
    box('How to answer cleanly',
      `Anchor each answer in a real behavior: ${c('findFirst()')} short-circuits vertically, 2-arg ${c('toMap')} throws on duplicates, and ${c('commonPool')} has ${c('cores − 1')} workers shared JVM-wide.`,
      'lam'),
  },

  /* 18. Practice & solution */
  {
    t: 'Practice: 4 LabFlow tasks &amp; solutions',
    body: box('Tasks (25 min · using Data.BOOKINGS)',
      `<span style="font-size:19px"><b>1)</b> Approved hours per student sorted by name → ${c('{an=2, chi=4, dung=4}')} · <b>2)</b> Busiest lab (any status) → ${c('Lab AI=3')} · <b>3)</b> ${c('Map<LocalDate, List<Long>>')} of booking ids per date (sorted) · <b>4)</b> Rewrite #1 as a ${c('for')} loop &amp; compare.</span>`,
      'lam') +
    java(`// 1. Approved hours per student, sorted by student name
Map<String, Integer> approvedByStudent = all.stream()
    .filter(b -> b.status().equals("APPROVED"))
    .collect(Collectors.groupingBy(Booking::student, TreeMap::new, Collectors.summingInt(Booking::hours)));
// 2. Lab with the most bookings (any status)
Map.Entry<String, Long> busiest = all.stream()
    .collect(Collectors.groupingBy(Booking::lab, Collectors.counting()))
    .entrySet().stream().max(Map.Entry.comparingByValue()).orElseThrow();
// 3. Map<LocalDate, List<Long>> sorted by date
Map<LocalDate, List<Long>> idsByDate = all.stream()
    .collect(Collectors.groupingBy(Booking::date, TreeMap::new,
             Collectors.mapping(Booking::id, Collectors.toList())));`, { sm: true, hl: [8] }) +
    box('Why orElseThrow()?', `${c('max()')} returns an ${c('Optional')} because the stream might have been empty — that is the topic of <b>Lesson 2.2</b>.`, 'xanh'),
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why did ${c('filter')} print nothing without a terminal op — and why did ${c('findFirst()')} never touch ${c('Lab Mạng')} or ${c('Lab Robot')}?</li>
<li>What exception does 2-arg ${c('Collectors.toMap')} throw on duplicate keys, and what does ${c('Stream.toList().add(…)')} throw?</li>
<li>Why is calling a slow HTTP API inside ${c('.parallel()')} dangerous in a Spring Boot app?</li>
</ol>` +
    box('Answers',
      `1) Streams are <b>lazy</b> and run <b>vertically</b>; ${c('findFirst()')} short-circuits on the first match. ` +
      `2) ${c('IllegalStateException: Duplicate key')} (fix: pass a merge function) and ${c('UnsupportedOperationException')} (fix: ${c('Collectors.toCollection(ArrayList::new)')}). ` +
      `3) All parallel streams share ${c('ForkJoinPool.commonPool()')} (${c('cores − 1')} workers), so blocking I/O starves other requests.`,
      'xanh'),
  },

  /* 20. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li><b>Source → lazy intermediate ops → 1 terminal op</b>; a stream stores nothing and runs <b>once</b></li>
<li>${c('groupingBy')} + downstream collectors = ${c('GROUP BY')} in Java; ${c('toMap')} needs a merge function on real data</li>
<li>${c('Stream.toList()')} (Java 16) returns an <b>unmodifiable</b> list</li>
<li><b>Parallel streams</b>: no shared mutable state, no blocking I/O, measure before using</li>
<li>Data in PostgreSQL → <b>aggregate in SQL</b>; streams are for data already in memory</li>
</ul>` +
    box('Next lesson', `<b>2.2 — Optional</b>: why ${c('max()')} and ${c('findFirst()')} return an ${c('Optional')}, handling missing values without ${c('NullPointerException')}, and common ${c('Optional')} traps.`, 'lam'),
  },
]);
