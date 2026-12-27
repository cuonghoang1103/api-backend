/**
 * sb-18-1 — Spring Boot · Chapter 18 — Capstone · Lesson 18.1 "Specification and domain design" (slide EN).
 * Source: ngu-canh/bai-web.html (LabFlow capstone: Spring Boot 4.1.2, Spring Modulith 2.1.3, Flyway 12.4.0, PostgreSQL 16.16).
 */
import { lamDeck, java, sql, term, tbl, bang, two, cot, box, steps, cards, icards, iconSvg, flow, kw, vsd, c, cap } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-18-1',
  code: 'SB 18.1',
  title: 'Specification and domain design',
  sub: 'LabFlow capstone · modular monolith · Spring Modulith · PostgreSQL · Flyway',
};

/* SVG 1: Food court under one roof = modular monolith. */
const foodCourtSvg = () => {
  const stalls = [
    { x: 24, t: 'Identity', k: 'accounts & JWT', pub: 'NguoiDung', m: '#336791' },
    { x: 240, t: 'Catalog', k: 'labs & status', pub: 'LabCatalog', m: '#2f7d4f' },
    { x: 456, t: 'Booking', k: 'slots & rules', pub: 'Domain events', m: '#e08a1e' },
    { x: 672, t: 'Notification', k: 'email / inbox', pub: '(listens only)', m: '#b85a2b' },
    { x: 888, t: 'Shared (OPEN)', k: 'errors & docs', pub: 'open to all', m: '#5a6772' },
  ];
  let s = `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">` +
    `<defs><marker id="fcOk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#1f6b40"/></marker></defs>` +
    `<path d="M16,56 L96,12 L1014,12 L1094,56 Z" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>` +
    `<text x="555" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">ONE ROOF · shared building, power &amp; cashier (= one app, one deploy, one DB)</text>`;
  stalls.forEach(({ x, t, k, pub, m }) => {
    const w = 198;
    s += `<rect x="${x}" y="66" width="${w}" height="158" rx="10" fill="#fff" stroke="${m}" stroke-width="2.5"/>`;
    s += `<rect x="${x}" y="66" width="${w}" height="36" rx="10" fill="${m}"/>`;
    s += `<rect x="${x}" y="88" width="${w}" height="14" fill="${m}"/>`;
    s += `<text x="${x + w / 2}" y="91" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">${t}</text>`;
    s += `<rect x="${x + 12}" y="110" width="${w - 24}" height="58" rx="7" fill="${m}" fill-opacity=".08" stroke="${m}" stroke-dasharray="5 4" stroke-width="1.5"/>`;
    s += `<text x="${x + w / 2}" y="135" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Kitchen + fridge</text>`;
    s += `<text x="${x + w / 2}" y="157" text-anchor="middle" font-size="16" fill="#555">${k}</text>`;
    s += `<rect x="${x + 12}" y="176" width="${w - 24}" height="38" rx="6" fill="${m}" fill-opacity=".18"/>`;
    s += `<text x="${x + w / 2}" y="201" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${pub}</text>`;
  });
  s += `<path d="M555,224 L555,256 L339,256 L339,232" fill="none" stroke="#1f6b40" stroke-width="3.5" marker-end="url(#fcOk)"/>`;
  s += `<rect x="44" y="266" width="540" height="38" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>`;
  s += `<text x="314" y="291" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ Ask at the front counter (public API / events)</text>`;
  s += `<rect x="614" y="266" width="472" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>`;
  s += `<text x="850" y="291" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">✗ Never open another fridge (internal/)</text>`;
  return s + '</svg>';
};

/* SVG 2: Package by layer vs package by capability. */
const layerVsFeatureSvg = () => `<svg viewBox="0 0 1110 345" width="1110" height="345" font-family="Arial">
  <rect x="8" y="8" width="496" height="328" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="256" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Package by layer (scatters a feature)</text>
  <rect x="34" y="64" width="444" height="58" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="48" y="99" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">controllers/</text>
  <text x="224" y="99" text-anchor="middle" font-size="16" fill="#555">Auth</text>
  <text x="264" y="99" text-anchor="middle" font-size="16" fill="#888">·</text>
  <text x="288" y="99" text-anchor="middle" font-size="16" fill="#555">Lab</text>
  <text x="310" y="99" text-anchor="middle" font-size="16" fill="#888">·</text>
  <text x="358" y="99" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Booking</text>
  <text x="404" y="99" text-anchor="middle" font-size="16" fill="#888">·</text>
  <text x="438" y="99" text-anchor="middle" font-size="16" fill="#555">Notify</text>
  <rect x="34" y="138" width="444" height="58" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="48" y="173" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">services/</text>
  <text x="224" y="173" text-anchor="middle" font-size="16" fill="#555">Auth</text>
  <text x="264" y="173" text-anchor="middle" font-size="16" fill="#888">·</text>
  <text x="288" y="173" text-anchor="middle" font-size="16" fill="#555">Lab</text>
  <text x="310" y="173" text-anchor="middle" font-size="16" fill="#888">·</text>
  <text x="358" y="173" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Booking</text>
  <text x="404" y="173" text-anchor="middle" font-size="16" fill="#888">·</text>
  <text x="438" y="173" text-anchor="middle" font-size="16" fill="#555">Notify</text>
  <rect x="34" y="212" width="444" height="58" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="48" y="247" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">repositories/</text>
  <text x="224" y="247" text-anchor="middle" font-size="16" fill="#555">Account</text>
  <text x="264" y="247" text-anchor="middle" font-size="16" fill="#888">·</text>
  <text x="288" y="247" text-anchor="middle" font-size="16" fill="#555">Lab</text>
  <text x="310" y="247" text-anchor="middle" font-size="16" fill="#888">·</text>
  <text x="358" y="247" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Booking</text>
  <rect x="320" y="58" width="76" height="218" rx="6" fill="#c0392b" fill-opacity=".12" stroke="#c0392b" stroke-dasharray="5 4" stroke-width="2"/>
  <text x="256" y="302" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">“Cancel booking” touches all 3 folders</text>
  <text x="256" y="324" text-anchor="middle" font-size="16" fill="#666">5 developers edit the same folders — no clear owner</text>

  <path d="M518,172 L556,172" stroke="#e08a1e" stroke-width="5"/>
  <path d="M552,160 L572,172 L552,184 z" fill="#e08a1e"/>

  <rect x="586" y="8" width="518" height="328" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="845" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Package by capability (Spring Modulith)</text>
  ${[
    [602, 'identity', 'C1', 'NguoiDung', '#336791'],
    [728, 'catalog', 'C2', 'LabCatalog', '#2f7d4f'],
    [854, 'booking', 'C3', 'Events', '#e08a1e'],
    [980, 'notify', 'C4', '(listens)', '#b85a2b'],
  ].map(([x, name, owner, pub, m]) => `
    <rect x="${x}" y="64" width="114" height="196" rx="9" fill="#fff" stroke="${m}" stroke-width="2.5"/>
    <rect x="${x}" y="64" width="114" height="36" rx="9" fill="${m}"/>
    <rect x="${x}" y="86" width="114" height="14" fill="${m}"/>
    <text x="${x + 57}" y="89" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${name}</text>
    <text x="${x + 57}" y="124" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${owner}</text>
    <rect x="${x + 6}" y="136" width="102" height="34" rx="5" fill="${m}" fill-opacity=".14"/>
    <text x="${x + 57}" y="159" text-anchor="middle" font-size="16" font-weight="700" fill="${m}">${pub}</text>
    <rect x="${x + 6}" y="178" width="102" height="72" rx="5" fill="#f5f5f5" stroke="#ccc" stroke-dasharray="4 3"/>
    <text x="${x + 57}" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#555">internal/</text>
    <text x="${x + 57}" y="232" text-anchor="middle" font-size="16" fill="#777">private</text>
  `).join('')}
  <rect x="602" y="274" width="492" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="848" y="303" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">shared (OPEN) · LoiNghiepVu · XuLyLoi · ApiDocs</text>
</svg>`;

/* SVG 3: Verified LabFlow module dependency graph (from Spring Modulith PlantUML output). */
const depGraphSvg = () => `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">
  <defs>
    <marker id="dgA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
    <marker id="dgR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Forbidden cycle arrow Catalog -> Booking -->
  <text x="515" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">✗ no cycle (Catalog ✗→ Booking)</text>
  <path d="M620,52 C560,28 455,28 395,74" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#dgR)"/>

  <!-- Allowed arrows -->
  <line x1="196" y1="114" x2="294" y2="114" stroke="#404040" stroke-width="2.5" marker-end="url(#dgA)"/>
  <text x="245" y="103" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">listens to</text>

  <path d="M106,146 L106,222 L657,222 L657,204" fill="none" stroke="#404040" stroke-width="2.2" marker-end="url(#dgA)"/>
  <text x="380" y="214" text-anchor="middle" font-size="16" fill="#555">depends on</text>

  <line x1="466" y1="102" x2="564" y2="80" stroke="#404040" stroke-width="2.5" marker-end="url(#dgA)"/>
  <text x="510" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">uses</text>

  <line x1="466" y1="130" x2="564" y2="170" stroke="#404040" stroke-width="2.5" marker-end="url(#dgA)"/>
  <text x="488" y="178" text-anchor="middle" font-size="16" fill="#555">depends on</text>

  <line x1="744" y1="82" x2="862" y2="108" stroke="#404040" stroke-width="2.2" marker-end="url(#dgA)"/>
  <line x1="744" y1="170" x2="862" y2="136" stroke="#404040" stroke-width="2.2" marker-end="url(#dgA)"/>
  <path d="M466,125 L860,125" fill="none" stroke="#404040" stroke-width="2" stroke-dasharray="4 4" marker-end="url(#dgA)"/>
  <text x="808" y="80" text-anchor="middle" font-size="16" fill="#555">depends on</text>

  <!-- Module boxes -->
  <rect x="16" y="82" width="180" height="64" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
  <text x="106" y="121" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Notification</text>

  <rect x="300" y="82" width="166" height="64" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="383" y="121" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Booking</text>

  <rect x="570" y="52" width="174" height="56" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="657" y="87" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Catalog</text>

  <rect x="570" y="142" width="174" height="56" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="657" y="177" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Identity</text>

  <rect x="868" y="84" width="226" height="68" rx="10" fill="#f3f5f8" stroke="#5a6772" stroke-width="3"/>
  <text x="981" y="115" text-anchor="middle" font-size="20" font-weight="800" fill="#333">Shared (OPEN)</text>
  <text x="981" y="139" text-anchor="middle" font-size="16" fill="#555">errors · ProblemDetail</text>
</svg>`;

/* SVG 4: Half-open [start, end) time intervals & GiST exclusion constraint. */
const overlapSvg = () => {
  const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00'];
  const x0 = 110, step = 120;
  let s = `<svg viewBox="0 0 1110 262" width="1110" height="262" font-family="Arial">`;
  s += `<line x1="${x0}" y1="36" x2="${x0 + 6 * step}" y2="36" stroke="#888" stroke-width="2"/>`;
  hours.forEach((h, i) => {
    const x = x0 + i * step;
    s += `<line x1="${x}" y1="36" x2="${x}" y2="252" stroke="#e5e5e5" stroke-width="1.5"/>`;
    s += `<text x="${x}" y="24" text-anchor="middle" font-size="16" font-weight="700" fill="#555" font-family="Menlo,monospace">${h}</text>`;
  });
  // Overlap conflict highlight 10:30 (x=410) to 11:00 (x=470)
  s += `<rect x="410" y="54" width="60" height="148" fill="#c0392b" fill-opacity=".12"/>`;
  // Row 1: Booking A [09:00, 11:00) -> x=230..470
  s += `<rect x="230" y="54" width="240" height="38" rx="7" fill="#336791" fill-opacity=".18" stroke="#336791" stroke-width="2.5"/>`;
  s += `<circle cx="230" cy="73" r="6" fill="#336791"/><circle cx="470" cy="73" r="6" fill="#fff" stroke="#336791" stroke-width="2.5"/>`;
  s += `<text x="350" y="79" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">A · CONFIRMED</text>`;
  s += `<text x="488" y="79" font-size="16" fill="#555">[09:00, 11:00) holds AL-305</text>`;
  // Row 2: Booking B [11:00, 13:00) -> x=470..710
  s += `<rect x="470" y="106" width="240" height="38" rx="7" fill="#2f7d4f" fill-opacity=".18" stroke="#2f7d4f" stroke-width="2.5"/>`;
  s += `<circle cx="470" cy="125" r="6" fill="#2f7d4f"/><circle cx="710" cy="125" r="6" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>`;
  s += `<text x="590" y="131" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">B · [11:00, 13:00)</text>`;
  s += `<text x="728" y="131" font-size="17" font-weight="800" fill="#1f6b40">✓ Allowed (touch ≠ overlap)</text>`;
  // Row 3: Booking C [10:30, 12:00) -> x=410..590
  s += `<rect x="410" y="158" width="180" height="38" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>`;
  s += `<text x="500" y="183" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">C · 10:30–12:00</text>`;
  s += `<text x="608" y="183" font-size="17" font-weight="800" fill="#a52a1d">✗ Refused by GiST (&amp;&amp; overlap)</text>`;
  // Row 4: Booking D [09:00, 10:30) CANCELLED -> x=230..410
  s += `<rect x="230" y="210" width="180" height="38" rx="7" fill="#f3f3f3" stroke="#888" stroke-width="2" stroke-dasharray="4 4"/>`;
  s += `<text x="320" y="235" text-anchor="middle" font-size="16" font-weight="700" fill="#666">D · CANCELLED</text>`;
  s += `<text x="428" y="235" font-size="16" fill="#555">Ignored by WHERE status IN ('PENDING', 'CONFIRMED')</text>`;
  // Left label
  s += `<text x="16" y="152" font-size="17" font-weight="800" fill="#404040">Lab</text><text x="16" y="176" font-size="17" font-weight="800" fill="#336791">AL-305</text>`;
  return s + '</svg>';
};

/* SVG 5: Flyway Trap A (duplicate V5) vs Trap B (late older timestamp). */
const flywayTrapsSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="fwR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="fwO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Left: Trap A -->
  <rect x="8" y="8" width="532" height="278" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Trap A · Sequential numbers (V1, V2…)</text>
  <rect x="28" y="114" width="84" height="44" rx="8" fill="#fff" stroke="#404040" stroke-width="2"/>
  <text x="70" y="142" text-anchor="middle" font-size="17" font-weight="800" fill="#333">main V4</text>
  <path d="M112,126 L166,86" stroke="#c0392b" stroke-width="2.5" marker-end="url(#fwR)"/>
  <path d="M112,146 L166,184" stroke="#c0392b" stroke-width="2.5" marker-end="url(#fwR)"/>
  <rect x="172" y="64" width="246" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="295" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">C1: V5__identity_phone</text>
  <rect x="172" y="164" width="246" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="295" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">C3: V5__booking_note</text>
  <path d="M418,86 L466,124" stroke="#c0392b" stroke-width="2.5" marker-end="url(#fwR)"/>
  <path d="M418,186 L466,148" stroke="#c0392b" stroke-width="2.5" marker-end="url(#fwR)"/>
  <circle cx="496" cy="136" r="24" fill="#c0392b"/>
  <text x="496" y="144" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">✗</text>
  <rect x="28" y="226" width="492" height="42" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="274" y="253" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Two branches both pick V5 → app refuses to start</text>

  <!-- Right: Trap B -->
  <rect x="570" y="8" width="532" height="278" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="836" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Trap B · Timestamps + late-merged PR</text>
  <line x1="600" y1="138" x2="1068" y2="138" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#fwO)"/>
  <circle cx="655" cy="138" r="10" fill="#2f7d4f"/><text x="655" y="114" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">02/11 15:00</text>
  <text x="655" y="170" text-anchor="middle" font-size="16" fill="#555">C2 writes PR</text>
  <text x="655" y="192" text-anchor="middle" font-size="16" fill="#777">(slow review)</text>
  <circle cx="836" cy="138" r="10" fill="#336791"/><text x="836" y="114" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">03/11 09:00</text>
  <text x="836" y="170" text-anchor="middle" font-size="16" fill="#555">Prod runs newer</text>
  <text x="836" y="192" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">v2026.11.03.0900</text>
  <circle cx="1015" cy="138" r="10" fill="#c0392b"/><text x="1015" y="114" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">09/11 merge</text>
  <text x="1015" y="170" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">Old 02/11 file</text>
  <text x="1015" y="192" text-anchor="middle" font-size="16" fill="#a52a1d">arrives late!</text>
  <rect x="590" y="226" width="492" height="42" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="836" y="253" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Flyway rejects older unapplied version by default</text>
</svg>`;

/* SVG 6: T-Mobile API breach (2022–2023) → LabFlow spec defenses. */
const tmobileSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="tmR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="tmG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Top incident flow -->
  <rect x="12" y="10" width="330" height="104" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="177" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">~25 Nov 2022 · API abused</text>
  <text x="177" y="68" text-anchor="middle" font-size="16" fill="#444">Endpoint returned more fields</text>
  <text x="177" y="92" text-anchor="middle" font-size="16" fill="#444">than the caller should see</text>

  <line x1="344" y1="62" x2="386" y2="62" stroke="#c0392b" stroke-width="3.5" marker-end="url(#tmR)"/>

  <rect x="392" y="10" width="326" height="104" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">~6 weeks unnoticed</text>
  <text x="555" y="68" text-anchor="middle" font-size="16" fill="#444">Abnormal pull volume went</text>
  <text x="555" y="92" text-anchor="middle" font-size="16" fill="#444">undetected until January</text>

  <line x1="720" y1="62" x2="762" y2="62" stroke="#c0392b" stroke-width="3.5" marker-end="url(#tmR)"/>

  <rect x="768" y="10" width="330" height="104" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="933" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">19 Jan 2023 · ~37M accounts</text>
  <text x="933" y="68" text-anchor="middle" font-size="16" fill="#444">Disclosed in US SEC Form 8-K:</text>
  <text x="933" y="92" text-anchor="middle" font-size="16" fill="#444">name, address, email, phone, DOB</text>

  <!-- Down arrows to defenses -->
  <line x1="177" y1="116" x2="177" y2="156" stroke="#2f7d4f" stroke-width="3" marker-end="url(#tmG)"/>
  <line x1="555" y1="116" x2="555" y2="156" stroke="#2f7d4f" stroke-width="3" marker-end="url(#tmG)"/>
  <line x1="933" y1="116" x2="933" y2="156" stroke="#2f7d4f" stroke-width="3" marker-end="url(#tmG)"/>

  <!-- Bottom LabFlow spec defenses -->
  <rect x="12" y="164" width="330" height="104" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="177" y="194" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1. Per-story access rules</text>
  <text x="177" y="222" text-anchor="middle" font-size="16" fill="#333">US-6: nobody else sees or cancels</text>
  <text x="177" y="246" text-anchor="middle" font-size="16" fill="#333">another student’s booking</text>

  <rect x="392" y="164" width="326" height="104" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="194" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">2. Minimal response fields</text>
  <text x="555" y="222" text-anchor="middle" font-size="16" fill="#333">Lab schedule shows busy slots</text>
  <text x="555" y="246" text-anchor="middle" font-size="16" fill="#333">without exposing owner names</text>

  <rect x="768" y="164" width="330" height="104" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="933" y="194" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. Tests + rate limits</text>
  <text x="933" y="222" text-anchor="middle" font-size="16" fill="#333">Automated auth tests (18.3)</text>
  <text x="933" y="246" text-anchor="middle" font-size="16" fill="#333">+ rate limits &amp; alerts (Ch 10, 15)</text>
</svg>`;

/* Thin-stroke 24x24 icons for icards. */
const ICO_DOC = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/>', '#336791');
const ICO_MOD = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#e08a1e');
const ICO_DB = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>', '#2f7d4f');
const ICO_TEAM = iconSvg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', '#b85a2b');
const ICO_CONTRACT = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f', 34);
const ICO_LOCK = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#336791', 34);
const ICO_PR = iconSvg('<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><line x1="6" y1="9" x2="6" y2="21"/>', '#e08a1e', 34);
const ICO_CHAT = iconSvg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>', '#b85a2b', 34);

export const slides = lamDeck({ chuong: 'Chapter 18 — Capstone', bai: '18.1' }, [
  {
    cover: true,
    t: 'Specification and<br>domain design',
    sub: 'LabFlow capstone: user stories, modular monolith,<br>PostgreSQL constraints &amp; Flyway for a 5-person team.',
  },

  {
    t: 'Four decisions to fix before writing a controller',
    body: `
<p style="margin:0;font-size:22px">Chapter 18 builds <b>LabFlow</b> (a lab-room booking API: React + Spring Boot + PostgreSQL) the way a five-person team works. First, lock four decisions that are expensive to change later:</p>
${icards([
  [ICO_DOC, '1. Specification', 'User stories (US-1..US-7), numbered business rules (BR-01..BR-11), and non-functional requirements.'],
  [ICO_MOD, '2. Module borders', 'Split by business capability with Spring Modulith and enforce boundaries automatically in CI.'],
  [ICO_DB, '3. Schema ownership', 'Each module owns its tables and Flyway folder; PostgreSQL enforces concurrency invariants.'],
  [ICO_TEAM, '4. Team workflow', 'Five vertical owners, contract-first JSON, CODEOWNERS, daily PRs, and collision-free migrations.'],
], 2, { fs: 20 })}
${box('Verified on a real machine', 'Every boundary test and Flyway trap in this lesson ran on <b>Spring Boot 4.1.2</b>, <b>Spring Modulith 2.1.3</b>, <b>Flyway 12.4.0</b> and <b>PostgreSQL 16.16</b>.', 'lam')}`,
  },

  {
    t: 'Everyday picture first: a food court under one roof',
    body: `
${foodCourtSvg()}
<p style="margin:0;font-size:22px">Five stalls share one building, electricity and cashier — yet each keeps its own kitchen, fridge and staff. If the noodle stall needs rice, it asks at the rice counter; it never opens the other fridge.</p>
${box('Definition', `${kw('Modular monolith', 'one application · one deployment · one DB server')} — organised inside into modules that communicate <b>only</b> through their public counters.`, 'xanh')}`,
  },

  {
    t: 'The specification: user stories + numbered rules',
    body: `
${bang(['Story', 'User goal', 'Numbered business rules (every unhappy test points to one)'], [
  ['US-1', 'Register &amp; log in', '<b>BR-01</b>: school email domain only'],
  ['US-2', 'Browse labs', 'Search, filter by building, sort, paginate'],
  ['US-3', 'Book a lab slot', `<b>BR-04</b>: half-open ${c('[start, end)')}, 30-min grid, 07:00–21:00, ≤ 4h, future, ≤ 14d · <b>BR-05</b>: ≤ 6h/wk · <b>BR-11</b>: ACTIVE only`],
  ['US-4', 'Concurrency &amp; retries', 'Zero double bookings even at the same millisecond; double-click ≠ two bookings'],
  ['US-5', 'Manager approval', '<b>BR-06</b>: &gt; 30 seats → PENDING → CONFIRMED / REJECTED (reject needs reason)'],
  ['US-6', 'Cancel &amp; privacy', '<b>BR-07</b>: owner cancels until 2h before start; nobody else sees or cancels it'],
  ['US-7', 'Notifications', 'Notify owner on create / approve / reject; slow email never slows booking'],
], { co: 17, crit: true })}
${box('Non-functional requirements (built in 18.2–18.4)', `One error format (<b>RFC 9457</b> + stable ${c('code')}) · <b>OpenAPI</b> contract · tests on real <b>PostgreSQL</b> · one-command <b>Docker Compose</b> · CI on every PR.`, 'lam')}`,
  },

  {
    t: 'Modules: split by business capability, not by layer',
    body: `
${layerVsFeatureSvg()}
${box('Spring Modulith convention', `Every direct sub-package of ${c('vn.labflow')} is a <b>module</b>. Types in the module root are its <b>public API</b>; everything under ${c('internal/')} is private to that module.`, 'xanh')}`,
  },

  {
    t: 'LabFlow layout: modules, migrations and web',
    body: `
${term(`src/main/java/vn/labflow/
├── LabflowApplication.java   @SpringBootApplication + bean Clock
├── shared/        (OPEN)     LoiNghiepVu, XuLyLoi (ProblemDetail), ApiDocs
├── identity/      C1         NguoiDung (public API)
│   └── internal/             Account, AccountRepository, AuthController, BaoMat
├── catalog/       C2         LabCatalog, LabInfo (public API)
│   └── internal/             Lab, LabRepository, LabCatalogImpl, LabController
├── booking/       C3         BookingCreated, BookingDecided (public events)
│   └── internal/             Booking, BookingRepository, BookingService, BookingController, QuyTacDat
└── notification/  C4         internal/: ThongBao (event listener), ThongBaoController
src/main/resources/db/migration/
├── identity/ V2026.11.01.1000__identity_accounts.sql  | catalog/ V2026.11.01.1100__catalog_labs.sql
└── booking/  V2026.11.02.0900__booking_init.sql       | notification/ V2026.11.03.0900__notification_init.sql
web/ (React + Vite)  C5       api-types.ts generated from /v3/api-docs`, { sm: true, title: 'LabFlow project layout (5 owners: C1–C5)' })}
${cards([
  ['Public root package', `Interfaces (${c('LabCatalog')}), DTO records (${c('LabInfo')}), and domain events (${c('BookingCreated')}).`],
  ['Private internal/', `JPA entities, repositories, services &amp; controllers — hidden from every other module.`],
  ['OPEN shared module', `Common errors (${c('LoiNghiepVu')}, ${c('XuLyLoi')}) &amp; ${c('ApiDocs')} declared open to all modules.`],
], 3)}`,
  },

  {
    t: 'How modules talk: interfaces, records and events',
    body: `
${java(`public interface LabCatalog {
    Optional<LabInfo> timTheoMa(String code);
    Map<Long, LabInfo> theoIds(Collection<Long> ids); // 1 batch call per page (no N+1)
}
public record LabInfo(long id, String code, String name,
                      int capacity, String status, boolean requiresApproval) {
    public boolean datDuoc() { return status.equals("ACTIVE"); }
}`, { sm: true, hl: [3, 5] })}
${java(`public record BookingCreated(long bookingId, long ownerId, String labCode,
                             LocalDateTime startAt, LocalDateTime endAt, String status) {}

@org.springframework.modulith.ApplicationModule(
    type = org.springframework.modulith.ApplicationModule.Type.OPEN)
package vn.labflow.shared;`, { sm: true, hl: [1, 4, 5] })}
${two(
  box('No entities across borders', `${c('booking')} never touches ${c('LabRepository')} or the ${c('Lab')} entity — it asks ${c('LabCatalog')} and gets immutable ${c('LabInfo')} records.`, 'xanh'),
  box('Events decouple notification', `${c('booking')} publishes ${c('BookingCreated')} without knowing who listens. ${c('shared')} is marked <b>OPEN</b> so all modules may use it.`, 'lam'),
)}`,
  },

  {
    t: 'Five rules that keep a monolith splittable',
    body: `
${depGraphSvg()}
${steps([
  `<b>Call only public APIs</b> — interfaces, records, events; never import another module’s ${c('…internal…')}.`,
  `<b>No dependency cycles</b> — arrows flow one way: ${c('booking')} uses ${c('catalog')}, never the reverse.`,
  `<b>No cross-module joins or FKs</b> — ${c('bookings.lab_id')} is plain ${c('bigint')}; batch-load via ${c('LabCatalog.theoIds()')}.`,
  `<b>No cross-module transactions</b> — ${c('booking')} commits first; ${c('notification')} runs after commit in its own TX.`,
  `<b>Module-owned schema</b> — each module keeps its tables in its own Flyway migration folder.`,
])}`,
  },

  {
    t: 'Enforcing boundaries in CI with Spring Modulith',
    body: `
${two(
  java(`class KienTrucTest {
  static final ApplicationModules MODULES =
    ApplicationModules.of(LabflowApplication.class);
  @Test void ranhGioiModuleDuocGiu() {
    MODULES.forEach(System.out::println);
    MODULES.verify();
  }
  @Test void sinhSoDoModule() {
    new Documenter(MODULES)
      .writeModulesAsPlantUml()
      .writeIndividualModulesAsPlantUml()
      .writeModuleCanvases();
  }
}`, { sm: true, hl: [6, 9] }),
  term(`# Shared (open)   vn.labflow.shared
# Catalog         vn.labflow.catalog
# Identity        vn.labflow.identity
# Booking         vn.labflow.booking
# Notification    vn.labflow.notification
--- target/spring-modulith-docs (C4) ---
Rel(Booking, Shared, "depends on")
Rel(Booking, Identity, "depends on")
Rel(Booking, Catalog, "uses")
Rel(Notification, Booking, "listens to")
Rel(Notification, Identity, "depends on")
Rel(Catalog, Shared, "depends on")
Rel(Identity, Shared, "depends on")`, { sm: true, hl: [9, 10], title: 'Green build + generated C4 PlantUML' }),
)}
${box('Why a CI test, not a wiki page?', 'A rule that lives only in a document gets broken in week 3 by someone in a hurry. Running this test on every PR enforces module borders and writes up-to-date C4 diagrams straight from code.', 'xanh')}`,
  },

  {
    t: 'Real red builds: breaking Rule 1 and Rule 2',
    body: `
${term(`$ mvn test -Dtest=KienTrucTest
[ERROR] Tests run: 1, Failures: 0, Errors: 1 -- in vn.labflow.KienTrucTest
org.springframework.modulith.core.Violations:
- Module 'booking' depends on non-exposed type
  vn.labflow.catalog.internal.LabRepository within module 'catalog'!
Field <…booking.internal.BookingService.labRepo> has type <…LabRepository> in (BookingService.java:0)`, { sm: true, hl: [4, 5], title: 'Violation 1 · BookingService injects catalog.internal.LabRepository' })}
${term(`$ mvn test -Dtest=KienTrucTest
org.springframework.modulith.core.Violations:
- Cycle detected: Slice booking -> Slice catalog -> Slice booking
  1. BookingService.catalog has type <vn.labflow.catalog.LabCatalog> in (BookingService.java:0)
  2. LabController.<init>(LabRepository, vn.labflow.booking.LichBan) in (LabController.java:0)`, { sm: true, hl: [3], title: 'Violation 2 · LabController checks bookings (LichBan) → cycle' })}
${box('Fixing a cycle = a direction decision, not a workaround', `Either <b>booking</b> listens to a ${c('LabRetired')} event, or “retire a lab” moves into <b>booking</b>. Write down the context, options, decision and consequences in an <b>ADR</b> (Architecture Decision Record).`, 'do2')}`,
  },

  {
    t: 'Schema ownership: identity and catalog tables',
    body: `
${sql(`create table accounts ( -- module identity (C1): other modules keep owner_id, never join this table
  id            bigint generated by default as identity primary key,
  email         varchar(255) not null unique,
  full_name     varchar(100) not null,
  password_hash varchar(255) not null,
  role          varchar(20)  not null default 'STUDENT' check (role in ('STUDENT', 'MANAGER', 'ADMIN')),
  created_at    timestamptz  not null default now()
);`, { sm: true, hl: [6] })}
${sql(`create table labs ( -- module catalog (C2): BR-06 lives in one generated column
  id        bigint generated by default as identity primary key,
  code      varchar(20)  not null unique,
  name      varchar(100) not null,
  building  varchar(20)  not null,
  capacity  int          not null check (capacity between 1 and 200),
  status    varchar(20)  not null default 'ACTIVE' check (status in ('ACTIVE','MAINTENANCE','RETIRED')),
  requires_approval boolean generated always as (capacity > 30) stored
);`, { sm: true, hl: [8] })}
${box('Single source of truth for BR-06', `${c('requires_approval')} is a stored generated column (${c('capacity > 30')}) — no service or query can disagree on whether a lab needs manager approval.`, 'xanh')}`,
  },

  {
    t: 'Schema heart: the bookings table',
    body: `
${sql(`create extension if not exists btree_gist;
create table bookings (
  id               bigint generated by default as identity primary key,
  lab_id           bigint      not null, -- catalog id, NO cross-module FK
  owner_id         bigint      not null, -- identity id, NO cross-module FK
  start_at         timestamp   not null,
  end_at           timestamp   not null,
  status           varchar(20) not null check (status in ('PENDING','CONFIRMED','REJECTED','CANCELLED')),
  idempotency_key  varchar(64) not null, -- also: purpose, reject_reason, version, created_at
  constraint bookings_khung_hop_le check (end_at > start_at),
  constraint bookings_idem_uq unique (owner_id, idempotency_key),
  constraint bookings_khong_trung exclude using gist (
    lab_id with =, tsrange(start_at, end_at, '[)') with &&) where (status in ('PENDING','CONFIRMED'))
); -- + create index bookings_owner on bookings (owner_id, start_at);`, { sm: true, hl: [4, 5, 11, 12, 13] })}
${two(
  box('Why PostgreSQL, not MySQL?', `${c('btree_gist')} mixes ${c('=')} on ${c('lab_id')} with ${c('&&')} (overlap) on ${c('tsrange')}. MySQL has no exclusion constraint equivalent.`, 'lam'),
  box('Double-click protection in DB', `${c('unique (owner_id, idempotency_key)')} guarantees that clicking twice on a slow network (US-4) never creates two rows.`, 'xanh'),
)}`,
  },

  {
    t: 'Preventing double booking: [start, end) vs Java if',
    body: `
${overlapSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Check-then-insert in Java</b></p><p style="font-size:18px;margin:6px 0 0">Two requests check “is room free?” at the same millisecond, both see yes, and both insert. Lesson 18.3 fires <b>50 parallel requests</b> at this path.</p>`,
  `<p style="font-size:19px;margin:0"><b>PostgreSQL EXCLUDE USING gist</b></p><p style="font-size:18px;margin:6px 0 0">The database refuses overlapping active rows atomically on the GiST index; half-open ${c('[)')} lets back-to-back slots touch cleanly at 11:00.</p>`,
)}`,
  },

  {
    t: 'Flyway per module: two team traps',
    body: `
${sql(`# One history table, one folder per module, timestamp versions (V2026.11.01.1000__...)
spring.flyway.locations=classpath:db/migration/identity,classpath:db/migration/catalog,\\
  classpath:db/migration/booking,classpath:db/migration/notification`, { sm: true, lang: 'bash' })}
${flywayTrapsSvg()}
${box('Why timestamps alone are not enough', 'Timestamps eliminate <b>Trap A</b> (two branches both picking V5), but a PR reviewed for a week can still land with an older timestamp than production (<b>Trap B</b>).', 'lam')}`,
  },

  {
    t: 'Flyway traps measured on PostgreSQL 16',
    body: `
${two(
  term(`./booking/V5__booking_note.sql
./identity/V5__identity_phone.sql
...
Caused by: FlywayException:
  Found more than one migration
  with version 5`, { sm: true, hl: [4, 5, 6], title: 'Trap A · sequential V5 collision' }),
  term(`INFO Successfully applied 5 migrations, now at v2026.11.03.0900
Detected resolved migration not applied: 2026.11.02.1500.
Caused by: FlywayValidateException: Validate failed
-- with spring.flyway.out-of-order=true:
INFO Migrating "2026.11.02.1500 - catalog lab floor" [out of order]
INFO Started LabflowApplication in 8.168 seconds`, { sm: true, hl: [2, 3, 5], title: 'Trap B · late timestamp + out-of-order' }),
  'r46',
)}
${two(
  tbl(['rank', 'version', 'description', 'success'], [
    ['1', '2026.11.01.1000', 'identity accounts', 't'],
    ['2', '2026.11.01.1100', 'catalog labs', 't'],
    ['3', '2026.11.02.0900', 'booking init', 't'],
    ['4', '2026.11.03.0900', 'notification init', 't'],
    ['5', '', 'dev labs', 't'],
    ['6', '2026.11.02.1500', 'catalog lab floor', 't'],
  ], { hl: [5], cap: 'flyway_schema_history after out-of-order=true' }),
  cot(
    box('Why rank 6 holds an older version', `Rank 5 is a repeatable script (${c('dev labs')}). Enabling ${c('out-of-order=true')} applies the late ${c('02/11')} file at rank 6.`, 'lam'),
    box('Safe rule', `Enable ${c('out-of-order=true')} <b>only</b> when module migrations are independent. Otherwise, rebase &amp; rename to merge time.`, 'xanh'),
  ),
)}`,
  },

  {
    t: 'Five people, five modules: ownership & agreements',
    body: `
${bang(['Member', 'Owns', 'Public API promised', 'Typical screens'], [
  ['C1', 'identity + security', `${c('NguoiDung')} from JWT`, 'register, login, profile, user admin'],
  ['C2', 'catalog', `${c('LabCatalog')}, ${c('LabInfo')}`, 'lab list/detail, lab admin'],
  ['C3', 'booking', `${c('BookingCreated')}, ${c('BookingDecided')}`, 'create/cancel, approval queue, schedule'],
  ['C4', 'notification (+ reports)', '— (listens only)', 'notifications, dashboard'],
  ['C5', 'web (React) + CI/Docker', 'generated TypeScript client', 'layout, routing, shared table/form'],
], { co: 18, crit: true })}
${icards([
  [ICO_CONTRACT, 'Contract first', 'Agree JSON &amp; error codes before coding so C5 builds screens in parallel (OpenAPI diff in 18.4).'],
  [ICO_LOCK, 'CODEOWNERS in repo', `Require owner review: ${c('/vn/labflow/booking/ @c3')} and ${c('/db/migration/booking/ @c3')}.`],
  [ICO_PR, 'Small daily PRs + CI', `Merge daily with tests; CI runs ${c('KienTrucTest')} + Testcontainers (18.3).`],
  [ICO_CHAT, 'No quiet API edits', 'Changing another module’s public API is always a conversation + PR reviewed by its owner.'],
], 2, { fs: 17 })}`,
  },

  {
    t: 'Hacker corner: T-Mobile API breach (2022–2023)',
    body: `
${tmobileSvg()}
${box('Security belongs in the specification', 'Authorisation and data exposure are <b>requirements written per story</b> — never a checklist bolted on before demo day. Each story rule becomes a test (18.3) plus rate-limit &amp; monitoring checks (Ch 10, 15).', 'do2')}
${cap('Source: T-Mobile US Form 8-K filed with the US SEC on 19 January 2023.')}`,
  },

  {
    t: 'Compared with Node.js & what interviewers ask',
    body: `
${bang(['Concern', 'Spring Boot (LabFlow)', 'Express / NestJS'], [
  ['Public API', `Module root package (${c('internal/')} hidden)`, `${c('index.ts')} exports (NestJS ${c('exports')} alone does not block direct file imports)`],
  ['Boundary CI check', `${c('ApplicationModules.verify()')} (Spring Modulith)`, `${c('eslint-plugin-boundaries')} or ${c('dependency-cruiser')}`],
  ['DB migrations', 'Flyway folder per module + timestamps', `Prisma or ${c('node-pg-migrate')} per module`],
], { co: 17, crit: true })}
${cards([
  ['🎤 Monolith or microservices for 5 devs?', '<b>Modular monolith</b>: enforced borders &amp; events, splittable later — without day-1 network, distributed-TX and DevOps tax.'],
  ['🎤 How do you enforce module borders?', `CI test (Spring Modulith ${c('verify()')} or ArchUnit) failing on internal imports &amp; cycles, plus ${c('CODEOWNERS')}.`],
  ['🎤 How do you prevent double booking?', 'PostgreSQL <b>exclusion constraint</b> on active rows + unique <b>idempotency key</b> per user (Java check-then-insert races).'],
  ['🎤 How do 5 devs manage migrations?', 'Immutable Git scripts, timestamp versions, folder per module, out-of-order only if independent, verified on a clean DB in CI.'],
], 2)}`,
  },

  {
    t: 'Practice (45 min): waitlist, retire ADR & migration',
    body: `
${steps([
  `Write 2 stories + rules: <b>student joins waitlist</b> when a slot is taken; <b>manager blocks lab for maintenance</b>. Name each owner module and public API / event.`,
  `Write a 5-line <b>ADR</b> (context, options, decision, consequences) for <i>“retire lab only if no future bookings”</i> without creating a cycle.`,
  `Sketch the <b>waitlist Flyway migration</b>: folder, timestamp filename, and DB constraint for <i>“one person, one spot per slot”</i>.`,
])}
${box('One possible solution', `<p style="font-size:18px;margin:0;line-height:1.42"><b>1.</b> Waitlist → ${c('booking')} (listens to ${c('BookingCancelled')}, publishes ${c('WaitlistPromoted')}). Maintenance → ${c('catalog')} (status ${c('MAINTENANCE')} ⇒ booking returns 422 ${c('LAB_UNAVAILABLE')}).<br><b>2.</b> ADR: <i>Context</i> catalog→booking creates a cycle. <i>Options</i> (a) catalog calls booking, (b) booking owns retire &amp; calls catalog, (c) event request/reply. <i>Decision</i> (b) — rule is about bookings. <i>Consequence</i> retire endpoint lives in booking.<br><b>3.</b> ${c('db/migration/booking/V2026.11.24.1500__booking_waitlist.sql')}, ${c('unique (lab_id, start_at, end_at, account_id)')}; promote by ${c('order by created_at, id')}.</p>`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Why does ${c('bookings.lab_id')} have <b>no foreign key</b> to ${c('labs.id')} — and how does booking avoid N+1 queries on a list page?</li>
  <li>What two violations did ${c('KienTrucTest')} catch in CI — and what is the right way to remove a module cycle?</li>
  <li>Why can timestamped Flyway files still fail validation on merge — and when is <span style="white-space:nowrap">${c('out-of-order=true')}</span> safe?</li>
</ol>
${box('Answers', `<b>1)</b> No cross-module FK/joins keeps modules independently splittable; booking calls ${c('LabCatalog.theoIds(ids)')} once per page. <b>2)</b> Importing ${c('catalog.internal.LabRepository')} and a ${c('booking ↔ catalog')} cycle; fix by deciding one direction (event or moving the command) and recording an ADR. <b>3)</b> A late PR brings an older unapplied timestamp than prod; <span style="white-space:nowrap">${c('out-of-order=true')}</span> is safe only when module migrations are independent (or rebase &amp; rename).`, 'xanh')}`,
  },

  {
    t: 'Summary & capstone roadmap',
    body: `
<ul style="font-size:21px;gap:6px">
  <li><b>Spec</b> = user stories + numbered business rules + NFRs (including per-story security); every unhappy test points to a rule</li>
  <li><b>Modular monolith</b> = capability modules (${c('identity')}, ${c('catalog')}, ${c('booking')}, ${c('notification')} + ${c('shared')} OPEN) talking via public APIs &amp; events</li>
  <li><b>CI enforcement</b>: ${c('ApplicationModules.verify()')} blocks internal imports &amp; cycles and generates C4 PlantUML diagrams</li>
  <li><b>Database invariants</b>: ${c('EXCLUDE USING gist')} on ${c("tsrange('[)')")} + ${c('unique(owner_id, idempotency_key)')} + generated ${c('requires_approval')}</li>
  <li><b>Flyway per module</b>: timestamp versions + module folders; know when ${c('out-of-order=true')} is safe</li>
</ul>
${flow([
  { t: '18.1 Spec & domain', s: 'you are here', mau: '#e08a1e' },
  { t: '18.2 API & events', s: 'next: REST + listeners', mau: '#336791' },
  { t: '18.3 Tests & load', s: '50 parallel bookings', mau: '#2f7d4f' },
  { t: '18.4 OpenAPI & CI', s: 'Docker + contract diff', mau: '#b85a2b' },
], { h: 112, fs: 21 })}
${box('For your own graduation project', 'Use Chapter 18 as a <b>design reference to compare against</b>, not code to copy — build your own project and check your borders and traps against it.', 'lam')}`,
  },
]);
