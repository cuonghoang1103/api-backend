/**
 * nst-06-5 — NestJS · Chapter 6 · Lesson 6.5 "No double booking: constraints, exclusion constraints and optimistic locking".
 * Source: ngu-canh/bai-web.html (Chapter 6 · Lesson 6.5 "Fifty students, one slot").
 * All code and terminal outputs come directly from real runs in the source lesson.
 */
import { lamDeck, ts, sql, term, bang, two, cot, box, cards, icards, iconSvg, steps, flow, kw, vsd, cap } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-06-5',
  code: 'NEST 6.5',
  title: 'No double booking: constraints & optimistic locking',
  sub: 'check-then-write · Read Committed · Serializable · EXCLUDE USING gist · version',
};

/* SVG 1: Everyday analogy — two passengers tapping Pay for one last bus seat (12A). */
const busSeatSvg = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="ar-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ar-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="6" width="528" height="256" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="272" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Only checking first (check-then-act)</text>
  <rect x="28" y="54" width="152" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="104" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Person A</text>
  <text x="104" y="108" text-anchor="middle" font-size="16" fill="#555">sees 12A free</text>
  <rect x="28" y="144" width="152" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="104" y="172" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Person B</text>
  <text x="104" y="198" text-anchor="middle" font-size="16" fill="#555">sees 12A free</text>
  <line x1="182" y1="88" x2="278" y2="118" stroke="#c0392b" stroke-width="3" marker-end="url(#ar-r)"/>
  <text x="228" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">tap Pay</text>
  <line x1="182" y1="178" x2="278" y2="150" stroke="#c0392b" stroke-width="3" marker-end="url(#ar-r)"/>
  <text x="228" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">tap Pay</text>
  <rect x="284" y="78" width="232" height="110" rx="12" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <text x="400" y="110" text-anchor="middle" font-size="20" font-weight="800" fill="#333">Seat 12A</text>
  <text x="400" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">2 tickets sold!</text>
  <text x="400" y="170" text-anchor="middle" font-size="16" fill="#666">double booked</text>
  <text x="272" y="246" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Both looked before either paid</text>

  <rect x="574" y="6" width="528" height="256" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="838" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Physical seat (DB constraint)</text>
  <rect x="594" y="54" width="142" height="68" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="665" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Person A</text>
  <text x="665" y="108" text-anchor="middle" font-size="16" fill="#555">taps Pay</text>
  <rect x="594" y="144" width="142" height="68" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="665" y="172" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Person B</text>
  <text x="665" y="198" text-anchor="middle" font-size="16" fill="#555">taps Pay</text>
  <line x1="738" y1="88" x2="810" y2="122" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar-g)"/>
  <line x1="738" y1="178" x2="810" y2="164" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#ar-r)"/>
  <rect x="816" y="62" width="268" height="142" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="950" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Seat 12A (holds 1)</text>
  <rect x="834" y="106" width="232" height="36" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="950" y="130" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">✓ A gets Seat 12A</text>
  <rect x="834" y="152" width="232" height="36" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>
  <text x="950" y="176" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">✗ B refused (conflict)</text>
  <text x="838" y="246" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">The seat itself refuses a second person</text>
</svg>`;

/* SVG 2: Cold run vs warmed-up concurrency test. */
const warmupSvg = () => `<svg viewBox="0 0 1110 148" width="1110" height="148" font-family="Arial">
  <rect x="8" y="4" width="528" height="140" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="272" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Cold run — pool opens 1 by 1</text>
  <rect x="36" y="48" width="96" height="34" rx="6" fill="#e08a1e" opacity=".85"/>
  <text x="84" y="71" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Req #1</text>
  <rect x="150" y="48" width="96" height="34" rx="6" fill="#e08a1e" opacity=".7"/>
  <text x="198" y="71" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Req #2</text>
  <rect x="264" y="48" width="96" height="34" rx="6" fill="#e08a1e" opacity=".55"/>
  <text x="312" y="71" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Req #3</text>
  <rect x="378" y="48" width="128" height="34" rx="6" fill="#f3f0ea" stroke="#b85a2b" stroke-width="1.5"/>
  <text x="442" y="71" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">… serial!</text>
  <text x="272" y="122" text-anchor="middle" font-size="16" fill="#555">Requests arrive ms apart → misleading 1 × 201 pass</text>

  <rect x="574" y="4" width="528" height="140" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="838" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Warmed-up — pool + 50 keep-alive open</text>
  <line x1="636" y1="42" x2="636" y2="104" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 3"/>
  <rect x="642" y="46" width="166" height="14" rx="4" fill="#c0392b"/>
  <rect x="642" y="64" width="166" height="14" rx="4" fill="#c0392b" opacity=".82"/>
  <rect x="642" y="82" width="166" height="14" rx="4" fill="#c0392b" opacity=".64"/>
  <text x="832" y="68" font-size="17" font-weight="800" fill="#c0392b">50 POST /bookings</text>
  <text x="832" y="92" font-size="16" fill="#555">hit DB at the exact same ms</text>
  <text x="838" y="124" text-anchor="middle" font-size="16" fill="#555">Matches production at 7:00 → exposes the real race</text>
</svg>`;

/* SVG 3: Check-then-act / Read Committed interleaving timeline. */
const raceTimelineSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="ar-t" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <text x="312" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="#777">t1</text>
  <text x="532" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="#777">t2</text>
  <text x="755" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="#777">t3</text>
  <text x="980" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="#777">t4</text>

  <line x1="205" y1="52" x2="1095" y2="52" stroke="#d8e2ec" stroke-width="2"/>
  <line x1="205" y1="128" x2="1095" y2="128" stroke="#f2dcc6" stroke-width="2"/>
  <line x1="205" y1="202" x2="1095" y2="202" stroke="#dcdcdc" stroke-width="2"/>

  <text x="14" y="58" font-size="18" font-weight="800" fill="#336791">Request A (tx 1)</text>
  <text x="14" y="134" font-size="18" font-weight="800" fill="#b85a2b">Request B (tx 2)</text>
  <text x="14" y="208" font-size="18" font-weight="800" fill="#404040">DB (AL-301 slot)</text>

  <rect x="215" y="28" width="195" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="312" y="57" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">SELECT → 0 rows</text>

  <rect x="428" y="104" width="208" height="46" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="532" y="133" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">SELECT → 0 rows!</text>
  <text x="532" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">A has not committed yet</text>

  <rect x="655" y="28" width="200" height="46" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="755" y="57" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">INSERT + COMMIT</text>
  <line x1="755" y1="74" x2="755" y2="174" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ar-t)"/>

  <rect x="876" y="104" width="208" height="46" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="980" y="133" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">INSERT + COMMIT</text>
  <line x1="980" y1="150" x2="980" y2="174" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar-t)"/>

  <rect x="242" y="178" width="140" height="44" rx="8" fill="#f7f7f7" stroke="#bfbfbf" stroke-width="2"/>
  <text x="312" y="206" text-anchor="middle" font-size="16" fill="#666">0 bookings</text>

  <rect x="680" y="178" width="150" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="755" y="206" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">1 booking</text>

  <rect x="872" y="178" width="218" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="981" y="206" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">2 bookings! (RACE)</text>

  <text x="555" y="254" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Under Read Committed, all 10 pooled connections pass SELECT before the first INSERT commits.</text>
</svg>`;

/* SVG 4: Half-open tstzrange '[)' — overlap vs back-to-back vs different room. */
const rangeOverlapSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <text x="220" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#666">07:00</text>
  <text x="370" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#666">08:00</text>
  <text x="520" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#666">09:00</text>
  <text x="670" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#666">10:00</text>
  <text x="820" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#666">11:00</text>
  <line x1="220" y1="30" x2="220" y2="256" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="370" y1="30" x2="370" y2="256" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="520" y1="30" x2="520" y2="256" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="670" y1="30" x2="670" y2="256" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="820" y1="30" x2="820" y2="256" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="595" y1="30" x2="595" y2="256" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="5 4"/>

  <text x="12" y="66" font-size="17" font-weight="800" fill="#245077">AL-301 · Existing</text>
  <rect x="295" y="40" width="300" height="38" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <circle cx="295" cy="59" r="6" fill="#336791"/>
  <circle cx="595" cy="59" r="6" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="445" y="65" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">[07:30, 09:30)</text>
  <text x="845" y="65" font-size="16" fill="#555">● includes start · ○ excludes end</text>

  <text x="12" y="124" font-size="17" font-weight="800" fill="#a52a1d">AL-301 · Req #2</text>
  <rect x="445" y="98" width="300" height="38" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="445" y="98" width="150" height="38" rx="5" fill="#c0392b" opacity=".22"/>
  <circle cx="445" cy="117" r="6" fill="#c0392b"/>
  <circle cx="745" cy="117" r="6" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="595" y="123" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">[08:30, 10:30)</text>
  <rect x="842" y="98" width="260" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="972" y="123" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">✗ Overlaps (&amp;&amp;) → 23P01</text>

  <text x="12" y="182" font-size="17" font-weight="800" fill="#1f6b40">AL-301 · Req #3</text>
  <rect x="595" y="156" width="225" height="38" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="595" cy="175" r="6" fill="#2f7d4f"/>
  <circle cx="820" cy="175" r="6" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="707" y="181" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">[09:30, 11:00)</text>
  <rect x="842" y="156" width="260" height="38" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="972" y="181" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">✓ Touches, no overlap</text>

  <text x="12" y="240" font-size="17" font-weight="800" fill="#b85a2b">AL-302 · Req #4</text>
  <rect x="295" y="214" width="300" height="38" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <circle cx="295" cy="233" r="6" fill="#e08a1e"/>
  <circle cx="595" cy="233" r="6" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="445" y="239" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">[07:30, 09:30)</text>
  <rect x="842" y="214" width="260" height="38" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="972" y="239" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">✓ Different room (= false)</text>
</svg>`;

/* SVG 5: Lost update vs Optimistic locking (two admins, one booking). */
const lostUpdateSvg = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <rect x="8" y="4" width="530" height="278" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="273" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Without version — Lost Update</text>
  <rect x="30" y="46" width="486" height="40" rx="8" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
  <text x="273" y="72" text-anchor="middle" font-size="17" fill="#333">Admin A &amp; B both read: #1 PENDING (v1)</text>
  <rect x="30" y="98" width="486" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="273" y="124" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">A clicks Approve → UPDATE … WHERE id = 1</text>
  <rect x="30" y="150" width="486" height="40" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="273" y="176" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">B clicks Reject → UPDATE … WHERE id = 1</text>
  <rect x="30" y="206" width="486" height="60" rx="10" fill="#c0392b"/>
  <text x="273" y="232" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">DB: REJECTED — A’s approval vanished!</text>
  <text x="273" y="255" text-anchor="middle" font-size="16" fill="#fde2e0">A’s screen said “Approved” (maybe emailed student)</text>

  <rect x="572" y="4" width="530" height="278" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">With version — Optimistic Locking</text>
  <rect x="594" y="46" width="486" height="40" rx="8" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
  <text x="837" y="72" text-anchor="middle" font-size="17" fill="#333">Admin A &amp; B both read: #1 PENDING (v1)</text>
  <rect x="594" y="98" width="486" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="837" y="124" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">A: WHERE id=1 AND version=1 → 1 row (v2)</text>
  <rect x="594" y="150" width="486" height="40" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="837" y="176" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">B: WHERE id=1 AND version=1 → 0 rows!</text>
  <rect x="594" y="206" width="486" height="60" rx="10" fill="#2f7d4f"/>
  <text x="837" y="232" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">B gets 409 Conflict — reload &amp; retry</text>
  <text x="837" y="255" text-anchor="middle" font-size="16" fill="#dff3e6">DB stays APPROVED (v2) · no lock held while thinking</text>
</svg>`;

/* SVG 6: Starbucks gift card race incident (May 2015, Egor Homakov / Sakurity). */
const starbucksSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs><marker id="ar-s" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="20" width="226" height="168" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="123" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Before transfer</text>
  <text x="123" y="88" text-anchor="middle" font-size="20" font-weight="700" fill="#333">Card 1: $5</text>
  <text x="123" y="118" text-anchor="middle" font-size="20" font-weight="700" fill="#333">Card 2: $5</text>
  <text x="123" y="164" text-anchor="middle" font-size="21" font-weight="800" fill="#336791">Total = $10</text>

  <line x1="238" y1="104" x2="290" y2="104" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar-s)"/>

  <rect x="296" y="8" width="464" height="192" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="528" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2 sessions send “Confirm $5” together</text>
  <rect x="318" y="54" width="420" height="40" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="528" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Session 1: check ($5 ≥ $5 ✓) → +$5 to Card 2</text>
  <rect x="318" y="106" width="420" height="40" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="528" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Session 2: check ($5 ≥ $5 ✓) → +$5 to Card 2</text>
  <text x="528" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Both passed the check before balance changed</text>

  <line x1="762" y1="104" x2="814" y2="104" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar-s)"/>

  <rect x="820" y="20" width="280" height="168" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="960" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">After race</text>
  <text x="960" y="86" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">Two $5 transfers ran!</text>
  <text x="960" y="128" text-anchor="middle" font-size="25" font-weight="800" fill="#c0392b">$10 → $20</text>
  <text x="960" y="166" text-anchor="middle" font-size="16" fill="#666">spent in a real store</text>

  <text x="555" y="224" text-anchor="middle" font-size="16" fill="#666">Reported by Egor Homakov (Sakurity), May 2015 — no hacking tools, just two simultaneous requests.</text>
</svg>`;

/* Thin-stroke icons for icards. */
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#336791', 40);
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#2f7d4f', 40);
const icoFilter = iconSvg('<path d="M3 5h18l-7 8v6l-4-2v-4z"/>', '#e08a1e', 40);
const icoShield = iconSvg('<path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>', '#b85a2b', 40);
const icoCal = iconSvg('<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>', '#336791', 38);
const icoBox = iconSvg('<path d="M12 2l9 4.5v11L12 22l-9-4.5v-11z"/><path d="M12 11l9-4.5M12 11v11M12 11L3 6.5"/>', '#e08a1e', 38);
const icoCard = iconSvg('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>', '#2f7d4f', 38);

export const slides = lamDeck({ chuong: 'Chapter 6 — Databases in Nest', bai: '6.5' }, [
  {
    cover: true,
    t: 'No double booking:<br>exclusion constraints &amp;<br>optimistic locking',
    sub: 'Fifty students, one lab slot — why check-then-write fails,<br>and how PostgreSQL guarantees the rule.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>Why <b>check-then-write</b> creates <b>49</b> duplicate bookings</li>
<li>Why a <b>Read Committed</b> transaction still allows <b>10</b></li>
<li>Why <b>Serializable</b> keeps 1 row but throws messy <b>500s</b></li>
<li>How <code class="i">EXCLUDE USING gist</code> guarantees <b>1 booking</b></li>
<li>How <b>optimistic locking</b> stops lost updates between admins</li>
</ul>
${box('The 7:00 AM scenario', 'Lab registration opens at 7:00. Fifty students click <b>Book</b> for room <b>AL-301 (7:30–9:30)</b> in the same second. Exactly <b>one</b> must win — the database itself must guarantee it.', 'lam')}`,
  },

  {
    t: 'Everyday analogy: two people, one last bus seat',
    body: `
${busSeatSvg()}
<p style="font-size:23px;margin:0">Two people check the seating chart on their phones, both see <b>seat 12A free</b>, and both tap “pay”. If the system only <i>looked</i> before selling, both walk away with a ticket for 12A.</p>
${two(
  box('Wrong instinct', '“Let’s look more carefully before inserting” — looking faster never closes the gap between check and write.', 'do2'),
  box('Real fix', 'A seat that <b>physically cannot hold two people</b>. In your backend, a <b>database constraint</b> is that seat.', 'xanh'),
)}`,
  },

  {
    t: 'Four approaches we put under load',
    body: `
${ts(`const trungVoi = (b: Don) => ({ roomId: b.roomId, status: { not: 'REJECTED' },
  start: { lt: new Date(b.end) }, end: { gt: new Date(b.start) } });
class BookingsService { // @Injectable() · db: PrismaService
  async kiemRoiGhi(b: Don, db: Prisma.TransactionClient = this.db) {
    if (await db.booking.findFirst({ where: trungVoi(b) })) throw new ConflictException('…');
    return db.booking.create({ data: { ...b, start: new Date(b.start), end: new Date(b.end) } });
  }
  create(b: Don) { switch (process.env.CACH) {
    case 'tx': return this.db.$transaction((tx) => this.kiemRoiGhi(b, tx));
    case 'serializable': return this.db.$transaction((tx) => this.kiemRoiGhi(b, tx),
      { isolationLevel: 'Serializable', maxWait: 10000 });
    case 'rang-buoc': return this.db.booking.create({ data: { … } }); // DB tự chặn
    default: return this.kiemRoiGhi(b);
  } } }`, { sm: true, hl: [5, 6, 9, 10, 11, 12] })}
${cards([
  ['1 · default', 'Plain check-then-write: <b>findFirst</b> then <b>create</b>.'],
  ['2 · tx', 'Same check-then-write inside a <b>$transaction</b> (Read Committed).'],
  ['3 · serializable', 'Same code at <b>Serializable</b> isolation level.'],
  ['4 · rang-buoc', 'Plain <b>create</b> — PostgreSQL <b>EXCLUDE</b> constraint guards it.'],
], 4)}`,
  },

  {
    t: 'Warm up the race test — and read the real numbers',
    body: `
${warmupSvg()}
${term(`CACH=kiem-roi-ghi · mã trả về: {"201":49,"409":1} · DB có 49 booking cho cùng khung giờ
CACH=kiem-roi-ghi · mã trả về: {"201":49,"409":1} · DB có 49 booking cho cùng khung giờ
CACH=kiem-roi-ghi · mã trả về: {"201":49,"409":1} · DB có 49 booking cho cùng khung giờ
CACH=tx · mã trả về: {"201":10,"409":40} · DB có 10 booking cho cùng khung giờ
CACH=tx · mã trả về: {"201":10,"409":40} · DB có 10 booking cho cùng khung giờ
CACH=tx · mã trả về: {"201":10,"409":40} · DB có 10 booking cho cùng khung giờ
CACH=serializable · mã trả về: {"201":1,"409":40,"500":9} · DB có 1 booking cho cùng khung giờ
CACH=serializable · mã trả về: {"201":1,"409":40,"500":9} · DB có 1 booking cho cùng khung giờ
CACH=serializable · mã trả về: {"201":1,"409":40,"500":9} · DB có 1 booking cho cùng khung giờ`, { sm: true, hl: [1, 4, 7] })}
${box('Three runs each, 50 concurrent POST /bookings', 'Every single run is repeatable once the pool and 50 HTTP keep-alive connections are warmed up first.', 'lam')}`,
  },

  {
    t: 'Why check-then-write & Read Committed fail',
    body: `
${raceTimelineSvg()}
${two(
  box('Check-then-write → 49 bookings', 'All 50 <code class="i">findFirst</code> checks ran before the first insert committed, so all saw “free” (1 got 409 after a commit). In-memory code has the exact same bug — hidden with 1 user.', 'do2'),
  box('Read Committed tx → 10 bookings', '<b>10 = exact pool size.</b> Default <i>Read Committed</i> only sees data committed before each statement; none of the 10 concurrent transactions had committed yet.', 'do2'),
)}`,
  },

  {
    t: 'Serializable: right data, inconsistent 500 errors',
    giua: true,
    body: `
${term(`CACH=serializable · mã trả về: {"201":1,"409":40,"500":9} · DB có 1 booking cho cùng khung giờ
      2 lỗi P2034 — Transaction failed due to a write conflict or a deadlock. Please retry your transaction
      7 lỗi undefined — TransactionWriteConflict`, { sm: true, hl: [2, 3] })}
${two(
  cot(
    box('Data stayed clean (1 booking)', 'PostgreSQL detected that concurrent transactions could not be ordered serially and aborted the losers.', 'xanh'),
    box('But clients got 9 × HTTP 500', 'Only 2 came as Prisma <code class="i">P2034</code>; <b>7 came as raw driver errors with no code</b>. A filter catching only <code class="i">PrismaClientKnownRequestError</code> misses most of them.', 'do2'),
  ),
  cot(
    bang(['Strategy', 'DB rows', '500s', 'Problem'], [
      ['Check-then-write', '<b class="do">49</b>', '0', 'Massive double booking'],
      ['Read Committed tx', '<b class="do">10</b>', '0', '1 duplicate per pool conn'],
      ['Serializable', '<b class="xanh">1</b>', '<b class="do">9</b>', 'Needs retries + ugly errors'],
    ], { co: 19, crit: true, cap: 'First three approaches (50 concurrent requests)' }),
    box('Verdict', '<b>Serializable</b> is valid (with retries), but it is heavy machinery for a rule PostgreSQL can state directly.'),
  ),
  'r46',
)}`,
  },

  {
    t: 'Why UNIQUE is not enough — exclusion constraints',
    body: `
${rangeOverlapSvg()}
${two(
  box('UNIQUE index falls short', 'A unique index only checks <b>equality (<code class="i">=</code>)</b>. It stops two bookings with the exact same start time, but misses <code class="i">7:30–9:30</code> overlapping <code class="i">8:30–10:30</code>.', 'do2'),
  box('EXCLUDE USING gist solves it', 'Generalizes uniqueness to any operator per column: forbid two rows when <b>same room (<code class="i">=</code>) AND overlapping time range (<code class="i">&amp;&amp;</code>)</b> are both true.', 'xanh'),
)}`,
  },

  {
    t: 'Step 1: Hand-edited Prisma migration',
    body: `
<p style="font-size:22px;margin:0">Prisma’s schema cannot express <code class="i" style="white-space:nowrap">EXCLUDE USING gist</code> — generate an empty migration with <code class="i" style="white-space:nowrap">--create-only</code>, write the SQL by hand, then apply it:</p>
${flow([
  { t: '--create-only', s: 'creates empty migration.sql', mau: '#336791' },
  { t: 'Edit migration.sql', s: 'add btree_gist + EXCLUDE', mau: '#e08a1e' },
  { t: 'prisma migrate dev', s: 'applies SQL & syncs DB', mau: '#2f7d4f' },
], { h: 124, fs: 21 })}
${term(`$ npx prisma migrate dev --create-only --name khong-dat-trung
◇ injected env (1) from .env
Prisma Migrate created the following migration without applying it 20261123234723_khong_dat_trung
You can now edit it and apply it by running prisma migrate dev.
$ npx prisma migrate dev
Applying migration \`20261123234723_khong_dat_trung\`
The following migration(s) have been applied:
migrations/
  └─ 20261123234723_khong_dat_trung/
    └─ migration.sql
Your database is now in sync with your schema.`, { sm: true, hl: [1, 5, 11] })}`,
  },

  {
    t: 'Step 2: The exclusion constraint SQL, explained',
    body: `
${sql(`-- Hand-edited: Prisma schema cannot express EXCLUDE
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "Booking" ADD CONSTRAINT "Booking_khong_trung"
  EXCLUDE USING gist ("roomId" WITH =, tstzrange("start", "end", '[)') WITH &&)
  WHERE (status <> 'REJECTED');

ALTER TABLE "Booking" ADD CONSTRAINT "Booking_start_truoc_end" CHECK ("start" < "end");`, { sm: true, hl: [2, 5, 6, 8] })}
${icards([
  [icoDb, 'btree_gist + roomId WITH =', 'GiST indexes natively handle ranges (<code class="i">&amp;&amp;</code>). <code class="i">btree_gist</code> lets GiST also index integer equality (<code class="i">=</code>) on <code class="i">roomId</code>.'],
  [icoClock, "tstzrange(start, end, '[)')", 'Half-open range: includes start, excludes end. <code class="i" style="white-space:nowrap">7:30–9:30</code> and <code class="i" style="white-space:nowrap">9:30–11:00</code> touch without overlapping.'],
  [icoFilter, "WHERE (status <> 'REJECTED')", 'Partial exclusion constraint: once a booking is rejected, its time slot is immediately free again.'],
  [icoShield, 'CHECK ("start" < "end")', 'Rejects inverted or zero-length ranges before they can ever enter the table.'],
], 2, { fs: 18 })}`,
  },

  {
    t: '50 concurrent requests vs exclusion constraint',
    body: `
${term(`49 lỗi PrismaClientKnownRequestError P2039 — Database error. Code: \`23P01\`.
  Message: \`conflicting key value violates exclusion constraint "Booking_khong_trung"\` — gốc: 23P01
CACH=rang-buoc · mã trả về: {"201":1,"500":49} · DB có 1 booking cho cùng khung giờ
CACH=rang-buoc · mã trả về: {"201":1,"500":49} · DB có 1 booking cho cùng khung giờ
CACH=rang-buoc · mã trả về: {"201":1,"500":49} · DB có 1 booking cho cùng khung giờ
CACH=kiem-roi-ghi · mã trả về: {"201":1,"409":1,"500":48} · DB có 1 booking cho cùng khung giờ`, { sm: true, hl: [1, 3, 6] })}
<p style="font-size:20px;margin:0"><b>One booking, every single run</b> — even with a plain <code class="i">create()</code> and no app-level check in front.</p>
${two(
  bang(['Strategy', 'DB rows', 'Status codes'], [
    ['Check-then-write', '<b class="do">49</b>', '49×201, 1×409'],
    ['Read Committed tx', '<b class="do">10</b>', '10×201, 40×409'],
    ['Serializable', '<b class="xanh">1</b>', '1×201, 40×409, 9×500'],
    ['Exclusion constraint', '<b class="xanh">1</b>', '1×201, 49×500 (→ 409)'],
  ], { co: 18, crit: true, hl: [3] }),
  box('Why 500 right now?', 'PostgreSQL returns SQLSTATE <code class="i">23P01</code> → Prisma 7 <code class="i">P2039</code> (<code class="i">originalCode: \'23P01\'</code>).<br><br><b>Lab 6.6</b> maps it to 409 <code class="i">BOOKING_CONFLICT</code>. Keeping an early check is optional UX — the constraint is the guard.', 'lam'),
  'r64',
)}`,
  },

  {
    t: 'Second problem: two admins, one booking',
    body: `
${lostUpdateSvg()}
<p style="font-size:21px;margin:0">Exclusion constraints guard <b>new rows</b> against overlapping slots. When two admins edit the <b>same existing row</b> at once, use <b>optimistic locking</b>.</p>
${box('How optimistic locking works', 'Add a <code class="i">version</code> column. Update with <code class="i">WHERE id = $1 AND version = $2</code> and increment <code class="i">version</code>. Zero rows updated ⇒ someone changed it first ⇒ return <b>409 Conflict</b>.', 'xanh')}`,
  },

  {
    t: 'Optimistic locking in NestJS + Prisma',
    body: `
${ts(`// DuyetService.doiTrangThai(id, status, versionDaDoc)
if (process.env.KICH === 'khong-version')
  return this.db.booking.update({ where: { id }, data: { status } });
const { count } = await this.db.booking.updateMany({ // UPDATE … WHERE id=$1 AND version=$2
  where: { id, version: versionDaDoc, status: 'PENDING' },
  data: { status, version: { increment: 1 } },
});
if (count === 0) throw new ConflictException('booking đã bị người khác thay đổi…');`, { sm: true, hl: [4, 5, 6, 8] })}
${term(`$ KICH=khong-version node dist/b65/version.js
A và B cùng thấy: {"id":1,"status":"PENDING","version":1}
A bấm APPROVED → {"id":1,…,"status":"APPROVED","version":1,…}
B bấm REJECTED → {"id":1,…,"status":"REJECTED","version":1,…}
cuối cùng trong DB: {"id":1,"status":"REJECTED","version":1}
$ KICH=version node dist/b65/version.js
A bấm APPROVED → {"id":1,"status":"APPROVED","version":2}
B bấm REJECTED → 409 booking đã bị người khác thay đổi — tải lại rồi thử lại
cuối cùng trong DB: {"id":1,"status":"APPROVED","version":2}`, { sm: true, hl: [5, 8, 9] })}
${cap('To put the version into the HTTP contract (ETag / If-Match / 412 Precondition Failed), see API Design 5.4.')}`,
  },

  {
    t: 'Choosing the right concurrency guard',
    giua: true,
    body: `
${bang(['Mechanism', 'Best for', 'Think-time lock', 'On conflict'], [
  ['EXCLUDE / UNIQUE', 'Preventing overlapping slots or duplicate keys', 'No lock held', 'SQLSTATE 23P01 / 23505 → 409'],
  ['Optimistic lock (version)', 'Two humans editing the same row (approve/reject)', 'No lock held', 'count === 0 → 409, reload'],
  ['Pessimistic (FOR UPDATE)', 'Short, high-contention critical sections', 'Holds row lock', 'Other transactions wait'],
  ['Serializable + retry', 'Complex multi-row invariants across tables', 'No lock held', 'P2034 / write conflict → retry'],
], { co: 18, crit: true })}
${vsd(
  `<p style="font-size:19px;margin:0">Wrap <code class="i">findFirst</code> + <code class="i">create</code> in a default <code class="i">$transaction</code> and assume it is atomic.</p><p style="font-size:18px;margin:6px 0 0">Update a booking with <code class="i" style="white-space:nowrap">WHERE id = $1</code> alone — silent lost updates.</p>`,
  `<p style="font-size:19px;margin:0">Let PostgreSQL enforce slot uniqueness via <code class="i" style="white-space:nowrap">EXCLUDE USING gist</code> + <code class="i">CHECK</code>.</p><p style="font-size:18px;margin:6px 0 0">Guard human edits with <code class="i">updateMany</code> filtering <code class="i" style="white-space:nowrap">{ id, version }</code> → 409.</p>`,
)}`,
  },

  {
    t: 'Real incident: Starbucks gift cards (2015)',
    body: `
${starbucksSvg()}
${two(
  box('What happened (hacker angle)', 'Card-to-card transfer was a two-step <b>check-then-act</b> flow. Firing confirm from two sessions at once turned $10 into $20 — spent in a real store. The May 2015 report named <b>“DB transactions used in a wrong way”</b> as a fake fix — just like our 10-duplicate run.', 'do2'),
  box('How to defend any system', 'Any <b>balance, voucher, seat, or lab slot</b> coded as check-then-write has the exact same hole.<br><br>Fix: let the <b>database enforce the rule</b> — a constraint, an atomic conditional <code class="i">UPDATE</code>, or a lock.', 'xanh'),
)}`,
  },

  {
    t: 'On the job: spotting races in code review',
    giua: true,
    body: `
${two(
  cot(
    `<p style="font-size:21px;margin:0">In real outsourcing projects, booking, inventory, and payment code almost always starts as check-then-insert.</p>`,
    steps([
      'Spot any <b>“read availability → insert / update”</b> sequence.',
      'Ask one review question: <b>“What stops two requests from both passing the check?”</b>',
      'Accept only a <b>constraint</b>, a <b>lock</b>, or an <b>atomic conditional update</b>.',
      'Before arguing, run a <b>warmed-up 50-request test</b> — let the numbers speak.',
    ]),
  ),
  icards([
    [icoCal, 'Bookings & seats', 'Lab rooms, hotel rooms, bus tickets — use <code class="i">EXCLUDE</code> or unique slot tables.'],
    [icoBox, 'Inventory & flash sales', 'Last item in stock — use <code class="i">UPDATE</code> with <code class="i" style="white-space:nowrap">WHERE stock &gt;= qty</code> or a row lock.'],
    [icoCard, 'Balances & vouchers', 'Wallets, gift cards, promo codes — never trust an app-level balance check.'],
  ], 1, { fs: 18 }),
  'r64',
)}
${box('Code-review rule of thumb', 'Never argue concurrency in theory: if a PR checks availability then writes without a DB constraint, lock, or conditional <code class="i">WHERE</code>, run the warmed-up 50-request script and paste the numbers into the PR.', 'lam')}`,
  },

  {
    t: 'Exercise: map Serializable conflicts to 409',
    body: `
${box('Challenge', 'Your team cannot add the exclusion constraint this sprint and keeps <code class="i">Serializable</code>. Map <b>both</b> <code class="i">P2034</code> and code-less <code class="i">TransactionWriteConflict</code> (plus <code class="i">23P01</code>) to <b>409</b>, and prove it with 50 concurrent requests.', 'lam')}
${ts(`const goc = (e: any): string | undefined =>
  e?.meta?.driverAdapterError?.cause?.originalCode ?? e?.cause?.originalCode;
export const laDungLich = (e: any) => goc(e) === '23P01';         // exclusion constraint
export const laXungDotGhi = (e: any) => e?.code === 'P2034'
  || e?.cause?.kind === 'TransactionWriteConflict'
  || e?.message === 'TransactionWriteConflict';`, { sm: true, hl: [3, 4, 5, 6] })}
${term(`$ LOC=1 CACH=serializable node dist/b65/race.js
CACH=serializable · mã trả về: {"201":1,"409":49} · DB có 1 booking cho cùng khung giờ
CACH=serializable · mã trả về: {"201":1,"409":49} · DB có 1 booking cho cùng khung giờ
CACH=serializable · mã trả về: {"201":1,"409":49} · DB có 1 booking cho cùng khung giờ`, { sm: true, hl: [2, 3, 4] })}
${box('Production tip', 'With <code class="i">Serializable</code>, also <b>retry</b> a serialization failure once or twice before answering 409 — the losing transaction might succeed on a second try if it targeted a different slot.', 'xanh')}`,
  },

  {
    t: 'Check yourself — 4 interview questions',
    giua: true,
    body: `
<ol style="font-size:21px">
<li><b>How do you prevent double booking?</b></li>
<li><b>Doesn’t wrapping check-then-insert in a transaction fix the race?</b></li>
<li><b>Optimistic vs pessimistic locking — when do you pick each?</b></li>
<li><b>Why must you warm up connections before running a concurrency race test?</b></li>
</ol>
${box('Answers',
  '<b>1)</b> Let the database enforce it: PostgreSQL <code class="i">EXCLUDE USING gist</code> on <code class="i">tstzrange</code> with <code class="i">&amp;&amp;</code> (or unique slot table, <code class="i">SELECT … FOR UPDATE</code>, or Serializable + retries).<br>' +
  '<b>2)</b> Not at default <b>Read Committed</b> — measured: 10 duplicates, one per concurrent pooled transaction.<br>' +
  '<b>3)</b> <b>Optimistic</b>: <code class="i">version</code> + conditional update → 409, no lock during user think-time. <b>Pessimistic</b>: lock row first, others wait; best for short, high-contention critical sections.<br>' +
  '<b>4)</b> Without warm-up, opening connections one by one serializes requests and makes the test pass for the wrong reason.',
  'xanh')}`,
  },

  {
    t: 'Key terms & summary',
    giua: true,
    body: `
<div style="display:flex;flex-wrap:wrap;gap:8px">
  ${kw('Check-then-act race', 'two pass check before either writes')}
  ${kw('Read Committed', 'PG default; sees committed before each stmt')}
  ${kw('Serializable', 'aborts non-serializable tx (P2034); retry')}
  ${kw('Exclusion constraint', 'EXCLUDE USING gist (= room, &amp;&amp; range)')}
  ${kw("tstzrange '[)'", 'half-open; back-to-back allowed')}
  ${kw('Optimistic locking', 'UPDATE … WHERE version = n → 0 rows = 409')}
</div>
<ul style="font-size:22px">
<li>Under true concurrency: check-then-write gave <b>49</b> bookings; Read Committed tx gave <b>10</b></li>
<li><b>Serializable</b> kept 1 booking but threw 9 × 500 with two different error shapes</li>
<li>A hand-edited Prisma migration with <b>EXCLUDE USING gist</b> guaranteed <b>1 booking</b> every run</li>
<li>For concurrent edits of one row, <b>version + conditional update</b> prevents lost updates without locks</li>
</ul>
${box('Next: Lab 6.6 & related lessons', '<b>Lab 6.6</b> maps <code class="i">23P01</code> / <code class="i">P2039</code> into clean 409 <code class="i">BOOKING_CONFLICT</code> responses with a NestJS exception filter. Also see: <b>API Design 5.4</b> (ETag / If-Match / 412), <b>API Design 12.3</b>, <b>Prisma ORM 7.3</b>, and <b>PostgreSQL 11.4</b>.', 'lam')}`,
  },
]);
