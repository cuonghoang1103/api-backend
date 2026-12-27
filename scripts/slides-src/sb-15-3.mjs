/**
 * sb-15-3 — Spring Boot · Chapter 15 · Lesson 15.3 "Structured logs and tracing" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (LabFlow: Spring Boot 4.1.2, Micrometer Tracing 1.7.2, OpenTelemetry 1.62.0,
 * Spring Modulith 2.1.3 + Jaeger 2.23.0). Mọi mã nguồn và output lấy từ bài web.
 */
import {
  lamDeck, java, yml, json, term, bang, two, cot, box, icards, iconSvg, vsd, flow, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-15-3',
  code: 'SB 15.3',
  title: 'Structured logs and tracing',
  sub: 'JSON logs · MDC · OpenTelemetry · async context · secret leaks',
};

/* SVG 1 (Slide 3): Ẩn dụ đời thường — lượt khám tại phòng khám (số thứ tự, dòng thời gian, không ghi mã PIN). */
const clinicVisit = () => `<svg viewBox="0 0 1110 276" width="1110" height="276" font-family="Arial">
  <defs>
    <marker id="mc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <g>
    <rect x="8" y="16" width="232" height="162" rx="13" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="124" y="64" text-anchor="middle" font-size="38">🛎️</text>
    <text x="124" y="98" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1. Reception</text>
    <text x="124" y="124" text-anchor="middle" font-size="16" fill="#555">issues ticket at door</text>
    <rect x="74" y="138" width="100" height="28" rx="6" fill="#e08a1e"/>
    <text x="124" y="158" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Ticket #42</text>
  </g>
  <line x1="242" y1="97" x2="290" y2="97" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc)"/>
  <g>
    <rect x="294" y="16" width="232" height="162" rx="13" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="410" y="64" text-anchor="middle" font-size="38">🩺</text>
    <text x="410" y="98" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2. Nurse</text>
    <text x="410" y="124" text-anchor="middle" font-size="16" fill="#555">logs vitals · 4 min</text>
    <rect x="360" y="138" width="100" height="28" rx="6" fill="#e08a1e"/>
    <text x="410" y="158" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Ticket #42</text>
  </g>
  <line x1="528" y1="97" x2="576" y2="97" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc)"/>
  <g>
    <rect x="580" y="16" width="232" height="162" rx="13" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="696" y="64" text-anchor="middle" font-size="38">🔬</text>
    <text x="696" y="98" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">3. Lab</text>
    <text x="696" y="124" text-anchor="middle" font-size="16" fill="#555">blood test · 12 min</text>
    <rect x="646" y="138" width="100" height="28" rx="6" fill="#e08a1e"/>
    <text x="696" y="158" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Ticket #42</text>
  </g>
  <line x1="814" y1="97" x2="862" y2="97" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc)"/>
  <g>
    <rect x="866" y="16" width="236" height="162" rx="13" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
    <text x="984" y="64" text-anchor="middle" font-size="38">💊</text>
    <text x="984" y="98" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">4. Pharmacy</text>
    <text x="984" y="124" text-anchor="middle" font-size="16" fill="#555">prescription · 3 min</text>
    <rect x="934" y="138" width="100" height="28" rx="6" fill="#e08a1e"/>
    <text x="984" y="158" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Ticket #42</text>
  </g>
  <rect x="8" y="200" width="714" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="365" y="228" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Ticket #42 = Request ID  ·  Visit timeline = Trace &amp; Spans</text>
  <text x="365" y="254" text-anchor="middle" font-size="16" fill="#555">Look up one ticket to read the whole visit in order and spot slow rooms</text>
  <rect x="740" y="200" width="362" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="921" y="228" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">🚫 Never write your bank PIN</text>
  <text x="921" y="254" text-anchor="middle" font-size="16" fill="#555">Never log passwords or tokens</text>
</svg>`;

/* SVG 2 (Slide 7): Chuỗi filter và vòng đời MDC trên luồng Tomcat. */
const mdcLifecycle = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs>
    <marker id="ma" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="mr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <text x="328" y="18" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">HIGHEST_PRECEDENCE + 2</text>
  <g>
    <rect x="4" y="28" width="190" height="108" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="99" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. HTTP Obs.</text>
    <text x="99" y="86" text-anchor="middle" font-size="16" fill="#444">Spring filter</text>
    <text x="99" y="110" text-anchor="middle" font-size="16" fill="#444">opens Span</text>
  </g>
  <line x1="195" y1="82" x2="222" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#ma)"/>
  <g>
    <rect x="226" y="28" width="204" height="108" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="328" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2. MaRequest</text>
    <text x="328" y="86" text-anchor="middle" font-size="16" fill="#444">validate ID regex</text>
    <text x="328" y="110" text-anchor="middle" font-size="16" fill="#444">MDC.put(requestId)</text>
  </g>
  <line x1="431" y1="82" x2="458" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#ma)"/>
  <g>
    <rect x="462" y="28" width="196" height="108" rx="11" fill="#fdf0ee" stroke="#b85a2b" stroke-width="2.5"/>
    <text x="560" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Security</text>
    <text x="560" y="86" text-anchor="middle" font-size="16" fill="#444">verifies JWT</text>
    <text x="560" y="110" text-anchor="middle" font-size="16" fill="#444">401/403 have ID!</text>
  </g>
  <line x1="659" y1="82" x2="686" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#ma)"/>
  <g>
    <rect x="690" y="28" width="198" height="108" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="789" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">4. NguoiDungMdc</text>
    <text x="789" y="86" text-anchor="middle" font-size="16" fill="#444">reads JWT uid</text>
    <text x="789" y="110" text-anchor="middle" font-size="16" fill="#444">MDC.put(userId)</text>
  </g>
  <line x1="889" y1="82" x2="916" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#ma)"/>
  <g>
    <rect x="920" y="28" width="186" height="108" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="1013" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">5. Controller</text>
    <text x="1013" y="86" text-anchor="middle" font-size="16" fill="#444">all log lines</text>
    <text x="1013" y="110" text-anchor="middle" font-size="16" fill="#444">carry both IDs</text>
  </g>
  <rect x="4" y="168" width="286" height="74" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="147" y="196" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">Response headers returned</text>
  <text x="147" y="224" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">X-Request-Id · X-Trace-Id</text>
  <path d="M1013,137 L1013,154 L328,154 L328,140" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#mr)"/>
  <rect x="314" y="168" width="792" height="74" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="710" y="196" text-anchor="middle" font-size="16" font-weight="800" font-family="Menlo,monospace" fill="#a52a1d">finally { MDC.remove("userId"); MDC.remove("requestId"); }</text>
  <text x="710" y="224" text-anchor="middle" font-size="16" fill="#555">Tomcat reuses threads — clear MDC before the thread serves another user</text>
</svg>`;

/* SVG 3 (Slide 9): Giải phẫu Trace, Span, traceparent và OTLP. */
const traceAnatomy = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="mt2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="4" y="4" width="716" height="264" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="22" y="34" font-size="19" font-weight="800" fill="#b85a2b">One Trace  (shared traceId = 58e0afe5…)</text>
  <rect x="22" y="48" width="680" height="34" rx="7" fill="#336791"/>
  <text x="36" y="71" font-size="16" font-weight="700" fill="#fff">Span A (root): http post /api/v1/bookings</text>
  <line x1="40" y1="82" x2="40" y2="112" stroke="#888" stroke-width="2"/>
  <line x1="40" y1="112" x2="54" y2="112" stroke="#888" stroke-width="2"/>
  <rect x="54" y="96" width="176" height="32" rx="7" fill="#b85a2b"/>
  <text x="142" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Span B: security</text>
  <rect x="242" y="96" width="460" height="32" rx="7" fill="#2f7d4f"/>
  <text x="256" y="118" font-size="16" font-weight="700" fill="#fff">Span C: labflow.booking.create  (parent = A)</text>
  <line x1="258" y1="128" x2="258" y2="158" stroke="#888" stroke-width="2"/>
  <line x1="258" y1="158" x2="272" y2="158" stroke="#888" stroke-width="2"/>
  <rect x="272" y="142" width="146" height="32" rx="7" fill="#e08a1e"/>
  <text x="345" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Redis evalsha</text>
  <rect x="430" y="142" width="136" height="32" rx="7" fill="#336791"/>
  <text x="498" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SQL queries</text>
  <rect x="578" y="142" width="124" height="32" rx="7" fill="#6f42c1"/>
  <text x="640" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Catalog</text>
  <rect x="502" y="186" width="200" height="32" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 3"/>
  <text x="602" y="208" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Async Notification</text>
  <text x="22" y="248" font-size="16" fill="#555">Each span records: spanId · parentSpanId · start · duration · attributes</text>
  <line x1="720" y1="204" x2="748" y2="204" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mt2)"/>
  <rect x="752" y="4" width="354" height="122" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="929" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Across services: W3C header</text>
  <text x="929" y="68" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#333">traceparent: 00-&lt;traceId&gt;-…</text>
  <text x="929" y="102" text-anchor="middle" font-size="16" fill="#555">Spring &amp; Node join the same trace</text>
  <rect x="752" y="146" width="354" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="929" y="176" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Export via OTLP (port 4318)</text>
  <text x="929" y="208" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">POST /v1/traces → Jaeger</text>
  <text x="929" y="240" text-anchor="middle" font-size="16" fill="#555">or Grafana Tempo / OTel Collector</text>
</svg>`;

/* SVG 4 (Slide 11): Biểu đồ lấy mẫu 10% mặc định vs 100%. */
const samplingChart = () => `<svg viewBox="0 0 1110 170" width="1110" height="170" font-family="Arial">
  <text x="0" y="46" font-size="18" font-weight="800" fill="#b85a2b">Default (0.1)</text>
  <rect x="160" y="18" width="720" height="44" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <rect x="160" y="18" width="68" height="44" rx="7" fill="#e08a1e"/>
  <text x="194" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">19</text>
  <text x="554" y="46" text-anchor="middle" font-size="16" fill="#245077">181 requests: traceId in logs &amp; header, NOT exported</text>
  <text x="898" y="46" font-size="18" font-weight="800" fill="#b85a2b">19 / 200 in Jaeger</text>
  <text x="0" y="114" font-size="18" font-weight="800" fill="#1f6b40">Set to 1.0</text>
  <rect x="160" y="86" width="720" height="44" rx="7" fill="#2f7d4f"/>
  <text x="520" y="115" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">All 200 traces exported to Jaeger (100 %)</text>
  <text x="898" y="114" font-size="18" font-weight="800" fill="#1f6b40">200 / 200 in Jaeger</text>
  <text x="160" y="158" font-size="16" fill="#666">Measured on LabFlow: 200 × GET /api/v1/labs → Jaeger 2.23.0</text>
</svg>`;

/* SVG 5 (Slide 12): Thác thời gian thật của trace đặt phòng (31 span, 41.8 ms HTTP + 8.9 ms async). */
const bookingWaterfall = () => {
  const x0 = 340, pxPerMs = 14;
  const rows = [
    ['http post /api/v1/bookings', 0.0, 41.8, '#336791', '41.8 ms (31 spans)', false],
    ['↳ security filterchain', 0.2, 1.1, '#b85a2b', '1.1 ms (JWT 0.6 + authz 0.1)', false],
    ['↳ Shared > GioiHan (Redis)', 2.3, 0.8, '#e08a1e', '0.8 ms (evalsha 0.4 ms)', false],
    ['↳ labflow.booking.create', 3.1, 37.5, '#2f7d4f', '37.5 ms', false],
    ['  ↳ advisory_lock + idemp.', 3.6, 1.6, '#336791', 'lock 0.3 ms · idemp 0.3 ms', false],
    ['  ↳ Catalog > timTheoMa', 5.4, 4.4, '#6f42c1', '4.4 ms (cache get 0.3 + SQL 0.4)', false],
    ['  ↳ quota + insert + EVENT_PUB', 10.6, 3.3, '#336791', '0.5 + 0.4 + 0.3 ms · commit', false],
    ['  ↳ Notification > khiDat', 40.6, 8.9, '#c0392b', '8.9 ms (other thread, after commit!)', true],
    ['    ↳ PROCESSING · insert · DONE', 41.3, 6.6, '#c0392b', '3 JDBC conn + 3 SQL', true],
  ];
  let s = `<svg viewBox="0 0 1110 382" width="1110" height="382" font-family="Arial">`;
  [0, 10, 20, 30, 40, 50].forEach((ms) => {
    const x = x0 + ms * pxPerMs;
    s += `<line x1="${x}" y1="30" x2="${x}" y2="352" stroke="#e5e5e5" stroke-width="1.5"/>`;
    s += `<text x="${x}" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#666">${ms} ms</text>`;
  });
  const xCommit = x0 + 40.6 * pxPerMs;
  s += `<line x1="${xCommit}" y1="30" x2="${xCommit}" y2="354" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4"/>`;
  s += `<text x="${xCommit}" y="374" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">40.6 ms: commit → async</text>`;
  rows.forEach(([lbl, start, dur, mau, note, leftNote], i) => {
    const y = 38 + i * 35;
    const bx = x0 + start * pxPerMs;
    const bw = Math.max(8, dur * pxPerMs);
    if (i % 2 === 1) s += `<rect x="4" y="${y - 4}" width="1102" height="33" rx="4" fill="#fafafa"/>`;
    s += `<text x="10" y="${y + 19}" font-size="16" font-weight="${i === 0 || i === 3 || i === 7 ? '800' : '400'}" fill="${i === 7 ? '#a52a1d' : '#333'}">${lbl}</text>`;
    s += `<rect x="${bx.toFixed(1)}" y="${y + 1}" width="${bw.toFixed(1)}" height="22" rx="4" fill="${mau}" ${leftNote ? 'fill-opacity=".85" stroke="#a52a1d" stroke-width="1.5"' : ''}/>`;
    if (leftNote) {
      s += `<text x="${(Math.min(bx, xCommit) - 10).toFixed(1)}" y="${y + 18}" text-anchor="end" font-size="16" font-weight="700" fill="#a52a1d">${note}</text>`;
    } else {
      s += `<text x="${(bx + bw + 8).toFixed(1)}" y="${y + 18}" font-size="16" font-weight="${i === 0 || i === 3 ? '800' : '400'}" fill="#444">${note}</text>`;
    }
  });
  return s + '</svg>';
};

/* SVG 6 (Slide 13): Khoảng đứt ThreadLocal giữa luồng HTTP và luồng nền TaskExecutor. */
const asyncGap = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs>
    <marker id="ag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="6" y="10" width="318" height="280" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="165" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">HTTP Request Thread</text>
  <text x="165" y="68" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">nio-8080-exec-4</text>
  <rect x="26" y="84" width="278" height="118" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="165" y="110" text-anchor="middle" font-size="17" font-weight="800" fill="#336791">ThreadLocal context</text>
  <text x="40" y="138" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">traceId   = b3c166ca…</text>
  <text x="40" y="164" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">requestId = ho-tro-2…</text>
  <text x="40" y="190" font-size="16" font-family="Menlo,monospace" fill="#245077">userId    = 2</text>
  <text x="165" y="238" text-anchor="middle" font-size="17" font-weight="800" fill="#333">BookingController</text>
  <text x="165" y="264" text-anchor="middle" font-size="16" fill="#555">publishes BookingCreated</text>
  <line x1="325" y1="80" x2="352" y2="80" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#ar)"/>
  <line x1="754" y1="80" x2="781" y2="80" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#ar)"/>
  <rect x="357" y="26" width="396" height="106" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="56" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ Default (propagate-context=false)</text>
  <text x="555" y="84" text-anchor="middle" font-size="16" fill="#555">ThreadLocals stay on HTTP thread</text>
  <text x="555" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Async log prints [|] — orphaned!</text>
  <line x1="325" y1="214" x2="352" y2="214" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ag)"/>
  <line x1="754" y1="214" x2="781" y2="214" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ag)"/>
  <rect x="357" y="150" width="396" height="132" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="180" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ ContextPropagatingTaskDecorator</text>
  <text x="555" y="208" text-anchor="middle" font-size="16" fill="#333">1. Snapshot trace + registered MDC</text>
  <text x="555" y="234" text-anchor="middle" font-size="16" fill="#333">2. Restore on task-1 before run()</text>
  <text x="555" y="260" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">3. Clear in finally after run()</text>
  <rect x="786" y="10" width="318" height="280" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="945" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Task Executor Thread</text>
  <text x="945" y="68" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">task-1 / task-2</text>
  <rect x="806" y="84" width="278" height="58" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="945" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Without propagation:</text>
  <text x="945" y="132" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">[|]  ThongBao</text>
  <rect x="806" y="154" width="278" height="58" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="945" y="178" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">With decorator + accessor:</text>
  <text x="945" y="202" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">[b3c166ca|ho-tro-2]</text>
  <text x="945" y="242" text-anchor="middle" font-size="17" font-weight="800" fill="#333">@ApplicationModuleListener</text>
  <text x="945" y="268" text-anchor="middle" font-size="16" fill="#555">sends confirmation email</text>
</svg>`;

/* Icon nét mảnh dùng cho icards. */
const icoTag = iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>', '#336791');
const icoLink = iconSvg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', '#b85a2b');
const icoSend = iconSvg('<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>', '#2f7d4f');
const icoChart = iconSvg('<path d="M3 3v18h18"/><path d="M7 15l4-4 4 3 5-7"/>', '#e08a1e');
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#336791');
const icoBox = iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05"/><path d="M12 22.08V12"/>', '#2f7d4f');
const icoRadar = iconSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>', '#b85a2b');
const icoBug = iconSvg('<path d="M8 2l1.88 1.88M14.12 3.88L16 2"/><path d="M9 7.13v-1a3 3 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6z"/><path d="M12 20v-9M6.53 9C4.6 8.8 3 7.1 3 5M6 13H2M3 21c0-2.1 1.7-3.9 3.8-4M20.97 5c0 2.1-1.6 3.8-3.5 4M22 13h-4M17.2 17c2.1.1 3.8 1.9 3.8 4"/>', '#c0392b');
const icoKey = iconSvg('<circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6"/><path d="M15.5 7.5l3 3L22 7l-3-3"/>', '#b85a2b');
const icoLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 15 — Observability', bai: '15.3' }, [
  {
    cover: true,
    t: 'Structured logs<br>&amp; tracing',
    sub: 'JSON logs, MDC, OpenTelemetry spans &amp; async context —<br>and why DEBUG can leak real passwords.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${flow([
      { t: '1. Metrics', s: 'alert: p95 jumped at 10:05', mau: '#336791' },
      { t: '2. Traces', s: 'locate: which span was slow', mau: '#e08a1e' },
      { t: '3. Logs', s: 'explain: user, SQL, error detail', mau: '#2f7d4f' },
    ], { w: 1110, h: 118, fs: 21 })}
<ul>
<li>How plain-text logs get <b>forged</b> (log injection, CWE-117) — and how <b>one property</b> switches to JSON</li>
<li>Attaching ${c('requestId')} and ${c('userId')} to every log line with <b>MDC</b> (and cleaning up safely)</li>
<li>Reading a real <b>31-span Jaeger trace</b> — plus Boot’s <b>10 % default sampling</b> trap</li>
<li>Why background threads forget context (<b>4 measured variants</b>) and how starters replace beans</li>
<li>Why Spring’s own <b>DEBUG/TRACE</b> logs print real passwords &amp; JWTs — and how to drop leaks to <b>0</b></li>
</ul>
${box('Measured live on LabFlow', 'Spring Boot <b>4.1.2</b> · Micrometer Tracing <b>1.7.2</b> · OpenTelemetry <b>1.62.0</b> · Spring Modulith <b>2.1.3</b> + Jaeger <b>2.23.0</b> — every log line, trace and count in this deck is real output.', 'lam')}`,
  },

  {
    t: 'Everyday picture first: a clinic visit',
    body: `${clinicVisit()}
<p style="font-size:22px;margin:0">At a clinic you receive one ticket number at the door. Every room writes that number beside what it did — and nobody writes your bank PIN into the clinic notebook.</p>
${two(
  box('From metrics to one story', 'Metrics say <i>“p95 jumped at 10:05”</i>. Logs and traces tell the story of <b>one</b> request: which user, which lab, which SQL, which background email.', 'lam'),
  box('Three ingredients', 'Every line carries the same <b>requestId &amp; traceId</b>, the format is <b>machine-readable</b> (JSON), and <b>no secret</b> ever lands inside.', 'xanh'),
)}`,
  },

  {
    t: 'Plain text logs can be forged (CWE-117)',
    body: `${java(`// identity/internal/AuthController.java
@PostMapping("/login")
Token dangNhap(@Valid @RequestBody DangNhap r) {
  Account a = accounts.findByEmail(r.email().trim().toLowerCase())
    .filter(x -> pe.matches(r.password(), x.getPasswordHash()))
    .orElseThrow(() -> {
      thatBai.increment();
      log.warn("đăng nhập thất bại cho {}", r.email()); // client input!
      return new LoiNghiepVu(HttpStatus.UNAUTHORIZED, "BAD_CREDENTIALS", …);
    });`, { sm: true, hl: [8] })}
${term(`$ GIA='x@fpt.edu.vn\\n10:31:02.118 INFO […exec-7] AuthController … : đăng nhập thành công cho manager@…'
$ curl -s -w 'HTTP %{http_code}\\n' -d "{\\"email\\":\\"$GIA\\",…}" $API/api/v1/auth/login
HTTP 401
$ docker logs labflow | grep -B0 -A1 'đăng nhập thất bại' | tail -2
14:55:52.531 WARN  […exec-3] AuthController [4a94424f|c404327b] : đăng nhập thất bại cho x@fpt.edu.vn
10:31:02.118 INFO  […exec-7] AuthController [        |        ]: đăng nhập thành công cho manager@fpt.edu.vn`, { sm: true, hl: [6], title: '15.3a · plain-text console pattern (real run, trimmed)' })}
${box('Log injection — CWE-117', 'Logback wrote the client’s <code class="i">\\n</code> as a real newline. Line 2 looks identical to a real login — hiding attacks, framing another user, or breaking log parsers.', 'do2')}`,
  },

  {
    t: 'The fix: one-line JSON structured logs (ECS)',
    body: `${two(
      json(`{
  "@timestamp": "2026-11-24T14:56:07.839732797Z",
  "log": { "level": "WARN",
           "logger": "vn.labflow.identity.internal.AuthController" },
  "process": { "pid": 1,
               "thread": { "name": "http-nio-8080-exec-1" } },
  "service": { "name": "labflow", "node": {} },
  "message": "đăng nhập thất bại cho x@…\\n10:31:02.118 INFO …",
  "traceId": "1eaf43b395a9e73f79f4289355376feb",
  "spanId": "95a5fa08a66c761c",
  "requestId": "3c45efa9-88e1-4bab-bf57-442bb3019ccb",
  "ecs": { "version": "8.11" }
}`, { sm: true, hl: [8, 9, 10, 11] }),
      cot(
        yml(`# application-prod.properties (Boot 3.4+)
logging.structured.format.console=ecs`, { sm: true }),
        box('Escaped, never split', 'The same forged input becomes <b>one JSON event</b>: <code class="i">\\n</code> stays escaped inside <code class="i">message</code>.', 'xanh'),
        box('Indexed fields for free', 'Loki, Elasticsearch &amp; CloudWatch index <code class="i">traceId</code>, <code class="i">spanId</code> and MDC <code class="i">requestId</code> — query <code class="i">requestId="…"</code> instead of grep.', 'lam'),
        `<p class="nho" style="margin:0">Built-in formats: <b>ecs</b> (Elastic), <b>logstash</b>, <b>gelf</b> (Graylog).</p>`,
      ),
      'r64',
    )}`,
  },

  {
    t: 'Plain text vs JSON structured logs',
    body: `${vsd(
      `<p style="font-size:19px;margin:0"><b>Why plain text breaks in production</b></p><ul style="font-size:18px;margin-top:6px"><li>Client <code class="i">\\n</code> injects fake log lines (CWE-117)</li><li>Multi-line stack traces split into broken records</li><li>Fragile regex / <code class="i">grep</code> across containers</li></ul>`,
      `<p style="font-size:19px;margin:0"><b>JSON (ECS) wherever a machine reads logs</b></p><ul style="font-size:18px;margin-top:6px"><li>1 event = 1 JSON line; control chars escaped</li><li>Level, logger, thread, <code class="i">traceId</code>, MDC auto-parsed</li><li>Instant filtering in Loki / Elastic / CloudWatch</li></ul>`,
      '✗ Plain text in prod',
      '✓ Structured JSON in prod',
    )}
${bang(['Criterion', 'Dev console pattern', 'Prod JSON (ecs / logstash / gelf)'], [
  ['Human reading', 'Easy on a local terminal (8-char IDs)', 'Compact JSON (pipe to <code class="i">jq .</code> when needed)'],
  ['Log injection', '<span class="do">Vulnerable</span> — raw newline splits lines', '<span class="xanh">Neutralised</span> — escaped inside <code class="i">message</code>'],
  ['Search &amp; alerts', 'Slow text grep, fragile regex', 'Indexed fields (<code class="i">requestId</code>, <code class="i">log.level</code>)'],
  ['Boot config', '<code class="i">logging.pattern.console=…</code>', '<code class="i">logging.structured.format.console=ecs</code>'],
], { crit: true, co: 19 })}`,
  },

  {
    t: 'One id per request: how MDC works',
    body: `${mdcLifecycle()}
${two(
  cot(
    box('Validate incoming X-Request-Id', 'Accept only <code class="i">[A-Za-z0-9-]{8,64}</code> — otherwise the header itself is a log-injection channel.', 'do2'),
    term(`$ curl -s -D - -H 'X-Request-Id: abc def;rm -rf' \\
    $API/api/v1/labs | grep -i x-request-id
X-Request-Id: e5fc1608-e4d7-4370-a25d-7509c5726d48`, { sm: true, hl: [3], title: 'invalid header → replaced with UUID' }),
  ),
  cot(
    box('Why HIGHEST_PRECEDENCE + 2?', 'Runs <b>after</b> Spring’s HTTP observation filter (span already open, so <code class="i">X-Trace-Id</code> exists) and <b>before</b> Spring Security (so even 401/403 carry <code class="i">requestId</code>).', 'lam'),
    box('MDC = Mapped Diagnostic Context', 'A small per-thread map printed by Logback on every log line — <b>always clear it in <code class="i">finally</code></b>.', 'xanh'),
  ),
)}`,
  },

  {
    t: 'Writing the MDC filters safely',
    body: `${two(
      cot(
        `<div class="tcap">QuanSatCauHinh.MaRequest (OncePerRequestFilter)</div>`,
        java(`static final Pattern HOP_LE =
  Pattern.compile("[A-Za-z0-9-]{8,64}");
@Override protected void doFilterInternal(...) {
  String id = req.getHeader("X-Request-Id");
  if (id == null || !HOP_LE.matcher(id).matches())
    id = UUID.randomUUID().toString();
  MDC.put("requestId", id);
  res.setHeader("X-Request-Id", id);
  if (s != null) // from tracer.currentSpan()
    res.setHeader("X-Trace-Id", s.context().traceId());
  try { chain.doFilter(req, res); }
  finally { MDC.remove("requestId"); }
}`, { sm: true, hl: [2, 7, 10, 12] }),
        box('Filter registration', 'Registered via <code class="i">FilterRegistrationBean</code> with order <code class="i">Ordered.HIGHEST_PRECEDENCE + 2</code>.', 'lam'),
      ),
      cot(
        `<div class="tcap">NguoiDungMdc (runs after Spring Security JWT)</div>`,
        java(`class NguoiDungMdc extends OncePerRequestFilter {
  @Override protected void doFilterInternal(...) {
    var a = SecurityContextHolder.getContext()
        .getAuthentication();
    if (a != null && a.getPrincipal() instanceof Jwt j
        && j.getClaim("uid") != null) {
      String uid = String.valueOf(j.getClaim("uid"));
      MDC.put("userId", uid);
    }
    try { chain.doFilter(req, res); }
    finally { MDC.remove("userId"); }
  }
}`, { sm: true, hl: [8, 11] }),
        box('Two rules for NguoiDungMdc', '<b>1.</b> Store account <code class="i">uid</code>, <b>not email</b> (avoid PII on every log line).<br><b>2.</b> Do <b>NOT</b> put <code class="i">@Component</code> — Boot would register it twice, once <i>before</i> Security.', 'do2'),
      ),
    )}`,
  },

  {
    t: 'Traces & spans: anatomy of one request',
    body: `${traceAnatomy()}
${icards([
  [icoTag, 'Trace & Span', 'A <b>trace</b> is one request’s journey; each <b>span</b> is one step (HTTP, filter, SQL, module call) linked by parent ID.'],
  [icoLink, 'W3C traceparent', 'Standard HTTP header carrying <code class="i">traceId</code> and parent <code class="i">spanId</code> across service hops.'],
  [icoSend, 'OTLP (:4318)', 'OpenTelemetry’s wire protocol exporting spans to Jaeger, Grafana Tempo or an OTel Collector.'],
], 3, { fs: 18 })}`,
  },

  {
    t: 'Auto-instrumentation in Spring Boot 4',
    body: `${icards([
  [icoRadar, 'spring-boot-starter-opentelemetry', 'Bridges Micrometer Tracing → OpenTelemetry and exports spans over OTLP. Set <code class="i">management.otlp.metrics.export.enabled=false</code> when Prometheus scrapes metrics.'],
  [icoChart, 'micrometer-registry-prometheus', 'Exposes <code class="i">/actuator/prometheus</code> for metrics scraping (Lesson 15.2) alongside OTLP tracing.'],
  [icoDb, 'datasource-micrometer-spring-boot', 'Version <b>2.3.1</b> — automatically creates a span for every JDBC connection, SQL query and result set.'],
  [icoBox, 'spring-modulith-starter-insight', 'Runtime scope — creates a span whenever a call crosses a module boundary (booking → catalog → notification).'],
], 2, { fs: 18 })}
${yml(`# application.properties — zero hand-written spans needed
management.tracing.sampling.probability=\${LABFLOW_TRACE_SAMPLING:0.1}
management.opentelemetry.tracing.export.otlp.endpoint=\${LABFLOW_OTLP_ENDPOINT:http://localhost:4318/v1/traces}
management.otlp.metrics.export.enabled=false`, { sm: true, hl: [2, 3] })}`,
  },

  {
    t: 'Measured: Boot’s 10 % default trace sampling',
    body: `${term(`## Default: management.tracing.sampling.probability=0.1
$ for i in $(seq 200); do curl -s -o /dev/null $API/api/v1/labs; done
200 request GET /api/v1/labs ⇒ Jaeger có 19 trace
## With management.tracing.sampling.probability=1.0
$ for i in $(seq 200); do curl -s -o /dev/null $API/api/v1/labs; done
200 request GET /api/v1/labs ⇒ Jaeger có 200 trace`, { sm: true, hl: [3, 6], title: '15.3c · sampling test on LabFlow + Jaeger 2.23.0' })}
${samplingChart()}
${two(
  box('Why a traceId can be missing in Jaeger', 'The other 181 requests still got a <code class="i">traceId</code> (in logs &amp; <code class="i">X-Trace-Id</code>) — Boot simply did not export their spans.', ''),
  box('Choosing the rate', 'Use <b>1.0</b> in dev &amp; low traffic. In prod, pick a deliberate rate (cost vs coverage) or use <b>tail sampling</b> at a collector.', 'xanh'),
)}`,
  },

  {
    t: 'Real booking trace in Jaeger: 31 spans, 41.8 ms',
    body: `${bookingWaterfall()}
${box('No more guessing “probably the database”', 'Trace <code class="i">58e0afe5…</code> shows security (1.1 ms), Redis <code class="i">evalsha</code> (0.4 ms), <code class="i">Catalog</code> cache + SQL (4.4 ms), booking SQL + <code class="i">EVENT_PUBLICATION</code>, and the after-commit <code class="i">Notification</code> on another thread — <b>the longest span tells you where time went</b>.', 'xanh')}`,
  },

  {
    t: 'The background thread forgets: async context',
    body: `${asyncGap()}
${box('The half-fix trap', 'Setting <code class="i">spring.task.execution.propagate-context=true</code> attaches <code class="i">ContextPropagatingTaskDecorator</code>, which only copies keys registered with <code class="i">ContextRegistry</code>. Tracing registers itself — <b>your custom MDC keys (<code class="i">requestId</code>, <code class="i">userId</code>) do not</b>.', '')}`,
  },

  {
    t: 'Four measured async propagation variants',
    body: `${bang(['Run & config', 'HTTP thread (nio-8080)', 'Async thread (task-*)', 'Result'], [
  ['<b>1</b> · Boot default (<code class="i">false</code>), no insight', '<code class="i">[840173ac|ho-tro-2]</code>', '<code class="i">[|]</code>', '<span class="do">Orphaned</span> — lost both'],
  ['<b>1b</b> · <code class="i">propagate-context=true</code> only', '<code class="i">[da26f887|ho-tro-2]</code>', '<code class="i">[da26f887|]</code>', '<span class="do">Half-fixed</span> — lost requestId'],
  ['<b>2</b> · <code class="i">true</code> + register MDC accessor', '<code class="i">[b3c166ca|ho-tro-2]</code>', '<code class="i">[b3c166ca|ho-tro-2]</code>', '<span class="xanh">Complete</span> — LabFlow config'],
  ['<b>3</b> · <code class="i">false</code> + <code class="i">modulith-insight</code>', '<code class="i">[76624a1c|ho-tro-2]</code>', '<code class="i">[76624a1c|ho-tro-2]</code>', 'Starter installed its own!'],
], { crit: true, hl: [2], co: 18 })}
${two(
  cot(
    yml(`spring.task.execution.propagate-context=true`, { sm: true }),
    java(`// QuanSatCauHinh constructor — register custom MDC keys
ContextRegistry.getInstance()
  .registerThreadLocalAccessor(
    new Slf4jThreadLocalAccessor("requestId", "userId"));`, { sm: true, hl: [4] }),
  ),
  box('Warning on Run 3 (hidden starter side effect)', '<code class="i">spring-modulith-starter-insight</code> adds its own <code class="i">ContextPropagatingTaskDecorator</code> via <code class="i">setTaskDecorator</code> — <b>silently replacing</b> any custom decorator you configured (such as Lesson 14.1’s security-context decorator). Know what your starters touch.', 'do2'),
  'r64',
)}`,
  },

  {
    t: 'Trap: “Turn on DEBUG” leaks passwords & JWTs',
    giua: true,
    body: `${term(`## 15.3d — DEBUG on web: Spring prints the deserialized login body
15:24:05.916 DEBUG [nio-8080-exec-1] dyMethodProcessor [0c097c3a|6f79f094] :
  Read "application/json;charset=UTF-8" to [DangNhap[email=an@fpt.edu.vn, password=<MẬT-KHẨU-THẬT>]]

## spring.mvc.log-request-details=true + TRACE on DispatcherServlet
GET "/api/v1/bookings/mine?page=0", parameters={page:[0]}, headers={Host:[localhost:8080],
  Authorization:[Bearer eyJhbGciOiJI…(đủ token)]} in DispatcherServlet 'dispatcherServlet'
số dòng log chứa nguyên JWT: 1`, { sm: true, hl: [3, 7, 8], title: '15.3d · real Spring Boot 4 logs when DEBUG / TRACE is enabled' })}
${two(
  box('Java record toString() trap', 'A record’s generated <code class="i">toString()</code> prints <b>every field</b>. Nobody wrote “log the password” — Spring’s DEBUG logger called <code class="i">toString()</code> on <code class="i">DangNhap</code>.', 'do2'),
  box('log-request-details=true trap', 'By default Spring masks them (<code class="i">parameters={masked}</code>). Turning this on exposes full <code class="i">Authorization: Bearer</code> JWTs to anyone who can read logs — local debugging only!', 'do2'),
)}`,
  },

  {
    t: 'Fixing secret leaks — and checking Log4Shell',
    body: `${vsd(
      java(`record DangNhap(
  @NotBlank String email,
  @NotBlank String password) {}
// DEBUG prints real password!`, { sm: true }),
      java(`record DangNhap(@NotBlank String email,
                @NotBlank String password) {
  @Override public String toString() {
    return "DangNhap[email=" + email
        + ", password=***]";
  }
} // re-measured: password lines = 0`, { sm: true, hl: [4, 5] }),
      '✗ Default record toString()',
      '✓ Mask secrets in toString()',
    )}
${two(
  term(`$ mvn dependency:tree \\
    -Dincludes=org.apache.logging.log4j,ch.qos.logback
vn.labflow:labflow-api:jar:1.0.0
 \\- org.springframework.boot:spring-boot-starter:4.1.2
    \\- spring-boot-starter-logging:4.1.2
       +- ch.qos.logback:logback-classic:1.5.38
       |  \\- ch.qos.logback:logback-core:1.5.38
       \\- org.apache.logging.log4j:log4j-to-slf4j:2.25.5
          \\- org.apache.logging.log4j:log4j-api:2.25.5`, { sm: true, hl: [6, 8], title: 'LabFlow logging jars — no log4j-core' }),
  box('Is LabFlow exposed to Log4Shell?', '<b>No.</b> Spring Boot logs through <b>Logback</b>. <code class="i">log4j-to-slf4j</code> is only a bridge into SLF4J/Logback. Log4Shell lived in <code class="i">log4j-core</code> — absent unless someone swaps in <code class="i">spring-boot-starter-log4j2</code>.', 'xanh'),
  'r64',
)}`,
  },

  {
    t: 'Hacker corner: real logging disasters',
    body: `${icards([
  [icoBug, 'Log4Shell · Dec 2021', '<b>CVE-2021-44228</b>: Log4j 2 evaluated <code class="i">\${jndi:ldap://…}</code> in logged text → remote code execution (Minecraft, iCloud, Steam). Boot’s default Logback was unaffected.'],
  [icoKey, 'Twitter · May 2018', 'An internal bug wrote plaintext passwords to logs before hashing. Twitter advised <b>&gt;300 million</b> users to consider changing passwords.'],
  [icoLock, 'GitHub · May 2018', 'Plaintext passwords of a small number of users appeared in internal logs after password resets. Neither Twitter nor GitHub was an external hack.'],
], 3, { fs: 18 })}
${box('Same root lesson: logged text is untrusted input — and logs are not a vault', `<ul style="margin:4px 0 0;font-size:20px"><li>Use <b>JSON logs</b> (neutralises CWE-117) · <b>never</b> log request bodies, auth headers or secrets</li><li>Override <code class="i">toString()</code> on every record/DTO holding credentials · keep <b>DEBUG/TRACE local only</b></li><li>Restrict who can read production logs · patch &amp; audit logging jars (<code class="i">mvn dependency:tree</code>, SBOM from 15.1)</li></ul>`, 'xanh')}`,
  },

  {
    t: 'Spring Boot vs Node.js — and at work',
    body: `${bang(['Concern', 'Spring Boot 4 (LabFlow)', 'Node.js ecosystem'], [
  ['JSON logs', '<code class="i">logging.structured.format.console=ecs</code>', '<b>pino</b> with <code class="i">redact: [\'req.headers.authorization\', \'*.password\']</code>'],
  ['Request context', '<b>MDC</b> (ThreadLocal) + <code class="i">TaskDecorator</code> for async', '<b>AsyncLocalStorage</b> — follows <code class="i">await</code> automatically (gap only in worker threads / queues)'],
  ['Tracing SDK', 'Micrometer Tracing + OpenTelemetry', 'OpenTelemetry Node SDK (http, express, pg)'],
  ['Wire &amp; viewer', 'W3C <code class="i">traceparent</code> · OTLP · Jaeger', '<b>Identical</b> — Spring &amp; Node show up in one trace!'],
], { crit: true, co: 18 })}
${two(
  box('At work', 'Show <code class="i">requestId</code> in error pages / ProblemDetail for support; log <code class="i">userId</code> instead of email/phone; expect PR review comments on <code class="i">log.debug(obj)</code>.', 'lam'),
  box('Interview favorite', '<b>Metrics</b> detect &amp; alert (cheap, aggregated) · <b>Traces</b> locate where time goes · <b>Logs</b> give exact details of what happened.', 'xanh'),
)}`,
  },

  {
    t: 'Practice: safe logging & sampling',
    body: `<ol style="font-size:21px;gap:6px">
<li>Log when a manager rejects a booking so support knows <b>who</b> rejected it and <b>why</b> — without logging the student’s email. What goes in the message vs MDC?</li>
<li>With sampling at <b>0.1</b>, a student reports <code class="i">X-Request-Id: ho-tro-2611-0042</code> failed. Which of <b>logs / metrics / Jaeger</b> will certainly have it, and which might not?</li>
<li>Name another place in LabFlow where <code class="i">toString()</code> could print a secret at DEBUG level.</li>
</ol>
${java(`// 1. Service log — userId (manager) and requestId are already in MDC; no student email!
log.info("từ chối lượt #{} phòng {}: {}", id, labCode, lyDo);`, { sm: true })}
${box('Answers', '<b>1)</b> Put booking <code class="i">id</code>, <code class="i">labCode</code>, and a short validated reason in the message; <code class="i">userId</code> + <code class="i">requestId</code> come from MDC; student is the booking’s owner id in DB.<br><b>2)</b> <b>Logs</b>: always (carry both IDs). <b>Metrics</b>: counted in aggregate, not individually. <b>Jaeger</b>: only if sampled (10 % chance).<br><b>3)</b> <code class="i">DangKy</code> (password), any JWT/refresh-token record, or JPA <code class="i">Account</code> if Lombok <code class="i">@Data</code>/<code class="i">@ToString</code> includes <code class="i">passwordHash</code>.', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>How do you find <b>all logs of one failing request</b> across multiple services?</li>
<li>Your <code class="i">@Async</code> job logs have <b>no traceId or requestId</b>. Why — and what two things fix it?</li>
<li>Why can enabling <code class="i">DEBUG</code> leak a password even when nobody wrote <code class="i">log.debug(password)</code>?</li>
</ol>
${box('Answers', '<b>1)</b> Propagate <code class="i">traceId</code> via W3C <code class="i">traceparent</code>, put it in MDC on every JSON log line, index by <code class="i">traceId</code>/<code class="i">requestId</code>, and return the ID in response headers for support.<br><b>2)</b> ThreadLocals do not cross thread pools; enable <code class="i">spring.task.execution.propagate-context=true</code> <b>and</b> register custom MDC keys with <code class="i">ContextRegistry</code>.<br><b>3)</b> Java record’s auto-generated <code class="i">toString()</code> prints every field when Spring logs the deserialized request body.', 'xanh')}`,
  },

  {
    t: 'Summary',
    giua: true,
    body: `<ul style="gap:10px">
<li><b>JSON logs</b> (<code class="i">ecs</code>) neutralise log injection (CWE-117) and expose indexed fields</li>
<li><b>MDC</b> attaches validated <code class="i">requestId</code> and <code class="i">userId</code> (never PII) — always clean in <code class="i">finally</code></li>
<li><b>Real booking trace</b>: 31 spans, 41.8 ms, SQL + Redis + module boundaries + async email; Boot defaults to <b>10 % sampling</b></li>
<li><b>Async context</b> needs <code class="i">propagate-context=true</code> + <code class="i">Slf4jThreadLocalAccessor</code> (watch starter overrides!)</li>
<li><b>No secrets in logs</b>: mask <code class="i">toString()</code>, keep <code class="i">DEBUG</code>/<code class="i">log-request-details</code> local, audit logging jars</li>
</ul>
${box('Go deeper', 'Spring Boot Reference: <b>Logging</b> &amp; <b>Tracing</b> · Spring Blog: <i>Log4J2 Vulnerability and Spring Boot</i> · Next: <b>Chapter 15 Lab &amp; Quiz</b>', 'lam')}`,
  },
]);
