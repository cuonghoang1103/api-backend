/**
 * sb-01-6 — Spring Boot · Chapter 1 · Lesson 1.6 "Chapter 1 lab + interview questions" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (LabFlow in modern Java 21 + Chapter 1 interview questions).
 * Output chạy thật trên Java 21.0.12.1 (Temurin), thư mục lab/c1/lab1.
 */
import {
  lamDeck, java, term, runJava, bang, two, cot, box, steps, icards, iconSvg, hub, layers, flow, vsd,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-01-6',
  code: 'SB 1.6',
  title: 'Chapter 1 lab + interview questions',
  sub: 'Model LabFlow in modern Java 21 · records · sealed state machine · interview prep',
};

/* SVG 1: Bảng lịch đặt phòng lab đời thường (07:00–21:00). */
const bookingBoard = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <rect x="6" y="6" width="1098" height="283" rx="14" fill="#fafafa" stroke="#d9d9d9" stroke-width="2"/>
  <text x="195" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#666">07:00</text>
  <text x="255" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#666">08:00</text>
  <text x="375" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#666">10:00</text>
  <text x="495" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#666">12:00</text>
  <text x="615" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#666">14:00</text>
  <text x="735" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#666">16:00</text>
  <text x="855" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#666">18:00</text>
  <text x="1035" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#666">21:00</text>
  <line x1="195" y1="42" x2="195" y2="248" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 4"/>
  <line x1="1035" y1="42" x2="1035" y2="248" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 4"/>
  <line x1="375" y1="42" x2="375" y2="248" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="495" y1="42" x2="495" y2="248" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="615" y1="42" x2="615" y2="248" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="735" y1="42" x2="735" y2="248" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="855" y1="42" x2="855" y2="248" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="24" y1="252" x2="1086" y2="252" stroke="#e5e5e5" stroke-width="1.5"/>

  <!-- Row 1: Lab AI -->
  <text x="24" y="80" font-size="20" font-weight="800" fill="#245077">Lab AI</text>
  <text x="24" y="102" font-size="16" fill="#666">Alpha · cap 30</text>
  <rect x="255" y="54" width="120" height="58" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="315" y="79" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">SE1001</text>
  <text x="315" y="101" text-anchor="middle" font-size="16" fill="#555">08–10</text>

  <rect x="377" y="54" width="118" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="436" y="79" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">SE1002</text>
  <text x="436" y="101" text-anchor="middle" font-size="16" fill="#1f6b40">10–12 ✓</text>

  <rect x="675" y="54" width="224" height="58" rx="8" fill="#f5f5f5" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="787" y="79" text-anchor="middle" font-size="17" font-weight="700" fill="#666">Cancelled slot</text>
  <text x="787" y="101" text-anchor="middle" font-size="16" fill="#2f7d4f" font-weight="700">can be booked again ✓</text>

  <!-- Overlap attempt -->
  <rect x="315" y="124" width="120" height="36" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 3"/>
  <text x="375" y="148" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">09–11 ✗</text>
  <rect x="442" y="129" width="448" height="26" rx="5" fill="#fafafa"/>
  <text x="448" y="148" font-size="17" font-weight="800" fill="#a52a1d">Overlap on Lab AI → BookingConflictException (409)</text>

  <!-- Row 2: Lab IoT -->
  <text x="24" y="208" font-size="20" font-weight="800" fill="#b85a2b">Lab IoT</text>
  <text x="24" y="230" font-size="16" fill="#666">Beta · cap 24</text>
  <rect x="255" y="182" width="120" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="315" y="207" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">SE1003</text>
  <text x="315" y="229" text-anchor="middle" font-size="16" fill="#1f6b40">08–10 ✓</text>

  <rect x="555" y="182" width="110" height="58" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="610" y="207" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">SE1001</text>
  <text x="610" y="229" text-anchor="middle" font-size="16" fill="#555">13–14 (#2)</text>

  <rect x="685" y="182" width="110" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 3"/>
  <text x="740" y="207" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">SE1001</text>
  <text x="740" y="229" text-anchor="middle" font-size="16" fill="#a52a1d">15–16 ✗</text>

  <text x="808" y="208" font-size="17" font-weight="800" fill="#a52a1d">Max 2 active / day</text>
  <text x="808" y="231" font-size="16" fill="#666">3rd booking → Conflict</text>
  <text x="555" y="274" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Opening hours 07:00–21:00 · Touching at 10:00 is valid · Different rooms at 08:00 are valid</text>
</svg>`;

/* SVG 2: Máy trạng thái sealed BookingStatus. */
const stateMachine = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="smA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="smG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="smR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>

  <!-- Pending -->
  <rect x="20" y="92" width="215" height="102" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="127" y="126" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Pending()</text>
  <text x="127" y="151" text-anchor="middle" font-size="16" fill="#555">initial state</text>
  <rect x="59" y="162" width="136" height="24" rx="6" fill="#336791"/>
  <text x="127" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">active = true</text>

  <!-- Approved -->
  <rect x="405" y="10" width="265" height="98" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="537" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Approved(by)</text>
  <text x="537" y="66" text-anchor="middle" font-size="16" fill="#555">holds room &amp; quota</text>
  <rect x="469" y="76" width="136" height="24" rx="6" fill="#2f7d4f"/>
  <text x="537" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">active = true</text>

  <!-- Rejected (final: double border) -->
  <rect x="395" y="188" width="295" height="96" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <rect x="401" y="194" width="283" height="84" rx="10" fill="none" stroke="#c0392b" stroke-width="1.5" stroke-dasharray="5 3"/>
  <text x="542" y="224" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Rejected(by, reason)</text>
  <text x="542" y="250" text-anchor="middle" font-size="16" fill="#555">active = false · FINAL</text>
  <text x="542" y="272" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">no outgoing transitions</text>

  <!-- Cancelled (final: double border) -->
  <rect x="820" y="92" width="270" height="102" rx="14" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
  <rect x="826" y="98" width="258" height="90" rx="10" fill="none" stroke="#b85a2b" stroke-width="1.5" stroke-dasharray="5 3"/>
  <text x="955" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Cancelled(at)</text>
  <text x="955" y="154" text-anchor="middle" font-size="16" fill="#555">active = false · FINAL</text>
  <text x="955" y="177" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">slot freed for rebooking</text>

  <!-- Transitions -->
  <line x1="235" y1="116" x2="399" y2="62" stroke="#2f7d4f" stroke-width="3" marker-end="url(#smG)"/>
  <text x="305" y="75" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">approve</text>

  <line x1="235" y1="170" x2="390" y2="232" stroke="#c0392b" stroke-width="3" marker-end="url(#smR)"/>
  <text x="302" y="220" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">reject</text>

  <line x1="235" y1="145" x2="814" y2="145" stroke="#b85a2b" stroke-width="3" marker-end="url(#smA)"/>
  <text x="542" y="137" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">cancel(at)</text>

  <line x1="670" y1="62" x2="815" y2="118" stroke="#b85a2b" stroke-width="3" marker-end="url(#smA)"/>
  <text x="762" y="77" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">cancel(at)</text>
</svg>`;

/* SVG 3: Hình học khoảng thời gian half-open [start, end) cho TimeSlot.overlaps. */
const overlapSvg = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <!-- Panel 1: Overlap -->
  <rect x="4" y="6" width="348" height="232" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="178" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1. Overlapping → true</text>
  <rect x="120" y="54" width="80" height="100" rx="4" fill="#c0392b" opacity=".16" stroke="#c0392b" stroke-width="2" stroke-dasharray="4 3"/>
  <rect x="40" y="62" width="160" height="36" rx="6" fill="#336791"/>
  <text x="120" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">A: 08:00 – 10:00</text>
  <rect x="120" y="110" width="160" height="36" rx="6" fill="#e08a1e"/>
  <text x="200" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">B: 09:00 – 11:00</text>
  <text x="178" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">08 &lt; 11 &amp;&amp; 09 &lt; 10</text>
  <text x="178" y="214" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">both true → CONFLICT</text>

  <!-- Panel 2: Touching -->
  <rect x="381" y="6" width="348" height="232" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">2. Touching → false</text>
  <rect x="408" y="62" width="147" height="36" rx="6" fill="#336791"/>
  <text x="481" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">A: 08:00–10:00</text>
  <rect x="555" y="110" width="147" height="36" rx="6" fill="#2f7d4f"/>
  <text x="628" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">B: 10:00–12:00</text>
  <line x1="555" y1="54" x2="555" y2="154" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="5 3"/>
  <text x="555" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">08 &lt; 12 &amp;&amp; 10 &lt; 10</text>
  <text x="555" y="214" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">10 &lt; 10 is false → ALLOWED</text>

  <!-- Panel 3: Separate -->
  <rect x="758" y="6" width="348" height="232" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="932" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">3. Separate → false</text>
  <rect x="782" y="62" width="128" height="36" rx="6" fill="#336791"/>
  <text x="846" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">A: 08–10</text>
  <rect x="960" y="110" width="122" height="36" rx="6" fill="#e08a1e"/>
  <text x="1021" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">B: 13–14</text>
  <text x="932" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">08 &lt; 14 &amp;&amp; 13 &lt; 10</text>
  <text x="932" y="214" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">13 &lt; 10 is false → ALLOWED</text>
</svg>`;

/* SVG 4: Lưới an toàn trình biên dịch khi thêm NoShow vào permits. */
const noShowSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs>
    <marker id="nsR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="8" y="20" width="355" height="165" rx="14" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
  <text x="185" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">sealed BookingStatus</text>
  <text x="185" y="78" text-anchor="middle" font-size="16" fill="#555">Pending · Approved</text>
  <text x="185" y="100" text-anchor="middle" font-size="16" fill="#555">Rejected · Cancelled</text>
  <rect x="65" y="118" width="240" height="46" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="185" y="147" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">+ record NoShow()</text>

  <line x1="363" y1="74" x2="508" y2="34" stroke="#c0392b" stroke-width="3" marker-end="url(#nsR)"/>
  <line x1="363" y1="102" x2="508" y2="102" stroke="#c0392b" stroke-width="3" marker-end="url(#nsR)"/>
  <line x1="363" y1="130" x2="508" y2="170" stroke="#c0392b" stroke-width="3" marker-end="url(#nsR)"/>
  <rect x="380" y="84" width="96" height="34" rx="7" fill="#c0392b"/>
  <text x="428" y="107" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">3 errors</text>

  <rect x="515" y="8" width="586" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="534" y="41" font-size="18" font-weight="800" fill="#a52a1d">1. Booking.active()</text>
  <text x="748" y="41" font-size="17" fill="#404040">→ Is a no-show active? (false)</text>

  <rect x="515" y="75" width="586" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="534" y="108" font-size="18" font-weight="800" fill="#a52a1d">2. transition()</text>
  <text x="748" y="108" font-size="17" fill="#404040">→ Only Approved → NoShow</text>

  <rect x="515" y="142" width="586" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="534" y="175" font-size="18" font-weight="800" fill="#a52a1d">3. countByStatus()</text>
  <text x="748" y="175" font-size="17" fill="#404040">→ Map NoShow → "NO_SHOW"</text>
</svg>`;

/* SVG 5: Đối tượng bất biến trong server đa luồng (Q5). */
const immutSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs>
    <marker id="imG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="imO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/>
    </marker>
  </defs>
  <rect x="10" y="12" width="215" height="46" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="41" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Request Thread 1</text>
  <rect x="10" y="76" width="215" height="46" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="105" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Request Thread 2</text>
  <rect x="10" y="140" width="215" height="46" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="169" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Request Thread 3</text>

  <line x1="225" y1="35" x2="352" y2="78" stroke="#2f7d4f" stroke-width="3" marker-end="url(#imG)"/>
  <line x1="225" y1="99" x2="352" y2="99" stroke="#2f7d4f" stroke-width="3" marker-end="url(#imG)"/>
  <line x1="225" y1="163" x2="352" y2="120" stroke="#2f7d4f" stroke-width="3" marker-end="url(#imG)"/>
  <text x="286" y="45" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">no locks</text>

  <rect x="360" y="28" width="315" height="142" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="517" y="64" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Booking #1 (Pending)</text>
  <text x="517" y="96" text-anchor="middle" font-size="17" fill="#333">final fields · safely published</text>
  <text x="517" y="124" text-anchor="middle" font-size="17" fill="#555">safe map key &amp; cache value</text>
  <text x="517" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">never mutated in place</text>

  <line x1="675" y1="99" x2="778" y2="99" stroke="#e08a1e" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#imO)"/>
  <text x="726" y="86" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">with(…)</text>

  <rect x="786" y="28" width="314" height="142" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="943" y="64" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">New Booking #1</text>
  <text x="943" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#333">status = Approved</text>
  <text x="943" y="126" text-anchor="middle" font-size="17" fill="#555">old readers still see consistent</text>
  <text x="943" y="150" text-anchor="middle" font-size="17" fill="#555">snapshot — zero torn reads</text>
</svg>`;

/* SVG 6: Bằng chứng cụ thể từ Chương 1 cho 3 câu phỏng vấn Q1–Q3. */
const interviewProofSvg = () => `<svg viewBox="0 0 1110 116" width="1110" height="116" font-family="Arial">
  <!-- Panel 1: == vs equals -->
  <rect x="2" y="4" width="356" height="108" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="180" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Lesson 1.1 proof (record Lab)</text>
  <text x="20" y="64" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace" style="white-space:pre">a == b      → false (2 refs)</text>
  <text x="20" y="92" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace" style="white-space:pre">a.equals(b) → true  (value)</text>

  <!-- Panel 2: HashMap numbers -->
  <rect x="377" y="4" width="356" height="108" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Lesson 1.5 numbers (HashMap)</text>
  <text x="395" y="64" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">resize &gt; 0.75 · treeify &gt; 8</text>
  <text x="395" y="92" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">bad hashCode → Set duplicates</text>

  <!-- Panel 3: Spring @Transactional -->
  <rect x="752" y="4" width="356" height="108" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="930" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Spring rule (@Transactional)</text>
  <text x="770" y="64" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace" style="white-space:pre">unchecked → auto rollback ✓</text>
  <text x="770" y="92" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace" style="white-space:pre">checked   → commits by default</text>
</svg>`;

/* Biểu tượng SVG nét mảnh 24×24 dùng cho icards. */
const icBuilding = iconSvg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1m4 0h1M9 11h1m4 0h1M9 15h6"/>', '#336791');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');
const icShield = iconSvg('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icAlert = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 9v5m0 3h.01"/>', '#c0392b');
const icEq = iconSvg('<path d="M5 9h14M5 15h14"/>', '#336791');
const icHash = iconSvg('<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>', '#e08a1e');
const icBolt = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 1 — Modern Java (1)', bai: '1.6' }, [
  /* 1 — Bìa */
  {
    cover: true,
    t: 'Chapter 1 lab:<br>model LabFlow in modern Java<br>+ interview questions',
    sub: 'Records, sealed state machine, exhaustive switches, collections<br>and 5 real backend interview questions.',
  },

  /* 2 — Mục tiêu bài học (hub SVG) */
  {
    t: 'Putting all of Chapter 1 into one program',
    body: `${hub(['LabFlow', 'Core'], [
      { t: 'Records + Validation', s: 'Lab, TimeSlot, Booking', mau: '#336791' },
      { t: 'Sealed State Machine', s: '4 BookingStatus states', mau: '#2f7d4f' },
      { t: 'Exhaustive Switches', s: 'no default — compiler checks', mau: '#b85a2b' },
      { t: 'Business Exceptions', s: 'unchecked · maps to HTTP 409', mau: '#c0392b' },
      { t: 'Right Collections', s: 'HashMap · Linked · TreeMap', mau: '#336791' },
    ], { h: 392, bw: 300, fs: 20 })}
${box('Goal of this lab', 'Build the in-memory core of <b>LabFlow</b> in <b>one Java 21 file</b> — no Spring, no database yet. These are the exact rules our Spring Boot API enforces later, and the same problem as <b>Node.js Project 1</b>.', 'lam')}`,
  },

  /* 3 — Ví dụ đời thường trước (SVG bảng lịch đặt phòng) */
  {
    t: 'Everyday example first: the lab booking board',
    body: `${bookingBoard()}
${two(
      box('What the domain forbids', 'Two active bookings in the <b>same room</b> cannot overlap; one student can hold at most <b>2 active bookings per day</b>.', 'do2'),
      box('What the domain allows', 'Back-to-back slots (<b>08–10</b> and <b>10–12</b>) touch without overlapping; a <b>cancelled</b> slot becomes bookable again.', 'xanh'),
    )}`,
  },

  /* 4 — Đặc tả LabFlow (icards + box) */
  {
    t: 'The LabFlow specification',
    body: `${icards([
      [icBuilding, 'Lab', 'Has <b>id, name, building</b> and <b>capacity &gt; 0</b>. Compact constructor rejects null name or capacity ≤ 0.'],
      [icClock, 'TimeSlot', '<b>date, start, end</b> with <code class="i">start &lt; end</code> inside <b>07:00–21:00</b>. Touching slots (10:00) do not overlap.'],
      [icShield, 'Booking rules', 'No overlapping <b>active</b> (Pending/Approved) slots per lab; max <b>2 active/student/day</b>; cancelled frees the slot.'],
      [icAlert, 'Three error types', '<code class="i">NotFoundException</code> (unknown lab/booking), <code class="i">BookingConflictException</code> (later <b>HTTP 409</b>), <code class="i">IllegalStateException</code> (bad transition).'],
    ], 2, { fs: 20 })}
${box('Why model rules in plain Java first?', 'Clean domain rules do not depend on HTTP or SQL. Once verified in 11 unit checks here, wrapping them in Spring controllers and PostgreSQL later is straightforward.', 'lam')}`,
  },

  /* 5 — Máy trạng thái sealed (SVG sơ đồ trạng thái) */
  {
    t: 'Booking lifecycle: a sealed state machine',
    body: `${stateMachine()}
${two(
      box('Why sealed records beat an enum', 'Each state carries <b>only its own data</b>: <code class="i">Approved(by)</code>, <code class="i">Rejected(by, reason)</code>, <code class="i">Cancelled(at)</code> — impossible to leave <code class="i">reason</code> null on a rejection.', 'xanh'),
      box('Immutable transitions', 'A <code class="i">Booking</code> is a record. Transitioning creates a <b>new record</b> via <code class="i">cur.with(next)</code> and stores it — never mutating fields in place.', 'lam'),
    )}`,
  },

  /* 6 — Starter model (mã Java ≤ 14 dòng) */
  {
    t: 'Starter model: records, sealed states & exceptions',
    body: `${java(`record Lab(long id, String name, String building, int capacity) {
    Lab { Objects.requireNonNull(name, "name");
          if (capacity <= 0) throw new IllegalArgumentException("capacity must be > 0"); }
}
record TimeSlot(LocalDate date, LocalTime start, LocalTime end) {
    static final LocalTime OPEN = LocalTime.of(7, 0), CLOSE = LocalTime.of(21, 0);
    TimeSlot { /* validate start < end and inside 07:00–21:00 */ }
    boolean overlaps(TimeSlot o) { throw new UnsupportedOperationException("TODO overlaps"); }
}
sealed interface BookingStatus permits Pending, Approved, Rejected, Cancelled {}
record Booking(long id, long labId, String studentId, TimeSlot slot, BookingStatus status) {
    Booking with(BookingStatus s) { return new Booking(id, labId, studentId, slot, s); }
}`, { sm: true, hl: [2, 8, 10, 12] })}
${two(
      box('Compact constructors', 'Both <code class="i">Lab</code> and <code class="i">TimeSlot</code> validate invariants on creation — an invalid lab or 20:00–22:00 slot can never exist in memory.', 'xanh'),
      box('Unchecked business exceptions', '<code class="i">BookingConflictException</code> and <code class="i">NotFoundException</code> extend <code class="i">RuntimeException</code> with clear messages naming the lab or id.', 'lam'),
    )}`,
  },

  /* 7 — Starter BookingService + chạy thật JEP 330 */
  {
    t: 'Starter service & single-file runner (JEP 330)',
    body: `${runJava(`static final class BookingService {
    private final Map<Long, Lab> labs = new HashMap<>();
    private final Map<Long, Booking> bookings = new LinkedHashMap<>(); // creation order
    private long nextId = 1;
    Booking book(long labId, String studentId, TimeSlot slot) { /* TODO book */ }
    private Booking transition(long id, BookingStatus next)   { /* TODO transition */ }
    Map<String, Long> countByStatus()                         { return Map.of(); /* TODO */ }
}`, `$ java LabFlowStarter.java
PASS 1 record equals theo giá trị
PASS 2 capacity 0 bị chặn
PASS 3 khung giờ ngoài 07–21 bị chặn
FAIL 4 đặt được — java.lang.UnsupportedOperationException: TODO book
…
FAIL 9 duyệt rồi huỷ được, huỷ rồi không duyệt lại — …TODO transition
…
3 pass, 8 fail`, { sm: true, hl: [3, 5, 6, 7], hlOut: [1, 5, 9] })}
${box('JEP 330: zero build-tool ceremony', 'Run <code class="i">java LabFlowStarter.java</code> directly on Java 21 — the launcher compiles and runs in memory, no Maven or Gradle needed. Checks 1–3 pass immediately; your job is turning <b>8 fail</b> into <b>0 fail</b>.', 'lam')}`,
  },

  /* 8 — 5 nhiệm vụ & thang điểm 10 (steps + bang) */
  {
    t: 'Your 5 tasks & 10-point grading rubric',
    body: `${two(
      cot(
        '<div style="font-weight:800;color:#245077;font-size:21px">Tasks in LabFlowStarter.java</div>',
        steps([
          'Implement <code class="i">TimeSlot.overlaps</code> (touching ≠ overlap).',
          'Implement <code class="i">book</code>: lab exists, no active overlap, max 2/student/day, store <code class="i">Pending</code>.',
          'Implement <code class="i">transition</code>: switch on current status with <b>no default</b>.',
          'Implement <code class="i">countByStatus</code> returning a sorted map.',
          '<b>Break it on purpose:</b> add <code class="i">NoShow</code> to <code class="i">permits</code>, rebuild, and note every compiler error.',
        ]),
      ),
      cot(
        bang(['Criterion', 'Pts', 'What earns full marks'], [
          ['Tests', '<b>3</b>', 'All 11 checks pass (−1 per failing group)'],
          ['Exhaustive', '<b>2</b>', 'No <code class="i">default</code>; adding NoShow breaks build'],
          ['Immutable', '<b>2</b>', 'Records + <code class="i">with(...)</code>, never mutate'],
          ['Exceptions', '<b>2</b>', 'Unchecked, specific, naming lab/id/student'],
          ['Collections', '<b>1</b>', 'Justified maps (LinkedHashMap, TreeMap)'],
        ], { co: 18, crit: true, cap: 'Rubric (10 points total)' }),
        box('Done when', '<code class="i">11 pass, 0 fail</code> + short comment answering Step 5.', 'xanh'),
      ),
      'r46',
    )}`,
  },

  /* 9 — Lời giải 1: TimeSlot.overlaps (SVG + mã) */
  {
    t: 'Solution 1: TimeSlot.overlaps',
    body: `${overlapSvg()}
${java(`boolean overlaps(TimeSlot o) {
    return date.equals(o.date) && start.isBefore(o.end) && o.start.isBefore(end);
}`, { hl: [2] })}
${box('Why strict isBefore() works for every case', 'Slots are half-open intervals <code class="i">[start, end)</code>. Two ranges overlap if and only if each starts <b>strictly before</b> the other ends on the same <code class="i">date</code> — so 08:00–10:00 and 10:00–12:00 cleanly return <b>false</b>.', 'xanh')}`,
  },

  /* 10 — Lời giải 2: BookingService.book (flow SVG + mã) */
  {
    t: 'Solution 2: BookingService.book()',
    body: `${flow([
      { t: '1. Lab exists?', s: 'missing → NotFound', mau: '#336791' },
      { t: '2. Lab overlap?', s: 'active → Conflict', mau: '#c0392b' },
      { t: '3. Day quota?', s: 'count ≥ 2 → Conflict', mau: '#e08a1e' },
      { t: '4. Save Pending', s: 'nextId++ · LinkedHashMap', mau: '#2f7d4f' },
    ], { h: 104, fs: 21 })}
${java(`Booking book(long labId, String studentId, TimeSlot slot) {
    if (!labs.containsKey(labId)) throw new NotFoundException("Lab", labId);
    for (Booking b : bookings.values())
        if (b.labId() == labId && b.active() && b.slot().overlaps(slot))
            throw new BookingConflictException(
                "Lab " + labId + " already booked " + b.slot().start() + "–" + b.slot().end());
    long sameDay = bookings.values().stream().filter(b -> b.studentId().equals(studentId)
            && b.active() && b.slot().date().equals(slot.date())).count();
    if (sameDay >= 2) throw new BookingConflictException(
            "Student " + studentId + " already has 2 bookings on " + slot.date());
    var b = new Booking(nextId++, labId, studentId, slot, new Pending());
    bookings.put(b.id(), b); return b;
}`, { sm: true, hl: [2, 4, 9, 11] })}
${box('Notice b.active() in both checks', 'Ignoring <code class="i">Rejected</code> and <code class="i">Cancelled</code> bookings automatically frees the room <i>and</i> the student’s daily quota.', 'lam')}`,
  },

  /* 11 — Lời giải 3: transition() & countByStatus() */
  {
    t: 'Solution 3: transition() & countByStatus()',
    body: `${two(
      java(`private Booking transition(long id, BookingStatus next) {
  var cur = Optional.ofNullable(bookings.get(id))
    .orElseThrow(() -> new NotFoundException("Booking", id));
  boolean ok = switch (cur.status()) {
    case Pending p  -> true;
    case Approved a -> next instanceof Cancelled;
    case Rejected r -> false; case Cancelled c -> false;
  };
  if (!ok) throw new IllegalStateException(
    cur.status().getClass().getSimpleName() + " -> "
    + next.getClass().getSimpleName() + " not allowed");
  var updated = cur.with(next);
  bookings.put(id, updated); return updated;
}`, { sm: true, hl: [4, 6, 12] }),
      java(`Map<String, Long> countByStatus() {
  var out = new TreeMap<String, Long>();
  for (Booking b : bookings.values()) {
    String k = switch (b.status()) {
      case Pending p   -> "PENDING";
      case Approved a  -> "APPROVED";
      case Rejected r  -> "REJECTED";
      case Cancelled c -> "CANCELLED";
    };
    out.merge(k, 1L, Long::sum);
  }
  return out;
}`, { sm: true, hl: [2, 4, 10] }),
      'r64',
    )}
${two(
      box('Exhaustive switch — no default', 'Both switches cover all 4 <code class="i">BookingStatus</code> records with zero <code class="i">default</code> branch, turning future changes into compile-time checks.', 'xanh'),
      box('Intentional map choices', '<code class="i">LinkedHashMap</code> preserves booking creation order; <code class="i">TreeMap</code> + <code class="i">merge(k, 1L, Long::sum)</code> yields alphabetically sorted counts.', 'lam'),
    )}`,
  },

  /* 12 — Output thật: 11 pass, 0 fail */
  {
    t: 'Reference solution run: 11 pass, 0 fail',
    body: `${term(`$ java LabFlow.java
PASS 1 record equals theo giá trị
PASS 2 capacity 0 bị chặn
PASS 3 khung giờ ngoài 07–21 bị chặn
PASS 4 đặt được
PASS 5 trùng giờ cùng phòng ⇒ 409
PASS 6 sát giờ (10:00) không tính là trùng
PASS 7 phòng khác cùng giờ được
PASS 8 sinh viên tối đa 2 lượt/ngày
PASS 9 duyệt rồi huỷ được, huỷ rồi không duyệt lại
PASS 10 huỷ xong thì giờ đó đặt lại được
PASS 11 phòng không tồn tại ⇒ NotFound
{CANCELLED=1, PENDING=4}
11 pass, 0 fail`, { sm: true, hl: [13, 14] })}
${two(
      box('What {CANCELLED=1, PENDING=4} proves', 'Booking #1 was approved then cancelled (<b>1</b>); four others remain pending (<b>4</b>); <code class="i">TreeMap</code> keeps keys sorted alphabetically.', 'xanh'),
      box('Verified on Java 21.0.12.1', 'Every rule — value equality, invariants, 409 conflict, touching slots, daily quota, rebooking after cancel, and 404 — passes in milliseconds.', 'lam'),
    )}`,
  },

  /* 13 — Bước 5: cố tình phá bằng NoShow (SVG + output javac thật) */
  {
    t: 'Break it on purpose: adding NoShow',
    body: `${noShowSvg()}
${term(`$ javac LabFlowNoShow.java        # solution + "record NoShow() implements BookingStatus {}" in permits
LabFlowNoShow.java:64: error: the switch expression does not cover all possible input values
LabFlowNoShow.java:78: error: the switch expression does not cover all possible input values
LabFlowNoShow.java:28: error: the switch expression does not cover all possible input values
3 errors`, { sm: true, hl: [2, 3, 4, 5] })}
${box('Why this is gold in real teams', 'Had you written <code class="i">default -> false</code>, this would have compiled silently and hidden a bug in production. Without <code class="i">default</code>, the compiler hands you the exact 3-item checklist.', 'xanh')}`,
  },

  /* 14 — Bẫy hay gặp (vsd) */
  {
    t: 'Common lab pitfalls: wrong vs right',
    body: `${vsd(
      `<ul style="font-size:20px;gap:10px">
        <li><b>Adding <code class="i">default -> false</code></b> in <code class="i">switch</code> — silences compiler errors when <code class="i">NoShow</code> is added later.</li>
        <li><b>Using <code class="i">!start.isAfter(o.end)</code></b> — treats touching slots (08–10 &amp; 10–12) as a false conflict.</li>
        <li><b>Forgetting <code class="i">b.active()</code></b> — cancelled or rejected bookings still block the room and student quota.</li>
        <li><b>Mutating a class field</b> (<code class="i">b.setStatus(...)</code>) — breaks immutability and thread safety.</li>
      </ul>`,
      `<ul style="font-size:20px;gap:10px">
        <li><b>List every permitted record</b> in <code class="i">switch</code> — let <code class="i">javac</code> enforce exhaustiveness.</li>
        <li><b>Use strict <code class="i">isBefore()</code></b> on half-open <code class="i">[start, end)</code> intervals.</li>
        <li><b>Filter with <code class="i">b.active()</code></b> in both overlap and per-day quota checks.</li>
        <li><b>Return <code class="i">cur.with(next)</code></b> and store the new immutable record in the map.</li>
      </ul>`,
    )}
${box('Remember for the rubric', 'Exhaustive switches (2 pts) and immutability (2 pts) are <b>40% of your lab score</b> — and the #1 difference between legacy Java and modern Java 21.', 'lam')}`,
  },

  /* 15 — Tình huống đi làm & mở rộng (layers SVG) */
  {
    t: 'Design notes: from in-memory lab to production',
    body: `${layers([
      { t: '1. Ch 1: In-memory scan', s: 'O(n) over LinkedHashMap', ben: 'Simple & clear — great for the lab', mau: '#336791' },
      { t: '2. Scale in-memory', s: 'Map&lt;Long, TreeMap&lt;…&gt;&gt;', ben: 'O(log n) per lab for 1,000s of slots (1.5)', mau: '#e08a1e' },
      { t: '3. Ch 7: PostgreSQL', s: 'EXCLUSION constraint', ben: 'Atomic under concurrent requests', mau: '#2f7d4f' },
    ], { bh: 76, gap: 36, fs: 21, mui: ['faster lookup in one JVM', 'only version safe under concurrent HTTP traffic'] })}
${two(
      box('The concurrency trap (Ch 7)', 'In memory, two HTTP requests arriving at the <b>exact same millisecond</b> can both pass the overlap check and double-book the room. A PostgreSQL exclusion constraint enforces it atomically.', 'do2'),
      box('More design notes', 'The per-day count uses a <b>stream</b> (Ch 2) — a plain loop is equally fine. <code class="i">transition()</code> checks state only; checking <b>who</b> may approve comes in <b>Chapter 9</b> (security).', 'lam'),
    )}`,
  },

  /* 16 — So sánh Java 21 vs TypeScript (Node.js Project 1) */
  {
    t: 'Compare with the Node.js course (TypeScript)',
    body: `${bang(['Dimension', 'Java 21 (this lab)', 'TypeScript (Node.js Project 1)'], [
      ['State model', '<b>Sealed interface + records</b> (<code class="i">permits</code>)', 'Union of object types with a <code class="i">kind</code> field'],
      ['Exhaustiveness', '<b>Built into <code class="i">javac</code></b> — switch without <code class="i">default</code>', 'Manual <code class="i">never</code> helper check in <code class="i">default</code>'],
      ['Date &amp; time', 'Separate <code class="i">LocalDate</code> / <code class="i">LocalTime</code> / <code class="i">Instant</code>', '<code class="i">Date</code> object — timezone bugs are easier to write'],
      ['Errors', '<b>Checked vs unchecked</b> (<code class="i">RuntimeException</code>)', 'Thrown <code class="i">Error</code> subclasses — no checked/unchecked split'],
    ], { co: 20, crit: true })}
${box('Full-stack interview edge', 'Companies hiring for <b>“Node + Spring”</b> love asking you to compare these trade-offs. Being able to contrast sealed records vs discriminated unions and <code class="i">java.time</code> vs JS <code class="i">Date</code> immediately sets you apart.', 'xanh')}`,
  },

  /* 17 — Câu hỏi phỏng vấn (1/2): Q1, Q2, Q3 (icards + SVG bằng chứng) */
  {
    t: 'Interview questions (1/2): ==, HashMap, exceptions',
    body: `${icards([
      [icEq, '1. == vs equals & records', '<b>==</b> compares references; <b>equals</b> compares logical value. A <code class="i">record</code> auto-generates <code class="i">equals</code> &amp; <code class="i">hashCode</code> from all components so matching data is equal.'],
      [icHash, '2. HashMap & contract', 'Buckets, spread hash, <code class="i">equals</code> inside bucket, resize at load factor <b>0.75</b>, treeify after <b>8</b>. Equal objects <b>must</b> share a hash code — otherwise <code class="i">HashSet</code> keeps duplicates.'],
      [icBolt, '3. Checked vs unchecked', 'In Spring services, use <b>unchecked</b> business exceptions mapped centrally to HTTP. Key fact interviewers listen for: <code class="i">@Transactional</code> rolls back <b>only on unchecked</b> by default.'],
    ], 3, { fs: 18 })}
${interviewProofSvg()}
${box('How to structure your answer', 'Give the <b>1-sentence definition</b> → name the <b>concrete mechanism or number</b> (0.75, 8, <code class="i">@Transactional</code>) → tie it to a <b>real bug</b> you saw in Chapter 1.', 'lam')}`,
  },

  /* 18 — Câu hỏi phỏng vấn (2/2): Q4 & Q5 + SVG bất biến đa luồng */
  {
    t: 'Interview questions (2/2): sealed types & immutability',
    body: `${two(
      box('4. Sealed classes + pattern matching vs enum / hierarchy', '<ul style="margin:6px 0 0;font-size:19px"><li><b>Different data per state</b> (unlike an enum’s uniform fields)</li><li><b>Closed set</b> the compiler verifies (unlike an open class hierarchy)</li><li>Adding <code class="i">NoShow</code> broke the build at the exact <b>3 switches</b> to update</li></ul>', 'lam'),
      box('5. Why immutability matters in a multi-threaded server', '<ul style="margin:6px 0 0;font-size:19px"><li>Shared across request threads <b>without locks</b></li><li><code class="i">final</code> fields are <b>safely published</b> by the JVM</li><li>Safe as <b>map keys</b> and <b>cache values</b> (hash never mutates)</li></ul>', 'xanh'),
    )}
${immutSvg()}`,
  },

  /* 19 — Tự kiểm 3 câu + đáp án */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
  <li>Why does <code class="i">TimeSlot.overlaps</code> use <code class="i">isBefore</code> instead of <code class="i">!isAfter</code>?</li>
  <li>What happens if you add a <code class="i">default</code> branch to <code class="i">switch (status)</code> and later add <code class="i">NoShow</code>?</li>
  <li>Why is an in-memory <code class="i">LinkedHashMap</code> check not enough for a multi-request production server?</li>
</ol>
${box('Answers', '1) Touching slots like 08:00–10:00 and 10:00–12:00 must return <b>false</b>; <code class="i">!isAfter</code> would falsely flag them as overlapping. 2) The code compiles silently, hiding missing <code class="i">NoShow</code> handling at runtime instead of failing at compile time. 3) Two concurrent requests can both pass the check before either writes — PostgreSQL’s exclusion constraint (Ch 7) makes the check atomic.', 'xanh')}`,
  },

  /* 20 — Checklist chương 1 & tóm tắt */
  {
    t: 'Chapter 1 checklist & what comes next',
    body: `${steps([
      'Write a <b>record</b> with a compact constructor — and explain why it is <b>not</b> a JPA entity.',
      'Model states with <b>sealed records</b> and switch over them <b>without <code class="i">default</code></b>.',
      'Read generic signatures (<code class="i">? extends</code>, <code class="i">? super</code>) and pass lambdas / method references.',
      'Design <b>unchecked business exceptions</b> that keep their cause, and read stack traces from the last <code class="i" style="white-space:nowrap">Caused by</code>.',
      'Choose <b>List / Set / Map</b> implementations and explain <b>HashMap</b> internals and <b>HashDoS</b>.',
    ])}
${two(
      box('Sources & environment', '<b>JEP 330</b> single-file launcher (<code class="i">openjdk.org/jeps/330</code>). All outputs verified on <b>Java 21.0.12.1 (Temurin)</b> in <code class="i">lab/c1/lab1</code>.', 'lam'),
      box('Next up: Chapter 2', '<b>Modern Java (2)</b>: Streams, <code class="i">Optional</code>, collectors, and functional pipelines — replacing loops cleanly.', 'xanh'),
    )}`,
  },
]);
