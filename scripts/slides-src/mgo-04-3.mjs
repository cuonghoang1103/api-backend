/**
 * mgo-04-3 — MongoDB · Chapter 4 · Lesson 4.3 "Compound indexes and the ESR rule" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (ch4.don — output chạy thật trên MongoDB 8.0).
 */
import {
  lamDeck, mongosh, js, java, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-04-3',
  code: 'MGO 4.3',
  title: 'Compound indexes and the ESR rule',
  sub: 'Equality · Sort · Range · prefixes · sort direction · SORT_MERGE',
};

/* SVG 1 — Everyday picture: paper phone book sorted by (city, surname, first name). */
const phoneBook = () => `<svg viewBox="0 0 1110 284" width="1110" height="284" font-family="Arial">
  <rect x="8" y="6" width="532" height="272" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="274" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Sorted by (city, surname, first name)</text>
  <rect x="30" y="52" width="488" height="34" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="274" y="75" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Ask: “Everyone named Nguyễn in Huế”</text>
  <text x="48" y="114" font-size="16" fill="#888" font-family="Menlo,monospace">Hà Nội  · Trần   · Minh</text>
  <rect x="34" y="126" width="480" height="96" rx="8" fill="#d7f0e0" stroke="#2f7d4f" stroke-width="2"/>
  <text x="48" y="152" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">Huế     · Nguyễn · An</text>
  <text x="48" y="180" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">Huế     · Nguyễn · Bình</text>
  <text x="48" y="208" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">Huế     · Nguyễn · Chi</text>
  <text x="274" y="254" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Open at Huế → Nguyễn → 1 contiguous block</text>

  <rect x="570" y="6" width="532" height="272" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="836" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Same book, wrong question</text>
  <rect x="592" y="52" width="488" height="34" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="836" y="75" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Ask: “Everyone named An in any city”</text>
  <rect x="596" y="96" width="480" height="28" rx="5" fill="#fde2e0"/>
  <text x="610" y="116" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">Đà Nẵng · Lê     · An   ← scattered</text>
  <text x="610" y="144" font-size="16" fill="#888" font-family="Menlo,monospace">Hà Nội  · Phạm   · Bình</text>
  <rect x="596" y="152" width="480" height="28" rx="5" fill="#fde2e0"/>
  <text x="610" y="172" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">Huế     · Nguyễn · An   ← scattered</text>
  <rect x="596" y="186" width="480" height="28" rx="5" fill="#fde2e0"/>
  <text x="610" y="206" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">TP.HCM  · Võ     · An   ← scattered</text>
  <text x="836" y="254" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">First name is sorted only inside each block</text>
</svg>`;

/* SVG 2 — Inside the B-tree keys: E-S-R vs E-R-S vs R-E-S. */
const esrBlocks = () => `<svg viewBox="0 0 1110 326" width="1110" height="326" font-family="Arial">
  <g>
    <rect x="6" y="4" width="352" height="318" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <rect x="6" y="4" width="352" height="60" rx="12" fill="#2f7d4f"/>
    <text x="182" y="30" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">E–S–R · 42 keys · 0 ms</text>
    <text x="182" y="53" text-anchor="middle" font-size="16" fill="#dff5e6" font-family="Menlo,monospace">{ trangThai:1, ngay:-1, tong:1 }</text>
    <rect x="22" y="78" width="320" height="36" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
    <text x="34" y="102" font-size="16" fill="#1f6b40" font-weight="700" font-family="Menlo,monospace">PAID | Nov 29 | 12M  ✓ #1</text>
    <rect x="22" y="122" width="320" height="36" rx="7" fill="#fff" stroke="#bfbfbf" stroke-width="1.5"/>
    <text x="34" y="146" font-size="16" fill="#888" font-family="Menlo,monospace">PAID | Nov 28 |  4M  ✗ skip</text>
    <rect x="22" y="166" width="320" height="36" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
    <text x="34" y="190" font-size="16" fill="#1f6b40" font-weight="700" font-family="Menlo,monospace">PAID | Nov 27 | 18M  ✓ #2</text>
    <rect x="22" y="210" width="320" height="36" rx="7" fill="#d7f0e0" stroke="#2f7d4f" stroke-width="1.8"/>
    <text x="182" y="234" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">… stop at 20th match (key #42)</text>
    <text x="182" y="276" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Check tong inside the key</text>
    <text x="182" y="302" text-anchor="middle" font-size="16" fill="#404040">Already sorted by date → no SORT</text>
  </g>
  <g>
    <rect x="379" y="4" width="352" height="318" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <rect x="379" y="4" width="352" height="60" rx="12" fill="#e08a1e"/>
    <text x="555" y="30" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">E–R–S · 125,575 keys · 89 ms</text>
    <text x="555" y="53" text-anchor="middle" font-size="16" fill="#fff4e5" font-family="Menlo,monospace">{ trangThai:1, tong:1, ngay:-1 }</text>
    <rect x="395" y="78" width="320" height="36" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="1.5"/>
    <text x="407" y="102" font-size="16" fill="#404040" font-family="Menlo,monospace">PAID | 10.0M | Mar 02</text>
    <rect x="395" y="122" width="320" height="36" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="1.5"/>
    <text x="407" y="146" font-size="16" fill="#404040" font-family="Menlo,monospace">PAID | 10.1M | Nov 29</text>
    <rect x="395" y="166" width="320" height="36" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="1.5"/>
    <text x="407" y="190" font-size="16" fill="#404040" font-family="Menlo,monospace">PAID | 10.2M | Jan 14</text>
    <rect x="395" y="210" width="320" height="36" rx="7" fill="#fbe9dc" stroke="#e08a1e" stroke-width="1.8"/>
    <text x="555" y="234" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">… must read all 125,575 keys</text>
    <text x="555" y="276" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">Range first breaks date order</text>
    <text x="555" y="302" text-anchor="middle" font-size="16" fill="#404040">Blocking SORT before limit(20)</text>
  </g>
  <g>
    <rect x="752" y="4" width="352" height="318" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <rect x="752" y="4" width="352" height="60" rx="12" fill="#c0392b"/>
    <text x="928" y="30" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">R–E–S · 145,272 keys · 139 ms</text>
    <text x="928" y="53" text-anchor="middle" font-size="16" fill="#fde2e0" font-family="Menlo,monospace">{ tong:1, trangThai:1, ngay:-1 }</text>
    <rect x="768" y="78" width="320" height="36" rx="7" fill="#fff" stroke="#c0392b" stroke-width="1.5"/>
    <text x="780" y="102" font-size="16" fill="#888" font-family="Menlo,monospace">10.0M | NEW  | Nov 29 (skip)</text>
    <rect x="768" y="122" width="320" height="36" rx="7" fill="#fff" stroke="#c0392b" stroke-width="1.5"/>
    <text x="780" y="146" font-size="16" fill="#404040" font-family="Menlo,monospace">10.0M | PAID | Mar 02</text>
    <rect x="768" y="166" width="320" height="36" rx="7" fill="#fff" stroke="#c0392b" stroke-width="1.5"/>
    <text x="780" y="190" font-size="16" fill="#404040" font-family="Menlo,monospace">10.1M | PAID | Nov 28</text>
    <rect x="768" y="210" width="320" height="36" rx="7" fill="#fde2e0" stroke="#c0392b" stroke-width="1.8"/>
    <text x="928" y="234" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">… 145,272 keys across buckets</text>
    <text x="928" y="276" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">One block per total value</text>
    <text x="928" y="302" text-anchor="middle" font-size="16" fill="#404040">Worst scan + blocking SORT</text>
  </g>
</svg>`;

/* SVG 3 — 100 MB sort memory limit overflowing into 3 disk spills. */
const sortSpill = () => `<svg viewBox="0 0 430 306" width="430" height="306" font-family="Arial">
  <defs><marker id="spA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="20" y="6" width="390" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="215" y="31" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1,000,000 docs to sort</text>
  <text x="215" y="54" text-anchor="middle" font-size="16" fill="#404040">263.6 MB totalDataSizeSorted</text>
  <line x1="215" y1="64" x2="215" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#spA)"/>
  <rect x="40" y="96" width="350" height="64" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="215" y="124" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">SORT RAM limit: 100 MB</text>
  <text x="215" y="148" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">263.6 MB does not fit → spills!</text>
  <line x1="115" y1="160" x2="80" y2="198" stroke="#c0392b" stroke-width="2.5" marker-end="url(#spA)"/>
  <line x1="215" y1="160" x2="215" y2="198" stroke="#c0392b" stroke-width="2.5" marker-end="url(#spA)"/>
  <line x1="315" y1="160" x2="350" y2="198" stroke="#c0392b" stroke-width="2.5" marker-end="url(#spA)"/>
  <rect x="16" y="204" width="122" height="62" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="77" y="232" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Spill #1</text>
  <text x="77" y="254" text-anchor="middle" font-size="16" fill="#555">temp disk</text>
  <rect x="154" y="204" width="122" height="62" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="215" y="232" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Spill #2</text>
  <text x="215" y="254" text-anchor="middle" font-size="16" fill="#555">temp disk</text>
  <rect x="292" y="204" width="122" height="62" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="353" y="232" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Spill #3</text>
  <text x="353" y="254" text-anchor="middle" font-size="16" fill="#555">temp disk</text>
  <text x="215" y="294" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">usedDisk: true · spills: 3 (slow!)</text>
</svg>`;

/* SVG 4 — Compound index prefixes diagram. */
const prefixDiagram = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <rect x="14" y="8" width="206" height="48" rx="8" fill="#336791"/>
  <text x="117" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">1. trangThai: 1</text>
  <rect x="228" y="8" width="206" height="48" rx="8" fill="#336791"/>
  <text x="331" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">2. ngay: -1</text>
  <rect x="442" y="8" width="206" height="48" rx="8" fill="#336791"/>
  <text x="545" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">3. tong: 1</text>
  <text x="672" y="39" font-size="19" font-weight="800" fill="#245077">← Compound index key order</text>

  <rect x="14" y="70" width="206" height="26" rx="6" fill="#d7f0e0" stroke="#2f7d4f" stroke-width="2"/>
  <text x="117" y="89" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">prefix 1</text>
  <text x="672" y="89" font-size="17" font-weight="700" fill="#1f6b40">✓ { trangThai } → IXSCAN (9,909 keys)</text>

  <rect x="14" y="104" width="420" height="26" rx="6" fill="#d7f0e0" stroke="#2f7d4f" stroke-width="2"/>
  <text x="224" y="123" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">prefix 1 + 2</text>
  <text x="672" y="123" font-size="17" font-weight="700" fill="#1f6b40">✓ { trangThai, ngay } → IXSCAN (438 keys)</text>

  <rect x="14" y="138" width="206" height="26" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <rect x="442" y="138" width="206" height="26" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="117" y="157" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">bounds</text>
  <text x="545" y="157" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">key check</text>
  <text x="672" y="157" font-size="17" font-weight="700" fill="#9a4a12">⚠ { trangThai, tong } → skips ngay (9,910 keys)</text>

  <rect x="228" y="172" width="206" height="26" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="331" y="191" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">no leading field</text>
  <text x="672" y="191" font-size="17" font-weight="700" fill="#a52a1d">✗ { ngay } alone → COLLSCAN (1,000,000 docs)</text>
</svg>`;

/* SVG 5 — Sort direction: forward, backward, and impossible mixed direction. */
const sortDir = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs>
    <marker id="sdG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="sdB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="6" y="4" width="738" height="190" rx="12" fill="#fafbfc" stroke="#c9d5e2" stroke-width="2"/>
  <line x1="28" y1="36" x2="720" y2="36" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#sdG)"/>
  <text x="374" y="25" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Forward walk → { trangThai: 1, ngay: -1 } (or ngay: -1 after E)</text>

  <rect x="24" y="54" width="166" height="68" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="107" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">NEW</text>
  <text x="107" y="107" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">2026-11-10</text>

  <rect x="202" y="54" width="166" height="68" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="285" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">NEW</text>
  <text x="285" y="107" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">2026-11-01</text>

  <rect x="380" y="54" width="166" height="68" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="463" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12" font-family="Menlo,monospace">PAID</text>
  <text x="463" y="107" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">2026-11-10</text>

  <rect x="558" y="54" width="166" height="68" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="641" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12" font-family="Menlo,monospace">PAID</text>
  <text x="641" y="107" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">2026-11-01</text>

  <line x1="720" y1="146" x2="28" y2="146" stroke="#336791" stroke-width="3.5" marker-end="url(#sdB)"/>
  <text x="374" y="178" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">← Backward walk: exact reverse { trangThai: -1, ngay: 1 } (or ngay: 1 after E)</text>

  <rect x="764" y="4" width="340" height="190" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="934" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Mixed direction</text>
  <rect x="786" y="54" width="296" height="58" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="934" y="79" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">sort({ trangThai: 1,</text>
  <text x="934" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">       ngay: 1 })</text>
  <text x="934" y="144" text-anchor="middle" font-size="17" fill="#404040">Neither forward nor reverse</text>
  <text x="934" y="172" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">→ SORT ← COLLSCAN</text>
</svg>`;

/* SVG 6 — $in with SORT_MERGE across two pre-sorted index blocks. */
const sortMerge = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <defs><marker id="smA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="8" y="10" width="344" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="180" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Branch 1: NEW (ngay ↓)</text>
  <text x="180" y="68" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">Nov 10 → Nov 08 → Nov 05 …</text>

  <rect x="8" y="110" width="344" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="180" y="138" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">Branch 2: SHIPPED (ngay ↓)</text>
  <text x="180" y="168" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">Nov 09 → Nov 07 → Nov 06 …</text>

  <path d="M352,49 L424,84" stroke="#2f7d4f" stroke-width="3" marker-end="url(#smA)"/>
  <path d="M352,149 L424,114" stroke="#2f7d4f" stroke-width="3" marker-end="url(#smA)"/>

  <rect x="430" y="42" width="240" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="550" y="80" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">SORT_MERGE</text>
  <text x="550" y="108" text-anchor="middle" font-size="17" fill="#404040">compare 2 heads,</text>
  <text x="550" y="134" text-anchor="middle" font-size="17" fill="#404040">stop at limit(20)</text>

  <line x1="670" y1="99" x2="736" y2="99" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#smA)"/>

  <rect x="742" y="34" width="360" height="130" rx="12" fill="#d7f0e0" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="922" y="68" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Top 20 newest orders</text>
  <text x="922" y="100" text-anchor="middle" font-size="16" fill="#262626" font-family="Menlo,monospace">Nov 10 · Nov 09 · Nov 08 …</text>
  <text x="922" y="138" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">21 keys · 20 docs · no SORT</text>
</svg>`;

/* SVG 7 — Selective range exception: E-R-S (136 keys) vs E-S-R (30,122 keys). */
const selectiveRange = () => `<svg viewBox="0 0 1110 222" width="1110" height="222" font-family="Arial">
  <text x="8" y="26" font-size="19" font-weight="800" fill="#262626">Very selective range: tong ≥ 19,990,000 VND (only a handful of PAID orders match)</text>

  <text x="8" y="78" font-size="20" font-weight="800" fill="#1f6b40">E–R–S</text>
  <text x="8" y="104" font-size="16" fill="#555" font-family="Menlo,monospace">{ trangThai, tong, ngay }</text>
  <rect x="276" y="56" width="22" height="48" rx="6" fill="#2f7d4f"/>
  <text x="312" y="80" font-size="21" font-weight="800" fill="#1f6b40">136 keys — WINNER (planner auto-picked)</text>
  <text x="312" y="104" font-size="17" fill="#555">Narrow range + tiny in-memory sort of a few dozen keys</text>

  <text x="8" y="162" font-size="20" font-weight="800" fill="#a52a1d">E–S–R</text>
  <text x="8" y="188" font-size="16" fill="#555" font-family="Menlo,monospace">{ trangThai, ngay, tong }</text>
  <rect x="276" y="140" width="820" height="48" rx="8" fill="#c0392b"/>
  <text x="686" y="171" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">30,122 keys examined (221× more keys!)</text>
  <text x="276" y="212" font-size="17" fill="#555">Must walk 30,122 PAID keys by date before finding 20 orders that large</text>
</svg>`;

/* Crisp single-color outline icons for icards. */
const icoEq = iconSvg('<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/>', '#336791');
const icoSort = iconSvg('<path d="M7 4v16M7 20l-4-4M7 20l4-4M17 20V4M17 4l-4 4M17 4l4 4"/>', '#2f7d4f');
const icoRange = iconSvg('<path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 4 — Indexes and explain', bai: '4.3' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Compound indexes<br>&amp; the ESR rule',
    sub: 'Equality · Sort · Range — how field order turns<br>145,272 keys into 42 on the exact same three fields.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    body: steps([
      'Why <b>field order</b> in a compound index changes work by <b>3,000×</b>',
      'The <b>ESR rule</b> (Equality → Sort → Range) and why it eliminates in-memory sorts',
      'What an unindexed <b>SORT</b> costs: the <b>100 MB</b> limit and disk spills',
      '<b>Index prefixes</b>, <b>sort direction</b>, and how ' + c('$in') + ' triggers <b>SORT_MERGE</b>',
      'When <b>ESR is not the best</b> (a very selective range) — and how to verify with ' + c('explain()'),
    ]) +
    box('PostgreSQL parallel (Lesson PG 9.2)',
      'Composite B-tree indexes in PostgreSQL follow the exact same rules: leftmost prefix, sort order, and equality before range.', 'lam') +
    box('Done when',
      'Classify any query’s <b>E, S, R</b> fields, write its compound index, and name when to benchmark <b>E–R–S</b> too.', 'xanh'),
  },

  /* 3 — Everyday analogy first */
  {
    t: 'Everyday picture: a paper phone book',
    body: `${phoneBook()}
<p style="font-size:22px;margin:0">A compound index is sorted by its <b>first field</b>, then the <b>second inside each first-field block</b>, then the third. Its field order decides which questions are cheap.</p>
${box('Mental model', 'Looking up <b>(Huế, Nguyễn)</b> opens one contiguous block. Looking up <b>first name = An</b> alone forces a scan of the whole book — exactly like a <b>COLLSCAN</b>.', 'lam')}`,
  },

  /* 4 — The real screen on ch4.don */
  {
    t: 'The screen: paid orders ≥ 10M VND, newest first',
    body: `${runMongo(
      `// Accountant's screen on ch4.don (trangThai=status, tong=total, ngay=date)
db.don.find({ trangThai: 'PAID', tong: { $gte: 10000000 } })
      .sort({ ngay: -1 }).limit(20)

db.don.countDocuments({ trangThai: 'PAID', tong: { $gte: 10000000 } })`,
      `125575`,
      { sm: true, hl: [2, 3] },
    )}
${icards([
  [icoEq, 'E — Equality', `${c("trangThai: 'PAID'")} narrows the search to one exact status block.`],
  [icoSort, 'S — Sort', `${c('.sort({ ngay: -1 })')} asks for the newest 20 orders first.`],
  [icoRange, 'R — Range', `${c('tong: { $gte: 10000000 }')} matches <b>125,575</b> orders in total.`],
], 3, { fs: 18 })}
${box('The experiment', 'Create <b>three compound indexes</b> on the exact same three fields in three orders, force each with ' + c('hint()') + ', then let the planner choose.', 'lam')}`,
  },

  /* 5 — Same 3 fields, 3 orders: real explain results */
  {
    t: 'Same three fields, three orders: 3,000× difference',
    body: `${bang(
      ['Order', 'Index definition', 'Winning plan', 'Keys', 'Docs', 'Time'],
      [
        ['E–R–S', c('{ trangThai: 1, tong: 1, ngay: -1 }'), c('FETCH ← SORT ← IXSCAN'), '125,575', '20', '89 ms'],
        ['E–S–R ✓', c('{ trangThai: 1, ngay: -1, tong: 1 }'), c('LIMIT ← FETCH ← IXSCAN'), '42', '20', '0 ms'],
        ['R–E–S', c('{ tong: 1, trangThai: 1, ngay: -1 }'), c('FETCH ← SORT ← IXSCAN'), '145,272', '20', '139 ms'],
        ['Auto', 'Planner (no hint) picked E–S–R', c('LIMIT ← FETCH ← IXSCAN'), '42', '20', '0 ms'],
      ],
      { crit: true, hl: [1], co: 18 },
    )}
${term(`// Real explain('executionStats') on ch4.don (1,000,000 docs, limit 20)
{ index: 'trangThai_1_tong_1_ngay_-1', keHoach: 'FETCH ← SORT ← IXSCAN',  keys: 125575, ms: 89  }
{ index: 'trangThai_1_ngay_-1_tong_1', keHoach: 'LIMIT ← FETCH ← IXSCAN', keys: 42,     ms: 0   }
{ index: 'tong_1_trangThai_1_ngay_-1', keHoach: 'FETCH ← SORT ← IXSCAN',  keys: 145272, ms: 139 }`, { sm: true, hl: [3] })}
${box('Result', '<b>42 keys (0 ms)</b> vs <b>125,575 keys (89 ms)</b> vs <b>145,272 keys (139 ms)</b> — same fields, same query, ~3,000× difference.', 'xanh')}`,
  },

  /* 6 — Why E-S-R wins (visual B-tree blocks) */
  {
    t: 'Why E–S–R wins: inside the B-tree keys',
    body: `${esrBlocks()}
${box('Notice docs = 20 in all three plans (MongoDB 8.0)',
  'MongoDB 8.0 sorts the <b>index keys</b> before fetching documents, so E–R–S and R–E–S still fetch only 20 documents — yet scanning and sorting 125k–145k keys still burns CPU and latency.', 'lam')}`,
  },

  /* 7 — The ESR rule & why it works */
  {
    t: 'The ESR rule: Equality, Sort, Range',
    body: `${flow([
      { t: '1. Equality (E)', s: 'cut to 1 block', mau: '#336791' },
      { t: '2. Sort (S)', s: 'already ordered', mau: '#2f7d4f' },
      { t: '3. Range (R)', s: 'check on keys', mau: '#e08a1e' },
      { t: 'LIMIT stops early', s: 'no in-memory SORT', mau: '#b85a2b' },
    ], { h: 118, fs: 21 })}
${icards([
  [icoEq, 'Equality first', 'Exact matches (' + c("trangThai: 'PAID'") + ') narrow the index to one contiguous block. Multiple equality fields can go in any order among themselves.'],
  [icoSort, 'Sort next', 'Inside that block, keys are already in the order you need — no blocking ' + c('SORT') + ' stage, and ' + c('limit()') + ' stops early.'],
  [icoRange, 'Range last', c('$gt') + ', ' + c('$lt') + ', ' + c('$gte') + ', ' + c('$ne') + ', regexes — checked on each key walked. Put a range before Sort and sort order is destroyed.'],
], 3, { fs: 18 })}
${box('One-line memory hook', '<b>Equality</b> picks the shelf, <b>Sort</b> arranges the books on it, <b>Range</b> filters while you walk down the shelf.', 'xanh')}`,
  },

  /* 8 — Deep pages: ESR still has to walk */
  {
    t: 'Deep pages: ESR still has to walk',
    body: `${runMongo(
      `// Page 500: skip(9980).limit(20) on the same accountant's screen
const q = () => db.don.find({ trangThai: 'PAID', tong: { $gte: 10000000 } })
                      .sort({ ngay: -1 }).skip(9980).limit(20);
({ ERS: f(q().hint('trangThai_1_tong_1_ngay_-1')),
   ESR: f(q().hint('trangThai_1_ngay_-1_tong_1')) })`,
      `{
  ERS: { n: 20, keys: 125575, docs: 20, ms: 103 },
  ESR: { n: 20, keys: 20216,  docs: 20, ms: 19  }
}`,
      { sm: true, hl: [3], hlOut: [3] },
    )}
${two(
  box('Why 20,216 keys on page 500?', 'ESR still avoids a blocking <b>SORT</b>, but ' + c('skip(9980)') + ' forces the server to walk past every earlier match (and rejected keys in between).', ''),
  box('The full fix (Lesson 2.6)', 'Use <b>keyset pagination</b>: add ' + c('ngay: { $lt: lastSeen }') + ' instead of ' + c('skip()') + '. Every page becomes a fast "first page".', 'xanh'),
)}`,
  },

  /* 9 — What a SORT without an index costs */
  {
    t: 'What a SORT without an index costs: 100 MB, then disk',
    body: `${two(
      cot(
        runMongo(
          `// Sort 1M docs by unindexed { tinh: 1, tong: -1 }
db.don.find({}).sort({ tinh: 1, tong: -1 }).explain('executionStats')`,
          `{ stage: 'SORT', nReturned: 1000000,
  totalDataSizeSorted_MB: 263.6, memLimit_MB: 100,
  usedDisk: true, spills: 3 }`,
          { sm: true, hlOut: [2, 3] },
        ),
        term(`// With .allowDiskUse(false):
QueryExceededMemoryLimitNoDiskUseAllowed:
Sort exceeded memory limit of 104857600 bytes,
but did not opt in to external sorting.`, { sm: true, hl: [2] }),
      ),
      sortSpill(),
      'r64',
    )}
${box('Red flag even when it “works”',
  'Since MongoDB 6.0, ' + c('allowDiskUse') + ' is on by default — so large unindexed sorts succeed <b>slowly</b> via disk temp files. Turn it off (or use older defaults) and the query fails.', 'do2')}`,
  },

  /* 10 — Index prefixes overview */
  {
    t: 'Index prefixes: which queries can one index serve?',
    body: `${prefixDiagram()}
${bang(
  ['Query on ch4.don', 'Winning plan', 'Keys', 'Docs', 'Why'],
  [
    [c("{ trangThai: 'NEW' }"), c('FETCH ← IXSCAN'), '9,909', '9,909', 'Prefix 1'],
    [c("{ trangThai: 'NEW', ngay: { $gte: ... } }"), c('FETCH ← IXSCAN'), '438', '438', 'Prefix 1 + 2'],
    [c("{ ngay: { $gte: ISODate('2026-11-01') } }"), c('COLLSCAN'), '0', '1,000,000', 'Not a prefix!'],
    [c("{ trangThai: 'NEW', tong: 50000 }"), c('FETCH ← IXSCAN'), '9,910', '0', 'Bounds on prefix 1'],
  ],
  { crit: true, hl: [2], co: 18 },
)}`,
  },

  /* 11 — Prefixes in practice & redundant indexes */
  {
    t: 'Prefixes in practice: skip-middle & redundant indexes',
    body: two(
      cot(
        term(`// Real explain on { trangThai:1, ngay:-1, tong:1 }
{
  chiTrangThai: {
    keHoach: 'FETCH ← IXSCAN', keys: 9909, docs: 9909
  },
  trangThaiVaNgay: {
    keHoach: 'FETCH ← IXSCAN', keys: 438,  docs: 438
  },
  chiNgay:
    { keHoach: 'COLLSCAN', keys: 0, docs: 1000000 },
  boQuaGiua: {
    keHoach: 'FETCH ← IXSCAN', keys: 9910, docs: 0
  }
}`, { sm: true, hl: [10, 12] }),
        `<div class="cap">Real MongoDB 8.0 <code>explain('executionStats')</code> on <code>ch4.don</code> (1,000,000 docs).</div>`,
      ),
      cot(
        box('Why 0 docs when skipping the middle?',
          'Query ' + c("{ trangThai: 'NEW', tong: 50000 }") + ' uses bounds on ' + c('trangThai') + ', checks ' + c('tong') + ' on all 9,910 NEW keys, finds 0 matches → <b>0 documents fetched</b>.', 'lam'),
        box('Drop redundant indexes',
          'Because ' + c('{ a: 1, b: 1 }') + ' already serves ' + c('{ a: 1 }') + ' as a prefix, a standalone ' + c('{ a: 1 }') + ' index is redundant. Drop it to save RAM and write cost (Lesson 4.5).', 'xanh'),
        box('Phone book rule again',
          'Dates are sorted only <i>inside</i> each status block — so querying ' + c('ngay') + ' alone fell back to scanning all 1,000,000 docs.', 'do2'),
      ),
      '',
    ),
  },

  /* 12 — Sort direction */
  {
    t: 'Sort direction: forward, backward, and mixed',
    body: `${sortDir()}
${two(
  term(`// Index: { trangThai: 1, ngay: -1, tong: 1 }
// ngayGiam:  { trangThai:'NEW' } sort({ ngay: -1 })
// ngayTang:  { trangThai:'NEW' } sort({ ngay: 1 })
// haiChieu:  {} sort({ trangThai: -1, ngay: 1 })
// tronChieu: {} sort({ trangThai: 1,  ngay: 1 }).limit(5)
{
  ngayGiam:     'FETCH ← IXSCAN(forward)',
  ngayTang:     'FETCH ← IXSCAN(backward)',
  haiChieuDung: 'FETCH ← IXSCAN(backward)',
  tronChieu:    'SORT ← COLLSCAN(forward)'
}`, { sm: true, hl: [10] }),
  cot(
    box('When direction matters',
      'A B-tree can be walked <b>forward</b> or <b>backward</b>. For a <b>single-field</b> sort, ' + c('1') + ' and ' + c('-1') + ' are identical.', 'xanh'),
    box('Multi-field sorts',
      'Direction matters only when sorting on <b>multiple fields</b>: the sort must match the index order or its <b>exact reverse</b>.', 'lam'),
  ),
  'r64',
)}`,
  },

  /* 13 — $in is several equalities: SORT_MERGE */
  {
    t: '$in is several equalities: SORT_MERGE',
    body: `${sortMerge()}
${two(
  cot(runMongo(
    `// "NEW or SHIPPED, newest first, limit 20"
db.don.find({ trangThai: { $in: ['NEW', 'SHIPPED'] } })
      .sort({ ngay: -1 }).limit(20)`,
    `{
  keHoach: 'LIMIT ← FETCH ← SORT_MERGE ← [2 nhánh]',
  n: 20, keys: 21, docs: 20
}`,
    { sm: true, hlOut: [2, 3] },
  )),
  cot(
    box('Why $in counts as Equality',
      'Each value in ' + c('$in') + ' points to a pre-sorted date block. MongoDB merges those sorted streams with <b>SORT_MERGE</b> — no full ' + c('SORT') + '.', 'xanh'),
    box('Watch long $in lists',
      'A long ' + c('$in') + ' array creates many merge branches. Always check ' + c('explain()') + ' on realistic list sizes.', ''),
  ),
  'r64',
)}`,
  },

  /* 14 — When ESR is NOT the best: very selective range */
  {
    t: 'When ESR is not the best: a very selective range',
    body: `${selectiveRange()}
${two(
  box('Why E–R–S won here',
    'At ' + c('tong >= 19,990,000') + ', the range matches only a handful of PAID orders. Scanning <b>136 keys</b> and sorting a few dozen in RAM beats walking <b>30,122 keys</b> by date.', 'xanh'),
  box('Guideline, not a law',
    'ESR targets the typical case (broad range). When a range is far more selective than other fields, the planner races both (Lesson 4.2) — <b>measure both orders</b> on realistic data.', 'lam'),
)}
<p style="font-size:21px;margin:0">In this test, the MongoDB query planner raced E–R–S and E–S–R automatically and picked <b>E–R–S</b> on its own.</p>`,
  },

  /* 15 — Common trap (vsd) */
  {
    t: 'Common trap: ordering by query order or “importance”',
    body: `${vsd(
      `${mongosh(`// Query writes tong first:
db.don.find({
  tong: { $gte: 10000000 },
  trangThai: 'PAID'
}).sort({ ngay: -1 }).limit(20)

// Index copied query order (R-E-S):
{ tong: 1, trangThai: 1, ngay: -1 }`, { sm: true, hl: [8] })}
<p style="font-size:19px;margin:8px 0 0">Result: <b class="do">145,272 keys + SORT · 139 ms</b></p>`,
      `${mongosh(`// Exact same query!
// Query key order means NOTHING to MongoDB.
// Classify first:
//   E: trangThai · S: ngay · R: tong

// Index follows E-S-R:
{ trangThai: 1, ngay: -1, tong: 1 }`, { sm: true, hl: [7] })}
<p style="font-size:19px;margin:8px 0 0">Result: <b class="xanh">42 keys · no SORT · 0 ms</b></p>`,
      '✗ Wrong — copying the query object',
      '✓ Right — classify E, S, R first',
    )}
${box('Golden rule',
  'The order of fields in your <b>query object</b> means nothing to MongoDB; the order of fields in your <b>index</b> means everything.', 'do2')}`,
  },

  /* 16 — At work: one index per screen, not per field */
  {
    t: 'At work: one index per screen, not per field',
    body: two(
      cot(
        box('Code-review anti-pattern',
          'Putting ' + c('@Indexed') + ' on five separate fields. MongoDB rarely intersects indexes — it picks one and filters the rest by reading documents (Lesson 4.2).', 'do2'),
        steps([
          'List your top screens &amp; API queries (Ch 3 workload table)',
          'Classify each query’s fields as <b>E</b>, <b>S</b>, or <b>R</b>',
          'Create <b>one compound index per query family</b>, reusing prefixes where queries overlap',
        ]),
      ),
      cot(
        `<div class="tcap">Spring Data MongoDB</div>` +
        java(`@CompoundIndex(
  def = "{'trangThai': 1, 'ngay': -1, 'tong': 1}"
)
public class Order { /* ... */ }`, { sm: true, hl: [2] }),
        `<div class="tcap" style="margin-top:4px">Mongoose (Chapter 8)</div>` +
        js(`orderSchema.index({
  trangThai: 1, ngay: -1, tong: 1
});`, { sm: true, hl: [2] }),
        box('Fewer, smarter indexes',
          'Reusing prefixes lets two or three screens share one compound index — saving RAM and write overhead.', 'xanh'),
      ),
    ),
  },

  /* 17 — What an interviewer will ask */
  {
    t: 'What an interviewer will ask',
    body: `${bang(
      ['Interview question', 'Strong, concise answer'],
      [
        ['How do you order compound index fields?', '<b>ESR</b>: Equality first, then Sort, then Range — then verify with ' + c('explain()') + '.'],
        ['Why does a range before Sort hurt?', 'After a range, keys are ordered by the range field, breaking sort order and forcing an in-memory ' + c('SORT') + '.'],
        ['Can { a: 1, b: 1 } serve a query on b?', 'Not efficiently: ' + c('b') + ' is sorted only inside each ' + c('a') + '. It serves ' + c('a') + ', and ' + c('a + b') + ' (prefixes).'],
        ['What happens when a sort exceeds memory?', 'Limited to <b>100 MB</b>; with ' + c('allowDiskUse') + ' (default since 6.0) it spills to disk, otherwise it throws an error.'],
        ['Is ESR always right?', 'No — with a <b>very selective range</b>, E–R–S can examine far fewer keys. Measure on realistic data.'],
      ],
      { crit: true, co: 18 },
    )}
${box('Interview edge', 'Citing <b>100 MB + disk spills</b> and the <b>selective-range exception</b> shows you understand how the engine works, not just a slogan.', 'lam')}`,
  },

  /* 18 — Practice exercise + answers */
  {
    t: 'Practice: design, prune, and predict',
    body: `${steps([
      '<b>Design</b>: “Orders of customer X (' + c('khach') + '), ' + c("trangThai: 'PAID'") + ', newest first (' + c('ngay') + '), ' + c('tong > 1,000,000') + '.” Classify E/S/R and write the index.',
      '<b>Prune</b>: Indexes are ' + c('{ khach: 1 }') + ', ' + c('{ khach: 1, ngay: -1 }') + ', ' + c('{ trangThai: 1 }') + '. Queries: customer by date; customer; NEW orders by province &amp; date. Keep, drop, or replace?',
      '<b>Predict</b>: Does ' + c('{ trangThai: 1, ngay: -1, tong: 1 }') + ' avoid ' + c('SORT') + ' for ' + c('.sort({ ngay: -1, tong: 1 })') + ' after ' + c("trangThai: 'PAID'") + '? What about ' + c('.sort({ ngay: -1, tong: -1 })') + '?',
    ])}
${box('Suggested answers',
  '<b>1)</b> E: ' + c('khach, trangThai') + ' · S: ' + c('ngay') + ' · R: ' + c('tong') + ' ⇒ ' + c('{ khach: 1, trangThai: 1, ngay: -1, tong: 1 }') + ' (KH01234: 3 keys, 2 docs, 2 returned, no SORT).<br>' +
  '<b>2)</b> Drop ' + c('{ khach: 1 }') + ' (redundant). Replace ' + c('{ trangThai: 1 }') + ' with ' + c('{ trangThai: 1, tinh: 1, ngay: -1 }') + ' (E, E, S — still covers status-only).<br>' +
  '<b>3)</b> <b>Yes</b> for ' + c('{ ngay: -1, tong: 1 }') + ' (matches index). <b>No</b> for ' + c('{ ngay: -1, tong: -1 }') + ' (neither forward nor exact reverse ' + c('{ ngay: 1, tong: -1 }') + ' ⇒ SORT).', 'xanh')}`,
  },

  /* 19 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
  <li>Why did <b>E–S–R</b> scan <b>42 keys</b> while <b>E–R–S</b> scanned <b>125,575 keys</b> on the same three fields?</li>
  <li>How does ${c("trangThai: { $in: ['NEW', 'SHIPPED'] }")} sorted by ${c('ngay: -1')} avoid a full ${c('SORT')}?</li>
  <li>Why is a ${c('SORT')} with ${c('usedDisk: true')} still a red flag in MongoDB 6.0+?</li>
</ol>
${box('Answers',
  '<b>1)</b> E–S–R keeps PAID sorted by date and checks ' + c('tong') + ' inside keys until 20 match; E–R–S sorts by ' + c('tong') + ' first, scattering dates. ' +
  '<b>2)</b> ' + c('SORT_MERGE') + ' merges the two pre-sorted blocks (21 keys for 20 docs). ' +
  '<b>3)</b> It hit the 100 MB RAM limit and spilled to slow temp disk files — index the sort.', 'xanh')}`,
  },

  /* 20 — Summary & key terms */
  {
    t: 'Summary &amp; key terms',
    body: two(
      cot(
        `<ul style="font-size:20px;gap:6px">
  <li>Three orders: <b>E–S–R 42 keys</b> vs E–R–S 125,575 + sort vs R–E–S 145,272 + sort</li>
  <li><b>E</b> narrows to 1 block · <b>S</b> orders inside · <b>R</b> checks keys walked</li>
  <li>Serves <b>prefixes</b>; drop ${c('{ a: 1 }')} next to ${c('{ a: 1, b: 1 }')}</li>
  <li>Unindexed ${c('SORT')}: <b>100 MB</b> limit → disk spills (263.6 MB ⇒ 3 spills)</li>
  <li>${c('$in')} before Sort ⇒ <b>SORT_MERGE</b>, still no full sort</li>
  <li>Very selective range ⇒ <b>E–R–S</b> can win (136 vs 30,122): measure!</li>
</ul>`,
        box('Next lesson', '<b>4.4 — Special index types</b>: multikey (arrays), partial, sparse, TTL, and unique indexes.', 'lam'),
      ),
      bang(
        ['Term', 'Meaning'],
        [
          ['Compound index', 'Multi-field index sorted by field 1, then field 2 inside it'],
          ['ESR', 'Equality → Sort → Range field ordering guideline'],
          ['Index prefix', 'Leading fields of a compound index it can serve'],
          ['In-memory sort', 'Blocking SORT stage; 100 MB cap, spills to disk'],
          ['allowDiskUse', 'Lets >100 MB sorts spill to disk (default since 6.0)'],
          ['SORT_MERGE', 'Merges pre-sorted ranges (e.g. $in) without full sort'],
          ['Selective range', 'Narrow range where E–R–S may beat E–S–R'],
        ],
        { crit: true, co: 17 },
      ),
      '',
    ),
  },
]);
