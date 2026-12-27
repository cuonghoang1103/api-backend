/**
 * sb-08-3 — Spring Boot · Chapter 8 — Migrations with Flyway · Lesson 8.3 "Seeding reference data".
 * Source: ngu-canh/bai-web.html (Spring Boot 4.1.2 · Flyway 12.4.0 · PostgreSQL 16.15).
 */
import { lamDeck, sql, term, tbl, bang, two, cot, box, steps, icards, iconSvg, kw, vsd, cap } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-08-3',
  code: 'SB 8.3',
  title: 'Seeding reference data',
  sub: 'Idempotent V__ seeds · R__ repeatables · dev profiles · placeholders',
};

/* SVG 1 (Slide 3): Permanent room plaques nailed to the wall vs. erasable training whiteboard. */
const wallVsBoard = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <rect x="8" y="8" width="522" height="259" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="269" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Nailed to the wall — Reference data</text>
  <g>
    <rect x="30" y="62" width="146" height="82" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
    <circle cx="40" cy="72" r="3" fill="#245077"/><circle cx="166" cy="72" r="3" fill="#245077"/>
    <circle cx="40" cy="134" r="3" fill="#245077"/><circle cx="166" cy="134" r="3" fill="#245077"/>
    <text x="103" y="98" text-anchor="middle" font-size="20" font-weight="800" fill="#245077" font-family="Menlo,monospace">IOT-01</text>
    <text x="103" y="124" text-anchor="middle" font-size="16" fill="#555">IoT Lab</text>
  </g>
  <g>
    <rect x="196" y="62" width="146" height="82" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
    <circle cx="206" cy="72" r="3" fill="#245077"/><circle cx="332" cy="72" r="3" fill="#245077"/>
    <circle cx="206" cy="134" r="3" fill="#245077"/><circle cx="332" cy="134" r="3" fill="#245077"/>
    <text x="269" y="98" text-anchor="middle" font-size="20" font-weight="800" fill="#245077" font-family="Menlo,monospace">NET-02</text>
    <text x="269" y="124" text-anchor="middle" font-size="16" fill="#555">Network</text>
  </g>
  <g>
    <rect x="362" y="62" width="146" height="82" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
    <circle cx="372" cy="72" r="3" fill="#245077"/><circle cx="498" cy="72" r="3" fill="#245077"/>
    <circle cx="372" cy="134" r="3" fill="#245077"/><circle cx="498" cy="134" r="3" fill="#245077"/>
    <text x="435" y="98" text-anchor="middle" font-size="20" font-weight="800" fill="#245077" font-family="Menlo,monospace">AI-03</text>
    <text x="435" y="124" text-anchor="middle" font-size="16" fill="#555">AI &amp; GPU</text>
  </g>
  <rect x="30" y="162" width="478" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="269" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">PENDING · APPROVED · REJECTED · CANCELLED</text>
  <text x="269" y="244" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Printed once · identical in every building</text>

  <line x1="555" y1="18" x2="555" y2="257" stroke="#bfbfbf" stroke-width="2.5" stroke-dasharray="7 6"/>
  <circle cx="555" cy="137" r="22" fill="#e08a1e"/>
  <text x="555" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">VS</text>

  <rect x="580" y="8" width="522" height="259" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="841" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Training whiteboard — Dev data</text>
  <rect x="610" y="62" width="462" height="142" rx="8" fill="#fff" stroke="#b85a2b" stroke-width="2.8"/>
  <rect x="650" y="204" width="382" height="9" rx="3" fill="#b85a2b"/>
  <text x="630" y="96" font-size="16" fill="#7a3d12" font-family="Menlo,monospace">SE180121 · IOT-01 · 2030-01-16 08:00</text>
  <text x="630" y="126" font-size="16" fill="#7a3d12" font-family="Menlo,monospace">SE180122 · NET-02 · 2030-01-17 08:00</text>
  <text x="630" y="156" font-size="16" fill="#7a3d12" font-family="Menlo,monospace">SE180123 · AI-03 &#160;· 2030-01-18 08:00</text>
  <rect x="916" y="164" width="142" height="30" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="987" y="185" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">wiped daily</text>
  <text x="841" y="244" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">Never belongs in the real reception binder</text>
</svg>`;

/* SVG 2 (Slide 6): Three DB starting states converge through ON CONFLICT DO NOTHING. */
const idempotentFlow = () => `<svg viewBox="0 0 1110 260" width="1110" height="260" font-family="Arial">
  <defs>
    <marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar1g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="12" width="312" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="164" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Fresh empty DB</text>
  <text x="164" y="66" text-anchor="middle" font-size="16" fill="#555">0 rows — brand-new setup</text>

  <rect x="8" y="96" width="312" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="164" y="124" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Baselined prod DB</text>
  <text x="164" y="150" text-anchor="middle" font-size="16" fill="#555">rows already exist (Lab 8)</text>

  <rect x="8" y="180" width="312" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="164" y="208" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Manual hotfix DB</text>
  <text x="164" y="234" text-anchor="middle" font-size="16" fill="#555">someone inserted rows by hand</text>

  <line x1="322" y1="46" x2="394" y2="108" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>
  <line x1="322" y1="130" x2="392" y2="130" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>
  <line x1="322" y1="214" x2="394" y2="152" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>

  <rect x="400" y="46" width="310" height="168" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="84" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">V4 / V5 migration</text>
  <rect x="424" y="100" width="262" height="60" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="555" y="125" text-anchor="middle" font-size="17" font-weight="800" fill="#7a3d12" font-family="Menlo,monospace">ON CONFLICT (code)</text>
  <text x="555" y="149" text-anchor="middle" font-size="17" font-weight="800" fill="#7a3d12" font-family="Menlo,monospace">DO NOTHING</text>
  <text x="555" y="194" text-anchor="middle" font-size="16" fill="#555">skips keys that already exist</text>

  <line x1="712" y1="130" x2="774" y2="130" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#ar1g)"/>

  <rect x="782" y="46" width="320" height="168" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="942" y="84" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Identical end state</text>
  <text x="942" y="120" text-anchor="middle" font-size="17" fill="#333">lab_types: AI, IOT, NET</text>
  <text x="942" y="150" text-anchor="middle" font-size="17" fill="#333">labs: IOT-01, NET-02, AI-03</text>
  <text x="942" y="192" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">0 duplicates · 0 crashes</text>
</svg>`;

/* SVG 3 (Slide 9): R__ repeatable checksum lifecycle across 3 boots. */
const rLifecycle = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs><marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="332" height="168" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="174" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. First startup</text>
  <text x="174" y="68" text-anchor="middle" font-size="16" fill="#7a3d12" font-family="Menlo,monospace">checksum: -1438192575</text>
  <text x="174" y="100" text-anchor="middle" font-size="17" fill="#333">Runs after V1–V5</text>
  <text x="174" y="126" text-anchor="middle" font-size="16" fill="#555">History row [6, null, ...]</text>
  <text x="174" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">4 columns in view</text>

  <line x1="342" y1="92" x2="382" y2="92" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar2)"/>

  <rect x="389" y="8" width="332" height="168" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Unchanged restart</text>
  <text x="555" y="68" text-anchor="middle" font-size="16" fill="#7a3d12" font-family="Menlo,monospace">checksum: -1438192575</text>
  <text x="555" y="100" text-anchor="middle" font-size="17" fill="#333">Checksum matches</text>
  <text x="555" y="126" text-anchor="middle" font-size="16" fill="#555">Schema is up to date</text>
  <text x="555" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">0 migrations run</text>

  <line x1="723" y1="92" x2="763" y2="92" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar2)"/>

  <rect x="770" y="8" width="332" height="168" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="936" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Edit &amp; restart</text>
  <text x="936" y="68" text-anchor="middle" font-size="16" fill="#7a3d12" font-family="Menlo,monospace">checksum: -1861585496</text>
  <text x="936" y="100" text-anchor="middle" font-size="17" fill="#333">New checksum → reruns!</text>
  <text x="936" y="126" text-anchor="middle" font-size="16" fill="#555">New row [7, null, ...] (0.012s)</text>
  <text x="936" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">5 columns (+ pending)</text>
</svg>`;

/* SVG 4 (Slide 10): PostgreSQL CREATE OR REPLACE VIEW column append vs rename/reorder. */
const pgViewRule = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <rect x="8" y="8" width="532" height="194" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="274" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Allowed: append column at the end</text>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="24" y="64" width="76" height="48" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="62" y="94" text-anchor="middle" fill="#245077">code</text>
    <rect x="108" y="64" width="116" height="48" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="166" y="94" text-anchor="middle" fill="#245077">type_label</text>
    <rect x="232" y="64" width="96" height="48" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="280" y="94" text-anchor="middle" fill="#245077">capacity</text>
    <rect x="336" y="64" width="96" height="48" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="384" y="94" text-anchor="middle" fill="#245077">approved</text>
    <rect x="440" y="64" width="88" height="48" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4"/>
    <text x="484" y="94" text-anchor="middle" fill="#1f6b40">+pending</text>
  </g>
  <text x="274" y="150" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">CREATE OR REPLACE VIEW succeeds in place</text>
  <text x="274" y="178" text-anchor="middle" font-size="16" fill="#555">Existing column names and order stay unchanged</text>

  <rect x="570" y="8" width="532" height="194" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="836" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Fails: rename or reorder columns</text>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="588" y="64" width="78" height="48" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="627" y="94" text-anchor="middle" fill="#245077">code</text>
    <rect x="676" y="64" width="124" height="48" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
    <text x="738" y="94" text-anchor="middle" fill="#a52a1d">pending ←</text>
    <rect x="810" y="64" width="128" height="48" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
    <text x="874" y="94" text-anchor="middle" fill="#a52a1d">label (!)</text>
    <rect x="948" y="64" width="136" height="48" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="1016" y="94" text-anchor="middle" fill="#245077">capacity…</text>
  </g>
  <text x="836" y="150" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">PostgreSQL rejects column rename / reorder</text>
  <text x="836" y="178" text-anchor="middle" font-size="16" fill="#555">Needs DROP VIEW before recreating the view</text>
</svg>`;

/* SVG 5 (Slide 11): prod vs dev profile Flyway locations. */
const profileLocations = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs>
    <marker id="ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar3g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="10" width="1094" height="106" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <rect x="22" y="24" width="218" height="78" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="131" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">prod / default</text>
  <text x="131" y="84" text-anchor="middle" font-size="16" fill="#555">no dev profile active</text>
  <line x1="242" y1="63" x2="294" y2="63" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar3g)"/>
  <rect x="302" y="24" width="436" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="520" y="56" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">classpath:db/migration</text>
  <text x="520" y="84" text-anchor="middle" font-size="16" fill="#555">V1–V5 + R__lab_summary.sql only</text>
  <line x1="740" y1="63" x2="792" y2="63" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar3g)"/>
  <rect x="800" y="24" width="286" height="78" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="943" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Production DB</text>
  <text x="943" y="84" text-anchor="middle" font-size="16" fill="#1f6b40">Reference data · 0 test rows</text>

  <rect x="8" y="134" width="1094" height="106" rx="12" fill="#fff7ef" stroke="#e3c9ae" stroke-width="2"/>
  <rect x="22" y="148" width="218" height="78" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="131" y="180" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">dev profile</text>
  <text x="131" y="208" text-anchor="middle" font-size="16" fill="#555">local machines only</text>
  <line x1="242" y1="187" x2="294" y2="187" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar3)"/>
  <rect x="302" y="148" width="204" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="404" y="180" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">db/migration</text>
  <text x="404" y="208" text-anchor="middle" font-size="16" fill="#555">V1–V5 + R__view</text>
  <text x="520" y="196" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">+</text>
  <rect x="536" y="148" width="202" height="78" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="637" y="180" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">db/dev</text>
  <text x="637" y="208" text-anchor="middle" font-size="16" fill="#555">R__dev_bookings</text>
  <line x1="740" y1="187" x2="792" y2="187" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar3)"/>
  <rect x="800" y="148" width="286" height="78" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="943" y="180" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Development DB</text>
  <text x="943" y="208" text-anchor="middle" font-size="16" fill="#555">Reference + sample bookings</text>
</svg>`;

/* SVG 6 (Slide 13): V9000 blocked timeline vs R__ clean timeline. */
const v9000VsRepeatable = () => `<svg viewBox="0 0 1110 152" width="1110" height="152" font-family="Arial">
  <defs>
    <marker id="ar4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
    <marker id="ar4r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ar4g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="6" width="1098" height="64" rx="10" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="22" y="45" font-size="18" font-weight="800" fill="#b0281a">✗ V9000 trap</text>
  <rect x="166" y="16" width="134" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="233" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">V1 … V5</text>
  <line x1="302" y1="38" x2="342" y2="38" stroke="#404040" stroke-width="2.5" marker-end="url(#ar4)"/>
  <rect x="350" y="16" width="240" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="470" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">V9000 (DB = v9000)</text>
  <line x1="592" y1="38" x2="632" y2="38" stroke="#404040" stroke-width="2.5" marker-end="url(#ar4)"/>
  <rect x="640" y="16" width="166" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="723" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">V6 arrives</text>
  <line x1="808" y1="38" x2="848" y2="38" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar4r)"/>
  <rect x="856" y="16" width="234" height="44" rx="8" fill="#c0392b"/>
  <text x="973" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">BLOCKED (6 &lt; 9000)</text>

  <rect x="6" y="82" width="1098" height="64" rx="10" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="22" y="121" font-size="18" font-weight="800" fill="#1f6b40">✓ R__ fix</text>
  <rect x="166" y="92" width="134" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="233" y="120" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">V1 … V5</text>
  <line x1="302" y1="114" x2="342" y2="114" stroke="#404040" stroke-width="2.5" marker-end="url(#ar4)"/>
  <rect x="350" y="92" width="240" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="470" y="120" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">R__dev (DB stays v5)</text>
  <line x1="592" y1="114" x2="632" y2="114" stroke="#404040" stroke-width="2.5" marker-end="url(#ar4)"/>
  <rect x="640" y="92" width="166" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="723" y="120" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">V6 arrives</text>
  <line x1="808" y1="114" x2="848" y2="114" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ar4g)"/>
  <rect x="856" y="92" width="234" height="44" rx="8" fill="#2f7d4f"/>
  <text x="973" y="120" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">APPLIED (v6 · 0.008s)</text>
</svg>`;

/* SVG 7 (Slide 15): Flyway hashes the raw file BEFORE placeholder substitution. */
const placeholderPipe = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <defs>
    <marker id="ar5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar5g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="22" width="240" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="128" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">V4__settings.sql</text>
  <text x="128" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#7a3d12" font-family="Menlo,monospace">'\${support_email}'</text>
  <text x="128" y="120" text-anchor="middle" font-size="16" fill="#555">raw file on disk</text>

  <line x1="250" y1="81" x2="288" y2="81" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar5)"/>

  <rect x="296" y="22" width="240" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="416" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">1. Compute checksum</text>
  <text x="416" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">1859777803</text>
  <text x="416" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">BEFORE substitution</text>

  <line x1="538" y1="81" x2="576" y2="81" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar5)"/>

  <rect x="584" y="22" width="240" height="118" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="704" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">2. Check history</text>
  <text x="704" y="86" text-anchor="middle" font-size="16" fill="#333">V4 already applied?</text>
  <text x="704" y="120" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">YES → STOP HERE</text>

  <line x1="826" y1="81" x2="864" y2="81" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#ar5g)"/>

  <rect x="872" y="22" width="230" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="987" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">3. Substitute &amp; run</text>
  <text x="987" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">lab@fpt.edu.vn</text>
  <text x="987" y="120" text-anchor="middle" font-size="16" fill="#555">first run only</text>

  <text x="555" y="176" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Changing the placeholder config value later never reaches step 3 on an existing database.</text>
</svg>`;

const ICO_DATA = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#336791');
const ICO_REP = iconSvg('<path d="M21 12a9 9 0 0 0-15.5-6.3L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15.5 6.3L21 16"/><path d="M16 16h5v5"/>', '#2f7d4f');
const ICO_WARN = iconSvg('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b');
const ICO_SHIELD = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 8 — Migrations with Flyway', bai: '8.3' }, [
  { cover: true, t: 'Seeding reference data', sub: 'Idempotent V__ migrations, R__ repeatables,<br>dev-only profiles, and the placeholder trap.' },

  { t: 'What you will get from this lesson', giua: true, body: `
${icards([
  [ICO_DATA, 'Reference vs. dev data', 'Separate rows every environment needs once from sample rows that must <b>never</b> reach production.'],
  [ICO_REP, 'Repeatable migrations (R__)', 'Versionless scripts that run after <code class="i">V__</code> and rerun automatically whenever their checksum changes.'],
  [ICO_WARN, 'Two measured Flyway traps', 'Why a <code class="i">V9000</code> dev script blocks <code class="i">V6</code>, and why changing a placeholder value silently never applies.'],
  [ICO_SHIELD, 'Production-safe seeding', 'Idempotent SQL, zero hardcoded passwords (Equifax Argentina 2017), and safe FK migrations on live rows.'],
], 2, { fs: 20 })}
${box('The core question', 'Ask of every row you seed: <b>“Would production break without it?”</b> Yes → idempotent migration. No → dev-only repeatable or test fixture.', 'lam')}` },

  { t: 'Everyday example first: nailed signs vs. a whiteboard', body: `
${wallVsBoard()}
<p style="font-size:22px;margin:0">When Building Alpha opens, room signs (<b>IOT-01, NET-02, AI-03</b>) and allowed booking statuses are nailed to the wall. Demo bookings for staff rehearsal sit on a training whiteboard — never in the real reception binder.</p>
${two(
  box('Reference data', 'Part of the <b>system</b>, not of users. Must exist on every database — empty or ten years old — exactly once.', 'xanh'),
  box('Dev / test data', 'Test students and sample bookings. Helpful locally, wiped often, must <b>never</b> reach production.', 'do2')
)}` },

  { t: 'Two kinds of seed data side by side', body: `
${bang(['Criterion', 'Reference data', 'Development / test data'], [
  ['Examples', 'Lab types, booking statuses, Building Alpha rooms', 'Test students (<code class="i">SE18012x</code>), sample bookings'],
  ['Environments', 'Every DB — dev, staging, and production', 'Local dev and test only — <b>never</b> production'],
  ['Flyway folder', '<code class="i">classpath:db/migration</code>', '<code class="i">classpath:db/dev</code> (<code class="i">dev</code> profile only)'],
  ['Flyway file type', '<code class="i">V__</code> versioned (or <code class="i">R__</code> for small lists)', '<code class="i">R__</code> repeatable (never a high <code class="i">V__</code>)'],
  ['Safe rerun rule', '<code class="i">ON CONFLICT DO NOTHING</code>', 'Delete own rows first, then re-insert'],
], { crit: true, co: 20 })}
${box('Why draw a hard wall?', 'Putting sample rows in <code class="i">db/migration</code> ships fake accounts to production. Keeping them in a <code class="i">dev</code>-only folder protects prod by configuration.', 'lam')}` },

  { t: 'Reference data in versioned migrations (V4 & V5)', body: `
${sql(`-- V4: reference table for lab types + its static rows
create table lab_types (code varchar(10) primary key, label varchar(50) not null);
insert into lab_types (code, label) values
  ('IOT', 'Internet of Things'),
  ('NET', 'Mạng máy tính'),
  ('AI',  'Trí tuệ nhân tạo')
on conflict (code) do nothing;
alter table labs add column type_code varchar(10) references lab_types;`, { sm: true, hl: [7] })}
${sql(`-- V5: three real rooms of Building Alpha (safe if rerun)
insert into labs (code, name, capacity, type_code) values
  ('IOT-01', 'Phòng IoT tầng 3', 30, 'IOT'),
  ('NET-02', 'Phòng mạng',       24, 'NET'),
  ('AI-03',  'Phòng AI và GPU',  16, 'AI')
on conflict (code) do nothing;`, { sm: true, hl: [6] })}
${box('Looks redundant — actually essential', 'Even though a <code class="i">V__</code> migration normally runs once, <code class="i">on conflict (code) do nothing</code> makes it <b>idempotent</b> on databases that already have those rows.', 'xanh')}` },

  { t: 'Why ON CONFLICT DO NOTHING on a V__ script?', body: `
${idempotentFlow()}
<p style="font-size:21px;margin:0">${kw('Idempotent', 'running the script again leaves the exact same result instead of failing or duplicating')}</p>
${vsd(
  `<p style="font-size:19px;margin:0">Plain <code class="i">INSERT INTO</code> crashes with a duplicate-key error on a baselined prod DB (Lab 8) or after a manual hotfix.</p>`,
  `<p style="font-size:19px;margin:0"><code class="i">ON CONFLICT (code) DO NOTHING</code> skips existing keys cleanly — empty, old, and baselined DBs end identically.</p>`,
  '✗ Without ON CONFLICT', '✓ With ON CONFLICT DO NOTHING'
)}` },

  { t: 'Repeatable migrations: R__', body: `
${sql(`-- R__lab_summary.sql — edit this file and Flyway reruns it
create or replace view lab_summary as
select l.code, t.label as type_label, l.capacity,
       count(b.id) filter (where b.status = 'APPROVED') as approved
from labs l
left join lab_types t on t.code = l.type_code
left join bookings b on b.lab_id = l.id
group by l.code, t.label, l.capacity;`, { hl: [2] })}
${two(
  box('When R__ runs', 'No version number (<code class="i">version = null</code> in history). Runs <b>after</b> all pending <code class="i">V__</code> scripts, and reruns whenever its <b>checksum changes</b>.', 'lam'),
  box('Best fit for R__', 'Things you <b>replace as a whole</b>: views, functions, triggers, and small reference lists written idempotently.', 'xanh')
)}
<p style="font-size:20px;margin:0">${kw('Repeatable migration', 'R__description.sql — versionless, checksum-tracked, always applied after V__')}</p>` },

  { t: 'Real run: V1–V5 + R__lab_summary on startup', body: `
${term(`INFO  DbMigrate : Current version of schema "public": << Empty Schema >>
INFO  DbMigrate : Migrating schema "public" to version "1 - create labs"
… (2 - create bookings, 3 - add building)
INFO  DbMigrate : Migrating schema "public" to version "4 - lab types"
INFO  DbMigrate : Migrating schema "public" to version "5 - seed labs"
INFO  DbMigrate : Migrating schema "public" with repeatable migration "lab summary"
INFO  DbMigrate : Successfully applied 6 migrations to schema "public",
                  now at version v5 (execution time 00:00.357s)`, { sm: true, hl: [6, 7], title: 'Spring Boot 4.1.2 · Flyway 12.4.0 · PostgreSQL 16.15' })}
${two(
  tbl(['rank', 'ver', 'description', 'checksum'], [
    ['1', '1', 'create labs', '-74141479'],
    ['2', '2', 'create bookings', '-312475528'],
    ['3', '3', 'add building', '1733080132'],
    ['4', '4', 'lab types', '-1871726373'],
    ['5', '5', 'seed labs', '1468362574'],
    ['6', null, 'lab summary', '-1438192575'],
  ], { cap: 'flyway_schema_history (version = NULL for R__)', hl: [5] }),
  cot(
    tbl(['code', 'type_label', 'cap', 'appr'], [
      ['AI-03', 'Trí tuệ nhân tạo', '16', '0'],
      ['IOT-01', 'Internet of Things', '30', '0'],
      ['NET-02', 'Mạng máy tính', '24', '0'],
    ], { cap: 'SELECT * FROM lab_summary ORDER BY code' }),
    box('Key observation', 'Schema stays at <b>v5</b> — <code class="i">R__</code> logs <code class="i">version = NULL</code> and runs after every pending <code class="i">V__</code>.', 'lam')
  )
)}` },

  { t: 'How Flyway decides to rerun R__', body: `
${rLifecycle()}
${term(`$ # restart with the same R__lab_summary.sql
INFO  DbMigrate : Current version of schema "public": 5
INFO  DbMigrate : Schema "public" is up to date. No migration necessary.

$ # add a pending column to R__lab_summary.sql and restart
INFO  DbMigrate : Migrating schema "public" with repeatable migration "lab summary"
INFO  DbMigrate : Successfully applied 1 migration to schema "public" (00:00.012s)
  [6, null, lab summary, SQL, -1438192575]
  [7, null, lab summary, SQL, -1861585496]
> select * from lab_summary order by code
  [AI-03, Trí tuệ nhân tạo, 16, 0, 0]   … (IOT-01, NET-02 also 5 cols)`, { sm: true, hl: [3, 6, 9], title: 'Flyway 12.4.0 · PostgreSQL 16.15' })}` },

  { t: 'Two strict rules for R__ scripts', body: `
${pgViewRule()}
${vsd(
  `<ul style="font-size:19px;margin:0">
    <li>Plain <code class="i">INSERT INTO</code> — duplicates or crashes on the next edit</li>
    <li>Table DDL (<code class="i">CREATE TABLE</code>, <code class="i">ALTER TABLE</code>) — belongs in <code class="i">V__</code></li>
    <li>Renaming or reordering view columns without dropping first</li>
  </ul>`,
  `<ul style="font-size:19px;margin:0">
    <li>Use <code class="i">CREATE OR REPLACE</code> for views, functions, and triggers</li>
    <li>Use <code class="i">ON CONFLICT</code> (or delete own rows first) for data</li>
    <li>Only append new view columns at the end — or <code class="i">DROP VIEW</code> first</li>
  </ul>`,
  '✗ Unsafe in R__', '✓ Safe in R__'
)}` },

  { t: 'Dev data: keep it out of production', body: `
${profileLocations()}
${sql(`spring.flyway.locations=classpath:db/migration,classpath:db/dev`, { lang: 'properties' })}
${box('Profile isolation (graded in Lab 8)', 'Only the <b><code class="i">dev</code></b> profile puts <code class="i">classpath:db/dev</code> on <code class="i">spring.flyway.locations</code>. Production never scans that folder, so sample data never reaches prod.', 'lam')}` },

  { t: 'Trap 1: numbering dev data as V9000', body: `
${sql(`-- db/dev/V9000__dev_bookings.sql (tempting: "big version always runs last")
insert into bookings (lab_id, student_code, start_at, end_at, status)
select l.id, 'SE18012' || n,
       timestamp '2030-01-15 08:00' + n * interval '1 day',
       timestamp '2030-01-15 10:00' + n * interval '1 day', 'APPROVED'
from labs l, generate_series(1, 3) n;`, { sm: true })}
${term(`$ # run 1: locations = db/migration (V1–V5) + db/dev (V9000)
INFO  DbMigrate : Migrating schema "public" to version "9000 - dev bookings"
INFO  DbMigrate : Successfully applied 7 migrations, now at v9000 (00:00.722s)
  [6, 9000, dev bookings, SQL]
$ # teammate adds V6__add_room_floor.sql; dev database restarts
Detected resolved migration not applied to database: 6.
To allow executing this migration, set -outOfOrder=true.
Caused by: org.flywaydb.core.api.exception.FlywayValidateException:
  Validate failed: Migrations have failed validation`, { sm: true, hl: [3, 6, 8], title: 'Flyway 12.4.0 · dev profile' })}
${box('Production is fine — the whole dev team is blocked', 'Every dev DB is already at version <b>9000</b>. When real migration <b>V6</b> arrives, Flyway refuses to start.', 'do2')}` },

  { t: 'Fix for Trap 1: dev data as a repeatable (R__)', body: `
${v9000VsRepeatable()}
${sql(`-- db/dev/R__dev_bookings.sql: repeatable + idempotent
delete from bookings where student_code like 'SE18012_';
insert into bookings (lab_id, student_code, start_at, end_at, status)
select l.id, 'SE18012' || n, timestamp '2030-01-15 08:00' + n * interval '1 day',
       timestamp '2030-01-15 10:00' + n * interval '1 day', 'APPROVED'
from labs l, generate_series(1, 3) n;`, { sm: true, hl: [2] })}
${term(`INFO  DbMigrate : Migrating schema "public" with repeatable migration "dev bookings"
INFO  DbMigrate : Migrating schema "public" with repeatable migration "lab summary"
INFO  DbMigrate : Successfully applied 7 migrations, now at version v5 (00:00.509s)
$ # teammate adds V6__add_room_floor.sql and dev restarts
INFO  DbMigrate : Migrating schema "public" to version "6 - add room floor"
INFO  DbMigrate : Successfully applied 1 migration, now at version v6 (00:00.008s)`, { sm: true, hl: [3, 6], title: 'Flyway 12.4.0 · dev profile' })}` },

  { t: 'Trap 2: placeholders (${support_email}) & silent drift', body: `
${sql(`create table app_settings (k varchar(50) primary key, v varchar(200) not null);
insert into app_settings (k, v)
values ('support_email', '\${support_email}');`, { sm: true, hl: [3] })}
${term(`$ # run 1: spring.flyway.placeholders.support_email=lab@fpt.edu.vn
  [4, V4__settings.sql, 1859777803]
  [support_email, lab@fpt.edu.vn]

$ # run 2: change to helpdesk@fpt.edu.vn and restart
INFO  DbMigrate : Schema "public" is up to date. No migration necessary.
  [4, V4__settings.sql, 1859777803]
  [support_email, lab@fpt.edu.vn]

$ # fresh DB, forgot to configure the placeholder
FlywayException: No value provided for placeholder: \${support_email}.`, { sm: true, hl: [6, 8, 11], title: 'Flyway 12.4.0 · placeholders' })}
${box('Two measured facts', '1) Changing the placeholder value <b>never reruns</b> V4 — the DB still says <code class="i">lab@fpt.edu.vn</code>. 2) A missing value stops startup immediately (good fail-fast behavior).', 'do2')}` },

  { t: 'Why placeholders stay frozen — and when to use them', body: `
${placeholderPipe()}
${vsd(
  `<ul style="font-size:19px;margin:0">
    <li>Values that change over time (<code class="i">support_email</code>, URLs, limits)</li>
    <li>Any setting an admin or config change should update later</li>
    <li>Keep changeable settings in a normal DB table updated by the app</li>
  </ul>`,
  `<ul style="font-size:19px;margin:0">
    <li>Values that differ per environment but stay <b>fixed at creation time</b></li>
    <li>Examples: a <b>schema name</b>, a <b>tablespace</b>, or a fixed DB role</li>
    <li>Missing value = instant startup failure (safe guardrail)</li>
  </ul>`,
  '✗ Avoid placeholders for', '✓ Good fit for placeholders'
)}` },

  { t: 'Hacker corner: seed data that opens the door', giua: true, body: `
${box('Real incident — Equifax Argentina (September 2017)', 'Days after the main Equifax breach, KrebsOnSecurity reported an Equifax employee portal in Argentina could be opened with username <b><code class="i">admin</code></b> and password <b><code class="i">admin</code></b> — exposing employee accounts plus names and national IDs of thousands of complainants.', 'do2')}
${vsd(
  `<ul style="font-size:19px;margin:0">
    <li>Seeding users with default passwords in SQL migrations</li>
    <li>Those credentials live forever in <b>Git</b> and in <b>every built JAR</b></li>
    <li>Using realistic-looking fake accounts that hide if leaked to prod</li>
  </ul>`,
  `<ul style="font-size:19px;margin:0">
    <li>Seed <b>roles &amp; permissions</b>, never people with passwords</li>
    <li>Create the first admin via a <b>one-time setup</b> reading an env secret, or an <b>expiring invite link</b></li>
    <li>Make dev data obviously fake (<code class="i">SE18012x</code>, <code class="i">@example.com</code>)</li>
  </ul>`,
  '✗ Never seed this', '✓ How to defend'
)}
${cap('Source: KrebsOnSecurity — “Ayuda! (Help!) Equifax Has My Data”, 12/09/2017.')}` },

  { t: 'Compared with Node.js (Prisma) & team workflow', giua: true, body: `
${bang(['Data kind', 'Spring Boot + Flyway', 'Node.js + Prisma'], [
  ['Reference data', '<code class="i">V__</code> migration + <code class="i">ON CONFLICT</code>', '<code class="i">migration.sql</code> + <code class="i">INSERT … ON CONFLICT</code>'],
  ['Dev sample data', '<code class="i">db/dev/R__*.sql</code> (<code class="i">dev</code> profile only)', '<code class="i">prisma/seed.ts</code> (outside migration history)'],
  ['When dev runs', 'On boot (<code class="i">dev</code> profile, checksum change)', '<code class="i">prisma db seed</code> / <code class="i">prisma migrate reset</code>'],
  ['Test data', 'Per-test fixtures with <b>Testcontainers</b> (Ch 11)', 'Per-test fixtures — never share one dev DB'],
], { crit: true, co: 20 })}
${icards([
  [ICO_REP, 'Evolving reference lists', 'New status = new <code class="i">V__</code> inserting one row; rename = <code class="i">UPDATE</code> in a new migration — never edit an applied file.'],
  [ICO_DATA, 'Test data belongs to tests', 'Never share one mutable dev database across tests. Chapter 11 seeds isolated fixtures per test with <b>Testcontainers</b>.'],
], 2, { fs: 19 })}
${box('The production litmus test', 'Ask of every row you seed: <b>“Would production break without it?”</b> Yes → idempotent migration. No → dev-only repeatable or test fixture.', 'lam')}` },

  { t: 'Practice: turn bookings.status into reference data', body: `
${steps([
  'Create table <code class="i">booking_statuses</code> with the 4 course statuses (<code class="i">PENDING</code>, <code class="i">APPROVED</code>, <code class="i">REJECTED</code>, <code class="i">CANCELLED</code>) and a foreign key from <code class="i">bookings.status</code>.',
  'Production already has a hand-inserted row with status <code class="i">WAITLIST</code> — your migration <b>must not fail</b> there.',
  'Prove the foreign key works by updating a row to <code class="i">status = \'BOGUS\'</code>.',
])}
${sql(`-- V6: booking statuses reference table + safe backfill + foreign key
create table booking_statuses (code varchar(20) primary key, label varchar(50) not null);
insert into booking_statuses (code, label) values
  ('PENDING','Chờ duyệt'), ('APPROVED','Đã duyệt'),
  ('REJECTED','Bị từ chối'), ('CANCELLED','Đã huỷ')
on conflict (code) do nothing;
insert into booking_statuses (code, label)
select distinct status, status from bookings
on conflict (code) do nothing;
alter table bookings add constraint fk_bookings_status
  foreign key (status) references booking_statuses (code);`, { sm: true, hl: [7, 8, 9] })}` },

  { t: 'Practice result: WAITLIST survives, BOGUS fails', body: `
${term(`$ psql -c "insert into bookings (…, status) values (…, 'WAITLIST')"
INSERT 0 1
INFO  DbMigrate : Migrating schema "public" to version "6 - booking statuses"
INFO  DbMigrate : Successfully applied 1 migration, now at version v6 (00:00.010s)
  [APPROVED, Đã duyệt]
  [CANCELLED, Đã huỷ]
  [PENDING, Chờ duyệt]
  [REJECTED, Bị từ chối]
  [WAITLIST, WAITLIST]
$ psql -c "update bookings set status = 'BOGUS' where id = 1"
ERROR:  insert or update on table "bookings" violates foreign key constraint
        "fk_bookings_status"
DETAIL:  Key (status)=(BOGUS) is not present in table "booking_statuses".`, { sm: true, hl: [9, 11], title: 'Flyway 12.4.0 · PostgreSQL 16.15' })}
${two(
  box('Why it succeeded on live data', 'The second <code class="i">INSERT … SELECT DISTINCT status</code> absorbs unexpected prod values before the FK is added.', 'xanh'),
  box('Follow-up with business', 'Decide later if <code class="i">WAITLIST</code> is real (label it in a new migration) or a mistake (fix the row, then drop it).', 'lam')
)}` },

  { t: 'Interview & check yourself', to: true, giua: true, body: `
<ol style="font-size:23px">
  <li>Where do you put <b>reference data</b>, and why write <code class="i">ON CONFLICT DO NOTHING</code> on a versioned migration?</li>
  <li>What is a <b>repeatable migration (<code class="i">R__</code>)</b>, and why does it beat <code class="i">V9000</code> for dev data?</li>
  <li>Why did changing <code class="i">spring.flyway.placeholders.support_email</code> never update the database?</li>
  <li>Would you seed an <code class="i">admin</code> user with a password in a migration?</li>
</ol>
${box('Answers', '<b>1)</b> In <code class="i">V__</code> migrations, idempotently — empty, old, and baselined DBs all end with the same rows. <b>2)</b> Versionless <code class="i">R__</code> reruns after <code class="i">V__</code> on checksum change; unlike <code class="i">V9000</code>, it never blocks <code class="i">V6</code>. <b>3)</b> Checksum is computed <i>before</i> substitution, so Flyway skips V4. <b>4)</b> Never — seed roles and create the first admin via an env secret (Equifax Argentina 2017, <code class="i">admin/admin</code>).', 'xanh')}` },

  { t: 'Summary', to: true, giua: true, body: `
<ul style="font-size:23px">
  <li>Put <b>reference data</b> in <code class="i">V__</code> migrations, idempotent with <code class="i">ON CONFLICT DO NOTHING</code></li>
  <li><b><code class="i">R__</code> repeatables</b> rerun on checksum change (<code class="i">version = null</code>); PostgreSQL <code class="i">CREATE OR REPLACE VIEW</code> only appends columns at the end</li>
  <li>Keep dev data in <code class="i">db/dev</code> (<code class="i">dev</code> profile) as <b><code class="i">R__</code></b>, never <code class="i">V9000</code> (which blocks <code class="i">V6</code>)</li>
  <li><b>Placeholders</b> are hashed before substitution (new values never apply); missing values stop startup</li>
  <li><b>Never seed passwords</b> — seed roles, create the first admin with an env secret, mark test data obviously fake</li>
</ul>
${box('Key terms & next step', 'Terms: <b>Reference data · Idempotent · Repeatable (R__) · Location · Placeholder · Seed script</b>.<br>Put dev-only locations &amp; baselining to work in <b>Lab 8</b>; see per-test Testcontainers seeding in <b>Chapter 11</b>.', 'lam')}` },
]);
