/**
 * sb-17-5 — Spring Boot · Chapter 17 · Lesson 17.5 "Chapter 17 lab + interview questions" (slide EN).
 * Source: ngu-canh/bai-web.html. Real grading runs from the course build machine (Nov 2026).
 */
import { lamDeck, sql, yml, term, bang, two, three, cot, box, steps, cards, icards, iconSvg, kw, vsd, c, cap } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-17-5',
  code: 'SB 17.5',
  title: 'Chapter 17 lab + interview questions',
  sub: 'From 1/10 starter to 10/10 shippable stack · Docker Hub 2019 · 5 interview questions',
};

/* Slide 3: Everyday analogy — "works on my machine" vs 10-point inspection vs shippable release. */
const inspectionSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs><marker id="arrI" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="10" width="335" height="252" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="177" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Works on my machine</text>
  <rect x="135" y="74" width="84" height="52" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <path d="M135,74 L117,58 M219,74 L237,58 M167,90 L187,110 M187,90 L167,110" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/>
  <text x="32" y="160" font-size="17" fill="#404040">• Maven + JDK inside (448 MB)</text>
  <text x="32" y="192" font-size="17" fill="#404040">• .env baked in · Redis open</text>
  <text x="32" y="224" font-size="17" fill="#404040">• Starts, then crashes (1/10)</text>

  <line x1="348" y1="136" x2="400" y2="136" stroke="#b85a2b" stroke-width="4" marker-end="url(#arrI)"/>

  <rect x="405" y="34" width="300" height="204" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <circle cx="555" cy="92" r="26" fill="#fff" stroke="#e08a1e" stroke-width="3"/>
  <path d="M544,92 L552,100 L568,84" fill="none" stroke="#2f7d4f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="555" y="148" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">10-point grader</text>
  <text x="555" y="180" text-anchor="middle" font-size="17" fill="#555">clean copy · from zero</text>
  <text x="555" y="208" text-anchor="middle" font-size="17" fill="#555">random secrets · auto cleanup</text>

  <line x1="708" y1="136" x2="760" y2="136" stroke="#b85a2b" stroke-width="4" marker-end="url(#arrI)"/>

  <rect x="765" y="10" width="335" height="252" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="932" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Shippable release</text>
  <rect x="890" y="74" width="84" height="52" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <path d="M912,74 L912,64 Q932,55 952,64 L952,74" fill="none" stroke="#2f7d4f" stroke-width="3"/>
  <path d="M919,100 L928,109 L946,91" fill="none" stroke="#2f7d4f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="787" y="160" font-size="17" fill="#404040">• 196 MB JRE · non-root user</text>
  <text x="787" y="192" font-size="17" fill="#404040">• Secret files · 127.0.0.1 only</text>
  <text x="787" y="224" font-size="17" fill="#404040">• Healthy stack · exit 143</text>
</svg>`;

/* Slide 6: Lab contract architecture. */
const contractSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="arrB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arrO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="arrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="256" height="262" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="136" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Host / Grader</text>

  <rect x="24" y="50" width="224" height="68" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="136" y="74" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">secrets/ (random)</text>
  <text x="136" y="100" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">db_password · jwt</text>

  <rect x="24" y="130" width="224" height="58" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="136" y="155" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">127.0.0.1:PORT</text>
  <text x="136" y="178" text-anchor="middle" font-size="16" fill="#555">loopback only</text>

  <rect x="24" y="200" width="224" height="56" rx="9" fill="#fff" stroke="#8a8a8a" stroke-width="2"/>
  <text x="136" y="224" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">.github/workflows/</text>
  <text x="136" y="246" text-anchor="middle" font-size="16" font-weight="800" fill="#245077" font-family="Menlo,monospace">ci.yml</text>

  <rect x="330" y="8" width="772" height="262" rx="14" fill="#f9fcf9" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="716" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Docker Compose private network (db · redis · api)</text>

  <rect x="358" y="64" width="268" height="184" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="492" y="98" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">api (Spring Boot)</text>
  <text x="492" y="130" text-anchor="middle" font-size="16" fill="#555">container port 8080</text>
  <text x="492" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">/actuator/health</text>
  <text x="492" y="192" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">status: UP, db: UP</text>
  <text x="492" y="218" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">redis: UP</text>

  <rect x="748" y="60" width="330" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="913" y="94" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">db (postgres:16)</text>
  <text x="913" y="124" text-anchor="middle" font-size="16" fill="#555">NO host ports · password file</text>

  <rect x="748" y="164" width="330" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="913" y="198" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">redis (redis:7-alpine)</text>
  <text x="913" y="228" text-anchor="middle" font-size="16" fill="#555">NO host ports · internal only</text>

  <line x1="250" y1="84" x2="354" y2="108" stroke="#e08a1e" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#arrO)"/>
  <text x="298" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">files</text>

  <line x1="250" y1="159" x2="354" y2="159" stroke="#336791" stroke-width="3.5" marker-end="url(#arrB)"/>
  <text x="298" y="149" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">HTTP</text>

  <line x1="628" y1="126" x2="744" y2="104" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrG)"/>
  <text x="680" y="99" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">db:5432</text>

  <line x1="628" y1="184" x2="744" y2="204" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrG)"/>
  <text x="680" y="228" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">redis:6379</text>
</svg>`;

/* Slide 7: 5-step grader flow (all labels ≥ 16px). */
const graderFlowSvg = () => {
  const items = [
    ['Clean copy', 'strip target/.env', '#336791'],
    ['Random secrets', 'openssl rand', '#e08a1e'],
    ['Merge override', '!reset / !override', '#c0392b'],
    ['Run 10 checks', 'build, up, stop, CI', '#2f7d4f'],
    ['trap EXIT', 'down -v · rm image', '#b85a2b'],
  ];
  const bw = 194, gap = 34;
  return `<svg viewBox="0 0 1110 122" width="1110" height="122" font-family="Arial">` +
    `<defs><marker id="arrF7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>` +
    items.map(([t, s, m], i) => {
      const x = 2 + i * (bw + gap);
      return `<rect x="${x}" y="13" width="${bw}" height="96" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.5"/>` +
        `<text x="${x + bw / 2}" y="53" text-anchor="middle" font-size="19" font-weight="700" fill="${m}">${t}</text>` +
        `<text x="${x + bw / 2}" y="83" text-anchor="middle" font-size="16" fill="#555">${s}</text>` +
        (i < items.length - 1 ? `<line x1="${x + bw + 2}" y1="61" x2="${x + bw + gap - 4}" y2="61" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrF7)"/>` : '');
    }).join('') + `</svg>`;
};

/* Slide 11: Starter vs reference solution measured bars. */
const compareBarsSvg = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <rect x="735" y="4" width="18" height="18" rx="4" fill="#c0392b"/>
  <text x="761" y="19" font-size="17" font-weight="700" fill="#a52a1d">Starter (1/10)</text>
  <rect x="905" y="4" width="18" height="18" rx="4" fill="#2f7d4f"/>
  <text x="931" y="19" font-size="17" font-weight="700" fill="#1f6b40">Solution (10/10)</text>

  <text x="0" y="56" font-size="19" font-weight="800" fill="#404040">Image content</text>
  <text x="0" y="77" font-size="16" fill="#666">(docker inspect)</text>
  <rect x="195" y="36" width="448" height="22" rx="5" fill="#c0392b"/>
  <text x="655" y="53" font-size="17" font-weight="800" fill="#a52a1d">448 MB (1.34 GB disk)</text>
  <rect x="195" y="62" width="196" height="22" rx="5" fill="#2f7d4f"/>
  <text x="403" y="79" font-size="17" font-weight="800" fill="#1f6b40">196 MB (≤ 300 MB limit)</text>

  <text x="0" y="124" font-size="19" font-weight="800" fill="#404040">Top code layer</text>
  <rect x="195" y="102" width="400" height="22" rx="5" fill="#c0392b"/>
  <text x="607" y="119" font-size="17" font-weight="800" fill="#a52a1d">239 MB (whole app + deps)</text>
  <rect x="195" y="128" width="10" height="22" rx="3" fill="#2f7d4f"/>
  <text x="217" y="145" font-size="17" font-weight="800" fill="#1f6b40">295 kB (~800× smaller · ≤ 5 MB limit)</text>

  <text x="0" y="190" font-size="19" font-weight="800" fill="#404040">Build time</text>
  <rect x="195" y="168" width="340" height="22" rx="5" fill="#c0392b"/>
  <text x="547" y="185" font-size="17" font-weight="800" fill="#a52a1d">68 s</text>
  <rect x="195" y="194" width="22" height="22" rx="4" fill="#2f7d4f"/>
  <text x="229" y="211" font-size="17" font-weight="800" fill="#1f6b40">4 s (layered cache hit)</text>
</svg>`;

/* Slide 14: Docker Hub April 2019 blast-radius chain. */
const breachSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs><marker id="arrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="18" width="234" height="162" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="125" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Docker Hub DB</text>
  <text x="125" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">25 April 2019</text>
  <text x="125" y="118" text-anchor="middle" font-size="17" fill="#555">unauthorized access</text>
  <text x="125" y="146" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">~190,000 accounts</text>

  <line x1="244" y1="99" x2="290" y2="99" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arrR)"/>

  <rect x="294" y="18" width="244" height="162" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="416" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Exposed data</text>
  <text x="416" y="88" text-anchor="middle" font-size="17" fill="#404040">usernames &amp; hashes</text>
  <text x="416" y="118" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">GitHub &amp; Bitbucket</text>
  <text x="416" y="146" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">autobuild tokens</text>

  <line x1="540" y1="99" x2="586" y2="99" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arrR)"/>

  <rect x="590" y="18" width="232" height="162" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="706" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Chained trust</text>
  <text x="706" y="92" text-anchor="middle" font-size="17" fill="#404040">registry holds keys</text>
  <text x="706" y="122" text-anchor="middle" font-size="17" fill="#404040">into source repos</text>
  <text x="706" y="150" text-anchor="middle" font-size="16" fill="#666">(one leak → next hop)</text>

  <line x1="824" y1="99" x2="870" y2="99" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arrR)"/>

  <rect x="874" y="18" width="228" height="162" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="988" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Forced fallout</text>
  <text x="988" y="92" text-anchor="middle" font-size="17" fill="#404040">Docker revoked</text>
  <text x="988" y="122" text-anchor="middle" font-size="17" fill="#404040">tokens → autobuilds</text>
  <text x="988" y="150" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">broke worldwide</text>
</svg>`;

/* Slide 15: Multi-stage Spring Boot Dockerfile diagram (Interview Q1). */
const dockerfileSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs><marker id="arrD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="8" y="8" width="446" height="202" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="231" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Stage 1 · Build (JDK + Maven)</text>
  <rect x="26" y="52" width="410" height="40" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="231" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#333">1. Copy pom.xml · ~/.m2 cache mount</text>
  <rect x="26" y="102" width="410" height="40" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="231" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#333">2. Copy src/ &amp; package Spring Boot JAR</text>
  <rect x="26" y="152" width="410" height="40" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="231" y="178" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">3. Extract JAR into 4 ordered layers</text>

  <line x1="456" y1="112" x2="520" y2="112" stroke="#2f7d4f" stroke-width="4" marker-end="url(#arrD)"/>
  <text x="488" y="98" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">COPY</text>

  <rect x="526" y="8" width="576" height="202" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="814" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Stage 2 · Runtime (JRE only · non-root)</text>
  <rect x="544" y="52" width="296" height="40" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="692" y="78" text-anchor="middle" font-size="16" fill="#333">dependencies (rarely changes)</text>
  <rect x="544" y="102" width="296" height="40" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="692" y="128" text-anchor="middle" font-size="16" fill="#333">loader + snapshot-deps</text>
  <rect x="544" y="152" width="296" height="40" rx="7" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="692" y="178" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">application (279 kB on edit)</text>

  <rect x="854" y="52" width="232" height="140" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="970" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Runtime hardening</text>
  <text x="870" y="110" font-size="16" fill="#404040">• Numeric non-root UID</text>
  <text x="870" y="140" font-size="16" fill="#404040">• Exec ENTRYPOINT</text>
  <text x="870" y="170" font-size="16" fill="#404040">• MaxRAMPercentage</text>
</svg>`;

/* Slide 16: Interview Q3 (OOM Exit 137) + Q4 (CI measured speedup). */
const oomAndCiSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <rect x="6" y="6" width="532" height="220" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="272" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Q3 · Container memory &amp; exit 137</text>

  <rect x="26" y="68" width="296" height="140" rx="8" fill="#fff" stroke="#404040" stroke-width="2"/>
  <line x1="20" y1="68" x2="328" y2="68" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="174" y="59" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Container RAM limit</text>
  <rect x="36" y="76" width="276" height="48" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="174" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Non-heap (Metaspace, threads)</text>
  <rect x="36" y="130" width="276" height="70" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="174" y="162" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">JVM Heap</text>
  <text x="174" y="186" text-anchor="middle" font-size="16" fill="#555">leave headroom above!</text>

  <rect x="338" y="68" width="184" height="140" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="430" y="98" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Heap + Non-heap</text>
  <text x="430" y="124" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">&gt; RAM limit</text>
  <text x="430" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Kernel OOM kill</text>
  <text x="430" y="186" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">SIGKILL (137)</text>

  <rect x="568" y="6" width="536" height="220" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Q4 · CI speedup (measured in 17.3)</text>

  <text x="590" y="66" font-size="16" font-weight="700" fill="#404040">Baseline (no cache)</text>
  <rect x="590" y="73" width="380" height="22" rx="5" fill="#c0392b"/>
  <text x="980" y="90" font-size="17" font-weight="800" fill="#a52a1d">133.5 s</text>

  <text x="590" y="120" font-size="16" font-weight="700" fill="#404040">+ POM-keyed Maven cache</text>
  <rect x="590" y="127" width="196" height="22" rx="5" fill="#e08a1e"/>
  <text x="796" y="144" font-size="17" font-weight="800" fill="#b85a2b">68.8 s (−48%)</text>

  <text x="590" y="174" font-size="16" font-weight="700" fill="#404040">+ Thread dump → fix 30 s hang</text>
  <rect x="590" y="181" width="124" height="22" rx="5" fill="#2f7d4f"/>
  <text x="724" y="198" font-size="17" font-weight="800" fill="#1f6b40">43.3 s (−68% total)</text>
</svg>`;

/* Slide 17: 4-step teammate onboarding flow (all labels ≥ 16px). */
const onboardFlowSvg = () => {
  const items = [
    ['git clone', 'clean repository', '#336791'],
    ['Create 2 files', 'secrets/*.txt', '#e08a1e'],
    ['compose up -d --wait', 'single command', '#2f7d4f'],
    ['Healthy (~23 s)', 'API on 127.0.0.1', '#b85a2b'],
  ];
  const bw = 244, gap = 44;
  return `<svg viewBox="0 0 1110 120" width="1110" height="120" font-family="Arial">` +
    `<defs><marker id="arrF17" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>` +
    items.map(([t, s, m], i) => {
      const x = 1 + i * (bw + gap);
      return `<rect x="${x}" y="12" width="${bw}" height="96" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.5"/>` +
        `<text x="${x + bw / 2}" y="52" text-anchor="middle" font-size="19" font-weight="700" fill="${m}">${t}</text>` +
        `<text x="${x + bw / 2}" y="82" text-anchor="middle" font-size="16" fill="#555">${s}</text>` +
        (i < items.length - 1 ? `<line x1="${x + bw + 2}" y1="60" x2="${x + bw + gap - 4}" y2="60" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrF17)"/>` : '');
    }).join('') + `</svg>`;
};

/* Clean stroke icons for icards. */
const icBox = iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>', '#336791');
const icPulse = iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', '#2f7d4f');
const icLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#e08a1e');
const icTerm = iconSvg('<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>', '#b85a2b');
const icLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791');
const icSearch = iconSvg('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', '#e08a1e');
const icPower = iconSvg('<path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 17 — Docker and CI', bai: '17.5' }, [
  { cover: true, t: 'Chapter 17 lab<br>+ interview questions', sub: 'Making a LabFlow repo truly shippable —<br>from 1/10 starter to 10/10, plus 5 real interview questions.' },

  { t: 'What you will build and prove', body: `
<p style="margin:0;font-size:23px">Your team’s LabFlow repo "works on my machine". Turn it into a shippable release that passes <b>10 automated checks</b> — then master the <b>5 chapter interview questions</b>.</p>
${icards([
  [icBox, 'Clean image (4 pts)', 'Multi-stage JRE build, layered jar (top layer ≤ 5 MB), non-root USER, zero junk or secrets inside.'],
  [icPulse, 'Healthy stack (2 pts)', 'One command boots DB, Redis &amp; API from zero; /actuator/health reports UP for all components.'],
  [icLock, 'Locked network &amp; secrets (2 pts)', 'DB &amp; Redis stay private; API binds only 127.0.0.1; secrets come from files, never docker inspect.'],
  [icTerm, 'Graceful stop &amp; CI (2 pts)', 'docker stop exits 143 in under 10 s; CI passes actionlint, pins 40-char SHAs, sets permissions.'],
], 2, { fs: 19 })}
${box('Pace & scoring', 'Expected time: <b>2–3 hours</b> · Starter scores <b>1/10</b> · Reference solution scores <b>10/10</b> (plus a teammate PR review).', 'lam')}` },

  { t: 'Everyday example first: garage build vs roadworthy', body: `
${inspectionSvg()}
<p style="margin:0;font-size:23px">A car that starts in your garage still fails road inspection if it has no brakes and an open trunk. Software that runs on one laptop faces the exact same gap before production.</p>
${two(
  box('What the starter does', `Tutorial Dockerfile, passwords in ${c('.env')}, Redis published "so I can look at it", and a 5-minute CI file.`, 'do2'),
  box('What the grader proves', 'A clean copy, started from zero with random secrets, passes every check a senior reviewer would run.', 'xanh'),
)}` },

  { t: 'The starting point (1/2): Dockerfile & CI', body: two(
    cot(
      '<div class="tcap" style="font-size:18px">Dockerfile (starter)</div>',
      sql(`FROM maven:3.9-eclipse-temurin-21
WORKDIR /app
COPY . .
RUN mvn -B -q -DskipTests package
EXPOSE 8080
CMD java -jar target/labflow-api-1.0.0.jar`, { lang: 'bash', sm: true, hl: [1, 3, 6] }),
      box('4 image & runtime flaws', `<ul style="margin:4px 0 0;font-size:19px">
<li><b>Maven + JDK</b> remain in the final image (448 MB)</li>
<li>${c('COPY . .')} pulls ${c('.env')}, ${c('.git')} &amp; ${c('secrets/')}</li>
<li>No ${c('USER')} → container runs as <b>root</b></li>
<li>Shell-form ${c('CMD')} → shell is PID 1, ignores ${c('SIGTERM')}</li></ul>`, 'do2'),
    ),
    cot(
      '<div class="tcap" style="font-size:18px">.github/workflows/ci.yml (starter)</div>',
      yml(`name: ci
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "21"
      - run: mvn verify`, { sm: true, hl: [7, 8] }),
      box('2 CI security flaws', `No top-level ${c('permissions:')} block · Actions use mutable ${c('@v4')} tags instead of 40-char commit SHAs.`, 'do2'),
    ),
  ) },

  { t: 'The starting point (2/2): compose.yaml', body: `
${two(
  cot(
    '<div class="tcap" style="font-size:18px">compose.yaml — db &amp; redis</div>',
    yml(`services:
  db:
    image: postgres:16
    environment:
      POSTGRES_DB: labflow
      POSTGRES_USER: labflow
      POSTGRES_PASSWORD: \${DB_PASSWORD}
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"`, { sm: true, hl: [7, 10, 11] }),
  ),
  cot(
    '<div class="tcap" style="font-size:18px">compose.yaml — api</div>',
    yml(`  api:
    build: .
    depends_on: [db, redis]
    environment:
      LABFLOW_DB_PASSWORD: \${DB_PASSWORD}
      LABFLOW_JWT_SECRET: \${JWT_SECRET}
      LABFLOW_REDIS_HOST: redis
      SPRING_PROFILES_ACTIVE: dev
    ports:
      - "\${LABFLOW_PORT:-8080}:8080"`, { sm: true, hl: [3, 5, 6, 10] }),
  ),
)}
${box('4 red flags in this compose file', `<ul style="margin:4px 0 0;font-size:20px">
<li><b>Secrets in env vars</b> → leaked in plain text via ${c('docker inspect')}</li>
<li><b>Redis 6379:6379</b> &amp; <b>API port</b> bind to ${c('0.0.0.0')} — reachable from outside the host</li>
<li>${c('depends_on: [db, redis]')} waits only for container start, never readiness; zero healthchecks</li>
<li>No DB URL by service name → API tries ${c('localhost:5432')} and dies seconds after startup</li></ul>`, 'do2')}` },

  { t: 'The lab contract: what the grader expects', body: `
${contractSvg()}
${two(
  `<ul style="font-size:20px">
<li><b>Project root</b>: ${c('Dockerfile')}, ${c('compose.yaml')} (${c('db')}, ${c('redis')}, ${c('api')}), ${c('.github/workflows/ci.yml')}</li>
<li><b>Secrets</b>: read from ${c('secrets/db_password.txt')} &amp; ${c('secrets/jwt_secret.txt')} — ignore ${c('.env')} (created only for the starter)</li>
</ul>`,
  box('What you may change', `You may edit anything else — including LabFlow Java code, ${c('application.properties')}, and ${c('.dockerignore')}.`, 'xanh'),
)}` },

  { t: 'How the grader (cham.sh) runs safely', body: `
${graderFlowSvg()}
${two(
  cot(
    '<div class="tcap" style="font-size:18px">Compose override generated per grading run</div>',
    yml(`services:
  db:
    ports: !reset []
  redis:
    ports: !reset []
  api:
    ports: !override ["127.0.0.1:$PORT:8080"]`, { sm: true, hl: [3, 5, 7] }),
    `<p style="margin:0;font-size:18px">${kw('!reset', 'removes ports')} &nbsp; ${kw('!override', 'replaces ports')}</p>`,
  ),
  cot(
    box('Why the override exists', `Version 1 of this grader really opened the starter’s Redis on <b>0.0.0.0:6379</b> on the build machine for a few seconds. <b>Graders deserve the same care as production.</b>`, 'do2'),
    box('How Item 7 still tests your ports', `Inspects your <b>original</b> ${c('compose.yaml')} statically via<br>${c('docker compose config --format json')} — zero live ports exposed.`, 'lam'),
  ),
)}` },

  { t: 'Real run: the starter scores 1/10', body: `
${term(`$ bash cham.sh ./labflow-starter
Mục 1: ĐẠT   — docker compose build api: xong sau 68 s
Mục 2: TRƯỢT — image 448 MB; lớp có nội dung trên cùng: 239MB
Mục 3: TRƯỢT — USER của image: 'trống = root'
Mục 4: TRƯỢT — tệp .env/.git/secrets trong image: 4; bí mật trong lịch sử image: 0
Mục 5: TRƯỢT — up -d --wait: xong sau 1 s; api: không có healthcheck
Mục 6: TRƯỢT — health (tổng,db,redis) = không gọi được
Mục 7: TRƯỢT — cổng db/redis mở ra máy chủ: 0.0.0.0:6379; api gắn vào: 0.0.0.0
Mục 8: TRƯỢT — giá trị bí mật trong docker inspect của api: 2
Mục 9: TRƯỢT — docker stop: 0.0 s, exit 1
Mục 10: TRƯỢT — actionlint exit 0; action chưa ghim SHA: 2; permissions đầu tệp: 0
Điểm: 1/10`, { sm: true, title: 'cham.sh · real run on ./labflow-starter', hl: [2, 6, 8, 9, 12] })}
${cap('Real run on the course build machine (Nov 2026). Labels: Mục = Item · ĐẠT = PASS · TRƯỢT = FAIL · Điểm = Score.')}
${two(
  box('The deceptive Item 5 trap', `${c('up --wait')} "succeeded" in <b>1 s</b> because without healthchecks compose only waits for container start — the API crashed seconds later trying ${c('localhost:5432')}.`, 'do2'),
  box('Item 1 proves very little', `Building an image is the easy part. Every real production check — size, user, secrets, health, network, shutdown, CI — failed.`, 'lam'),
)}` },

  { t: 'The 10-point rubric & teammate review', body: `
${bang(
  ['Area', 'What is verified', 'Items', 'Points'],
  [
    ['Image', 'Builds cleanly, ≤ 300 MB &amp; top layer ≤ 5 MB, non-root USER, zero junk or secrets', '1–4', '4'],
    ['Stack &amp; health', 'One-command boot from zero (≤ 240 s), api healthy, /actuator/health = UP,UP,UP', '5–6', '2'],
    ['Network &amp; secrets', 'No host ports on db/redis, API on 127.0.0.1 only, zero secrets in docker inspect', '7–8', '2'],
    ['Shutdown', 'Graceful stop &lt; 10 s with exit 143 (Java is PID 1, receives SIGTERM)', '9', '1'],
    ['CI workflow', 'Clean actionlint, every action pinned to 40-char SHA, top-level permissions', '10', '1'],
    ['Teammate review', 'README "run in one command", secrets documented not committed, clear PR notes', '—', 'pass/fail'],
  ],
  { crit: true, co: 20, hl: [5] },
)}
${box('Automated + human review', 'The script checks objective runtime &amp; security guarantees on a clean copy; a teammate verifies onboarding docs and PR clarity before merge.', 'lam')}` },

  { t: 'Your 5-step roadmap to 10/10', body: `
${steps([
  `<b>Image (items 1–4 · Lesson 17.1)</b> — multi-stage build, layered jar, JRE base, numeric ${c('USER')}, ${c('.dockerignore')} (include ${c('secrets/')}).`,
  `<b>Config &amp; secrets (items 6, 8 · 17.2 &amp; 17.4)</b> — DB URL by service name, secret files via ${c('configtree')} + ${c('POSTGRES_PASSWORD_FILE')}, show health components.`,
  `<b>Startup &amp; shutdown (items 5, 9 · 17.2 &amp; 17.4)</b> — healthchecks on all 3 services, ${c('depends_on')} with ${c('service_healthy')}, exec-form ${c('ENTRYPOINT')}.`,
  `<b>Network (item 7 · Lesson 17.4)</b> — publish nothing except API on ${c('127.0.0.1:${LABFLOW_PORT:-8080}:8080')}.`,
  `<b>CI (item 10 · Lesson 17.3)</b> — top-level ${c('permissions:')}, every action pinned to a 40-char SHA, clean ${c('actionlint')}.`,
])}
${box('Check every commit SHA yourself', `Resolve each 40-character SHA directly with ${c('git ls-remote')} — never copy hashes from anywhere you have not verified.`, 'xanh')}` },

  { t: 'Starter vs reference solution: what changed', body: `
${compareBarsSvg()}
${vsd(
  `<ul style="margin:0;font-size:19px">
<li>Runs as <b>root</b>; 4 junk/secret files baked inside</li>
<li>2 plain-text secrets in ${c('docker inspect')}</li>
<li>Redis on ${c('0.0.0.0:6379')} · API on ${c('0.0.0.0')}</li>
<li>${c('docker stop')}: exit <b>1</b> (already dead) · 2 unpinned actions</li></ul>`,
  `<ul style="margin:0;font-size:19px">
<li>Runs as ${c('USER labflow')}; <b>0</b> junk/secrets in image</li>
<li><b>0</b> secrets in ${c('docker inspect')} (mounted files)</li>
<li>DB &amp; Redis private · API only on ${c('127.0.0.1')}</li>
<li>${c('docker stop')}: <b>0.5 s</b>, exit <b>143</b> · 40-char SHAs + ${c('permissions')}</li></ul>`,
  '✗ Starter (1/10)',
  '✓ Reference solution (10/10)',
)}` },

  { t: 'Real run: the reference solution scores 10/10', body: `
${term(`$ bash cham.sh ./labflow-giai
Mục 1: ĐẠT   — docker compose build api: xong sau 4 s
Mục 2: ĐẠT   — image 196 MB; lớp có nội dung trên cùng: 295kB
Mục 3: ĐẠT   — USER của image: 'labflow'
Mục 4: ĐẠT   — tệp .env/.git/secrets trong image: 0; bí mật trong lịch sử image: 0
Mục 5: ĐẠT   — up -d --wait: xong sau 20 s; api: healthy
Mục 6: ĐẠT   — health (tổng,db,redis) = UP,UP,UP
Mục 7: ĐẠT   — cổng db/redis mở ra máy chủ: không có; api gắn vào: 127.0.0.1
Mục 8: ĐẠT   — giá trị bí mật trong docker inspect của api: 0
Mục 9: ĐẠT   — docker stop: 0.5 s, exit 143
Mục 10: ĐẠT   — actionlint exit 0; action chưa ghim SHA: 0; permissions đầu tệp: 1
Điểm: 10/10`, { sm: true, title: 'cham.sh · real run on ./labflow-giai', hl: [3, 6, 10, 12] })}
${box('Assembled solely from Chapter 17 lessons', `Dockerfile &amp; ${c('.dockerignore')} (+ ${c('secrets/')}) from <b>17.1</b> · Compose from <b>17.4</b> (API port ${c('127.0.0.1:${LABFLOW_PORT:-8080}:8080')}, no fixed ${c('image:')}) · CI from <b>17.3</b> · Only one LabFlow property added: ${c('spring.data.redis.timeout=500ms')}.`, 'xanh')}
<p class="nho" style="margin:0">Note: ${c('docker image inspect')} measures image content (448 MB starter); ${c('docker image ls')} counts disk usage (1.34 GB in Lesson 17.1).</p>` },

  { t: 'Stuck on one check? Quick debug guide', body: `
${icards([
  [icLayers, 'Item 2 fails (size / top layer)', 'Check you did not copy Maven or the full JDK into the final runtime stage, and verify layered jar extraction order.'],
  [icSearch, 'Item 4 fails (junk / secrets in image)', 'Run docker create + docker export | tar -t to list every file baked inside, then block .env, .git, secrets/ in .dockerignore.'],
  [icPulse, 'Item 5 fails (up --wait / unhealthy)', 'Check docker compose ps and API container logs. Verify healthchecks, depends_on: service_healthy, and DB host = db.'],
  [icPower, 'Item 9 exits 137 (10 s timeout)', 'PID 1 is a shell swallowing SIGTERM so Docker sends SIGKILL. Switch shell-form CMD to exec-form ENTRYPOINT ["java", …].'],
], 2, { fs: 19 })}
${box('Fix in order, re-grade in under a minute', `Once base layers are cached, re-running ${c('bash cham.sh ./your-repo')} takes under a minute and shows every item flipping from FAIL to PASS.`, 'lam')}` },

  { t: 'Hacker corner: Docker Hub breach (April 2019)', body: `
${breachSvg()}
<p style="margin:0;font-size:21px">Every integration you wire together — <b>registry, code host, CI, cloud</b> — holds a credential to the next. Protect each link as if the neighbor could be breached tomorrow.</p>
${three(
  box('1. Narrow token scope', `Grant ${c('packages: write')} <b>only</b> in the image job — never at top level.`, 'xanh'),
  box('2. Short-lived tokens', `Prefer ${c('GITHUB_TOKEN')} and cloud <b>OIDC</b> over static Personal Access Tokens.`, 'lam'),
  box('3. Fast rotation', 'Know how to revoke and rotate every pipeline credential in <b>minutes</b>.', ''),
)}` },

  { t: 'Interview Q1 & Q2: Dockerfile & multi-env config', body: `
${dockerfileSvg()}
${two(
  box('Q1: "Walk me through your Dockerfile"', `Build stage (JDK + Maven, resolve deps first, ${c('~/.m2')} cache, extract layers) → JRE runtime stage (layers rare → frequent, non-root numeric UID, exec ${c('ENTRYPOINT')}, ${c('MaxRAMPercentage')}). Measured: 1-line edit = <b>279 kB</b> layer.`, 'lam'),
  box('Q2: "How does config differ: dev, CI, prod?"', `<b>Same image</b> everywhere · values from env or mounted files · relaxed binding · explicit profile · secrets never in image or repo · <b>one database per environment</b>.`, 'xanh'),
)}` },

  { t: 'Interview Q3 & Q4: exit 137 OOM & CI speed', body: `
${oomAndCiSvg()}
${two(
  box('Q3: "Restarts every few hours with exit 137"', `Kernel OOM kill: compare heap settings against the container limit, leave <b>non-heap headroom</b>, enable ${c('ExitOnOutOfMemoryError')}, and measure real memory usage.`, 'do2'),
  box('Q4: "What does CI do, and how is it faster?"', `Walk through the 17.3 pipeline: POM-keyed cache (<b>133.5 s → 68.8 s</b>) and a thread dump that removed 30 s lost at shutdown (<b>→ 43.3 s</b>). Always highlight that you <b>measured</b>.`, 'xanh'),
)}` },

  { t: 'Interview Q5 & key terms', body: `
${box('Q5: "How would a new teammate run the whole system?"', `Clone the repo, create two secret files, and run ${c('docker compose up -d --wait')}: PostgreSQL, Redis, and the API become healthy in <b>~23 s</b>; only the API is published, on ${c('127.0.0.1')}.`, 'xanh')}
${onboardFlowSvg()}
<div class="tcap" style="font-size:18px;margin:0">Key terms</div>
${cards([
  ['Grader / acceptance script', 'An automated check that runs the system the way a user or senior reviewer would.'],
  ['Compose override file', 'A second YAML merged over the first; <b>!reset</b> removes a value, <b>!override</b> replaces it.'],
  ['Token scope', 'What a credential is allowed to do; the narrower the scope, the less a leak costs.'],
], 3)}` },

  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>Why did ${c('docker compose up -d --wait')} finish in <b>1 s</b> on the starter even though the API crashed immediately?</li>
<li>Why does ${c('cham.sh')} merge an override file with ${c('!reset []')}, and how does it still check Item 7?</li>
<li>Exit code <b>137</b> appears in Item 9 (${c('docker stop')}) and Interview Q3 (periodic restarts) — what causes each?</li>
</ol>
${box('Answers', `1) Without healthchecks, ${c('--wait')} only waits for container start; the API died trying ${c('localhost:5432')}. 2) To avoid exposing the starter’s Redis on ${c('0.0.0.0:6379')} during grading; Item 7 reads the original ${c('compose.yaml')} via ${c('docker compose config')}. 3) On stop: shell PID 1 ignored ${c('SIGTERM')}, so Docker sent ${c('SIGKILL')} after 10 s. During runtime: kernel OOM-killed the container for exceeding its RAM limit.`, 'xanh')}` },

  { t: 'Summary', giua: true, body: `
<ul>
<li>Starter "works on my machine": <b>1/10</b> — 448 MB content (1.34 GB disk), 239 MB code layer, root, ${c('.env')} inside, Redis on ${c('0.0.0.0')}, secrets in ${c('docker inspect')}, unpinned CI actions.</li>
<li>Reference solution (from 17.1–17.4): <b>10/10</b> in under a minute (196 MB, 295 kB top layer, ${c('labflow')} user, 0.5 s exit 143).</li>
<li>Make graders as safe as production: never open host ports, always clean up containers and volumes.</li>
<li>Docker Hub (Apr 2019): narrow token scopes, prefer short-lived tokens (${c('GITHUB_TOKEN')}, OIDC), rotate fast.</li>
<li>Interviews: explain the <b>why</b> and quote real measured numbers (<b>279 kB</b>, <b>133.5 s → 43.3 s</b>, <b>~23 s</b>).</li>
</ul>
${box('Sources', 'Docker, "Docker Hub incident" notice (26 April 2019) · All grading runs: course build machine (November 2026).', 'lam')}` },
]);
