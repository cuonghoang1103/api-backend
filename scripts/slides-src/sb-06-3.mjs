/**
 * sb-06-3 — Spring Boot · Chapter 6 · Lesson 6.3 "Relationships: @ManyToOne, @OneToMany, @ManyToMany"
 * Source: ngu-canh/bai-web.html (E63App / E63YtApp on Spring Boot 4.1.2, Hibernate ORM 7.4.13.Final,
 * PostgreSQL 16.15; Prisma 7.10.1 on Node 22).
 */
import { lamDeck, java, ts, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-06-3',
  code: 'SB 6.3',
  title: 'Relationships: @ManyToOne, @OneToMany, @ManyToMany',
  sub: 'Owning side · LAZY vs EAGER · cascade & orphanRemoval · bags & DTOs',
};

/* SVG 1 — Everyday analogy: booking slip (owning side) vs room notice board (inverse view). */
const slipVsBoard = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="mSlipG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mSlipR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left: Booking slip -->
  <rect x="10" y="10" width="320" height="256" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="170" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Booking Slip</text>
  <text x="170" y="66" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#336791">@ManyToOne</text>
  <rect x="34" y="84" width="272" height="122" rx="10" fill="#fff" stroke="#9db8d2" stroke-width="2"/>
  <text x="52" y="114" font-size="17" fill="#555">Student: An · 08:00</text>
  <rect x="48" y="128" width="244" height="44" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="170" y="156" text-anchor="middle" font-size="20" font-weight="800" fill="#9a4a12" font-family="Menlo,monospace">Room: IOT-01</text>
  <text x="170" y="194" text-anchor="middle" font-size="16" fill="#555">Foreign key column: lab_id</text>
  <text x="170" y="246" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Owning side · writes FK</text>

  <!-- Arrow Slip -> Archive -->
  <line x1="334" y1="140" x2="430" y2="140" stroke="#2f7d4f" stroke-width="4" marker-end="url(#mSlipG)"/>
  <text x="382" y="125" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">filed by</text>
  <text x="382" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Room box</text>

  <!-- Middle: Archive / DB -->
  <rect x="436" y="34" width="236" height="208" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="554" y="68" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Archive (DB)</text>
  <text x="554" y="92" text-anchor="middle" font-size="16" fill="#555">bookings table</text>
  <rect x="454" y="108" width="200" height="32" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="554" y="130" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">#1 | lab_id = 1</text>
  <rect x="454" y="148" width="200" height="32" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="554" y="170" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">#2 | lab_id = 1</text>
  <rect x="454" y="188" width="200" height="32" rx="6" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="554" y="210" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#c0392b">#3 | lab_id = NULL</text>

  <!-- Arrow Board -> Archive (ignored) -->
  <line x1="772" y1="140" x2="678" y2="140" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#mSlipR)"/>
  <text x="725" y="125" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">ignored</text>
  <text x="725" y="164" text-anchor="middle" font-size="16" fill="#c0392b">on write!</text>

  <!-- Right: Notice board -->
  <rect x="776" y="10" width="324" height="256" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="938" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Room Notice Board</text>
  <text x="938" y="66" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#b85a2b">@OneToMany(mappedBy)</text>
  <rect x="800" y="84" width="276" height="122" rx="10" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <rect x="816" y="98" width="114" height="40" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="873" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Slip #1</text>
  <rect x="946" y="98" width="114" height="40" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="1003" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Slip #2</text>
  <rect x="810" y="150" width="256" height="42" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8" stroke-dasharray="5 4"/>
  <text x="938" y="177" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Slip #3 pinned, Room blank</text>
  <text x="938" y="246" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Inverse side · view only</text>
</svg>`;

/* SVG 2 — LabFlow ERD: students 1:N bookings N:1 labs M:N equipment. */
const erd = () => {
  const bx = (x, w, t, f, m) =>
    `<rect x="${x}" y="8" width="${w}" height="154" rx="10" fill="#fff" stroke="${m}" stroke-width="3"/>` +
    `<rect x="${x}" y="8" width="${w}" height="42" rx="10" fill="${m}"/>` +
    `<text x="${x + w / 2}" y="36" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Menlo,monospace">${t}</text>` +
    f.map((l, i) => `<text x="${x + 14}" y="${78 + i * 28}" font-size="17" fill="#333" font-family="Menlo,monospace">${l}</text>`).join('');
  const ln = (x1, x2, a, b) =>
    `<line x1="${x1}" y1="88" x2="${x2}" y2="88" stroke="#404040" stroke-width="3"/>` +
    `<text x="${(x1 + x2) / 2}" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">${a}</text>` +
    `<text x="${(x1 + x2) / 2}" y="112" text-anchor="middle" font-size="16" fill="#555">${b}</text>`;
  return `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">` +
    bx(0, 185, 'students', ['id (PK)', 'email', 'phone'], '#336791') +
    ln(185, 290, '1 : N', 'student_id') +
    bx(290, 225, 'bookings', ['id (PK), start_at', 'lab_id (FK)', 'student_id (FK)'], '#e08a1e') +
    ln(515, 610, 'N : 1', 'lab_id') +
    bx(610, 165, 'labs', ['id (PK)', 'code'], '#2f7d4f') +
    ln(775, 915, 'M : N', 'lab_equipment') +
    bx(915, 195, 'equipment', ['id (PK)', 'name'], '#b85a2b') +
    `</svg>`;
};

/* SVG 3 — EAGER vs LAZY proxy flow on em.find(Booking.class, 1L). */
const lazyFlow = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <defs>
    <marker id="mLz" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Box 1 -->
  <rect x="6" y="10" width="306" height="172" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="159" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1. em.find(Booking, 1)</text>
  <text x="159" y="72" text-anchor="middle" font-size="17" fill="#333">Runs 1 SELECT with</text>
  <text x="159" y="98" text-anchor="middle" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#c0392b">LEFT JOIN students</text>
  <text x="159" y="132" text-anchor="middle" font-size="17" fill="#555">student is @ManyToOne</text>
  <text x="159" y="158" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">default = EAGER (loaded)</text>

  <line x1="314" y1="96" x2="370" y2="96" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mLz)"/>

  <!-- Box 2 -->
  <rect x="376" y="10" width="318" height="172" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="535" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. b.getLab() (LAZY)</text>
  <rect x="396" y="56" width="278" height="40" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="535" y="82" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#245077">Lab$HibernateProxy</text>
  <text x="535" y="128" text-anchor="middle" font-size="17" fill="#333">Knows FK: getId() = 1</text>
  <text x="535" y="156" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">0 extra SQL queries</text>

  <line x1="696" y1="96" x2="796" y2="96" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mLz)"/>
  <text x="746" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">.getCode()</text>

  <!-- Box 3 -->
  <rect x="802" y="10" width="302" height="172" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="953" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. First real field read</text>
  <text x="953" y="76" text-anchor="middle" font-size="17" fill="#333">Proxy triggers 2nd SQL:</text>
  <text x="953" y="106" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">SELECT id, code</text>
  <text x="953" y="130" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">FROM labs WHERE id=?</text>
  <text x="953" y="162" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">→ returns "IOT-01"</text>
</svg>`;

/* SVG 4 — Unidirectional @OneToMany 3-way SQL comparison (1 lab + 2 children). */
const oneWaySql = () => `<svg viewBox="0 0 1110 215" width="1110" height="215" font-family="Arial">
  <!-- Col 1: Bidirectional -->
  <rect x="6" y="8" width="348" height="198" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="180" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Bidirectional (mappedBy)</text>
  <text x="180" y="72" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">1 × INSERT labs</text>
  <text x="180" y="100" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">2 × INSERT bookings</text>
  <text x="180" y="128" text-anchor="middle" font-size="16" fill="#555">(FK lab_id sent in INSERT)</text>
  <rect x="34" y="148" width="292" height="40" rx="8" fill="#2f7d4f"/>
  <text x="180" y="175" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">3 statements — optimal</text>

  <!-- Col 2: Uni + @JoinColumn -->
  <rect x="381" y="8" width="348" height="198" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Uni + @JoinColumn</text>
  <text x="555" y="72" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">1 × INSERT labs</text>
  <text x="555" y="98" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">2 × INSERT notes (no FK)</text>
  <text x="555" y="126" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#c0392b">+ 2 × UPDATE notes</text>
  <rect x="403" y="148" width="304" height="40" rx="8" fill="#e08a1e"/>
  <text x="555" y="175" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">5 statements (+2 UPDATE)</text>

  <!-- Col 3: Uni without @JoinColumn -->
  <rect x="756" y="8" width="348" height="198" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="930" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Uni, NO @JoinColumn</text>
  <text x="930" y="72" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">1 × INSERT labs</text>
  <text x="930" y="98" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">2 × INSERT rules</text>
  <text x="930" y="126" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#c0392b">+ 2 × INSERT labs_rules</text>
  <rect x="772" y="148" width="316" height="40" rx="8" fill="#c0392b"/>
  <text x="930" y="175" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">5 stmts + hidden join table!</text>
</svg>`;

/* SVG 5 — @ManyToMany List (bag) vs Set when removing 1 of 4 rows. */
const bagVsSet = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <!-- Left: List (Bag) -->
  <rect x="6" y="6" width="538" height="170" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">List&lt;Equipment&gt; ("Bag") — remove E2</text>
  <!-- 4 deleted pills -->
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="28" y="52" width="60" height="32" rx="6" fill="#f8c9c4" stroke="#c0392b" stroke-width="1.8"/><text x="58" y="74" text-anchor="middle" fill="#a52a1d" text-decoration="line-through">E1</text>
    <rect x="96" y="52" width="60" height="32" rx="6" fill="#f8c9c4" stroke="#c0392b" stroke-width="1.8"/><text x="126" y="74" text-anchor="middle" fill="#a52a1d" text-decoration="line-through">E2</text>
    <rect x="164" y="52" width="60" height="32" rx="6" fill="#f8c9c4" stroke="#c0392b" stroke-width="1.8"/><text x="194" y="74" text-anchor="middle" fill="#a52a1d" text-decoration="line-through">E3</text>
    <rect x="232" y="52" width="60" height="32" rx="6" fill="#f8c9c4" stroke="#c0392b" stroke-width="1.8"/><text x="262" y="74" text-anchor="middle" fill="#a52a1d" text-decoration="line-through">E4</text>
  </g>
  <text x="314" y="74" font-size="17" font-weight="700" fill="#a52a1d">1. DELETE ALL 4</text>
  <!-- 3 re-inserted pills -->
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="28" y="98" width="60" height="32" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.8"/><text x="58" y="120" text-anchor="middle" fill="#9a4a12">E1</text>
    <rect x="96" y="98" width="60" height="32" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.8"/><text x="126" y="120" text-anchor="middle" fill="#9a4a12">E3</text>
    <rect x="164" y="98" width="60" height="32" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.8"/><text x="194" y="120" text-anchor="middle" fill="#9a4a12">E4</text>
  </g>
  <text x="246" y="120" font-size="17" font-weight="700" fill="#b85a2b">2. RE-INSERT 3 rows</text>
  <text x="275" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">300 items → 1 DELETE + 299 INSERTs</text>

  <!-- Right: Set -->
  <rect x="566" y="6" width="538" height="170" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Set&lt;Equipment&gt; — remove E2</text>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="650" y="64" width="76" height="38" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="688" y="89" text-anchor="middle" fill="#1f6b40">E1</text>
    <rect x="742" y="64" width="76" height="38" rx="6" fill="#f8c9c4" stroke="#c0392b" stroke-width="2.5"/><text x="780" y="89" text-anchor="middle" fill="#a52a1d" text-decoration="line-through">E2</text>
    <rect x="834" y="64" width="76" height="38" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="872" y="89" text-anchor="middle" fill="#1f6b40">E3</text>
    <rect x="926" y="64" width="76" height="38" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="964" y="89" text-anchor="middle" fill="#1f6b40">E4</text>
  </g>
  <text x="835" y="128" text-anchor="middle" font-size="17" fill="#333">Unique pair (lab_id, equipment_id) targeted directly</text>
  <text x="835" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">300 items → 1 DELETE statement</text>
</svg>`;

/* SVG 6 — CascadeType.ALL on @ManyToOne blast radius. */
const cascadeBlast = () => `<svg viewBox="0 0 1110 170" width="1110" height="170" font-family="Arial">
  <defs>
    <marker id="mBl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="20" width="224" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="118" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">em.remove(fb)</text>
  <text x="118" y="84" text-anchor="middle" font-size="16" fill="#555">delete 1 feedback</text>
  <text x="118" y="108" text-anchor="middle" font-size="16" fill="#555">of lab AI-03</text>
  <text x="118" y="134" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#c0392b">cascade = ALL</text>

  <line x1="232" y1="84" x2="292" y2="84" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mBl)"/>

  <rect x="298" y="20" width="234" height="128" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="415" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Cascades to Lab</text>
  <text x="415" y="84" text-anchor="middle" font-size="16" fill="#333">Lab AI-03’s own</text>
  <text x="415" y="108" text-anchor="middle" font-size="16" fill="#333">cascades fire too!</text>
  <text x="415" y="134" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">equipment, bookings</text>

  <line x1="534" y1="84" x2="594" y2="84" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mBl)"/>

  <rect x="600" y="20" width="224" height="128" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="712" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">4 DELETEs run</text>
  <text x="712" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">lab_equipment</text>
  <text x="712" y="106" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">lab_equipment_set</text>
  <text x="712" y="130" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">feedback → labs</text>

  <line x1="826" y1="84" x2="884" y2="84" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mBl)"/>

  <rect x="890" y="20" width="214" height="128" rx="12" fill="#c0392b"/>
  <text x="997" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">AI-03 GONE!</text>
  <text x="997" y="84" text-anchor="middle" font-size="16" fill="#fde2e0">No error, no warning</text>
  <text x="997" y="112" text-anchor="middle" font-size="16" fill="#fff3c4">(NET-02 saved only</text>
  <text x="997" y="133" text-anchor="middle" font-size="16" fill="#fff3c4">by 2nd feedback FK)</text>
</svg>`;

/* SVG 7 — Hacker corner: entity graph leak vs DTO shield. */
const leakVsDto = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">
  <defs>
    <marker id="mLkR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mLkG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Top row: Leak -->
  <rect x="6" y="8" width="190" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="101" y="43" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">List&lt;Booking&gt;</text>
  <line x1="198" y1="37" x2="248" y2="37" stroke="#c0392b" stroke-width="3" marker-end="url(#mLkR)"/>
  <rect x="254" y="8" width="390" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="449" y="34" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">@JsonIgnore hides lab, not student</text>
  <text x="449" y="56" text-anchor="middle" font-size="16" fill="#555">EAGER student serialized field by field</text>
  <line x1="646" y1="37" x2="696" y2="37" stroke="#c0392b" stroke-width="3" marker-end="url(#mLkR)"/>
  <rect x="702" y="8" width="402" height="58" rx="10" fill="#c0392b"/>
  <text x="903" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">LEAK: email + phone in public JSON</text>
  <text x="903" y="56" text-anchor="middle" font-size="16" fill="#fde2e0">OWASP API3:2023 Excessive Data Exposure</text>

  <!-- Bottom row: Safe DTO -->
  <rect x="6" y="86" width="190" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="101" y="121" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Booking entity</text>
  <line x1="198" y1="115" x2="248" y2="115" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mLkG)"/>
  <rect x="254" y="86" width="390" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="449" y="112" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#245077">record BookingDto(id, startAt)</text>
  <text x="449" y="134" text-anchor="middle" font-size="16" fill="#555">Explicit allow-list DTO / projection</text>
  <line x1="646" y1="115" x2="696" y2="115" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mLkG)"/>
  <rect x="702" y="86" width="402" height="58" rx="10" fill="#2f7d4f"/>
  <text x="903" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">SAFE: only id &amp; startAt leave server</text>
</svg>`;

/* Thin-stroke icons for icards. */
const icoLink = iconSvg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', '#336791');
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#e08a1e');
const icoTrash = iconSvg('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6M9 6V4h6v2"/>', '#c0392b');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoSearch = iconSvg('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', '#c0392b');
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#336791');
const icoGrid = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 6 — Spring Data JPA +…', bai: '6.3' }, [
  {
    cover: true,
    t: 'Relationships:<br>@ManyToOne, @OneToMany,<br>@ManyToMany',
    sub: 'Owning side, LAZY vs EAGER, cascade & orphanRemoval —<br>and every SQL statement Hibernate actually sends.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<p style="font-size:22px;margin:0">Four LabFlow tables connect through foreign keys — here are the core ideas and real-SQL traps you will master:</p>
${icards([
  [icoLink, 'Owning side & mappedBy', 'Why only the side holding the foreign key writes to PostgreSQL — and how to keep both sides in sync.'],
  [icoBolt, 'LAZY vs EAGER defaults', 'Why ' + c('@ManyToOne') + ' joins on every load by default, how ' + c('HibernateProxy') + ' works, and the golden rule.'],
  [icoTrash, 'Cascade & orphanRemoval', 'How one ' + c('persist') + ' inserts a whole graph — and how misplaced ' + c('CascadeType.ALL') + ' deletes a lab.'],
  [icoShield, 'Bags, leaks & Prisma', 'Why ' + c('List') + ' rewrites ' + c('@ManyToMany') + ', how entities leak phones (Peloton 2021), and JPA vs Prisma.'],
], 2, { fs: 21 })}
${box('Real SQL, real server', 'Every log in this lesson ran on <b>Spring Boot 4.1.2 · Hibernate ORM 7.4.13.Final · PostgreSQL 16.15</b> and <b>Prisma 7.10.1</b> on Node 22.', 'lam')}`,
  },

  {
    t: 'Everyday example: booking slip vs notice board',
    body: `
${slipVsBoard()}
<p style="font-size:22px;margin:0">Pinning a slip on the notice board without writing <b>Room: IOT-01</b> on the slip leaves the archive clueless. In JPA, <b>only the side holding the foreign key</b> writes to the database.</p>
${two(
  box('Owning side (@ManyToOne)', 'Holds the foreign key column (' + c('lab_id') + '). Hibernate reads this field when saving.', 'xanh'),
  box('Inverse side (@OneToMany)', 'Marked with ' + c('mappedBy') + '. A view only — changing it alone never updates the FK.', 'do2'),
)}`,
  },

  {
    t: 'LabFlow relationships & the four annotations',
    body: `
${erd()}
${bang(['Annotation', 'Role in DB & Java', 'Default fetch'], [
  [c('@ManyToOne') + ' + ' + c('@JoinColumn'), 'Owning side: column ' + c('bookings.lab_id') + ' / ' + c('student_id'), '<span class="do">EAGER</span>'],
  [c('@OneToMany(mappedBy="lab")'), 'Inverse side: no column; see field ' + c('lab') + ' in ' + c('Booking'), '<span class="xanh">LAZY</span>'],
  [c('@ManyToMany') + ' + ' + c('@JoinTable'), 'Join table ' + c('lab_equipment(lab_id, equipment_id)'), '<span class="xanh">LAZY</span>'],
  [c('cascade') + ' / ' + c('orphanRemoval'), 'Propagate persist/remove parent → child; delete removed children', '—'],
], { crit: true, co: 19 })}`,
  },

  {
    t: 'Mapping Booking and Lab in Java',
    body: `
${two(
  java(`@Entity @Table(name = "bookings")
public class Booking {
  @Id @GeneratedValue(
    strategy = GenerationType.IDENTITY)
  private Long id;
  @JsonIgnore
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "lab_id")
  private Lab lab;
  @ManyToOne // left EAGER to compare
  @JoinColumn(name = "student_id")
  private Student student;
  private LocalDateTime startAt;
}`, { sm: true, hl: [7, 10] }),
  java(`@Entity @Table(name = "labs")
public class Lab {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(nullable = false, unique = true) String code;
  @OneToMany(mappedBy = "lab",
    cascade = CascadeType.ALL, orphanRemoval = true)
  private List<Booking> bookings = new ArrayList<>();
  @ManyToMany @JoinTable(name = "lab_equipment",
    joinColumns = @JoinColumn(name = "lab_id"),
    inverseJoinColumns = @JoinColumn(name = "equipment_id"))
  private List<Equipment> equipmentList = new ArrayList<>();
  // + Set<Equipment> equipmentSet on lab_equipment_set
}`, { sm: true, hl: [6, 7, 12] }),
  'r46',
)}
${box('Two intentional contrasts in this model', '1) ' + c('student') + ' is left at the default (<b>EAGER</b>) next to ' + c('lab') + ' (<b>LAZY</b>). 2) ' + c('equipmentList') + ' (List = “bag”) sits next to ' + c('equipmentSet') + ' (Set) to compare their SQL.', 'lam')}`,
  },

  {
    t: '1. Cascade ALL: one persist, many inserts',
    body: `
${flow([
  { t: 'em.persist(iot)', s: 'called once in Java', mau: '#336791' },
  { t: 'INSERT labs', s: '1 parent row', mau: '#2f7d4f' },
  { t: 'INSERT bookings', s: '2 rows (cascade ALL)', mau: '#e08a1e' },
  { t: 'INSERT join tables', s: '4 + 4 equipment links', mau: '#b85a2b' },
], { h: 112, fs: 21 })}
${term(`DEBUG SQL : insert into labs (code) values (?)
DEBUG SQL : insert into bookings (lab_id,start_at,student_id) values (?,?,?)
DEBUG SQL : insert into bookings (lab_id,start_at,student_id) values (?,?,?)
DEBUG SQL : insert into lab_equipment (lab_id,equipment_id) values (?,?)
… (4 rows into lab_equipment)
DEBUG SQL : insert into lab_equipment_set (lab_id,equipment_id) values (?,?)
… (4 rows into lab_equipment_set)`, { sm: true, hl: [1, 2, 4, 6] })}
${box('Why lab_id was filled', 'The helper ' + c('addBooking(b)') + ' set <b>both</b> sides: ' + c('bookings.add(b)') + ' and ' + c('b.setLab(this)') + '. Because ' + c('bookings') + ' has ' + c('cascade = ALL') + ', one ' + c('em.persist(iot)') + ' inserted the lab, both bookings, and all 8 join rows.', 'xanh')}`,
  },

  {
    t: '2. LAZY vs the EAGER default (@ManyToOne)',
    body: `
${lazyFlow()}
${term(`DEBUG SQL : select b1_0.id,b1_0.lab_id,b1_0.start_at,s1_0.id,s1_0.email,s1_0.phone
            from bookings b1_0 left join students s1_0 on s1_0.id=b1_0.student_id where b1_0.id=?
b.getLab() class: Lab$HibernateProxy
b.getLab().getId() = 1        // no SELECT on labs yet
// calling b.getLab().getCode() …
DEBUG SQL : select l1_0.id,l1_0.code from labs l1_0 where l1_0.id=?
code = IOT-01`, { sm: true, hl: [2, 3, 6] })}
${box('How the proxy works', 'A LAZY reference is a ' + c('Lab$HibernateProxy') + ' holding ' + c('lab_id = 1') + '. Asking for ' + c('getId()') + ' runs zero SQL; asking for ' + c('getCode()') + ' fires the second ' + c('SELECT') + '.', 'lam')}`,
  },

  {
    t: 'Default fetch types — and the golden rule',
    body: `
${bang(['Annotation', 'Default fetch', 'What happens on find()', 'Course rule'], [
  [c('@ManyToOne'), '<span class="do">EAGER</span>', 'Always ' + c('LEFT JOIN') + 's the target row', 'Always set ' + c('fetch = LAZY')],
  [c('@OneToOne'), '<span class="do">EAGER</span>', 'Always loads the partner row', 'Always set ' + c('fetch = LAZY')],
  [c('@OneToMany'), '<span class="xanh">LAZY</span>', 'Loads collection on first access', 'Keep ' + c('LAZY') + '; fetch per query'],
  [c('@ManyToMany'), '<span class="xanh">LAZY</span>', 'Loads collection on first access', 'Keep ' + c('LAZY') + '; fetch per query'],
], { crit: true, co: 19, hl: [0, 1] })}
${two(
  box('Why EAGER hurts', 'EAGER <b>cannot be turned off per query</b>. On a list of entities it becomes the <b>N+1 problem</b> (Chapter 7).', 'do2'),
  box('Watch the session boundary', c('LazyInitializationException') + ' fires if code touches an unloaded proxy after commit (Ch 7, ' + c('open-in-view') + ').', 'lam'),
)}
${box('Golden rule', 'Declare <b>every</b> ' + c('@ManyToOne') + ' and ' + c('@OneToOne') + ' as ' + c('fetch = FetchType.LAZY') + ', then load what a use case needs explicitly (' + c('JOIN FETCH') + ', projections — lesson 6.4).', 'xanh')}`,
  },

  {
    t: '3. Forgetting the owning side (mappedBy)',
    body: `
${term(`-- Exp 3: added to lab.getBookings() ONLY (forgot booking.setLab(lab))
DEBUG SQL : insert into bookings (lab_id,start_at,student_id) values (?,?,?)
DEBUG SQL : select id, lab_id from bookings order by id
[[1, 1], [2, 1], [3, null]]
-- Exp D vs D2 (no orphanRemoval): remove from list ONLY -> 0 SQL, lab_id stays 1
-- Exp D2: remove from list AND b.setLab(null):
DEBUG SQL : update bookings set lab_id=?,who=? where id=?    // lab_id in DB: null`, { sm: true, hl: [4, 7] })}
${vsd(
  java(`lab.getBookings().add(b);
// forgot b.setLab(lab)!
// mappedBy side is ignored on write
// -> row inserted with lab_id = NULL`, { sm: true }) +
  `<p style="font-size:18px;margin:6px 0 0">Without ${c('optional = false')} (${c('NOT NULL')}), orphan rows sneak in silently.</p>`,
  java(`public void addBooking(Booking b) {
  bookings.add(b);
  b.setLab(this); // owning side!
}
public void removeBooking(Booking b) {
  bookings.remove(b);
  b.setLab(null);
}`, { sm: true }),
  '✗ Inverse side only',
  '✓ Sync both sides in parent helper',
)}`,
  },

  {
    t: '4. orphanRemoval: remove from list ⇒ DELETE',
    body: `
<div style="flex:0 0 auto">${term(`DEBUG SQL : select l1_0.id,l1_0.code from labs l1_0 where l1_0.id=?
DEBUG SQL : select b1_0.lab_id,b1_0.id,b1_0.start_at,s1_0.id,s1_0.email,s1_0.phone
            from bookings b1_0 left join students s1_0 on s1_0.id=b1_0.student_id where b1_0.lab_id=?
DEBUG SQL : delete from bookings where id=?`, { sm: true, hl: [4] })}</div>
${bang(['Mapping', 'Java action', 'SQL at commit', 'When to use'], [
  [c('mappedBy') + ' only', c('bookings.remove(b)'), '<b>None</b> (' + c('lab_id') + ' stays 1)', 'Bug — FK untouched'],
  [c('mappedBy') + ' + helper', c('remove') + ' + ' + c('setLab(null)'), c('UPDATE … SET lab_id=NULL'), 'Child can live alone'],
  [c('orphanRemoval = true'), c('lab.removeBooking(b)'), '<b>' + c('DELETE FROM bookings …') + '</b>', 'Child belongs to parent'],
  [c('cascade = REMOVE'), c('em.remove(lab)'), 'Deletes lab + all bookings', 'Delete whole aggregate'],
], { crit: true, co: 18, hl: [2] })}
${box('cascade vs orphanRemoval', '<b>cascade</b> propagates parent lifecycle calls (' + c('persist') + '/' + c('remove') + ') to children. <b>orphanRemoval</b> deletes a child the moment it leaves its parent’s collection.', 'xanh')}`,
  },

  {
    t: '5. One-way @OneToMany costs extra SQL',
    body: `
${oneWaySql()}
${two(
  term(`-- Exp A: uni @OneToMany + @JoinColumn
DEBUG SQL : insert into labs (code) values (?)
DEBUG SQL : insert into notes (text) values (?)
DEBUG SQL : insert into notes (text) values (?)
DEBUG SQL : update notes set lab_id=? where id=?
DEBUG SQL : update notes set lab_id=? where id=?`, { sm: true, hl: [5, 6] }),
  term(`-- Exp A2: uni @OneToMany, NO @JoinColumn
DEBUG SQL : insert into labs (code) values (?)
DEBUG SQL : insert into rules (text) values (?)
DEBUG SQL : insert into rules (text) values (?)
DEBUG SQL : insert into labs_rules (lab_id,rules_id)…
tables: bookings, lab_tools, labs, labs_rules, …`, { sm: true, hl: [5, 6] }),
)}
${box('Rule', 'Map the child side with ' + c('@ManyToOne(fetch = LAZY)') + '. Add ' + c('@OneToMany(mappedBy = …)') + ' only when you genuinely need the collection.', 'xanh')}`,
  },

  {
    t: '6. @ManyToMany: List (Bag) vs Set',
    body: `
${bagVsSet()}
${two(
  term(`-- Exp 5: @ManyToMany List (remove 1 of 4)
DEBUG SQL : delete from lab_equipment where lab_id=?
DEBUG SQL : insert into lab_equipment … values (?,?)
DEBUG SQL : insert into lab_equipment … values (?,?)
DEBUG SQL : insert into lab_equipment … values (?,?)`, { sm: true, hl: [2] }),
  term(`-- Exp 5b: @ManyToMany Set (remove 1 of 4)
DEBUG SQL : delete from lab_equipment_set
            where lab_id=? and equipment_id=?`, { sm: true, hl: [2, 3] }),
)}
${two(
  box('Set needs stable equals/hashCode', 'Never base ' + c('equals/hashCode') + ' on a generated ' + c('@Id') + ' that changes from ' + c('null') + ' to ' + c('5') + ' on persist (HashSet bug, lesson 1.5).', 'lam'),
  box('Need extra columns?', 'As soon as the link needs quantity, date, or author, promote it to an entity (' + c('LabEquipment') + ') with two ' + c('@ManyToOne') + '.', 'xanh'),
)}`,
  },

  {
    t: '7. The cascade that deleted a lab',
    body: `
${cascadeBlast()}
${two(
  term(`-- Exp 6a: delete AI-03's only feedback
DEBUG SQL : delete from lab_equipment where lab_id=?
DEBUG SQL : delete from lab_equipment_set where lab_id=?
DEBUG SQL : delete from feedback where id=?
DEBUG SQL : delete from labs where id=?
labs left: [IOT-01, NET-02]`, { sm: true, hl: [5, 6] }),
  term(`-- Exp 6b: delete 1 feedback of NET-02
DEBUG SQL : delete from labs where id=?
WARN error: HHH000247: SQLState: 23503
ERROR: delete on table "labs" violates FK
  "fke9nk3u65bob3cc7l00q5tg1mx" on "feedback"
DataIntegrityViolationException`, { sm: true, hl: [3, 4] }),
)}
${box('Hard rule', '<b>Never</b> cascade ' + c('REMOVE') + ' or ' + c('ALL') + ' from a ' + c('@ManyToOne') + '. Cascade belongs on the parent’s collection — never from child up to parent.', 'do2')}`,
  },

  {
    t: '8. @ManyToMany + REMOVE wipes shared tools',
    body: `
${two(
  term(`-- Exp C1: delete AI-03 (Arduino shared w/ SEC-04)
DEBUG SQL : delete from lab_tools where lab_id=?
DEBUG SQL : delete from tools where id=?
DEBUG SQL : delete from tools where id=?
WARN error: SQLState: 23503
ERROR: delete on "tools" violates FK on "lab_tools"
  Detail: Key (id)=(2) still referenced
-> rolled back; tools: ESP32, Arduino, Oscilloscope`, { sm: true, hl: [3, 5] }),
  term(`-- Exp C2: unlink Arduino from SEC-04, delete AI-03
DEBUG SQL : delete from lab_tools
            where lab_id=? and tool_id=?
DEBUG SQL : delete from lab_tools where lab_id=?
DEBUG SQL : delete from tools where id=?
DEBUG SQL : delete from tools where id=?
DEBUG SQL : delete from labs where id=?
labs: IOT-01, NET-02, SEC-04 · tools: Oscilloscope`, { sm: true, hl: [5, 6, 8] }),
)}
${vsd(
  java(`@ManyToMany(cascade = {
  CascadeType.PERSIST, CascadeType.REMOVE })
private Set<Tool> tools = new HashSet<>();`, { sm: true }) +
  `<p style="font-size:18px;margin:6px 0 0">Deleting AI-03 wiped <b>Arduino</b> &amp; <b>ESP32</b> from the shared catalogue.</p>`,
  java(`@ManyToMany(cascade = {
  CascadeType.PERSIST, CascadeType.MERGE })
private Set<Tool> tools = new HashSet<>();`, { sm: true }) +
  `<p style="font-size:18px;margin:6px 0 0">Both sides are independent entities — removing a lab deletes join rows only.</p>`,
  '✗ Cascade REMOVE on @ManyToMany',
  '✓ PERSIST / MERGE at most',
)}`,
  },

  {
    t: 'Hacker corner: the relation that leaks phones',
    body: `
${leakVsDto()}
${two(
  java(`@GetMapping("/labs/{id}/bookings")
@Transactional(readOnly = true)
List<Booking> lich(@PathVariable Long id) {
  return new ArrayList<>(
    em.find(Lab.class, id).getBookings());
}`, { sm: true, hl: [3, 5] }),
  term(`$ curl -s localhost:41880/labs/1/bookings
[{"student":{"email":"an@….edu.vn",
  "phone":"0901234567","id":1},
  "startAt":"2026-12-01T08:00:00","id":1}]`, { sm: true, hl: [2, 3] }),
  'r46',
)}
${box('Real incident — Peloton (2021) · OWASP API3:2023', 'Pen Test Partners found Peloton’s API returned private account fields (age, gender, city, weight, workouts) for any user ID — even private profiles (fixed May 2021 after TechCrunch inquiry). <b>Defence: never return entities</b>; return a dedicated DTO/record and audit every new entity field.', 'do2')}`,
  },

  {
    t: 'Compared with Node.js (Prisma)',
    body: `
${two(
  ts(`model LabR {
  id       Int        @id @default(autoincrement())
  code     String     @unique
  bookings BookingR[]
  @@map("labs_r")
}
model BookingR {
  id    Int    @id @default(autoincrement())
  who   String
  lab   LabR   @relation(fields: [labId],
        references: [id], onDelete: Cascade)
  labId Int    // @@map("bookings_r")
}`, { sm: true, hl: [10, 11] }),
  term(`-- findUnique WITHOUT include:
SQL : SELECT "labs_r"."id","labs_r"."code"
      FROM "labs_r" WHERE "code" = $1 LIMIT $2
{ id: 2, code: 'IOT-01' }  // no bookings, no lazy

-- findUnique WITH include: { bookings: true }:
SQL : SELECT "labs_r"."id","labs_r"."code" FROM …
SQL : SELECT "id","who","labId" FROM "bookings_r"
      WHERE "bookings_r"."labId" = $1
{"id":2,"code":"IOT-01","bookings":[{"id":3,…}]}`, { sm: true, hl: [4, 8], title: 'terminal · Node 22 · Prisma 7.10.1' }),
)}
${bang(['Aspect', 'Spring Data JPA / Hibernate', 'Node.js / Prisma'], [
  ['Relation loading', 'Implicit (' + c('EAGER') + '/' + c('LAZY') + ' proxy) — watch ' + c('LazyInitializationException'), 'Explicit only (' + c('include') + ') — no proxies, no lazy loading'],
  ['Delete cascade', c('cascade') + ' / ' + c('orphanRemoval') + ' in Java (or DB FK)', c('onDelete: Cascade') + ' lives in DB (' + c('ON DELETE CASCADE') + ')'],
  ['Trade-off', 'Rich domain graph; easy to fire hidden SQL', 'Always see exact SQL; zero automatic loading'],
], { crit: true, co: 18 })}`,
  },

  {
    t: 'In real life, at work — and key terms',
    body: `
${icards([
  [icoSearch, 'Grep on day one', 'Search repos for ' + c('@ManyToOne') + ' missing ' + c('LAZY') + ' or with ' + c('CascadeType.ALL') + ': bugs waiting to happen.'],
  [icoDb, 'DB vs JPA cascade', 'Prefer ' + c('ON DELETE') + ' in Flyway schema for “delete lab ⇒ delete bookings”; keep JPA cascade for aggregates saved together.'],
  [icoGrid, 'Explicit join entity', 'A ' + c('@ManyToMany') + ' (e.g., ' + c('User') + ' ↔ ' + c('Course') + ') almost always grows a date or status — start with ' + c('Enrollment') + '.'],
], 3, { fs: 18 })}
${bang(['Key term', 'Meaning'], [
  ['Owning side', 'Side holding the foreign key (' + c('@JoinColumn') + '); the only side Hibernate writes to the database.'],
  ['mappedBy', 'Marks the inverse side, pointing to the field name on the owning side.'],
  ['Fetch type', c('EAGER') + ' loads with the entity; ' + c('LAZY') + ' loads on first real access through a proxy.'],
  ['Cascade', 'Propagates parent operations (' + c('persist') + '/' + c('merge') + '/' + c('remove') + ') to related entities.'],
  ['orphanRemoval', 'Deletes a child row once it is removed from its parent’s collection.'],
  ['Bag', 'Unordered ' + c('List') + ' allowing duplicates (no order column); deleted and re-inserted wholesale on change.'],
], { crit: true, co: 18 })}`,
  },

  {
    t: 'What the interviewer will ask',
    body: `
${steps([
  '<b>“What is the owning side?”</b> — The side with the FK (' + c('@JoinColumn') + '). The ' + c('mappedBy') + ' side is ignored on write, so keep both sides in sync in code.',
  '<b>“Default fetch types?”</b> — ' + c('@ManyToOne') + '/' + c('@OneToOne') + ' are <b>EAGER</b>; ' + c('@OneToMany') + '/' + c('@ManyToMany') + ' are <b>LAZY</b>. Declare everything LAZY and fetch per use case.',
  '<b>“cascade vs orphanRemoval?”</b> — ' + c('cascade') + ' propagates parent operations to children; ' + c('orphanRemoval') + ' deletes a child removed from the parent’s collection.',
  '<b>“List or Set for @ManyToMany?”</b> — ' + c('Set') + ': a ' + c('List') + ' (bag) is rewritten wholesale on each change. Better still: an explicit join entity.',
  '<b>“Avoid infinite JSON recursion?”</b> — Don’t serialise entities; map to <b>DTOs</b>. ' + c('@JsonIgnore') + '/' + c('@JsonManagedReference') + ' only hide the symptom.',
])}
${box('Interview tip', 'Name the exact SQL Hibernate sends (e.g., <i>“a List bag deletes all join rows and re-inserts”</i>) — it proves production experience beyond memorised annotations.', 'xanh')}`,
  },

  {
    t: 'Practice: replace @ManyToMany with LabEquipment',
    body: `
${box('Task (25 min)', 'Replace ' + c('@ManyToMany') + ' with entity ' + c('LabEquipment(id, lab, equipment, quantity)') + ' + two <b>LAZY</b> ' + c('@ManyToOne') + ', plus helpers on ' + c('Lab') + ' with ' + c('cascade = ALL') + ' &amp; ' + c('orphanRemoval') + '.', 'lam')}
${two(
  java(`@Entity @Table(name = "lab_equipment")
public class LabEquipment {
  @Id @GeneratedValue(strategy = IDENTITY) Long id;
  @ManyToOne(fetch = LAZY, optional = false)
  @JoinColumn(name = "lab_id") private Lab lab;
  @ManyToOne(fetch = LAZY, optional = false)
  @JoinColumn(name = "equipment_id")
  private Equipment equipment;
  private int quantity;
  protected LabEquipment() {}
  LabEquipment(Lab l, Equipment e, int q) {
    lab = l; equipment = e; quantity = q; }
}`, { sm: true, hl: [4, 6] }),
  cot(
    java(`// inside Lab
@OneToMany(mappedBy = "lab",
  cascade = CascadeType.ALL, orphanRemoval = true)
private List<LabEquipment> items = new ArrayList<>();
public void addEquipment(Equipment e, int qty) {
  items.add(new LabEquipment(this, e, qty));
}
public void removeEquipment(LabEquipment le) {
  items.remove(le);
}`, { sm: true, hl: [2, 3] }),
    box('Done when', 'Remove 1 → <b>1 DELETE</b> · update qty → <b>1 UPDATE</b> · delete ' + c('Equipment') + ' never deletes a lab.', 'xanh'),
  ),
)}
<p style="font-size:18px;margin:0;color:#555">A ${c('@OneToMany')} list of entities with their own ${c('id')} is not a bag of links — and no cascade sits on ${c('LabEquipment.lab')} or ${c('.equipment')}.</p>`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>You call ${c('lab.getBookings().add(b)')} and commit, yet ${c('lab_id')} is ${c('NULL')}. Why — and how do you fix it?</li>
<li>Why declare every ${c('@ManyToOne')} as ${c('FetchType.LAZY')}, and what class sits in that field before access?</li>
<li>Why does removing 1 item from a ${c('@ManyToMany')} ${c('List')} rewrite every row, and what are two fixes?</li>
</ol>
${box('Answers', '1) ' + c('mappedBy') + ' is ignored on write — sync both sides in ' + c('addBooking') + ' (' + c('b.setLab(this)') + ') and set ' + c('optional = false') + '. 2) Default is EAGER (always joins, N+1); LAZY puts a ' + c('Lab$HibernateProxy') + '. 3) ' + c('List') + ' is a “bag” — use ' + c('Set') + ' (stable ' + c('equals/hashCode') + ') or a join entity.', 'xanh')}`,
  },

  {
    t: 'Summary',
    giua: true,
    body: `
<ul>
<li><b>Owning side writes FK</b>: forgetting ${c('setLab')} saved ${c('lab_id = null')}; sync both sides in helpers</li>
<li><b>Default fetch</b>: ${c('@ManyToOne')}/${c('@OneToOne')} are <b>EAGER</b> — declare them <b>LAZY</b> (${c('HibernateProxy')}) and fetch per use case</li>
<li><b>Cascade &amp; orphanRemoval</b>: parent → child only; <b>never</b> ${c('REMOVE')}/${c('ALL')} on ${c('@ManyToOne')}/${c('@ManyToMany')}</li>
<li><b>One-way @OneToMany</b> adds extra ${c('UPDATE')}s or a hidden join table — map ${c('@ManyToOne')} first</li>
<li><b>@ManyToMany</b>: ${c('List')} (bag) rewrites every row; use ${c('Set')} or an explicit join entity (${c('LabEquipment')})</li>
<li><b>Never return entities</b>: EAGER relations leak private fields (OWASP API3:2023, Peloton 2021) — return <b>DTOs</b></li>
</ul>
${box('Next — Lesson 6.4', '<b>Queries &amp; Projections</b> — how to load the exact relations and DTO fields each endpoint needs with ' + c('JOIN FETCH') + ' and projections.', 'lam')}`,
  },
]);
