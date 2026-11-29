/**
 * sb-00-1 — Spring Boot · Section 0 · Lesson 0.1 "Installing the JDK and creating a project with Spring Initializr".
 * Source: ngu-canh/bai-web.html (all outputs measured on Java 21.0.12.1 Temurin, Apache Maven 3.10.1, Spring Boot 4.1.2, PostgreSQL 16).
 */
import { lamDeck, sql, term, tbl, bang, two, box, cards, icards, iconSvg, steps, vsd, flow, hub, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-00-1',
  code: 'SB 0.1',
  title: 'Installing the JDK & Spring Initializr',
  sub: 'Java 21 LTS · Maven Wrapper · executable fat jar · Docker PostgreSQL',
};

/* SVG 1 (Slide 3): Everyday analogy — assembling by hand vs starter kit + portable crate. */
const starterKitSvg = () => `<svg viewBox="0 0 1110 276" width="1110" height="276" font-family="Arial">
  <defs><marker id="skArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker></defs>
  <!-- Left: by hand -->
  <rect x="6" y="8" width="486" height="260" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="249" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">By hand (raw parts)</text>
  <rect x="28" y="64" width="210" height="64" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="133" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Download 44 JARs</text>
  <text x="133" y="114" text-anchor="middle" font-size="16" fill="#777">manual versions</text>
  <rect x="260" y="64" width="210" height="64" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="365" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Install Tomcat</text>
  <text x="365" y="114" text-anchor="middle" font-size="16" fill="#777">configure server</text>
  <rect x="28" y="144" width="210" height="64" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="133" y="172" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Write XML wiring</text>
  <text x="133" y="194" text-anchor="middle" font-size="16" fill="#777">folders &amp; boilerplate</text>
  <rect x="260" y="144" width="210" height="64" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="365" y="172" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Hope it matches</text>
  <text x="365" y="194" text-anchor="middle" font-size="16" fill="#777">“works on my PC”</text>
  <text x="249" y="246" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Hours of setup before line 1 of code</text>
  <!-- Center arrow -->
  <line x1="504" y1="142" x2="582" y2="142" stroke="#e08a1e" stroke-width="5" marker-end="url(#skArr)"/>
  <text x="546" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Boot</text>
  <!-- Right: starter kit -->
  <rect x="598" y="8" width="506" height="260" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="851" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Starter kit + portable crate</text>
  <!-- Suitcase handle & body -->
  <rect x="806" y="54" width="90" height="16" rx="6" fill="none" stroke="#336791" stroke-width="3"/>
  <rect x="628" y="70" width="446" height="142" rx="12" fill="#fff" stroke="#336791" stroke-width="3"/>
  <rect x="646" y="84" width="198" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="745" y="108" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">JDK 21 LTS</text>
  <text x="745" y="128" text-anchor="middle" font-size="16" fill="#555">the workshop</text>
  <rect x="858" y="84" width="198" height="52" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="957" y="108" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Initializr</text>
  <text x="957" y="128" text-anchor="middle" font-size="16" fill="#555">ready blueprint</text>
  <rect x="646" y="148" width="198" height="52" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="745" y="172" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">mvnw</text>
  <text x="745" y="192" text-anchor="middle" font-size="16" fill="#555">pinned Maven</text>
  <rect x="858" y="148" width="198" height="52" rx="8" fill="#fff3c4" stroke="#b85a2b" stroke-width="2"/>
  <text x="957" y="172" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Fat JAR</text>
  <text x="957" y="192" text-anchor="middle" font-size="16" fill="#555">all 44 libs inside</text>
  <text x="851" y="246" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">One java -jar → starts in 2.37 seconds</text>
</svg>`;

/* SVG 2 (Slide 4): Java LTS timeline + JDK vs JRE nested box. */
const javaLtsSvg = () => `<svg viewBox="0 0 1110 282" width="1110" height="282" font-family="Arial">
  <text x="20" y="18" font-size="17" font-weight="700" fill="#666">New release every 6 months — companies standardize on LTS (Long-Term Support)</text>
  <line x1="60" y1="84" x2="1044" y2="84" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>
  <path d="M1040,74 L1062,84 L1040,94 z" fill="#bfbfbf"/>
  <!-- Java 17 -->
  <circle cx="200" cy="84" r="14" fill="#fff" stroke="#336791" stroke-width="5"/>
  <text x="200" y="58" text-anchor="middle" font-size="19" font-weight="800" fill="#336791">Java 17 LTS (2021)</text>
  <text x="200" y="120" text-anchor="middle" font-size="17" fill="#555">Spring Boot 4 minimum</text>
  <!-- Java 21 (highlighted) -->
  <rect x="385" y="38" width="340" height="96" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="555" cy="84" r="15" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="555" y="61" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Java 21 LTS (2023) ★</text>
  <text x="555" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">This course · Virtual threads</text>
  <!-- Java 25 -->
  <circle cx="910" cy="84" r="14" fill="#fff" stroke="#e08a1e" stroke-width="5"/>
  <text x="910" y="58" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Java 25 LTS (2025)</text>
  <text x="910" y="120" text-anchor="middle" font-size="17" fill="#555">Works identically here</text>
  <!-- JDK vs JRE nested diagram -->
  <rect x="20" y="154" width="1070" height="122" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="44" y="190" font-size="22" font-weight="800" fill="#245077">JDK (Java Development Kit)</text>
  <text x="44" y="220" font-size="18" fill="#404040">Compiles &amp; runs: javac, jar, javadoc</text>
  <text x="44" y="250" font-size="17" fill="#555">Install on your dev machine &amp; CI</text>
  <rect x="520" y="168" width="546" height="94" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="544" y="202" font-size="20" font-weight="800" fill="#b85a2b">JRE (Runtime + JVM)</text>
  <text x="544" y="234" font-size="18" fill="#404040">Runs compiled .jar — all a prod server needs</text>
</svg>`;

/* SVG 3 (Slide 6): Windows JAVA_HOME vs PATH visual. */
const windowsPathSvg = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs><marker id="wpArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <!-- JAVA_HOME panel -->
  <rect x="6" y="6" width="538" height="144" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="26" y="34" font-size="18" font-weight="800" fill="#245077">JAVA_HOME — point to JDK root, NOT bin</text>
  <rect x="26" y="50" width="224" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="138" y="78" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">C:\\...\\jdk-21\\</text>
  <text x="138" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ JAVA_HOME here</text>
  <line x1="256" y1="72" x2="294" y2="72" stroke="#404040" stroke-width="3" marker-end="url(#wpArr)"/>
  <rect x="302" y="50" width="220" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="412" y="78" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">bin\\java.exe</text>
  <text x="412" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">✗ NOT JAVA_HOME</text>
  <!-- PATH panel -->
  <rect x="564" y="6" width="540" height="144" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="584" y="34" font-size="18" font-weight="800" fill="#b85a2b">PATH — Windows runs the FIRST match</text>
  <rect x="584" y="48" width="500" height="38" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="600" y="73" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">1. %JAVA_HOME%\\bin  ← Temurin 21 wins ✓</text>
  <rect x="584" y="96" width="500" height="38" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="600" y="121" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">2. C:\\Program Files\\Java\\jre1.8\\bin (remove)</text>
</svg>`;

/* SVG 4 (Slide 11): Inside the 22.6 MB executable (fat) JAR. */
const fatJarSvg = () => `<svg viewBox="0 0 1110 312" width="1110" height="312" font-family="Arial">
  <defs><marker id="jarArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Fat JAR cutaway -->
  <rect x="10" y="8" width="608" height="296" rx="16" fill="#fffaf5" stroke="#b85a2b" stroke-width="3.5"/>
  <rect x="10" y="8" width="608" height="44" rx="14" fill="#b85a2b"/>
  <text x="314" y="37" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="Menlo,monospace">labflow-0.0.1-SNAPSHOT.jar (22.6 MB)</text>
  <!-- Layer 1: Your code -->
  <rect x="30" y="64" width="568" height="38" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="48" y="89" font-size="18" font-weight="800" fill="#1f6b40">Your code</text>
  <text x="582" y="89" text-anchor="end" font-size="16" fill="#555">LabflowApplication.class (tiny)</text>
  <!-- Layer 2: Tomcat -->
  <rect x="30" y="110" width="568" height="40" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="48" y="136" font-size="18" font-weight="800" fill="#b85a2b">Embedded Tomcat</text>
  <text x="582" y="136" text-anchor="end" font-size="16" fill="#555">HTTP server listening on port 8080</text>
  <!-- Layer 3: Spring + Jackson -->
  <rect x="30" y="158" width="568" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="48" y="184" font-size="18" font-weight="800" fill="#245077">Spring + Jackson</text>
  <text x="582" y="184" text-anchor="end" font-size="16" fill="#555">Boot auto-config · Web MVC · JSON</text>
  <!-- Layer 4: HikariCP -->
  <rect x="30" y="206" width="568" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="48" y="232" font-size="18" font-weight="800" fill="#245077">HikariCP</text>
  <text x="582" y="232" text-anchor="end" font-size="16" fill="#555">JDBC database connection pool</text>
  <!-- Layer 5: PostgreSQL Driver -->
  <rect x="30" y="254" width="568" height="38" rx="8" fill="#f4eef9" stroke="#6c4696" stroke-width="2"/>
  <text x="48" y="279" font-size="18" font-weight="800" fill="#5a3580">PostgreSQL Driver + …</text>
  <text x="582" y="279" text-anchor="end" font-size="16" fill="#555">44 bundled libraries in total</text>
  <!-- Arrow to Server -->
  <line x1="628" y1="156" x2="726" y2="156" stroke="#b85a2b" stroke-width="4" marker-end="url(#jarArr)"/>
  <text x="678" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">copy 1 file</text>
  <!-- Server box -->
  <rect x="738" y="40" width="362" height="232" rx="16" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="919" y="82" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Any Server / Docker</text>
  <rect x="760" y="102" width="318" height="44" rx="8" fill="#1e1e1e"/>
  <text x="919" y="130" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#7ee787">$ java -jar labflow.jar</text>
  <text x="919" y="182" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Needs ONLY a JRE</text>
  <text x="919" y="212" text-anchor="middle" font-size="17" fill="#555">No external Tomcat install</text>
  <text x="919" y="240" text-anchor="middle" font-size="17" fill="#555">Same 44 libs on every machine</text>
</svg>`;

/* SVG 5 (Slide 16): IDE Run Configuration vs CLI / CI source of truth. */
const ideVsCliSvg = () => `<svg viewBox="0 0 1110 118" width="1110" height="118" font-family="Arial">
  <defs><marker id="cliArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <!-- Left: IDE Run -->
  <rect x="4" y="4" width="496" height="110" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="252" y="30" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">IntelliJ ▶ Run</text>
  <rect x="20" y="42" width="234" height="34" rx="7" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="137" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">Project Structure → SDK</text>
  <rect x="266" y="42" width="218" height="34" rx="7" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="375" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">Run Config env vars</text>
  <text x="252" y="100" text-anchor="middle" font-size="16" fill="#7a2c24">Can silently differ from your shell PATH &amp; prod</text>
  <!-- Center divider: ≠ -->
  <line x1="504" y1="59" x2="531" y2="59" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 4"/>
  <line x1="579" y1="59" x2="606" y2="59" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 4"/>
  <circle cx="555" cy="59" r="22" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="68" text-anchor="middle" font-size="26" font-weight="800" fill="#b85a2b">≠</text>
  <!-- Right: CLI / CI -->
  <rect x="610" y="4" width="496" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="858" y="30" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Terminal / CI — Source of truth</text>
  <rect x="626" y="42" width="210" height="34" rx="7" fill="#1e1e1e"/>
  <text x="731" y="64" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#7ee787">./mvnw package</text>
  <line x1="840" y1="59" x2="872" y2="59" stroke="#2f7d4f" stroke-width="3" marker-end="url(#cliArr)"/>
  <rect x="878" y="42" width="210" height="34" rx="7" fill="#1e1e1e"/>
  <text x="983" y="64" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#7ee787">java -jar …</text>
  <text x="858" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Exact same PATH, JDK &amp; jar that prod servers run</text>
</svg>`;

/* SVG 6 (Slide 17): HikariCP timeout & self-healing incident timeline. */
const hikariSvg = () => {
  const stages = [
    ['t = 0 s', 'DB stops', 'docker stop labflow-pg', 'App stays alive', '#e08a1e', '#fff7ef'],
    ['t = 0 → 30 s', 'HikariCP retries', 'Validates closed conns', 'Waits 30 s timeout', '#c0392b', '#fdf0ee'],
    ['t = 30.04 s', 'HTTP 500 JSON', 'CannotGetJdbc', 'ConnectionException', '#c0392b', '#fdf0ee'],
    ['DB starts again', 'HTTP 200 · 15 ms', 'Pool heals itself', 'No app restart!', '#2f7d4f', '#f1f9f4'],
  ];
  const bw = 248, gap = 36;
  let s = `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">` +
    `<defs><marker id="hkArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  stages.forEach(([badge, title, l1, l2, stroke, fill], i) => {
    const x = 4 + i * (bw + gap);
    s += `<rect x="${x}" y="10" width="${bw}" height="156" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>`;
    s += `<rect x="${x + 14}" y="22" width="${bw - 28}" height="28" rx="6" fill="${stroke}"/>`;
    s += `<text x="${x + bw / 2}" y="42" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${badge}</text>`;
    s += `<text x="${x + bw / 2}" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="${stroke}">${title}</text>`;
    s += `<text x="${x + bw / 2}" y="116" text-anchor="middle" font-size="16" fill="#404040">${l1}</text>`;
    s += `<text x="${x + bw / 2}" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#555">${l2}</text>`;
    if (i < stages.length - 1) {
      s += `<line x1="${x + bw + 4}" y1="88" x2="${x + bw + gap - 5}" y2="88" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#hkArr)"/>`;
    }
  });
  return s + '</svg>';
};

/* Thin-stroke icons (24×24) for icards. */
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791');
const icoBox = iconSvg('<path d="M12 2L3 7l9 5 9-5-9-5z"/><path d="M3 7v10l9 5 9-5V7"/><path d="M12 12v10"/>', '#b85a2b');
const icoCode = iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', '#336791');
const icoStar = iconSvg('<polygon points="12 2 15 9 22 9.5 16.5 14 18.2 21 12 17.3 5.8 21 7.5 14 2 9.5 9 9 12 2"/>', '#e08a1e');
const icoTerm = iconSvg('<rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="7 9 11 12 7 15"/><line x1="13" y1="15" x2="17" y2="15"/>', '#2f7d4f');
const icoCoffee = iconSvg('<path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/>', '#b85a2b');
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#2f7d4f');
const icoWarn = iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Section 0 — Why Spring Boot', bai: '0.1' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Installing the JDK &<br>Spring Initializr',
    sub: 'Java 21 LTS · Maven Wrapper · executable fat jar ·<br>Docker PostgreSQL — from zero to a running app.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: flow([
      { t: 'JDK 21', s: 'Temurin LTS', mau: '#336791' },
      { t: 'Initializr', s: 'start.spring.io', mau: '#e08a1e' },
      { t: 'mvnw package', s: '22.6 MB fat jar', mau: '#2f7d4f' },
      { t: 'Docker PG', s: 'postgres:16', mau: '#336791' },
      { t: 'Boot & Debug', s: '2 errors + pool', mau: '#b85a2b' },
    ], { h: 108, fs: 21 }) +
      steps([
        'Install <b>Java 21 LTS (Temurin)</b> and avoid the classic <code class="i">PATH</code> / <code class="i">JAVA_HOME</code> traps',
        'Generate <b>LabFlow</b> with <b>Spring Initializr</b> and package it via the <b>Maven Wrapper</b> (<code class="i">./mvnw</code>)',
        'Run <b>PostgreSQL 16</b> in Docker, wire <code class="i">application.properties</code>, and verify the first boot',
        'Diagnose the <b>2 classic startup errors</b> (DataSource, port 8080) and watch <b>HikariCP self-heal</b>',
      ]) +
      box('Real-output promise', 'Every command, file size, timing, and error message in this deck was produced on the real course machine.', 'lam'),
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: a starter kit, not raw timber',
    body: starterKitSvg() +
      `<p style="font-size:22px;margin:0">Like buying a <b>pre-packed modular kit</b> instead of chopping timber and forging screws, Spring Boot gives you a ready skeleton and ships every library inside one portable jar.</p>` +
      two(
        box('Spring Initializr + mvnw', 'Generates the standard layout and pins the exact Maven version for your entire team.', 'lam'),
        box('Executable fat jar', 'Bundles Tomcat and all <b>44 libraries</b> so any server with a JRE runs your app in one command.', 'xanh'),
      ),
  },

  /* 4. Which Java? JDK 21 LTS from Temurin */
  {
    t: 'Which Java? JDK 21 LTS from Eclipse Temurin',
    body: javaLtsSvg() + two(
      box('Why Eclipse Temurin?', '“Java” is a specification built by several vendors. Use free, production-grade <b>Eclipse Temurin</b> (Adoptium) — never an old Oracle JRE from a 2015 tutorial.', 'xanh'),
      box('Why Java 21 LTS?', 'Spring Boot 4 requires at least Java 17. Java 21 is what most companies are moving to and unlocks <b>virtual threads</b> (Chapter 2). Java 25 works identically.', 'lam'),
    ),
  },

  /* 5. Installing JDK 21 & verifying java -version */
  {
    t: 'Installing JDK 21 & verifying java -version',
    body: sql(`# Windows (PowerShell, with winget)
winget install EclipseAdoptium.Temurin.21.JDK
# macOS (Homebrew)
brew install --cask temurin@21
# Linux / WSL / macOS — SDKMAN manages multiple JDKs side by side
curl -s "https://get.sdkman.io" | bash
sdk install java 21.0.12.1-tem`, { lang: 'bash', sm: true }) +
      term(`$ java -version
openjdk version "21.0.12.1" 2026-08-18 LTS
OpenJDK Runtime Environment Temurin-21.0.12.1+1 (build 21.0.12.1+1-LTS)
OpenJDK 64-Bit Server VM Temurin-21.0.12.1+1 (build 21.0.12.1+1-LTS, mixed mode, sharing)`, { sm: true, hl: [2] }) +
      box('Verify before moving on', 'Always check <code class="i">java -version</code> in a fresh terminal and confirm both <b>21.0.x</b> and <b>Temurin</b> appear.', 'xanh'),
  },

  /* 6. Two classic Windows traps */
  {
    t: 'Two classic Windows traps: PATH & JAVA_HOME',
    body: vsd(
      `<ul style="font-size:20px;margin:0;padding-left:22px;gap:8px">
        <li><code class="i">java -version</code> prints <b>1.8</b> — an older Java sits <b>earlier</b> in <code class="i">PATH</code>.</li>
        <li>Maven prints <b>“JAVA_HOME is not defined correctly”</b> — <code class="i">JAVA_HOME</code> points to <code class="i">…\\bin</code> or you kept the old terminal open.</li>
      </ul>`,
      `<ul style="font-size:20px;margin:0;padding-left:22px;gap:8px">
        <li>Remove the old Java, or move Temurin’s <code class="i">bin</code> folder <b>above</b> it in <code class="i">PATH</code>.</li>
        <li>Point <code class="i">JAVA_HOME</code> to the JDK folder <b>containing</b> <code class="i">bin</code>, then open a <b>new</b> terminal.</li>
      </ul>`,
      '✗ Two classic Windows mistakes',
      '✓ Clean setup',
    ) + windowsPathSvg(),
  },

  /* 7. Build tools: Maven vs Gradle */
  {
    t: 'Build tools: Maven vs Gradle',
    body: flow([
      { t: '1. Dependencies', s: 'downloads jars', mau: '#336791' },
      { t: '2. Compile', s: 'runs javac', mau: '#e08a1e' },
      { t: '3. Test', s: 'runs JUnit suite', mau: '#2f7d4f' },
      { t: '4. Package', s: 'builds the .jar', mau: '#b85a2b' },
    ], { h: 118, fs: 21 }) +
      bang(
        ['Criterion', 'Maven (this course)', 'Gradle'],
        [
          ['Config file', `One ${c('pom.xml')} in XML`, 'Groovy / Kotlin build scripts'],
          ['Strengths', 'Easier to read for beginners; predictable', 'Faster incremental builds on huge repos'],
          ['Where you meet it', 'Vietnamese enterprises & outsourcing', 'Standard on Android & large teams'],
        ],
        { crit: true, co: 20 },
      ) +
      box('Why Maven here?', 'Everything lives in one readable XML file. If your team uses Gradle, <b>every concept maps one to one</b>.', 'lam'),
  },

  /* 8. Spring Initializr */
  {
    t: 'Spring Initializr: generating LabFlow',
    body: `<table class="t" style="font-size:19px">
      <tr><th style="width:190px">Setting</th><th>Choice</th><th style="width:190px">Setting</th><th>Choice</th></tr>
      <tr><td style="background:#eef4fa;color:#245077;font-weight:700">Project / Lang</td><td>Maven · Java</td><td style="background:#eef4fa;color:#245077;font-weight:700">Group / Artifact</td><td>${c('com.cuongthai')} · ${c('labflow')}</td></tr>
      <tr><td style="background:#eef4fa;color:#245077;font-weight:700">Spring Boot</td><td><b>4.1.2</b></td><td style="background:#eef4fa;color:#245077;font-weight:700">Packaging / Java</td><td>Jar · <b>Java 21</b></td></tr>
      <tr><td style="background:#eef4fa;color:#245077;font-weight:700">Dependencies (3)</td><td colspan="3"><b>Spring Web</b> · <b>JDBC API</b> · <b>PostgreSQL Driver</b></td></tr>
    </table>` +
      sql(`curl -s https://start.spring.io/starter.zip \\
  -d type=maven-project -d language=java -d bootVersion=4.1.2 -d javaVersion=21 \\
  -d groupId=com.cuongthai -d artifactId=labflow -d name=labflow \\
  -d packageName=com.cuongthai.labflow -d dependencies=web,jdbc,postgresql \\
  -o labflow.zip -w '%{http_code} %{size_download}\\n'
unzip -q labflow.zip
find . -type f -not -name '*.zip' | sort`, { lang: 'bash', sm: true }) +
      box('Web UI or HTTP API — exact same zip', 'Nobody writes a Spring Boot skeleton by hand. Click <b>GENERATE</b> at <b>start.spring.io</b> or run <code class="i">curl</code> → returns <code class="i" style="white-space:nowrap">200 15028</code> bytes.', 'xanh'),
  },

  /* 9. Inside the generated project skeleton */
  {
    t: 'Inside the generated project skeleton',
    body: `<div style="zoom:0.93">${term(`200 15028
./.gitattributes
./.gitignore
./.mvn/wrapper/maven-wrapper.properties
./HELP.md
./mvnw
./mvnw.cmd
./pom.xml
./src/main/java/com/cuongthai/labflow/LabflowApplication.java
./src/main/resources/application.properties
./src/test/java/com/cuongthai/labflow/LabflowApplicationTests.java`, { sm: true, hl: [8, 9, 10] })}</div>` +
      cards([
        [c('pom.xml'), 'Boot 4.1.2 parent, Java 21, and 3 starters (lesson 0.2).'],
        [c('mvnw / .mvn/'), '<b>Maven Wrapper</b>: downloads pinned Maven; need only JDK.'],
        [c('LabflowApplication'), 'Class with <code class="i">main()</code> — the entry point.'],
        [c('application.properties'), 'Config: <code class="i">spring.application.name=labflow</code>.'],
        [c('…ApplicationTests'), 'Boots the whole app to test context (Ch 11).'],
        [c('.gitignore'), 'Ignores <code class="i">target/</code> &amp; IDE files. Commit the rest.'],
      ], 3),
  },

  /* 10. Building with Maven Wrapper */
  {
    t: 'Building with Maven Wrapper (./mvnw)',
    body: term(`$ ./mvnw -v
Apache Maven 3.10.1 (3afd8084b5629f80b97750906a719879ed4cd283)
Maven home: /tmp/.m2/wrapper/dists/apache-maven-3.10.1/987df3ef
Java version: 21.0.12.1, vendor: Eclipse Adoptium, runtime: /opt/java/openjdk

$ ./mvnw package -DskipTests
…
[INFO] BUILD SUCCESS
[INFO] Total time:  2.169 s
$ ls -la target/*.jar
-rw-r--r--. 1 dev dev 22651493 Nov 17 22:35 target/labflow-0.0.1-SNAPSHOT.jar`, { sm: true, hl: [2, 8, 11] }) +
      icards([
        [icoLock, 'Why commit the Maven Wrapper?', 'Everyone — including CI — builds with the exact pinned <b>Maven 3.10.1</b> without installing Maven. Reproducible builds on day one.'],
        [icoBox, '22.6 MB with zero code of yours?', '<code class="i">target/labflow-0.0.1-SNAPSHOT.jar</code> is an <b>executable (fat) jar</b>: built in <b>2.169 s</b>, ready to run anywhere with one <code class="i">java -jar</code>.'],
      ], 2, { fs: 19 }),
  },

  /* 11. Inside the 22.6 MB executable (fat) JAR */
  {
    t: 'Inside the 22.6 MB executable (fat) JAR',
    body: fatJarSvg() + two(
      box('What you gain', '<b>“Runs anywhere”</b>: copy one jar to any machine or container and run <code class="i">java -jar</code> — no server setup beyond a JRE.', 'xanh'),
      box('What you pay', '<b>22.6 MB</b> per jar even before your first line of code, because all <b>44 libraries</b> travel inside the archive.', ''),
    ),
  },

  /* 12. First run: Error #1 (DataSource) */
  {
    t: 'First run: meeting Error #1 (DataSource)',
    body: term(`$ java -jar target/labflow-0.0.1-SNAPSHOT.jar
 :: Spring Boot ::                (v4.1.2)
… Starting LabflowApplication v0.0.1-SNAPSHOT using Java 21.0.12.1 with PID 15
… Tomcat initialized with port 8080 (http)
… WARN … Exception encountered during context initialization … BeanCreationException …
***************************
APPLICATION FAILED TO START
***************************
Description:
Failed to configure a DataSource: 'url' attribute is not specified and no embedded…
Reason: Failed to determine a suitable driver class
Action:
  If you want an embedded database (H2, HSQL or Derby), please put it on the classpath.
  If you have database settings to be loaded from a particular profile you may need to activate it…`, { sm: true, hl: [7, 10, 11] }) +
      two(
        box('Why it failed', 'You added the <b>JDBC starter</b>, so Boot tried to create a <code class="i">DataSource</code> (HikariCP pool) — without knowing <i>where</i> the DB is.', 'do2'),
        box('How to read Boot errors', 'Skip the wall of stack trace. Read <b>Description → Reason → Action</b> at the bottom: Boot tells you the exact fix.', 'lam'),
      ),
  },

  /* 13. Start PostgreSQL in Docker & create the lab table */
  {
    t: 'Start PostgreSQL in Docker & create the lab table',
    body: sql(`docker run -d --name labflow-pg -e POSTGRES_PASSWORD=sb -e POSTGRES_DB=labflow -p 5432:5432 postgres:16
docker exec -it labflow-pg psql -U postgres -d labflow`, { lang: 'bash', sm: true }) +
      two(
        sql(`CREATE TABLE lab (
  id       serial PRIMARY KEY,
  name     text    NOT NULL,
  building text    NOT NULL,
  capacity integer NOT NULL
);
INSERT INTO lab (name, building, capacity) VALUES
  ('Lab AI',   'Alpha', 30),
  ('Lab IoT',  'Beta',  24),
  ('Lab Mạng', 'Alpha', 36);`, { lang: 'pgsql', sm: true }),
        tbl(['id', 'name', 'building', 'capacity'], [
          ['1', 'Lab AI', 'Alpha', '30'],
          ['2', 'Lab IoT', 'Beta', '24'],
          ['3', 'Lab Mạng', 'Alpha', '36'],
        ], { cap: 'Seeded rows in labflow (postgres:16)' }),
        'r64',
      ) +
      box('Clean & repeatable DB', 'One Docker command starts <b>postgres:16</b> with zero local install clutter. If host port 5432 is busy, publish another host port and match it in your JDBC URL.', 'lam'),
  },

  /* 14. Wiring application.properties & first boot */
  {
    t: 'Wiring application.properties & first boot',
    body: sql(`# src/main/resources/application.properties
spring.application.name=labflow
spring.datasource.url=jdbc:postgresql://localhost:5432/labflow
spring.datasource.username=postgres
spring.datasource.password=sb`, { lang: 'properties', sm: true }) +
      term(`$ java -jar target/labflow-0.0.1-SNAPSHOT.jar
… Tomcat started on port 8080 (http) with context path '/'
… Started LabflowApplication in 2.37 seconds (process running for 2.88)

$ curl -s -i localhost:8080/
HTTP/1.1 404
{"timestamp":"2026-11-17T15:45:59.997Z","status":404,"error":"Not Found","path":"/"}`, { sm: true, hl: [2, 3, 6] }) +
      two(
        box('Why 404 is good news', 'Boot connected to PostgreSQL and started Tomcat in <b>2.37 s</b>. No endpoint exists yet — and even 404 returns clean <b>JSON</b>.', 'xanh'),
        box('Exposing /labs (with Lesson 0.8)', 'Copy <code class="i">LabController</code> into <code class="i">com/cuongthai/labflow/lab/</code>, rebuild, then <code class="i" style="white-space:nowrap">curl localhost:8080/labs</code> returns the 3 labs.', 'lam'),
      ),
  },

  /* 15. Error #2: Port 8080 already in use */
  {
    t: 'Error #2 everyone meets: Port 8080 in use',
    body: term(`$ java -jar target/labflow-0.0.1-SNAPSHOT.jar      # 2nd instance while 1st is alive
***************************
APPLICATION FAILED TO START
***************************

Description:
Web server failed to start. Port 8080 was already in use.

Action:
Identify and stop the process that's listening on port 8080 or configure this
application to listen on another port.
$ echo $?
1`, { sm: true, hl: [7, 13] }) +
      two(
        box('How it happens', 'You started the app from <b>IntelliJ</b>, forgot it was running, and launched <code class="i">java -jar</code> in a terminal. Exit code <code class="i">1</code> confirms startup failure.', 'do2'),
        box('Two instant fixes', '1) Stop the first instance (red ■ in IntelliJ or <code class="i">Ctrl+C</code>).<br>2) Pass <code class="i" style="white-space:nowrap">--server.port=8081</code> to <code class="i" style="white-space:nowrap">java -jar</code> (explained in 0.2).', 'xanh'),
      ),
  },

  /* 16. IDE setup & trap */
  {
    t: 'IDE setup & the “works in IntelliJ” trap',
    body: icards([
      [icoCode, 'IntelliJ Community', '<b>Free</b> and enough for this whole course. <i>File → Open</i> folder with <code class="i">pom.xml</code>, wait for indexing, click ▶ next to <code class="i">main</code>.'],
      [icoStar, 'IntelliJ Ultimate', 'Free for students with a university email. Adds Spring-specific views like a <b>bean graph</b> — nice, not required.'],
      [icoTerm, 'VS Code', 'Also works with <i>Extension Pack for Java</i> + <i>Spring Boot Extension Pack</i>.'],
    ], 3, { fs: 18 }) +
      vsd(
        `<p style="font-size:20px;margin:0"><b>“It works in IntelliJ, fails in terminal!”</b></p><p style="font-size:19px;margin:8px 0 0">IntelliJ can pick a <b>different JDK</b> (<i>Project Structure → SDK</i>) than your <code class="i">PATH</code>, and inject <b>env vars</b> from its Run Configuration.</p>`,
        `<p style="font-size:20px;margin:0"><b>Trust the CLI build as source of truth</b></p><p style="font-size:19px;margin:8px 0 0">When the two disagree, run <code class="i">./mvnw package</code> + <code class="i">java -jar</code> — that is <b>exactly</b> what CI and production servers execute.</p>`,
        '✗ Classic IDE trap',
        '✓ Production habit',
      ) + ideVsCliSvg(),
  },

  /* 17. Break it! HikariCP timeout & self-healing */
  {
    t: 'Break it! When PostgreSQL stops — HikariCP heals',
    body: hikariSvg() +
      term(`$ curl -s -o r.json -w "%{http_code} %{time_total}s\\n" localhost:8080/labs
500 30.043567s
$ cat r.json
{"timestamp":"2026-11-17T15:48:41.461Z","status":500,"error":"Internal Server Error","path":"/labs"}`, { sm: true, hl: [2] }) +
      box('Why 30 seconds, then 15 ms?', 'HikariCP warns <code class="i">Failed to validate connection</code>, retries for its default <b>30 s</b> <code class="i">connectionTimeout</code>, then throws <code class="i">CannotGetJdbcConnectionException</code> → 500. Start Docker again and the next request returns <b>200 in 15 ms</b> — zero app restart.', 'xanh'),
  },

  /* 18. Six key terms at a glance (hub SVG) */
  {
    t: 'Six key terms at a glance',
    giua: true,
    body: hub(['LabFlow', 'Boot 4'], [
      { t: 'Temurin', s: 'Free OpenJDK (Adoptium)', mau: '#b85a2b' },
      { t: 'Build tool', s: 'Maven/Gradle: deps, build, jar', mau: '#336791' },
      { t: 'Maven Wrapper', s: 'mvnw: pinned Maven, zero install', mau: '#2f7d4f' },
      { t: 'Spring Initializr', s: 'start.spring.io project skeleton', mau: '#e08a1e' },
      { t: 'Executable (fat) jar', s: 'Your code + 44 libs in java -jar', mau: '#336791' },
      { t: 'DataSource', s: 'HikariCP DB connection pool', mau: '#2f7d4f' },
    ], { w: 1110, h: 470, bw: 310, bh: 82, fs: 20 }),
  },

  /* 19. Hands-on practice */
  {
    t: 'Hands-on practice (15 minutes)',
    to: true,
    giua: true,
    body: steps([
      'Generate <b>labflow</b> at <code class="i">start.spring.io</code> (UI or <code class="i">curl</code>), run <code class="i">./mvnw package -DskipTests</code>, and trigger the <b>DataSource</b> error',
      'Start PostgreSQL in Docker, create &amp; seed <code class="i">lab</code>, add the 3 <code class="i">spring.datasource.*</code> properties, and see <b>Started LabflowApplication</b>',
      'Add <code class="i">LabController</code> from lesson 0.8, rebuild, and call <code class="i">/labs</code> and <code class="i">/labs?building=Alpha</code>',
      'Break it: run <code class="i">docker stop labflow-pg</code>, call <code class="i">/labs</code> (500 in ~30 s), then restart Docker (200 in ~15 ms)',
    ]) + box('Done when', 'You have seen <b>both startup errors</b>, the JSON list of <b>3 labs</b>, and can explain the step-4 timeout and recovery in one sentence.', 'xanh'),
  },

  /* 20. Interview check */
  {
    t: 'Interview check: 3 questions',
    to: true,
    giua: true,
    body: `<ol>
      <li>What is the difference between <b>JDK</b> and <b>JRE</b>, and which LTS do you use?</li>
      <li>Why commit the <b>Maven Wrapper</b> (<code class="i">mvnw</code>) to Git?</li>
      <li>Your Spring Boot app fails with <code class="i">Failed to configure a DataSource</code>. What do you check?</li>
    </ol>` +
      box('Model answers', '<b>1)</b> JRE runs, JDK compiles &amp; runs; Java 21 LTS (Temurin) — baseline for virtual threads.<br><b>2)</b> Everyone + CI builds with the exact same Maven version without installing it (reproducible builds).<br><b>3)</b> <code class="i">spring.datasource.*</code> properties (or active profile), JDBC driver on classpath, and DB reachability.', 'xanh'),
  },

  /* 21. Summary & next lesson */
  {
    t: 'Summary & next lesson',
    giua: true,
    body: icards([
      [icoCoffee, 'JDK 21 LTS (Temurin)', 'Install Temurin 21, verify with <code class="i">java -version</code>, and fix <code class="i">PATH</code> / <code class="i">JAVA_HOME</code> if an old Java shows up.'],
      [icoBox, 'Initializr + mvnw + fat jar', 'Generate at <code class="i">start.spring.io</code>, build with <code class="i">./mvnw</code>, and run anywhere with <code class="i">java -jar</code> (44 bundled libs).'],
      [icoWarn, 'Two startup errors decoded', '<b>DataSource</b> error = JDBC starter with no DB config. <b>Port 8080</b> = stop the first copy or pass <code class="i" style="white-space:nowrap">--server.port</code>.'],
      [icoDb, 'Resilient runtime & CLI truth', 'HikariCP waits 30 s when DB stops and self-heals on restart. Trust <code class="i">./mvnw</code> + <code class="i">java -jar</code> over IDE quirks.'],
    ], 2, { fs: 19 }) +
      box('Next & further reading', '<b>Lesson 0.2</b>: reading <code class="i">pom.xml</code> line by line and why <code class="i">--server.port</code> works · Resources: <b>adoptium.net</b> · <b>docs.spring.io/spring-boot/installing.html</b>', 'lam'),
  },
]);
