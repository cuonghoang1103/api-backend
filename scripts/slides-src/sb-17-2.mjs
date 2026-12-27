/**
 * sb-17-2 — Spring Boot · Chapter 17 · Lesson 17.2 "Configuration for containers" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 17 · Lesson 17.2 · Docker and CI).
 * Mọi mã nguồn và output lấy từ bài web (Docker 29.6.2, eclipse-temurin 21, LabFlow image, tháng 11/2026).
 */
import { lamDeck, java, sql, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-17-2',
  code: 'SB 17.2',
  title: 'Configuration for containers',
  sub: 'Env vars · health probes · JVM memory · PID 1 · secrets',
};

/* 1. Ẩn dụ đời thường: đầu bếp mang một cuốn công thức đi nhiều bếp. */
const chefSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial" style="display:block;flex-shrink:0">
  <defs><marker id="chA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="12" width="326" height="224" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="173" y="56" text-anchor="middle" font-size="36">📖</text>
  <text x="173" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Same recipe book</text>
  <text x="173" y="122" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">= Docker image</text>
  <text x="173" y="160" text-anchor="middle" font-size="17" fill="#555">Built once (Lesson 17.1)</text>
  <text x="173" y="186" text-anchor="middle" font-size="17" fill="#555">Identical on laptop, CI,</text>
  <text x="173" y="212" text-anchor="middle" font-size="17" fill="#555">and production server</text>

  <line x1="340" y1="124" x2="384" y2="124" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#chA)"/>

  <rect x="392" y="12" width="326" height="224" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="56" text-anchor="middle" font-size="36">📌</text>
  <text x="555" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Card on the wall</text>
  <text x="555" y="122" text-anchor="middle" font-size="18" font-weight="700" fill="#e08a1e">= Runtime environment</text>
  <text x="555" y="160" text-anchor="middle" font-size="17" fill="#555">Market: Nguyễn Trãi St (DB)</text>
  <text x="555" y="186" text-anchor="middle" font-size="17" fill="#555">Fridge code: 4821 (secret)</text>
  <text x="555" y="212" text-anchor="middle" font-size="17" fill="#555">2 burners (CPU &amp; RAM limit)</text>

  <line x1="722" y1="124" x2="766" y2="124" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#chA)"/>

  <rect x="774" y="12" width="326" height="224" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="937" y="56" text-anchor="middle" font-size="36">🍳</text>
  <text x="937" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">“Closing time”</text>
  <text x="937" y="122" text-anchor="middle" font-size="18" font-weight="700" fill="#2f7d4f">= Graceful shutdown</text>
  <text x="937" y="160" text-anchor="middle" font-size="17" fill="#555">Stop taking new orders</text>
  <text x="937" y="186" text-anchor="middle" font-size="17" fill="#555">Finish plates on the stove</text>
  <text x="937" y="212" text-anchor="middle" font-size="17" fill="#555">Never walk out mid-dish</text>
</svg>`;

/* 2. Mạng Docker sb-c17-n: localhost bên trong container vs tên service db & redis. */
const dockerNetSvg = () => `<svg viewBox="0 0 1110 204" width="1110" height="204" font-family="Arial" style="display:block;flex-shrink:0">
  <defs>
    <marker id="dnG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="dnB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="6" y="4" width="1098" height="196" rx="14" fill="#fafafa" stroke="#9eb3c7" stroke-width="2.5" stroke-dasharray="9 6"/>
  <text x="24" y="29" font-size="17" font-weight="800" fill="#336791">Docker network: sb-c17-n</text>
  <text x="1086" y="29" text-anchor="end" font-size="16" fill="#666">API published on 127.0.0.1:41870 · --memory 1g --cpus 2</text>

  <rect x="26" y="42" width="448" height="146" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="250" y="70" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">api (sb-c17-labflow:1.0.0)</text>
  <text x="250" y="94" text-anchor="middle" font-size="16" fill="#555">Spring Boot listening on :8080</text>
  <rect x="42" y="108" width="416" height="66" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="250" y="135" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">✗ localhost:5432 = THIS container</text>
  <text x="250" y="160" text-anchor="middle" font-size="16" fill="#555">No Postgres here → Connection refused (exit 1)</text>

  <line x1="478" y1="78" x2="702" y2="78" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#dnG)"/>
  <text x="590" y="66" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">db:5432 ✓</text>
  <text x="590" y="99" text-anchor="middle" font-size="16" fill="#555">LABFLOW_DB_URL</text>

  <line x1="478" y1="152" x2="702" y2="152" stroke="#336791" stroke-width="3.5" marker-end="url(#dnB)"/>
  <text x="590" y="140" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">redis:6379 ✓</text>
  <text x="590" y="173" text-anchor="middle" font-size="16" fill="#555">LABFLOW_REDIS_HOST</text>

  <rect x="712" y="42" width="370" height="68" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="897" y="71" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">db · PostgreSQL</text>
  <text x="897" y="96" text-anchor="middle" font-size="16" fill="#555">service name = db · port 5432</text>

  <rect x="712" y="122" width="370" height="66" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="897" y="151" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">redis · Cache</text>
  <text x="897" y="176" text-anchor="middle" font-size="16" fill="#555">service name = redis · port 6379</text>
</svg>`;

/* 3. Thứ tự ưu tiên nguồn cấu hình Spring Boot (cao nhất ở trên). */
const precedenceSvg = () => {
  const tiers = [
    ['1. Command-line arguments', '--spring.datasource.url=…', '#c0392b', '#fdf0ee'],
    ['2. SPRING_APPLICATION_JSON', 'inline JSON properties', '#b85a2b', '#fff7ef'],
    ['3. OS environment variables', 'SPRING_DATASOURCE_URL', '#e08a1e', '#fff7ef'],
    ['4. application-{profile}.properties', 'profile-specific settings', '#2f7d4f', '#f1f9f4'],
    ['5. application.properties', 'defaults inside the JAR', '#336791', '#eef4fa'],
    ['6. Defaults in Java code', '@Value / @ConfigurationProperties', '#666666', '#f5f5f5'],
  ];
  let s = `<svg viewBox="0 0 430 462" width="430" height="462" font-family="Arial" style="display:block;flex-shrink:0">`;
  s += `<defs><marker id="prU" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>`;
  s += `<text x="25" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">WINS</text>`;
  s += `<line x1="25" y1="432" x2="25" y2="34" stroke="#c0392b" stroke-width="3.5" marker-end="url(#prU)"/>`;
  s += `<text x="25" y="454" text-anchor="middle" font-size="16" font-weight="700" fill="#666">LOW</text>`;
  tiers.forEach(([t, sub, m, bg], i) => {
    const y = 8 + i * 75;
    s += `<rect x="54" y="${y}" width="372" height="64" rx="10" fill="${bg}" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="68" y="${y + 27}" font-size="17" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="68" y="${y + 51}" font-size="16" fill="#444" font-family="Menlo,monospace">${sub}</text>`;
  });
  return s + '</svg>';
};

/* 4. Ba endpoint Actuator: liveness, readiness và /actuator/health. */
const probesSvg = () => `<svg viewBox="0 0 1110 200" width="1110" height="200" font-family="Arial" style="display:block;flex-shrink:0">
  <defs>
    <marker id="pbR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="pbG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="pbB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="8" y="6" width="290" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="153" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Orchestrator (K8s)</text>
  <line x1="302" y1="33" x2="432" y2="33" stroke="#c0392b" stroke-width="3" marker-end="url(#pbR)"/>
  <text x="367" y="23" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">restart?</text>
  <rect x="440" y="6" width="662" height="54" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="458" y="39" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">/actuator/health/liveness</text>
  <text x="1084" y="39" text-anchor="end" font-size="17" fill="#444">“Broken beyond repair? Restart me”</text>

  <rect x="8" y="72" width="290" height="54" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="153" y="106" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Docker / Load balancer</text>
  <line x1="302" y1="99" x2="432" y2="99" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pbG)"/>
  <text x="367" y="89" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">traffic?</text>
  <rect x="440" y="72" width="662" height="54" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="458" y="105" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">/actuator/health/readiness</text>
  <text x="1084" y="105" text-anchor="end" font-size="17" fill="#444">“Can I accept traffic right now?”</text>

  <rect x="8" y="138" width="290" height="54" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="153" y="172" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Monitoring &amp; Alerts</text>
  <line x1="302" y1="165" x2="432" y2="165" stroke="#336791" stroke-width="3" marker-end="url(#pbB)"/>
  <text x="367" y="155" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">page us</text>
  <rect x="440" y="138" width="662" height="54" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="458" y="171" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">/actuator/health</text>
  <text x="1084" y="171" text-anchor="end" font-size="17" fill="#444">App + PostgreSQL + Redis + disk</text>
</svg>`;

/* 5. Thanh tỉ lệ bộ nhớ trong container 1 GB: mặc định 25% vs MaxRAMPercentage=75. */
const memBarSvg = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial" style="display:block;flex-shrink:0">
  <text x="0" y="34" font-size="18" font-weight="800" fill="#336791">Default (25%)</text>
  <rect x="216" y="8" width="220" height="40" rx="6" fill="#336791"/>
  <text x="326" y="34" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Heap 256 MB</text>
  <rect x="440" y="8" width="664" height="40" rx="6" fill="#f3f4f6" stroke="#b0b8c1" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="772" y="34" text-anchor="middle" font-size="17" fill="#555">768 MB unused in a 1 GB container (plus SerialGC!)</text>

  <text x="0" y="86" font-size="17" font-weight="800" fill="#1f6b40">MaxRAMPercentage=75</text>
  <rect x="216" y="60" width="660" height="40" rx="6" fill="#2f7d4f"/>
  <text x="546" y="86" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">Heap 768 MB (75% of 1 GB limit)</text>
  <rect x="880" y="60" width="224" height="40" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="992" y="86" text-anchor="middle" font-size="16" font-weight="800" fill="#9a4a12">Non-heap 256 MB</text>

  <text x="555" y="124" text-anchor="middle" font-size="16" fill="#555">Non-heap 25% covers: metaspace (loaded classes) · thread stacks · JIT code cache · network direct buffers</text>
</svg>`;

/* 6. PID 1 và đường đi của SIGTERM: exec form vs shell form / start.sh quên exec. */
const pid1Svg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial" style="display:block;flex-shrink:0">
  <defs>
    <marker id="p1G" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="p1R" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="4" y="4" width="1102" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="22" y="28" font-size="18" font-weight="800" fill="#1f6b40">✓ Goal — Exec form: ENTRYPOINT ["java", …]   (or last line: exec java …)</text>
  <rect x="22" y="40" width="160" height="64" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="102" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">docker stop</text>
  <text x="102" y="92" text-anchor="middle" font-size="16" fill="#555">sends signal</text>
  <line x1="186" y1="72" x2="278" y2="72" stroke="#2f7d4f" stroke-width="3" marker-end="url(#p1G)"/>
  <text x="232" y="62" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">SIGTERM</text>
  <rect x="284" y="40" width="218" height="64" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="393" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">PID 1: java</text>
  <text x="393" y="92" text-anchor="middle" font-size="16" fill="#555">hears SIGTERM directly</text>
  <line x1="506" y1="72" x2="570" y2="72" stroke="#2f7d4f" stroke-width="3" marker-end="url(#p1G)"/>
  <rect x="576" y="40" width="298" height="64" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="725" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Graceful shutdown</text>
  <text x="725" y="92" text-anchor="middle" font-size="16" fill="#555">finishes 5 s request (HTTP 200)</text>
  <line x1="878" y1="72" x2="932" y2="72" stroke="#2f7d4f" stroke-width="3" marker-end="url(#p1G)"/>
  <rect x="938" y="40" width="150" height="64" rx="9" fill="#2f7d4f"/>
  <text x="1013" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">exit 143</text>
  <text x="1013" y="92" text-anchor="middle" font-size="16" fill="#e6f7ec">4.6 s (clean)</text>

  <rect x="4" y="130" width="1102" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="22" y="154" font-size="18" font-weight="800" fill="#a52a1d">✗ Trap — Shell form (ENTRYPOINT java …) or start.sh without exec</text>
  <rect x="22" y="166" width="160" height="64" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="102" y="194" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">docker stop</text>
  <text x="102" y="218" text-anchor="middle" font-size="16" fill="#555">waits 10 s</text>
  <line x1="186" y1="198" x2="278" y2="198" stroke="#c0392b" stroke-width="3" marker-end="url(#p1R)"/>
  <text x="232" y="188" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">SIGTERM</text>
  <rect x="284" y="166" width="218" height="64" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="393" y="194" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">PID 1: sh / start.sh</text>
  <text x="393" y="218" text-anchor="middle" font-size="16" fill="#555">does NOT forward signal</text>
  <line x1="506" y1="198" x2="572" y2="198" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 5"/>
  <text x="539" y="188" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">✗</text>
  <rect x="576" y="166" width="298" height="64" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="725" y="194" text-anchor="middle" font-size="18" font-weight="800" fill="#555">PID 2: java</text>
  <text x="725" y="218" text-anchor="middle" font-size="16" fill="#555">never hears SIGTERM at all</text>
  <line x1="878" y1="198" x2="932" y2="198" stroke="#c0392b" stroke-width="3" marker-end="url(#p1R)"/>
  <text x="905" y="188" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">10 s</text>
  <rect x="938" y="166" width="150" height="64" rx="9" fill="#c0392b"/>
  <text x="1013" y="194" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">SIGKILL 137</text>
  <text x="1013" y="218" text-anchor="middle" font-size="16" fill="#fde2e0">10.6 s (hard)</text>
</svg>`;

/* 7. Bí mật lúc chạy: biến môi trường vs tệp gắn vào /run/secrets + configtree. */
const secretsSvg = () => `<svg viewBox="0 0 1110 158" width="1110" height="158" font-family="Arial" style="display:block;flex-shrink:0">
  <rect x="6" y="4" width="538" height="150" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="275" y="33" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">A) Environment variables (-e)</text>
  <text x="275" y="59" text-anchor="middle" font-size="16" fill="#555">Better than Git or image, but readable in:</text>
  <rect x="24" y="75" width="158" height="64" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="103" y="103" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">docker inspect</text>
  <text x="103" y="126" text-anchor="middle" font-size="16" fill="#666">plain text</text>
  <rect x="196" y="75" width="158" height="64" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="275" y="103" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">/proc/1/environ</text>
  <text x="275" y="126" text-anchor="middle" font-size="16" fill="#666">inside container</text>
  <rect x="368" y="75" width="158" height="64" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="447" y="103" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">child processes</text>
  <text x="447" y="126" text-anchor="middle" font-size="16" fill="#666">&amp; crash dumps</text>

  <rect x="566" y="4" width="538" height="150" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="33" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">B) Mounted files + configtree (safer)</text>
  <rect x="586" y="48" width="498" height="42" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="835" y="75" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">/run/secrets/LABFLOW_DB_PASSWORD → value</text>
  <rect x="586" y="99" width="498" height="42" rx="8" fill="#e6f4ea" stroke="#2f7d4f" stroke-width="2"/>
  <text x="835" y="126" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">docker inspect: 0 matches · read-only · no code change</text>
</svg>`;

/* 8. Dòng thời gian sự cố Toyota T-Connect (2017–2022). */
const toyotaSvg = () => {
  const ev = [
    ['Dec 2017', 'Pushed to GitHub', 'subcontractor publishes|source + DB access key', '#c0392b'],
    ['~5 years', 'Publicly exposed', '~296,000 customer emails|& management IDs', '#c0392b'],
    ['Sep 2022', 'Key rotated', 'database access key|finally replaced', '#e08a1e'],
    ['Oct 2022', 'Public notice', 'Toyota discloses|T-Connect incident', '#336791'],
  ];
  let s = `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial" style="display:block;flex-shrink:0">`;
  s += `<line x1="70" y1="68" x2="1040" y2="68" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>`;
  ev.forEach(([date, title, desc, m], i) => {
    const x = 140 + i * 276;
    s += `<circle cx="${x}" cy="68" r="13" fill="#fff" stroke="${m}" stroke-width="5"/>`;
    s += `<text x="${x}" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="${m}">${date}</text>`;
    s += `<text x="${x}" y="112" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">${title}</text>`;
    desc.split('|').forEach((ln, k) => {
      s += `<text x="${x}" y="${140 + k * 24}" text-anchor="middle" font-size="17" fill="#555">${ln}</text>`;
    });
  });
  return s + '</svg>';
};

const icoRestart = iconSvg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', '#c0392b', 42);
const icoDrop = iconSvg('<path d="M12 2v14"/><path d="m19 9-7 7-7-7"/><path d="M5 20h14"/>', '#e08a1e', 42);

export const slides = lamDeck({ chuong: 'Chapter 17 — Docker and CI', bai: '17.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Configuration for<br>containers',
    sub: 'Same image everywhere — five things that bite every Spring Boot<br>team the first week they deploy to Docker.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
${flow([
  { t: '1. Env Vars', s: 'db · precedence', mau: '#336791' },
  { t: '2. Probes', s: 'live · ready', mau: '#2f7d4f' },
  { t: '3. JVM RAM', s: 'cgroup · exit 137', mau: '#e08a1e' },
  { t: '4. PID 1', s: 'SIGTERM · 143', mau: '#b85a2b' },
  { t: '5. Secrets', s: 'env vs configtree', mau: '#c0392b' },
], { h: 120, fs: 21 })}
<ul style="font-size:23px">
  <li>Why ${c('localhost')} breaks in Docker, plus Spring’s <b>precedence</b> and <b>relaxed binding</b></li>
  <li>How Actuator <b>liveness</b>, <b>readiness</b> and ${c('/actuator/health')} behave when Redis stops</li>
  <li>Why 1 GB gives <b>256 MB heap + SerialGC</b>, and how ${c('-Xmx3g')} triggers silent <b>exit 137</b></li>
  <li>Why <b>PID 1</b> decides whether ${c('SIGTERM')} reaches Java for <b>graceful shutdown</b></li>
  <li>Injecting <b>secrets</b> via mounted files + ${c('configtree')} — and Toyota T-Connect (2022)</li>
</ul>
${box('One rule behind all five', 'The image from Lesson 17.1 is <b>identical</b> on your laptop, in CI and on the server. Everything that varies between environments comes in at <b>run time</b>.', 'lam')}`,
  },

  /* 3. Everyday picture first */
  {
    t: 'Everyday picture first: the travelling chef',
    body: `
${chefSvg()}
<p style="font-size:23px;margin:0">A travelling chef brings the <b>same recipe book</b> to every restaurant. In each kitchen, the manager pins a <b>card on the wall</b> with local facts — where the market is, the fridge code, how many burners you have.</p>
${two(
  box('Read the wall card', 'Never shout <i>“the market is next door!”</i> — that is only true in your home kitchen (just like <b>localhost</b> on your laptop).', 'lam'),
  box('Finish before leaving', 'When the manager says <i>“closing time”</i>, finish the plates already on the stove before turning off the gas — do not drop orders mid-dish.', 'xanh'),
)}`,
  },

  /* 4. Placeholders in application.properties */
  {
    t: 'One image: placeholders in application.properties',
    body: `
${sql(`# LabFlow application.properties (environment-driven lines)
spring.datasource.url=\${LABFLOW_DB_URL:jdbc:postgresql://localhost:5432/labflow}
spring.datasource.username=\${LABFLOW_DB_USER:labflow}
spring.datasource.password=\${LABFLOW_DB_PASSWORD:}
labflow.jwt.secret=\${LABFLOW_JWT_SECRET}
labflow.cors.origins=\${LABFLOW_CORS_ORIGINS:http://localhost:5173}
labflow.bootstrap.manager-password=\${LABFLOW_MANAGER_PASSWORD:}
labflow.now=\${LABFLOW_NOW:}
management.endpoints.web.exposure.include=health,info
management.endpoint.health.probes.enabled=true
spring.data.redis.host=\${LABFLOW_REDIS_HOST:localhost}`, { lang: 'properties', sm: true, hl: [2, 5, 10, 11] })}
${two(
  box('Local defaults: ${NAME:default}', 'Lets ' + c('mvn spring-boot:run') + ' work out of the box on a laptop, while Docker overrides every value at run time.', 'xanh'),
  box('No default on JWT secret!', c('${LABFLOW_JWT_SECRET}') + ' has <b>no fallback</b> on purpose: missing it makes the app <b>fail fast</b> instead of signing tokens with a public GitHub value.', 'do2'),
)}`,
  },

  /* 5. localhost inside a container */
  {
    t: 'Inside a container, localhost is the container itself',
    body: `
${dockerNetSvg()}
${term(`# Run 1 — no DB URL given → falls back to localhost:5432
$ docker run … sb-c17-labflow:1.0.0
Application run failed
Connection to localhost:5432 refused      → exited, exit 1

# Run 2 — LABFLOW_DB_URL points to service name "db" on sb-c17-n
$ docker run … -e LABFLOW_DB_URL=jdbc:postgresql://db:5432/labflow sb-c17-labflow:1.0.0
Started LabflowApplication in 17.947 seconds   → running`, { sm: true, hl: [4, 8] })}
<p style="font-size:21px;margin:0">Each container has its own network namespace: ${c('localhost')} points back to the API container, never to PostgreSQL. Reach sibling containers by their <b>service name</b> (${c('db')}, ${c('redis')}) on the shared Docker network.</p>`,
  },

  /* 6. Precedence & relaxed binding */
  {
    t: 'Which source wins? Precedence & relaxed binding',
    body: two(
      precedenceSvg(),
      cot(
        term(`# Run 3 — SPRING_DATASOURCE_URL overrides file
$ docker run … -e LABFLOW_DB_URL=…//db… \\
  -e SPRING_DATASOURCE_URL=jdbc:postgresql://khong-co:5432/labflow \\
  sb-c17-labflow:1.0.0
Application run failed
UnknownHostException: khong-co   → exit 1

# Run 4 — CLI arg beats the env var
$ docker run … -e SPRING_DATASOURCE_URL=…khong-co… \\
  sb-c17-labflow:1.0.0 \\
  --spring.datasource.url=jdbc:postgresql://db:5432/labflow
Started LabflowApplication in 11.227 seconds`, { sm: true, hl: [6, 12] }),
        box('Relaxed binding', `Spring maps env vars to properties by lower-casing and turning ${c('_')} into ${c('.')}: ${c('SPRING_DATASOURCE_URL')} ⇒ ${c('spring.datasource.url')}. If a setting is “mysteriously” ignored, a higher tier set it.`, 'xanh'),
      ),
      'r46',
    ),
  },

  /* 7. Real failure: forgetting SPRING_PROFILES_ACTIVE */
  {
    t: 'A real failure: forgetting SPRING_PROFILES_ACTIVE',
    giua: true,
    body: `
${term(`$ docker run … sb-c17-labflow:1.0.0   # same DB as dev runs, but profile omitted
org.flywaydb.core.api.exception.FlywayValidateException: Validate failed: Migrations have failed validation
Detected applied migration not resolved locally: dev labs.
If you removed this migration intentionally, run repair to mark the migration as deleted.
→ container exited, exit 1`, { sm: true, hl: [2, 3] })}
<p style="font-size:22px;margin:0">The ${c('dev')} profile adds sample-data migrations (${c('db/dev')}, Chapter 18). Without that profile, Flyway saw applied migrations missing locally and refused to boot — <b>Flyway protecting your database</b>.</p>
${vsd(
  `<p style="font-size:20px;margin:0">Reuse one database across dev and prod, or leave the active profile to “whatever the default is”.</p>`,
  `<p style="font-size:20px;margin:0"><b>One database per environment</b>, and set ${c('SPRING_PROFILES_ACTIVE')} explicitly in every compose file or Kubernetes manifest.</p>`,
)}
${box('Debugging tip', 'Check the startup log line ' + c('The following 1 profile is active: …') + ' (or secured ' + c('/actuator/env') + ') to confirm which profile and source won.', 'lam')}`,
  },

  /* 8. Health probes: liveness vs readiness vs /actuator/health */
  {
    t: 'Healthchecks an orchestrator can act on',
    body: `
${probesSvg()}
${bang(
  ['Endpoint', 'Purpose', 'Includes DB / Redis?', 'Action when DOWN'],
  [
    [c('/actuator/health/liveness'), 'Is the process stuck / broken?', '<b>No</b> (app state only)', 'Restart the container'],
    [c('/actuator/health/readiness'), 'Ready to accept HTTP traffic?', '<b>No</b> by default', 'Stop routing traffic to it'],
    [c('/actuator/health'), 'Overall system health', '<b>Yes</b> (DB, Redis, disk)', 'Fire monitoring alert'],
  ],
  { crit: true, co: 18 },
)}
${box('Never put a dependency in liveness', 'If PostgreSQL blips for 5 seconds and liveness checks DB, the orchestrator restarts <b>every instance at once</b> — turning a brief blip into a full outage.', 'do2')}`,
  },

  /* 9. Live test: stopping Redis keeps LabFlow healthy */
  {
    t: 'Measured: stopping Redis keeps LabFlow healthy',
    body: `
${term(`$ docker run … --health-cmd "curl -fsS -o /dev/null \\
    http://127.0.0.1:8080/actuator/health/readiness" --health-interval 2s …
  5.0 s  starting
 20.9 s  healthy
$ curl -s localhost:41870/actuator/health           → {"groups":["liveness","readiness"],"status":"UP"}
$ curl -s localhost:41870/actuator/health/liveness  → {"status":"UP"}
$ curl -s localhost:41870/actuator/health/readiness → {"status":"UP"}

# Stop Redis (PostgreSQL still up, cache down):
$ curl -s -w ' HTTP %{http_code}' localhost:41870/actuator/health
{"groups":["liveness","readiness"],"status":"DOWN"} HTTP 503
$ curl -s -w ' HTTP %{http_code}' localhost:41870/actuator/health/readiness
{"status":"UP"} HTTP 200
# 7 s later: docker inspect … Health.Status = healthy`, { sm: true, hl: [4, 11, 13, 14] })}
${two(
  box('Designed on purpose', 'Restarting the API will <b>not</b> fix Redis, and a cache outage should not kill the API (Lesson 17.4 shows LabFlow still answering from PostgreSQL).', 'xanh'),
  box('Enabled in 1 line', c('management.endpoint.health.probes.enabled=true') + ' exposes both probes; ' + c('eclipse-temurin:21-jre') + ' already includes ' + c('curl') + '.', 'lam'),
)}`,
  },

  /* 10. JVM inside a memory limit: cgroup defaults */
  {
    t: 'The JVM inside a memory limit (cgroup v2)',
    body: `
${two(
  bang(
    ['Container limit', 'Default MaxHeapSize', 'GC chosen'],
    [
      ['512m · 1 CPU', '128 MB (25%)', 'SerialGC'],
      ['512m · 2 CPUs', '128 MB (25%)', 'SerialGC'],
      ['1g · 1 CPU', '256 MB (25%)', 'SerialGC'],
      ['1g · 2 CPUs', '256 MB (25%)', 'SerialGC'],
      ['2g · 1 CPU', '512 MB (25%)', 'SerialGC'],
      ['2g · 2 CPUs', '512 MB (25%)', '<span class="xanh">G1GC</span>'],
    ],
    { crit: true, co: 17, hl: [5] },
  ),
  cot(
    term(`$ docker run --rm --memory 1g --cpus 2 \\
  eclipse-temurin:21-jdk java -XshowSettings:system -version
Operating System Metrics:
    Provider: cgroupv2
    Effective CPU Count: 2 · CPU Quota: 200000us
    Memory Limit: 1.00G · Memory & Swap Limit: 1.00G
$ … java -XX:MaxRAMPercentage=75 -XX:+PrintFlagsFinal -version
   size_t MaxHeapSize = 805306368  (768 MB)`, { sm: true, hl: [4, 6, 8] }),
    box('Quiet GC switch', 'Below <b>2 CPUs</b> or ~<b>1.8 GB</b>, Java picks single-threaded stop-the-world <b>SerialGC</b> instead of G1.', 'do2'),
  ),
  'r46',
)}
${memBarSvg()}`,
  },

  /* 11. OOM experiment: -Xmx3g in a 1 GB container */
  {
    t: 'When heap ignores the limit: silent exit 137',
    body: two(
      cot(
        java(`public class Mem {
  public static void main(String[] a) throws Exception {
    var rt = Runtime.getRuntime();
    System.out.println("max heap = "
      + (rt.maxMemory() >> 20) + " MB, "
      + "CPU thấy được = " + rt.availableProcessors());
    List<byte[]> giu = new ArrayList<>();
    for (int i = 1; ; i++) {
      giu.add(new byte[64 << 20]); // zero-filled
      System.out.println("đã giữ " + (i * 64) + " MB");
      Thread.sleep(50);
    }
  }
}`, { sm: true, hl: [9] }),
        box('Why pages count', 'Each ' + c('new byte[64 << 20]') + ' is zero-filled by the JVM, so Linux commits real physical RAM pages.', 'lam'),
      ),
      cot(
        term(`$ docker run --name sb-c17-oom1 --memory 1g \\
  eclipse-temurin:21-jdk java -Xmx3g Mem.java
max heap = 2969 MB, CPU thấy được = 2
…
đã giữ 704 MB
đã giữ 768 MB
đã giữ 832 MB
$ docker inspect -f "exit={{.State.ExitCode}} \\
  OOMKilled={{.State.OOMKilled}}" sb-c17-oom1
exit=137 OOMKilled=true`, { sm: true, hl: [3, 10] }),
        box('Silent kernel kill', 'Heap (832 MB) + non-heap hit the 1 GB cgroup limit → the <b>kernel</b> sent SIGKILL (128 + 9 = <b>137</b>). Zero Java stack trace, zero error log — looks like “the pod restarts randomly”.', 'do2'),
      ),
    ),
  },

  /* 12. Fix: MaxRAMPercentage + ExitOnOutOfMemoryError */
  {
    t: 'Fix: MaxRAMPercentage=75 and clean OOM exit',
    body: `
${term(`$ docker run --name sb-c17-oom2 --memory 1g eclipse-temurin:21-jdk \\
  java -XX:MaxRAMPercentage=75 -XX:+ExitOnOutOfMemoryError Mem.java
max heap = 742 MB, CPU thấy được = 2
…
đã giữ 576 MB
đã giữ 640 MB
Terminating due to java.lang.OutOfMemoryError: Java heap space
exit=3 OOMKilled=false`, { sm: true, hl: [2, 7, 8] })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Fixed ${c('-Xmx3g')} in 1 GB</b></p><p style="font-size:19px;margin:6px 0 0">JVM thinks it has 2,969 MB → container hits 1 GB → kernel kills it silently: <b>exit 137</b>, ${c('OOMKilled=true')}, zero Java logs.</p>`,
  `<p style="font-size:20px;margin:0"><b>${c('MaxRAMPercentage=75')} + ${c('ExitOnOutOfMemoryError')}</b></p><p style="font-size:19px;margin:6px 0 0">JVM respects the limit, logs <b>OutOfMemoryError: Java heap space</b>, exits cleanly with <b>code 3</b> so the orchestrator restarts a healthy process.</p>`,
)}
${box('Buildpacks & real LabFlow numbers', 'Buildpacks (Lesson 17.1) goes further — computing ' + c('-Xmx') + ' by subtracting measured non-heap: <b>391 MB</b> in 1 GB. Under real load LabFlow used <b>382 MiB</b> of its 1 GiB limit (Chapter 18).', 'lam')}`,
  },

  /* 13. PID 1 and graceful shutdown */
  {
    t: 'PID 1 and graceful shutdown: who hears SIGTERM?',
    body: `
${pid1Svg()}
${two(
  cot(
    sql(`#!/bin/sh
# "convenient" start script — forgot exec!
echo "khởi động LabFlow..."
java org.springframework.boot.loader.launch.\\
  JarLauncher "$@"`, { lang: 'bash', sm: true, hl: [4, 5] }),
    box('One-word fix in a script', 'Write ' + c('exec java … "$@"') + ' on the last line so Java <b>replaces</b> the shell as PID 1.', 'xanh'),
  ),
  cot(
    java(`@Profile("dev") @RestController
class ChamDemo {
  @GetMapping("/dev/cham")
  String cham(
      @RequestParam(defaultValue="5000") long ms)
      throws InterruptedException {
    Thread.sleep(ms);
    return "xong sau " + ms + " ms\\n";
  }
}`, { sm: true }),
  ),
)}`,
  },

  /* 14. Five shutdown runs (A–E) */
  {
    t: 'Measured: five ways to stop a container (runs A–E)',
    body: `
${bang(
  ['Run (5 s request; E = 15 s)', 'PID 1', 'docker stop', 'In-flight request', 'Exit'],
  [
    ['A. exec form (project Dockerfile)', c('java'), '4.6 s', '<span class="xanh">finished, HTTP 200</span>', '<span class="xanh">143 (SIGTERM)</span>'],
    ['B. exec + ' + c('server.shutdown=immediate'), c('java'), '0.4 s', '<span class="do">cut: Empty reply (curl 52)</span>', '143'],
    ['C. ' + c('start.sh') + ' without ' + c('exec'), c('start.sh'), '10.4 s', 'finished only because 5 s &lt; 10 s', '<span class="do">137 (SIGKILL)</span>'],
    ['D. shell form: ' + c('ENTRYPOINT java …'), c('sh'), '10.6 s', 'same as C — Java never heard it', '<span class="do">137 (SIGKILL)</span>'],
    ['E. exec form, 15 s request', c('java'), '10.6 s', '<span class="do">cut at 10 s deadline (curl 52)</span>', '<span class="do">137 (SIGKILL)</span>'],
  ],
  { crit: true, co: 17, hl: [0] },
)}
${term(`# Run A logs (Spring Boot 3.4+: graceful shutdown enabled by default)
[nio-8080-exec-1] bắt đầu một việc 5000 ms
[ionShutdownHook] Commencing graceful shutdown. Waiting for active requests to complete
[nio-8080-exec-1] xong việc 5000 ms   → [tomcat-shutdown] Graceful shutdown complete
# curl: HTTP 200 after 5.132485 s · container exit code 143 (128 + 15)`, { sm: true, hl: [3, 4] })}
${box('Run E: orchestrator deadline wins', 'Set the grace period longer than your slowest request and ' + c('spring.lifecycle.timeout-per-shutdown-phase') + ' (30&nbsp;s): ' + c('stop_grace_period') + ' (Compose), ' + c('terminationGracePeriodSeconds') + ' (K8s), or ' + c('docker stop -t') + '.', 'do2')}`,
  },

  /* 15. Runtime secrets: env vars vs mounted files + configtree */
  {
    t: 'Runtime secrets: environment variables vs files',
    body: `
${secretsSvg()}
${two(
  term(`# A) Secrets via -e env vars
$ docker run -d --name sb-c17-app \\
  -e LABFLOW_DB_PASSWORD=… -e LABFLOW_JWT_SECRET=… \\
  sb-c17-labflow:1.0.0
Started LabflowApplication in 11.375 seconds
$ docker inspect … sb-c17-app | grep -E "PASSWORD|SECRET"
LABFLOW_DB_PASSWORD=•••••   (printed in plain text!)
LABFLOW_JWT_SECRET=•••••
$ docker exec … /proc/1/environ | grep -c PASSWORD
1`, { sm: true, hl: [7, 8, 10] }),
  term(`# B) Mounted files + configtree:/run/secrets/
$ ls -l secrets/
-rw-r--r--. 19 LABFLOW_DB_PASSWORD
-rw-r--r--. 64 LABFLOW_JWT_SECRET
$ docker run -d --name sb-c17-app \\
  -v ./secrets:/run/secrets:ro \\
  -e SPRING_CONFIG_IMPORT=configtree:/run/secrets/ \\
  sb-c17-labflow:1.0.0   # Started in 11.017 seconds
$ docker inspect … | grep -cE "PASSWORD|SECRET"
0`, { sm: true, hl: [7, 10] }),
)}
<p style="font-size:20px;margin:0">With ${c('spring.config.import=configtree:/run/secrets/')}, each file name becomes a property name and its content becomes the value — ${c('${LABFLOW_DB_PASSWORD}')} resolves with <b>zero code changes</b>.</p>`,
  },

  /* 16. Hacker corner: Toyota T-Connect 2022 */
  {
    t: 'Hacker corner — Toyota T-Connect (2022)',
    body: `
${toyotaSvg()}
${two(
  box('What happened & why Git hurts', 'A subcontractor accidentally published T-Connect source code containing a <b>database access key</b> on public GitHub for almost <b>five years</b> (~296,000 customer records reachable).<br><br>A literal secret in a repo is shared with every contractor, fork and leaked laptop <b>forever</b> — deleting the line does not erase Git history.', 'do2'),
  box('Four rules for application.properties', `<ul style="margin:4px 0 0;font-size:20px">
<li>Keep placeholders with <b>no default</b>: ${c('${LABFLOW_JWT_SECRET}')}</li>
<li>Inject secrets only at <b>run time</b> (env vars or mounted files)</li>
<li>Add a secret scanner in CI — <b>gitleaks</b> (Lesson 17.3)</li>
<li>If a key ever lands in a commit, <b>rotate it immediately</b>; deleting the commit is not enough</li>
</ul>`, 'xanh'),
)}`,
  },

  /* 17. At work & compared with Node.js */
  {
    t: 'At work — and compared with Node.js',
    body: `
${icards([
  [icoRestart, 'Incident 1: “Pod restarts every few hours”', 'Run ' + c('kubectl describe pod') + ' or ' + c('docker inspect') + ' → <b>OOMKilled=true</b>. Cause: a laptop ' + c('-Xmx') + ' flag ignoring the container memory limit.'],
  [icoDrop, 'Incident 2: “Deploys drop a few requests”', 'Run ' + c('docker top') + ' → PID 1 is ' + c('sh') + ' or ' + c('start.sh') + ' without ' + c('exec') + '. Cause: ' + c('SIGTERM') + ' never reached Java, killed after 10 s.'],
], 2, { fs: 19 })}
${bang(
  ['Area', 'Spring Boot (Java 21)', 'Node.js'],
  [
    ['Configuration', 'Typed, ordered sources: CLI, env (relaxed binding), profiles, ' + c('configtree'), 'Reads ' + c('process.env') + ' directly (+ ' + c('dotenv') + ' files)'],
    ['Memory limit', 'JVM reads cgroup automatically (25% default heap); tune ' + c('MaxRAMPercentage'), 'Set V8 heap limit yourself with <span style="white-space:nowrap">' + c('--max-old-space-size') + '</span>'],
    ['PID 1 / SIGTERM', 'Identical problem — use exec form or ' + c('exec java'), 'Identical problem — measured in Node.js course 17.3'],
  ],
  { crit: true, co: 18, cap: 'Coming from Node.js? What is identical and what differs' },
)}`,
  },

  /* 18. Practice exercise + answers */
  {
    t: 'Practice: three container config challenges',
    body: `
${steps([
  `Run with ${c('--memory 768m --cpus 1')}: predict <b>MaxHeapSize</b> and GC, then set ${c('MaxRAMPercentage')} for ~512&nbsp;MB. How would you force G1?`,
  `Set ${c('SPRING_PROFILES_ACTIVE=prod')} in the environment <b>and</b> ${c('--spring.profiles.active=dev')} on the command line. Which profile wins, and how do you prove it?`,
  `Add DB to readiness (${c('management.endpoint.health.group.readiness.include=readinessState,db')}) and stop PostgreSQL for 10 s. What happens with 3 replicas behind a load balancer?`,
])}
${box('Answers', `<b>1)</b> 768 MB × 25% = <b>192 MB</b> heap and <b>SerialGC</b> (&lt; 2 CPUs). ${c('-XX:MaxRAMPercentage=66')} gives ≈ <b>507 MB</b>. Force G1 with ${c('-XX:+UseG1GC')} (on 1 CPU its parallel phases have 1 thread, so JVM avoids it by default).<br><b>2)</b> <b>dev</b> wins (CLI &gt; env). Startup log proves it: ${c('The following 1 profile is active: "dev"')}.<br><b>3)</b> All 3 replicas turn unready at once → load balancer has <b>zero targets</b> and returns <b>502/503</b> even for cached reads that never touch DB. Keep DB out of readiness; alert on ${c('/actuator/health')}.`, 'xanh')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself — interview ready',
    giua: true,
    body: `
<ol style="font-size:23px">
  <li>Your Spring Boot container exits with code <b>137</b> and ${c('OOMKilled=true')}. Who killed it, and which two JVM flags fix sizing and error visibility?</li>
  <li>What is the difference between <b>liveness</b> and <b>readiness</b> probes — and why do dependencies usually belong in neither?</li>
  <li>Why do in-flight requests fail with ${c('Empty reply')} and exit <b>137</b> during deploys, and how do you fix both container and orchestrator?</li>
</ol>
${box('Answers', `<b>1)</b> The <b>kernel</b> killed it (128 + SIGKILL 9). Use ${c('-XX:MaxRAMPercentage=75')} (25% non-heap) + <span style="white-space:nowrap">${c('-XX:+ExitOnOutOfMemoryError')}</span> (clear log, exit 3).<br><b>2)</b> Liveness = “restart me”; readiness = “send me traffic”. Restarting API instances cannot fix a down DB/Redis — alert on ${c('/actuator/health')} instead.<br><b>3)</b> PID 1 is a shell that ignores ${c('SIGTERM')}. Use exec-form ${c('ENTRYPOINT ["java", …]')} or ${c('exec java …')}, keep graceful shutdown on, and extend the grace period.`, 'xanh')}
<p class="nho" style="margin:0"><b>Key terms:</b> relaxed binding · property source precedence · liveness/readiness probe · cgroup limit · MaxRAMPercentage · OOMKilled (137) · graceful shutdown (143) · configtree</p>`,
  },

  /* 20. Summary */
  {
    t: 'Summary',
    giua: true,
    body: `
<ul style="font-size:21px;gap:6px">
  <li>${c('localhost')} in a container is the container itself — reach DB (${c('db')}) &amp; Redis (${c('redis')}) by Docker service name</li>
  <li>Precedence: <b>CLI &gt; env</b> (relaxed binding ${c('SPRING_X_Y')} ⇒ ${c('spring.x.y')}) <b>&gt; profiles &gt; application.properties</b>; set profiles explicitly</li>
  <li>Healthcheck on <b>readiness</b>: Redis down ⇒ ${c('/actuator/health')} 503, readiness 200, container stays healthy on purpose</li>
  <li>1 GB container ⇒ <b>256 MB heap + SerialGC</b>; ${c('-Xmx3g')} ⇒ silent <b>exit 137</b>; ${c('MaxRAMPercentage=75')} + ${c('ExitOnOutOfMemoryError')} ⇒ <b>exit 3</b></li>
  <li>Exec-form ${c('ENTRYPOINT')} (or ${c('exec java')}) puts Java at <b>PID 1</b> to catch ${c('SIGTERM')} &amp; drain in-flight requests (<b>exit 143</b>)</li>
  <li>Secrets: env vars minimum, <b>mounted files + configtree</b> safer; never commit literals — <b>Toyota T-Connect 2022</b></li>
</ul>
${box('Next — Lesson 17.3', 'Continuous Integration with <b>GitHub Actions</b> for Spring Boot — automated tests, Docker builds, and <b>gitleaks</b> secret scanning.', 'lam')}`,
  },
]);
