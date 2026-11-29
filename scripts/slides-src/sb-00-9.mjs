/**
 * sb-00-9 — Spring Boot · Section 0 · Lesson 0.9 "Start here (2/2) — Boilerplate without Spring, and how to study this course"
 * Nguồn: ngu-canh/bai-web.html (Spring Boot course on cuongthai.com). Mọi mã và output đều lấy từ chạy thật trong bài web.
 */
import { lamDeck, java, term, bang, two, box, cards, icards, iconSvg, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-00-9',
  code: 'SB 0.9',
  title: 'Boilerplate without Spring & how to study',
  sub: 'Real incidents, a 58-line endpoint attacked, and a study plan that sticks',
};

/* SVG 1: Vì sao luật framework tồn tại (ẩn dụ rào chắn). */
const guardrails = () => `<svg viewBox="0 0 1110 260" width="1110" height="260" font-family="Arial">
  <defs><marker id="sb-m1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="0" y="6" width="346" height="138" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="173" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b0281a">One unowned update</text>
  <text x="173" y="70" text-anchor="middle" font-size="17" fill="#404040">“We’ll upgrade later” or</text>
  <text x="173" y="96" text-anchor="middle" font-size="17" fill="#404040">a hidden transitive jar</text>
  <text x="173" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Equifax · Log4Shell</text>

  <rect x="382" y="6" width="346" height="138" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">One convenient shortcut</text>
  <text x="555" y="70" text-anchor="middle" font-size="17" fill="#404040">Auto-bind every property or</text>
  <text x="555" y="96" text-anchor="middle" font-size="17" fill="#404040">include=* to “make it work”</text>
  <text x="555" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Spring4Shell · Actuator</text>

  <rect x="764" y="6" width="346" height="138" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="937" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">One glued SQL string</text>
  <text x="937" y="70" text-anchor="middle" font-size="17" fill="#404040">Concatenate user input +</text>
  <text x="937" y="96" text-anchor="middle" font-size="17" fill="#404040">send e.getMessage() back</text>
  <text x="937" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">PlainLabServer · SWP391</text>

  <line x1="173" y1="146" x2="173" y2="184" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sb-m1)"/>
  <line x1="555" y1="146" x2="555" y2="184" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sb-m1)"/>
  <line x1="937" y1="146" x2="937" y2="184" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sb-m1)"/>

  <rect x="0" y="188" width="1110" height="66" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="555" y="218" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Spring Boot’s rules are guardrails — every one was paid for by a real outage</text>
  <text x="555" y="243" text-anchor="middle" font-size="17" fill="#404040">A good framework makes the safe path the shortest path to write.</text>
</svg>`;

/* SVG 2: Giải phẫu hai sự cố Equifax (2017) & Spring4Shell (2022). */
const incidents12 = () => `<svg viewBox="0 0 1110 302" width="1110" height="302" font-family="Arial">
  <defs>
    <marker id="sb-m2r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="sb-m2o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="0" y="4" width="540" height="294" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="0" y="4" width="540" height="46" rx="14" fill="#c0392b"/>
  <rect x="0" y="34" width="540" height="16" fill="#c0392b"/>
  <text x="270" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">1 · Equifax (2017) — CVE-2017-5638</text>
  <text x="270" y="76" text-anchor="middle" font-size="17" fill="#555">Apache Struts · crafted Content-Type header → RCE</text>

  <rect x="18" y="94" width="154" height="86" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="95" y="121" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">7 Mar 2017</text>
  <text x="95" y="146" text-anchor="middle" font-size="16" fill="#404040">Patch released</text>
  <text x="95" y="168" text-anchor="middle" font-size="16" fill="#666">by Struts team</text>
  <line x1="174" y1="137" x2="191" y2="137" stroke="#c0392b" stroke-width="2.5" marker-end="url(#sb-m2r)"/>

  <rect x="193" y="94" width="154" height="86" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="270" y="121" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">May – 29 Jul</text>
  <text x="270" y="146" text-anchor="middle" font-size="16" fill="#404040">Dispute portal</text>
  <text x="270" y="168" text-anchor="middle" font-size="16" fill="#666">left unpatched</text>
  <line x1="349" y1="137" x2="366" y2="137" stroke="#c0392b" stroke-width="2.5" marker-end="url(#sb-m2r)"/>

  <rect x="368" y="94" width="154" height="86" rx="9" fill="#c0392b"/>
  <text x="445" y="121" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">147M people</text>
  <text x="445" y="146" text-anchor="middle" font-size="16" fill="#ffe6e3">Names, SSNs</text>
  <text x="445" y="168" text-anchor="middle" font-size="16" fill="#ffe6e3">≤ $700M deal</text>

  <text x="270" y="218" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">Decision: “we’ll upgrade the framework later”</text>
  <text x="270" y="247" text-anchor="middle" font-size="17" fill="#404040">Boot parent manages hundreds of tested versions</text>
  <text x="270" y="274" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">→ 1 line in pom.xml (+ update PR bot in Ch. 17)</text>

  <rect x="570" y="4" width="540" height="294" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="570" y="4" width="540" height="46" rx="14" fill="#b85a2b"/>
  <rect x="570" y="34" width="540" height="16" fill="#b85a2b"/>
  <text x="840" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">2 · Spring4Shell (2022) — CVE-2022-22965</text>
  <text x="840" y="76" text-anchor="middle" font-size="17" fill="#555">Severity 9.8/10 · Spring MVC auto data binding</text>

  <rect x="588" y="94" width="154" height="86" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="665" y="120" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Query param</text>
  <text x="665" y="145" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">class.module</text>
  <text x="665" y="168" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">.classLoader</text>
  <line x1="744" y1="137" x2="761" y2="137" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#sb-m2o)"/>

  <rect x="763" y="94" width="154" height="86" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="840" y="120" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Walks object</text>
  <text x="840" y="146" text-anchor="middle" font-size="16" fill="#404040">Rewrites Tomcat</text>
  <text x="840" y="168" text-anchor="middle" font-size="16" fill="#666">access-log cfg</text>
  <line x1="919" y1="137" x2="936" y2="137" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#sb-m2o)"/>

  <rect x="938" y="94" width="154" height="86" rx="9" fill="#b85a2b"/>
  <text x="1015" y="121" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">JSP web shell</text>
  <text x="1015" y="146" text-anchor="middle" font-size="16" fill="#fff3e6">written to disk</text>
  <text x="1015" y="168" text-anchor="middle" font-size="16" fill="#fff3e6">→ remote code</text>

  <text x="840" y="218" text-anchor="middle" font-size="17" font-weight="800" fill="#262626">Needed: Spring MVC + JDK 9+ + .war on Tomcat</text>
  <text x="840" y="247" text-anchor="middle" font-size="17" fill="#404040">Fixed in days: Spring 5.3.18 / Boot 2.6.6</text>
  <text x="840" y="274" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">→ Bind JSON into small record DTOs (Ch. 4 &amp; 10)</text>
</svg>`;

/* SVG 3: Chuỗi tấn công Log4Shell vs mặc định Logback của Spring Boot. */
const log4shellSvg = () => `<svg viewBox="0 0 1110 162" width="1110" height="162" font-family="Arial">
  <defs><marker id="sb-m3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="0" y="6" width="242" height="82" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="121" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">Untrusted string</text>
  <text x="121" y="66" text-anchor="middle" font-size="16" fill="#555">username / User-Agent</text>
  <line x1="244" y1="47" x2="285" y2="47" stroke="#c0392b" stroke-width="3" marker-end="url(#sb-m3)"/>

  <rect x="289" y="6" width="242" height="82" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="410" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">Logged by Log4j 2</text>
  <text x="410" y="66" text-anchor="middle" font-size="16" fill="#555">2.0-beta9 to 2.14.1</text>
  <line x1="533" y1="47" x2="574" y2="47" stroke="#c0392b" stroke-width="3" marker-end="url(#sb-m3)"/>

  <rect x="578" y="6" width="242" height="82" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="699" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">JNDI lookup</text>
  <text x="699" y="66" text-anchor="middle" font-size="16" fill="#555">downloads attacker code</text>
  <line x1="822" y1="47" x2="863" y2="47" stroke="#c0392b" stroke-width="3" marker-end="url(#sb-m3)"/>

  <rect x="867" y="6" width="243" height="82" rx="11" fill="#c0392b"/>
  <text x="988" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Server hijacked</text>
  <text x="988" y="66" text-anchor="middle" font-size="16" fill="#ffe6e3">CVE-2021-44228</text>

  <rect x="0" y="104" width="1110" height="52" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="136" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Spring Boot defaults to Logback (not Log4j 2) — a default Boot app was NOT exploitable</text>
</svg>`;

/* SVG 4: Mặc định Actuator từ 1.x → 2.0 → 2.5 và rủi ro /actuator/heapdump. */
const actuatorSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs><marker id="sb-m4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="0" y="6" width="330" height="110" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="165" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#b0281a">Boot 1.x</text>
  <text x="165" y="72" text-anchor="middle" font-size="18" fill="#404040">Many endpoints open</text>
  <text x="165" y="98" text-anchor="middle" font-size="16" fill="#666">over HTTP by default</text>
  <line x1="333" y1="61" x2="385" y2="61" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb-m4)"/>

  <rect x="390" y="6" width="330" height="110" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Boot 2.0 (2018)</text>
  <text x="555" y="72" text-anchor="middle" font-size="18" fill="#404040">Only health &amp; info</text>
  <text x="555" y="98" text-anchor="middle" font-size="16" fill="#666">tightened after real leaks</text>
  <line x1="723" y1="61" x2="775" y2="61" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb-m4)"/>

  <rect x="780" y="6" width="330" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="945" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Boot 2.5+ (2021)</text>
  <text x="945" y="72" text-anchor="middle" font-size="18" fill="#404040">Only health exposed</text>
  <text x="945" y="98" text-anchor="middle" font-size="16" fill="#666">safest web default</text>

  <rect x="0" y="136" width="1110" height="90" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="24" y="172" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#b0281a">GET /actuator/heapdump</text>
  <text x="24" y="206" font-size="17" fill="#555">Full JVM memory dump:</text>
  <rect x="360" y="154" width="225" height="54" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="472" y="187" text-anchor="middle" font-size="18" font-weight="700" fill="#b0281a">DB passwords</text>
  <rect x="605" y="154" width="225" height="54" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="717" y="187" text-anchor="middle" font-size="18" font-weight="700" fill="#b0281a">JWT secrets</text>
  <rect x="850" y="154" width="240" height="54" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="970" y="187" text-anchor="middle" font-size="18" font-weight="700" fill="#b0281a">Recent requests</text>
</svg>`;

/* SVG 5: So sánh số dòng mã (58 viết tay vs 24 nghiệp vụ + 17 khung). */
const lineBars = () => `<svg viewBox="0 0 430 175" width="430" height="175" font-family="Arial">
  <text x="0" y="22" font-size="18" font-weight="800" fill="#262626">Lines of code — same /labs API</text>
  <text x="0" y="60" font-size="16" font-weight="700" fill="#b0281a">Plain JDK</text>
  <rect x="106" y="40" width="250" height="28" rx="6" fill="#c0392b"/>
  <text x="366" y="60" font-size="18" font-weight="800" fill="#b0281a">58</text>

  <text x="0" y="106" font-size="16" font-weight="700" fill="#1f6b40">Controller</text>
  <rect x="106" y="86" width="104" height="28" rx="6" fill="#2f7d4f"/>
  <text x="220" y="106" font-size="17" font-weight="800" fill="#1f6b40">24 (LabFlow only)</text>

  <text x="0" y="152" font-size="16" font-weight="700" fill="#245077">Boot base</text>
  <rect x="106" y="132" width="74" height="28" rx="6" fill="#336791"/>
  <text x="190" y="152" font-size="17" fill="#245077">13 + 4 (same everywhere)</text>
</svg>`;

/* SVG 6: SQL nối chuỗi vs Truy vấn tham số hoá (?). */
const sqliVsParam = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
  <defs>
    <marker id="sb-m6r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="sb-m6b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="sb-m6g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="0" y="4" width="1110" height="148" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="22" y="34" font-size="20" font-weight="800" fill="#b0281a">✗ String concatenation — user input merges into SQL syntax</text>

  <rect x="22" y="50" width="318" height="84" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="38" y="76" font-size="16" fill="#666">User input (building):</text>
  <text x="38" y="112" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#c0392b">' OR '1'='1</text>

  <line x1="342" y1="92" x2="394" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#sb-m6r)"/>
  <text x="368" y="78" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">+</text>

  <rect x="398" y="50" width="484" height="84" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="414" y="76" font-size="16" fill="#666">SQL parsed by PostgreSQL:</text>
  <text x="414" y="112" font-size="18" font-family="Menlo,monospace" fill="#333">WHERE building = '' <tspan fill="#c0392b" font-weight="800">OR '1'='1'</tspan></text>

  <line x1="884" y1="92" x2="928" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#sb-m6r)"/>
  <rect x="932" y="50" width="156" height="84" rx="9" fill="#c0392b"/>
  <text x="1010" y="86" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">ALL rows</text>
  <text x="1010" y="114" text-anchor="middle" font-size="16" fill="#ffe6e3">returned!</text>

  <rect x="0" y="172" width="1110" height="154" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="22" y="202" font-size="20" font-weight="800" fill="#1f6b40">✓ Parameterised query — SQL and data travel on separate tracks</text>

  <rect x="22" y="216" width="386" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="36" y="244" font-size="17" font-family="Menlo,monospace" fill="#245077"><tspan font-weight="800">SQL: </tspan>WHERE building = ?</text>

  <rect x="22" y="268" width="386" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="36" y="296" font-size="17" font-family="Menlo,monospace" fill="#1f6b40"><tspan font-weight="800">Data:</tspan> ' OR '1'='1</text>

  <line x1="410" y1="238" x2="490" y2="238" stroke="#336791" stroke-width="3" marker-end="url(#sb-m6b)"/>
  <line x1="410" y1="290" x2="490" y2="290" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sb-m6g)"/>

  <rect x="494" y="216" width="388" height="96" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="512" y="247" font-size="17" fill="#333">Compares column to literal text</text>
  <text x="512" y="275" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">' OR '1'='1</text>
  <text x="512" y="301" font-size="16" fill="#666">Never parsed as SQL keywords</text>

  <line x1="884" y1="264" x2="928" y2="264" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sb-m6g)"/>
  <rect x="932" y="216" width="156" height="96" rx="9" fill="#2f7d4f"/>
  <text x="1010" y="256" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">[] empty</text>
  <text x="1010" y="286" text-anchor="middle" font-size="16" fill="#dff5e7">O'Brien OK</text>
</svg>`;

/* SVG 7: Mở kết nối mới mỗi request vs Pool HikariCP 10 kết nối. */
const poolVsNoPool = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="sb-m7r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="sb-m7g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="0" y="4" width="535" height="224" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="20" y="36" font-size="20" font-weight="800" fill="#b0281a">Without Spring (8080) — 6.5 ms / req</text>
  ${[1, 2, 3].map((n, i) => {
    const y = 52 + i * 48;
    return `<rect x="18" y="${y}" width="76" height="36" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2"/>
      <text x="56" y="${y + 24}" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Req ${n}</text>
      <line x1="96" y1="${y + 18}" x2="116" y2="${y + 18}" stroke="#c0392b" stroke-width="2.5" marker-end="url(#sb-m7r)"/>
      <rect x="120" y="${y}" width="166" height="36" rx="7" fill="#c0392b"/>
      <text x="203" y="${y + 24}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">TCP + PG Auth</text>
      <line x1="288" y1="${y + 18}" x2="308" y2="${y + 18}" stroke="#c0392b" stroke-width="2.5" marker-end="url(#sb-m7r)"/>
      <rect x="312" y="${y}" width="84" height="36" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
      <text x="354" y="${y + 24}" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Query</text>
      <line x1="398" y1="${y + 18}" x2="418" y2="${y + 18}" stroke="#c0392b" stroke-width="2.5" marker-end="url(#sb-m7r)"/>
      <rect x="422" y="${y}" width="92" height="36" rx="7" fill="#fde2e0" stroke="#c0392b" stroke-width="1.5"/>
      <text x="468" y="${y + 24}" text-anchor="middle" font-size="16" fill="#b0281a">Close</text>`;
  }).join('')}
  <text x="20" y="216" font-size="16" fill="#555">Full TCP handshake + PostgreSQL login repeated every single time</text>

  <rect x="575" y="4" width="535" height="224" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="595" y="36" font-size="20" font-weight="800" fill="#1f6b40">Spring Boot + HikariCP (8081) — 4.4 ms / req</text>
  ${[1, 2, 3].map((n, i) => {
    const y = 52 + i * 48;
    return `<rect x="595" y="${y}" width="86" height="36" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
      <text x="638" y="${y + 24}" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Req ${n}</text>
      <line x1="683" y1="${y + 18}" x2="722" y2="${y + 18}" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#sb-m7g)"/>`;
  }).join('')}
  <rect x="726" y="52" width="194" height="134" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="823" y="86" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">HikariCP Pool</text>
  <text x="823" y="116" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">10 open conns</text>
  <text x="823" y="144" text-anchor="middle" font-size="16" fill="#555">borrow → return</text>
  <text x="823" y="170" text-anchor="middle" font-size="16" fill="#555">no handshake</text>

  <line x1="922" y1="119" x2="964" y2="119" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sb-m7g)"/>
  <rect x="968" y="68" width="124" height="102" rx="12" fill="#2f7d4f"/>
  <text x="1030" y="114" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">PostgreSQL</text>
  <text x="1030" y="142" text-anchor="middle" font-size="16" fill="#dff5e7">labflow</text>

  <text x="595" y="216" font-size="16" fill="#1f6b40">10 connections opened once at first request, then reused</text>
</svg>`;

/* SVG 8: Sơ đồ 4 tài nguyên cốt lõi của dự án LabFlow. */
const labflowErd = () => {
  const W = 205;
  const bx = (x, t, f, m) =>
    `<rect x="${x}" y="14" width="${W}" height="156" rx="10" fill="#fff" stroke="${m}" stroke-width="3"/>` +
    `<rect x="${x}" y="14" width="${W}" height="46" rx="10" fill="${m}"/>` +
    `<rect x="${x}" y="44" width="${W}" height="16" fill="${m}"/>` +
    `<text x="${x + W / 2}" y="46" text-anchor="middle" font-size="24" font-weight="800" fill="#fff" font-family="Menlo,monospace">${t}</text>` +
    f.map((l, i) => `<text x="${x + 14}" y="${96 + i * 34}" font-size="19" fill="#333" font-family="Menlo,monospace">${l}</text>`).join('');
  const ln = (x1, x2, a, b) =>
    `<line x1="${x1}" y1="92" x2="${x2}" y2="92" stroke="#404040" stroke-width="3"/>` +
    `<text x="${(x1 + x2) / 2}" y="80" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">${a}</text>` +
    `<text x="${(x1 + x2) / 2}" y="118" text-anchor="middle" font-size="16" fill="#666">${b}</text>`;
  return `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">` +
    bx(0, 'users', ['id, role', 'name, email'], '#336791') + ln(W, 300, 'makes', '1 → many') +
    bx(300, 'bookings', ['labId, userId', 'slot, status'], '#e08a1e') + ln(300 + W, 602, 'for', 'many → 1') +
    bx(602, 'labs', ['id, name', 'building, cap'], '#2f7d4f') + ln(602 + W, 905, 'has', '1 → many') +
    bx(905, 'devices', ['labId, type', 'status'], '#b85a2b') + '</svg>';
};

/* Icon nét mảnh 24×24 dùng trong icards. */
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#c0392b');
const icCode = iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/>', '#336791');
const icGauge = iconSvg('<path d="M21 12a9 9 0 1 0-18 0"/><path d="M12 12l4-4"/><circle cx="12" cy="12" r="2"/>', '#2f7d4f');
const icCompass = iconSvg('<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>', '#e08a1e');
const icBox = iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>', '#e08a1e');
const icList = iconSvg('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>', '#c0392b');
const icTag = iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>', '#336791');
const icTool = iconSvg('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Section 0 — Why Spring Boot', bai: '0.9' }, [
  { cover: true, t: 'Life without Spring —<br>incidents, 58 lines &amp;<br>how to study', sub: 'Start here (2/2): where Spring’s rules come from,<br>attacking a hand-written server, and a plan that sticks.' },

  { t: 'What you will get from this lesson', body: `
${icards([
  [icShield, 'Four famous Java incidents', 'Equifax, Spring4Shell, Log4Shell, and open Actuator endpoints — and the Boot feature each one inspired.'],
  [icCode, 'One endpoint without Spring', `A 58-line plain-JDK server for ${c('/labs')} — then we attack it with three real ${c('curl')} requests.`],
  [icGauge, 'Safety &amp; speed measured', 'Why parameterised queries stop SQL injection, and how HikariCP cuts request time (6.5 ms → 4.4 ms).'],
  [icCompass, 'A study plan that sticks', 'Why learners quit Java backend, a 5-step study rhythm, two course paths, and the LabFlow project.'],
], 2, { fs: 20 })}
${box('How to read the four stories', 'Every incident has the same three parts: <b>what happened</b>, <b>the ordinary decision behind it</b>, and <b>what in Spring Boot exists because of it</b>.', 'lam')}` },

  { t: 'Bureaucracy — until a framework saves you', body: `
<p style="font-size:23px;margin:0">Annotations everywhere and a <b>22 MB jar</b> for one endpoint can look like paperwork. In reality, none of the biggest backend breaches needed a genius attacker — just one boring thing nobody owned.</p>
${guardrails()}
${two(
  box('What fails in real life', 'A skipped dependency update, an over-helpful default, or a single string concatenated into SQL.', 'do2'),
  box('What Spring Boot buys you', 'Opinionated, battle-tested defaults so you spend your energy on <b>LabFlow</b>, not reinventing plumbing.', 'xanh'),
)}` },

  { t: 'Incidents 1 &amp; 2: Equifax (2017) &amp; Spring4Shell (2022)', body: `
${incidents12()}
${two(
  box('Lesson from Equifax', 'Upgrading a framework must be cheap. One Boot parent version keeps hundreds of libraries compatible in a single line.', 'lam'),
  box('Lesson from Spring4Shell', `Auto-binding is powerful and sharp. In Ch. 10 we attack LabFlow with <b>mass assignment</b>: sending ${c('"role":"ADMIN"')}.`, ''),
)}` },

  { t: 'Incident 3: Log4Shell (2021) — the hidden dependency', body: `
${log4shellSvg()}
${term(`$ unzip -l target/labflow-0.0.1-SNAPSHOT.jar | grep -E 'log4j|logback'
  logback-classic-1.5.38.jar
  logback-core-1.5.38.jar
  log4j-to-slf4j-2.25.5.jar
  log4j-api-2.25.5.jar`, { sm: true, hl: [2, 3] })}
${box('Answer “are we affected?” in 5 minutes', `The LabFlow jar from lesson 0.8 has <span style="white-space:nowrap">${c('log4j-api')}</span> (only an interface to SLF4J/Logback), <b>not</b> <span style="white-space:nowrap">${c('log4j-core')}</span> where the bug lived. Knowing how to inspect your jar is what teams needed on 10 Dec 2021.`, 'xanh')}` },

  { t: 'Incident 4: Actuator, the open back door', body: `
${actuatorSvg()}
${vsd(
  `<p style="font-size:19px;margin:0 0 8px">Someone adds this “just to make monitoring work”:</p>
   ${java(`management.endpoints.web.exposure.include=*`, { sm: true, lang: 'properties' })}
   <p style="font-size:18px;margin:8px 0 0">Exposes ${c('/actuator/heapdump')} on the internet — security reports still find live leaks every year.</p>`,
  `<p style="font-size:19px;margin:0 0 8px">Keep Boot’s safe default; open explicitly (Ch. 15):</p>
   ${java(`management.endpoints.web.exposure.include=health`, { sm: true, lang: 'properties' })}
   <p style="font-size:18px;margin:8px 0 0">Expose metrics only behind authentication or on an internal management port.</p>`,
  '✗ Convenience over safety', '✓ Safe default + explicit exposure'
)}` },

  { t: 'The pattern across all four incidents', body: `
${bang(
  ['Incident', 'CVE / Year', 'Ordinary decision', 'Spring Boot answer'],
  [
    ['Equifax', 'CVE-2017-5638 (2017)', 'Unpatched framework left waiting 2 months', 'Managed parent versions + update PR bot (Ch. 17)'],
    ['Spring4Shell', 'CVE-2022-22965 (2022)', 'Over-eager automatic request binding', 'Bind JSON into small record DTOs (Ch. 4, 10)'],
    ['Log4Shell', 'CVE-2021-44228 (2021)', 'Unknown transitive dependency in jar', 'Logback default + inspect your own jar'],
    ['Actuator leaks', 'Boot 1.x → 2.5 (2021)', 'Expose all endpoints with include=*', 'Only health exposed by default (Ch. 15)'],
  ],
  { crit: true, co: 20 }
)}
${two(
  box('Notice what is missing', 'Not one of these required a zero-day genius. Every one started with a routine shortcut.', 'do2'),
  box('Why show you this now?', 'When Chapters 4, 10, 15 and 17 introduce a rule, you already know the real incident behind it.', 'lam'),
)}` },

  { t: 'Closer to home: /labs without Spring (58 lines)', body: `
${java(`// PlainLabServer.java — built-in JDK HttpServer + raw JDBC (trimmed from 58 lines)
if (!ex.getRequestMethod().equals("GET")) { status = 405; body = "{\\"error\\":\\"...\\"}"; }
// … manually split query string & URLDecoder.decode(kv[1], UTF_8) …
String sql = "SELECT id, name, building, capacity FROM lab";
if (building != null) sql += " WHERE building = '" + building + "'"; // string concat!
try (Connection c = DriverManager.getConnection(URL, "postgres", "sb"); // new conn/req!
     Statement st = c.createStatement(); ResultSet rs = st.executeQuery(sql)) {
    // … manually build JSON array with StringBuilder & escape quotes …
} catch (SQLException e) {
    status = 500;
    body = "{\\"error\\":\\"" + e.getMessage().replace("\\"", "'") + "\\"}"; // leaks SQL!
}`, { sm: true, hl: [5, 6, 11] })}
${two(
  term(`$ wc -l khong-spring/PlainLabServer.java co-spring/…
  58 khong-spring/PlainLabServer.java
  24 co-spring/…/lab/LabController.java
  13 co-spring/…/LabflowApplication.java
   4 co-spring/…/application.properties`, { sm: true, hl: [2, 3] }),
  lineBars(),
  'r64'
)}` },

  { t: 'Attacking the hand-written server: 3 real requests', body: `
${term(`# 1) Attacker: read data OUTSIDE table lab — DB user & PostgreSQL version
$ curl -s -G localhost:8080/labs --data-urlencode \\
    "building=' UNION SELECT 0, current_user, split_part(version(),' ',2), 0 --"
[{"id":0,"name":"postgres","building":"16.15","capacity":0}]

# 2) Dump every row with an always-true condition
$ curl -s -G localhost:8080/labs --data-urlencode "building=' OR '1'='1"
[{"id":1,"name":"Lab AI","building":"Alpha","capacity":30},{"id":2,"name":"Lab IoT",…}]

# 3) Normal user types a surname with an apostrophe — 500 leaks full SQL
$ curl -s -G localhost:8080/labs --data-urlencode "building=O'Brien"
{"error":"Unterminated string literal started at position 70 in SQL SELECT id, name,…"}`, { sm: true, hl: [4, 8, 12] })}
${two(
  box('Requests 1 &amp; 2: SQL injection', `Attacker closes our quote, glues on ${c('UNION')}, and learns DB user <b>postgres</b> + version <b>16.15</b> — step one to finding exploits.`, 'do2'),
  box('Request 3: not even an attack', `An innocent surname (<b>O’Brien</b>) crashes the query, and our ${c('catch')} politely sends the SQL query back to the world.`, ''),
)}` },

  { t: 'Why SQL injection happened — and how ? stops it', body: `
${sqliVsParam()}
${box('Good frameworks make the safe way the short way', `Spring Boot did not stop the attack by being clever. With ${c('JdbcClient')}, the shortest way to write a query is already parameterised (${c('?')} + ${c('.param()')}), and default errors never expose exception messages.`, 'xanh')}` },

  { t: 'Same requests against Spring Boot (port 8081)', body: `
${term(`$ curl -s -G localhost:8081/labs --data-urlencode "building=' OR '1'='1"
[]
$ curl -s -G localhost:8081/labs --data-urlencode "building=O'Brien"
[]
$ curl -s -i -X POST localhost:8081/labs
HTTP/1.1 405
{"timestamp":"2026-11-17T15:34:40.245Z","status":405,"error":"Method Not Allowed","path":"/labs"}
$ curl -s -i localhost:8081/labz
HTTP/1.1 404
{"timestamp":"2026-11-17T15:34:40.295Z","status":404,"error":"Not Found","path":"/labz"}`, { sm: true, hl: [2, 4, 7, 10] })}
${vsd(
  `${term(`$ curl -s -i localhost:8080/labz
HTTP/1.1 404 Not Found
<h1>404 Not Found</h1>No context found…`, { sm: true, title: 'port 8080 · plain JDK' })}`,
  `<ul style="font-size:19px;gap:6px">
    <li>Both ${c("' OR '1'='1")} and ${c("O'Brien")} safely return ${c('[]')}</li>
    <li>405 &amp; 404 return the <b>same JSON shape</b> — never HTML</li>
    <li>No stack trace, no ${c('e.getMessage()')}, no leaked SQL</li>
  </ul>`,
  '✗ Plain 8080: HTML 404 breaks JSON clients', '✓ Spring 8081: safe &amp; consistent'
)}` },

  { t: 'Speed &amp; connection pooling: 6.5 ms vs 4.4 ms', body: `
${poolVsNoPool()}
${two(
  term(`# 500 sequential requests (includes curl startup)
8080 (no Spring, new DB conn each time): 6.5 ms / req
8081 (Spring Boot, HikariCP pool)      : 4.4 ms / req

# Open connections to labflow while Spring runs
$ psql -U postgres -tc \\
  "select count(*) from pg_stat_activity where datname='labflow'"
    10`, { sm: true, hl: [2, 3, 8] }),
  box('Auto-configuration in action', 'You never asked for a pool. Spring Boot saw the PostgreSQL driver on the classpath and created a <b>10-connection HikariCP pool</b> automatically.<br><br>That is what “Boot configures Spring for you” means in practice.', 'xanh'),
  'r64'
)}` },

  { t: 'Student disaster: demo day in a team project', body: `
<p style="font-size:21px;color:#666;margin:0"><i>Illustrative scenario (not a real team) — a five-person SWP391 team using raw servlets and string-built SQL.</i></p>
${flow([
  { t: '1 · Demo starts', s: 'SQL built with +', mau: '#336791' },
  { t: '2 · "D’Souza"', s: '500 leaks full SQL', mau: '#e08a1e' },
  { t: '3 · \' OR \'1\'=\'1', s: 'logs in as admin', mau: '#c0392b' },
  { t: '4 · 10-min fix', s: 'grade already set', mau: '#b85a2b' },
], { h: 175, fs: 21 })}
${two(
  box('How it happened', `The lecturer typed her own surname (<b>D’Souza</b>) into search and saw a stack trace with the SQL query. She then typed ${c("' OR '1'='1")} into login and entered as row #1 — the <b>admin</b>.`, 'do2'),
  box('The painful lesson', 'Nothing in the project was “hard” — every line was ordinary boilerplate written under deadline pressure. The fix took <b>10 minutes</b>, after the grade was already written.', 'xanh'),
)}` },

  { t: 'What Spring Boot takes off your hands', body: `
${bang(
  ['By hand (PlainLabServer)', 'With Spring Boot', 'Chapter'],
  [
    ['Parse the query string yourself', `${c('@RequestParam String building')}`, '4'],
    [`Build JSON with ${c('StringBuilder')}, escape quotes`, `Return a ${c('record')}; Jackson writes JSON`, '4'],
    ['Check HTTP method, write 405 yourself', `${c('@GetMapping')}; automatic, consistent 405 &amp; 404`, '4'],
    ['Open a DB connection per request', `Pooled ${c('DataSource')} (HikariCP) created for you`, '6, 16'],
    ['Concatenate SQL strings', `Parameters by default (${c('JdbcClient')}, JPA)`, '6, 10'],
    [`Return ${c('e.getMessage()')} to client`, 'Standard error body with no internals', '5'],
    ['Hard-code DB URL and password', `${c('application.yml')} + environment variables`, '0.2, 3'],
  ],
  { crit: true, co: 19 }
)}
${box('Every row is real', 'All seven rows came directly out of our 58-line server — and Spring Boot removes every one of them by default.', 'lam')}` },

  { t: 'Why people give up on Java backend — and the fix', body: `
${icards([
  [icBox, '“Too much magic”', 'Chapter 3 opens the box: print the beans Spring created, watch a proxy wrap your class, read the auto-config report. <b>Magic you can print is not magic.</b>'],
  [icList, '“The error is 200 lines long”', `Read stack traces <b>bottom up</b> — the last <span style="white-space:nowrap">${c('Caused by:')}</span> is the real cause. Boot also prints an ${c('APPLICATION FAILED TO START')} box with an <i>Action</i>.`],
  [icTag, '“Tutorials don’t compile”', `Old guides use Boot 2 (${c('javax.*')}, ${c('WebSecurityConfigurerAdapter')}). Check the version first; this course marks every Boot 3 → 4 change.`],
  [icTool, '“Watched all, can’t build”', 'Passive watching does not stick. Follow the 5-step study rhythm on the next slide: <b>type, break on purpose, measure</b>.'],
], 2, { fs: 19 })}
${box('Bottom line', 'None of these frustrations means “Java is not for you” — each one has a simple mechanical fix.', 'xanh')}` },

  { t: 'One study session, five steps — and two paths', giua: true, body: `
${flow([
  { t: '1 · Watch', s: '10–15m, no notes', mau: '#336791' },
  { t: '2 · Type', s: 'never copy-paste', mau: '#2f7d4f' },
  { t: '3 · Break it', s: 'read the error', mau: '#c0392b' },
  { t: '4 · Practice', s: '15m · done when', mau: '#e08a1e' },
  { t: '5 · Review', s: 'lab · quiz · speak', mau: '#b85a2b' },
], { h: 165, fs: 21 })}
<p style="font-size:21px;margin:0"><b>Step 3 is where understanding happens:</b> remove an annotation, rename a package, or stop PostgreSQL — then read the error. Answer interview questions <b>out loud</b>.</p>
${two(
  box('Minimum path — SWP391 in 1 month', 'Study <b>Sections 0, 3, 4, 5, 6, 8, 9</b> and the capstone. Enough to design, secure, and ship a working API on deadline.', 'lam'),
  box('Full path — Java backend job', `Study <b>everything in order</b>, including the <b>⭐ modern Java</b> chapters — interviewers ask about ${c('HashMap')} and GC as often as Spring.`, 'xanh'),
)}` },

  { t: 'The project you will build: LabFlow', body: `
<p style="font-size:22px;margin:0">Students book <b>computer labs</b> and <b>devices</b>; lab managers approve bookings and keep equipment working. Same domain as the Node.js &amp; API Design courses — now built <b>the Java way</b>.</p>
${labflowErd()}
${cards([
  ['⚡ 409 Conflict', 'Two people booking the same time slot forces <strong>optimistic locking</strong> and proper conflict responses.'],
  ['🔐 Roles &amp; approval', '“Only the lab manager may approve” forces real <strong>authentication and role-based access</strong>.'],
  ['🕒 Time zones', '“Book at 08:00” across browsers and servers forces clean <strong>UTC timestamps &amp; time-zone handling</strong>.'],
], 3)}` },

  { t: 'Practice (15 min): fix the SQL injection by hand', body: `
${box('Your 3 steps — done when no + building + exists anywhere', `<b>1)</b> Find the injectable line in ${c('PlainLabServer')}. &nbsp;<b>2)</b> Rewrite it with ${c('PreparedStatement')} + ${c('?')} (no Spring). &nbsp;<b>3)</b> Explain in one sentence why ${c("O'Brien")} works and the attack returns ${c('[]')}.`, 'lam')}
${java(`String sql = "SELECT id, name, building, capacity FROM lab"
           + (building != null ? " WHERE building = ?" : "");
try (Connection c = DriverManager.getConnection(URL, "postgres", "sb");
     PreparedStatement st = c.prepareStatement(sql)) {
    if (building != null) st.setString(1, building); // value travels separately
    try (ResultSet rs = st.executeQuery()) {
        // … same JSON loop as before …
    }
}`, { sm: true, hl: [2, 4, 5] })}
${box('Solution takeaway', `The SQL text is fixed and sent first; the value travels separately as data. PostgreSQL compares the column to the literal string ${c("' OR '1'='1")} (no lab has that name → ${c('[]')}), and ${c("O'Brien")} is just text with an apostrophe.`, 'xanh')}` },

  { t: 'Check yourself: what interviewers ask', giua: true, body: `
<ol style="font-size:22px;gap:10px">
  <li><b>“How do you prevent SQL injection in a Spring application?”</b></li>
  <li><b>“Why use a connection pool?”</b></li>
  <li><b>“A new critical CVE is announced in a library. What do you do?”</b></li>
</ol>
${box('Model answers', `<p style="margin:0 0 8px"><b>1)</b> Never concatenate user input into SQL. Use parameters: ${c('JdbcClient')}/${c('JdbcTemplate')} with ${c('?')}, Spring Data derived queries, or JPQL named parameters. Validate input too, but parameters are the real fix. <i>Bonus:</i> JPA is still injectable if you concatenate JPQL (Ch. 10).</p>
<p style="margin:0 0 8px"><b>2)</b> Opening a DB connection costs a TCP handshake + auth. A pool keeps connections open and lends them out. Spring Boot uses <b>HikariCP</b> (default <b>10</b>). Pool size is a tuning knob, not “bigger is better” (Ch. 16).</p>
<p style="margin:0"><b>3)</b> Check if we use it (${c('mvn dependency:tree')}, jar contents), check if our config is affected, upgrade via Boot parent or version property, run tests, deploy (Log4Shell is the classic example).</p>`, 'xanh')}` },

  { t: 'Key terms from this lesson', body: `
${bang(
  ['Term', 'Meaning'],
  [
    ['CVE', `A public identifier for one known vulnerability, e.g. ${c('CVE-2022-22965')}.`],
    ['SQL injection', 'Input that changes the structure of a SQL statement because it was concatenated into it.'],
    ['Parameterised query', `SQL with ${c('?')} placeholders; values travel separately and can never become SQL.`],
    ['Data binding', 'Copying HTTP request data into Java objects automatically.'],
    ['Transitive dependency', 'A library you get because a library you chose depends on it.'],
    ['Connection pool', 'A set of open database connections reused across requests (HikariCP in Spring Boot).'],
    ['Heap dump', 'A file containing the entire memory of a running JVM — secrets included.'],
  ],
  { crit: true, co: 20 }
)}
${box('Keep these handy', 'Every one of these seven terms comes back across Chapters 3–17 — and in real backend interviews.', 'lam')}` },

  { t: 'Summary', to: true, giua: true, body: `
<ul>
  <li>Famous incidents came from <b>ordinary decisions</b>: unapplied patch (Equifax), eager binding (Spring4Shell), hidden dependency (Log4Shell), open default (Actuator)</li>
  <li>Hand-written ${c('/labs')}: <b>58 lines</b>, SQL injection, SQL leaked on 500, new connection per request (6.5 ms)</li>
  <li>Spring Boot ${c('/labs')}: <b>24 lines</b> of business code, parameters by default, consistent JSON errors, 10-connection HikariCP pool (4.4 ms)</li>
  <li>Read stack traces <b>bottom up</b>, check tutorial Boot versions, and study by <b>typing and breaking</b></li>
</ul>
${box('Next up', '<b>Lesson 0.1</b> — set up Java 21 + your tools, run LabFlow, and read your first friendly Spring Boot startup error.', 'xanh')}` },
]);
