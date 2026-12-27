/**
 * sb-17-1 — Spring Boot · Chapter 17 · Lesson 17.1 "A Dockerfile for a Spring Boot app".
 * Source: ngu-canh/bai-web.html (LabFlow API, Docker 29.6.2, November 2026).
 */
import { lamDeck, sql, term, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-17-1',
  code: 'SB 17.1',
  title: 'A Dockerfile for a Spring Boot app',
  sub: 'Multi-stage builds · layered jars · non-root · secret mounts · Buildpacks',
};

const df = (src, o = {}) => sql(src, { lang: 'dockerfile', ...o });
const shCode = (src, o = {}) => sql(src, { lang: 'bash', ...o });
const dk = (text, o = {}) => term(text, { title: 'docker · LabFlow (Docker 29.6.2)', ...o });

/* ── Slide 3 SVG: Everyday metaphor — shipping a cake vs the whole kitchen ── */
const cakeMetaphor = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="mk1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="10" y="8" width="340" height="280" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="180" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Version A · Naive</text>
  <text x="180" y="66" text-anchor="middle" font-size="17" fill="#555">Ships the whole kitchen</text>
  <rect x="28" y="84" width="144" height="54" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="100" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Oven &amp; flour</text>
  <text x="100" y="129" text-anchor="middle" font-size="16" fill="#666">JDK + Maven</text>
  <rect x="184" y="84" width="148" height="54" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="258" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Dirty bowls</text>
  <text x="258" y="129" text-anchor="middle" font-size="16" fill="#666">src/ + target/</text>
  <rect x="28" y="148" width="304" height="54" rx="8" fill="#fff3c4" stroke="#c0392b" stroke-width="2"/>
  <text x="180" y="172" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Bank PIN note on the fridge</text>
  <text x="180" y="193" text-anchor="middle" font-size="16" fill="#555">.env secrets + .git/ inside image</text>
  <text x="180" y="242" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">1.34 GB · root · 104.7 s</text>
  <text x="180" y="268" text-anchor="middle" font-size="16" fill="#555">everything ships on every build</text>

  <line x1="354" y1="148" x2="376" y2="148" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mk1)"/>

  <rect x="385" y="8" width="340" height="280" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Multi-stage build</text>
  <text x="555" y="66" text-anchor="middle" font-size="17" fill="#555">Bake, then discard kitchen</text>
  <rect x="403" y="90" width="132" height="106" rx="10" fill="#fff" stroke="#8a8a8a" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="469" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Stage 1</text>
  <text x="469" y="146" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">Kitchen</text>
  <text x="469" y="176" text-anchor="middle" font-size="16" fill="#8a8a8a">(thrown away)</text>
  <line x1="539" y1="143" x2="565" y2="143" stroke="#336791" stroke-width="3" marker-end="url(#mk1)"/>
  <rect x="572" y="100" width="135" height="86" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="639" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">Stage 2</text>
  <text x="639" y="162" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Cake box</text>
  <text x="555" y="242" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">JRE + app only</text>
  <text x="555" y="268" text-anchor="middle" font-size="16" fill="#555">no Maven, no JDK, no source code</text>

  <line x1="729" y1="148" x2="751" y2="148" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mk1)"/>

  <rect x="760" y="8" width="340" height="280" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="930" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Version C · Layered</text>
  <text x="930" y="66" text-anchor="middle" font-size="17" fill="#555">A box with separate drawers</text>
  <rect x="780" y="86" width="300" height="40" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="930" y="112" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">New slice: application (279 kB)</text>
  <rect x="780" y="132" width="300" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="930" y="156" text-anchor="middle" font-size="16" fill="#1f6b40">Candles: loader (618 kB)</text>
  <rect x="780" y="174" width="300" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="930" y="198" text-anchor="middle" font-size="16" fill="#1f6b40">Plate: dependencies (71.9 MB)</text>
  <text x="930" y="242" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">279 kB pushed · uid 10001</text>
  <text x="930" y="268" text-anchor="middle" font-size="16" fill="#555">libraries stay cached everywhere</text>
</svg>`;

/* ── Slide 5 SVG: Stacked bar anatomy of Version A's 1.34 GB image ── */
const naiveAnatomy = () => `<svg viewBox="0 0 1110 170" width="1110" height="170" font-family="Arial">
  <text x="20" y="24" font-size="18" font-weight="800" fill="#404040">sb-c17-ngay:v2 — 1.34 GB total (docker history + docker image ls)</text>
  <rect x="20" y="38" width="580" height="54" rx="8" fill="#336791"/>
  <text x="310" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">maven:3.9 + eclipse-temurin-21 JDK (~1.05 GB)</text>
  <rect x="604" y="38" width="260" height="54" rx="8" fill="#e08a1e"/>
  <text x="734" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">RUN mvn: 216 MB</text>
  <rect x="868" y="38" width="222" height="54" rx="8" fill="#c0392b"/>
  <text x="979" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">COPY . .: 73 MB</text>
  <line x1="310" y1="96" x2="310" y2="116" stroke="#336791" stroke-width="2.5"/>
  <text x="310" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Full compiler &amp; Maven (unused at runtime)</text>
  <line x1="734" y1="96" x2="734" y2="116" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="734" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Rebuilt on every 1-line edit</text>
  <line x1="979" y1="96" x2="979" y2="116" stroke="#c0392b" stroke-width="2.5"/>
  <text x="979" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">target/ (69M) · .git (416K)</text>
  <text x="979" y="160" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">+ .env secrets &amp; src/</text>
</svg>`;

/* ── Slide 6 SVG: Why fat jar pushes 71.9 MB for a tiny edit ── */
const fatJarPush = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <defs>
    <marker id="mk2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="10" y="14" width="285" height="102" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="152" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">v1 · app.jar (1 layer)</text>
  <text x="152" y="86" text-anchor="middle" font-size="17" fill="#555">71.9 MB (libs + your code)</text>

  <line x1="300" y1="65" x2="404" y2="65" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mk2)"/>
  <text x="352" y="48" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">edit 1 .class</text>
  <text x="352" y="92" text-anchor="middle" font-size="16" fill="#666">few hundred B</text>

  <rect x="412" y="14" width="285" height="102" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="554" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">v2 · new app.jar</text>
  <text x="554" y="86" text-anchor="middle" font-size="17" fill="#555">71.9 MB (new zip archive)</text>

  <line x1="702" y1="65" x2="806" y2="65" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mk2)"/>
  <text x="754" y="48" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">push &amp; pull</text>
  <text x="754" y="92" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">71.9 MB</text>

  <rect x="814" y="14" width="286" height="102" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="957" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Registry &amp; servers</text>
  <text x="957" y="86" text-anchor="middle" font-size="17" fill="#555">transfer 71.9 MB every release</text>
</svg>`;

/* ── Slide 9 SVG: Multi-stage + layered jar architecture ── */
const multiStageLayered = () => `<svg viewBox="0 0 1110 385" width="1110" height="385" font-family="Arial">
  <defs>
    <marker id="mk3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="mk3b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>
  <rect x="10" y="8" width="460" height="368" rx="14" fill="#f8f9fa" stroke="#8a8a8a" stroke-width="2.5" stroke-dasharray="8 6"/>
  <text x="240" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#404040">Stage 1: AS build (discarded)</text>
  <text x="240" y="62" text-anchor="middle" font-size="16" fill="#666">maven:3.9-eclipse-temurin-21</text>

  <rect x="28" y="78" width="222" height="60" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="139" y="104" text-anchor="middle" font-size="16" font-weight="800" fill="#245077" font-family="Menlo,monospace">COPY pom.xml .</text>
  <text x="139" y="126" text-anchor="middle" font-size="16" fill="#555">dependency:go-offline</text>

  <line x1="250" y1="108" x2="268" y2="108" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="270" y="78" width="182" height="60" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="361" y="104" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">/root/.m2</text>
  <text x="361" y="126" text-anchor="middle" font-size="16" fill="#555">BuildKit cache</text>

  <line x1="139" y1="138" x2="139" y2="160" stroke="#336791" stroke-width="2.5" marker-end="url(#mk3b)"/>
  <rect x="28" y="166" width="424" height="58" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="240" y="191" text-anchor="middle" font-size="16" font-weight="800" fill="#245077" font-family="Menlo,monospace">COPY src ./src → mvn package</text>
  <text x="240" y="213" text-anchor="middle" font-size="16" fill="#555">reuses cached deps · builds target/*.jar</text>

  <line x1="240" y1="224" x2="240" y2="246" stroke="#336791" stroke-width="2.5" marker-end="url(#mk3b)"/>
  <rect x="28" y="252" width="424" height="108" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="240" y="278" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">extract --layers (BOOT-INF/layers.idx)</text>
  <rect x="42" y="290" width="190" height="28" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="137" y="310" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">dependencies/</text>
  <rect x="246" y="290" width="192" height="28" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="342" y="310" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">spring-boot-loader/</text>
  <rect x="42" y="324" width="190" height="28" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="137" y="344" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">snapshot-deps/</text>
  <rect x="246" y="324" width="192" height="28" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="342" y="344" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">application/</text>

  <line x1="474" y1="195" x2="572" y2="195" stroke="#b85a2b" stroke-width="4" marker-end="url(#mk3)"/>
  <text x="523" y="170" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">COPY --from</text>
  <text x="523" y="222" text-anchor="middle" font-size="16" fill="#555">4 folders only</text>

  <rect x="580" y="8" width="520" height="368" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="840" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Stage 2: Final Image (shipped)</text>
  <text x="840" y="62" text-anchor="middle" font-size="16" fill="#2f7d4f">eclipse-temurin:21-jre · USER labflow (uid 10001)</text>

  <rect x="602" y="78" width="476" height="50" rx="9" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="618" y="109" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">application/</text>
  <text x="1062" y="109" text-anchor="end" font-size="16" font-weight="800" fill="#c0392b">279 kB · REBUILT</text>

  <rect x="602" y="136" width="476" height="46" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="618" y="165" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">snapshot-dependencies/</text>
  <text x="1062" y="165" text-anchor="end" font-size="16" fill="#2f7d4f">0 B · CACHED</text>

  <rect x="602" y="190" width="476" height="46" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="618" y="219" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">spring-boot-loader/</text>
  <text x="1062" y="219" text-anchor="end" font-size="16" fill="#2f7d4f">618 kB · CACHED</text>

  <rect x="602" y="244" width="476" height="52" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="618" y="276" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">dependencies/</text>
  <text x="1062" y="276" text-anchor="end" font-size="16" font-weight="700" fill="#245077">71.9 MB · CACHED</text>

  <rect x="602" y="304" width="476" height="52" rx="9" fill="#dce9f5" stroke="#336791" stroke-width="2"/>
  <text x="618" y="336" font-size="16" font-weight="700" fill="#245077">eclipse-temurin:21-jre</text>
  <text x="1062" y="336" text-anchor="end" font-size="16" fill="#555">base OS + JRE · CACHED</text>
</svg>`;

/* ── Slide 10 SVG: Push size per 1-line Java edit (to scale) ── */
const pushBars = () => `<svg viewBox="0 0 1110 112" width="1110" height="112" font-family="Arial">
  <text x="0" y="25" font-size="18" font-weight="800" fill="#a52a1d">Version A</text>
  <rect x="120" y="5" width="740" height="25" rx="5" fill="#c0392b"/>
  <text x="874" y="25" font-size="17" font-weight="800" fill="#a52a1d">216 MB + 73 MB</text>

  <text x="0" y="61" font-size="18" font-weight="800" fill="#b85a2b">Version B</text>
  <rect x="120" y="41" width="240" height="25" rx="5" fill="#e08a1e"/>
  <text x="374" y="61" font-size="17" font-weight="800" fill="#b85a2b">71.9 MB (entire fat jar)</text>

  <text x="0" y="97" font-size="18" font-weight="800" fill="#1f6b40">Version C</text>
  <rect x="120" y="77" width="6" height="25" rx="3" fill="#2f7d4f"/>
  <text x="140" y="97" font-size="18" font-weight="800" fill="#1f6b40">279 kB — ~260× smaller push per release than Version B</text>
</svg>`;

/* ── Slide 11 SVG: .dockerignore filter pipeline ── */
const dockerignoreFlow = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <defs>
    <marker id="mk4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="mk4g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="10" y="8" width="320" height="166" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="170" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Project directory</text>
  <text x="28" y="68" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">pom.xml</text>
  <text x="28" y="96" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">src/</text>
  <text x="28" y="124" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">Dockerfile</text>
  <text x="160" y="68" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">target/ (69M)</text>
  <text x="160" y="96" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">.git/ (416K)</text>
  <text x="160" y="124" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">.env</text>
  <text x="160" y="152" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">secrets/</text>

  <line x1="334" y1="91" x2="386" y2="91" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mk4)"/>

  <rect x="394" y="14" width="242" height="154" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="515" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077" font-family="Menlo,monospace">.dockerignore</text>
  <text x="515" y="72" text-anchor="middle" font-size="16" fill="#555">filters BEFORE step 1</text>
  <rect x="412" y="88" width="206" height="64" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="515" y="114" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">✗ target/ · .git/</text>
  <text x="515" y="140" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">✗ .env · secrets/</text>

  <line x1="640" y1="91" x2="696" y2="91" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mk4g)"/>
  <text x="668" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">clean</text>

  <rect x="704" y="24" width="192" height="134" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="800" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Build context</text>
  <text x="800" y="86" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">pom.xml</text>
  <text x="800" y="112" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">src/</text>
  <text x="800" y="138" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">Dockerfile</text>

  <line x1="900" y1="91" x2="948" y2="91" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mk4g)"/>

  <rect x="956" y="40" width="144" height="102" rx="12" fill="#336791"/>
  <text x="1028" y="84" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">Docker</text>
  <text x="1028" y="112" text-anchor="middle" font-size="18" fill="#dbe7f3">Builder</text>
</svg>`;

/* ── Slide 13 SVG: Container root breakout (CVE-2019-5736) vs non-root ── */
const rootVsNonRoot = () => `<svg viewBox="0 0 1110 246" width="1110" height="246" font-family="Arial">
  <defs>
    <marker id="mk5r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="10" y="8" width="525" height="146" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="272" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Version A &amp; B · uid=0 (root)</text>
  <rect x="30" y="54" width="206" height="82" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="133" y="86" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Java process</text>
  <text x="133" y="116" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">uid=0(root)</text>
  <line x1="240" y1="95" x2="294" y2="95" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mk5r)"/>
  <rect x="302" y="54" width="214" height="82" rx="9" fill="#fff3c4" stroke="#c0392b" stroke-width="2"/>
  <text x="409" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">CVE-2019-5736</text>
  <text x="409" y="112" text-anchor="middle" font-size="16" fill="#555">overwrites host runc</text>
  <line x1="409" y1="138" x2="409" y2="180" stroke="#c0392b" stroke-width="4" marker-end="url(#mk5r)"/>
  <text x="424" y="174" font-size="16" font-weight="800" fill="#c0392b">host root on docker exec!</text>

  <rect x="575" y="8" width="525" height="146" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Version C · USER labflow (10001)</text>
  <rect x="595" y="54" width="218" height="82" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="704" y="86" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Java process</text>
  <text x="704" y="116" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">uid=10001</text>
  <rect x="830" y="54" width="250" height="82" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="955" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Unprivileged user</text>
  <text x="955" y="112" text-anchor="middle" font-size="16" fill="#555">K8s runAsNonRoot ✓</text>
  <line x1="837" y1="154" x2="837" y2="181" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="5 4"/>
  <line x1="825" y1="181" x2="849" y2="181" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="856" y="176" font-size="16" font-weight="700" fill="#1f6b40">blocked — cannot edit runc</text>

  <rect x="10" y="188" width="1090" height="50" rx="10" fill="#336791"/>
  <text x="555" y="220" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Shared Host Linux Kernel + runc runtime (containers share the kernel — NOT VMs)</text>
</svg>`;

/* ── Slide 15 SVG: Tar layer whiteout leak vs BuildKit secret mount ── */
const layerSecretVsMount = () => `<svg viewBox="0 0 1110 228" width="1110" height="228" font-family="Arial">
  <defs>
    <marker id="mk6r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="mk6g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="10" y="6" width="535" height="216" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ COPY .env then RUN rm</text>
  <rect x="28" y="48" width="322" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="42" y="71" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">Layer 4: rm /tmp/.env</text>
  <text x="42" y="92" font-size="16" fill="#666">adds whiteout marker only</text>
  <rect x="28" y="108" width="322" height="56" rx="8" fill="#fff3c4" stroke="#c0392b" stroke-width="2.2"/>
  <text x="42" y="131" font-size="16" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">Layer 3: COPY .env</text>
  <text x="42" y="154" font-size="16" font-weight="800" fill="#c0392b">.env stays in tar FOREVER</text>
  <line x1="354" y1="136" x2="392" y2="136" stroke="#c0392b" stroke-width="3" marker-end="url(#mk6r)"/>
  <rect x="400" y="102" width="130" height="68" rx="8" fill="#c0392b"/>
  <text x="465" y="130" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">docker save</text>
  <text x="465" y="154" text-anchor="middle" font-size="16" fill="#ffe6e6">+ tar reads it</text>
  <text x="277" y="200" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">ARG token → plain text in docker history &amp; CI logs</text>

  <rect x="565" y="6" width="535" height="216" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="832" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ RUN --mount=type=secret</text>
  <rect x="585" y="54" width="180" height="62" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="675" y="80" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">Host secret</text>
  <text x="675" y="104" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">--secret id=…</text>
  <line x1="769" y1="85" x2="824" y2="85" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#mk6g)"/>
  <text x="796" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">tmpfs</text>
  <rect x="832" y="50" width="248" height="70" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="956" y="79" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Single RUN step</text>
  <text x="956" y="105" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">/run/secrets/dotenv</text>
  <rect x="585" y="136" width="495" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="832" y="164" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Image layer: 0 bytes of secret · build log masks ****</text>
  <text x="832" y="204" text-anchor="middle" font-size="16" fill="#1f6b40">unmounted immediately when that RUN step ends</text>
</svg>`;

/* ── Thin-stroke SVG icons for icards ── */
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791');
const icoGauge  = iconSvg('<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>', '#e08a1e');
const icoFilter = iconSvg('<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>', '#2f7d4f');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#c0392b');
const icoKey    = iconSvg('<circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6"/><path d="M15.5 7.5l3 3L22 7l-3-3"/>', '#b85a2b');
const icoBox    = iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>', '#336791');
const icoClock  = iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#336791');
const icoCpu    = iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 17 — Docker and CI', bai: '17.1' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'A Dockerfile for a<br>Spring Boot app',
    sub: 'Multi-stage builds, layered jars, non-root users,<br>build secrets &amp; Cloud Native Buildpacks.',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
${icards([
  [icoGauge,  'Three builds measured', 'Naive vs fat-jar vs layered — size, rebuild time and push cost on LabFlow.'],
  [icoLayers, 'Layered multi-stage', 'Drop Maven &amp; JDK at runtime; push <b>279 kB</b> per edit instead of 72 MB.'],
  [icoFilter, '.dockerignore &amp; base', `Keep ${c('.env')} and ${c('.git')} out of builds; pick the right JRE image.`],
  [icoShield, 'Non-root &amp; CVE', `Why one ${c('USER')} line with a numeric UID blocks root breakouts.`],
  [icoKey,    'Build secret leaks', `Why ${c('--build-arg')} &amp; ${c('COPY')}+${c('rm')} leak — fixed by secret mounts.`],
  [icoBox,    'Buildpacks option', 'Build a non-root, shell-less, reproducible image with zero Dockerfile.'],
], 3, { fs: 18 })}
${box('Measured on real hardware', 'Every command, layer size and timing in this lesson was run on the <b>LabFlow API</b> (Chapter 18 capstone) with <b>Docker 29.6.2</b> — no guesses, no textbook estimates.', 'lam')}`,
  },

  /* 3 · Everyday picture first */
  {
    t: 'Everyday picture first: ship the cake, not the kitchen',
    body: `
${cakeMetaphor()}
<p style="font-size:22px;margin:0">Sending a cake to a friend? You do not mail the oven, flour sacks, dirty bowls and the bank PIN stuck to the fridge. A Docker image is the <b>delivery box</b>.</p>
${two(
  box('Multi-stage = clean box', 'Bake in one stage (JDK + Maven), then copy <b>only the finished cake</b> into a slim JRE box.', 'lam'),
  box('Layered = box with drawers', 'Plate &amp; candles (<b>libraries</b>) stay cached; on the next commit you ship only a <b>new slice</b> (your code).', 'xanh'),
)}`,
  },

  /* 4 · Version A: code + build timing */
  {
    t: 'Version A: the Dockerfile that “just works”',
    body: `
${df(`# Naive version — common in student projects (built with NO .dockerignore)
FROM maven:3.9-eclipse-temurin-21
WORKDIR /app
COPY . .
RUN mvn -B -q -DskipTests package
CMD ["java", "-jar", "target/labflow-api-1.0.0.jar"]`, { sm: true, hl: [4, 5] })}
${dk(`$ docker build --no-cache -f Dockerfile.1-ngay -t sb-c17-ngay:v1 .
#3 transferring context: 72.32MB 0.4s done
#7 [4/4] RUN mvn -B -q -DskipTests package   DONE 69.3s
⏱ 81.8 s
# edit ONE line in LabflowApplication.java, then rebuild (with cache)
$ docker build -f Dockerfile.1-ngay -t sb-c17-ngay:v2 .
#5 [2/4] WORKDIR /app  CACHED
#7 [4/4] RUN mvn -B -q -DskipTests package   DONE 94.4s  ← COPY . . changed!
⏱ 104.7 s   (Maven re-downloads every dependency from scratch)`, { sm: true, hl: [2, 8, 9] })}
${box('Cache invalidated on every commit', `${c('COPY . .')} sits <b>before</b> ${c('mvn package')}. Changing one Java line invalidates that layer — forcing Maven to re-download the internet (<b>104.7 s</b> for a 1-line fix).`, 'do2')}`,
  },

  /* 5 · What Version A actually ships */
  {
    t: 'What Version A actually ships: 1.34 GB, root & .env',
    body: `
${naiveAnatomy()}
${dk(`$ docker image ls sb-c17-ngay
sb-c17-ngay   v1   1.34GB
sb-c17-ngay   v2   1.34GB
$ docker run --rm sb-c17-ngay:v1 sh -c "id; ls -a; cut -c1-24 .env"
uid=0(root) gid=0(root) groups=0(root)
. .. compose.yaml Dockerfile .dockerignore .env .env.example .git pom.xml src target
LABFLOW_DB_PASSWORD=•••••   (masked here; image prints plain text!)
LABFLOW_JWT_SECRET=•••••`, { sm: true, hl: [2, 5, 7, 8] })}
${box('Secrets inside the image', `The ${c('.env')} file with DB password and JWT signing key is baked into the image — anyone who pulls it can read it. ${c('.gitignore')} protected Git; <b>nothing protected Docker</b>.`, 'do2')}`,
  },

  /* 6 · Version B: fat jar on a JRE */
  {
    t: 'Version B: fat jar on a JRE',
    body: `
${two(
  df(`# Single-stage: build jar on host,
# copy entire fat jar into a JRE image
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY target/labflow-api-1.0.0.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]`, { sm: true, hl: [5] }),
  dk(`$ mvn -q -DskipTests package && docker build …
⏱ 7.3 s (Maven) + 4.7 s (docker build)
$ docker history sb-c17-fat:v2
0B     ENTRYPOINT ["java" "-jar" "app.jar"]
71.9MB COPY target/labflow-api-1.0.0.jar app.jar
$ docker run --rm --entrypoint id sb-c17-fat:v1
uid=0(root) gid=0(root) groups=0(root)`, { sm: true, hl: [5, 7] }),
)}
${fatJarPush()}
${two(
  box('Much better', `No Maven, no JDK, no source code and no ${c('.env')} in the shipped image.`, 'xanh'),
  box('Two problems remain', `One <b>71.9 MB</b> layer changes on every tiny edit — and the process still runs as <b>root</b> (${c('uid=0')}).`, 'do2'),
)}`,
  },

  /* 7 · Version C (1/2): Stage 1 build */
  {
    t: 'Version C (1/2): Stage 1 — build & extract layers',
    body: `
${df(`# syntax=docker/dockerfile:1
# ---- Stage 1: build with JDK + Maven (never enters final image) ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
ENV MAVEN_OPTS="-Xmx1g"
COPY pom.xml .
RUN --mount=type=cache,target=/root/.m2 mvn -B -q dependency:go-offline
COPY src ./src
RUN --mount=type=cache,target=/root/.m2 mvn -B -q -DskipTests package \\
 && java -Djarmode=tools -jar target/labflow-api-1.0.0.jar \\
      extract --layers --launcher --destination /out`, { sm: true, hl: [3, 6, 7, 10, 11] })}
${steps([
  `<b>${c('FROM … AS build')}</b>: gives Maven and the full JDK a temporary workshop — nothing here ships unless explicitly copied.`,
  `<b>${c('COPY pom.xml')} before ${c('COPY src')}</b>: Docker caches top-down; ${c('dependency:go-offline')} stays <b>CACHED</b> until ${c('pom.xml')} changes.`,
  `<b>${c('--mount=type=cache,target=/root/.m2')}</b>: BuildKit keeps Maven’s repository across builds without adding a single byte to the image.`,
])}`,
  },

  /* 8 · Version C (2/2): Stage 2 runtime + real build */
  {
    t: 'Version C (2/2): Stage 2 — layered jar & non-root',
    body: `
${two(
  df(`FROM eclipse-temurin:21-jre
RUN useradd --system --uid 10001 labflow
WORKDIR /app
COPY --from=build /out/dependencies/ ./
COPY --from=build /out/spring-boot-loader/ ./
COPY --from=build /out/snapshot-dependencies/ ./
COPY --from=build /out/application/ ./
USER labflow
EXPOSE 8080
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 \\
  -XX:+ExitOnOutOfMemoryError"
ENTRYPOINT ["java", \\
  "org.springframework.boot.loader.launch.JarLauncher"]`, { sm: true, hl: [2, 4, 5, 6, 7, 8] }),
  dk(`$ docker build -t sb-c17-lop:v2 .  # 1-line edit
#12 dependency:go-offline         CACHED
#14 mvn package && extract        DONE 10.0s
#15..19 deps / loader / snapshots CACHED
#20 COPY /out/application/ ./     DONE (⏱ 13.9 s)
$ docker history sb-c17-lop:v2
279kB   COPY /out/application/ ./   ← ONLY new!
0B      COPY /out/snapshot-dependencies/ ./
618kB   COPY /out/spring-boot-loader/ ./
71.9MB  COPY /out/dependencies/ ./  (reused)
$ docker run --rm --entrypoint id sb-c17-lop:v1
uid=10001(labflow) gid=999(labflow)`, { sm: true, hl: [2, 5, 7, 12] }),
)}
${box('A real surprise from our first run', `Editing only a <b>comment</b> gave <b>0 new layers</b>: identical ${c('.class')} bytecode ⇒ same checksum ⇒ BuildKit reused the cached layer. The fat jar still produced a new <b>71.9 MB</b> zip. <i>Layers are keyed on content, not intent.</i>`, 'lam')}`,
  },

  /* 9 · Visual architecture: Multi-stage + layered jar */
  {
    t: 'How multi-stage + layered jar works',
    body: `
${multiStageLayered()}
${box('Order layers from rarely-changing to frequently-changing', `${c('extract --layers')} follows ${c('BOOT-INF/layers.idx')}. One Java edit rebuilds only the top <b>279 kB</b> layer — every server already has the other <b>72 MB</b>. (Lesson 17.2 measures ${c('MaxRAMPercentage=75')}.)`, 'xanh')}`,
  },

  /* 10 · Three-way measured comparison */
  {
    t: 'Measuring A vs B vs C on LabFlow',
    body: `
${bang(
  ['Metric (LabFlow)', 'A · Naive', 'B · Fat jar', 'C · Multi-stage layered'],
  [
    ['Inside image', 'JDK + Maven + src + .env', 'JRE + fat jar', 'JRE + 4 extracted layers'],
    ['Image size', '<b>1.34 GB</b>', 'JRE + 71.9 MB jar', 'JRE + 72.8 MB (4 layers)'],
    ['1-line rebuild', '<span class="do">104.7 s</span> (re-downloads)', '7.3 s + 4.7 s (host)', '<b>13.9 s</b> (all in Docker)'],
    ['Push per release', '<span class="do">216 MB + 73 MB</span>', '<span class="do">71.9 MB</span>', '<span class="xanh">279 kB</span>'],
    ['Runtime user', '<span class="do">uid=0 (root)</span>', '<span class="do">uid=0 (root)</span>', '<span class="xanh">uid=10001 (labflow)</span>'],
    ['.env / .git inside?', '<span class="do">Yes — leaked!</span>', 'No', '<span class="xanh">No (.dockerignore)</span>'],
  ],
  { crit: true, co: 18, hl: [3, 4] },
)}
${pushBars()}
${box('Compared with Node.js', `Node’s ${c('node_modules')} is already a separate folder. Java outputs one fat jar, so you must <b>extract</b> it into layers to get the same cache win — and pick a JRE + tune JVM memory (17.2).`, 'lam')}`,
  },

  /* 11 · .dockerignore */
  {
    t: '.dockerignore: what never leaves your machine',
    body: `
${dockerignoreFlow()}
${two(
  shCode(`# .dockerignore — never sent to Docker
target/
.git/
.idea/
*.iml
.env
secrets/`, { sm: false }),
  cot(
    box('Without .dockerignore', `Docker sends the entire folder after ${c('.')} as the <b>build context</b>. Version A sent <b>72.32 MB</b> — including ${c('target/')} (69M), ${c('.git/')} (416K) and ${c('.env')}.`, 'do2'),
    box('Rule of thumb', `${c('.gitignore')} protects your <b>repository</b>.<br>${c('.dockerignore')} protects your <b>image</b> — regardless of any future ${c('COPY')} line. <b>You need both.</b>`, 'xanh'),
  ),
  'r46',
)}`,
  },

  /* 12 · Choosing the base image */
  {
    t: 'Choosing the base image',
    body: `
${bang(
  ['Base image', 'What you get', 'When to use'],
  [
    [`${c('maven:3.9-eclipse-temurin-21')} / ${c('21-jdk')}`, 'Compiler, Maven &amp; tools (JDK alone is <b>751 MB</b>)', '<b>Build stage only</b> — never ship it'],
    [c('eclipse-temurin:21-jre'), `Ubuntu + JRE; has shell &amp; ${c('curl')} (healthchecks, 17.2)`, '<span class="xanh">Default choice for LabFlow</span>'],
    [c('…-jre-alpine'), 'Smaller footprint, uses <b>musl</b> instead of <b>glibc</b>', 'Only after testing native libs &amp; DNS on musl'],
    [`<b>Distroless</b> / Buildpacks ${c('tiny')}`, 'No shell, no package manager', `Smallest attack surface; debug via ${c('docker debug')}`],
  ],
  { crit: true, co: 19, hl: [1] },
)}
${two(
  box('Pin by tag (e.g. 21-jre)', 'Pulls security patches on rebuild; let a bot like <b>Dependabot</b> (Lesson 17.3) open PRs for updates.', 'xanh'),
  box('Pin by digest (@sha256:…)', 'Guarantees identical base bytes every time — but security fixes arrive <b>only when you bump</b> the digest.', 'lam'),
)}`,
  },

  /* 13 · Non-root & CVE-2019-5736 */
  {
    t: 'Not root: why one USER line matters (CVE-2019-5736)',
    body: `
${rootVsNonRoot()}
${two(
  box('Real breakout — CVE-2019-5736 (Feb 2019)', `A container is a host process in namespaces, not a VM. Root inside could overwrite the host’s ${c('runc')} binary and get <b>host root</b> on the next ${c('docker exec')}.`, 'do2'),
  box('Always end with numeric UID', `Add ${c('RUN useradd --system --uid 10001 labflow')} and ${c('USER labflow')}. Kubernetes’ ${c('runAsNonRoot')} can only verify <b>numeric UIDs</b>, not usernames alone.`, 'xanh'),
)}
<p class="nho" style="margin:0">Measured on LabFlow: Version A &amp; B ran as <b class="do">uid=0(root)</b> · Version C runs as <b class="xanh">uid=10001(labflow)</b>.</p>`,
  },

  /* 14 · Hacker corner: the secret you "deleted" */
  {
    t: 'Hacker corner: the secret you “deleted”',
    body: `
${two(
  df(`# Looks careful: use .env, then delete it
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY .env /tmp/.env
RUN set -a && . /tmp/.env \\
  && echo "loaded config" && rm /tmp/.env
ARG REGISTRY_TOKEN
RUN echo "pull pkg" \\
  && test -n "$REGISTRY_TOKEN"
COPY target/labflow-api-1.0.0.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]`, { sm: true, hl: [4, 6, 7, 8, 9] }),
  dk(`$ docker run --rm sb-c17-lo ls /tmp/.env
ls: cannot access '/tmp/.env': No such file or directory
$ docker history --no-trunc sb-c17-lo | grep REGISTRY_TOKEN
RUN |1 REGISTRY_TOKEN=tok-demo-••••• /bin/sh -c …
ARG REGISTRY_TOKEN=tok-demo-•••••
$ docker save sb-c17-lo -o lo.tar && tar -xf lo.tar
# inspect each layer tar for tmp/.env:
layer 15a36250306c6388d2…   ← the COPY .env layer!
LABFLOW_DB_PASSWORD=•••••
LABFLOW_JWT_SECRET=•••••
LABFLOW_MANAGER_PASSWORD=•••••`, { sm: true, hl: [2, 4, 5, 8, 9, 10] }),
  'r46',
)}
${two(
  box('Two separate leaks', `<b>1) Layer leak:</b> ${c('COPY .env')} survives ${c('rm')} inside layer ${c('15a36250…')}.<br><b>2) History leak:</b> ${c('ARG')} stays in ${c('docker history')} and CI build logs.`, 'lam'),
  box('RWTH Aachen study (ACM ASIA CCS 2023)', 'Scanned <b>337,171</b> Docker Hub &amp; private images: <b>~8.5% contained secrets</b> (private keys &amp; API tokens) — many still active on live servers.', 'do2'),
)}`,
  },

  /* 15 · Why rm fails & how secret mounts fix it */
  {
    t: 'Why rm does not erase a layer — and the fix',
    body: `
${layerSecretVsMount()}
${vsd(
  `<ul style="font-size:20px;margin:0;padding-left:22px">
    <li>${c('COPY .env')} + ${c('rm')}: ${c('ls')} says gone, but the earlier tar layer still holds the full file forever.</li>
    <li>${c('--build-arg')} / ${c('ARG')}: saved verbatim in ${c('docker history')} and printed in CI logs.</li>
  </ul>`,
  `<ul style="font-size:20px;margin:0;padding-left:22px">
    <li>Use <b>BuildKit secret mounts</b>:<br>${c('RUN --mount=type=secret,…')}</li>
    <li>Mounted into <b>one</b> ${c('RUN')} step as a file or env var — never written to any layer, masked as ${c('****')} in logs.</li>
  </ul>`,
  '✗ Leaks into image or logs',
  '✓ BuildKit secret mounts',
)}`,
  },

  /* 16 · BuildKit secret mounts in action */
  {
    t: 'BuildKit secret mounts in action',
    body: `
${df(`# syntax=docker/dockerfile:1
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN --mount=type=secret,id=dotenv,required=true set -a && . /run/secrets/dotenv && echo "loaded"
RUN --mount=type=secret,id=registry_token,env=REGISTRY_TOKEN test -n "$REGISTRY_TOKEN"
COPY target/labflow-api-1.0.0.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]`, { sm: true, hl: [4, 5] })}
${dk(`$ docker build -f Dockerfile.4-secret --secret id=dotenv,src=.env \\
    --secret id=registry_token,env=REGISTRY_TOKEN -t sb-c17-secret .
#9 RUN --mount=type=secret,… test -n "****"         ← BuildKit masks it in logs
$ docker history --no-trunc sb-c17-secret | grep -c -E "REGISTRY_TOKEN=tok|tok-demo"
0
$ docker run --rm --entrypoint ls sb-c17-secret /run/secrets
ls: cannot access '/run/secrets': No such file or directory`, { sm: true, hl: [3, 5, 7] })}
${box('Already shipped a secret? Rotate it first!', `Deleting the tag is <b>not enough</b> — someone may have pulled it or registries may cache the layer. <b>Rotate the secret</b> (new password/key), then clean up. Runtime secrets belong at ${c('docker run')} time (Lesson 17.2), never in the image.`, 'do2')}`,
  },

  /* 17 · Cloud Native Buildpacks */
  {
    t: 'No Dockerfile at all: Cloud Native Buildpacks',
    body: `
${dk(`$ mvn -DskipTests spring-boot:build-image -Dspring-boot.build-image.imageName=sb-c17-bp:1.0.0
BellSoft Liberica JRE 21.0.13 · paketo-buildpacks/syft 2.44.1 · spring-boot 5.41.0
BUILD SUCCESS   ⏱ 293 s (first build: pulls 1.26 GB builder + downloads JRE)
$ docker image ls sb-c17-bp
sb-c17-bp   1.0.0   639MB   46 years ago
$ docker inspect -f "User={{.Config.User}} Created={{.Created}}" sb-c17-bp:1.0.0
User=1002:1001 Created=1980-01-01T00:00:01Z
$ docker run --rm --entrypoint id sb-c17-bp:1.0.0
exec: "id": executable file not found in $PATH        ← no shell, no tools
$ docker run --rm --memory 1g sb-c17-bp:1.0.0
Calculated JVM Memory: -Xmx400197K -XX:MaxMetaspaceSize=136378K (Total: 1G, Threads: 250)`, { sm: true, hl: [3, 5, 7, 9, 11] })}
${icards([
  [icoClock,  'Reproducible (“46 years ago”)', `Date fixed to ${c('1980-01-01')} so identical inputs yield the same digest.`],
  [icoShield, 'Non-root &amp; shell-less', `Runs as ${c('1002:1001')} with no ${c('id')} or ${c('curl')} — tiny attack surface.`],
  [icoCpu,    'JVM Memory Calculator', `For 1 GB RAM sets ${c('-Xmx400197K')} (≈ 391 MB), reserving metaspace &amp; 250 threads.`],
  [icoLayers, 'Auto-layered + SBOM', `Applies layered jar, adds a ${c('syft')} SBOM; later builds reuse cache volume.`],
], 2, { fs: 17 })}`,
  },

  /* 18 · Dockerfile vs Buildpacks & At work */
  {
    t: 'Dockerfile vs Buildpacks — and PR review at work',
    body: `
${bang(
  ['Criterion', 'Own Dockerfile (Version C)', 'Cloud Native Buildpacks (Paketo)'],
  [
    ['Control', 'Every single line is yours to read and tune', `Configured via ${c('BP_*')} environment variables`],
    ['Base OS updates', `Edit ${c('FROM')} tag and rebuild the app`, '<b>rebase</b> swaps OS layers without rebuilding the app'],
    ['First build &amp; shell', `Fast (<b>13.9 s</b> rebuild); has shell + ${c('curl')}`, '<b>293 s</b> first pull (1.26 GB builder); no shell'],
    ['Security &amp; SBOM', `You add ${c('USER')} &amp; healthcheck tools`, `Non-root (${c('1002:1001')}), shell-less, ${c('syft')} SBOM`],
    ['Best fit', 'Teams that review builds; student &amp; capstone projects', 'Companies building many uniform microservices'],
  ],
  { crit: true, co: 19 },
)}
${two(
  box('At work — Dockerfile PR review', `Flagged in PRs: ${c('COPY . .')} before deps · missing ${c('.dockerignore')} · running as <b>root</b> · secrets via ${c('--build-arg')}.`, 'lam'),
  box('Automated in CI (Lesson 17.3)', 'Production CI adds Dockerfile &amp; image scanners that automatically fail the build on those exact four traps.', 'xanh'),
)}
${box('Same checklist either way', 'Either option works as long as the shipped image is <b>layered</b> (small pushes), <b>non-root</b> (numeric UID), and <b>secret-free</b>.', '')}`,
  },

  /* 19 · Hands-on practice */
  {
    t: 'Practice (30 minutes)',
    body: `
${steps([
  `Build <b>Version A</b> of LabFlow (or your own project) and run ${c('docker run --rm <image> ls -a')}. List everything inside that does not belong in production.`,
  `Add ${c('.dockerignore')} and switch to the <b>multi-stage layered Dockerfile</b>. Edit one string in a controller → measure changed layers &amp; size. Then edit <b>only a comment</b> — predict first, then measure.`,
  `Build an image that copies ${c('secret.txt')} and deletes it in the next ${c('RUN')} step. Recover ${c('secret.txt')} with ${c('docker save')} without running the container.`,
])}
${box('Expected results', `<b>1)</b> ${c('.env')} (real secrets), ${c('.git')}, ${c('target/')}, ${c('src/')}, Maven, JDK, and ${c('uid=0')}.<br><b>2)</b> String edit: <b>1 layer</b> (${c('application/')}, 279 kB). Comment-only edit: <b>0 new layers</b> (identical ${c('.class')} ⇒ BuildKit content cache).<br><b>3)</b> ${c('docker save img -o img.tar && mkdir x && tar -xf img.tar -C x')} → run ${c('tar -tf')} on ${c('x/blobs/sha256/')} → ${c('tar -xOf <layer> secret.txt')} (${c('rm')} only wrote a whiteout).`, 'xanh')}`,
  },

  /* 20 · Check yourself */
  {
    t: 'Check yourself',
    giua: true,
    body: `
${steps([
  `Why does a <b>multi-stage + layered jar</b> build beat a single-stage fat jar for Spring Boot?`,
  `Why do both ${c('COPY')} + ${c('rm')} and ${c('--build-arg')} leak secrets — and what should you use instead?`,
  `Why end every Dockerfile with ${c('USER')} + a <b>numeric UID</b>, and when would you pick <b>Buildpacks</b>?`,
])}
${box('Answers', `<b>1)</b> Drops JDK, Maven and source from the final image, and splits the jar so a 1-line edit ships <b>279 kB</b> instead of <b>71.9 MB</b>.<br><b>2)</b> ${c('COPY')} stays in an immutable tar layer (${c('docker save')}); ${c('ARG')} stays in ${c('docker history')} and CI logs. Use ${c('--mount=type=secret')} for build secrets, and pass runtime secrets at ${c('docker run')}.<br><b>3)</b> Containers share the host kernel (CVE-2019-5736), and Kubernetes ${c('runAsNonRoot')} verifies numeric UIDs. Pick Buildpacks for uniform zero-Dockerfile builds and OS rebasing; pick a Dockerfile for full explicit control.`, 'xanh')}
${box('In an interview', 'Back up your answers with real LabFlow numbers (<b>1.34 GB → 279 kB</b>, <b>uid=10001</b>, <b>CVE-2019-5736</b>) and remember: <i>rotate leaked secrets before deleting tags</i>.', 'lam')}`,
  },

  /* 21 · Summary & Key terms */
  {
    t: 'Summary & key terms',
    body: `
${two(
  `<ul style="font-size:21px">
    <li><b>Naive (A)</b>: 1.34 GB, ${c('root')}, ${c('.env')} &amp; ${c('.git')} inside, <b>104.7 s</b> rebuild</li>
    <li><b>Fat jar (B)</b>: no build tools, but <b>71.9 MB</b> push per edit, still ${c('root')}</li>
    <li><b>Layered (C)</b>: multi-stage + ${c('USER 10001')} + ${c('extract --layers')} ⇒ <b>279 kB</b></li>
    <li><b>Secrets</b>: never ${c('--build-arg')} or ${c('COPY')}+${c('rm')}; use secret mounts &amp; rotate leaks</li>
    <li><b>Buildpacks</b>: no Dockerfile, non-root, shell-less, reproducible, memory calculator</li>
  </ul>`,
  bang(
    ['Term', 'One-line meaning'],
    [
      ['<b>Build context</b>', `Files sent to builder; filtered by ${c('.dockerignore')}`],
      ['<b>Layer</b>', 'Tar diff of one step; cached by content, shared'],
      ['<b>Multi-stage</b>', `Multiple ${c('FROM')}s; only final stage ships`],
      ['<b>Layered jar</b>', `Jar split by ${c('layers.idx')} into 4 folders`],
      ['<b>Cache / Secret mount</b>', 'Build-time only — never enters image'],
      ['<b>Reproducible</b>', 'Same input ⇒ same digest (1980 timestamp)'],
    ],
    { crit: true, co: 17 },
  ),
  'r46',
)}
${box('Next — Lesson 17.2', `Running the container safely: JVM memory limits (${c('MaxRAMPercentage=75')} vs Buildpacks’ memory calculator), healthchecks, and injecting runtime secrets.`, 'lam')}`,
  },
]);
