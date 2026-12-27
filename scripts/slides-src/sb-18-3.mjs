/**
 * sb-18-3 — Spring Boot · Chapter 18 · Lesson 18.3 "Tests, Docker and CI" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (LabFlow capstone — Testcontainers 2.0.5, PostgreSQL 16.16, Docker Compose, GitHub Actions).
 */
import { lamDeck, sql, java, yml, term, bang, two, box, steps, icards, iconSvg, layers, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-18-3',
  code: 'SB 18.3',
  title: 'Tests, Docker and CI',
  sub: 'Four test levels · multi-stage layered image · Compose · GitHub Actions',
};

/* SVG 1 — Slide 3: Everyday metaphor (opening a second restaurant branch). */
const restaurantSvg = () => {
  const cols = [
    {
      x: 1, m: '#336791', fill: '#eef4fa',
      top: 'Recipe card', sub: 'exact quantities',
      bot: 'Dockerfile', b1: 'same image on', b2: 'any machine',
      ico: `<rect x="-20" y="-22" width="40" height="44" rx="5" fill="#fff" stroke="#336791" stroke-width="2.5"/>` +
           `<line x1="-11" y1="-9" x2="11" y2="-9" stroke="#336791" stroke-width="2.5"/>` +
           `<line x1="-11" y1="1" x2="11" y2="1" stroke="#336791" stroke-width="2.5"/>` +
           `<line x1="-11" y1="11" x2="5" y2="11" stroke="#336791" stroke-width="2.5"/>`,
    },
    {
      x: 285, m: '#2f7d4f', fill: '#f1f9f4',
      top: 'Opening checklist', sub: 'before doors open',
      bot: 'Healthcheck', b1: 'traffic only when', b2: 'DB &amp; Flyway ready',
      ico: `<rect x="-19" y="-20" width="38" height="42" rx="5" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>` +
           `<rect x="-9" y="-25" width="18" height="8" rx="3" fill="#2f7d4f"/>` +
           `<polyline points="-10,-4 -4,2 9,-10" fill="none" stroke="#2f7d4f" stroke-width="3"/>` +
           `<polyline points="-10,11 -4,16 9,5" fill="none" stroke="#2f7d4f" stroke-width="3"/>`,
    },
    {
      x: 569, m: '#e08a1e', fill: '#fff7ef',
      top: 'Food inspector', sub: 'tastes every new dish',
      bot: 'CI pipeline', b1: 'verifies every PR', b2: 'before merge',
      ico: `<circle cx="-4" cy="-4" r="16" fill="#fff" stroke="#e08a1e" stroke-width="3"/>` +
           `<line x1="8" y1="8" x2="21" y2="21" stroke="#e08a1e" stroke-width="4" stroke-linecap="round"/>` +
           `<polyline points="-10,-4 -5,2 5,-9" fill="none" stroke="#e08a1e" stroke-width="2.8"/>`,
    },
    {
      x: 853, m: '#b85a2b', fill: '#fdf3ec',
      top: 'Friday-night rush', sub: '50 orders at once',
      bot: 'Test suite', b1: '16 real tests +', b2: '50-user race proof',
      ico: `<path d="M-22,8 Q-22,-14 0,-14 Q22,-14 22,8 Z" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/>` +
           `<line x1="-26" y1="12" x2="26" y2="12" stroke="#b85a2b" stroke-width="3" stroke-linecap="round"/>` +
           `<circle cx="0" cy="-18" r="3.5" fill="#b85a2b"/>`,
    },
  ];
  const bw = 256;
  let s = `<svg viewBox="0 0 1110 304" width="1110" height="304" font-family="Arial">` +
    `<defs><marker id="ra" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  for (const col of cols) {
    const cx = col.x + bw / 2;
    s += `<rect x="${col.x}" y="6" width="${bw}" height="142" rx="12" fill="#fff" stroke="${col.m}" stroke-width="2.5"/>`;
    s += `<g transform="translate(${cx},44)">${col.ico}</g>`;
    s += `<text x="${cx}" y="102" text-anchor="middle" font-size="21" font-weight="800" fill="${col.m}">${col.top}</text>`;
    s += `<text x="${cx}" y="130" text-anchor="middle" font-size="16" fill="#555">${col.sub}</text>`;
    s += `<line x1="${cx}" y1="150" x2="${cx}" y2="184" stroke="#b85a2b" stroke-width="3" marker-end="url(#ra)"/>`;
    s += `<rect x="${col.x}" y="190" width="${bw}" height="106" rx="12" fill="${col.fill}" stroke="${col.m}" stroke-width="2.5"/>`;
    s += `<text x="${cx}" y="224" text-anchor="middle" font-size="21" font-weight="800" fill="${col.m}">${col.bot}</text>`;
    s += `<text x="${cx}" y="254" text-anchor="middle" font-size="16" fill="#404040">${col.b1}</text>`;
    s += `<text x="${cx}" y="278" text-anchor="middle" font-size="16" fill="#404040">${col.b2}</text>`;
  }
  return s + '</svg>';
};

/* SVG 2 — Slide 7: 50 virtual threads racing through CountDownLatch(1). */
const raceSvg = () => `<svg viewBox="0 0 1110 230" width="1110" height="230" font-family="Arial">
  <defs>
    <marker id="rc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="rcg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="rcr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="2" y="14" width="236" height="202" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="120" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">50 Virtual Threads</text>
  <rect x="12" y="64" width="216" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="120" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">user #01 · dua-50-00</text>
  <rect x="12" y="106" width="216" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="120" y="128" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">user #02 · dua-50-01</text>
  <rect x="12" y="148" width="216" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="120" y="170" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">user #50 · dua-50-49</text>
  <text x="120" y="204" text-anchor="middle" font-size="16" fill="#555">own JWT + key each</text>

  <line x1="240" y1="115" x2="298" y2="115" stroke="#b85a2b" stroke-width="3" marker-end="url(#rc)"/>
  <text x="269" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">await</text>

  <rect x="302" y="14" width="176" height="202" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <line x1="390" y1="68" x2="390" y2="148" stroke="#e08a1e" stroke-width="4" stroke-dasharray="7 5"/>
  <text x="390" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">CountDownLatch</text>
  <text x="390" y="114" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b" style="paint-order:stroke;stroke:#fff7ef;stroke-width:6">countDown()</text>
  <text x="390" y="176" text-anchor="middle" font-size="16" fill="#555">releases all 50</text>
  <text x="390" y="198" text-anchor="middle" font-size="16" fill="#555">at once</text>

  <line x1="480" y1="115" x2="538" y2="115" stroke="#b85a2b" stroke-width="3" marker-end="url(#rc)"/>
  <text x="509" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">POST</text>

  <rect x="542" y="14" width="244" height="202" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="664" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">LabFlow API</text>
  <text x="664" y="74" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">/api/v1/bookings</text>
  <rect x="558" y="96" width="212" height="104" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="664" y="132" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">PostgreSQL 16</text>
  <text x="664" y="160" text-anchor="middle" font-size="16" fill="#404040">real container</text>
  <text x="664" y="184" text-anchor="middle" font-size="16" fill="#404040">lock + exclusion rule</text>

  <path d="M788,88 L846,58" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rcg)"/>
  <path d="M788,142 L846,172" stroke="#c0392b" stroke-width="3" marker-end="url(#rcr)"/>

  <rect x="850" y="14" width="256" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="978" y="52" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">201 Created × 1</text>
  <text x="978" y="82" text-anchor="middle" font-size="16" fill="#404040">exactly 1 row in DB</text>

  <rect x="850" y="126" width="256" height="90" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="978" y="164" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">409 Conflict × 49</text>
  <text x="978" y="194" text-anchor="middle" font-size="16" fill="#404040">finished in 292 ms</text>
</svg>`;

/* SVG 3 — Slide 11: Multi-stage Docker build + layered JAR sizes. */
const dockerLayersSvg = () => `<svg viewBox="0 0 1110 360" width="1110" height="360" font-family="Arial">
  <defs><marker id="dk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="8" width="424" height="344" rx="14" fill="#fafafa" stroke="#8a8a8a" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="216" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#555">Stage 1: build (discarded)</text>
  <text x="216" y="66" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#666">maven:3.9-eclipse-temurin-21</text>

  <rect x="20" y="84" width="392" height="66" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="216" y="112" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#245077">COPY pom.xml · dependency:go-offline</text>
  <text x="216" y="136" text-anchor="middle" font-size="16" fill="#555">--mount=type=cache,target=/root/.m2</text>

  <rect x="20" y="164" width="392" height="66" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="216" y="192" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#245077">mvn -B -q -DskipTests package</text>
  <text x="216" y="216" text-anchor="middle" font-size="16" fill="#555">MAVEN_OPTS="-Xmx1g"</text>

  <rect x="20" y="244" width="392" height="66" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="216" y="272" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">-Djarmode=tools … extract --layers</text>
  <text x="216" y="296" text-anchor="middle" font-size="16" fill="#555">splits jar into 4 layers in /out</text>

  <text x="216" y="337" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">JDK &amp; Maven never ship in final image</text>

  <line x1="434" y1="176" x2="574" y2="176" stroke="#b85a2b" stroke-width="4" marker-end="url(#dk)"/>
  <text x="505" y="160" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">COPY</text>
  <text x="505" y="202" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">--from=build</text>

  <rect x="582" y="8" width="524" height="344" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="844" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Stage 2: runtime (616 MB total)</text>
  <text x="844" y="66" text-anchor="middle" font-size="16" fill="#404040">eclipse-temurin:21-jre · USER labflow (uid 10001)</text>

  <rect x="602" y="82" width="484" height="46" rx="8" fill="#e08a1e" stroke="#b85a2b" stroke-width="2"/>
  <text x="618" y="111" font-size="18" font-weight="800" fill="#fff">application/</text>
  <text x="1070" y="111" text-anchor="end" font-size="16" font-weight="700" fill="#fff">279 kB · rebuilt on commit</text>

  <rect x="602" y="135" width="484" height="36" rx="8" fill="#fff" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="618" y="159" font-size="16" font-weight="700" fill="#666">snapshot-dependencies/</text>
  <text x="1070" y="159" text-anchor="end" font-size="16" fill="#666">0 B</text>

  <rect x="602" y="178" width="484" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="618" y="203" font-size="17" font-weight="700" fill="#245077">spring-boot-loader/</text>
  <text x="1070" y="203" text-anchor="end" font-size="16" fill="#245077">618 kB · cached</text>

  <rect x="602" y="223" width="484" height="46" rx="8" fill="#336791"/>
  <text x="618" y="252" font-size="18" font-weight="800" fill="#fff">dependencies/</text>
  <text x="1070" y="252" text-anchor="end" font-size="16" fill="#dbe7f3">71.9 MB · rarely changes</text>

  <rect x="602" y="276" width="484" height="40" rx="8" fill="#52606d"/>
  <text x="618" y="302" font-size="17" font-weight="700" fill="#fff">eclipse-temurin:21-jre base</text>
  <text x="1070" y="302" text-anchor="end" font-size="16" fill="#d9e2ec">shared on host</text>

  <text x="844" y="337" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">MaxRAMPercentage=75 · ExitOnOutOfMemoryError</text>
</svg>`;

/* SVG 4 — Slide 13: Docker Compose ordered startup & readiness timeline. */
const composeSvg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <defs><marker id="cp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="2" y="14" width="240" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="122" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. db (postgres:16)</text>
  <text x="122" y="74" text-anchor="middle" font-size="16" fill="#555">2 GB RAM · 2 CPU</text>
  <text x="122" y="100" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">pg_isready (2s)</text>
  <rect x="54" y="116" width="136" height="32" rx="16" fill="#2f7d4f"/>
  <text x="122" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">db Healthy</text>

  <line x1="246" y1="88" x2="418" y2="88" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#cp)"/>
  <text x="332" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">depends_on:</text>
  <text x="332" y="114" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">service_healthy</text>

  <rect x="422" y="14" width="302" height="148" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="573" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. api (sb-c18-labflow)</text>
  <text x="573" y="74" text-anchor="middle" font-size="16" fill="#555">1 GB RAM · 2 CPU · uid 10001</text>
  <text x="573" y="104" text-anchor="middle" font-size="16" fill="#333">Flyway: 5 migrations (0.181 s)</text>
  <text x="573" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Spring Boot started (8.887 s)</text>

  <line x1="728" y1="88" x2="814" y2="88" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#cp)"/>
  <text x="771" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">curl</text>
  <text x="771" y="114" text-anchor="middle" font-size="16" fill="#555">every 3s</text>

  <rect x="818" y="14" width="290" height="148" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="963" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Readiness UP</text>
  <text x="963" y="74" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">/actuator/health/readiness</text>
  <text x="963" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Cold start: 18.570 s</text>
  <text x="963" y="138" text-anchor="middle" font-size="16" fill="#555">Restart api: 10.754 s</text>

  <text x="555" y="190" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">docker compose up -d --wait returns only after both db and api report Healthy</text>
</svg>`;

/* SVG 5 — Slide 15: GitHub Actions two-job CI pipeline. */
const ciSvg = () => `<svg viewBox="0 0 1110 225" width="1110" height="225" font-family="Arial">
  <defs>
    <marker id="ci" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="cig" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="4" y="48" width="174" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="91" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Trigger</text>
  <text x="91" y="118" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">pull_request</text>
  <text x="91" y="148" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">push: [main]</text>

  <line x1="180" y1="112" x2="216" y2="112" stroke="#b85a2b" stroke-width="3" marker-end="url(#ci)"/>

  <rect x="220" y="8" width="430" height="209" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="435" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Job 1: build (ubuntu-latest · 20m)</text>
  <rect x="238" y="50" width="394" height="34" rx="7" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="435" y="73" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">actions/checkout@v4</text>
  <rect x="238" y="92" width="394" height="34" rx="7" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="435" y="115" text-anchor="middle" font-size="16" fill="#333">setup-java@v4 · temurin 21 · cache: maven</text>
  <rect x="238" y="134" width="394" height="34" rx="7" fill="#336791"/>
  <text x="435" y="157" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">mvn -B verify (16 tests + Docker PG 16)</text>
  <rect x="238" y="175" width="394" height="32" rx="7" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="435" y="197" text-anchor="middle" font-size="16" fill="#555">upload-artifact@v4 (always) · reports</text>

  <line x1="652" y1="112" x2="770" y2="112" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#cig)"/>
  <text x="711" y="96" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">needs: build</text>
  <text x="711" y="138" text-anchor="middle" font-size="16" fill="#555">if: main only</text>

  <rect x="774" y="20" width="332" height="184" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="940" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Job 2: image (main only)</text>
  <text x="940" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#333">contents: read · packages: write</text>
  <text x="940" y="116" text-anchor="middle" font-size="16" fill="#555">docker/login-action@v3 → ghcr.io</text>
  <text x="940" y="146" text-anchor="middle" font-size="16" fill="#555">docker/build-push-action@v6</text>
  <rect x="794" y="160" width="292" height="32" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="940" y="182" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">ghcr.io/…/api:&lt;github.sha&gt;</text>
</svg>`;

/* SVG 6 — Slide 16: Codecov 2021 supply-chain attack flow. */
const codecovSvg = () => {
  const boxes = [
    { x: 2, m: '#c0392b', bg: '#fdf0ee', d: 'Jan 31, 2021', t: 'Script tampered', l1: 'Codecov Bash Uploader', l2: 'silently modified' },
    { x: 288, m: '#e08a1e', bg: '#fff7ef', d: 'Every CI build', t: 'curl | bash', l1: 'thousands of pipelines', l2: 'ran it automatically', mono: true },
    { x: 574, m: '#c0392b', bg: '#fdf0ee', d: 'Secret theft', t: 'Env vars leaked', l1: 'tokens, keys, DB creds', l2: 'sent to attacker server' },
    { x: 860, m: '#336791', bg: '#eef4fa', d: 'Apr 1 / Apr 15', t: '2 months later', l1: 'discovered &amp; disclosed', l2: 'weeks rotating secrets' },
  ];
  let s = `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">` +
    `<defs><marker id="cc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>`;
  boxes.forEach((b, i) => {
    const cx = b.x + 124;
    s += `<rect x="${b.x}" y="12" width="248" height="174" rx="12" fill="${b.bg}" stroke="${b.m}" stroke-width="2.5"/>`;
    s += `<text x="${cx}" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="${b.m}">${b.d}</text>`;
    s += `<text x="${cx}" y="84" text-anchor="middle" font-size="21" font-weight="800" ${b.mono ? 'font-family="Menlo,monospace" ' : ''}fill="#262626">${b.t}</text>`;
    s += `<text x="${cx}" y="124" text-anchor="middle" font-size="16" fill="#555">${b.l1}</text>`;
    s += `<text x="${cx}" y="152" text-anchor="middle" font-size="16" fill="#555">${b.l2}</text>`;
    if (i < boxes.length - 1) {
      s += `<line x1="${b.x + 250}" y1="99" x2="${b.x + 284}" y2="99" stroke="#c0392b" stroke-width="3.5" marker-end="url(#cc)"/>`;
    }
  });
  return s + '</svg>';
};

/* Vector icons for icards. */
const icoTest = iconSvg('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/>', '#336791');
const icoDocker = iconSvg('<rect x="3" y="10" width="18" height="9" rx="2"/><path d="M7 10V6h4v4M13 10V6h4v4"/>', '#2f7d4f');
const icoCompose = iconSvg('<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><circle cx="7" cy="7" r="1"/><circle cx="7" cy="17" r="1"/>', '#e08a1e');
const icoCi = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="9 12 11 14 15 10"/>', '#b85a2b');
const icoShield = iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V7l8-4z"/><polyline points="9 12 11 14 15 10"/>', '#2f7d4f');
const icoKey = iconSvg('<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M15 12v2"/>', '#2f7d4f');
const icoPin = iconSvg('<path d="M12 17v5M9 4h6l-1 6 3 3H7l3-3-1-6z"/>', '#2f7d4f');
const icoBan = iconSvg('<circle cx="12" cy="12" r="9"/><line x1="6" y1="6" x2="18" y2="18"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 18 — Capstone', bai: '18.3' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Tests, Docker and CI',
    sub: 'Three layers of proof for LabFlow —<br>16 real tests, a layered container, and automated checks on every PR.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: icards([
      [icoTest, 'Four-level test suite (16 tests)', 'Pure Java rules, Modulith module borders, full HTTP flows, and a <strong>50-user race proof</strong> on real PostgreSQL 16.'],
      [icoDocker, 'Multi-stage layered Docker image', 'JDK &amp; Maven discarded after build; JRE-only runtime as non-root <strong>uid 10001</strong>; 279 kB app layer vs 71.9 MB deps.'],
      [icoCompose, 'One-command Compose stack', `${c('docker compose up -d --wait')} with ${c('service_healthy')}, strict ${c('.env')} secrets, and Actuator readiness probe.`],
      [icoCi, 'CI pipeline &amp; supply-chain defense', `${c('mvn -B verify')} on every PR, SHA-tagged image only on ${c('main')}, and four defenses from Codecov (2021).`],
    ], 2, { fs: 19 }) +
    box('Real failures kept on purpose', `Each layer hit a real failure on the way: <b>{400=2}</b> from a 7-char key, missing ${c('LABFLOW_JWT_SECRET')}, and ${c('/dev/tcp')} breaking under ${c('dash')}. Keeping them saves you hours.`, ''),
  },

  /* 3. Everyday picture first */
  {
    t: 'Everyday picture first: opening a second branch',
    body: restaurantSvg() +
      `<p style="font-size:22px;margin:0">A restaurant opening a second branch does not hand the chef vague tips. It sends an exact recipe, an opening checklist, an inspector for every new dish, and a busy Friday-night test.</p>` +
      box('Capstone standard', 'Your project is judged on two questions: <b>does it run on someone else’s machine?</b> and <b>can you prove it works?</b>', 'lam'),
  },

  /* 4. Four test levels (layers SVG) */
  {
    t: 'The test suite: four levels, sixteen tests',
    body: layers([
      { t: '1. QuyTacDatTest', s: '10 unit tests · 0.295 s', mau: '#2f7d4f', ben: 'Pure Java time rules — no Spring, no DB' },
      { t: '2. KienTrucTest', s: '2 arch tests · 2.630 s', mau: '#336791', ben: 'Spring Modulith module border checks' },
      { t: '3. LuongChinhTest', s: '2 HTTP flows · 2.578 s', mau: '#e08a1e', ben: 'Quota, RBAC, optimistic lock, async notify' },
      { t: '4. DatTrungTest', s: '2 race tests · 35.41 s', mau: '#b85a2b', ben: '2 / 10 / 50 concurrent bookings + replay' },
    ], { bh: 74, gap: 26, fs: 21, mui: ['fast logic first', 'verify boundaries', 'full stack + DB'] }) +
    box('One command, one real PostgreSQL 16', `${c('mvn -B verify')} runs all <b>16 tests</b> with <b>0 failures</b> in <b>1 min 16 s</b> — sharing one Testcontainers ${c('postgres:16')} instance (started once in 10.3 s).`, 'lam'),
  },

  /* 5. Level 1: QuyTacDatTest */
  {
    t: 'Level 1: pure Java rules in milliseconds',
    body: java(`static final LocalDateTime NOW = LocalDateTime.parse("2026-11-25T08:00");
@ParameterizedTest(name = "{0} → {1} ⇒ {2}")
@CsvSource(nullValues = "OK", value = {
    "2026-11-26T09:00, 2026-11-26T11:00, OK",
    "2026-11-26T09:15, 2026-11-26T10:00, NOT_30_MIN_GRID",
    "2026-11-26T06:30, 2026-11-26T08:00, OUTSIDE_OPENING_HOURS",
    "2026-11-25T08:00, 2026-11-25T09:00, IN_THE_PAST", // … + BAD_RANGE, TOO_LONG
    "2026-12-09T08:00, 2026-12-09T09:00, OK",
    "2026-12-09T08:30, 2026-12-09T09:00, TOO_FAR_AHEAD",
})
void khungGio(LocalDateTime start, LocalDateTime end, String loi) {
    assertThat(QuyTacDat.loi(start, end, NOW).orElse(null)).isEqualTo(loi);
}`, { sm: true, hl: [8, 9] }) +
    two(
      box('Edge cases in 0.295 s', `No Spring, no Docker, no HTTP — 10 edge cases run in milliseconds. Exactly <b>14 days ahead = OK</b>; +30 min = ${c('TOO_FAR_AHEAD')}.`, 'xanh'),
      box('Fixed clock (NOW)', `Passing ${c('NOW')} explicitly into ${c('QuyTacDat.loi(start, end, NOW)')} keeps the test deterministic forever — never flaky next month.`, 'lam'),
    ),
  },

  /* 6. Shared Testcontainers + real HTTP */
  {
    t: 'Shared PostgreSQL & real HTTP (no mocks)',
    body: java(`public interface TcChung { // @ImportTestcontainers(TcChung.class)
    @ServiceConnection
    PostgreSQLContainer PG = new PostgreSQLContainer("postgres:16")
        .withCreateContainerCmdModifier(c -> c.withName("sb-c18-tc-pg-" + ProcessHandle.current().pid())
            .getHostConfig().withMemory(2L << 30).withMemorySwap(2L << 30)
            .withNanoCPUs(2_000_000_000L));
}`, { sm: true, hl: [2, 3] }) +
    java(`abstract class GoiApi { // real HTTP via java.net.http — real filters, JWT, JSON
    static final HttpClient HTTP = HttpClient.newHttpClient();
    static final String MAT_KHAU = "tc-" + UUID.randomUUID();
    @LocalServerPort int port;
    @DynamicPropertySource
    static void biMat(DynamicPropertyRegistry r) {
        r.add("labflow.jwt.secret", () -> UUID.randomUUID() + "-" + UUID.randomUUID()); }
}`, { sm: true, hl: [3, 5, 7] }) +
    two(
      box('One DB container (2 GB, 2 CPU)', `${c('static')} container shared across all test classes (11.4), resource-capped for shared CI runners.`, 'lam'),
      box('Zero secrets in Git', `Test password and ${c('labflow.jwt.secret')} are generated randomly at runtime via ${c('@DynamicPropertySource')}.`, 'xanh'),
    ),
  },

  /* 7. Concurrency proof (50 users, 1 slot) */
  {
    t: 'The concurrency proof: 50 users, 1 slot',
    body: raceSvg() +
      term(`$ mvn -B verify
Container postgres:16 started in PT10.306381153S
 2 request cùng lúc ⇒ {201=1, 409=1} trong 142 ms
10 request cùng lúc ⇒ {201=1, 409=9} trong 72 ms
50 request cùng lúc ⇒ {201=1, 409=49} trong 292 ms
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 35.41 s -- in vn.labflow.DatTrungTest
BUILD SUCCESS
Total time:  01:16 min`, { sm: true, hl: [3, 4, 5], title: 'mvn -B verify · lab/c18/labflow' }) +
      `<p style="font-size:19px;margin:0"><b>The review-board number:</b> at 2, 10, and 50 concurrent requests, PostgreSQL guarantees <span class="xanh">one 201</span> and one row per slot.</p>`,
  },

  /* 8. Inside the race test & idempotency proof */
  {
    t: 'Inside the race test & idempotency proof',
    body: java(`CountDownLatch xuatPhat = new CountDownLatch(1);
Map<Integer, Integer> dem = new ConcurrentSkipListMap<>();
try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < n; i++) {
        String tk = tokens.get(i); String key = "dua-%02d-%02d".formatted(n, i);
        ex.submit(() -> { xuatPhat.await();
            int code = post("/api/v1/bookings", tk, key, than).statusCode();
            dem.merge(code, 1, Integer::sum); return null; });
    }
    xuatPhat.countDown(); ex.shutdown(); ex.awaitTermination(60, TimeUnit.SECONDS);
}
assertThat(dem).containsEntry(201, 1).containsEntry(409, n - 1);`, { sm: true, hl: [1, 3, 10, 12] }) +
      term(`lần 1: 201 {"id":1,"labCode":"IOT-01","status":"CONFIRMED","purpose":"bấm hai lần","version":0,…}
lần 2: 200 Idempotent-Replayed=true {"id":1,"labCode":"IOT-01","status":"CONFIRMED",…}`, { sm: true, hl: [2], title: 'double-click idempotency output' }) +
      box('Two DB-backed proofs', `<b>Race test:</b> virtual threads + latch prove 1 winner and ${c('n − 1')} conflicts, then verify DB row counts. <b>Double-click:</b> same key twice ⇒ <b>201</b> then <b>200</b> with ${c('Idempotent-Replayed=true')} and identical body.`, 'xanh'),
  },

  /* 9. Level 3: Full business story & async Awaitility */
  {
    t: 'Level 3: full business story & async Awaitility',
    body: bang(['Step', 'Action in LuongChinhTest', 'Real HTTP result', 'What it proves'], [
      ['Quota', '3 × 2h bookings, then 4th 2h booking', '201, 201, 201 → <b>422 QUOTA_EXCEEDED</b>', '6 h/week cap enforced'],
      ['1–2. RBAC', 'An books AI-03 (40 seats), tries self-approve', '201 PENDING → <b>403</b>', 'Student cannot approve'],
      ['<span style="white-space:nowrap">3. Ownership</span>', 'Binh requests GET /api/v1/bookings/5', '<b>404 NOT_FOUND</b>', 'No existence leak'],
      ['4–5. Lock', 'Manager approves v0, retries stale v0', '200 CONFIRMED (v1) → <b>409 STALE</b>', 'Optimistic lock works'],
      ['6–7. Async', 'An reads /notifications/mine + outbox', `CREATED_PENDING, CONFIRMED (${c('xong=true')})`, 'Modulith async delivery'],
    ], { co: 18, crit: true }) +
    java(`await().atMost(Duration.ofSeconds(10)).untilAsserted(() ->
    assertThat(get("/api/v1/notifications/mine", an).body()).contains("đã được duyệt"));`, { sm: true }) +
    box('Why Awaitility over Thread.sleep?', `Polls until the async Spring Modulith ${c('event_publication')} listener finishes — fast when ready, never flaky on a busy CI runner.`, 'lam'),
  },

  /* 10. Two real test failures */
  {
    t: 'Two real test failures kept on purpose',
    body: vsd(
      `<p style="font-size:19px;margin:0"><b>Failure 1:</b> first race returned <span class="do">{400=2}</span>.<br>Test keys like ${c('dua-2-0')} were 7 chars, while the API requires 8–64 — requests failed validation before touching PostgreSQL.</p>`,
      `<p style="font-size:19px;margin:0"><b>Fix:</b> format keys as ${c('dua-%02d-%02d')} (9 chars), <b>always print the status map</b>, and assert both ${c('201=1')} and ${c('409=n-1')} plus DB rows.</p>`,
      '✗ Race that never reached DB', '✓ Verified DB race',
    ) +
    vsd(
      `<p style="font-size:19px;margin:0"><b>Failure 2:</b> context failed to start:<br>${c("Could not resolve placeholder 'LABFLOW_JWT_SECRET'")}.<br>Fixing this by hardcoding a secret in Git leaks production keys.</p>`,
      `<p style="font-size:19px;margin:0"><b>Fix:</b> keep prod secrets env-only; let ${c('GoiApi')} inject a fresh random secret per test run via ${c('@DynamicPropertySource')}.</p>`,
      '✗ Missing secret / hardcoded fallback', '✓ Random secret per test run',
    ) +
    box('Rule of thumb', 'A concurrency test that never reaches the database proves nothing; a test suite that hardcodes secrets teaches a dangerous habit.', 'lam'),
  },

  /* 11. Docker image: two stages & layered JAR */
  {
    t: 'Docker image: two stages & layered JAR',
    body: dockerLayersSvg() +
      box('Why layered jars matter', 'Your app layer is <b>279 kB</b>; dependencies are <b>71.9 MB</b>. Change one line of Java ⇒ only the 279 kB layer is rebuilt and pushed, while the JRE base (shared on host) and dependencies stay cached.', 'xanh'),
  },

  /* 12. Stage 2 Dockerfile & real docker history */
  {
    t: 'Stage 2 Dockerfile & real docker history',
    body: sql(`FROM eclipse-temurin:21-jre
RUN useradd --system --uid 10001 labflow
WORKDIR /app
COPY --from=build /out/dependencies/ ./
COPY --from=build /out/spring-boot-loader/ ./
COPY --from=build /out/snapshot-dependencies/ ./
COPY --from=build /out/application/ ./
USER labflow
EXPOSE 8080
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+ExitOnOutOfMemoryError"
ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]`, { lang: 'bash', sm: true, hl: [2, 4, 7, 8, 10] }) +
      term(`$ docker history sb-c18-labflow:1.0.0 --format "{{.Size}} {{.CreatedBy}}" | head -9
0B      USER labflow
279kB   COPY /out/application/ ./ # buildkit
0B      COPY /out/snapshot-dependencies/ ./ # buildkit
618kB   COPY /out/spring-boot-loader/ ./ # buildkit
71.9MB  COPY /out/dependencies/ ./ # buildkit`, { sm: true, hl: [3, 6], title: 'docker image ls → sb-c18-labflow:1.0.0 · 616MB' }) +
      `<p style="font-size:19px;margin:0"><b>Non-root</b> (${c('uid 10001')}) limits blast radius; ${c('MaxRAMPercentage=75')} sizes the JVM heap from the container limit, not host RAM.</p>`,
  },

  /* 13. Docker Compose: one command, ordered startup */
  {
    t: 'Docker Compose: one command, ordered startup',
    body: composeSvg() +
      two(
        yml(`api:
  build: .
  image: sb-c18-labflow:1.0.0
  depends_on:
    db: { condition: service_healthy }
  environment:
    LABFLOW_DB_URL: jdbc:postgresql://db:5432/labflow
    LABFLOW_JWT_SECRET: \${LABFLOW_JWT_SECRET:?…}
  healthcheck:
    test: ["CMD", "curl", "-fsS", "-o", "/dev/null",
           "http://127.0.0.1:8080/actuator/health/readiness"]`, { sm: true, hl: [5, 8, 10, 11] }),
        box('Three guardrails', `<ul style="font-size:19px;margin:4px 0 0;gap:6px">
<li>${c('${VAR:?…}')} refuses to boot when a secret is missing from ${c('.env')} (kept in ${c('.gitignore')}, never committed).</li>
<li>${c('service_healthy')} starts API only after PostgreSQL answers ${c('pg_isready')}.</li>
<li>Actuator <b>readiness</b> turns UP only after Flyway &amp; Spring finish.</li>
</ul>`, 'lam'),
        'r64',
      ),
  },

  /* 14. Trap: the healthcheck that never passed */
  {
    t: 'Trap: the healthcheck that never passed',
    body: vsd(
      `<p style="font-size:19px;margin:0"><b>CMD-SHELL</b> with ${c('exec 3<>/dev/tcp/127.0.0.1/8080')}.<br>Works in ${c('bash')}, but Ubuntu JRE’s ${c('/bin/sh')} is <b>dash</b> (no ${c('/dev/tcp')}). Waited <b>2m 27s</b> → <span class="do">FailingStreak: 45</span>, unhealthy!</p>`,
      `<p style="font-size:19px;margin:0"><b>Exec form</b> ${c('["CMD", "curl", "-fsS", "-o", "/dev/null", …]')}.<br>Calls ${c('curl')} directly without any shell. Cold start healthy in <span class="xanh">18.570 s</span>; restart in <b>10.754 s</b>.</p>`,
      '✗ Bash-only trick under dash', '✓ Direct exec CMD with curl',
    ) +
    term(`$ docker inspect sb-c18-api-1 --format "{{json .State.Health}}" | jq -c …
{"Status":"unhealthy","FailingStreak":45,"last":"/bin/sh: 1: cannot create /dev/tcp/…"}
$ docker compose exec api id
uid=10001(labflow) gid=999(labflow) groups=999(labflow)
$ curl -s localhost:41881/actuator/health | jq -c .
{"groups":["liveness","readiness"],"status":"UP"}
$ docker stats --no-stream
sb-c18-api-1   382.1MiB / 1GiB     0.10%
sb-c18-db-1    77.59MiB / 2GiB     0.00%`, { sm: true, hl: [2, 4, 8], title: 'real Compose diagnostics' }) +
    `<p style="font-size:19px;margin:0">Demo maps host port <b>41881→8080</b> (use 8080 locally); Flyway applied <b>5 migrations</b> in <b>0.181 s</b> on an empty volume.</p>`,
  },

  /* 15. CI: every pull request, the same commands */
  {
    t: 'CI: every pull request, the same commands',
    body: ciSvg() +
      two(
        yml(`image:
  needs: build
  if: github.ref == 'refs/heads/main'
  runs-on: ubuntu-latest
  permissions:
    contents: read
    packages: write
  steps:
    - uses: docker/build-push-action@v6
      with:
        tags: ghcr.io/\${{ … }}/api:\${{ github.sha }}`, { sm: true, hl: [2, 3, 5, 6, 7, 11] }),
        box('Branch protection &amp; traceability', `<ul style="font-size:19px;margin:4px 0 0;gap:5px">
<li>Protect ${c('main')}: require green ${c('build')} + 1 CODEOWNERS review.</li>
<li>${c('if: always()')} uploads Surefire XML so red PRs show <i>which</i> test failed.</li>
<li>Tag by ${c('github.sha')} ⇒ always know which commit runs in prod.</li>
<li><i>Template for GitHub; runs <span style="white-space:nowrap">${c('mvn -B verify')}</span> from §1.</i></li>
</ul>`, 'xanh'),
        'r64',
      ),
  },

  /* 16. Hacker corner: Codecov 2021 */
  {
    t: 'Hacker corner: Codecov supply-chain attack (2021)',
    body: codecovSvg() +
      icards([
        [icoKey, 'No prod secrets in test jobs', `Test jobs never need production credentials — generate random JWT secrets and passwords at runtime (${c('@DynamicPropertySource')}).`],
        [icoShield, 'Least-privilege token permissions', `Declare narrow ${c('permissions:')} per job (<span style="white-space:nowrap">${c('contents: read')}</span>, <span style="white-space:nowrap">${c('packages: write')}</span>) instead of broad default write tokens.`],
        [icoPin, 'Pin third-party actions by SHA', `In serious projects, pin external GitHub Actions to a full 40-char commit SHA rather than a mutable tag like ${c('@v4')}.`],
        [icoBan, 'Never curl | bash in CI', 'Never download a remote script and pipe it directly into a shell inside a CI runner that holds repository or registry tokens.'],
      ], 2, { fs: 18 }),
  },

  /* 17. Compared with Node.js */
  {
    t: 'Compared with Node.js',
    giua: true,
    body: bang(['Dimension', 'Spring Boot 4 (Java 21)', 'Node.js (node:22-alpine)'], [
      ['Image size', '<b>616 MB</b> (JRE base shared; app layer 279 kB)', '<b>≈ 240 MB</b> (no JRE needed)'],
      ['Container startup', '<b>~9 s</b> (8.887 s measured)', '<b>&lt; 1 s</b>'],
      ['Multi-stage build', 'JDK + Maven → JRE + layered jar', `${c('npm ci')} + build → ${c('dist')} + prod ${c('node_modules')}`],
      ['Ops &amp; CI pattern', `Non-root, healthcheck, ${c('compose --wait')}, Testcontainers, CI`, 'Same engineering structure (Testcontainers for Node)'],
    ], { co: 20, crit: true }) +
    box('Closing the JVM startup gap', 'The structure of containerization and CI is identical across ecosystems. That ~9 s JVM cold-start cost is exactly why Spring offers <b>CDS / AOT</b> and <b>GraalVM native images</b> (Chapter 16).', 'lam'),
  },

  /* 18. What the interviewer will ask */
  {
    t: 'What the interviewer will ask',
    body: bang(['Question', 'Strong, concrete answer'], [
      ['1. Test concurrency?', `Against a <b>real DB</b>: release N clients at once via ${c('CountDownLatch')}, tally HTTP status codes, verify DB rows, run for several N in CI.`],
      ['2. Walk through Dockerfile?', `Multi-stage, Maven cache mount, layered jar, JRE-only runtime, non-root user, ${c('MaxRAMPercentage=75')}, readiness healthcheck.`],
      ['3. Liveness vs readiness?', '<b>Liveness:</b> is the process healthy or should it restart? <b>Readiness:</b> can it take traffic now (migrations &amp; deps ready)? Only ready instances receive traffic.'],
      ['4. CI design &amp; speed?', `One gate (${c('mvn -B verify')}) with Maven cache + one shared PostgreSQL container; image built only on ${c('main')}, tagged by commit SHA.`],
      ['5. Where do secrets live?', `Environment (${c('.env')} outside Git locally, CI/host secret store in prod), never in image or repo; refuse startup if missing.`],
    ], { co: 18, crit: true }) +
    box('Interview habit', `Back every claim with a concrete artifact: status map (${c('{201=1, 409=49}')}), layer size (${c('279 kB')}), probe path, and commit SHA.`, 'xanh'),
  },

  /* 19. Practice (60 minutes) & answers */
  {
    t: 'Practice (60 minutes) & answers',
    body: steps([
      `Edit 1 line of Java (a log message), rebuild the image, and compare ${c('docker history')} before and after. <b>Which layer changed?</b>`,
      `Start the stack, run ${c('docker compose stop db')}, and watch ${c('/actuator/health')} and ${c('docker compose ps')} for 30 s. <b>What happens to readiness, and why no restart?</b>`,
      `Add a test booking <b>20 different 30-min slots</b> of the same lab in parallel (no overlap). <b>Predict the status map</b> before running.`,
    ]) +
    box('Answers (measured on LabFlow)', `<div style="font-size:19px;line-height:1.42;display:flex;flex-direction:column;gap:6px">
<div><b>1)</b> Only ${c('COPY /out/application/')} (+ metadata layers after it) changes; the <b>71.9 MB</b> dependencies layer is reused from cache.</div>
<div><b>2)</b> Stopped 5 s: ${c('/actuator/health')} → <b>DOWN (503)</b>, while ${c('/actuator/health/readiness')} stays <b>UP (200)</b> because default readiness excludes ${c('db')} (avoiding taking all instances offline together; alert on ${c('/actuator/health')} instead). Hikari reconnects in ~8 s; Compose never auto-restarts on unhealthy.</div>
<div><b>3)</b> 20 users ⇒ <b>{201=20}</b> (no overlap, independent locks). 1 user for all 20 ⇒ <b>{201=12, 422=8}</b> (6 h/week quota = 12 slots).</div>
</div>`, 'xanh'),
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why did the first concurrency test return ${c('{400=2}')} — and why should you always print the status map?</li>
<li>Why did ${c('exec 3<>/dev/tcp/127.0.0.1/8080')} fail inside ${c('eclipse-temurin:21-jre')}, and what fixed it?</li>
<li>Why does CI’s ${c('image')} job run only on ${c('main')} with <span style="white-space:nowrap">${c('contents: read')}</span> / <span style="white-space:nowrap">${c('packages: write')}</span> and tag with ${c('github.sha')}?</li>
</ol>` +
    box('Answers', `1) Keys like ${c('dua-2-0')} were 7 chars (API requires 8–64), so requests died at validation before reaching PostgreSQL; printing the map catches fake passes immediately. 2) ${c('CMD-SHELL')} invokes ${c('/bin/sh')} = <b>dash</b> (no ${c('/dev/tcp')}); exec-form ${c('["CMD", "curl", …]')} bypasses the shell. 3) PRs don’t publish untrusted images, least privilege limits token blast radius, and SHA tags trace every running container to its exact commit.`, 'xanh'),
  },

  /* 21. Summary & key terms */
  {
    t: 'Summary & key terms',
    body: `<ul style="font-size:21px;gap:6px">
<li>${c('mvn -B verify')}: <b>16 tests in 1 min 16 s</b> — unit rules, Modulith borders, real PostgreSQL 16, full HTTP flows</li>
<li><b>2 / 10 / 50</b> simultaneous bookings of one slot ⇒ <b>one 201</b> each time; same key twice ⇒ <b>201 then 200</b> (replayed)</li>
<li><b>Docker image:</b> 2 stages, JRE-only, non-root (${c('uid 10001')}); app layer <b>279 kB</b> vs dependencies <b>71.9 MB</b></li>
<li><b>Compose:</b> ${c('docker compose up -d --wait')} (<b>18.6 s</b>); avoid bash-only ${c('/dev/tcp')} under ${c('dash')}</li>
<li><b>CI:</b> same ${c('mvn -B verify')} on every PR, reports uploaded ${c('if: always()')}, SHA-tagged image only on ${c('main')}</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:19px">
${kw('Multi-stage build', 'only last FROM ships')}
${kw('Layered jar', 'deps cached separately')}
${kw('Healthcheck', 'periodic container probe')}
${kw('Readiness probe', 'ready for traffic')}
${kw('CountDownLatch', 'release N threads at once')}
${kw('Supply-chain attack', 'compromise shared tool')}
</div>` +
    box('Go deeper', 'Spring Boot Dockerfiles docs · Docker Compose healthcheck reference · GitHub Actions security hardening · Codecov April 2021 security update', 'lam'),
  },
]);
