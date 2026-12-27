/**
 * mgo-10-6 — MongoDB · Chapter 10 · Lesson 10.6 "Upgrades, FCV, and Atlas vs running it yourself" (slide EN).
 * Nguồn: ngu-canh/bai-web.html. Mọi lệnh, phiên bản (6.0.28, 7.0.48, 8.0.38, 8.0.16), mã thoát (62), lỗi thật đều lấy từ bài web.
 */
import {
  lamDeck, mongosh, sql, term, runMongo, bang, two, cot, box, steps, cards, icards, iconSvg, hub, vsd, c,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-10-6',
  code: 'MGO 10.6',
  title: 'Upgrades, FCV, and Atlas vs running it yourself',
  sub: 'Binary vs FCV · rolling replica sets · Atlas pricing vs ops time',
};

/* ── SVG 1 (Slide 3): Moving house in two steps without skipping a house ── */
const movingHouse = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="mhArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="mhRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>

  <!-- Forbidden skip arc -->
  <path d="M160,82 Q555,14 944,80" fill="none" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="9 6" marker-end="url(#mhRed)"/>
  <text x="555" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">✗ Cannot jump from 2022 straight to 2026 — stop at every house in between</text>

  <!-- House 1: 2022 (6.0) -->
  <polygon points="160,86 25,134 295,134" fill="#336791"/>
  <rect x="42" y="134" width="236" height="114" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="160" y="166" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">2022 House</text>
  <text x="160" y="196" text-anchor="middle" font-size="17" fill="#404040">Old paperwork format</text>
  <text x="160" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">Binary 6.0 · FCV 6.0</text>

  <!-- Arrow 1 → 2 -->
  <line x1="284" y1="191" x2="430" y2="191" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mhArr)"/>
  <text x="357" y="177" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Step 1 → 2</text>

  <!-- House 2: 2024 (7.0) -->
  <polygon points="555,86 420,134 690,134" fill="#e08a1e"/>
  <rect x="437" y="134" width="236" height="114" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="166" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2024 House</text>
  <text x="555" y="196" text-anchor="middle" font-size="16" fill="#404040">People move, then docs</text>
  <text x="555" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">Binary 7.0 · FCV 7.0</text>

  <!-- Arrow 2 → 3 -->
  <line x1="679" y1="191" x2="825" y2="191" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mhArr)"/>
  <text x="752" y="177" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Step 1 → 2</text>

  <!-- House 3: 2026 (8.0) -->
  <polygon points="950,86 815,134 1085,134" fill="#2f7d4f"/>
  <rect x="832" y="134" width="236" height="114" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="950" y="166" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">2026 House</text>
  <text x="950" y="196" text-anchor="middle" font-size="17" fill="#404040">Settled on new format</text>
  <text x="950" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">Binary 8.0 · FCV 8.0</text>

  <!-- Bottom legend -->
  <text x="555" y="282" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">People = binary (reads old paperwork)  ·  Paperwork = FCV (old house cannot read new format)</text>
</svg>`;

/* ── SVG 2 (Slide 4): MongoDB release & EOL lifecycle chart ── */
const lifecycleChart = () => {
  const x = (yr) => Math.round(115 + (yr - 2022) * 96);
  const years = [2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032];
  const rows = [
    { v: '6.0', s: 2022.5, e: 2025.58, fill: '#fdf0ee', st: '#c0392b', txt: '#a52a1d', bar: 'Jul 2022 – 31 Jul 2025', note: 'EOL — no more fixes' },
    { v: '7.0', s: 2023.58, e: 2027.67, fill: '#fff7ef', st: '#e08a1e', txt: '#9a4a12', bar: 'Aug 2023 – 31 Aug 2027', note: 'supported' },
    { v: '8.0', s: 2024.75, e: 2029.83, fill: '#f1f9f4', st: '#2f7d4f', txt: '#1f6b40', bar: 'Oct 2024 – 31 Oct 2029 (this course)', note: 'supported' },
    { v: '9.0', s: 2026.67, e: 2031.83, fill: '#eef4fa', st: '#336791', txt: '#245077', bar: 'Sep 2026 – 31 Oct 2031', note: '' },
  ];
  let out = `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">`;
  years.forEach((yr) => {
    const gx = x(yr);
    out += `<line x1="${gx}" y1="30" x2="${gx}" y2="255" stroke="#e4e4e4" stroke-width="1.5"/>`;
    out += `<text x="${gx}" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#666">${yr}</text>`;
  });
  rows.forEach((r, i) => {
    const y = 40 + i * 54, x1 = x(r.s), x2 = x(r.e), w = x2 - x1;
    out += `<rect x="8" y="${y + 2}" width="84" height="38" rx="8" fill="${r.st}"/>`;
    out += `<text x="50" y="${y + 28}" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${r.v}</text>`;
    out += `<rect x="${x1}" y="${y}" width="${w}" height="42" rx="9" fill="${r.fill}" stroke="${r.st}" stroke-width="2.5"/>`;
    out += `<text x="${x1 + w / 2}" y="${y + 27}" text-anchor="middle" font-size="16" font-weight="700" fill="${r.txt}">${r.bar}</text>`;
    if (r.note) out += `<text x="${x2 + 14}" y="${y + 27}" font-size="17" font-weight="800" fill="${r.txt}">${r.note}</text>`;
  });
  return out + '</svg>';
};

/* ── SVG 3 (Slide 5): Binary version vs FCV two-layer diagram ── */
const binaryVsFcv = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <defs>
    <marker id="bvArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>

  <!-- Left: Binary -->
  <rect x="6" y="8" width="388" height="210" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="6" y="8" width="388" height="46" rx="10" fill="#336791"/>
  <text x="200" y="39" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">Binary Version (mongod)</text>
  <text x="200" y="88" text-anchor="middle" font-size="19" font-weight="700" fill="#245077" font-family="Menlo,monospace">db.version() → 8.0.38</text>
  <text x="200" y="124" text-anchor="middle" font-size="18" fill="#404040">The server executable installed</text>
  <text x="200" y="150" text-anchor="middle" font-size="18" fill="#404040">on the host or container image</text>
  <text x="200" y="192" text-anchor="middle" font-size="17" font-weight="800" fill="#336791">1. Upgraded FIRST</text>

  <!-- Bridge: Safety Window -->
  <line x1="398" y1="113" x2="443" y2="113" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#bvArr)"/>
  <rect x="448" y="34" width="214" height="158" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="555" y="68" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Safety Window</text>
  <text x="555" y="100" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Binary N runs on</text>
  <text x="555" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#2f7d4f" font-family="Menlo,monospace">FCV N−1</text>
  <text x="555" y="154" text-anchor="middle" font-size="16" fill="#555">New features OFF</text>
  <text x="555" y="176" text-anchor="middle" font-size="16" fill="#555">Old format intact</text>
  <line x1="666" y1="113" x2="711" y2="113" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#bvArr)"/>

  <!-- Right: FCV -->
  <rect x="716" y="8" width="388" height="210" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="716" y="8" width="388" height="46" rx="10" fill="#e08a1e"/>
  <text x="910" y="39" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">FCV (Data Format Level)</text>
  <text x="910" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#9a4a12" font-family="Menlo,monospace">admin.system.version → 8.0</text>
  <text x="910" y="124" text-anchor="middle" font-size="18" fill="#404040">Document persisted inside the DB</text>
  <text x="910" y="150" text-anchor="middle" font-size="18" fill="#404040">Controls on-disk formats &amp; features</text>
  <text x="910" y="192" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">2. Raised LATER (confirm: true)</text>
</svg>`;

/* ── SVG 4 (Slide 7): 5-step upgrade path 6.0 → 7.0 → 8.0 ── */
const upgradePath = () => {
  const nodes = [
    { step: '1 · Start', bin: 'Bin 6.0', fcv: 'FCV 6.0', sub: 'v6.0.28 · 3 docs', m: '#336791', bg: '#eef4fa' },
    { step: '2 · Binary', bin: 'Bin 7.0', fcv: 'FCV 6.0', sub: 'v7.0.48 · safe', m: '#e08a1e', bg: '#fff7ef' },
    { step: '3 · Raise FCV', bin: 'Bin 7.0', fcv: 'FCV 7.0', sub: 'confirm: true', m: '#b85a2b', bg: '#fff7ef' },
    { step: '4 · Binary', bin: 'Bin 8.0', fcv: 'FCV 7.0', sub: 'v8.0.38 · safe', m: '#2f7d4f', bg: '#f1f9f4' },
    { step: '5 · Raise FCV', bin: 'Bin 8.0', fcv: 'FCV 8.0', sub: '8.0 features ON', m: '#1f6b40', bg: '#f1f9f4' },
  ];
  const bw = 188, gap = 40;
  let out = `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
    <defs>
      <marker id="upA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
      </marker>
      <marker id="upR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
      </marker>
    </defs>
    <path d="M99,110 Q441,18 778,108" fill="none" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="9 6" marker-end="url(#upR)"/>
    <text x="441" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">✗ Skip 7.0 (6.0 → 8.0 directly)  →  Exit code 62: UPGRADE PROBLEM</text>`;
  nodes.forEach((n, i) => {
    const x = 5 + i * (bw + gap);
    out += `<rect x="${x}" y="114" width="${bw}" height="148" rx="12" fill="${n.bg}" stroke="${n.m}" stroke-width="3"/>`;
    out += `<rect x="${x}" y="114" width="${bw}" height="34" rx="10" fill="${n.m}"/>`;
    out += `<text x="${x + bw / 2}" y="137" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${n.step}</text>`;
    out += `<text x="${x + bw / 2}" y="179" text-anchor="middle" font-size="22" font-weight="800" fill="${n.m}">${n.bin}</text>`;
    out += `<text x="${x + bw / 2}" y="210" text-anchor="middle" font-size="19" font-weight="700" fill="#333" font-family="Menlo,monospace">${n.fcv}</text>`;
    out += `<text x="${x + bw / 2}" y="244" text-anchor="middle" font-size="16" fill="#555">${n.sub}</text>`;
    if (i < nodes.length - 1) {
      out += `<line x1="${x + bw + 2}" y1="188" x2="${x + bw + gap - 4}" y2="188" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#upA)"/>`;
    }
  });
  out += `<text x="555" y="296" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Binary advances first (steps 2, 4); FCV catches up second (steps 3, 5). All 3 docs survive every step.</text>`;
  return out + '</svg>';
};

/* ── SVG 5 (Slide 11): Two-week binary → FCV timeline ── */
const twoWeekCadence = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">
  <rect x="93" y="42" width="634" height="22" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <line x1="115" y1="53" x2="985" y2="53" stroke="#bfbfbf" stroke-width="4"/>
  <circle cx="115" cy="53" r="12" fill="#336791" stroke="#fff" stroke-width="3"/>
  <circle cx="405" cy="53" r="12" fill="#e08a1e" stroke="#fff" stroke-width="3"/>
  <circle cx="705" cy="53" r="12" fill="#336791" stroke="#fff" stroke-width="3"/>
  <circle cx="985" cy="53" r="12" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="115" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Week 1 · Day 0</text>
  <text x="405" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Days 1 – 7</text>
  <text x="705" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Week 2 · Prep</text>
  <text x="985" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Week 2 · Commit</text>
  <text x="115" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Upgrade binary</text>
  <text x="115" y="114" text-anchor="middle" font-size="16" fill="#555">FCV stays 7.0</text>
  <text x="405" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Watch prod metrics</text>
  <text x="405" y="114" text-anchor="middle" font-size="16" fill="#555">errors, latency, slow log</text>
  <text x="705" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Fresh backup</text>
  <text x="705" y="114" text-anchor="middle" font-size="16" fill="#555">+ verify restore</text>
  <text x="985" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Raise FCV 8.0</text>
  <text x="985" y="114" text-anchor="middle" font-size="16" fill="#555">confirm: true</text>
  <text x="410" y="146" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">← Safety window: old FCV intact until backup is verified →</text>
</svg>`;

/* ── SVG 6 (Slide 12): 4-phase rolling upgrade of 3-member replica set ── */
const rollingUpgrade = () => {
  const panels = [
    {
      h: '1 · Upgrade S1', c: '#336791',
      nodes: [
        { t: 'P   v7.0', bg: '#eef4fa', st: '#336791', tc: '#245077' },
        { t: 'S1  7.0 → 8.0 ↑', bg: '#f1f9f4', st: '#2f7d4f', tc: '#1f6b40', b: true },
        { t: 'S2  v7.0', bg: '#f5f5f5', st: '#999', tc: '#555' },
      ],
      foot: ['Swap binary &amp; restart S1', 'Wait: SECONDARY + 0 lag', 'App unaffected'],
    },
    {
      h: '2 · Upgrade S2', c: '#336791',
      nodes: [
        { t: 'P   v7.0', bg: '#eef4fa', st: '#336791', tc: '#245077' },
        { t: 'S1  v8.0 ✓', bg: '#f1f9f4', st: '#2f7d4f', tc: '#1f6b40' },
        { t: 'S2  7.0 → 8.0 ↑', bg: '#f1f9f4', st: '#2f7d4f', tc: '#1f6b40', b: true },
      ],
      foot: ['Swap binary &amp; restart S2', 'Wait: SECONDARY + 0 lag', 'App unaffected'],
    },
    {
      h: '3 · rs.stepDown()', c: '#e08a1e', fc: '#b85a2b',
      nodes: [
        { t: 'Old P  steps down', bg: '#fff7ef', st: '#e08a1e', tc: '#9a4a12', b: true },
        { t: 'S1  elected P (8.0)', bg: '#f1f9f4', st: '#2f7d4f', tc: '#1f6b40', b: true },
        { t: 'S2  v8.0 ✓', bg: '#f1f9f4', st: '#2f7d4f', tc: '#1f6b40' },
      ],
      foot: ['Election takes ~seconds', 'Retryable writes (7.2)', 'Zero app downtime'],
    },
    {
      h: '4 · Old Primary', c: '#2f7d4f',
      nodes: [
        { t: 'Old P  7.0 → 8.0 ↑', bg: '#f1f9f4', st: '#2f7d4f', tc: '#1f6b40', b: true },
        { t: 'S1  Primary (8.0)', bg: '#eef4fa', st: '#336791', tc: '#245077' },
        { t: 'S2  v8.0 ✓', bg: '#f1f9f4', st: '#2f7d4f', tc: '#1f6b40' },
      ],
      foot: ['All 3 on binary 8.0', 'Stay on FCV 7.0 for days', 'Raise FCV 8.0 later'],
    },
  ];
  const pw = 258, gap = 26;
  let out = `<svg viewBox="0 0 1110 312" width="1110" height="312" font-family="Arial">
    <defs>
      <marker id="ruA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
      </marker>
    </defs>`;
  panels.forEach((p, i) => {
    const x = i * (pw + gap);
    out += `<rect x="${x + 1}" y="4" width="${pw - 2}" height="304" rx="12" fill="#fff" stroke="${p.c}" stroke-width="2.5"/>`;
    out += `<rect x="${x + 1}" y="4" width="${pw - 2}" height="40" rx="10" fill="${p.c}"/>`;
    out += `<text x="${x + pw / 2}" y="31" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">${p.h}</text>`;
    p.nodes.forEach((nd, j) => {
      const ny = 60 + j * 52;
      out += `<rect x="${x + 18}" y="${ny}" width="${pw - 36}" height="40" rx="8" fill="${nd.bg}" stroke="${nd.st}" stroke-width="${nd.b ? 3 : 1.8}"/>`;
      out += `<text x="${x + pw / 2}" y="${ny + 26}" text-anchor="middle" font-size="17" font-weight="${nd.b ? 800 : 700}" fill="${nd.tc}">${nd.t}</text>`;
    });
    p.foot.forEach((fl, k) => {
      out += `<text x="${x + pw / 2}" y="${242 + k * 24}" text-anchor="middle" font-size="16" fill="${k === 2 ? (p.fc || p.c) : '#404040'}" font-weight="${k === 2 ? 700 : 400}">${fl}</text>`;
    });
    if (i < panels.length - 1) {
      out += `<line x1="${x + pw + 2}" y1="132" x2="${x + pw + gap - 3}" y2="132" stroke="#b85a2b" stroke-width="3" marker-end="url(#ruA)"/>`;
    }
  });
  return out + '</svg>';
};

/* ── Icons for Slide 2 (thin-stroke single-color 24×24 SVG) ── */
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#c0392b');
const icLayers = iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 12l10 5 10-5"/><path d="M2 17l10 5 10-5"/>', '#336791');
const icRoll = iconSvg('<path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>', '#2f7d4f');
const icCloud = iconSvg('<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 10 — Operations', bai: '10.6' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Upgrades, FCV, and<br>Atlas vs Running It Yourself',
    sub: 'Two-step upgrades (binary then FCV), rolling replica sets,<br>and the honest cost of self-managing MongoDB.',
  },

  /* 2. Learning goals (icards + box) */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
${icards([
  [icClock, 'Why upgrades cannot wait', 'Every MongoDB release has an <b>end-of-life (EOL)</b> date — after it, no security patches ship (e.g., <span style="white-space:nowrap"><b>CVE-2025-14847</b></span>).'],
  [icLayers, 'Binary vs FCV', 'Upgrade the <b>mongod binary</b> first, raise <b>featureCompatibilityVersion</b> later — and never skip a major release.'],
  [icRoll, 'Zero-downtime rolling upgrades', 'Upgrade secondaries one by one, call <code class="i">rs.stepDown()</code>, then upgrade the old primary — with a real rollback plan.'],
  [icCloud, 'Atlas vs self-managed', 'Compare Free, Flex, and Dedicated M10 prices against the real cost of engineer time, backups, monitoring, and on-call.'],
], 2, { fs: 20 })}
${box('Hands-on proof in this lesson', 'We take one data volume created on MongoDB <b>6.0.28</b> all the way through <b>7.0.48</b> to <b>8.0.38</b>, intentionally trigger exit code <b>62</b> by skipping a version, and test FCV rollback.', 'lam')}`,
  },

  /* 3. Everyday example first (SVG 1) */
  {
    t: 'Everyday example first: moving house in two steps',
    body: `
${movingHouse()}
${two(
  box('Step 1 — Move the people (binary)', 'Your family moves into the new house first, and can <b>still read all the old paperwork</b>. Nothing on paper has changed yet.', 'lam'),
  box('Step 2 — Switch paperwork (FCV)', 'Only after everyone settles in do you switch paperwork to the new format — after that, <b>the old house can no longer read it</b>.', ''),
)}`,
  },

  /* 4. Why upgrade: support ends (SVG 2) */
  {
    t: 'Why upgrade at all: support ends',
    body: `
${lifecycleChart()}
${two(
  box('CVE-2025-14847 (Lesson 9.1)', 'Fixes ship <b>only for supported releases</b>. A self-check script caught an old <code class="i">8.0.16</code> image immediately — a project stuck on <b>6.0</b> has <b>no patch at all</b>.', 'do2'),
  box('The cost of postponing', 'Skipping upgrades feels safe until a public CVE drops. Then the upgrade you postponed for years must happen <b>under emergency pressure</b>.', ''),
)}`,
  },

  /* 5. Two version numbers: Binary vs FCV (SVG 3 + code) */
  {
    t: 'Two version numbers: binary vs FCV',
    body: `
${binaryVsFcv()}
${two(
  mongosh(`// Check both versions on mgo-lab
db.version()        // → 8.0.38

db.adminCommand({
  getParameter: 1,
  featureCompatibilityVersion: 1
}).featureCompatibilityVersion.version
// → "8.0" (stored in admin.system.version)`, { hl: [2, 6] }),
  cot(
    box('Why two numbers?', 'A new binary can run on the <b>previous FCV</b>: new features stay off and data stays readable by the older binary.', 'xanh'),
    box('Lab experiment', 'We put 3 docs in one named volume (<code class="i">mgo-fcv:/data/db</code>) on <b>6.0</b> and swap container images like server binaries.', 'lam'),
  ),
  'r64',
)}`,
  },

  /* 6. Skipping a version breaks startup (real code + real error) */
  {
    t: 'Skipping a version breaks startup (6.0 → 8.0)',
    body: `
<p style="font-size:20px;margin:0">Volume ${c('mgo-fcv')} starts on ${c('mongo:6.0')} (<b>v6.0.28</b>, FCV <b>6.0</b>, 3 docs). Jump straight to ${c('mongo:8.0')}:</p>
${sql(`# Swap container image straight from mongo:6.0 to mongo:8.0 (skipping 7.0)
docker stop mgo-fcv >/dev/null; /tmp/mgo-fcv.sh mongo:8.0`, { lang: 'bash', sm: true, hl: [2] })}
${term(`"msg":"Wrong mongod version","attr":{"error":"UPGRADE PROBLEM:
  Found an invalid featureCompatibilityVersion document
  (ERROR: Location4926900: Invalid featureCompatibilityVersion
  document in admin.system.version:
  { _id: \\"featureCompatibilityVersion\\", version: ...`, { sm: true, title: 'docker logs mgo-fcv · exit code 62', hl: [1, 2] })}
${two(
  box('Production at 2 a.m.', '<code class="i">mongod</code> refuses to start with <b>exit code 62</b>. No data was damaged — but your database is offline while the team reads logs.', 'do2'),
  box('The strict rule', 'Upgrade <b>one major release at a time</b>. From 6.0 you must reach <b>7.0</b> (both binary <i>and</i> FCV) before starting 8.0.', 'xanh'),
)}`,
  },

  /* 7. Visual map: 6.0 → 7.0 → 8.0 (SVG 4) */
  {
    t: 'The right path: 6.0 → 7.0 → 8.0',
    body: `
${upgradePath()}
${two(
  box('Every hop has two phases', 'Swap the <b>binary</b> first so the server boots on the old FCV. Only raise <b>FCV</b> after verifying stability.', 'lam'),
  box('Zero data loss', 'All <b>3 documents</b> created under <code class="i">v6.0.28</code> survive intact across <code class="i">v7.0.48</code> and <code class="i">v8.0.38</code>.', 'xanh'),
)}`,
  },

  /* 8. Step-by-step commands 6.0 → 7.0 (real output) */
  {
    t: 'Step 1: 6.0 → 7.0 and the confirm: true speed bump',
    body: `
${runMongo(`// Start mongo:7.0 on volume mgo-fcv → binary v7.0.48, FCV still 6.0, 3 docs
// Try raising FCV without confirm: true
db.adminCommand({ setFeatureCompatibilityVersion: "7.0" })

// Re-run with confirm: true
db.adminCommand({ setFeatureCompatibilityVersion: "7.0", confirm: true }).ok`,
`MongoServerError: Once you have upgraded to 7.0, you will not be able to
  downgrade FCV and binary version without support assistance. Please re-run
  this command with 'confirm: true' to acknowledge this and continue with
  the FCV upgrade.

1`, { sm: true, hl: [3, 6], hlOut: [1, 2, 3, 4], title: 'mongosh · MongoDB 7.0.48' })}
${two(
  box('Why MongoDB refuses first', 'Since 7.0, <code class="i">confirm: true</code> forces you to read the warning: raising FCV closes the easy path back.', ''),
  box('Data stayed untouched on boot', 'When binary 7.0 started, FCV was <b>still 6.0</b> — nothing changed on disk until <code class="i">confirm: true</code> ran.', 'xanh'),
)}`,
  },

  /* 9. Completing 7.0 → 8.0 & FCV ceiling (real output) */
  {
    t: 'Step 2: 7.0 → 8.0 — and the FCV ceiling',
    giua: true,
    body: `
${runMongo(`// Now swap binary to mongo:8.0 → binary v8.0.38, FCV 7.0, 3 docs intact
db.adminCommand({ setFeatureCompatibilityVersion: "8.0", confirm: true }).ok`,
`1`, { sm: true, hl: [2], title: 'mongosh · MongoDB 8.0.38 — 8.0 features unlocked' })}
${runMongo(`// What if you try FCV "8.0" while binary is still 7.0.48? (Practice #1)
db.adminCommand({ setFeatureCompatibilityVersion: "8.0", confirm: true })`,
`Invalid feature compatibility version value '8.0';
  expected '6.0' or '6.3' or '7.0'`, { sm: true, hl: [2], hlOut: [1, 2], title: 'mongosh · MongoDB 7.0.48 — refused' })}
${box('Invariant: FCV ≤ Binary', 'FCV can <b>never</b> be higher than the running binary. Always upgrade the binary first, then raise FCV.', 'lam')}`,
  },

  /* 10. Going back: FCV yes, binary no (Community) */
  {
    t: 'Going back: FCV yes, binary no (Community)',
    body: `
${runMongo(`// Lower FCV one step (8.0 → 7.0) on binary 8.0.38
db.adminCommand({ setFeatureCompatibilityVersion: "7.0", confirm: true }).ok`, `1`, { sm: true, title: 'mongosh · MongoDB 8.0.38' })}
${bang(
  ['Rollback action', 'Supported?', 'Production reality'],
  [
    ['Lower FCV (8.0 → 7.0)', '<span class="xanh">Yes</span>', `Allowed with ${c('confirm: true')}; stops new 8.0 features, keeps binary 8.0`],
    ['Downgrade binary (Community)', '<span class="do">No</span>', '8.0 docs: <i>"Binary downgrades are not supported for MongoDB Community Edition"</i>'],
    ['Downgrade binary (Enterprise)', '<b>Support only</b>', 'Requires MongoDB Support assistance — never improvise alone'],
  ],
  { crit: true, co: 18 },
)}
${box('Your real rollback plan', '<i>"It booted once on my lab machine"</i> is not a rollback plan. <b>Stay on the new binary with the old FCV for a few days</b>, and keep a <b>tested backup</b> taken right before raising FCV.', 'xanh')}`,
  },

  /* 11. Classic trap: raising FCV in the same window (vsd + SVG 5) */
  {
    t: 'Trap: raising FCV in the same maintenance window',
    body: `
${vsd(
  `<p style="font-size:20px;margin:0"><b>"Finish the whole upgrade tonight"</b></p>
  <ul style="font-size:19px;margin-top:8px">
    <li>Swap binary to 8.0 and immediately raise FCV to 8.0 in one window</li>
    <li>Throws away the only cheap way back before real traffic tests the new binary</li>
    <li>If a query plan or driver regresses tomorrow, rollback requires a restore</li>
  </ul>`,
  `<p style="font-size:20px;margin:0"><b>Split binary and FCV across two weeks</b></p>
  <ul style="font-size:19px;margin-top:8px">
    <li><b>Week 1:</b> upgrade binary only (FCV stays 7.0)</li>
    <li>Watch errors, latency (Lesson 10.4), and slow queries under real load</li>
    <li><b>Week 2:</b> take a fresh backup, test restore, then raise FCV to 8.0</li>
  </ul>`,
)}
${twoWeekCadence()}`,
  },

  /* 12. Rolling upgrade of a replica set (SVG 6) */
  {
    t: 'Rolling upgrade of a 3-member replica set',
    body: `
${rollingUpgrade()}
${box('Before touching node 1', 'Verify your <b>driver supports 8.0</b>, read the release notes\' <b>compatibility changes</b> (removed commands &amp; changed defaults break apps — not the binary swap itself), and rehearse on staging restored from a production backup.', 'lam')}`,
  },

  /* 13. Rolling upgrade commands & checklist */
  {
    t: 'Rolling upgrade: commands at each step',
    body: `
${sql(`# 0. Pre-check: driver ready, backup + tested restore (10.1), all nodes FCV "7.0"
mongosh --eval 'db.adminCommand({ getParameter: 1, featureCompatibilityVersion: 1 })'

# 1. Each SECONDARY one by one: swap binary, restart, wait for SECONDARY & zero lag
mongosh --eval 'rs.status().members.map(m => [m.name, m.stateStr, m.optimeDate])'

# 2. Step down Primary → brief election (retryable writes absorb it, Lesson 7.2)
mongosh --eval 'rs.stepDown()'

# 3. Upgrade old Primary (now secondary); run days on FCV 7.0, then raise FCV:
mongosh --eval 'db.adminCommand({ setFeatureCompatibilityVersion: "8.0", confirm: true })'`, { lang: 'bash', sm: true, hl: [2, 5, 8, 11] })}
${cards([
  ['1 · Check lag every hop', `Wait until ${c('stateStr')} is ${c('"SECONDARY"')} and ${c('optimeDate')} catches up before touching the next member.`],
  ['2 · Election is brief', `${c('rs.stepDown()')} triggers a few-second election; <b>retryable writes</b> (Lesson 7.2) hide transient write errors.`],
  ['3 · Never rush FCV', 'Leave all 3 members on binary 8.0 with FCV 7.0 for days, then raise FCV after a fresh backup.'],
], 3)}`,
  },

  /* 14. Atlas vs running it yourself: pricing table */
  {
    t: 'Atlas vs running it yourself: pricing',
    body: `
${bang(
  ['Option', 'Price', 'What you get', 'Fits'],
  [
    ['Atlas Free', '<b>$0</b>', '512 MB storage, shared RAM/CPU', 'Learning, course project demo'],
    ['Atlas Flex', '$0.011/hr (cap <b>$30/mo</b>)', '5 GB storage, shared', 'Prototypes, low-traffic internal tools'],
    ['Atlas Dedicated M10', 'From $0.08/hr (<b>~$57/mo</b>)', '2 GB RAM, 2 vCPU, 3-node RS, backups, monitoring', 'First real production app'],
    ['Self-managed (Community)', 'Servers + <b>people\'s time</b>', 'Full control, any region / data center', 'Ops teams, data residency, large steady loads'],
  ],
  { crit: true, co: 19, cap: 'MongoDB Atlas pricing (checked 24 Nov 2026) vs self-managed Community Edition' },
)}
${two(
  box('Student & OJT rule of thumb', 'Use <b>Atlas Free or Flex</b> while building and demoing; move to <b>Dedicated M10</b> when real users arrive.', 'xanh'),
  box('What Chapter 10 really costs', 'Oplog backups, tested restores, monitoring, alerts, upgrades, and patches are all <b>ongoing work</b>.', 'lam'),
)}`,
  },

  /* 15. The honest cost: hub diagram (SVG 7) */
  {
    t: 'The myth of "$57 vs a $10 VPS"',
    body: `
${hub(['Self-managed', 'Production'], [
  { t: '3-Server Replica Set', s: 'Lesson 7.1 — never 1 VPS', mau: '#336791' },
  { t: 'Backups + Restore Test', s: 'off-host, tested weekly (10.1)', mau: '#2f7d4f' },
  { t: 'Monitoring &amp; Alerts', s: 'metrics, p99, alerts (10.2)', mau: '#c26d10' },
  { t: 'Upgrades Twice a Year', s: 'rolling, binary then FCV', mau: '#b85a2b' },
  { t: 'Security Hardening', s: 'auth, TLS, patches (Ch 9)', mau: '#c0392b' },
  { t: 'On-Call Engineer', s: '2 a.m. outages &amp; incidents', mau: '#336791' },
], { w: 1110, h: 380, bw: 305, bh: 74, fs: 20 })}
${box('When self-managing actually pays off', 'A few engineer hours per month already cost more than M10 (~$57). Self-manage when you <b>already have ops skills</b>, data is <b>large enough</b> that managed prices multiply, or a contract mandates <b>data residency</b>.', 'xanh')}`,
  },

  /* 16. Attacker's view & On the job */
  {
    t: 'Attacker\'s view & on the job',
    body: two(
      cot(
        `<p style="margin:0;font-weight:800;font-size:22px;color:#a52a1d">🕵️ Attacker's view</p>`,
        box('Why attackers love EOL', 'Once a vulnerability is public, every unpatched EOL server is a permanent target — <b>zero vendor patches will ever ship</b>.', 'do2'),
        box('Real history (Lesson 9.1)', 'The <b>2017 MongoDB ransom wave</b> hit servers that were not only exposed, but often <b>years old</b>. With <b>CVE-2025-14847</b>, only supported releases received fixes.', ''),
        box('Handover checklist', 'Every handover doc must answer: <i>"Which version runs in production, and when does its support end?"</i>', 'xanh'),
      ),
      cot(
        `<p style="margin:0;font-weight:800;font-size:22px;color:#245077">💼 On the job: the 6.0 → 8.0 plan</p>`,
        `<div style="zoom:0.86">${steps([
          '<b>Inventory:</b> server, driver, ODM (Mongoose/Spring Data)',
          '<b>Path:</b> 6.0 → 7.0 → 8.0 (binary first, FCV second each hop)',
          '<b>Release notes:</b> list compatibility changes touching app code',
          '<b>Staging rehearsal:</b> restore a production backup &amp; practice',
          '<b>Rollback point:</b> explicitly marked before every FCV raise',
          '<b>Maintenance windows:</b> separate binary week &amp; FCV week',
        ])}</div>`,
        box('What gets noticed', 'Outsourcing teams value a <b>clear written upgrade plan</b> more than typing commands.', 'lam'),
      ),
    ),
  },

  /* 17. Mini exercise */
  {
    t: 'Exercise: test your instincts (30 min)',
    body: `
<ol style="font-size:21px">
  <li>On binary <b>7.0.48</b>, run ${c('setFeatureCompatibilityVersion: "8.0"')} directly — what happens and why?</li>
  <li>Outline a 1-page rolling upgrade plan for <b>CT Shop</b> (7.0 → 8.0, 3-member RS) with its rollback point.</li>
  <li>Estimate 1 month of self-managed ops hours (backups/restore, alerts, patching, incidents) vs M10 (~$57).</li>
</ol>
${term(`Invalid feature compatibility version value '8.0';
  expected '6.0' or '6.3' or '7.0'`, { sm: true, title: 'Measured on MongoDB 7.0.48 (Question 1)', hl: [1] })}
${box('Suggested answers', `<b>1)</b> Refused on 7.0.48 — FCV can never exceed the binary; upgrade binary first.<br><b>2)</b> Inventory &amp; driver → backup + restore test → staging → secondaries one by one (${c('rs.status()')} lag) → ${c('rs.stepDown()')} → old primary → watch 1 week → fresh backup → raise FCV 8.0. Rollback point: <b>before FCV</b>.<br><b>3)</b> ~2 h backups/restore + ~1 h alerts + ~2 h patching + incidents = several engineer hours &gt; ~$57 M10.`, 'xanh')}`,
  },

  /* 18. Check yourself (Interview-ready) */
  {
    t: 'Check yourself — interview questions',
    giua: true,
    body: `
<ol style="font-size:22px;line-height:1.4">
  <li>What is <b>featureCompatibilityVersion (FCV)</b>, and why should you keep it on the old version for a few days after swapping the binary?</li>
  <li>Can you jump straight from <b>6.0</b> to <b>8.0</b>? How do you upgrade a 3-member replica set with zero downtime?</li>
  <li>For a new product, why is <b>Atlas M10 (~$57/mo)</b> usually cheaper than self-hosting on a <b>$10 VPS</b>?</li>
</ol>
${box('Answers', `<b>1)</b> Data-format level in ${c('admin.system.version')}. Old FCV + a tested backup keep rollback open — Community has no binary downgrade; raising FCV needs <span style="white-space:nowrap">${c('confirm: true')}</span>.<br><b>2)</b> No — ${c('mongod')} exits with code <b>62</b>; step 6.0 → 7.0 → 8.0. Rolling RS: secondaries one by one, ${c('rs.stepDown()')} (retryable writes cover election), old primary, FCV later.<br><b>3)</b> Count engineer hours, not just server rent: 3 nodes, tested backups, monitoring, upgrades, and on-call easily cost more than $57.`, 'xanh')}`,
  },

  /* 19. Summary & key terms */
  {
    t: 'Summary & key terms',
    giua: true,
    body: `
${two(
  cot(
    `<p style="margin:0;font-weight:800;font-size:22px;color:#b85a2b">Key takeaways</p>`,
    `<ul style="font-size:20px">
      <li>Upgrade <b>one major release at a time</b>: binary first, FCV later — skipping stops ${c('mongod')} (exit code <b>62</b>).</li>
      <li>Raising FCV needs <span style="white-space:nowrap">${c('confirm: true')}</span> and closes the cheap way back; <b>Community</b> has no binary downgrade.</li>
      <li>Replica sets upgrade with <b>zero downtime</b>: secondaries → ${c('rs.stepDown()')} → old primary → FCV later.</li>
      <li><b>Atlas vs self-managed</b> is mostly a question of <b>engineer time</b>, not VPS price.</li>
    </ul>`,
  ),
  bang(
    ['Term', 'Meaning'],
    [
      ['Binary version', `Installed ${c('mongod')} program (${c('db.version()')})`],
      ['FCV', `Feature/format level in ${c('admin.system.version')}; needs <span style="white-space:nowrap">${c('confirm: true')}</span> since 7.0`],
      ['Rolling upgrade', `Members one by one; primary last after ${c('rs.stepDown()')}`],
      ['EOL', 'End of life — no fixes or security patches after this date'],
      ['Atlas tiers', 'Free (512 MB) · Flex (capped $30) · Dedicated (from M10)'],
    ],
    { crit: true, co: 17 },
  ),
  'r46',
)}
${box('Chapter 10 wrap-up & docs', 'Practice the 6.0 → 7.0 → 8.0 upgrade on a throwaway Docker volume, and bookmark <b>MongoDB Docs: Upgrade a Replica Set to 8.0</b> &amp; <b>Software Lifecycle Schedules</b>.', 'lam')}`,
  },
]);
