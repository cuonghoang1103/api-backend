/**
 * rds-03-3 — Redis · Chapter 3 · Lesson 3.3 "Bitmaps: a million users in 128KB"
 * Source: ngu-canh/bai-web.html (Redis 8 real outputs).
 */
import {
  lamDeck, redisCli, js, term, runRedis, bang, two, cot, box, steps, cards, icards, iconSvg, flow, vsd, c,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-03-3',
  code: 'RDS 3.3',
  title: 'Bitmaps: a million users in 128KB',
  sub: 'SETBIT · GETBIT · BITCOUNT · BITPOS · BITOP · BITFIELD',
};

/* SVG 1 — Everyday metaphor: sticky notes (Set) vs wall of switches (Bitmap). */
const switchWallSvg = () => {
  const on = new Set([2, 7, 11]);
  let sw = '';
  for (let i = 0; i < 16; i++) {
    const col = i % 8, row = Math.floor(i / 8);
    const x = 562 + col * 64, y = 74 + row * 78;
    const isOn = on.has(i);
    const bg = isOn ? '#e08a1e' : '#cfd8e3';
    const kx = isOn ? x + 32 : x + 14;
    sw += `<rect x="${x}" y="${y}" width="46" height="26" rx="13" fill="${bg}"/>` +
      `<circle cx="${kx}" cy="${y + 13}" r="9" fill="#fff"/>` +
      `<text x="${x + 23}" y="${y + 46}" text-anchor="middle" font-size="16" font-weight="${isOn ? '800' : '400'}" fill="${isOn ? '#b85a2b' : '#666'}">#${i}</text>`;
  }
  return `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <rect x="10" y="8" width="445" height="252" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="232" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Sticky notes (Redis Set)</text>
  <rect x="40" y="64" width="118" height="72" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="99" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">id: 7</text>
  <text x="99" y="122" text-anchor="middle" font-size="16" fill="#777">~42 B</text>
  <rect x="174" y="64" width="118" height="72" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="233" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">id: 1042</text>
  <text x="233" y="122" text-anchor="middle" font-size="16" fill="#777">~42 B</text>
  <rect x="308" y="64" width="118" height="72" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="367" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">id: 2091</text>
  <text x="367" y="122" text-anchor="middle" font-size="16" fill="#777">~42 B</text>
  <text x="232" y="182" text-anchor="middle" font-size="18" fill="#555">Stores each user ID + hash-table entry</text>
  <text x="232" y="214" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">1M users ≈ 42 MB</text>
  <text x="232" y="242" text-anchor="middle" font-size="16" fill="#777">any ID works (UUIDs, gaps)</text>

  <circle cx="496" cy="134" r="24" fill="#336791"/>
  <text x="496" y="141" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">VS</text>

  <rect x="536" y="8" width="564" height="252" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="818" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Wall of switches (Redis Bitmap)</text>
  ${sw}
  <text x="818" y="242" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Seat position IS the ID · 1 bit each → 1M users ≈ 125 KB</text>
</svg>`;
};

/* SVG 2 — Byte-and-bit memory layout of active:2026-08-22 (262 bytes for 3 bits). */
const byteLayoutSvg = () => {
  const drawByte = (x0, title, bitsLabel, setIdx, setBitNum) => {
    let g = `<text x="${x0 + 140}" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">${title}</text>` +
      `<text x="${x0 + 140}" y="76" text-anchor="middle" font-size="16" fill="#666">${bitsLabel}</text>`;
    for (let i = 0; i < 8; i++) {
      const bx = x0 + i * 35;
      const isSet = i === setIdx;
      g += `<rect x="${bx}" y="86" width="35" height="44" fill="${isSet ? '#e08a1e' : '#eef4fa'}" stroke="#336791" stroke-width="2"/>` +
        `<text x="${bx + 17.5}" y="116" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="${isSet ? '#fff' : '#7a8a99'}">${isSet ? '1' : '0'}</text>`;
    }
    const px = x0 + setIdx * 35 + 17.5;
    const cx = x0 + 140;
    g += `<circle cx="${px}" cy="134" r="3.5" fill="#b85a2b"/>` +
      `<path d="M${px},134 L${px},148 L${cx},148 L${cx},162" fill="none" stroke="#b85a2b" stroke-width="2.5"/>` +
      `<text x="${cx}" y="184" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">bit ${setBitNum} = 1</text>`;
    return g;
  };
  return `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <text x="555" y="24" text-anchor="middle" font-size="21" font-weight="800" fill="#336791">String key active:2026-08-22 after setting bits 7, 1042, and 2091</text>
  ${drawByte(20, 'Byte 0', 'bits 0–7', 7, 7)}
  <text x="355" y="116" text-anchor="middle" font-size="32" font-weight="800" fill="#888">···</text>
  <text x="355" y="148" text-anchor="middle" font-size="16" fill="#888">129 × 0 B</text>
  ${drawByte(415, 'Byte 130', 'bits 1040–1047', 2, 1042)}
  <text x="750" y="116" text-anchor="middle" font-size="32" font-weight="800" fill="#888">···</text>
  <text x="750" y="148" text-anchor="middle" font-size="16" fill="#888">130 × 0 B</text>
  ${drawByte(810, 'Byte 261', 'bits 2088–2095', 3, 2091)}
  <path d="M20,204 L20,222 L1090,222 L1090,204" fill="none" stroke="#c0392b" stroke-width="3"/>
  <rect x="215" y="232" width="680" height="34" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="255" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">STRLEN = ceil(2092 / 8) = 262 bytes allocated — all 0 except 3 bits</text>
</svg>`;
};

/* SVG 3 — Scaled memory bar chart: 125KB vs 42MB (335x) + 1-year projection. */
const scaleBarsSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs><marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <text x="10" y="42" font-size="20" font-weight="800" fill="#a52a1d">Redis Set</text>
  <text x="10" y="64" font-size="16" fill="#666" font-family="Menlo,monospace">active:set</text>
  <rect x="200" y="18" width="740" height="48" rx="8" fill="#c0392b"/>
  <text x="570" y="49" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">41,943,160 bytes (~42 MB)</text>
  <rect x="954" y="22" width="146" height="40" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="1027" y="49" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">335× bigger</text>

  <text x="10" y="108" font-size="20" font-weight="800" fill="#1f6b40">Bitmap</text>
  <text x="10" y="130" font-size="16" fill="#666" font-family="Menlo,monospace">active:full</text>
  <rect x="200" y="84" width="4" height="48" rx="1" fill="#2f7d4f"/>
  <line x1="258" y1="108" x2="212" y2="108" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <rect x="264" y="84" width="510" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="519" y="115" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">125,080 bytes (~125 KB) — true bar is 2 px wide</text>

  <line x1="10" y1="150" x2="1100" y2="150" stroke="#ddd" stroke-width="2"/>
  <rect x="10" y="164" width="530" height="46" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="275" y="194" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1 year of daily bitmaps: 365 × 125 KB = 45 MB</text>
  <rect x="570" y="164" width="530" height="46" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="835" y="194" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">1 year of daily Sets: 365 × 42 MB = 15.3 GB</text>
</svg>`;

/* SVG 4 — Byte vs bit range ruler for BITCOUNT and BITPOS on active:2026-08-22. */
const rangeRulerSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <path d="M50,34 L50,24 L725,24 L725,34" fill="none" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="387" y="18" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">BITCOUNT 0 999 BIT → bits 0–999 (stops before 1042 → count = 1)</text>

  <path d="M50,64 L50,54 L490,54 L490,64" fill="none" stroke="#336791" stroke-width="2.5"/>
  <text x="270" y="48" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">BITCOUNT 0 99 (BYTE) → bits 0–799 (count = 1)</text>

  <line x1="40" y1="92" x2="1070" y2="92" stroke="#404040" stroke-width="3.5"/>
  <circle cx="50" cy="92" r="5" fill="#404040"/>
  <circle cx="155" cy="92" r="9" fill="#e08a1e"/>
  <circle cx="490" cy="92" r="5" fill="#336791"/>
  <circle cx="555" cy="92" r="9" fill="#336791"/>
  <circle cx="725" cy="92" r="5" fill="#2f7d4f"/>
  <circle cx="855" cy="92" r="9" fill="#e08a1e"/>
  <circle cx="1040" cy="92" r="9" fill="#e08a1e"/>

  <g font-family="Menlo,monospace" font-size="16" font-weight="700" text-anchor="middle">
    <text x="50" y="120" fill="#555">0</text>
    <text x="155" y="120" fill="#b85a2b">7 (1)</text>
    <text x="490" y="120" fill="#336791">799</text>
    <text x="555" y="120" fill="#336791">800 (0)</text>
    <text x="725" y="120" fill="#2f7d4f">999</text>
    <text x="855" y="120" fill="#b85a2b">1042 (1)</text>
    <text x="1040" y="120" fill="#b85a2b">2091 (1)</text>
  </g>

  <rect x="62" y="136" width="215" height="32" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="169" y="158" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">BITPOS … 1 → bit 7</text>

  <rect x="355" y="136" width="520" height="32" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="615" y="158" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">byte 100 starts at bit 800 (0) → BITPOS … 0 100 = 800</text>
</svg>`;

/* SVG 5 — BITFIELD packed arbitrary-width integers inside one Redis string. */
const bitfieldSvg = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <text x="555" y="24" text-anchor="middle" font-size="20" font-weight="800" fill="#336791">One Redis string sliced into arbitrary-width integers (e.g. unsigned 8-bit u8)</text>

  <rect x="20" y="46" width="175" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="107" y="74" text-anchor="middle" font-size="16" fill="#555">bits 0–7 (u8)</text>
  <text x="107" y="102" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">12</text>

  <rect x="205" y="46" width="175" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="292" y="74" text-anchor="middle" font-size="16" fill="#555">bits 8–15 (u8)</text>
  <text x="292" y="102" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">0</text>

  <text x="418" y="92" text-anchor="middle" font-size="30" font-weight="800" fill="#888">···</text>

  <rect x="456" y="42" width="248" height="80" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="580" y="71" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">bits 100–107 (u8)</text>
  <text x="580" y="105" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">4 → 5  (+1)</text>

  <rect x="716" y="46" width="175" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="803" y="74" text-anchor="middle" font-size="16" fill="#555">bits 108–115 (u8)</text>
  <text x="803" y="102" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">9</text>

  <text x="930" y="92" text-anchor="middle" font-size="30" font-weight="800" fill="#888">···</text>

  <rect x="968" y="46" width="122" height="72" rx="10" fill="#f5f5f5" stroke="#bbb" stroke-width="2"/>
  <text x="1029" y="89" text-anchor="middle" font-size="18" fill="#777">more slots</text>

  <text x="555" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="#555">INCRBY u8 100 1 updates the 8-bit counter at bit offset 100 in place — no extra Redis keys</text>
</svg>`;

/* SVG 6 — BITOP AND / OR / XOR bit matrix across 3 daily keys. */
const bitopMatrixSvg = () => {
  const row = (y, label, bits, cnt, col, hl = false) => {
    let r = `<rect x="10" y="${y}" width="555" height="40" rx="8" fill="${hl ? col + '18' : '#fafafa'}" stroke="${hl ? col : '#d8d8d8'}" stroke-width="${hl ? 2.5 : 1.5}"/>` +
      `<text x="24" y="${y + 26}" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="${hl ? col : '#333'}">${label}</text>`;
    const xs = [268, 358, 448];
    bits.forEach((b, i) => {
      r += `<rect x="${xs[i] - 24}" y="${y + 5}" width="48" height="30" rx="6" fill="${b ? col : '#eceff3'}"/>` +
        `<text x="${xs[i]}" y="${y + 26}" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="${b ? '#fff' : '#8a96a3'}">${b}</text>`;
    });
    r += `<text x="530" y="${y + 27}" text-anchor="middle" font-size="19" font-weight="800" fill="${col}">= ${cnt}</text>`;
    return r;
  };
  const cardR = (y, title, quote, desc, col) =>
    `<rect x="595" y="${y}" width="505" height="94" rx="12" fill="${col}12" stroke="${col}" stroke-width="2.5"/>` +
    `<text x="615" y="${y + 29}" font-size="20" font-weight="800" fill="${col}">${title}</text>` +
    `<text x="615" y="${y + 55}" font-size="17" font-weight="700" fill="#262626">${quote}</text>` +
    `<text x="615" y="${y + 80}" font-size="16" fill="#555">${desc}</text>`;

  return `<svg viewBox="0 0 1110 342" width="1110" height="342" font-family="Arial">
  <g font-size="16" font-weight="800" fill="#555" text-anchor="middle">
    <text x="24" y="22" text-anchor="start">Daily bitmap key</text>
    <text x="268" y="22">bit 7</text>
    <text x="358" y="22">bit 1042</text>
    <text x="448" y="22">bit 2091</text>
    <text x="530" y="22">count</text>
  </g>
  ${row(32, 'active:2026-08-20', [0, 1, 0], 1, '#336791')}
  ${row(78, 'active:2026-08-21', [0, 1, 1], 2, '#336791')}
  ${row(124, 'active:2026-08-22', [1, 1, 1], 3, '#336791')}

  <line x1="10" y1="178" x2="565" y2="178" stroke="#b85a2b" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="200" y="166" width="175" height="24" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="287" y="184" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">BITOP results</text>

  ${row(198, 'AND  retained:3d', [0, 1, 0], 1, '#2f7d4f', true)}
  ${row(246, 'OR   any:3d', [1, 1, 1], 3, '#336791', true)}
  ${row(294, 'XOR  churn (21^22)', [1, 0, 0], 1, '#e08a1e', true)}

  ${cardR(32, 'AND · Retention', '"Active every day this week"', 'Cohort retention in microseconds vs SQL scan.', '#2f7d4f')}
  ${cardR(138, 'OR · Reach (MAU)', '"Active at least once this month"', 'No de-dup needed — 1 bit is unique per user.', '#336791')}
  ${cardR(244, 'XOR · Change / churn', '"Active on exactly 1 of 2 days"', 'Pair with AND + NOT for arrived & left today.', '#e08a1e')}
</svg>`;
};

/* SVG 7 — Sparse ID memory bomb: dense 125KB vs single offset 4,000,000,000 = 500MB. */
const sparseBombSvg = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <rect x="10" y="8" width="1090" height="76" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="30" y="38" font-size="19" font-weight="800" fill="#1f6b40">Dense IDs: 0 … 999,999</text>
  <rect x="290" y="20" width="22" height="26" rx="4" fill="#2f7d4f"/>
  <text x="328" y="39" font-size="19" font-weight="700" fill="#262626">125 KB holds 1,000,000 active users</text>
  <text x="30" y="68" font-size="17" fill="#555">Packed from zero — every byte carries 8 real users.</text>

  <rect x="10" y="100" width="1090" height="134" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="30" y="130" font-size="19" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">SETBIT active 4000000000 1</text>
  <text x="355" y="130" font-size="18" fill="#555">— a single DB sequence or Snowflake ID</text>

  <rect x="30" y="146" width="1032" height="36" rx="6" fill="#f7c8c4" stroke="#c0392b" stroke-width="2"/>
  <text x="530" y="170" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">~500 MB of empty ZEROS allocated in ONE blocking operation</text>
  <rect x="1062" y="146" width="18" height="36" rx="3" fill="#c0392b"/>
  <text x="1071" y="170" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">1</text>

  <text x="555" y="216" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">500 MB for ONE user — and it happens AGAIN on every daily key you create!</text>
</svg>`;

/* SVG 8 — Decision tree: when to use Bitmap vs Set vs HyperLogLog vs BITFIELD. */
const decisionTreeSvg = () => {
  const row = (y, q, sub, ans, note, col) =>
    `<rect x="300" y="${y}" width="390" height="68" rx="10" fill="${col}12" stroke="${col}" stroke-width="2.5"/>` +
    `<text x="495" y="${y + 29}" text-anchor="middle" font-size="19" font-weight="800" fill="${col}">${q}</text>` +
    `<text x="495" y="${y + 54}" text-anchor="middle" font-size="16" fill="#555">${sub}</text>` +
    `<text x="716" y="${y + 29}" font-size="19" font-weight="800" fill="${col}">${ans}</text>` +
    `<text x="716" y="${y + 54}" font-size="16" fill="#555">${note}</text>`;
  return `<svg viewBox="0 0 1110 332" width="1110" height="332" font-family="Arial">
  <defs><marker id="dtA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="118" width="218" height="96" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="119" y="158" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Does a Bitmap</text>
  <text x="119" y="188" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">fit your data?</text>

  <path d="M228,142 L294,44" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <path d="M228,158 L294,126" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <path d="M228,174 L294,208" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <path d="M228,190 L294,290" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>

  ${row(10, 'Sparse or UUID user IDs?', 'ID 1B = 125MB · UUID has no offset', '✗ Use Set or HyperLogLog', 'or map to dense IDs first', '#c0392b')}
  ${row(92, 'Need the member list back?', 'BITCOUNT only tells how many', '✗ Use a Redis Set', 'answers both who & how many', '#c0392b')}
  ${row(174, 'More than 1 bit of state?', 'active / trial / paid / churned', '⚠ BITFIELD or Hash', '1 bit = boolean state only', '#e08a1e')}
  ${row(256, 'Dense IDs + 0/1 + count?', 'DAU, feature flags, seen, A/B', '✓ Use a Bitmap!', '335× less RAM than a Set', '#2f7d4f')}
</svg>`;
};

/* Crisp 24x24 thin-stroke icons for icards. */
const icGrid = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#336791');
const icRuler = iconSvg('<path d="M3 12h18M6 8v8M10 10v4M14 8v8M18 10v4"/>', '#e08a1e');
const icVenn = iconSvg('<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>', '#2f7d4f');
const icWarn = iconSvg('<path d="M12 3L2 20h20L12 3z"/><line x1="12" y1="10" x2="12" y2="14"/><circle cx="12" cy="17.5" r=".6"/>', '#c0392b');
const icCpu = iconSvg('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>', '#336791');
const icRev = iconSvg('<polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>', '#e08a1e');
const icSearch = iconSvg('<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 3 — Strings', bai: '3.3' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Bitmaps:<br>a million users in 128KB',
    sub: 'Plain Redis strings addressed one bit at a time —<br>SETBIT · BITCOUNT · BITPOS · BITOP · BITFIELD',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px">` +
      `<div style="background:#f1f9f4;border:1.5px solid #9fd0b2;border-radius:10px;padding:8px 14px;text-align:center"><div style="font-size:23px;font-weight:800;color:#1f6b40">125KB vs 42MB</div><div style="font-size:16px;color:#555">1M dense users (335× less RAM)</div></div>` +
      `<div style="background:#eef4fa;border:1.5px solid #bdd3e8;border-radius:10px;padding:8px 14px;text-align:center"><div style="font-size:23px;font-weight:800;color:#245077">1 command</div><div style="font-size:16px;color:#555">BITOP AND / OR / XOR across days</div></div>` +
      `<div style="background:#fdf0ee;border:1.5px solid #e3a59c;border-radius:10px;padding:8px 14px;text-align:center"><div style="font-size:23px;font-weight:800;color:#a52a1d">500MB trap</div><div style="font-size:16px;color:#555">1 sparse ID at offset 4,000,000,000</div></div>` +
      `</div>` +
    icards([
      [icGrid, '1 bit per user (335× less RAM)', 'See why 1,000,000 dense users fit in <b>125KB</b> instead of <b>42MB</b> in a Redis Set.'],
      [icRuler, 'Count, locate & pack', 'Master <b>BITCOUNT</b> (and its byte-vs-bit trap), <b>BITPOS</b> for free slots, and <b>BITFIELD</b>.'],
      [icVenn, 'Cross-day set analytics', 'Compute daily retention, 30-day MAU, and churn in one command with <b>BITOP</b>.'],
      [icWarn, 'Avoid the 500MB sparse-ID trap', 'Know why one huge ID stalls Redis — and when to pick a <b>Set</b> or <b>HyperLogLog</b>.'],
    ], 2, { fs: 20 }) +
    box('The core mental model', `A bitmap is <b>not</b> a separate Redis data type — it is a plain <b>string</b> addressed one bit at a time. Every string command (${c('STRLEN')}, ${c('GET')}, ${c('EXPIRE')}, ${c('DEL')}) still works on it.`, 'lam'),
  },

  /* 3. Everyday metaphor */
  {
    t: 'Everyday example first: a wall of switches',
    body: switchWallSvg() +
      `<p style="font-size:21px;margin:0">Instead of writing down active user IDs on sticky notes, mount <b>one tiny switch per seat number</b>. Flip switch #1042 up when user 1042 logs in.</p>` +
      two(
        box('Why it is tiny', 'No ID text, no hash-table pointers — just <b>1 bit per user</b> (8 users per byte).', 'xanh'),
        box('The built-in trade-off', 'You must build the switchboard all the way up to the <b>highest seat number</b>.', 'do2'),
      ),
  },

  /* 4. Bitmap = plain string + memory cost model */
  {
    t: 'A bitmap is a plain string: how bytes grow',
    body: byteLayoutSvg() +
      two(
        box('Every string command applies', `${c('STRLEN')} returns the byte length (262). ${c('GET')}, ${c('DEL')}, and ${c('EXPIRE')} work just like on any other Redis string.`, 'lam'),
        box('The whole cost model', 'Memory is proportional to the <b>largest offset you touch</b>, NOT to the number of bits set to 1.', 'do2'),
      ),
  },

  /* 5. Basic operations (real code + real output) */
  {
    t: 'Basic operations: SETBIT, GETBIT, BITCOUNT, STRLEN',
    body: runRedis(`redis-cli SETBIT active:2026-08-22 1042 1
redis-cli SETBIT active:2026-08-22 2091 1
redis-cli SETBIT active:2026-08-22 7 1
redis-cli GETBIT active:2026-08-22 1042
redis-cli GETBIT active:2026-08-22 9999
redis-cli BITCOUNT active:2026-08-22
redis-cli STRLEN active:2026-08-22`, `(integer) 0
(integer) 0
(integer) 0
(integer) 1
(integer) 0
(integer) 3
(integer) 262`, { hl: [2, 5, 7], hlOut: [6, 7] }) +
      two(
        box('SETBIT returns the old bit', `Each ${c('SETBIT')} returned <b>0</b> (its previous value). <span style="white-space:nowrap">${c('GETBIT … 9999')}</span> returns <b>0</b> without growing the string.`, 'lam'),
        box('262 bytes for 3 users', `Highest offset touched = <b>2091</b> → ${c('⌈2092/8⌉ = 262')} bytes allocated, all zero except 3 bits.`, 'do2'),
      ),
  },

  /* 6. Real measurement: 1M users Bitmap vs Set */
  {
    t: 'The real measurement: 1M users, Bitmap vs Set',
    giua: true,
    body: two(
      cot(
        redisCli(`# 1M users, every one of them active
python3 -c "
for i in range(1_000_000):
    print(f'SETBIT active:full {i} 1')
" | redis-cli --pipe >/dev/null
redis-cli STRLEN active:full
redis-cli MEMORY USAGE active:full
redis-cli BITCOUNT active:full`, { sm: true, hl: [4, 7] }),
        term(`(integer) 125000
(integer) 125080
(integer) 1000000`, { sm: true, hl: [2], title: 'bitmap · active:full' }),
      ),
      cot(
        redisCli(`# Same information as a Set
python3 -c "
for i in range(1_000_000):
    print(f'SADD active:set {i}')
" | redis-cli --pipe >/dev/null
redis-cli MEMORY USAGE active:set
redis-cli SCARD active:set`, { sm: true, hl: [4, 6] }),
        term(`(integer) 41943160
(integer) 1000000`, { sm: true, hl: [1], title: 'set · active:set' }),
      ),
    ) +
    box('125KB versus 42MB — a factor of 335×', 'Exact same 1,000,000 users: <b>125,080 bytes</b> in a bitmap (125,000 B string + 80 B overhead) vs <b>41,943,160 bytes</b> in a Set. Only holds because IDs are <b>dense and start at 0</b>.', 'xanh'),
  },

  /* 7. Visual scale comparison + 1-year math */
  {
    t: 'Why 335× is an architectural difference',
    body: scaleBarsSvg() +
      bang(
        ['Dimension', 'Bitmap (active:full)', 'Set (active:set)'],
        [
          ['1M dense users (1 day)', '<b>125,080 B</b> (~125 KB)', '<b>41,943,160 B</b> (~42 MB)'],
          ['365 daily keys (1 year)', '<b>~45 MB</b> — fits easily in RAM', '<b>~15.3 GB</b> — cannot keep casually'],
          ['ID space required', 'Dense integers starting at 0', 'Any ID (UUID, sparse, huge)'],
        ],
        { crit: true, co: 20 },
      ),
  },

  /* 8. Counting & locating bits: BITCOUNT + BITPOS */
  {
    t: 'Counting and locating bits: BITCOUNT & BITPOS',
    body: runRedis(`redis-cli BITCOUNT active:2026-08-22
redis-cli BITCOUNT active:2026-08-22 0 99          # bytes 0–99
redis-cli BITCOUNT active:2026-08-22 0 999 BIT     # 7.0+: BITS 0–999
redis-cli BITPOS active:2026-08-22 1               # first set bit
redis-cli BITPOS active:2026-08-22 0 100           # first clear bit from byte 100`, `(integer) 3
(integer) 1
(integer) 1
(integer) 7
(integer) 800`, { hl: [2, 3, 5], hlOut: [2, 3, 5] }) +
      rangeRulerSvg(),
  },

  /* 9. Range trap + POPCNT + Negative indices + BITPOS */
  {
    t: 'The off-by-8 range trap & fast scanning',
    giua: true,
    body: vsd(
      redisCli('BITCOUNT active:2026-08-22 0 99', { sm: true }) +
        `<p style="font-size:20px;margin:8px 0 0">Ranges default to <b>BYTES</b>: ${c('0 99')} counts <b>bits 0–799</b> — 8× wider than users 0–99.</p>`,
      redisCli('BITCOUNT active:2026-08-22 0 999 BIT', { sm: true }) +
        `<p style="font-size:20px;margin:8px 0 0">Redis 7.0+ adds the explicit ${c('BIT')} suffix — removes an easy off-by-8 bug.</p>`,
      '✗ Default BYTE surprise',
      '✓ Explicit BIT range (7.0+)',
    ) +
    icards([
      [icCpu, 'O(N) with CPU POPCNT', 'Walks the string using a hardware population-count instruction: 1M bits = microseconds; 1B bits = not fast.'],
      [icRev, 'Negative indices work', `${c('BITCOUNT k -100 -1')} counts the last 100 bytes — same convention as ${c('GETRANGE')}.`],
      [icSearch, 'BITPOS allocates IDs', `Keep taken slots in a bitmap; ${c('BITPOS k 0')} finds the lowest free slot in O(N) with a tiny constant.`],
    ], 3, { fs: 19 }) +
    box('Practical rule for range & scan commands', `Always pass the explicit ${c('BIT')} suffix when your range is user IDs rather than bytes. Both ${c('BITCOUNT')} and ${c('BITPOS')} scan linearly — dense IDs keep strings small so counts finish in microseconds.`, 'lam'),
  },

  /* 10. BITFIELD packed integers */
  {
    t: 'Packed integers in one string: BITFIELD',
    body: bitfieldSvg() +
      two(
        cot(
          redisCli('BITFIELD k INCRBY u8 100 1', { sm: true }),
          box('Niche — and unbeatable when it fits', 'Stores small per-user counters or multi-bit states densely inside a single string instead of one key per user.', 'xanh'),
        ),
        bang(
          ['Overflow', 'Behavior at integer limit'],
          [
            [c('WRAP'), 'Wraps around modulo 2ⁿ (default)'],
            [c('SAT'), 'Saturates — clamps at min or max'],
            [c('FAIL'), 'Refuses the update and returns nil'],
          ],
          { crit: true, co: 19, cap: 'Configurable overflow modes' },
        ),
        'r46',
      ),
  },

  /* 11. Set operations across days: BITOP real commands & output */
  {
    t: 'Set operations across days: BITOP AND, OR, XOR',
    body: runRedis(`redis-cli SETBIT active:2026-08-20 1042 1 >/dev/null
redis-cli SETBIT active:2026-08-21 1042 1 >/dev/null
redis-cli SETBIT active:2026-08-21 2091 1 >/dev/null
redis-cli SETBIT active:2026-08-22 1042 1 >/dev/null
redis-cli BITOP AND retained:3d active:2026-08-20 active:2026-08-21 active:2026-08-22
redis-cli BITCOUNT retained:3d
redis-cli BITOP OR  any:3d active:2026-08-20 active:2026-08-21 active:2026-08-22
redis-cli BITCOUNT any:3d
redis-cli BITOP XOR churn active:2026-08-21 active:2026-08-22
redis-cli BITCOUNT churn`, `(integer) 262
(integer) 1
(integer) 262
(integer) 3
(integer) 262
(integer) 1`, { hl: [5, 7, 9], hlOut: [2, 4, 6] }) +
      `<div class="o info" style="font-size:19px"><div class="h">Reading the real output</div>${c('BITOP')} returns the destination byte length (<b>262</b>). ${c('active:2026-08-22')} still holds users <b>7, 1042, 2091</b> from earlier → ${c('AND')} leaves {1042} (<b>1</b>), ${c('OR')} gives {7, 1042, 2091} (<b>3</b>), ${c('XOR')} of 21st &amp; 22nd leaves {7} (<b>1</b>).</div>`,
  },

  /* 12. Visualizing BITOP + blocking warning */
  {
    t: 'Visualizing BITOP: retention, reach & churn',
    body: bitopMatrixSvg() +
      box('The cost: O(N) on the longest input — and it BLOCKS', 'Thirty <b>OR</b>s of a <b>125KB</b> bitmap are fast; thirty <b>OR</b>s of a <b>100MB</b> bitmap stall Redis’s single thread (Lesson 1.1). Compute on a <b>schedule</b> and cache the result — never per request.', 'do2'),
  },

  /* 13. Production JS pattern + scheduling flow */
  {
    t: 'Production pattern: rolling 30-day MAU in 8 lines',
    body: two(
      js(`// Daily active, retention & rolling 30-day MAU
export const markActive = (userId) =>
  redis.setBit(\`active:\${today()}\`, userId, 1);

export async function monthlyActive() {
  const days = last30Days().map(
    (d) => \`active:\${d}\`
  );
  await redis.bitOp('OR', 'active:mau', ...days);
  await redis.expire('active:mau', 3600);
  return redis.bitCount('active:mau');
}`, { sm: true, hl: [3, 9, 10] }),
      cot(
        steps([
          `<b>Write O(1):</b> ${c('markActive')} flips 1 bit in today’s key.`,
          `<b>Schedule BITOP:</b> compute ${c('active:mau')} hourly and set <span style="white-space:nowrap">${c('EXPIRE 3600')}</span>.`,
          `<b>Fast reads:</b> dashboards call ${c('BITCOUNT')} on the cached key.`,
        ]),
        box('No de-duplication needed', 'One bit is already unique per user — 30 daily bitmaps merge in microseconds.', 'xanh'),
      ),
      'r64',
    ) +
    flow([
      { t: 'User action', s: 'SETBIT active:today', mau: '#336791' },
      { t: 'Scheduled job', s: 'BITOP OR active:mau', mau: '#e08a1e' },
      { t: 'Cached bitmap', s: 'EXPIRE … 3600', mau: '#b85a2b' },
      { t: 'Dashboard', s: 'BITCOUNT active:mau', mau: '#2f7d4f' },
    ], { h: 122, fs: 21 }),
  },

  /* 14. Pitfall: sparse / huge user IDs */
  {
    t: 'Pitfall: sparse or huge IDs (500MB for 1 user)',
    body: sparseBombSvg() +
      vsd(
        `<p style="font-size:19px;margin:0">Passing raw <b>UUIDs</b>, <b>Snowflake IDs</b>, or IDs starting at <b>1,000,000,000</b> (125MB for 1 user) directly into ${c('SETBIT')}.</p>`,
        `<p style="font-size:19px;margin:0">1) Maintain a <b>dense internal index</b> (${c('HINCRBY')} + Hash).<br>2) <b>Bound the offset</b> before ${c('SETBIT')} so bad IDs fail loudly.</p>`,
        '✗ Opposite of every other Redis type',
        '✓ Two habits that keep you safe',
      ),
  },

  /* 15. Defending against sparse IDs + alternatives */
  {
    t: 'Safe write path: dense ID map & alternatives',
    body: flow([
      { t: 'Raw user ID', s: 'UUID / Snowflake', mau: '#336791' },
      { t: 'Hash + HINCRBY', s: 'dense bit position', mau: '#e08a1e' },
      { t: 'Bounds check', s: 'offset > MAX → fail', mau: '#c0392b' },
      { t: 'SETBIT key', s: 'safe, compact string', mau: '#2f7d4f' },
    ], { h: 124, fs: 21 }) +
    bang(
      ['Your workload', 'Pick this', 'Why'],
      [
        ['Dense IDs (0..N), 0/1 state, count', '<b>Bitmap</b>', '125KB / 1M users; single-command BITOP across days'],
        ['UUIDs or need member list (who)', '<b>Set</b>', 'Stores any ID; answers both who and how many'],
        ['UUIDs / huge scale, count only', '<b>HyperLogLog</b>', 'Constant tiny RAM when exact members are not needed'],
      ],
      { crit: true, co: 19 },
    ) +
    box('Fail loudly', `Guard every write with an explicit max-offset check so a rogue ID throws an error instead of allocating 500MB.`, 'lam'),
  },

  /* 16. Decision guide */
  {
    t: 'When a bitmap is the right — or wrong — choice',
    body: decisionTreeSvg() +
      box('The practical threshold', 'The <b>335×</b> RAM ratio (125KB vs 42MB) is why bitmaps are worth the ID constraints. Below a few thousand users, just use a <b>Set</b> and move on — the memory saved is not worth maintaining an ID map.', 'lam'),
  },

  /* 17. Practice / Exercise */
  {
    t: 'Practice: build daily actives & retention',
    body: `<p style="font-size:22px;margin:0">Three graded tasks from the Redis Code Lab — predict each result before running:</p>` +
      steps([
        `<b>Measure 1M users:</b> pipe 1,000,000 dense IDs into a bitmap (${c('SETBIT')}) and a Set (${c('SADD')}), then compare ${c('MEMORY USAGE')}.`,
        `<b>3-day retention:</b> run ${c('BITOP AND')} across three daily keys and count retained users with ${c('BITCOUNT')}.`,
        `<b>Diagnose the UUID mistake:</b> explain why keying a bitmap directly by UUID (or ID 1,000,000,000) fails in production.`,
      ]) +
      box('Expected results & solution', `<b>1)</b> ~<b>125KB</b> (125,080 B) vs ~<b>42MB</b> (41,943,160 B) — 335× smaller. <b>2)</b> ${c('BITOP AND retained:3d d1 d2 d3')} then ${c('BITCOUNT retained:3d')} — compute on a schedule with ${c('EXPIRE')}. <b>3)</b> UUIDs have no bit offset; ID 1,000,000,000 allocates 125MB for one user — use a <b>Set</b>, <b>HyperLogLog</b>, or a dense ${c('HINCRBY')} map.`, 'xanh'),
  },

  /* 18. Key terms */
  {
    t: 'Key terms from this lesson',
    giua: true,
    body: cards([
      ['SETBIT / GETBIT', 'Set or read one bit at an offset; the string grows to cover the largest offset touched.'],
      ['BITCOUNT', 'Counts set bits using CPU POPCNT; O(N) with a tiny constant; range defaults to <b>bytes</b>.'],
      ['BITPOS', 'Finds the first 0 or 1 bit — handy for allocating the lowest free slot in O(N).'],
      ['BITOP AND/OR/XOR', 'Boolean operations across bitmaps; O(N) and <b>blocking</b>, so run them on a schedule.'],
      ['BITFIELD', 'Treats a string as packed integers of arbitrary width with WRAP / SAT / FAIL overflow modes.'],
      ['Dense IDs', 'Integer IDs packed from 0; bitmap memory tracks the largest offset, not set-bit count.'],
    ], 3) +
    box('Three things to remember', '<b>1)</b> Plain string: 125KB vs 42MB (335×) for 1M dense users. <b>2)</b> Cost = largest offset, never use raw sparse/UUID IDs. <b>3)</b> Schedule & cache O(N) blocking BITOPs.', 'lam'),
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why does setting bit <b>2091</b> allocate <b>262 bytes</b> — and what happens with <span style="white-space:nowrap">${c('SETBIT active 4000000000 1')}</span>?</li>
<li>Why did ${c('BITCOUNT k 0 99')} cover bits 0–799, and how do you fix it in Redis 7.0+?</li>
<li>Why must a 30-day ${c('BITOP OR')} run on a schedule instead of per request?</li>
</ol>` +
      box('Answers', `<div style="display:flex;flex-direction:column;gap:6px">` +
        `<div><b>1)</b> Memory tracks the largest offset (⌈2092/8⌉ = 262 B); offset 4B allocates <b>500MB</b> in one blocking call.</div>` +
        `<div><b>2)</b> Ranges default to <b>bytes</b> (0–99 = bits 0–799); add the ${c('BIT')} suffix (${c('0 999 BIT')}).</div>` +
        `<div><b>3)</b> ${c('BITOP')} is O(N) and blocks Redis — precompute on a schedule and cache with ${c('EXPIRE')}.</div>` +
        `</div>`, 'xanh'),
  },

  /* 20. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li><b>Plain string</b> addressed by bit: 1M dense users = <b>125KB vs 42MB</b> (335×)</li>
<li>Memory tracks the <b>largest offset</b> — sparse or huge IDs blow up RAM</li>
<li>${c('BITOP AND / OR / XOR')} give retention, MAU, and churn in one command</li>
<li>${c('BITOP')} is <b>O(N) and blocking</b> — compute on a schedule and cache it</li>
<li>Use only for <b>dense IDs, boolean state, count-only</b> — else Set / HLL</li>
</ul>` +
      box('Practice & related', '<b>Code Lab:</b> cuongthai.com/code-lab/redis · <b>Related:</b> Node.js 12.3 — <i>Picking the right structure is worth 95× the RAM</i>', 'lam'),
  },
]);
