/**
 * sb-16-2 — Spring Boot · Chapter 16 · Lesson 16.2 "Virtual threads in a Spring Boot server" (slide EN).
 * Nguồn: ngu-canh/bai-web.html. Mọi mã Java và output k6/curl/docker/JVM đều trích từ bài web (chạy thật trên LabFlow:
 * Spring Boot 4.1.2, Tomcat, Java 21.0.12.1 & Java 25.0.5.1, 2 CPUs / 1 GB, PostgreSQL 16, k6 2.4.0).
 */
import { lamDeck, java, yml, term, bang, two, cot, box, steps, icards, iconSvg, hub, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-16-2',
  code: 'SB 16.2',
  title: 'Virtual threads in a Spring Boot server',
  sub: 'platform vs virtual · DB pool · pinning · CPU work · CVE-2023-44487',
};

/* SVG 1 — Everyday restaurant analogy: 200 waiters frozen at kitchen door vs waiters dropping tickets. */
const restaurant = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="530" height="279" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Platform: waiter waits at kitchen</text>
  <rect x="28" y="60" width="152" height="96" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="104" y="98" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Tables 1..200</text>
  <text x="104" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">#201 waits!</text>
  <line x1="182" y1="108" x2="206" y2="108" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <rect x="210" y="60" width="156" height="96" rx="10" fill="#fadbd8" stroke="#c0392b" stroke-width="2"/>
  <text x="288" y="98" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">200 waiters</text>
  <text x="288" y="128" text-anchor="middle" font-size="16" fill="#555">frozen by door</text>
  <line x1="368" y1="108" x2="392" y2="108" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <rect x="396" y="60" width="126" height="96" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="459" y="98" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Kitchen</text>
  <text x="459" y="128" text-anchor="middle" font-size="16" fill="#555">2 cooks</text>
  <text x="275" y="198" text-anchor="middle" font-size="18" fill="#404040">200 tables max — however small the dishes</text>
  <text x="275" y="228" text-anchor="middle" font-size="17" fill="#555">Waiter stands idle while the dish cooks</text>
  <text x="275" y="264" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Bottleneck = waiters (200 threads)</text>

  <rect x="570" y="8" width="530" height="279" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Virtual: drop ticket &amp; move on</text>
  <rect x="588" y="60" width="152" height="96" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="664" y="98" text-anchor="middle" font-size="18" font-weight="800" fill="#333">2,000+ tables</text>
  <text x="664" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">orders flowing</text>
  <line x1="742" y1="96" x2="766" y2="96" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <rect x="770" y="60" width="156" height="96" rx="10" fill="#d4efdf" stroke="#2f7d4f" stroke-width="2"/>
  <text x="848" y="98" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Drop ticket</text>
  <text x="848" y="128" text-anchor="middle" font-size="16" fill="#333">serve next table</text>
  <line x1="928" y1="96" x2="952" y2="96" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <path d="M848,158 Q756,184 664,160" fill="none" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arG)"/>
  <rect x="956" y="60" width="126" height="96" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="1019" y="98" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Kitchen</text>
  <text x="1019" y="128" text-anchor="middle" font-size="16" fill="#555">same 2 cooks</text>
  <text x="835" y="206" text-anchor="middle" font-size="18" fill="#404040">Whoever is free brings the dish when ready</text>
  <text x="835" y="234" text-anchor="middle" font-size="17" fill="#555">Waiters stop being the limit — same 2 CPUs</text>
  <text x="835" y="266" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">If the kitchen is full (CPU), waiters cannot help</text>
</svg>`;

/* SVG 2 — Platform 1:1 OS threads vs Virtual M:N mounted on carriers. */
const threadModel = () => `<svg viewBox="0 0 1110 282" width="1110" height="282" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arG2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="6" width="526" height="270" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="273" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Platform threads (1 : 1 OS thread)</text>
  ${[
    [58, 'Req 1', 'Java Thread 1', 'OS Thread 1 (1 MB)'],
    [106, 'Req 2', 'Java Thread 2', 'OS Thread 2 (1 MB)'],
    [154, 'Req 200', 'Java Thread 200', 'OS Thread 200 (1 MB)'],
  ].map(([y, a, b, c2]) => `
    <rect x="26" y="${y}" width="92" height="36" rx="7" fill="#fff" stroke="#b85a2b" stroke-width="1.8"/>
    <text x="72" y="${y + 24}" text-anchor="middle" font-size="16" font-weight="700" fill="#333">${a}</text>
    <line x1="120" y1="${y + 18}" x2="146" y2="${y + 18}" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arO)"/>
    <rect x="150" y="${y}" width="150" height="36" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
    <text x="225" y="${y + 24}" text-anchor="middle" font-size="16" fill="#333">${b}</text>
    <line x1="302" y1="${y + 18}" x2="328" y2="${y + 18}" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arO)"/>
    <rect x="332" y="${y}" width="188" height="36" rx="7" fill="#fde9d9" stroke="#b85a2b" stroke-width="1.8"/>
    <text x="426" y="${y + 24}" text-anchor="middle" font-size="16" font-weight="700" fill="#7a3d12">${c2}</text>
  `).join('')}
  <rect x="26" y="210" width="494" height="48" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="273" y="240" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">server.tomcat.threads.max = 200 · OS context switch on wait</text>

  <rect x="564" y="6" width="536" height="270" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="832" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Virtual threads (M : N on carriers)</text>
  ${[
    [56, 'VT #1 (heap)'],
    [96, 'VT #2 (heap)'],
    [136, 'VT #3 (heap)'],
    [176, '… VT #2000'],
  ].map(([y, lbl]) => `
    <rect x="584" y="${y}" width="142" height="32" rx="7" fill="#fff" stroke="#336791" stroke-width="1.8" stroke-dasharray="4 3"/>
    <text x="655" y="${y + 22}" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">${lbl}</text>
  `).join('')}
  <line x1="732" y1="88" x2="876" y2="88" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG2)"/>
  <text x="804" y="78" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">mount</text>
  <line x1="876" y1="154" x2="732" y2="154" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#arO)"/>
  <text x="804" y="143" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">unmount</text>
  <text x="804" y="176" text-anchor="middle" font-size="16" fill="#555">on I/O / sleep</text>
  <rect x="884" y="60" width="198" height="58" rx="10" fill="#d4efdf" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="983" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Carrier 1 (OS)</text>
  <text x="983" y="108" text-anchor="middle" font-size="16" fill="#404040">CPU core 1</text>
  <rect x="884" y="132" width="198" height="58" rx="10" fill="#d4efdf" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="983" y="158" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Carrier 2 (OS)</text>
  <text x="983" y="180" text-anchor="middle" font-size="16" fill="#404040">CPU core 2</text>
  <rect x="584" y="216" width="498" height="44" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="833" y="244" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">JVM schedules VTs on 1 carrier per CPU (JEP 444, Java 21+)</text>
</svg>`;

/* SVG 3 — Measured throughput chart from 16.2a (300 ms I/O wait, 2 CPUs). */
const throughputChart = () => {
  const groups = [
    { u: '100 users', p: 325.8, v: 325.0 },
    { u: '200 users', p: 656.3, v: 654.3 },
    { u: '400 users', p: 659.5, v: 1280.2 },
    { u: '1,000 users', p: 658.6, v: 2588.1 },
    { u: '2,000 users', p: null, v: 2657.7 },
  ];
  const y0 = 212, scale = 176 / 3000;
  let s = `<svg viewBox="0 0 1110 256" width="1110" height="256" font-family="Arial">`;
  // Legend
  s += `<rect x="112" y="8" width="18" height="18" rx="4" fill="#e08a1e"/><text x="138" y="23" font-size="17" font-weight="700" fill="#b85a2b">Platform threads (200 max)</text>`;
  s += `<rect x="405" y="8" width="18" height="18" rx="4" fill="#2f7d4f"/><text x="431" y="23" font-size="17" font-weight="700" fill="#1f6b40">Virtual threads (enabled=true)</text>`;
  s += `<rect x="745" y="4" width="350" height="30" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/><text x="920" y="25" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">4× throughput on same 2 CPUs</text>`;
  // Grid lines
  [0, 1000, 2000, 3000].forEach((val) => {
    const y = y0 - val * scale;
    s += `<line x1="95" y1="${y}" x2="1085" y2="${y}" stroke="${val === 0 ? '#666' : '#e0e0e0'}" stroke-width="${val === 0 ? 2 : 1.5}"/>`;
    s += `<text x="86" y="${y + 6}" text-anchor="end" font-size="16" fill="#666">${val.toLocaleString('en-US')}</text>`;
  });
  // Little's law ceiling line at 666 req/s (drawn behind bars; callout badge drawn after bars in open left space)
  const yCap = y0 - 666 * scale;
  s += `<line x1="95" y1="${yCap.toFixed(1)}" x2="1085" y2="${yCap.toFixed(1)}" stroke="#c0392b" stroke-width="2" stroke-dasharray="7 5"/>`;
  // Bars
  groups.forEach((g, i) => {
    const gx = 130 + i * 195;
    if (g.p !== null) {
      const h = g.p * scale, y = y0 - h;
      const dy = g.p < 400 ? 3 : 7;
      s += `<rect x="${gx}" y="${y.toFixed(1)}" width="58" height="${h.toFixed(1)}" rx="5" fill="#e08a1e"/>`;
      s += `<text x="${gx + 29}" y="${(y - dy).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">${Math.round(g.p)}</text>`;
    } else {
      s += `<rect x="${gx}" y="${(y0 - 39).toFixed(1)}" width="58" height="39" rx="5" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8" stroke-dasharray="4 3"/>`;
      s += `<text x="${gx + 29}" y="${(y0 - 14).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">~659</text>`;
    }
    const hv = g.v * scale, yv = y0 - hv;
    const dyv = g.v < 400 ? 3 : 7;
    s += `<rect x="${gx + 66}" y="${yv.toFixed(1)}" width="58" height="${hv.toFixed(1)}" rx="5" fill="#2f7d4f"/>`;
    s += `<text x="${gx + 95}" y="${(yv - dyv).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">${Math.round(g.v).toLocaleString('en-US')}</text>`;
    s += `<text x="${gx + 62}" y="242" text-anchor="middle" font-size="17" font-weight="700" fill="#333">${g.u}</text>`;
  });
  // Callout badge for 666 req/s cap in open space above 100/200 users (leader drops through gap at x=289)
  s += `<rect x="114" y="102" width="332" height="32" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>`;
  s += `<text x="280" y="124" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">Platform cap: 200 ÷ 0.3s = 666 req/s</text>`;
  s += `<line x1="289" y1="134" x2="289" y2="${yCap.toFixed(1)}" stroke="#c0392b" stroke-width="2" stroke-dasharray="4 3"/>`;
  s += `<circle cx="289" cy="${yCap.toFixed(1)}" r="3.5" fill="#c0392b"/>`;
  return s + '</svg>';
};

/* SVG 5 — DB pool bottleneck (16.2b): 200 virtual threads hit 10 HikariCP connections. */
const dbPoolBottleneck = () => `<svg viewBox="0 0 1110 204" width="1110" height="204" font-family="Arial">
  <defs>
    <marker id="arD1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arD2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arD3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="18" width="275" height="168" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="147" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">200 virtual threads</text>
  <text x="147" y="90" text-anchor="middle" font-size="17" fill="#333">all enter at once</text>
  <text x="147" y="126" text-anchor="middle" font-size="16" fill="#555">Tomcat's 200-thread gate</text>
  <text x="147" y="150" text-anchor="middle" font-size="16" fill="#555">is gone</text>
  <line x1="288" y1="102" x2="352" y2="102" stroke="#b85a2b" stroke-width="4" marker-end="url(#arD1)"/>

  <rect x="358" y="18" width="334" height="168" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="525" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">HikariCP pool: 10 conns</text>
  <text x="525" y="84" text-anchor="middle" font-size="17" fill="#555">each request holds 1 conn for 200 ms</text>
  ${Array.from({ length: 10 }, (_, i) => `<rect x="${388 + i * 28}" y="102" width="22" height="28" rx="4" fill="#2f7d4f"/>`).join('')}
  <text x="525" y="164" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">10 ÷ 0.2 s = 50 req/s max</text>

  <path d="M694,78 L768,54" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arD2)"/>
  <path d="M694,128 L768,152" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arD3)"/>

  <rect x="774" y="12" width="326" height="80" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="937" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ ≤ 50 req/s succeed</text>
  <text x="937" y="74" text-anchor="middle" font-size="16" fill="#555">get one of the 10 connections</text>

  <rect x="774" y="110" width="326" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="937" y="144" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">✗ 52.2% → 503 DB_BUSY</text>
  <text x="937" y="174" text-anchor="middle" font-size="17" fill="#555">884 errors · p50 2,023 ms</text>
</svg>`;

/* SVG 6 — Pinning on Java 21 vs unmounting on Java 25 (JEP 491). */
const pinningDiagram = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="arP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="6" width="530" height="260" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Java 21: synchronized PINS carrier</text>
  <rect x="28" y="58" width="290" height="54" rx="9" fill="#fadbd8" stroke="#c0392b" stroke-width="2"/>
  <text x="173" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Carrier 1  🔒 VT #1 (300 ms)</text>
  <rect x="28" y="124" width="290" height="54" rx="9" fill="#fadbd8" stroke="#c0392b" stroke-width="2"/>
  <text x="173" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Carrier 2  🔒 VT #2 (300 ms)</text>
  <rect x="336" y="58" width="186" height="120" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="429" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#333">98 other VTs</text>
  <text x="429" y="126" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">stuck waiting!</text>
  <text x="429" y="156" text-anchor="middle" font-size="16" fill="#555">no free carrier</text>
  <text x="275" y="216" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">2 carriers ÷ 0.3 s = 6.7 req/s ceiling</text>
  <text x="275" y="246" text-anchor="middle" font-size="17" fill="#555">Measured: 6.6 req/s · p50 = 15,055 ms</text>

  <rect x="570" y="6" width="530" height="260" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Java 25 (JEP 491) or ReentrantLock</text>
  <rect x="588" y="58" width="222" height="54" rx="9" fill="#d4efdf" stroke="#2f7d4f" stroke-width="2"/>
  <text x="699" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Carrier 1  ▶ VT #3</text>
  <rect x="588" y="124" width="222" height="54" rx="9" fill="#d4efdf" stroke="#2f7d4f" stroke-width="2"/>
  <text x="699" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Carrier 2  ▶ VT #4</text>
  <line x1="816" y1="118" x2="884" y2="118" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arP)"/>
  <text x="850" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">unmount</text>
  <rect x="892" y="58" width="190" height="120" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="987" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">VT #1, #2…</text>
  <text x="987" y="126" text-anchor="middle" font-size="16" fill="#555">sleeping on heap</text>
  <text x="987" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">carriers stay busy</text>
  <text x="835" y="216" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Same class files — zero code changes</text>
  <text x="835" y="246" text-anchor="middle" font-size="17" fill="#555">Measured: 320.8 req/s · p50 = 302 ms</text>
</svg>`;

/* SVG 7 — Preemptive OS time-slicing vs Non-preemptive virtual scheduler on CPU work (BCrypt). */
const cpuScheduling = () => {
  const colors = ['#336791', '#e08a1e', '#2f7d4f', '#b85a2b', '#336791', '#e08a1e', '#2f7d4f', '#b85a2b', '#336791', '#e08a1e'];
  const labels = ['R1', 'R2', 'R3', 'R4', 'R1', 'R2', 'R3', 'R4', 'R1', '…'];
  return `<svg viewBox="0 0 1110 316" width="1110" height="316" font-family="Arial">
  <rect x="10" y="6" width="1090" height="142" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="30" y="38" font-size="21" font-weight="800" fill="#245077">Platform threads — preemptive OS scheduler (fair time slices)</text>
  ${colors.map((m, i) => `
    <rect x="${30 + i * 64}" y="58" width="60" height="48" rx="6" fill="${m}"/>
    <text x="${60 + i * 64}" y="89" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${labels[i]}</text>
  `).join('')}
  <text x="30" y="132" font-size="16" fill="#555">OS pauses and rotates all 50 threads → everyone finishes around the same time</text>
  <rect x="706" y="48" width="374" height="86" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="893" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">p50: 1,774 ms · p95: 2,698 ms</text>
  <text x="893" y="108" text-anchor="middle" font-size="16" fill="#555">29.5 req/s (2 CPUs ÷ ~70 ms BCrypt)</text>

  <rect x="10" y="166" width="1090" height="144" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="30" y="198" font-size="21" font-weight="800" fill="#a52a1d">Virtual threads — non-preemptive (runs until it blocks or ends)</text>
  <rect x="30" y="218" width="150" height="48" rx="6" fill="#2f7d4f"/>
  <text x="105" y="249" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Req 1 (68 ms)</text>
  <rect x="186" y="218" width="150" height="48" rx="6" fill="#336791"/>
  <text x="261" y="249" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Req 2 (65 ms)</text>
  <rect x="342" y="218" width="108" height="48" rx="6" fill="#e08a1e"/>
  <text x="396" y="249" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Req 3…</text>
  <rect x="456" y="218" width="214" height="48" rx="6" fill="#fadbd8" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="563" y="249" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Req 48 waits &gt; 11 s!</text>
  <text x="30" y="294" font-size="16" fill="#555">Nothing blocks so nothing unmounts → lucky requests finish fast, tail starves</text>
  <rect x="706" y="208" width="374" height="86" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="893" y="238" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">p50: 65–68 ms · p95: &gt; 11,000 ms</text>
  <text x="893" y="268" text-anchor="middle" font-size="16" fill="#555">29.0–30.5 req/s (same throughput)</text>
</svg>`;
};

/* SVG 8 — HTTP/2 Rapid Reset (CVE-2023-44487) attack & defense. */
const rapidReset = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="arH1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arH2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="18" width="276" height="182" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="148" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b">HTTP/2 Attacker</text>
  <text x="148" y="90" text-anchor="middle" font-size="17" fill="#333">1. Open HTTP/2 stream</text>
  <text x="148" y="120" text-anchor="middle" font-size="17" fill="#333">2. Cancel (RST_STREAM)</text>
  <text x="148" y="152" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">3. Repeat × 1,000s/conn</text>
  <text x="148" y="182" text-anchor="middle" font-size="16" fill="#666">Aug–Oct 2023</text>

  <line x1="290" y1="108" x2="378" y2="108" stroke="#c0392b" stroke-width="4" marker-end="url(#arH1)"/>
  <text x="334" y="88" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">398M</text>
  <text x="334" y="136" text-anchor="middle" font-size="16" fill="#555">req/s peak</text>

  <rect x="384" y="18" width="332" height="182" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="550" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Server without limits</text>
  <text x="550" y="90" text-anchor="middle" font-size="17" fill="#333">Starts work for every stream,</text>
  <text x="550" y="116" text-anchor="middle" font-size="17" fill="#333">then throws the result away</text>
  <text x="550" y="154" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Remove 200-thread cap alone →</text>
  <text x="550" y="180" text-anchor="middle" font-size="16" fill="#555">attacker picks your workload</text>

  <line x1="720" y1="108" x2="778" y2="108" stroke="#2f7d4f" stroke-width="4" marker-end="url(#arH2)"/>
  <text x="749" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">fix</text>

  <rect x="784" y="18" width="316" height="182" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="942" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Explicit defenses</text>
  <text x="942" y="90" text-anchor="middle" font-size="17" fill="#333">✓ Upgrade Tomcat / Boot</text>
  <text x="942" y="122" text-anchor="middle" font-size="17" fill="#333">✓ CDN / proxy stream caps</text>
  <text x="942" y="154" text-anchor="middle" font-size="17" fill="#333">✓ Pool timeout + bulkheads</text>
  <text x="942" y="182" text-anchor="middle" font-size="16" fill="#555">✓ Per-user rate limits</text>
</svg>`;

/* Reusable thin-stroke icons for icards. */
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#2f7d4f');
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#336791');
const icoLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#c0392b');
const icoCpu = iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>', '#b85a2b');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#2f7d4f');
const icoServer = iconSvg('<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/>', '#336791');
const icoSliders = iconSvg('<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 16 — Performance and load…', bai: '16.2' }, [
  {
    cover: true,
    t: 'Virtual threads in a<br>Spring Boot server',
    sub: '4× I/O throughput with one property — and the three<br>places virtual threads do not help (or hurt).',
  },

  {
    t: 'What you will get from this lesson',
    body: `${icards([
      [icoBolt, '4× I/O throughput', 'Why Tomcat caps platform threads at <b>200</b> — and how one Spring Boot line scales waiting workloads from <b>659 → 2,658 req/s</b>.'],
      [icoDb, 'DB pool still caps you', 'Why virtual threads never create database connections: <b>52.2% 503 DB_BUSY</b> with a 10-connection pool.'],
      [icoLock, 'Java 21 pinning trap', `How blocking inside ${c('synchronized')} collapses throughput to <b>6.6 req/s</b> — and how <b>Java 24+ (JEP 491)</b> fixes it.`],
      [icoCpu, 'CPU work & real security', 'Why BCrypt tail latency worsens (p95 &gt; 11 s), habits that change, Node.js/WebFlux, and <b style="white-space:nowrap">CVE-2023-44487</b>.'],
    ], 2, { fs: 20 })}
    ${box('Measured on a real server', 'Every number in this deck ran on <b>LabFlow</b> (Spring Boot 4.1.2, Tomcat, Java 21.0.12.1 &amp; Java 25.0.5.1) on <b style="white-space:nowrap">2 CPUs / 1 GB</b> + PostgreSQL 16 + k6 2.4.0.', 'lam')}`,
  },

  {
    t: 'Everyday picture first: waiters and cooks',
    body: `${restaurant()}
    ${two(
      box('When virtual threads shine', 'LabFlow calls school SSO, sends e-mail, queries a payment gateway — each call makes a thread <b>sit and wait</b>.', 'xanh'),
      box('When they cannot help', 'If the kitchen itself is full (<b>pure CPU work</b>), changing the waiter rule will not cook dishes any faster.', 'do2'),
    )}`,
  },

  {
    t: 'Thread per request — and why 200',
    body: `${threadModel()}
    ${two(
      box('Why Spring MVC blocks', 'Call DB, wait, call SSO, wait — plain blocking code is easy to read and debug. Each platform thread reserves <b>1 MB stack</b> by default.', 'lam'),
      box('The 200-thread ceiling', 'With 300 ms I/O waits, <b>200 ÷ 0.3 s = 666 req/s</b> (Little’s law — same shape as the DB pool in 16.1). User #201 queues in Tomcat.', 'do2'),
    )}`,
  },

  {
    t: 'The wait endpoint & the one-line switch',
    body: `${java(`private static Map<String, Object> luong(Object kq) {
    Thread t = Thread.currentThread();
    return Map.of("kq", kq, "luong", t.isVirtual() ? "virtual" : t.getName());
}
@GetMapping("/cho")
Map<String, Object> cho(@RequestParam(defaultValue = "300") int ms) throws InterruptedException {
    Thread.sleep(ms);
    return luong(ms);
}`, { sm: true, hl: [3, 7] })}
    ${term(`$ curl -s "$API/api/v1/demo16/cho?ms=10"; echo
{"kq":10,"luong":"http-nio-8080-exec-1"}
$ # Enable virtual threads: spring.threads.virtual.enabled=true
$ curl -s "$API/api/v1/demo16/cho?ms=10"; echo
{"kq":10,"luong":"virtual"}`, { sm: true, hl: [2, 5] })}
    ${box('Zero controller changes', 'The same blocking method moves from Tomcat’s <code class="i">http-nio-8080-exec-*</code> pool onto a JVM virtual thread.', 'xanh')}`,
  },

  {
    t: 'Measuring 300 ms wait: 100 to 2,000 users',
    body: `${term(`$ for v in 100 200 400 1000; do tai "platform $v người" "/api/v1/demo16/cho?ms=300" $v 15s; done
platform 100 người   4982 req   325.8 req/s  lỗi   0.0%  p50   302  p95   308  p99   395  max   492 ms
platform 200 người  10000 req   656.3 req/s  lỗi   0.0%  p50   301  p95   312  p99   324  max   345 ms
platform 400 người  10200 req   659.5 req/s  lỗi   0.0%  p50   602  p95   623  p99   841  max   891 ms
platform 1000 người  10798 req   658.6 req/s  lỗi   0.0%  p50  1507  p95  1720  p99  1758  max  1779 ms`, { sm: true, title: '16.2a · Platform threads (Tomcat max 200 · no DB)', hl: [4, 5] })}
    ${term(`$ for v in 100 200 400 1000 2000; do tai "virtual $v người" "/api/v1/demo16/cho?ms=300" $v 15s; done
virtual 100 người    4972 req   325.0 req/s  lỗi   0.0%  p50   302  p95   310  p99   395  max   490 ms
virtual 200 người   10000 req   654.3 req/s  lỗi   0.0%  p50   302  p95   315  p99   331  max   348 ms
virtual 400 người   19588 req  1280.2 req/s  lỗi   0.0%  p50   302  p95   325  p99   354  max   551 ms
virtual 1000 người  39474 req  2588.1 req/s  lỗi   0.0%  p50   336  p95   587  p99   711  max   978 ms
virtual 2000 người  41424 req  2657.7 req/s  lỗi   0.0%  p50   753  p95   959  p99   986  max  1022 ms`, { sm: true, title: '16.2a · Virtual threads (spring.threads.virtual.enabled=true)', hl: [5, 6] })}
    ${box('What changed?', 'Platform stalls at <b>~659 req/s</b> (p50 jumps to <b>1,507 ms</b>). Virtual climbs to <b>2,658 req/s</b> until HTTP/JSON CPU limits kick in.', 'xanh')}`,
  },

  {
    t: 'Reading the numbers: 4× throughput & heap cost',
    body: `${throughputChart()}
    ${bang(['Metric (measured)', 'Platform (1,000 users)', 'Virtual (2,000 users)'], [
      ['Throughput &amp; p50', '658.6 req/s · p50 1,507 ms', '<b class="xanh">2,657.7 req/s</b> · p50 753 ms'],
      [c('jvm_threads_live_threads'), '<b>237.0</b> OS threads', '<b class="xanh">33.0</b> OS threads (VTs not counted)'],
      ['App memory (1 GiB limit)', '<b>642.1 MiB</b>', '<b class="do">939.9 MiB</b> (2,000 request stacks in heap)'],
    ], { crit: true, co: 19 })}
    <p class="nho" style="margin:0">Virtual threads make waiting <b>cheap, not free</b>: 2,000 requests in flight means 2,000 sets of request objects + stacks in the heap.</p>`,
  },

  {
    t: 'What spring.threads.virtual.enabled turns on',
    body: `${hub(['Boot 4', 'Virtual'], [
      { t: 'Tomcat HTTP executor', s: 'virtual thread per request', mau: '#336791' },
      { t: '@Async tasks', s: 'SimpleAsyncTaskExecutor', mau: '#2f7d4f' },
      { t: '@Scheduled jobs', s: 'virtual task scheduler', mau: '#b85a2b' },
      { t: 'Several Boot clients', s: 'blocking calls unmount', mau: '#336791' },
    ], { w: 1110, h: 370, bw: 300, bh: 68, fs: 20 })}
    ${two(
      yml(`spring:
  threads:
    virtual:
      enabled: true`, { sm: true, hl: [4] }),
      box('Java 21+ · Spring Boot 4', 'Keep ordinary blocking MVC code — <b>no <code class="i">Mono</code>, no callbacks</b>. That simplicity is the whole point compared with WebFlux.', 'xanh'),
      'r46',
    )}`,
  },

  {
    t: 'Trap 1: virtual threads add NO DB connections',
    body: `${dbPoolBottleneck()}
    ${term(`$ tai "virtual + CSDL" "/api/v1/demo16/giu?ms=200" 200 15s
virtual + CSDL       1695 req    98.6 req/s  lỗi  52.2%  p50  2023  p95  2410  p99  2580  max  2749 ms
$ so labflow_api_errors_total
labflow_api_errors_total{code="DB_BUSY",status="503"} 884.0`, { sm: true, title: '16.2b · Virtual threads + PostgreSQL (HikariCP pool = 10)', hl: [2, 4] })}
    ${box('Protect every scarce resource explicitly', 'Tomcat’s 200 threads used to be an accidental shield. Now add explicit limits: pool timeout + 503 (16.1), <code class="i">Semaphore</code>/bulkhead, rate limits. <b>Never pool virtual threads — limit the resource.</b>', 'do2')}`,
  },

  {
    t: 'Trap 2: pinning with synchronized on Java 21',
    body: `${java(`@GetMapping("/ghim") // same 300 ms sleep, inside synchronized
Map<String, Object> ghim(@RequestParam(defaultValue = "300") int ms) throws InterruptedException {
    Object khoa = new Object();           // per-request lock: NO contention
    synchronized (khoa) { Thread.sleep(ms); }
    return luong(ms);
}`, { sm: true, hl: [3, 4] })}
    ${term(`# Java 21.0.12.1 LTS · 2 CPUs · 100 users
Java 21 /cho         4920 req   321.6 req/s  lỗi   0.0%  p50   302  p95   312  p99   524  max   604 ms
Java 21 /ghim         198 req     6.6 req/s  lỗi   0.0%  p50 15055  p95 16266  p99 16275  max 16282 ms
# -Djdk.tracePinnedThreads=short
VirtualThread[#3759,tomcat-handler-3719]/runnable@ForkJoinPool-1-worker-2 reason:MONITOR
    vn.labflow.demo16.Demo16Controller.ghim(Demo16Controller.java:79) <== monitors:1
# Java 25.0.5.1 LTS (same class files · JEP 491 from Java 24)
Java 25 /ghim        4900 req   320.8 req/s  lỗi   0.0%  p50   302  p95   313  p99   564  max   663 ms`, { sm: true, title: '16.2c · Pinning benchmark (Java 21 vs Java 25)', hl: [3, 6, 8] })}
    ${box('49× collapse with zero lock contention', 'Even a private per-request lock pins the carrier on Java 21: <b>322 → 6.6 req/s</b>, p50 <b>15.1 s</b>. Java 25 restores <b>321 req/s</b>.', 'do2')}`,
  },

  {
    t: 'Why pinning happens — and how to fix it',
    body: `${pinningDiagram()}
    ${two(
      box('Rules on Java 21', 'No blocking I/O inside <code class="i">synchronized</code> — replace with <code class="i">ReentrantLock</code>. Debug with <code class="i" style="white-space:nowrap">-Djdk.tracePinnedThreads=short</code>; in production monitor JFR <code class="i">jdk.VirtualThreadPinned</code>.', 'do2'),
      box('Java 25 &amp; keep drivers updated', '<b>JEP 491</b> (Java 24+) lets virtual threads unmount inside <code class="i">synchronized</code> (JNI native frames still pin). PostgreSQL JDBC &amp; Tomcat replaced monitors in 2023–2024 — stay updated, or run on <b>Java 25</b>.', 'xanh'),
    )}`,
  },

  {
    t: 'Trap 3: pure CPU work (BCrypt benchmark)',
    body: `${java(`// Pure CPU work (~70 ms per check): BCrypt cost 10
@GetMapping("/bam")
Map<String, Object> bam() { return luong(bcrypt.matches("mat-khau-mau", hashMau)); }`, { sm: true, hl: [3] })}
    ${term(`$ tai "platform bcrypt" "/api/v1/demo16/bam" 50 15s
platform bcrypt       468 req    29.5 req/s  lỗi   0.0%  p50  1774  p95  2698  p99  3073  max  3207 ms

$ tai "virtual bcrypt" "/api/v1/demo16/bam" 50 15s
virtual bcrypt        482 req    29.0 req/s  lỗi   0.0%  p50    68  p95 11082  p99 13438  max 13865 ms
$ tai "virtual bcrypt (lần 2)" "/api/v1/demo16/bam" 50 15s
virtual bcrypt (lần 2)    505 req    30.5 req/s  lỗi   0.0%  p50    65  p95 11334  p99 12680  max 13094 ms`, { sm: true, title: '16.2d · BCrypt cost 10 · 50 concurrent users · 2 CPUs', hl: [2, 5, 7] })}
    ${two(
      box('Same throughput (~29–30 req/s)', '<b>2 CPUs ÷ ~70 ms</b>. Nothing waits on I/O, so there is nothing to unmount. Virtual threads never add CPUs.', 'lam'),
      box('Worse tail latency (p95 &gt; 11 s)', 'Platform p95 is <b>2.7 s</b>. Virtual p95 hits <b>11.1–11.3 s</b> in both runs — some finish in 65 ms while others starve!', 'do2'),
    )}`,
  },

  {
    t: 'Preemptive vs non-preemptive scheduling',
    body: `${cpuScheduling()}
    ${box('General rule: when virtual threads help', 'Use virtual threads when threads spend most of their time <b>waiting</b> (HTTP calls, DB, files) and concurrency exceeds ~200. For <b>CPU-heavy endpoints</b>, platform threads or a <b>bounded executor</b> give fairer latency.', 'lam')}`,
  },

  {
    t: 'Habits that change with virtual threads',
    body: `${vsd(
      `<ul style="font-size:20px;margin:0;padding-left:24px;gap:10px">
        <li><b>ThreadLocal as a cache</b> — e.g. one ${c('SimpleDateFormat')} per thread. With 1 virtual thread per request, it allocates a new object every time and never reuses it.</li>
        <li><b>Pooling virtual threads</b> — wrapping them in a fixed thread pool to throttle downstream calls defeats their purpose.</li>
      </ul>`,
      `<ul style="font-size:20px;margin:0;padding-left:24px;gap:10px">
        <li><b>Immutable, thread-safe objects</b> — share a single ${c('DateTimeFormatter')} across all threads instead of per-thread caches.</li>
        <li><b>One virtual thread per task</b> — use ${c('Executors.newVirtualThreadPerTaskExecutor()')}, and limit the <b>resource</b> with a ${c('Semaphore')} / bulkhead.</li>
      </ul>`,
      '✗ Old platform-thread habits',
      '✓ Virtual-thread habits',
    )}
    ${box('What keeps working unchanged', '<b>Request context</b> — MDC logging, Spring <code class="i">SecurityContext</code>, and transactions — still uses thread locals and keeps working because one request still runs on one virtual thread.', 'xanh')}`,
  },

  {
    t: '🕵️ HTTP/2 Rapid Reset (CVE-2023-44487)',
    body: `${rapidReset()}
    ${icards([
      [icoServer, 'Upgrade Tomcat / Boot', 'Fixed in Tomcat <b>10.1.14</b>, <b>9.0.81</b>, <b>8.5.94</b>. This CVE is patched by upgrading Spring Boot / Tomcat, not app code.'],
      [icoShield, 'Front with CDN / proxy', `Terminate Internet HTTP/2 at a reverse proxy/CDN; cap streams and ${c('server.tomcat.max-connections')} (default 8,192).`],
      [icoSliders, 'Add explicit limits', 'Virtual threads remove Tomcat’s 200-thread cap — add pool timeouts, bulkheads, and per-user rate limits.'],
    ], 3, { fs: 18 })}`,
  },

  {
    t: 'Virtual threads vs Spring WebFlux vs Node.js',
    giua: true,
    body: `${bang(['Dimension', 'MVC + Platform', 'MVC + Virtual', 'Spring WebFlux', 'Node.js'], [
      ['Concurrency', '1 OS thread / req', 'JVM mount / unmount', 'Project Reactor', 'Single event loop'],
      ['Code style', 'Plain blocking', '<b>Plain blocking</b>', `Reactive (${c('Mono')}/${c('Flux')})`, `${c('async')} / ${c('await')}`],
      ['Waiting cost', 'High (200 cap)', '<b class="xanh">Cheap</b>', '<b class="xanh">Cheap</b>', '<b class="xanh">Cheap</b>'],
      ['Stack traces', 'Readable', '<b class="xanh">Readable</b>', 'Painful to debug', 'Async frames'],
      ['CPU work', 'Fair OS slicing', 'Monopolises carrier', 'Blocks event loop', 'Blocks event loop'],
    ], { crit: true, co: 20 })}
    ${box('Practical choice for Java teams', 'Virtual threads give Java the same “waiting is cheap” economics as Node.js without <code class="i">async</code> colouring every caller. For most new CRUD &amp; gateway services, <b>MVC + virtual threads</b> is simpler than WebFlux.', 'xanh')}`,
  },

  {
    t: 'At work — and in the interview',
    body: `${two(
      cot(
        `<div style="font-weight:800;color:#245077;font-size:21px">Before enabling in production</div>`,
        steps([
          'Check Java version: <b>21</b> or <b>25</b>?',
          'Search for <code class="i">synchronized</code> around I/O calls',
          'Run JFR <code class="i">jdk.VirtualThreadPinned</code> for a day in staging',
          'Enable on I/O-heavy <b>gateways / BFFs / aggregators</b> (single-DB 10-conn CRUD changes little)',
          '<b>LabFlow (SWP391)</b>: Java 21 → platform is fine; Java 25 → 1 line is safe',
        ]),
      ),
      cot(
        `<div style="font-weight:800;color:#b85a2b;font-size:21px">🎤 4 classic interview questions</div>`,
        bang(['Question', 'Concise answer'], [
          ['What is it &amp; when it helps?', 'JVM-scheduled thread mounted on carriers; unmounts on I/O. Measured: <b>659 → 2,658 req/s</b> (300 ms wait, 2 CPUs).'],
          ['Make a slow DB faster?', '<b>No</b> — pool is still 10 (52% 503 DB_BUSY). It moves the bottleneck to the next scarce resource.'],
          ['What is pinning?', `Blocked in ${c('synchronized')} (Java 21) or JNI → holds carrier (322 → 6.6 req/s). Fix: ${c('ReentrantLock')} or Java 24+ (JEP 491).`],
          ['vs WebFlux vs Node.js?', 'All make waiting cheap; VT keeps blocking code. None helps pure CPU-bound work.'],
        ], { crit: true, co: 17 }),
      ),
    )}`,
  },

  {
    t: 'Practice: 3 real-world scenarios',
    body: `${steps([
      'An endpoint calls school SSO (<b>150 ms</b>) + reads 1 PostgreSQL row (<b>5 ms</b>) at <b>1,500 users</b> (pool 10). Estimate throughput for 200 platform threads vs virtual threads. What limits each?',
      'A teammate wraps <code class="i">RestClient</code> in <code class="i">synchronized (this)</code> “to avoid duplicates”. What happens on Java 21 + virtual threads, and what do you write instead?',
      'Why does turning on virtual threads not improve p95 on the BCrypt login endpoint?',
    ])}
    <div style="font-weight:800;color:#1f6b40;font-size:19px;letter-spacing:.4px;text-transform:uppercase;margin-top:4px">✓ Answers &amp; reasoning</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;align-items:stretch">
      ${box('1 · SSO + PostgreSQL', '<div style="font-size:18.5px;line-height:1.4">Platform: <b>200 ÷ 0.155 s ≈ 1,290 req/s</b> (threads bind). Virtual: DB holds 5 ms ⇒ <b>10 ÷ 0.005 = 2,000 req/s</b>, so CPU or SSO’s rate limit binds first — measure SSO before promising.</div>', 'xanh')}
      ${box('2 · synchronized (this)', `<div style="font-size:18.5px;line-height:1.4">Every VT pins its carrier for the full HTTP call (2 carriers ⇒ <b>2 calls app-wide</b>, stalling other requests). Use ${c('ReentrantLock')} (or per-key / idempotency lock) and upgrade to Java 25.</div>`, 'xanh')}
      ${box('3 · BCrypt login p95', '<div style="font-size:18.5px;line-height:1.4">BCrypt is pure CPU — nothing waits to overlap. Throughput stays at <b>CPUs ÷ 70 ms (~30 req/s)</b>, and non-preemptive scheduling worsens the tail (<b>p95 &gt; 11 s</b> in both runs).</div>', 'xanh')}
    </div>`,
  },

  {
    t: 'Key terms & check yourself',
    body: `<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:19px">
      ${kw('Platform thread', '1 : 1 OS thread')}
      ${kw('Virtual thread', 'JVM-scheduled (JEP 444)')}
      ${kw('Carrier thread', '1 OS thread / CPU')}
      ${kw('Mount / unmount', 'attach / detach on block')}
      ${kw('Pinning', 'stuck holding carrier')}
      ${kw('Preemptive', 'OS interrupts; VT does not')}
    </div>
    ${steps([
      `Why did ${c('jvm_threads_live_threads')} drop from <b>237 → 33</b> while app memory rose from <b>642 → 940 MiB</b>?`,
      `What collapsed ${c('/ghim')} from <b>322 → 6.6 req/s</b> on Java 21, and why did Java 25 fix it with the same bytecode?`,
      'Why should you never pool virtual threads to throttle calls to a slow external API?',
    ])}
    <div style="font-weight:800;color:#1f6b40;font-size:19px;letter-spacing:.4px;text-transform:uppercase;margin-top:4px">✓ Answers</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;align-items:stretch">
      ${box('1 · Threads vs heap', '<div style="font-size:18.5px;line-height:1.4">Virtual threads are not OS threads (only <b>33 OS threads</b> stay live), but 2,000 in-flight requests hold <b>2,000 stacks + request objects</b> in the heap.</div>', 'xanh')}
      ${box('2 · Pinning on Java 21', `<div style="font-size:18.5px;line-height:1.4">Blocking inside ${c('synchronized')} pinned the 2 carriers (<b>2 ÷ 0.3 s ≈ 6.7 req/s</b>). Java 24+ (<b>JEP 491</b>) unmounts inside ${c('synchronized')}.</div>`, 'xanh')}
      ${box('3 · Limit the resource', `<div style="font-size:18.5px;line-height:1.4">Virtual threads are cheap; the downstream API is scarce. Cap the <b>resource</b> with a ${c('Semaphore')}/bulkhead, pool timeout, or per-user rate limit.</div>`, 'xanh')}
    </div>`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
      <li>Tomcat’s <b>200 platform threads</b> cap I/O throughput at threads ÷ wait; virtual threads removed that cap (<b>659 → 2,658 req/s</b> with one line)</li>
      <li>They do <b>not</b> add DB connections (<b>52% 503</b> with pool 10) and do <b>not</b> add CPU (BCrypt ~30 req/s, worse tail p95 &gt; 11 s)</li>
      <li>On <b>Java 21</b>, blocking inside <code class="i">synchronized</code> pins carriers (<b>6.6 req/s</b>); <b>Java 24+ (JEP 491)</b> fixed it (<b>321 req/s</b> on Java 25)</li>
      <li>Removing an accidental limit means adding <b>deliberate limits</b>: pool timeouts, bulkheads, rate limits, and an up-to-date Tomcat</li>
    </ul>
    ${box('Go deeper', '<b>JEP 444</b> (Virtual Threads, Java 21) · <b>JEP 491</b> (Synchronize without Pinning, Java 24) · <b>Spring Boot Docs</b> (Task Execution &amp; Virtual Threads).', 'lam')}`,
  },
]);
