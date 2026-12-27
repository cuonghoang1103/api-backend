/**
 * sb-06-2 — Spring Boot · Chapter 6 · Lesson 6.2 "The persistence context: entity states and dirty checking" (slide EN, 20 slide).
 * Nguồn: ngu-canh/bai-web.html (E62App & E62YtApp chạy thật trên Spring Boot 4.1.2, Hibernate ORM 7.4.13.Final, PostgreSQL 16.15;
 * Prisma 7.10.1 trên Node 22).
 */
import { lamDeck, java, term, bang, two, box, steps, icards, iconSvg, flow, kw, vsd, c, cap } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-06-2',
  code: 'SB 6.2',
  title: 'The persistence context: entity states and dirty checking',
  sub: 'Transient · Managed · Detached · Removed · flush · merge · mass assignment',
};

/* SVG #1 (Slide 3): Ẩn dụ sổ điểm danh của cô giáo. */
const registerSvg = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <defs>
    <marker id="mOr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mGr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mBl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="25" width="235" height="225" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="127" y="72" text-anchor="middle" font-size="38">🏛️</text>
  <text x="127" y="114" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">School office</text>
  <text x="127" y="144" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">= PostgreSQL DB</text>
  <text x="127" y="182" text-anchor="middle" font-size="16" fill="#555">Official record stored</text>
  <text x="127" y="206" text-anchor="middle" font-size="16" fill="#555">permanently on disk</text>

  <rect x="385" y="15" width="345" height="245" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="557" y="60" text-anchor="middle" font-size="38">📒</text>
  <text x="557" y="98" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Register on teacher’s desk</text>
  <text x="557" y="126" text-anchor="middle" font-size="18" font-weight="700" fill="#2f7d4f">= Persistence context (1 tx)</text>
  <text x="557" y="164" text-anchor="middle" font-size="16" fill="#333">• Writes ticks locally (dirty checking)</text>
  <text x="557" y="192" text-anchor="middle" font-size="16" fill="#333">• Re-reads same student (L1 cache)</text>
  <text x="557" y="220" text-anchor="middle" font-size="16" fill="#333">• No trip to office after every tick</text>

  <rect x="865" y="25" width="235" height="225" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="982" y="72" text-anchor="middle" font-size="38">📄</text>
  <text x="982" y="114" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Photocopy at home</text>
  <text x="982" y="144" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">= Detached entity</text>
  <text x="982" y="182" text-anchor="middle" font-size="16" fill="#555">Scribble freely — nothing</text>
  <text x="982" y="206" text-anchor="middle" font-size="16" fill="#555">reaches office unless</text>
  <text x="982" y="230" text-anchor="middle" font-size="16" fill="#555">copied back (merge)</text>

  <line x1="248" y1="95" x2="378" y2="95" stroke="#336791" stroke-width="3" marker-end="url(#mBl)"/>
  <text x="313" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">borrow</text>
  <text x="313" y="117" text-anchor="middle" font-size="16" fill="#555">(begin tx)</text>

  <line x1="382" y1="185" x2="252" y2="185" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mGr)"/>
  <text x="317" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">return</text>
  <text x="317" y="207" text-anchor="middle" font-size="16" fill="#555">(commit)</text>

  <line x1="734" y1="95" x2="858" y2="95" stroke="#b85a2b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#mOr)"/>
  <text x="796" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">lesson ends</text>
  <text x="796" y="117" text-anchor="middle" font-size="16" fill="#555">(detach)</text>

  <line x1="862" y1="185" x2="738" y2="185" stroke="#b85a2b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#mOr)"/>
  <text x="800" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">copy back</text>
  <text x="800" y="207" text-anchor="middle" font-size="16" fill="#555">(merge)</text>
</svg>`;

/* SVG #2 (Slide 4): Vòng đời 4 trạng thái của entity. */
const statesSvg = () => `<svg viewBox="0 0 1110 355" width="1110" height="355" font-family="Arial">
  <defs>
    <marker id="stA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="stO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="stR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <text x="555" y="20" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">find() · JPQL · Criteria · native SQL</text>
  <line x1="555" y1="27" x2="555" y2="54" stroke="#2f7d4f" stroke-width="3" marker-end="url(#stA)"/>

  <rect x="15" y="60" width="250" height="115" rx="14" fill="#f5f6f8" stroke="#666" stroke-width="3"/>
  <text x="140" y="96" text-anchor="middle" font-size="24" font-weight="800" fill="#333">Transient</text>
  <text x="140" y="126" text-anchor="middle" font-size="17" fill="#555">just created with new</text>
  <text x="140" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#666" font-family="Menlo,monospace">contains=false id=null</text>

  <rect x="415" y="60" width="280" height="115" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="4"/>
  <text x="555" y="96" text-anchor="middle" font-size="25" font-weight="800" fill="#1f6b40">Managed</text>
  <text x="555" y="126" text-anchor="middle" font-size="17" fill="#333">tracked in persistence context</text>
  <text x="555" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">contains=true</text>

  <rect x="845" y="60" width="250" height="115" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="970" y="96" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">Detached</text>
  <text x="970" y="126" text-anchor="middle" font-size="17" fill="#555">PC closed · changes ignored</text>
  <text x="970" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">contains=false</text>

  <rect x="415" y="250" width="280" height="98" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="555" y="285" text-anchor="middle" font-size="24" font-weight="800" fill="#a52a1d">Removed</text>
  <text x="555" y="313" text-anchor="middle" font-size="17" fill="#555">scheduled for DELETE at flush</text>
  <text x="555" y="337" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">contains=false</text>

  <line x1="268" y1="118" x2="408" y2="118" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#stA)"/>
  <text x="338" y="106" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">persist()</text>

  <line x1="698" y1="92" x2="838" y2="92" stroke="#b85a2b" stroke-width="3" marker-end="url(#stO)"/>
  <text x="768" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">tx end / detach</text>
  <text x="768" y="112" text-anchor="middle" font-size="16" fill="#666">or clear()</text>

  <line x1="842" y1="150" x2="702" y2="150" stroke="#2f7d4f" stroke-width="3" marker-end="url(#stA)"/>
  <text x="772" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">merge() / save()</text>

  <line x1="555" y1="178" x2="555" y2="243" stroke="#c0392b" stroke-width="3.5" marker-end="url(#stR)"/>
  <text x="572" y="218" font-size="17" font-weight="800" fill="#c0392b">remove()</text>

  <rect x="735" y="264" width="360" height="70" rx="10" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="915" y="294" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">DELETE waits until flush / commit</text>
  <text x="915" y="320" text-anchor="middle" font-size="16" fill="#555">not executed immediately on remove()</text>

  <rect x="15" y="264" width="360" height="70" rx="10" fill="#eef4fa" stroke="#c9dbec" stroke-width="2"/>
  <text x="195" y="294" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Witness: EntityManager.contains(e)</text>
  <text x="195" y="320" text-anchor="middle" font-size="16" fill="#555">true ONLY while the entity is Managed</text>
</svg>`;

/* SVG #3 (Slide 6): Dirty checking — so sánh ảnh chụp lúc nạp với đối tượng hiện tại. */
const dirtySvg = () => `<svg viewBox="0 0 1110 215" width="1110" height="215" font-family="Arial">
  <defs>
    <marker id="dcA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="6" width="684" height="202" rx="14" fill="#f8fafc" stroke="#336791" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="24" y="31" font-size="17" font-weight="800" fill="#245077">Persistence Context (inside @Transactional)</text>

  <rect x="24" y="44" width="288" height="148" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="168" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Snapshot (taken at load)</text>
  <text x="44" y="106" font-size="17" fill="#333" font-family="Menlo,monospace">id:       1</text>
  <text x="44" y="134" font-size="17" fill="#333" font-family="Menlo,monospace">code:     "IOT-01"</text>
  <rect x="38" y="146" width="258" height="32" rx="6" fill="#fff3c4"/>
  <text x="44" y="168" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">capacity: 30</text>

  <circle cx="350" cy="118" r="22" fill="#e08a1e"/>
  <text x="350" y="126" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">vs</text>

  <rect x="388" y="44" width="288" height="148" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="532" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Managed entity (live)</text>
  <text x="408" y="106" font-size="17" fill="#333" font-family="Menlo,monospace">id:       1</text>
  <text x="408" y="134" font-size="17" fill="#333" font-family="Menlo,monospace">code:     "IOT-01"</text>
  <rect x="402" y="146" width="258" height="32" rx="6" fill="#fde2e0"/>
  <text x="408" y="168" font-size="17" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">capacity: 40</text>

  <line x1="692" y1="108" x2="758" y2="108" stroke="#b85a2b" stroke-width="3"/>
  <path d="M758,108 L758,58 L785,58" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#dcA)"/>
  <path d="M758,108 L758,162 L785,162" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#dcA)"/>
  <text x="725" y="95" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">commit</text>

  <rect x="790" y="10" width="312" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="946" y="39" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Step 2: 30 ≠ 40 (dirty)</text>
  <text x="946" y="66" text-anchor="middle" font-size="16" fill="#333">Hibernate sends UPDATE</text>
  <text x="946" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">no save() needed</text>

  <rect x="790" y="118" width="312" height="88" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="946" y="148" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Step 2b: same value</text>
  <text x="946" y="176" text-anchor="middle" font-size="16" fill="#333">snapshot matches ⇒ 0 UPDATEs</text>
</svg>`;

/* SVG #4 (Slide 8): Cache cấp 1 — trong 1 giao dịch vs không có giao dịch bao ngoài. */
const l1CacheSvg = () => `<svg viewBox="0 0 1110 215" width="1110" height="215" font-family="Arial">
  <defs>
    <marker id="l1G" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="l1R" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="6" width="532" height="202" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="274" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Step 3: ONE @Transactional</text>

  <rect x="24" y="50" width="132" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="90" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#333">1st find(1)</text>
  <line x1="158" y1="72" x2="246" y2="72" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#l1G)"/>
  <text x="202" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">SELECT</text>
  <rect x="252" y="50" width="110" height="44" rx="8" fill="#336791"/>
  <text x="307" y="78" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Postgres</text>
  <line x1="364" y1="72" x2="398" y2="72" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#l1G)"/>

  <rect x="404" y="50" width="120" height="108" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="464" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">L1 Cache</text>
  <text x="464" y="112" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">1 → @7a</text>
  <text x="464" y="140" text-anchor="middle" font-size="16" fill="#555">1 map/tx</text>

  <rect x="24" y="112" width="132" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="90" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#333">2nd find(1)</text>
  <line x1="158" y1="134" x2="398" y2="134" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#l1G)"/>
  <text x="278" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">cache hit (0 SQL)</text>
  <text x="274" y="192" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1 SELECT · a == b is true</text>

  <rect x="570" y="6" width="532" height="202" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="836" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Step 3b: NO outer transaction</text>

  <rect x="586" y="50" width="136" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="654" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#333">1st findById</text>
  <line x1="724" y1="72" x2="762" y2="72" stroke="#c0392b" stroke-width="2.5" marker-end="url(#l1R)"/>
  <rect x="768" y="50" width="176" height="44" rx="8" fill="#fff7ef" stroke="#c0392b" stroke-width="2"/>
  <text x="856" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Tx #1 · SELECT</text>
  <line x1="946" y1="72" x2="978" y2="72" stroke="#c0392b" stroke-width="2.5" marker-end="url(#l1R)"/>
  <rect x="984" y="50" width="104" height="44" rx="8" fill="#fff" stroke="#666" stroke-width="2"/>
  <text x="1036" y="78" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">Lab@7a</text>

  <rect x="586" y="112" width="136" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="654" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#333">2nd findById</text>
  <line x1="724" y1="134" x2="762" y2="134" stroke="#c0392b" stroke-width="2.5" marker-end="url(#l1R)"/>
  <rect x="768" y="112" width="176" height="44" rx="8" fill="#fff7ef" stroke="#c0392b" stroke-width="2"/>
  <text x="856" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Tx #2 · SELECT</text>
  <line x1="946" y1="134" x2="978" y2="134" stroke="#c0392b" stroke-width="2.5" marker-end="url(#l1R)"/>
  <rect x="984" y="112" width="104" height="44" rx="8" fill="#fff" stroke="#666" stroke-width="2"/>
  <text x="1036" y="140" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">Lab@9f</text>

  <text x="836" y="192" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">2 SELECTs · a == b is false</text>
</svg>`;

/* SVG #6 (Slide 10): save() trên entity detached = merge(), trả về đối tượng khác. */
const mergeSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs>
    <marker id="mgO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mgG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="14" width="245" height="170" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="132" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">iot (Detached)</text>
  <text x="132" y="76" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">id=1 · cap=50</text>
  <rect x="24" y="96" width="217" height="74" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="132" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">After save():</text>
  <text x="132" y="152" text-anchor="middle" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">setCapacity(99) ✗</text>

  <line x1="258" y1="88" x2="392" y2="88" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mgO)"/>
  <text x="325" y="74" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">save(iot)</text>
  <text x="325" y="112" text-anchor="middle" font-size="16" fill="#555">id ≠ null ⇒ merge</text>

  <rect x="400" y="10" width="320" height="178" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="560" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Hibernate merge()</text>
  <text x="422" y="76" font-size="17" fill="#333">1. SELECT row id=1</text>
  <text x="422" y="106" font-size="17" fill="#333">2. Copy fields → managed</text>
  <text x="422" y="136" font-size="17" fill="#333">3. UPDATE labs SET …</text>
  <text x="422" y="166" font-size="17" font-weight="700" fill="#245077">4. Return managed copy</text>

  <line x1="724" y1="88" x2="838" y2="88" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mgG)"/>
  <text x="781" y="74" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">returns</text>

  <rect x="846" y="14" width="254" height="170" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="973" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">tra (Managed)</text>
  <text x="973" y="80" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">id=1 · cap=50</text>
  <text x="973" y="120" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">tra == iot ? false</text>
  <text x="973" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">In database: 50 (not 99)</text>
</svg>`;

/* SVG #8 (Slide 17): Bộ nhớ khi xử lý hàng loạt 100.000 dòng — không clear vs flush + clear. */
const batchMemSvg = () => `<svg viewBox="0 0 535 340" width="535" height="340" font-family="Arial">
  <rect x="4" y="4" width="527" height="158" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="267" y="30" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">100,000 rows in 1 tx (no clear)</text>
  <line x1="42" y1="126" x2="500" y2="126" stroke="#666" stroke-width="2"/>
  <line x1="42" y1="46" x2="42" y2="126" stroke="#666" stroke-width="2"/>
  <polygon points="44,124 490,48 490,124" fill="#c0392b" opacity=".2"/>
  <line x1="44" y1="124" x2="490" y2="48" stroke="#c0392b" stroke-width="4"/>
  <text x="56" y="58" text-anchor="start" font-size="16" font-weight="700" fill="#a52a1d">100k entities</text>
  <text x="56" y="77" text-anchor="start" font-size="16" font-weight="700" fill="#a52a1d">+ snapshots in RAM</text>
  <text x="267" y="150" text-anchor="middle" font-size="16" fill="#555">rows processed →</text>

  <rect x="4" y="176" width="527" height="158" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="267" y="202" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">flush() + clear() every 50–500 rows</text>
  <line x1="42" y1="298" x2="500" y2="298" stroke="#666" stroke-width="2"/>
  <line x1="42" y1="218" x2="42" y2="298" stroke="#666" stroke-width="2"/>
  <polyline points="44,296 116,266 116,296 188,266 188,296 260,266 260,296 332,266 332,296 404,266 404,296 476,266 476,296" fill="none" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="270" y="248" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">bounded RAM (Lesson 6.1: every 50)</text>
  <text x="267" y="322" text-anchor="middle" font-size="16" fill="#555">rows processed →</text>
</svg>`;

const icCycle = iconSvg('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>', '#336791');
const icCheck = iconSvg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>', '#2f7d4f');
const icBolt = iconSvg('<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>', '#e08a1e');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/>', '#c0392b');
const icEye = iconSvg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', '#336791');
const icBug = iconSvg('<rect x="7" y="8" width="10" height="10" rx="5"/><path d="M12 8V4"/><path d="M4 13h3M17 13h3M5 9l2.5 1.5M19 9l-2.5 1.5M5 17l2.5-1.5M19 17l-2.5-1.5"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 6 — Spring Data JPA +…', bai: '6.2' }, [
  { cover: true, t: 'The persistence context:<br>entity states &amp; dirty checking', sub: 'Hibernate’s private notebook inside a transaction —<br>why setters send UPDATEs and save() can overwrite rows.' },

  { t: 'What you will get from this lesson', body: `
<p style="margin:0;font-size:23px">The single idea that separates people who <i>use</i> JPA from people who <b>understand</b> it:</p>
${icards([
  [icCycle, 'Four entity states', 'Walk a real <b>Lab</b> through <b>Transient → Managed → Detached / Removed</b> with <code class="i">contains()</code>.'],
  [icCheck, 'Dirty checking &amp; L1 cache', 'Why changing a field sends <code class="i">UPDATE</code> with no <code class="i">save()</code>, and two reads cost one <code class="i">SELECT</code>.'],
  [icBolt, 'Flush, merge &amp; traps', 'When SQL leaves the JVM (<code class="i">IDENTITY</code>, <code class="i">AUTO</code> flush, <code class="i">detach</code>), assigned IDs, and native SQL.'],
  [icShield, 'Security &amp; production', 'How <code class="i">@RequestBody Account</code> lets an attacker hijack admin, Prisma vs JPA, and batch <code class="i">clear()</code>.'],
], 2, { fs: 20 })}
${box('Real outputs in this deck', 'Every SQL log and <code class="i">curl</code> response ran on <b>Spring Boot 4.1.2</b>, <b>Hibernate ORM 7.4.13.Final</b>, <b>PostgreSQL 16.15</b>, and <b>Prisma 7.10.1</b> (Node 22).', 'lam')}` },

  { t: 'Everyday example first: the class register', body: `
${registerSvg()}
<p style="margin:0;font-size:22px">A teacher borrows the class register for <b>one lesson</b> (the transaction). She marks attendance on her desk, checks the same student twice from her own copy, and returns the register once at the end.</p>
${two(
  box('Managed = the register on her desk', `${kw('Persistence context', 'Hibernate’s private notebook')} tracks every loaded or saved entity until commit.`, 'xanh'),
  box('Detached = a photocopy taken home', 'Scribble anything on it — nothing reaches the office unless someone deliberately copies it back (<code class="i">merge</code>).', 'do2')
)}` },

  { t: 'Four states of an entity', body: `
${statesSvg()}
${box('How we prove each state', 'Demo <code class="i">E62App</code> walks one <code class="i">Lab</code> entity through all four states using <code class="i">EntityManager.contains(entity)</code> as a witness and reads the real SQL sent to PostgreSQL.', 'lam')}` },

  { t: 'Watching the states — and an IDENTITY surprise', body: `
${term(`=== 1. Bốn trạng thái
new Lab(...)        contains=false id=null   ⇒ TRANSIENT
DEBUG SQL : insert into labs (capacity,code,name) values (?,?,?)
sau persist         contains=true id=1   ⇒ MANAGED
giao dịch đã đóng   contains=false            ⇒ DETACHED

=== 4. persist với IDENTITY ⇒ INSERT ngay (cần id)
DEBUG SQL : insert into labs (capacity,code,name) values (?,?,?)
↑ INSERT chạy ngay lúc persist, chưa tới commit`, { sm: true, hl: [3, 4, 8, 9] })}
${two(
  box('Why INSERT ran before commit', 'Because <code class="i">id</code> comes from a PostgreSQL <code class="i">IDENTITY</code> column, Hibernate <b>must insert immediately</b> at <code class="i">persist()</code> just to learn the generated id.', 'do2'),
  box('With a database SEQUENCE', 'Hibernate fetches the next sequence value first, so the <code class="i">INSERT</code> can wait until <b>flush</b> (allowing JDBC batching).', 'xanh')
)}
${cap('Real output from E62App (steps 1 and 4). Notice contains() flips false → true → false.')}` },

  { t: 'Dirty checking: change a field, no save() needed', body: `
${dirtySvg()}
${term(`=== 2. Dirty checking: đổi field, KHÔNG gọi save
DEBUG SQL : select l1_0.id,l1_0.capacity,l1_0.code,l1_0.name from labs l1_0 where l1_0.id=?
đã setCapacity(40) — sắp commit
DEBUG SQL : update labs set capacity=?,code=?,name=? where id=?
=== 2b. Đặt lại đúng giá trị cũ ⇒ không có UPDATE
DEBUG SQL : select l1_0.id,l1_0.capacity,l1_0.code,l1_0.name from labs l1_0 where l1_0.id=?`, { sm: true, hl: [4, 5] })}
${cap('At commit, Hibernate compares each managed entity with its load-time snapshot. Same value ⇒ snapshot matches ⇒ zero UPDATE.')}` },

  { t: 'Dirty checking: three subtle consequences', body: `
${vsd(
  `<p style="margin:0 0 6px;font-size:19px">Setter called “just to format the response” inside <code class="i">@Transactional</code>:</p>` +
  java(`@Transactional
Lab getForDisplay(Long id) {
    Lab l = repo.findById(id).orElseThrow();
    l.setName("[LAB] " + l.getName());
    return l; // writes "[LAB] …" to DB!
}`, { sm: true, hl: [4, 5] }),
  `<p style="margin:0 0 6px;font-size:19px">Map to a read-only DTO / record — leave the managed entity untouched:</p>` +
  java(`@Transactional
LabView getForDisplay(Long id) {
    Lab l = repo.findById(id).orElseThrow();
    return new LabView(l.getId(),
        "[LAB] " + l.getName()); // 0 UPDATE
}`, { sm: true, hl: [4, 5] }),
  '✗ Accidental DB write', '✓ Keep entity clean'
)}
${two(
  box('Why UPDATE lists ALL columns', '<code class="i">set capacity=?,code=?,name=?</code> keeps <b>one prepared statement</b> per entity. Use <code class="i">@DynamicUpdate</code> only on very wide tables.', 'lam'),
  box('Redundant repo.save(managed)', 'Calling <code class="i">save()</code> on an already-managed entity does no harm, but <b>hides the real rule</b> — flag it in code reviews.', '')
)}` },

  { t: 'First-level cache (identity map)', body: `
${l1CacheSvg()}
${term(`=== 3. Cache cấp 1: find hai lần trong MỘT giao dịch
DEBUG SQL : select l1_0.id,l1_0.capacity,l1_0.code,l1_0.name from labs l1_0 where l1_0.id=?
a == b ? true
=== 3b. findById hai lần KHÔNG có giao dịch bao ngoài
DEBUG SQL : select l1_0.id,l1_0.capacity,l1_0.code,l1_0.name from labs l1_0 where l1_0.id=?
DEBUG SQL : select l1_0.id,l1_0.capacity,l1_0.code,l1_0.name from labs l1_0 where l1_0.id=?
a == b ? false`, { sm: true, hl: [3, 7] })}
${cap('Scope: ONE transaction only. It is NOT shared across HTTP requests (that would be a second-level cache or Redis, Chapter 13).')}` },

  { t: 'Flush: when SQL actually leaves the JVM', body: `
<p style="margin:0;font-size:21px">${kw('Flush', 'sending pending SQL to PostgreSQL')} runs <b>inside</b> the transaction — <b>commit</b> comes later (can still roll back).</p>
${flow([
  { t: 'IDENTITY persist', s: 'INSERT right away', mau: '#c0392b' },
  { t: 'FlushMode.AUTO', s: 'before dirty JPQL', mau: '#e08a1e' },
  { t: 'em.flush()', s: 'explicit SQL send', mau: '#336791' },
  { t: 'Tx commit', s: 'flush then COMMIT', mau: '#2f7d4f' },
], { h: 122, fs: 21 })}
${term(`=== 4b. Flush tự động trước truy vấn JPQL
DEBUG SQL : select l1_0.id,l1_0.capacity,l1_0.code,l1_0.name from labs l1_0 where l1_0.code='NET-02'
đã setCapacity(45) cho NET-02, chưa thấy UPDATE — giờ hỏi JPQL:
DEBUG SQL : update labs set capacity=?,code=?,name=? where id=?
DEBUG SQL : select count(l1_0.id) from labs l1_0 where l1_0.capacity>=45
số lab ≥ 45 chỗ = 1`, { sm: true, hl: [4, 5, 6] })}
${box('Why FlushMode.AUTO matters', 'Before running a JPQL query whose result could be affected, Hibernate flushes pending changes first — so <code class="i">count(…) &gt;= 45</code> sees <b>1</b>, not stale data.', 'xanh')}` },

  { t: 'save() on a detached entity = merge()', body: `
${mergeSvg()}
${term(`=== 5. save() với entity DETACHED ⇒ merge
DEBUG SQL : select l1_0.id,l1_0.capacity,l1_0.code,l1_0.name from labs l1_0 where l1_0.id=?
DEBUG SQL : update labs set capacity=?,code=?,name=? where id=?
tra == iot ? false
DEBUG SQL : select l1_0.id,l1_0.capacity,l1_0.code,l1_0.name from labs l1_0 where l1_0.id=?
trong CSDL: 50`, { sm: true, hl: [4, 6] })}
${box('Rule — never ignore save()’s return value', 'Spring Data <code class="i">save()</code> calls <code class="i">persist</code> when <code class="i">id == null</code> and <code class="i">merge</code> otherwise. Always continue with the returned copy: <code class="i">Lab saved = repo.save(lab);</code> — never mutate the detached argument afterwards.', 'do2')}` },

  { t: 'Assigned IDs trap: an extra SELECT on every save()', body: `
<p style="margin:0;font-size:22px"><code class="i">Room</code> uses its own code (<code class="i">"A-301"</code>) as primary key. Because <code class="i">id</code> is already non-null, <code class="i">save()</code> assumes it might exist and calls <code class="i">merge()</code> — <b>doubling</b> queries in bulk imports:</p>
${term(`=== 6. Khoá tự gán + save() ⇒ SELECT trước INSERT
DEBUG SQL : select r1_0.code,r1_0.floor from rooms r1_0 where r1_0.code=?
DEBUG SQL : insert into rooms (floor,code) values (?,?)`, { sm: true, hl: [2] })}
${bang(['Fix', 'How Spring Data knows it is new', 'Best when'], [
  [c('Persistable<ID>'), 'Implement your own ' + c('isNew()') + ' method (e.g. a transient flag)', 'Assigned natural keys or client-side UUIDs'],
  [c('@Version') + ' field', 'Null version value ⇒ Spring Data treats the entity as new', 'You also want optimistic locking'],
  [c('EntityManager.persist()'), 'Calls ' + c('persist') + ' directly — skips Spring Data’s heuristic', 'Bulk imports / explicit repository methods'],
], { crit: true, co: 19 })}
${box('Why it happens', 'Spring Data’s default “is new?” check inspects whether the <code class="i">@Id</code> is <code class="i">null</code> (or <code class="i">0</code> for primitives).', 'lam')}` },

  { t: 'Removed — and detach() before flush()', body: `
${vsd(
  java(`// Experiment A — detach WITHOUT flush
Lab l = em.find(Lab.class, id);
l.setCapacity(77);
em.detach(l); // pending change thrown away!
// contains=false · trong CSDL: 30`, { sm: true, hl: [4, 5] }),
  java(`// Experiment B — flush() BEFORE detach
Lab l = em.find(Lab.class, id);
l.setCapacity(77);
em.flush();   // UPDATE sent while managed
em.detach(l); // trong CSDL: 77`, { sm: true, hl: [4, 5] }),
  '✗ Change silently lost (DB: 30)', '✓ Flushed first (DB: 77)'
)}
${term(`=== 7. remove ⇒ REMOVED, DELETE lúc commit
DEBUG SQL : select l1_0.id,l1_0.capacity,l1_0.code,l1_0.name from labs l1_0 where l1_0.id=?
sau remove contains=false ⇒ REMOVED, chưa có DELETE
DEBUG SQL : delete from labs where id=?`, { sm: true, hl: [3, 4] })}
${box('Two lifecycle takeaways', '<b>1)</b> <code class="i">detach()</code> discards unflushed edits with <b>no warning</b> — flush first if you must detach. <b>2)</b> <code class="i">em.remove(l)</code> flips <code class="i">contains=false</code> immediately, while <code class="i">DELETE</code> waits for flush.', 'lam')}` },

  { t: 'Native SQL is NOT a back door', body: `
<p style="margin:0;font-size:21px">Experiment C (<code class="i">e62yt</code>): passing an entity class to <code class="i">createNativeQuery</code> still loads a <b>MANAGED</b> instance:</p>
${java(`Lab l = (Lab) em.createNativeQuery(
        "select * from labs where code = :c", Lab.class)
        .setParameter("c", "IOT-01").getSingleResult();
System.out.println("contains=" + em.contains(l));
l.setCapacity(35); // no save() — commit follows`, { sm: true, hl: [2, 5] })}
${term(`=== C. Kết quả native query cũng là MANAGED
DEBUG SQL : select * from labs where code = ?
contains=true
đã setCapacity(35), không save — sắp commit
DEBUG SQL : update labs set capacity=?,code=?,name=? where id=?
trong CSDL: 35`, { sm: true, hl: [3, 5, 6] })}
${box('JPA specification rule', 'Every way of loading an entity — <code class="i">persist</code>, <code class="i">find</code>, JPQL, Criteria, entity-mapped native SQL, <code class="i">merge</code> — puts it in the persistence context. “I used native SQL, so Hibernate won’t touch it” is <b>false</b>.', 'do2')}` },

  { t: 'Hacker corner: “sign up” that overwrites the admin', body: `
${flow([
  { t: 'POST /accounts', s: '{"id":2,"role":"ADMIN"}', mau: '#c0392b' },
  { t: '@RequestBody', s: 'binds id=2 on Account', mau: '#e08a1e' },
  { t: 'repo.save(a)', s: 'id ≠ null ⇒ merge()', mau: '#336791' },
  { t: 'UPDATE id=2', s: 'Admin row hijacked!', mau: '#c0392b' },
], { h: 112, fs: 21 })}
${java(`@RestController @RequestMapping("/accounts")
class AccountController {
    @PostMapping // dangerous shortcut: accepts the JPA entity directly
    Account signUp(@RequestBody Account a) { return repo.save(a); }
}`, { sm: true, hl: [4] })}
${term(`$ curl -s localhost:41880/accounts -H 'Content-Type: application/json' \\
  -d '{"id":2,"email":"hacker@evil.vn","role":"ADMIN"}'
{"email":"hacker@evil.vn","id":2,"role":"ADMIN"}
DEBUG SQL : select a1_0.id,a1_0.email,a1_0.role from accounts a1_0 where a1_0.id=?
DEBUG SQL : update accounts set email=?,role=? where id=?`, { sm: true, hl: [3, 5] })}
${box('Missing id is broken too ("id":999)', 'Hibernate 7 refuses to merge a missing row: <code class="i">StaleObjectStateException</code> → HTTP <b>500</b>.', 'do2')}` },

  { t: 'Real incident & the fix: DTO record + new entity', body: `
${box('Real incident — GitHub, 4 March 2012 · OWASP API3:2023 (Mass Assignment)', 'Egor Homakov attached his SSH key to the Rails organisation repo via mass assignment and pushed to <code class="i">rails/rails</code>. Same bug class: binding every request field onto a model — in JPA, <code class="i">id</code> turns create into overwrite.', 'do2')}
${java(`record SignUpRequest(String email) { } // only fields the client MAY send
record AccountView(Long id, String email) { }
@PostMapping
AccountView signUp(@RequestBody SignUpRequest req) {
    Account a = new Account();          // always NEW ⇒ always INSERT
    a.setEmail(req.email());
    Account luu = repo.save(a);
    return new AccountView(luu.getId(), luu.getEmail());
}`, { sm: true, hl: [1, 5] })}
${term(`$ curl -s localhost:41880/v2/accounts -H 'Content-Type: application/json' \\
  -d '{"id":2,"email":"hacker@evil.vn","role":"ADMIN"}'
{"id":3,"email":"hacker@evil.vn"}`, { sm: true, hl: [3] })}
${cap('Jackson ignores "id":2 and "role":"ADMIN" → new row inserted (id 3, role STUDENT).')}` },

  { t: 'Compared with Node.js (Prisma)', body: `
${bang(['Behavior', 'Spring Data JPA (Hibernate 7)', 'Node.js (Prisma 7)'], [
  ['1st-level cache', '1 ' + c('SELECT') + ', ' + c('a == b') + ' is <b>true</b> (in 1 tx)', '2 ' + c('SELECT') + 's, ' + c('a === b') + ' is <b>false</b>'],
  ['Edit field in code', 'Dirty checking ⇒ ' + c('UPDATE') + ' at flush', 'Nothing happens (DB stays 30)'],
  ['Saving updates', 'Implicit on managed entities', 'Explicit ' + c('prisma.lab.update(…)')],
  ['Trade-off', 'Less code &amp; round trips — must know rules', 'Explicit &amp; predictable — zero hidden SQL'],
], { crit: true, co: 19 })}
${term(`=== findUnique 2 lần cùng id (Prisma không có cache cấp 1)
SQL  : SELECT "labs_node"."id", … FROM "labs_node" WHERE ("labs_node"."code" = $1 AND 1=1) …
SQL  : SELECT "labs_node"."id", … FROM "labs_node" WHERE ("labs_node"."code" = $1 AND 1=1) …
a === b ? false
=== đổi capacity trên đối tượng JS rồi không gọi update  ⇒  trong CSDL: 30
=== update tường minh
SQL  : UPDATE "labs_node" SET "capacity" = $1 WHERE ("labs_node"."code" = $2 AND 1=1) RETURNING …`, { sm: true, hl: [4, 5], title: 'Prisma 7.10.1 · Node 22 · PostgreSQL 16.15' })}
${cap('Neither model is universally “better” — interviewers ask you to explain the difference clearly.')}` },

  { t: 'In real life, code reviews & batch memory', body: `
${two(
  icards([
    [icShield, 'Entity as @RequestBody?', 'Mass assignment risk — replace with a Request DTO record and <code class="i">new Entity()</code>.'],
    [icEye, 'Display setter inside tx?', 'Any mutation on a managed entity is flushed to PostgreSQL at commit.'],
    [icBug, '“My edit reverted” bug?', 'Usually edited a detached object, or mutated the arg after <code class="i">save()</code>.'],
  ], 1, { fs: 18 }),
  batchMemSvg()
)}
${box('Five classic interview questions from this lesson', '1) What is the persistence context? · 2) Need <code class="i">save()</code> on a managed entity? · 3) <code class="i">persist</code> vs <code class="i">merge</code>? · 4) When does Hibernate flush? · 5) Why not bind an entity to <code class="i">@RequestBody</code>?', 'lam')}` },

  { t: 'Practice (20 min): dirty checking vs rollback', body: `
${steps([
  'Write <code class="i">doiSucChua(code, n)</code> to update a lab’s capacity <b>without calling save</b> — prove 1 <code class="i">UPDATE</code> in logs.',
  'Write <code class="i">doiRoiLoi(code, n)</code> that sets capacity, then throws <code class="i">IllegalStateException</code> — check log &amp; DB.',
])}
${java(`@Transactional
public void doiSucChua(String code, int n) {
    labs.findByCode(code).orElseThrow().setCapacity(n); // dirty checking ⇒ UPDATE
}
@Transactional
public void doiRoiLoi(String code, int n) {
    labs.findByCode(code).orElseThrow().setCapacity(n);
    throw new IllegalStateException("thử rollback");
}`, { sm: true, hl: [3, 8] })}
${box('Expected result & why', '<b>Method 1:</b> <code class="i">SELECT</code> + <code class="i">UPDATE</code> at commit. <b>Method 2:</b> <code class="i">SELECT</code> only, <b>no UPDATE</b> leaves the JVM, and the old capacity stays — the <code class="i">RuntimeException</code> marks the transaction for rollback so Hibernate never flushes.', 'xanh')}` },

  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>Inside <code class="i">@Transactional</code>, you load a <code class="i">Lab</code> and call <code class="i">setCapacity(40)</code> without <code class="i">save()</code>. What SQL runs — and what if the value did not change?</li>
<li>Why does <code class="i">repo.save(iot); iot.setCapacity(99);</code> lose <code class="i">99</code> when <code class="i">iot</code> is detached? How does <code class="i">persist</code> differ from <code class="i">merge</code>?</li>
<li>How can <code class="i">signUp(@RequestBody Account a)</code> let an attacker overwrite the admin row?</li>
</ol>
${box('Answers', '1) <code class="i">SELECT</code> + <code class="i">UPDATE</code> (dirty checking); same value ⇒ <b>no UPDATE</b> (snapshot matches). 2) <code class="i">merge</code> returns a <b>managed copy</b> while <code class="i">iot</code> stays detached (<code class="i">persist</code> manages the argument itself). 3) Non-null <code class="i">"id":2</code> triggers <code class="i">merge()</code> on row 2 (mass assignment, OWASP API3:2023) — bind a DTO record instead.', 'xanh')}` },

  { t: 'Summary', to: true, giua: true, body: `
<ul>
<li><b>4 states</b>: <code class="i">Transient → Managed → Detached / Removed</code> (<code class="i">contains()</code>)</li>
<li><b>Managed edits</b> ⇒ <code class="i">UPDATE</code> with no <code class="i">save()</code>; 1 tx ⇒ 1 <code class="i">SELECT</code> (<code class="i">a == b</code>)</li>
<li><b>Flush</b>: commit, <code class="i">flush()</code>, dirty JPQL (<code class="i">AUTO</code>), <code class="i">IDENTITY</code> at <code class="i">persist</code></li>
<li><code class="i">save()</code> detached = <code class="i">merge()</code> (keep return value); assigned IDs ⇒ <code class="i">SELECT</code></li>
<li><b>Security</b>: never <code class="i">@RequestBody</code> an entity — use a DTO record + <code class="i">new</code></li>
</ul>
${box('Practice & next', 'Try the 20-minute rollback experiment on PostgreSQL · Next in Chapter 6: <b>Lesson 6.3</b> on <b>cuongthai.com/courses/spring-boot</b>', 'lam')}` },
]);
