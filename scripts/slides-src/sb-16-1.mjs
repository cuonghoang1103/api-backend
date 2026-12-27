/**
 * sb-16-1 — Spring Boot · Chapter 16 · Lesson 16.1 "Connection pool sizing with HikariCP" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (LabFlow: Spring Boot 4.1.2, Java 21, HikariCP + PostgreSQL 16 2 CPUs + Redis 7 + k6 2.4.0).
 * 20 slides · 7 custom inline SVGs · tables, icards, vsd, steps, real k6 / Prometheus / PostgreSQL outputs.
 */
import { lamDeck, java, sql, term, bang, two, three, box, steps, cards, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-16-1',
  code: 'SB 16.1',
  title: 'Connection pool sizing with HikariCP',
  sub: 'pool ceiling · Little’s law · 503 vs 500 · idle in transaction · leaks · bulkhead',
};

/* ─── SVG #1: Bank branch everyday analogy (Slide 3) ─── */
const bankSvg = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs><marker id="mBank" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Left: Queue -->
  <rect x="10" y="20" width="250" height="225" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="135" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Waiting queue</text>
  <g fill="#336791">
    <circle cx="55" cy="112" r="14"/><rect x="41" y="130" width="28" height="32" rx="8"/>
    <circle cx="95" cy="112" r="14"/><rect x="81" y="130" width="28" height="32" rx="8"/>
    <circle cx="135" cy="112" r="14"/><rect x="121" y="130" width="28" height="32" rx="8"/>
    <circle cx="175" cy="112" r="14"/><rect x="161" y="130" width="28" height="32" rx="8"/>
    <circle cx="215" cy="112" r="14" opacity=".45"/><rect x="201" y="130" width="28" height="32" rx="8" opacity=".45"/>
  </g>
  <text x="135" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Take a ticket &amp; wait</text>
  <text x="135" y="222" text-anchor="middle" font-size="16" fill="#555">max 5 customers / min</text>

  <!-- Arrow queue -> counters -->
  <line x1="264" y1="132" x2="314" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mBank)"/>

  <!-- Middle: 10 Counters -->
  <rect x="322" y="20" width="430" height="225" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="537" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">10 service counters (2 min each)</text>
  <g font-size="16" font-weight="700" text-anchor="middle">
    <rect x="342" y="72" width="70" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="377" y="107" fill="#1f6b40">#1</text>
    <rect x="422" y="72" width="70" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="457" y="107" fill="#1f6b40">#2</text>
    <rect x="502" y="72" width="70" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="537" y="107" fill="#1f6b40">#3</text>
    <rect x="582" y="72" width="70" height="58" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
    <text x="617" y="107" fill="#b85a2b">…</text>
    <rect x="662" y="72" width="70" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="697" y="107" fill="#c0392b">#10</text>
  </g>
  <rect x="342" y="150" width="390" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="537" y="182" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Counter #10: chatting on the phone</text>
  <text x="537" y="210" text-anchor="middle" font-size="16" fill="#555">Holds a counter idle while the queue grows</text>

  <!-- Arrow counters -> tellers -->
  <line x1="756" y1="132" x2="806" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mBank)"/>

  <!-- Right: 2 Tellers -->
  <rect x="814" y="20" width="286" height="225" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="957" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Only 2 tellers</text>
  <g fill="#2f7d4f">
    <circle cx="912" cy="108" r="18"/><rect x="892" y="130" width="40" height="38" rx="10"/>
    <circle cx="1002" cy="108" r="18"/><rect x="982" y="130" width="40" height="38" rx="10"/>
  </g>
  <text x="957" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Running between desks</text>
  <text x="957" y="222" text-anchor="middle" font-size="16" fill="#555">50 counters adds zero speed</text>
</svg>`;

/* ─── SVG #2: Request -> HikariCP Pool -> PostgreSQL (Slide 4) ─── */
const poolSvg = () => `<svg viewBox="0 0 1110 240" width="1110" height="240" font-family="Arial">
  <defs>
    <marker id="mPool" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mPoolG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mPoolB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- App threads -->
  <rect x="10" y="18" width="265" height="204" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="142" y="52" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">HTTP Requests</text>
  <rect x="34" y="72" width="217" height="36" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="142" y="96" text-anchor="middle" font-size="16" fill="#333">1st SQL query</text>
  <rect x="34" y="118" width="217" height="36" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="142" y="142" text-anchor="middle" font-size="16" fill="#333">or @Transactional</text>
  <text x="142" y="188" text-anchor="middle" font-size="16" fill="#555">Borrows a slot, then</text>
  <text x="142" y="209" text-anchor="middle" font-size="16" fill="#555">returns it when done</text>

  <!-- Borrow / return arrows -->
  <line x1="279" y1="95" x2="366" y2="95" stroke="#b85a2b" stroke-width="3" marker-end="url(#mPool)"/>
  <text x="322" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">borrow</text>
  <line x1="366" y1="145" x2="279" y2="145" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mPoolG)"/>
  <text x="322" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">return</text>

  <!-- HikariCP Pool -->
  <rect x="374" y="18" width="356" height="204" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="552" y="52" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">HikariCP Pool</text>
  <text x="552" y="76" text-anchor="middle" font-size="16" fill="#555">Fixed set opened at startup (default: 10)</text>
  <g>
    ${Array.from({ length: 10 }, (_, i) => {
      const col = i % 5, row = Math.floor(i / 5);
      const x = 398 + col * 64, y = 94 + row * 38;
      const busy = i < 6;
      return `<rect x="${x}" y="${y}" width="54" height="28" rx="6" fill="${busy ? '#336791' : '#2f7d4f'}" opacity="${busy ? '.85' : '.22'}" stroke="${busy ? '#245077' : '#2f7d4f'}" stroke-width="1.8"/>` +
        `<text x="${x + 27}" y="${y + 20}" text-anchor="middle" font-size="16" font-weight="700" fill="${busy ? '#fff' : '#1f6b40'}">${i + 1}</text>`;
    }).join('')}
  </g>
  <rect x="398" y="176" width="308" height="32" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>
  <text x="552" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Full? Extra requests wait in queue</text>

  <!-- Reused TCP arrow -->
  <line x1="734" y1="120" x2="818" y2="120" stroke="#336791" stroke-width="3.5" marker-end="url(#mPoolB)"/>
  <text x="776" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">reused</text>

  <!-- PostgreSQL -->
  <rect x="826" y="18" width="274" height="204" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="963" y="52" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">PostgreSQL</text>
  <text x="963" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Why opening is costly:</text>
  <text x="963" y="114" text-anchor="middle" font-size="16" fill="#555">• TCP + TLS handshake</text>
  <text x="963" y="140" text-anchor="middle" font-size="16" fill="#555">• Authentication</text>
  <text x="963" y="166" text-anchor="middle" font-size="16" fill="#555">• New OS process per conn</text>
  <text x="963" y="202" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Pool pays this cost ONCE</text>
</svg>`;

/* ─── SVG #3: Little's Law dual chart from real k6 data (Slide 6) ─── */
const littleSvg = () => {
  const users = ['10', '20', '50', '100'];
  const rps = [46.9, 49.1, 49.0, 49.1];
  const p50 = [207, 405, 1012, 2022];
  let s = `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">`;
  // Left panel: Throughput
  s += `<rect x="10" y="8" width="525" height="264" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>`;
  s += `<text x="272" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Throughput stays flat (~50 req/s)</text>`;
  // Dashed ceiling line at 50 req/s -> y = 85
  s += `<line x1="45" y1="85" x2="505" y2="85" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 6"/>`;
  s += `<text x="500" y="76" text-anchor="end" font-size="16" font-weight="700" fill="#c0392b">ceiling = 10 ÷ 0.2 s = 50 req/s</text>`;
  s += `<line x1="45" y1="225" x2="505" y2="225" stroke="#404040" stroke-width="2"/>`;
  users.forEach((u, i) => {
    const x = 80 + i * 108, h = Math.round((rps[i] / 50) * 140), y = 225 - h;
    s += `<rect x="${x}" y="${y}" width="66" height="${h}" rx="6" fill="#336791" opacity=".88"/>`;
    s += `<text x="${x + 33}" y="${y + 26}" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${rps[i].toFixed(1)}</text>`;
    s += `<text x="${x + 33}" y="252" text-anchor="middle" font-size="17" font-weight="700" fill="#333">${u} VUs</text>`;
  });

  // Right panel: p50 Latency
  s += `<rect x="575" y="8" width="525" height="264" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>`;
  s += `<text x="837" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">p50 latency grows linearly (ms)</text>`;
  s += `<line x1="610" y1="225" x2="1070" y2="225" stroke="#404040" stroke-width="2"/>`;
  users.forEach((u, i) => {
    const x = 645 + i * 108, h = Math.max(18, Math.round((p50[i] / 2100) * 155)), y = 225 - h;
    const fill = i === 3 ? '#c0392b' : '#e08a1e';
    s += `<rect x="${x}" y="${y}" width="66" height="${h}" rx="6" fill="${fill}" opacity=".9"/>`;
    s += `<text x="${x + 33}" y="${y - 8}" text-anchor="middle" font-size="17" font-weight="800" fill="${fill}">${p50[i]}</text>`;
    s += `<text x="${x + 33}" y="252" text-anchor="middle" font-size="17" font-weight="700" fill="#333">${u} VUs</text>`;
  });
  return s + '</svg>';
};

/* ─── SVG #4: Where the queue sits — Pool 10 vs Pool 100 (Slide 10) ─── */
const queueMoveSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="mQ" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
    <marker id="mQR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left: Pool = 10 -->
  <rect x="8" y="8" width="536" height="256" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="276" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Pool = 10: queue stays in Hikari (cheap)</text>
  <rect x="28" y="64" width="142" height="104" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="99" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Hikari queue</text>
  <text x="99" y="128" text-anchor="middle" font-size="16" fill="#555">90 waiting</text>
  <text x="99" y="150" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">visible &amp; cheap</text>
  <line x1="174" y1="116" x2="236" y2="116" stroke="#404040" stroke-width="3" marker-end="url(#mQ)"/>
  <text x="205" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">10</text>
  <rect x="244" y="64" width="278" height="104" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="383" y="96" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">PostgreSQL (2 CPUs)</text>
  <rect x="268" y="112" width="106" height="38" rx="7" fill="#2f7d4f"/><text x="321" y="137" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">CPU 1</text>
  <rect x="392" y="112" width="106" height="38" rx="7" fill="#2f7d4f"/><text x="445" y="137" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">CPU 2</text>
  <text x="276" y="206" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">46.1 req/s · 207 ms inside PG</text>
  <text x="276" y="236" text-anchor="middle" font-size="16" fill="#555">Low lock contention · p95 = 2.3 s</text>

  <!-- Right: Pool = 100 -->
  <rect x="566" y="8" width="536" height="256" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="834" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Pool = 100: queue moves INTO PostgreSQL</text>
  <rect x="586" y="64" width="136" height="104" rx="10" fill="#fff" stroke="#888" stroke-width="2"/>
  <text x="654" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#555">Hikari</text>
  <text x="654" y="134" text-anchor="middle" font-size="16" fill="#666">0 waiting</text>
  <line x1="726" y1="116" x2="788" y2="116" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mQR)"/>
  <text x="757" y="102" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">100!</text>
  <rect x="796" y="64" width="286" height="104" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="939" y="96" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">PostgreSQL (still 2 CPUs)</text>
  <text x="939" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">100 backends take turns</text>
  <text x="939" y="150" text-anchor="middle" font-size="16" fill="#555">RAM · locks · context switches</text>
  <text x="834" y="206" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">45.1 req/s · 2,032 ms inside PG!</text>
  <text x="834" y="236" text-anchor="middle" font-size="16" fill="#555">53× slower per query · p95 = 4.5 s</text>
</svg>`;

/* ─── SVG #5: Connection hold timeline — @Transactional vs split (Slide 12) ─── */
const txTimelineSvg = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <!-- Row 1: Inside @Transactional -->
  <text x="14" y="32" font-size="20" font-weight="800" fill="#a52a1d">✗ External call inside @Transactional (or Open Session in View)</text>
  <rect x="14" y="46" width="1082" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="22" y="54" width="84" height="56" rx="7" fill="#2f7d4f"/>
  <text x="64" y="88" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">SQL 1</text>
  <rect x="114" y="54" width="882" height="56" rx="7" fill="#c0392b" fill-opacity=".14" stroke="#c0392b" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="555" y="79" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">External call: payment / SMTP (300 ms)</text>
  <text x="555" y="102" text-anchor="middle" font-size="16" fill="#a52a1d">PostgreSQL state = idle in transaction — connection LOCKED for 305 ms!</text>
  <rect x="1004" y="54" width="84" height="56" rx="7" fill="#2f7d4f"/>
  <text x="1046" y="88" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">SQL 2</text>

  <!-- Row 2: Split -->
  <text x="14" y="160" font-size="20" font-weight="800" fill="#1f6b40">✓ Short tx → external call (no connection) → short tx</text>
  <rect x="14" y="174" width="1082" height="72" rx="10" fill="#f8faf9" stroke="#bfbfbf" stroke-width="2"/>
  <rect x="22" y="182" width="84" height="56" rx="7" fill="#2f7d4f"/>
  <text x="64" y="216" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">SQL 1</text>
  <rect x="114" y="182" width="882" height="56" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="555" y="207" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">External call (300 ms) — connection RETURNED to pool</text>
  <text x="555" y="230" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">Other requests reuse the slot → 32.3 → 153.4 req/s (~5×)</text>
  <rect x="1004" y="182" width="84" height="56" rx="7" fill="#2f7d4f"/>
  <text x="1046" y="216" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">SQL 2</text>
</svg>`;

/* ─── SVG #6: Slowloris-style pool exhaustion attack (Slide 15) ─── */
const slowlorisSvg = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <defs>
    <marker id="mSl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mSlB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Attacker -->
  <rect x="10" y="10" width="290" height="84" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="155" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1 Attacker (1 laptop)</text>
  <text x="155" y="72" text-anchor="middle" font-size="16" fill="#555">20 parallel calls × 3 s query</text>
  <line x1="304" y1="52" x2="386" y2="74" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mSl)"/>

  <!-- Real users -->
  <rect x="10" y="110" width="290" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="155" y="142" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Real users (20 req/s)</text>
  <text x="155" y="172" text-anchor="middle" font-size="16" fill="#555">Normal GET /api/v1/labs</text>
  <line x1="304" y1="152" x2="386" y2="128" stroke="#336791" stroke-width="3" marker-end="url(#mSlB)"/>

  <!-- Pool 10/10 occupied -->
  <rect x="394" y="10" width="332" height="184" rx="14" fill="#fff7ef" stroke="#c0392b" stroke-width="3"/>
  <text x="560" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">HikariCP Pool (10 / 10 full)</text>
  <g>
    ${Array.from({ length: 10 }, (_, i) => {
      const col = i % 5, row = Math.floor(i / 5);
      const x = 414 + col * 60, y = 56 + row * 38;
      return `<rect x="${x}" y="${y}" width="52" height="28" rx="6" fill="#c0392b" opacity=".88"/>` +
        `<text x="${x + 26}" y="${y + 20}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">3s</text>`;
    }).join('')}
  </g>
  <text x="560" y="158" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Every slot pinned by attacker</text>
  <text x="560" y="182" text-anchor="middle" font-size="16" fill="#555">Real requests time out after 2 s</text>

  <!-- Outcomes -->
  <line x1="730" y1="62" x2="786" y2="62" stroke="#c0392b" stroke-width="3" marker-end="url(#mSl)"/>
  <rect x="794" y="10" width="306" height="86" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="947" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">73.6% real users fail!</text>
  <text x="947" y="74" text-anchor="middle" font-size="17" fill="#555">p50 jumps 11 ms → 2,004 ms</text>

  <rect x="794" y="110" width="306" height="84" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="947" y="142" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">/actuator/health/readiness</text>
  <text x="947" y="172" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Still 200 {"status":"UP"}!</text>
</svg>`;

/* ─── SVG #7: Bulkhead defense diagram (Slide 16) ─── */
const bulkheadSvg = () => `<svg viewBox="0 0 1110 142" width="1110" height="142" font-family="Arial">
  <defs>
    <marker id="mBhR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mBhO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="mBhG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Heavy endpoint -> Bulkhead gate -->
  <rect x="10" y="8" width="235" height="56" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="127" y="33" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Heavy endpoint</text>
  <text x="127" y="55" text-anchor="middle" font-size="16" fill="#555">20 attacker calls</text>
  <line x1="248" y1="36" x2="294" y2="36" stroke="#c0392b" stroke-width="3" marker-end="url(#mBhR)"/>

  <rect x="302" y="8" width="228" height="56" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="416" y="33" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Bulkhead (max 3)</text>
  <text x="416" y="55" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">#4+ → instant 503 BUSY</text>
  <line x1="534" y1="36" x2="584" y2="36" stroke="#e08a1e" stroke-width="3" marker-end="url(#mBhO)"/>

  <!-- Normal users -->
  <rect x="10" y="78" width="520" height="54" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="270" y="111" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Real users: GET /api/v1/labs (20 req/s)</text>
  <line x1="534" y1="105" x2="584" y2="105" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mBhG)"/>

  <!-- Partitioned Pool -->
  <rect x="592" y="6" width="508" height="128" rx="14" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="846" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Shared HikariCP Pool (10 connections)</text>
  <rect x="610" y="42" width="156" height="52" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="688" y="65" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">≤ 3 slots</text>
  <text x="688" y="86" text-anchor="middle" font-size="16" fill="#555">heavy + 1s limit</text>
  <line x1="779" y1="38" x2="779" y2="98" stroke="#404040" stroke-width="3" stroke-dasharray="5 4"/>
  <rect x="792" y="42" width="290" height="52" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="937" y="65" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">≥ 7 slots always free</text>
  <text x="937" y="86" text-anchor="middle" font-size="16" fill="#1f6b40">0.0% errors · p50 = 44 ms!</text>
  <text x="846" y="121" text-anchor="middle" font-size="16" fill="#555">One slow endpoint can never starve the whole service</text>
</svg>`;

/* ─── Reusable thin-stroke SVG icons for icards ─── */
const icGauge = iconSvg('<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>', '#336791', 40);
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e', 40);
const icSearch = iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', '#c0392b', 40);
const icAlert = iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>', '#c0392b', 38);
const icChart = iconSvg('<path d="M3 3v18h18"/><path d="M7 15l4-4 4 3 5-6"/>', '#2f7d4f', 38);
const icShield = iconSvg('<path d="M12 2l7 4v6c0 5-3.5 9-7 10-3.5-1-7-5-7-10V6l7-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 40);
const icCpu = iconSvg('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 1v5M15 1v5M9 18v5M15 18v5M1 9h5M1 15h5M18 9h5M18 15h5"/>', '#336791', 40);
const icZap = iconSvg('<path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/>', '#e08a1e', 40);

export const slides = lamDeck({ chuong: 'Chapter 16 — Performance and load…', bai: '16.1' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Connection pool sizing<br>with HikariCP',
    sub: 'Why 10 connections beat 100 —<br>measured with k6, PostgreSQL &amp; Spring Boot.',
  },

  /* 2 · Learning goals + 7 AM Monday hook */
  {
    t: 'What you will get from this lesson',
    body: `
${box('7:00 AM Monday — Semester booking opens', '300 students click Book at once — LabFlow logs ' + c('Connection is not available, request timed out') + '. The database is fine. The code is fine. The bottleneck is a default you never set: <b>10</b>.', 'do2')}
<ul>
<li>How <b>HikariCP</b> borrows and returns connections, and its <b>3 defaults</b></li>
<li>Measuring a dry pool with <b>k6</b> and predicting latency via <b>Little’s law</b></li>
<li>Why pool 100 slows PostgreSQL down — and the <b>(cores × 2) + disks</b> formula</li>
<li>Eliminating <b>idle in transaction</b>, catching <b>leaks</b>, and defending with <b>Bulkheads</b></li>
</ul>
${icards([
  [icGauge, '1. How big?', 'Size the pool for database CPUs, not user count.'],
  [icClock, '2. How long to wait?', 'Fail fast in 1–3 s with 503 + Retry-After.'],
  [icSearch, '3. Who holds it idle?', 'Spot external calls in tx, OSIV, and leaks.'],
], 3, { fs: 18 })}`,
  },

  /* 3 · Everyday picture first */
  {
    t: 'Everyday picture first: a 10-counter bank branch',
    body: `
${bankSvg()}
${three(
  box('1 · Pool ceiling', '10 counters × 2 min each ⇒ max <b>5 customers/min</b>. Extra arrivals queue → <b>Little’s law</b>.', 'lam'),
  box('2 · DB CPU limit', 'Opening 50 counters with only <b>2 tellers</b> running between desks adds zero speed.', ''),
  box('3 · Idle holder', 'Chatting on the phone at a counter blocks everyone behind → <b>idle in transaction</b>.', 'do2'),
)}`,
  },

  /* 4 · What the pool is & 3 defaults */
  {
    t: 'What a connection pool is — and its 3 defaults',
    body: `
${poolSvg()}
${cards([
  ['maximum-pool-size = 10', 'Fixed pool of <b>10</b> connections (and ' + c('minimum-idle') + ' = 10), opened once at startup.'],
  ['connection-timeout = 30 s', 'How long a request waits for a free connection before Hikari throws an exception.'],
  ['leak-detection-threshold = 0', '<b>Off</b> by default — a borrowed connection that is never closed disappears silently.'],
], 3)}
<p class="nho" style="margin:0">Every request borrows a connection on its first SQL query (or start of ${c('@Transactional')}) and returns it right afterwards.</p>`,
  },

  /* 5 · Measuring a pool running dry with k6 */
  {
    t: 'Measuring a pool running dry with k6',
    body: `
${java(`// Demo16Controller.java — borrows 1 connection and holds it for 200 ms
@GetMapping("/giu")
Map<String, Object> giu(@RequestParam(defaultValue = "200") int ms) {
    db.sql("select pg_sleep(?)").param(ms / 1000.0).query().singleRow();
    return luong(ms);
}`, { sm: true, hl: [4] })}
${term(`$ tai "10 người" "/api/v1/demo16/giu?ms=200" 10 15s   # closed model, pool = 10
10 người              710 req    46.9 req/s  lỗi   0.0%  p50   207  p95   218  p99   519  max   525 ms
20 người              750 req    49.1 req/s  lỗi   0.0%  p50   405  p95   607  p99   615  max   821 ms
50 người              785 req    49.0 req/s  lỗi   0.0%  p50  1012  p95  1823  p99  2624  max  2639 ms
100 người             836 req    49.1 req/s  lỗi   0.0%  p50  2022  p95  3841  p99  3858  max  5690 ms
$ curl -s $QL/actuator/prometheus | grep hikaricp_connections_acquire_seconds
hikaricp_connections_acquire_seconds_count 3938
hikaricp_connections_acquire_seconds_sum 3639.630970882
hikaricp_connections_acquire_seconds_max 5.486676705`, { sm: true, hl: [2, 5, 9], title: 'k6 2.4.0 + Prometheus · default pool = 10' })}
${box('Read left to right', 'Whether 10 or 100 virtual users call at once, throughput freezes at <b>~47–49 req/s</b> — only latency climbs.', 'lam')}`,
  },

  /* 6 · Little's law */
  {
    t: 'Little’s law: why throughput freezes and latency climbs',
    body: `
${littleSvg()}
${two(
  box('Little’s law on paper', '<p style="margin:0"><b>Users in system = Throughput × Time</b></p><p style="margin:6px 0 0">Ceiling = 10 ÷ 0.2&nbsp;s = <b>50 req/s</b>. At 100 users, each waits ~100 ÷ 50 = <b>2.0&nbsp;s</b> — predictable before k6.</p>', 'xanh'),
  box('Inside Hikari during 100 users', '<p style="margin:0">' + c('active 9–10 · idle 0–1 · pending 90') + ' — 90 requests waiting in Hikari’s queue.</p><p style="margin:6px 0 0">' + c('acquire_seconds') + ': avg <b>~0.9&nbsp;s</b>, worst <b>5.49&nbsp;s</b>.</p>', 'lam'),
)}`,
  },

  /* 7 · How long to wait? 30s vs 2s (500 vs 503) */
  {
    t: 'How long to wait? 30 seconds is too long',
    body: `
${box('The F5 spiral', 'With the default <b>30 s</b> timeout, requests hang instead of failing. Users hit <b>F5</b> and add new requests to the back of the same queue. Rule of thumb: set ' + c('connection-timeout') + ' to <b>1–3 s</b> for APIs.', '')}
${vsd(
  `<ul style="font-size:19px;margin:0"><li><b>10.8%</b> failed after 2001 ms → ${c('500 INTERNAL')} (99×)</li><li><b>15,303 log lines</b> in 15 s (full stack traces)</li><li>Disk fills at peak load; alerts cry “bug”</li></ul>`,
  `<ul style="font-size:19px;margin:0"><li><b>7.2%</b> failed after 2000 ms → ${c('503 DB_BUSY')} (64×)</li><li><b>121 log lines</b> total (1 WARN line each)</li><li>Returns ${c('Retry-After: 1')} so UI retries politely</li></ul>`,
  '✗ Before: catch-all 500 (100 VUs, timeout 2 s)',
  '✓ After: dedicated 503 handler (100 VUs, timeout 2 s)',
)}
${term(`HTTP/1.1 503
Retry-After: 1
Content-Type: application/problem+json
{"detail":"hệ thống đang quá tải, hãy thử lại sau giây lát",…,"status":503,"code":"DB_BUSY"}`, { sm: true, hl: [1, 2], title: 'Actual 503 ProblemDetail response' })}`,
  },

  /* 8 · Spring Boot 503 handler + Redis vs DB collateral impact */
  {
    t: 'Handling pool exhaustion cleanly in Spring Boot',
    body: `
${java(`// shared/XuLyLoi.java — pool exhausted is overload, not a 500 programming bug
@ExceptionHandler({CannotGetJdbcConnectionException.class, CannotCreateTransactionException.class})
ResponseEntity<ProblemDetail> ketNoi(Exception e, HttpServletRequest r) {
    Throwable poolCan = null;
    for (Throwable t = e; t != null; t = t.getCause())
        if (t instanceof SQLTransientConnectionException) poolCan = t;
    if (poolCan == null || !ban503) return ResponseEntity.internalServerError().body(khongLuongTruoc(e, r));
    log.warn("pool kết nối cạn ở {} {}: {}", r.getMethod(), r.getRequestURI(), poolCan.getMessage());
    return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).header(HttpHeaders.RETRY_AFTER, "1")
        .body(dem(pd(HttpStatus.SERVICE_UNAVAILABLE, "DB_BUSY", "hệ thống đang quá tải, …")));
}`, { sm: true, hl: [2, 6, 9] })}
${term(`WARN … XuLyLoi : pool kết nối cạn ở GET /api/v1/demo16/giu: HikariPool-1 - Connection is not
  available, request timed out after 2000ms (total=10, active=10, idle=0, waiting=89)
# Other users during saturation (Redis cache vs PostgreSQL):
GET /labs/IOT-01 (cache)  HTTP 200 sau 0.027550s
GET /labs (CSDL)          HTTP 200 sau 1.839040s
GET /labs (CSDL)          HTTP 200 sau 1.975069s`, { sm: true, hl: [2, 4, 6], title: '1-line WARN log & impact on other endpoints' })}
<p class="nho" style="margin:0">Cached Redis reads stay under <b>30 ms</b>, while every uncached DB endpoint shares the 1.8–2.0 s queue.</p>`,
  },

  /* 9 · Is a bigger pool faster? Measured on 2 CPUs */
  {
    t: 'Is a bigger pool faster? Measure it on 2 CPUs',
    body: `
<p style="margin:0;font-size:21px">100 users hit a pure-CPU query (${c('/api/v1/demo16/nang?n=300000')}) on 2-CPU PostgreSQL; we vary <span style="white-space:nowrap">${c('maximum-pool-size')}</span> and query ${c('pg_stat_statements')}:</p>
${bang(
  ['Pool size', 'Throughput', 'p50', 'p95', 'Mean time inside PG'],
  [
    ['pool 2', '49.6 req/s', '2,033 ms', '2,207 ms', '38.3 ms'],
    ['pool 4', '48.4 req/s', '2,045 ms', '2,109 ms', '78.8 ms'],
    ['pool 10', '46.1 req/s', '2,184 ms', '2,309 ms', '207.0 ms'],
    ['pool 30', '45.3 req/s', '2,105 ms', '3,559 ms', '629.2 ms'],
    ['pool 100', '<span class="do">45.1 req/s</span>', '1,910 ms', '<span class="do">4,512 ms</span>', '<span class="do">2,032.0 ms (53×)</span>'],
  ],
  { crit: true, hl: [4], co: 20 },
)}
${two(
  box('Throughput got worse', '49.6 → <b>45.1 req/s</b>, and p95 doubled from 2.2&nbsp;s to <b>4.5&nbsp;s</b> — a 50× larger pool made the slow tail worse.', 'do2'),
  box('Queries stretched 53×', 'Inside PostgreSQL each query jumped from <b>38.3 ms → 2,032 ms</b> because only 2 queries truly run at once.', 'lam'),
)}`,
  },

  /* 10 · Why a huge pool hurts + formula */
  {
    t: 'Why a huge pool hurts — and the sizing formula',
    body: `
${queueMoveSvg()}
${two(
  box('Starting formula (HikariCP & PG wiki)', '<p style="margin:0;font-size:23px;font-weight:800;color:#1f6b40">connections ≈ (CPU cores × 2) + disks</p><p style="margin:6px 0 0;font-size:19px">For a small PostgreSQL that is <b>5–10</b> (default 10 is no accident). Pool size belongs to the <b>DB</b>, not users.</p>', 'xanh'),
  box('Count every app instance', '<p style="margin:0;font-size:20px"><b>4 LabFlow instances × 10 = 40</b> connections into one PostgreSQL (' + c('max_connections') + ' defaults to <b>100</b>).</p><p style="margin:6px 0 0;font-size:19px">Leave headroom for migrations, admin, and monitoring.</p>', ''),
)}`,
  },

  /* 11 · External call inside @Transactional */
  {
    t: 'Holding a connection while doing nothing',
    body: `
${vsd(
  java(`@Transactional
String trongGiaoDich(String lab, int ms) {
    String ten = db.sql("select name from labs …")
        .param(lab).query(String.class).single();
    ngoai.goi(ms); // 300ms payment/email — HELD!
    db.sql("update labs …").param(lab).update();
    return ten;
}`, { sm: true, hl: [1, 5] }),
  java(`// No @Transactional around external I/O
String ngoaiGiaoDich(String lab, int ms) {
    String ten = db.sql("select name from labs …")
        .param(lab).query(String.class).single();
    ngoai.goi(ms); // connection is FREE!
    db.sql("update labs …").param(lab).update();
    return ten;
}`, { sm: true, hl: [5] }),
  '✗ Wrong: external call inside @Transactional',
  '✓ Right: short tx → external call → short tx',
)}
${term(`# Pool 10, 50 users, 300 ms external call (payment / email):
trong giao dịch       530 req    32.3 req/s  lỗi   0.0%  p50  1519  p95  1554  p99  2742  max  3954 ms
ngoài giao dịch      2347 req   153.4 req/s  lỗi   0.0%  p50   304  p95   364  p99   845  max  1176 ms
# During "trong giao dịch": active 10 idle 0 max 10 pending 40  |  pg_stat_activity:
 idle in transaction |    10`, { sm: true, hl: [2, 3, 5], title: 'k6 + pg_stat_activity · ~5× speedup without changing pool size' })}
<p class="nho" style="margin:0">Fix the <b>code shape</b>, not the pool size. Need both writes consistent? Use the <b>Outbox pattern</b> (Lesson 14.4).</p>`,
  },

  /* 12 · Timeline: idle in transaction & Open Session in View */
  {
    t: 'Timeline: idle in transaction & Open Session in View',
    body: `
${txTimelineSvg()}
${box('Spring-specific trap: Open Session in View (OSIV)', '<p style="margin:0">' + c('spring.jpa.open-in-view') + ' is <b>true by default</b> in Spring Boot. It keeps the persistence context — and its Hikari connection — open for the <b>entire HTTP request</b>, including JSON rendering and any slow call after the query.</p><p style="margin:8px 0 0">Spring Boot logs a startup warning about it. LabFlow disabled it (' + c('spring.jpa.open-in-view=false') + ') in Chapter 6 — check it on day one of every project.</p>', 'do2')}`,
  },

  /* 13 · Connection leaks */
  {
    t: 'A connection that never comes back: leaks',
    body: `
${java(`// Demo16Controller.java — borrows via DataSource.getConnection() and forgets close()
@GetMapping("/ro-ri")
Map<String, Object> roRi() throws Exception {
    Connection c = ds.getConnection();
    try (var st = c.createStatement(); var rs = st.executeQuery("select count(*) from labs"))
        { rs.next(); return luong(rs.getLong(1)); } // missing c.close() ⇒ leaked forever!
}`, { sm: true, hl: [4, 6] })}
${term(`$ # 12 sequential calls to /api/v1/demo16/ro-ri (pool = 10):
200 200 200 200 200 200 200 200 200 200 500 500
$ hk   →   active 10 idle 0 max 10 pending 0
GET /labs  HTTP 503 sau 2.070451s
# With leak-detection-threshold=2000, Hikari logs the exact borrow site:
java.lang.Exception: Apparent connection leak detected
    at vn.labflow.demo16.Demo16Controller.roRi(Demo16Controller.java:63) ~[classes/:na]`, { sm: true, hl: [2, 4, 7], title: 'Slow-motion outage + leak detection stack trace' })}
${box('Preventing leaks', 'Use ' + c('JdbcClient') + ', Spring Data repositories, or <b>try-with-resources</b>. Also watch third-party libraries and unclosed ' + c('Stream<Entity>') + ' from repositories.', 'xanh')}`,
  },

  /* 14 · Production config & dashboard metrics */
  {
    t: 'Production config & what to watch on the dashboard',
    body: `
${sql(`# application-prod.properties — LabFlow production pool block
spring.datasource.hikari.maximum-pool-size=\${LABFLOW_DB_POOL:10}
spring.datasource.hikari.connection-timeout=2000
spring.datasource.hikari.leak-detection-threshold=10000
# Keep connection + query spans; skip per-row ResultSet tracing (16.3: 138 → 69 ms)
jdbc.includes=CONNECTION,QUERY`, { lang: 'properties', sm: true, hl: [2, 3, 4] })}
${icards([
  [icAlert, 'hikaricp_connections_pending', '<b>&gt; 0</b> for more than a minute means requests are queuing for connections — <b>alert immediately</b>.'],
  [icClock, '…_acquire_seconds', 'Time spent waiting for a free connection. Spikes reveal pool saturation before timeouts fire.'],
  [icSearch, '…_usage_seconds', 'How long each connection is held — the fastest way to catch <b>idle in transaction</b> code.'],
  [icChart, 'timeout_total + pg_stat_activity', c('hikaricp_connections_timeout_total') + ' must stay <b>0</b>. Group PG sessions by ' + c('state') + '.'],
], 2, { fs: 18 })}`,
  },

  /* 15 · Hacker corner: Slowloris (2009) */
  {
    t: 'Hacker corner: Slowloris (2009) → pool exhaustion',
    body: `
${box('Slowloris (2009) — occupy slots, not bandwidth', 'Robert “RSnake” Hansen downed Apache from one laptop (used against Iranian sites in 2009) by holding connections open slowly. A slow public DB endpoint lets one attacker pin your entire HikariCP pool the same way.', 'do2')}
${slowlorisSvg()}
${term(`# Real users (20 req/s on /api/v1/labs) — baseline vs 1 attacker sending 20 × 3s requests:
người dùng thật       201 req    20.1 req/s  lỗi   0.0%  p50    11  p95    32  p99   311  max   408 ms
người dùng thật       201 req    16.7 req/s  lỗi  73.6%  p50  2004  p95  2008  p99  2011  max  2044 ms
{"status":"UP"}  HTTP 200`, { sm: true, hl: [3, 4], title: 'k6 open model (20 req/s) + /actuator/health/readiness' })}`,
  },

  /* 16 · Defense in layers: statement_timeout + Bulkhead */
  {
    t: 'Defense in layers: statement_timeout + Bulkhead',
    body: `
${bulkheadSvg()}
${two(
  `<div>${bang(
    ['Defense layer', 'Real errors', 'p50'],
    [
      ['None', '<span class="do">73.6%</span>', '2,004 ms'],
      ['+ statement_timeout (1 s)', '9.5%', '1,455 ms'],
      ['+ Bulkhead (max 3)', '<span class="xanh">0.0%</span>', '<span class="xanh">44 ms</span>'],
    ],
    { crit: true, hl: [2], co: 18 },
  )}<p class="nho" style="margin:6px 0 0">Bulkhead rejected <b>29,003</b> excess calls with ${c('503 BUSY')}.</p></div>`,
  java(`// Bulkhead: heavy endpoint gets ≤ 3 slots
if (!vachNgan.tryAcquire())
    throw new LoiNghiepVu(
        SERVICE_UNAVAILABLE, "BUSY", "…");
try {
    db.sql("select pg_sleep(?)")
      .param(ms / 1000.0).query().singleRow();
    return luong(ms);
} finally { vachNgan.release(); }`, { sm: true, hl: [2, 9] }),
)}
${box('Production defense layers', c("alter role labflow_web set statement_timeout = '5s'") + ' (separate role for migrations) + Bulkhead (Resilience4j ' + c('@Bulkhead') + ') + rate limit (Ch 13) + auth before heavy work.', 'xanh')}`,
  },

  /* 17 · Compared with Node.js & At work */
  {
    t: 'Compared with Node.js — and at work',
    body: `
${bang(
  ['Aspect', 'Spring Boot (HikariCP)', 'Node.js (node-postgres)'],
  [
    ['Default max pool', c('maximum-pool-size = 10'), c('new Pool({ max: 10 })')],
    ['Wait timeout', '<b>30 s</b> (tune to 1–3 s)', '<span class="do">0 = wait forever!</span> (hangs silently)'],
    ['Borrow scope', 'Per query or ' + c('@Transactional'), 'Per query or ' + c('pool.connect()')],
    ['Classic leak', 'Forgetting ' + c('Connection.close()'), 'Forgetting ' + c('client.release()')],
    ['Sizing formula', '(cores × 2) + disks — belongs to DB', 'Same formula — belongs to DB'],
  ],
  { crit: true, hl: [1], co: 19 },
)}
${cards([
  ['7 AM slow API ticket', 'More often a pool ticket than a code ticket. Check ' + c('pending') + ' and ' + c('pg_stat_activity') + ' first.'],
  ['“Set pool to 200”', 'Ask for a benchmark with the DB CPU count — and multiply by the number of instances.'],
  ['SWP391 / LabFlow', '1 instance + 1 PG: keep <b>10</b>, 2 s timeout + 503 handler, zero external calls inside tx.'],
], 3)}`,
  },

  /* 18 · Practice (3 scenarios + answers) */
  {
    t: 'Practice: size and fix three real scenarios',
    body: `
${steps([
  'An endpoint holds a connection for <b>50 ms</b>, pool = <b>10</b>, peak = <b>300 req/s</b>. Will it keep up? What p50 at <b>400 concurrent users</b>?',
  'A teammate’s ' + c('@Transactional') + ' method saves a booking → calls <b>SMTP (1–5 s)</b> → saves an email log. Redesign it without losing emails on crash.',
  'Production runs <b>3 LabFlow instances × pool 30</b> against PostgreSQL ' + c('max_connections=100') + '. What is wrong, and what do you change?',
])}
${box('Answers',
  '<p style="margin:0"><b>1.</b> Ceiling = 10 ÷ 0.05 = <b>200 req/s &lt; 300</b> ⇒ queues. At 400 users: 400 ÷ 200 = <b>~2 s</b> p50. Fix the 50 ms first (index, cache), not the pool.</p>' +
  '<p style="margin:6px 0 0"><b>2.</b> Tx 1: save booking + <b>outbox</b> row, commit. A worker calls SMTP outside any tx, then in Tx 2 marks sent + logs (Lesson 14.4).</p>' +
  '<p style="margin:6px 0 0"><b>3.</b> 3 × 30 = <b>90</b> leaves almost no headroom for migrations/admin and thrashes CPUs ⇒ use <b>~10/instance</b> (or add <b>PgBouncer</b>).</p>',
  'xanh')}`,
  },

  /* 19 · Check yourself (interview round) */
  {
    t: 'Check yourself — interview round',
    to: true,
    giua: true,
    body: `
<ol>
<li>Pool = <b>10</b>, each request holds a connection <b>200 ms</b>. Max throughput? What happens at <b>100 users</b>?</li>
<li>Would you raise ${c('maximum-pool-size')} to <b>100</b> to fix a slow endpoint? Why or why not?</li>
<li>Logs show ${c('Connection is not available')}. What do you check, and what HTTP status do you return?</li>
</ol>
${box('Answers',
  '<p style="margin:0"><b>1)</b> 10 ÷ 0.2 = <b>50 req/s</b>; 100 users wait ~<b>2&nbsp;s</b> (Little’s law) — more users only add latency.</p>' +
  '<p style="margin:6px 0 0"><b>2)</b> No without measuring: on 2 CPUs throughput stayed ~45–50 req/s while queries stretched 38 ms → 2&nbsp;s inside PG; start from (cores × 2) + disks across all instances.</p>' +
  '<p style="margin:6px 0 0"><b>3)</b> Check pending/active, ' + c('idle in transaction') + ', slow SQL, external calls in tx, OSIV, and leaks. Return <b>503 + Retry-After</b>, not 500.</p>',
  'xanh')}`,
  },

  /* 20 · Summary & Key terms */
  {
    t: 'Summary & key terms',
    body: `
${icards([
  [icGauge, 'Pool is a ceiling', '10 conns × 200 ms ⇒ <b>50 req/s</b> for any user count; extra users only grow latency (<b>Little’s law</b>).'],
  [icCpu, 'Bigger is not faster', 'Pool 100 on 2 CPUs gave the same throughput and <b>2 s</b> queries inside PG. Size for the database.'],
  [icZap, 'Fail fast with 503', 'Wait <b>1–3 s</b>, return <b>503 + Retry-After</b> + 1 WARN line — never 500 with 15,000 log lines.'],
  [icShield, 'Protect every slot', 'No external calls in tx, OSIV off, leak detection on, layer <b>statement_timeout + Bulkhead</b>.'],
], 2, { fs: 19 })}
${box('Key terms & next',
  '<p style="margin:0"><b>Terms:</b> Connection pool · HikariCP · ' + c('connection-timeout') + ' · Little’s law · ' + c('idle in transaction') + ' · Open Session in View · Connection leak · ' + c('statement_timeout') + ' · Bulkhead.</p>' +
  '<p style="margin:6px 0 0"><b>Read more:</b> HikariCP “About Pool Sizing” · Grafana k6 docs · Keep profiling in <b>Chapter 16</b> on <b>cuongthai.com/courses/spring-boot</b>.</p>',
  'lam')}`,
  },
]);
