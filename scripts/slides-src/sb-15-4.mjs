/**
 * sb-15-4 — Spring Boot · Chapter 15 · Lesson 15.4 "Chapter 15 lab + interview questions".
 * Source: ngu-canh/bai-web.html (Lesson 15.4). All grader outputs and measured numbers are verbatim from the course machine.
 */
import { lamDeck, java, yml, term, bang, two, cot, box, cards, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-15-4',
  code: 'SB 15.4',
  title: 'Chapter 15 lab + interview questions',
  sub: 'LabFlow observability dashboard · 10-check grader · 5 interview questions',
};

/* SVG 1 (Slide 3): Week 1 without observability vs Lab 15 on-call dashboard */
const week1Svg = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs><marker id="m15w" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="8" width="470" height="248" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="241" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Flying Blind (Ch 14 Starter)</text>
  <rect x="30" y="60" width="422" height="40" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="241" y="86" text-anchor="middle" font-size="18" fill="#404040">“Students say booking is slow!”</text>
  <rect x="30" y="110" width="422" height="40" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="241" y="136" text-anchor="middle" font-size="18" fill="#404040">“A student got two emails!”</text>
  <rect x="30" y="160" width="422" height="40" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="241" y="186" text-anchor="middle" font-size="18" fill="#404040">“Is the system down right now?”</text>
  <text x="241" y="234" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Unsearchable logs · No metrics · Open actuator</text>

  <line x1="488" y1="132" x2="618" y2="132" stroke="#b85a2b" stroke-width="4" marker-end="url(#m15w)"/>
  <text x="553" y="114" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Lab 15</text>
  <text x="553" y="158" text-anchor="middle" font-size="16" font-weight="700" fill="#666">10 checks</text>

  <rect x="634" y="8" width="470" height="248" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="869" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">On-Call Dashboard (Lab 15 Goal)</text>
  <rect x="658" y="60" width="422" height="40" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="670" y="86" font-size="17" font-weight="700" fill="#1f6b40">Safe probes</text>
  <text x="1070" y="86" text-anchor="end" font-size="16" fill="#555">8080 closed · 8081 isolated</text>
  <rect x="658" y="110" width="422" height="40" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="670" y="136" font-size="17" font-weight="700" fill="#1f6b40">Bounded metrics</text>
  <text x="1070" y="136" text-anchor="end" font-size="16" fill="#555">histograms · counters · gauges</text>
  <rect x="658" y="160" width="422" height="40" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="670" y="186" font-size="17" font-weight="700" fill="#1f6b40">ECS JSON + Traces</text>
  <text x="1070" y="186" text-anchor="end" font-size="16" fill="#555">requestId · traceId → email</text>
  <text x="869" y="234" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Measurable · Forgery-proof · Production-ready</text>
</svg>`;

/* SVG 2 (Slide 4): Grader Docker network namespace topology */
const graderSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="m15g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m15g-ok" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m15g-err" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="34" width="232" height="204" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="122" y="68" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">cham.sh Grader</text>
  <text x="122" y="102" text-anchor="middle" font-size="17" fill="#404040">JDK 21 compile</text>
  <text x="122" y="130" text-anchor="middle" font-size="17" fill="#404040">Random secrets/run</text>
  <text x="122" y="158" text-anchor="middle" font-size="17" fill="#404040">Profile: dev,prod</text>
  <text x="122" y="186" text-anchor="middle" font-size="17" fill="#404040">Sampling: 1.0</text>
  <text x="122" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">~3–4 min · 10 checks</text>

  <line x1="240" y1="136" x2="294" y2="136" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m15g)"/>

  <rect x="302" y="8" width="802" height="256" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="703" y="35" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Docker Network Namespace: sb-c15-cham-net (memory-limited)</text>

  <rect x="324" y="48" width="358" height="84" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="503" y="80" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">LabFlow App (1 GB · 2 CPU)</text>
  <text x="503" y="109" text-anchor="middle" font-size="17" fill="#555">Public API :8080 · Mgmt :8081</text>

  <rect x="724" y="48" width="358" height="84" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="903" y="80" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Jaeger 2.23.0 (512 MB)</text>
  <text x="903" y="109" text-anchor="middle" font-size="17" fill="#555">OTLP :4318 · Query API :16686</text>

  <rect x="324" y="168" width="358" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="503" y="200" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">PostgreSQL 16 (2 GB)</text>
  <text x="503" y="229" text-anchor="middle" font-size="17" fill="#555">Frozen with docker pause (Check 3)</text>

  <rect x="724" y="168" width="358" height="84" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="903" y="200" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Redis 7 (256 MB)</text>
  <text x="903" y="229" text-anchor="middle" font-size="17" fill="#555">Stopped with docker stop (Check 3)</text>

  <line x1="684" y1="90" x2="720" y2="90" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m15g-ok)"/>
  <line x1="503" y1="134" x2="503" y2="164" stroke="#c0392b" stroke-width="3" marker-end="url(#m15g-err)"/>
</svg>`;

/* SVG 3 (Slide 5): Public 8080 vs Management 8081 port split */
const portsSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <rect x="6" y="8" width="536" height="202" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="274" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Public API Port :8080 (Check 1)</text>
  <rect x="20" y="56" width="508" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="274" y="87" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">✓ /api/v1/* — student &amp; manager endpoints</text>
  <rect x="20" y="118" width="508" height="74" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="274" y="147" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ Actuator NEVER returns 200 on :8080</text>
  <text x="274" y="175" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">env, heapdump, prometheus, loggers, configprops</text>

  <rect x="568" y="8" width="536" height="202" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="836" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Management Port :8081 (Check 2)</text>
  <rect x="582" y="56" width="508" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="836" y="87" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">✓ /health/liveness, /readiness, /prometheus → 200</text>
  <rect x="582" y="118" width="508" height="74" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="836" y="147" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ Disabled even with MANAGER JWT</text>
  <text x="836" y="175" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">env, heapdump, loggers, threaddump</text>
</svg>`;

/* SVG 4 (Slide 7): End-to-end requestId + traceId flow across HTTP -> Async Email */
const traceFlowSvg = () => {
  const boxes = [
    { t: 'POST /bookings', s1: 'X-Request-Id header', s2: 'Idempotency-Key', m: '#e08a1e' },
    { t: 'MaRequest Filter', s1: 'Validates ID → MDC', s2: 'Returns X-Trace-Id', m: '#336791' },
    { t: 'BookingController', s1: 'labflow.booking.create', s2: 'Span sent → Jaeger', m: '#b85a2b' },
    { t: 'Async Email Job', s1: 'propagate-context=true', s2: 'Same traceId + reqId', m: '#2f7d4f' },
  ];
  const w = 1110, h = 195, gap = 34, bw = (w - gap * 3 - 8) / 4;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">` +
    `<defs><marker id="m15t" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  boxes.forEach((b, i) => {
    const x = 4 + i * (bw + gap);
    s += `<rect x="${x}" y="18" width="${bw}" height="156" rx="12" fill="${b.m}14" stroke="${b.m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="${b.m}">${b.t}</text>`;
    s += `<line x1="${x + 18}" y1="74" x2="${x + bw - 18}" y2="74" stroke="${b.m}" stroke-opacity=".35" stroke-width="1.5"/>`;
    s += `<text x="${x + bw / 2}" y="108" text-anchor="middle" font-size="16" fill="#333">${b.s1}</text>`;
    s += `<text x="${x + bw / 2}" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#555">${b.s2}</text>`;
    if (i < 3) s += `<line x1="${x + bw + 2}" y1="96" x2="${x + bw + gap - 4}" y2="96" stroke="#b85a2b" stroke-width="3" marker-end="url(#m15t)"/>`;
  });
  return s + '</svg>';
};

/* SVG 5 (Slide 11): Plain-text Log Forgery vs ECS JSON Escaping */
const logForgerySvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <rect x="6" y="6" width="1098" height="48" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="36" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#7a3d12">email = "x@example.com\\n10:31:02.118 INFO AuthController : login ok for manager"</text>

  <rect x="6" y="70" width="538" height="194" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="102" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Plain-Text Logs — Forged Line!</text>
  <rect x="22" y="118" width="506" height="40" rx="6" fill="#1e1e1e"/>
  <text x="34" y="144" font-size="16" font-family="Menlo,monospace" fill="#d4d4d4">10:31:02 WARN Auth : failed x@example.com</text>
  <rect x="22" y="164" width="506" height="40" rx="6" fill="#5c1a16" stroke="#ff7b72" stroke-width="2"/>
  <text x="34" y="190" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#ffd6d2">10:31:02.118 INFO Auth : login ok manager</text>
  <text x="275" y="242" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Raw newline splits into a fake audit entry</text>

  <rect x="566" y="70" width="538" height="194" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="102" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ ECS JSON Logs — 0 Forged Lines</text>
  <rect x="582" y="118" width="506" height="94" rx="6" fill="#1e1e1e"/>
  <text x="594" y="142" font-size="16" font-family="Menlo,monospace" fill="#9cdcfe">{"log.level":"WARN","requestId":"cham-09",</text>
  <text x="594" y="168" font-size="16" font-family="Menlo,monospace" fill="#ce9178"> "message":"failed x@ex…\\n10:31:02 INFO…"}</text>
  <text x="594" y="196" font-size="16" font-family="Menlo,monospace" fill="#7ee787">// 1 valid JSON object · grep ^10:31 = 0</text>
  <text x="835" y="242" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">logging.structured.format.console=ecs</text>
</svg>`;

/* SVG 6 (Slide 13): Interview Q1 triage funnel Metrics -> Traces -> Logs */
const triageSvg = () => `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">
  <defs><marker id="m15q1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="12" width="330" height="212" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="171" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">1 · METRICS</text>
  <text x="171" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Dashboard first</text>
  <text x="171" y="114" text-anchor="middle" font-size="17" fill="#555">Check p95 &amp; error rate</text>
  <text x="171" y="142" text-anchor="middle" font-size="17" fill="#555">per endpoint &amp; instance</text>
  <rect x="26" y="164" width="290" height="42" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="171" y="191" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">All users, or 1 route / pod?</text>

  <line x1="340" y1="118" x2="384" y2="118" stroke="#b85a2b" stroke-width="4" marker-end="url(#m15q1)"/>

  <rect x="390" y="12" width="330" height="212" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">2 · TRACES</text>
  <text x="555" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Slow trace waterfall</text>
  <text x="555" y="114" text-anchor="middle" font-size="17" fill="#555">Open a slow trace for</text>
  <text x="555" y="142" text-anchor="middle" font-size="17" fill="#555">the affected endpoint</text>
  <rect x="410" y="164" width="290" height="42" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="555" y="191" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Which span owns the time?</text>

  <line x1="724" y1="118" x2="768" y2="118" stroke="#b85a2b" stroke-width="4" marker-end="url(#m15q1)"/>

  <rect x="774" y="12" width="330" height="212" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="939" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">3 · LOGS</text>
  <text x="939" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Filter by traceId</text>
  <text x="939" y="114" text-anchor="middle" font-size="17" fill="#555">Pull structured JSON</text>
  <text x="939" y="142" text-anchor="middle" font-size="17" fill="#555">logs for that exact trace</text>
  <rect x="794" y="164" width="290" height="42" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="939" y="191" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Read exact errors &amp; details</text>
</svg>`;

/* SVG 7 (Slide 15): Averaging p95 (680 ms wrong) vs Summing Buckets (354 ms right) */
const p95Svg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="m15p-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m15p-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="8" width="534" height="248" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="273" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Wrong: Average Instance p95s</text>
  <rect x="34" y="62" width="210" height="52" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="139" y="94" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Instance A · p95</text>
  <rect x="302" y="62" width="210" height="52" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="407" y="94" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Instance B · p95</text>
  <line x1="139" y1="114" x2="240" y2="148" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m15p-r)"/>
  <line x1="407" y1="114" x2="306" y2="148" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m15p-r)"/>
  <rect x="118" y="152" width="310" height="56" rx="10" fill="#c0392b"/>
  <text x="273" y="188" text-anchor="middle" font-size="25" font-weight="800" fill="#fff">avg(p95) = 680 ms</text>
  <text x="273" y="236" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Distorted — ignores traffic weight per pod</text>

  <rect x="570" y="8" width="534" height="248" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="837" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Right: Sum Histogram Buckets First</text>
  <rect x="598" y="62" width="210" height="52" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="703" y="94" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Instance A · _bucket</text>
  <rect x="866" y="62" width="210" height="52" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="971" y="94" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Instance B · _bucket</text>
  <line x1="703" y1="114" x2="804" y2="148" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m15p-g)"/>
  <line x1="971" y1="114" x2="870" y2="148" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m15p-g)"/>
  <rect x="650" y="152" width="374" height="56" rx="10" fill="#2f7d4f"/>
  <text x="837" y="188" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">sum buckets → p95 = 354 ms</text>
  <text x="837" y="236" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Exact fleet quantile across all instances</text>
</svg>`;

/* SVG 8 (Slide 16): ThreadLocal context lost vs propagated to async worker */
const asyncTraceSvg = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <defs>
    <marker id="m15r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m15ok" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="42" width="300" height="164" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="156" y="76" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">HTTP Worker Thread</text>
  <text x="156" y="106" text-anchor="middle" font-size="17" fill="#555">ThreadLocal &amp; SLF4J MDC</text>
  <rect x="26" y="122" width="260" height="64" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="156" y="148" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">traceId = 336cdd90…</text>
  <text x="156" y="174" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">requestId = cham-10</text>

  <path d="M308,92 L626,64" fill="none" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#m15r)"/>
  <text x="468" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Default thread pool</text>
  <text x="468" y="52" text-anchor="middle" font-size="16" fill="#666">ThreadLocal stays behind</text>

  <rect x="634" y="12" width="470" height="102" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="869" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Async Email Thread (Broken)</text>
  <text x="869" y="74" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">traceId=null · requestId=null</text>
  <text x="869" y="100" text-anchor="middle" font-size="16" fill="#555">Orphan log line — impossible to link to booking</text>

  <path d="M308,156 L626,184" fill="none" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m15ok)"/>
  <text x="468" y="210" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">propagate-context=true</text>
  <text x="468" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">+ Slf4jThreadLocalAccessor</text>

  <rect x="634" y="132" width="470" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="869" y="164" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Async Email Thread (Check 10)</text>
  <text x="869" y="194" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">[email giả] traceId=336cdd… reqId=cham-10</text>
  <text x="869" y="220" text-anchor="middle" font-size="16" fill="#555">Same traceId + requestId across thread boundary</text>
</svg>`;

const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icChart = iconSvg('<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>', '#336791');
const icDoc = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>', '#e08a1e');
const icTrace = iconSvg('<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M7.5 6h9M6.2 8.2L10.8 15.8M17.8 8.2L13.2 15.8"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 15 — Observability', bai: '15.4' }, [
  {
    cover: true,
    t: 'Chapter 15 lab +<br>interview questions',
    sub: 'Give LabFlow a production observability dashboard —<br>10 automated checks, 1 classic trap &amp; 5 interview questions.',
  },

  {
    t: 'What you will build and prove',
    giua: true,
    body: `
${icards([
  [icShield, 'Safe Actuator & Probes', 'Close Actuator on port <b>8080</b>, isolate probes on <b>8081</b>, and separate liveness from database readiness.'],
  [icChart, 'Bounded Business Metrics', 'Export HTTP histograms, booking &amp; replay counters, API error codes, DB gauges — with zero label explosion.'],
  [icDoc, 'Forgery-Proof JSON Logs', `Switch ${c('prod')} to ECS JSON, echo validated <span style="white-space:nowrap">${c('X-Request-Id')}</span>, block newline forgery, and scrub passwords.`],
  [icTrace, 'Cross-Thread Tracing', `Return ${c('X-Trace-Id')}, record ${c('labflow.booking.create')} in Jaeger, and propagate context into async emails.`],
], 2, { fs: 20 })}
${box('Plus: 5 real backend interview questions', 'Slow-app triage (Metrics → Traces → Logs) · Liveness vs readiness · Securing Actuator (VW/Cariad 2024) · Summing histogram buckets vs averaging p95 · Async trace propagation &amp; DEBUG password leaks.', 'lam')}`,
  },

  {
    t: 'Everyday scenario first: Week 1 of the semester',
    body: `
${week1Svg()}
${two(
  box('The starting point (end of Ch 14)', `Actuator sits in ${c('pom.xml')} exposing ${c('health,info')} on port ${c('8080')}, logs are plain text, and there are zero business metrics or traces.`, ''),
  box('Your mission', 'Pass a <b>10-check automated grader</b> that runs against real PostgreSQL 16, Redis 7, and Jaeger — freezes the DB, floods garbage, and tries to forge a log line.', 'xanh'),
)}`,
  },

  {
    t: 'Three versions & the real grader sandbox',
    body: `
${graderSvg()}
${cards([
  ['Starter (3/10)', 'LabFlow at the end of Chapter 14: plain logs, no business metrics, no tracing, readiness ignores frozen PostgreSQL.'],
  ['Official Solution (10/10)', 'All Chapter 15 wiring combined: isolated port 8081, bounded metrics, ECS JSON logs, and Jaeger traces into background jobs.'],
  ['Trap Version (9/10)', 'Looks complete and passes 9 checks — but adds one raw client-input tag that explodes Prometheus cardinality.'],
], 3)}`,
  },

  {
    t: 'Checks 1–3: Port isolation & health probes',
    body: `
${portsSvg()}
${bang(
  ['Check 3 fault injected', 'Readiness (:8081)', 'Liveness (:8081)', 'Why it matters'],
  [
    ['<b>Redis stopped</b><br>(optional cache)', '<span class="xanh">200 UP</span>', '<span class="xanh">200 UP</span>', 'A stopped cache must never pull healthy pods out of the load balancer.'],
    ['<b>PostgreSQL paused</b><br>(required DB)', `<span class="do">Not 200 (≤ 5 s)</span><br>measured: ${c('000')}`, '<span class="xanh">200 UP (≤ 2 s)</span>', 'Stop routing new traffic, but <b>never restart</b> a healthy JVM for a DB freeze.'],
  ],
  { crit: true, co: 19 },
)}`,
  },

  {
    t: 'Checks 4–7: Histograms, counters & gauges',
    body: `
${bang(
  ['Check', 'Metric exported', 'What the grader asserts'],
  [
    ['#4 Histogram', `${c('http_server_requests_seconds_bucket')}`, `Bucket series exists for ${c('POST /api/v1/bookings')} (≥ 5 buckets; solution exports <b>138</b>).`],
    ['#5 Booking Counter', `${c('labflow_bookings_placed_total{lab,status}')}<br>${c('labflow_bookings_replayed_total')}`, `New booking (${c('201')}) adds <b>+1</b>; ${c('Idempotency-Key')} replay (${c('200')}) adds <b>+0</b> to placed and <b>+1</b> to replayed.`],
    ['#6 Errors by Code', `${c('labflow_api_errors_total{code,status}')}`, `Overlap (${c('409')}) increments ${c('code="SLOT_TAKEN"')}; wrong password increments ${c('code="BAD_CREDENTIALS"')}.`],
    ['#7 DB Gauges', `${c('labflow_bookings_pending')}<br>${c('labflow_events_incomplete')}`, `Pending gauge equals live ${c("status='PENDING'")} count in PostgreSQL; incomplete events series exported.`],
  ],
  { crit: true, co: 19 },
)}
${box('Why business metrics beat HTTP 200 alone', 'A service can return HTTP 200 all day while pending approvals pile up, idempotency replays spike, or booking slots fail silently.', 'lam')}`,
  },

  {
    t: 'Checks 8–10: Cardinality, JSON logs & tracing',
    body: `
${traceFlowSvg()}
${cards([
  ['#8 Bounded Cardinality', `300 rounds of garbage (random lab code, random email, random GET lab) must add <b>at most 3</b> non-bucket ${c('labflow_*')} series.`],
  ['#9 ECS JSON Logs', `Under profile ${c('prod')}, every post-startup log parses as JSON; a newline login attack creates <b>0</b> forged lines; valid <span style="white-space:nowrap">${c('X-Request-Id')}</span> is echoed &amp; logged.`],
  ['#10 Distributed Tracing', `${c('POST /api/v1/bookings')} returns <span style="white-space:nowrap">${c('X-Trace-Id')}</span>, Jaeger stores span ${c('labflow.booking.create')}, and the async ${c('[email giả]')} log carries the same ${c('traceId')} + ${c('requestId')}.`],
], 3)}`,
  },

  {
    t: 'Grader run #1: Starter baseline (3/10)',
    body: `
${term(`$ bash lab15/lam.sh starter && bash lab15/cham.sh /tmp/lab/starter
Mục 1: ĐẠT   — cổng API (8080) không trả 200 cho /actuator/env, heapdump…
Mục 2: ĐẠT   — cổng quản trị (8081): liveness + readiness 200; env/heapdump…
Mục 3: TRƯỢT — Redis dừng ⇒ readiness vẫn 200; PostgreSQL đứng hình ⇒ readiness 200, liveness 200
Mục 4: TRƯỢT — không có bucket histogram cho POST /api/v1/bookings (0)
Mục 5: TRƯỢT — đặt rồi gửi lại (201, 200) ⇒ labflow_bookings_placed_total{lab=NET-02} +0…
Mục 6: TRƯỢT — trùng giờ (409) ⇒ labflow_api_errors_total{code=SLOT_TAKEN} +0…
Mục 7: TRƯỢT — labflow_bookings_pending = 0 (CSDL: 1); labflow_events_incomplete có mặt (0 dòng)
Mục 8: ĐẠT   — 300 vòng request rác … ⇒ chuỗi labflow_* (không kể _bucket) 0 → 0
Mục 9: TRƯỢT — log JSON 0/13 dòng; dòng giả: 0; X-Request-Id trả về ''; … requestId: 0
Mục 10: TRƯỢT — X-Trace-Id '…'; span labflow.booking.create trong Jaeger: 0; … requestId: 0
Điểm: 3/10`, { sm: true, hl: [4, 5, 6, 7, 8, 10, 11, 12], title: 'course machine · cham.sh starter' })}
${two(
  box('Why 3 checks already pass', `#1 &amp; #2: grader forces port ${c('8081')} and Ch 9 security returns 401 on ${c('8080')}. #8: zero custom metrics exist yet (${c('0 → 0')}).`, 'lam'),
  box('Why 7 checks fail', `Readiness ignores frozen PostgreSQL (${c('200')}), zero business metrics, plain-text logs (${c('0/13')} JSON), and no trace or request IDs.`, 'do2'),
)}`,
  },

  {
    t: 'Grader run #2: Official solution (10/10)',
    body: `
${term(`$ bash lab15/lam.sh giai && bash lab15/cham.sh /tmp/lab/giai
Mục 1: ĐẠT   — cổng API (8080) không trả 200 cho /actuator/env, heapdump…
Mục 2: ĐẠT   — cổng quản trị (8081): liveness + readiness 200; env/heapdump…
Mục 3: ĐẠT   — Redis dừng ⇒ readiness vẫn 200; PostgreSQL đứng hình ⇒ readiness 000, liveness 200
Mục 4: ĐẠT   — http.server.requests có histogram cho POST /api/v1/bookings (138 bucket)
Mục 5: ĐẠT   — đặt rồi gửi lại (201, 200) ⇒ labflow_bookings_placed_total{lab=NET-02} +1…
Mục 6: ĐẠT   — trùng giờ (409) ⇒ labflow_api_errors_total{code=SLOT_TAKEN} +1…
Mục 7: ĐẠT   — labflow_bookings_pending = 1 (CSDL: 1); labflow_events_incomplete có mặt (1 dòng)
Mục 8: ĐẠT   — 300 vòng request rác … ⇒ chuỗi labflow_* (không kể _bucket) 21 → 22
Mục 9: ĐẠT   — log JSON 318/318 dòng; dòng giả: 0; X-Request-Id trả về 'cham-lab15-0009'…
Mục 10: ĐẠT  — X-Trace-Id '336cdd90b183…'; span labflow.booking.create trong Jaeger: 1…
Điểm: 10/10`, { sm: true, hl: [4, 5, 9, 10, 11, 12], title: 'course machine · cham.sh giai' })}
${cards([
  ['Readiness 000', 'Timed out in 5 s on frozen DB; liveness stayed <b>200</b>.'],
  ['138 buckets', `Histogram buckets for<br>${c('POST /api/v1/bookings')}.`],
  ['21 → 22 series', 'Only +1 series after 300 garbage rounds (new error code).'],
  ['318/318 JSON', 'Every log line valid JSON; <b>0</b> forged; trace in Jaeger.'],
], 4)}`,
  },

  {
    t: 'The classic trap (9/10): High-cardinality explosion',
    body: `
${vsd(
  `${java(`// Top of handler — BEFORE checking catalog!
soDo.counter("labflow.booking.requests",
    "lab", r.labCode()).increment();`, { sm: true, hl: [3] })}
<p style="font-size:18px;margin:6px 0 0">Client sends 300 fake lab codes → <b>24 → 325 series</b>. One attacker loop exhausts Prometheus RAM.</p>`,
  `${java(`// BookingService — AFTER catalog lookup
soDo.counter("labflow.bookings.placed",
    "lab", lab.getCode(), "status", st).increment();`, { sm: true, hl: [3] })}
<p style="font-size:18px;margin:6px 0 0">Tag uses validated catalog labs only (+ ${c('MeterFilter')} cap) → <b>21 → 22 series</b> under 300 garbage rounds.</p>`,
  '✗ Trap — raw user input in a tag',
  '✓ Right — bounded catalog value',
)}
${term(`$ bash lab15/lam.sh bay && bash lab15/cham.sh /tmp/lab/bay
Mục 8: TRƯỢT — 300 vòng request rác ⇒ chuỗi labflow_* (không kể _bucket) 24 → 325 (bùng nổ nhãn)
Điểm: 9/10`, { sm: true, hl: [2], title: 'course machine · cham.sh bay (excerpt)' })}
${box('Honest lesson from building this lab', 'In v1 of the trap, the counter sat <b>after</b> the Ch 13 rate limiter (5 req/min/user). Because the grader used 1 account, the limiter capped garbage to 5 calls and the trap scored <b>10/10</b>! Real attackers use many accounts — test each defense independently.', 'do2')}`,
  },

  {
    t: 'Hacker angle: Log forgery & DEBUG password leaks',
    body: `
${logForgerySvg()}
${two(
  box('Validate X-Request-Id at the edge', `In ${c('MaRequest')}, validate client ${c('X-Request-Id')} before storing it in MDC or echoing it back — untrusted headers must never inject newlines or bogus IDs.`, 'lam'),
  box('Scrub passwords from DTO toString()', `Spring DEBUG logs print bound arguments via ${c('toString()')}. Override ${c('toString()')} in Java records ${c('DangNhap')} and ${c('DangKy')} so passwords never hit disk.`, 'do2'),
)}`,
  },

  {
    t: 'Solution blueprint: where every piece goes',
    body: `
${bang(
  ['File / Class', 'Wiring from Lessons 15.1–15.3', 'Checks'],
  [
    [`${c('pom.xml')}`, `${c('micrometer-registry-prometheus')}, ${c('spring-boot-starter-opentelemetry')},<br>${c('datasource-micrometer-spring-boot')}, ${c('spring-modulith-starter-insight')}`, '#4–#7, #10'],
    [`${c('application.properties')}<br>${c('application-prod.properties')}`, `Mgmt port ${c('8081')}, expose ${c('health,info,prometheus')}, ${c('show-details=when-authorized')}, readiness ${c('readinessState,db')}, histograms, ${c('otlp.metrics.export.enabled=false')}, ${c('propagate-context=true')}; prod: ${c('logging.structured.format.console=ecs')}`, '#1–#4, #9, #10'],
    [`${c('BaoMat')} &amp;<br>${c('shared/QuanSatCauHinh')}`, `Permit ${c('health,info,prometheus')}, ${c('MANAGER')} for rest, ${c('NguoiDungMdc')} after ${c('BearerTokenAuthenticationFilter')}; ${c('MaRequest')} filter + ${c('Slf4jThreadLocalAccessor("requestId","userId")')}`, '#1, #2, #9, #10'],
    [`${c('BookingService')} &amp;<br>${c('BookingController')}`, `${c('labflow.bookings.placed{lab,status}')} (code <b>from catalog</b>), ${c('labflow.bookings.replayed')}; ${c('labflow.booking.create')} Observation + INFO log`, '#5, #8, #10'],
    [`${c('XuLyLoi')}, ${c('SoDo*')} &amp;<br>${c('AuthController')}`, `${c('dem(…)')} → ${c('labflow.api.errors{code,status}')}; ${c('SoDoBooking')} / ${c('SoDoThongBao')} DB gauges; ${c('labflow.auth.failures')}, WARN log, password-free ${c('toString()')}`, '#6, #7, #9'],
  ],
  { crit: true, co: 16 },
)}
${box('Zero new magic', 'Every piece comes straight from Lessons 15.1–15.3 — Lab 15 proves they hold up together under real container faults.', 'xanh')}`,
  },

  {
    t: 'Interview Q1: "The app is slow. How do you investigate?"',
    body: `
${triageSvg()}
${two(
  box('Strong answer: Metrics → Traces → Logs', `Check the <b>dashboard first</b> (p95 latency &amp; error rate per endpoint and instance) to isolate scope, inspect a <b>slow trace</b> to find the slowest span, then pull <b>JSON logs</b> for that exact ${c('traceId')}.`, 'xanh'),
  box('Weak answer to avoid', '“I SSH in and grep log files.” Without scoping by metrics and tracing first, you drown in noise across multiple instances.', 'do2'),
)}`,
  },

  {
    t: 'Interview Q2 & Q3: Probes & securing Actuator',
    body: `
${bang(
  ['Probe', 'Action when DOWN', 'PostgreSQL (required)', 'Redis (optional cache)'],
  [
    ['<b>Liveness</b>', '<b>Restart</b> stuck container', '<span class="xanh">Exclude</span> — never restart on DB freeze', '<span class="xanh">Exclude</span>'],
    ['<b>Readiness</b>', '<b>Stop routing</b> traffic', `<span class="lam">Include</span> (${c('readinessState,db')})`, '<span class="xanh">Exclude</span> — keep serving without cache'],
  ],
  { crit: true, co: 19 },
)}
${two(
  box('Q3: How do you secure Spring Actuator?', `1) Expose minimal endpoints (${c('health,info,prometheus')}).<br>2) Bind management port (${c('8081')}) to the internal network.<br>3) Gate health details to an operator role.<br>4) Never expose ${c('heapdump')}, ${c('env')}, or ${c('loggers')} publicly.`, 'lam'),
  cot(
    box('🚨 Real breach: VW / Cariad (2024)', `An exposed Actuator ${c('heapdump')} leaked sensitive data and credentials straight from JVM memory. Naming this incident proves you know <b>why</b> lock-down matters.`, 'do2'),
    box('Lab 15 proof', `Postgres paused → readiness ${c('000')}, liveness ${c('200')}; Redis stopped → readiness ${c('200')}.`, 'xanh'),
  ),
)}`,
  },

  {
    t: 'Interview Q4: Averaging p95 & high cardinality',
    body: `
${p95Svg()}
${box('Second half of Q4: What is high cardinality, and how do you prevent it?', `Putting unbounded user input (raw ${c('labCode')}, ${c('email')}, ${c('userId')}, full URLs) into a metric tag spawns a separate time series per unique value — exhausting Prometheus memory. <b>Fix:</b> allow only bounded catalog/enum labels and enforce a ceiling with ${c('MeterFilter')}.`, 'do2')}`,
  },

  {
    t: 'Interview Q5: Async missing traceId & DEBUG password leaks',
    body: `
${asyncTraceSvg()}
${box('Second half of Q5: Why did a password appear in DEBUG logs?', `Java ${c('record')} auto-generates ${c('toString()')} containing every field. When Spring logs bound method arguments at DEBUG level, it prints the password in plaintext. <b>Fix:</b> override ${c('toString()')} in ${c('DangNhap')} / ${c('DangKy')} and never log raw request bodies or auth headers.`, 'do2')}`,
  },

  {
    t: 'Exercise: spot 4 observability bugs in this PR',
    body: `
${two(
  cot(
    '<div class="tcap" style="font-size:18px">application.yml</div>',
    yml(`management:
  endpoints.web.exposure.include: "*"
  endpoint.health.group.liveness:
    include: livenessState,db`, { sm: true, hl: [2, 4] }),
  ),
  cot(
    '<div class="tcap" style="font-size:18px">BookingApi.java</div>',
    java(`record LoginReq(String email, String password) {}

void onBook(BookReq r) {
  registry.counter("bookings.req",
      "lab", r.labCode()).increment();
}`, { sm: true, hl: [1, 5] }),
  ),
)}
<p style="font-size:21px;margin:0"><b>Task:</b> Pause and name all <b>4 bugs</b> (Actuator security, probe group, metric cardinality, secret logging) before checking below.</p>
${box('Solution', `1) ${c('include: "*"')} exposes ${c('heapdump')} &amp; ${c('env')} — restrict to ${c('health,info,prometheus')} on port ${c('8081')}.<br>2) Putting ${c('db')} in <b>liveness</b> restarts pods when PostgreSQL freezes — move ${c('db')} to <b>readiness</b>.<br>3) Raw ${c('r.labCode()')} causes cardinality explosion — tag only validated catalog lab codes.<br>4) Auto-generated ${c('LoginReq.toString()')} leaks passwords in DEBUG logs — override ${c('toString()')}.`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    giua: true,
    body: `
<ol>
  <li>Why did the starter already pass Checks 1, 2, and 8 — while the trap version failed Check 8 (${c('24 → 325')})?</li>
  <li>When PostgreSQL is paused in Check 3, what should ${c('/readiness')} and ${c('/liveness')} answer — and why?</li>
  <li>What two settings keep ${c('traceId')} and ${c('requestId')} intact when work jumps to an async email thread?</li>
</ol>
${box('Answers', `1) Grader forces port ${c('8081')} and Ch 9 security blocks ${c('8080')}; starter has 0 custom metrics (${c('0 → 0')}), whereas the trap tags raw client ${c('labCode')}.<br>2) Readiness returns non-200 (${c('000')}) to stop routing; liveness returns ${c('200')} so the JVM is not restarted.<br>3) ${c('spring.task.execution.propagate-context=true')} and ${c('Slf4jThreadLocalAccessor("requestId","userId")')}.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li><b>10 automated checks</b> turn “we have monitoring” into proof: safe probes, business metrics, bounded labels, ECS JSON logs, request IDs, and cross-thread traces</li>
  <li><b>Measured scores</b>: Starter <b>3/10</b> · Official solution <b>10/10</b> · Raw-label trap <b>9/10</b> (and a rate limiter almost hid it)</li>
  <li><b>Interview playbook</b>: Metrics → Traces → Logs · Liveness ≠ Readiness · Sum histogram buckets before p95 · Propagate context &amp; mask ${c('toString()')}</li>
  <li><b>Next step</b>: Run ${c('cham.sh')} on your LabFlow project until all 10 checks pass</li>
</ul>
${box('Chapter 15 in one line', '<b>You cannot fix what you cannot see — and what you expose to see it must not become the next leak.</b>', 'xanh')}`,
  },
]);
