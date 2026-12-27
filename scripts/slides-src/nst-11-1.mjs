/**
 * nst-11-1 — NestJS · Chapter 11 · Lesson 11.1 "A production Dockerfile for Nest: multi-stage, non-root, small image".
 * Source: ngu-canh/bai-web.html (lab-booking: Nest 12 ESM + Prisma 7). Every size, build time and docker stop result is from real runs.
 */
import { lamDeck, sql, term, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_nst-chung.mjs';

const docker = (src, o = {}) => sql(src, { lang: 'dockerfile', ...o });
const ignore = (src, o = {}) => sql(src, { lang: 'bash', ...o });

export const deck = {
  key: 'nst-11-1',
  code: 'NEST 11.1',
  title: 'A production Dockerfile for Nest + Prisma',
  sub: 'Multi-stage, non-root, small image & PID 1',
};

/* Slide 3: Everyday analogy — ship the finished table, not the furniture workshop. */
const workshopSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="m-w" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/>
    </marker>
  </defs>
  <!-- Left bulky crate -->
  <rect x="14" y="10" width="474" height="276" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="251" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Naive: ships the whole workshop</text>
  <rect x="34" y="60" width="206" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="137" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#7a2c24">Saw · tsc &amp; Nest CLI</text>
  <rect x="262" y="60" width="206" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="365" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#7a2c24">Glue · Prisma CLI</text>
  <!-- Wooden table buried inside -->
  <rect x="181" y="122" width="140" height="14" rx="4" fill="#b85a2b"/>
  <rect x="195" y="136" width="12" height="36" rx="2" fill="#8f431d"/>
  <rect x="295" y="136" width="12" height="36" rx="2" fill="#8f431d"/>
  <rect x="195" y="136" width="112" height="9" fill="#d97b38"/>
  <rect x="34" y="186" width="206" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="137" y="214" text-anchor="middle" font-size="16" font-weight="700" fill="#7a2c24">Offcuts · raw src/*.ts</text>
  <rect x="262" y="186" width="206" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="365" y="214" text-anchor="middle" font-size="16" font-weight="700" fill="#7a2c24">Tools · 546 packages</text>
  <text x="251" y="264" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">2.75 GB on disk · 715 MB pulled</text>

  <!-- Center arrow -->
  <line x1="500" y1="148" x2="604" y2="148" stroke="#e08a1e" stroke-width="5" marker-end="url(#m-w)"/>
  <text x="554" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">multi-stage</text>
  <text x="554" y="176" text-anchor="middle" font-size="16" fill="#666">copy output</text>

  <!-- Right sleek box -->
  <rect x="622" y="34" width="474" height="228" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="859" y="68" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Multi-stage: ships only the table</text>
  <!-- Finished wooden table -->
  <rect x="769" y="94" width="180" height="16" rx="5" fill="#b85a2b"/>
  <rect x="787" y="110" width="14" height="50" rx="3" fill="#8f431d"/>
  <rect x="917" y="110" width="14" height="50" rx="3" fill="#8f431d"/>
  <rect x="787" y="110" width="144" height="11" fill="#e08a1e"/>
  <rect x="676" y="178" width="366" height="36" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="859" y="202" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">dist/ · prod node_modules · package.json</text>
  <text x="859" y="244" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">484 MB on disk · 106 MB pulled</text>
</svg>`;

/* Slide 5: Four stages + migrate DAG (crossing-free layout). */
const stagesDag = () => `<svg viewBox="0 0 1110 314" width="1110" height="314" font-family="Arial">
  <defs>
    <marker id="m-dag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="m-dag-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>

  <!-- Stage 1: deps -->
  <rect x="12" y="44" width="276" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="150" y="74" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1. deps</text>
  <text x="150" y="102" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">node:22-alpine</text>
  <text x="150" y="128" text-anchor="middle" font-size="16" fill="#555">package*.json → npm ci (all)</text>

  <!-- Stage 3: prod-deps -->
  <rect x="12" y="196" width="276" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="150" y="226" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">3. prod-deps</text>
  <text x="150" y="254" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">node:22-alpine</text>
  <text x="150" y="280" text-anchor="middle" font-size="16" fill="#555">--omit=dev --omit=optional</text>

  <!-- Target: migrate (separate) -->
  <rect x="372" y="8" width="298" height="86" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="521" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">migrate (separate target)</text>
  <text x="521" y="61" text-anchor="middle" font-size="16" fill="#555">FROM deps · USER node</text>
  <text x="521" y="83" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">prisma migrate deploy</text>

  <!-- Stage 2: build -->
  <rect x="372" y="114" width="298" height="86" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="521" y="142" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. build (FROM deps)</text>
  <text x="521" y="167" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">prisma generate &amp;&amp; build</text>
  <text x="521" y="189" text-anchor="middle" font-size="16" fill="#555">compiles src/ + generated → dist/</text>

  <!-- Left behind callout -->
  <rect x="762" y="8" width="336" height="86" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="930" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Left behind (never shipped)</text>
  <text x="930" y="70" text-anchor="middle" font-size="16" fill="#666">tsc · Nest CLI · Prisma CLI · src/</text>

  <!-- Stage 4: runtime -->
  <rect x="762" y="114" width="336" height="188" rx="14" fill="#f1f9f4" stroke="#1f7a45" stroke-width="3.5"/>
  <text x="930" y="146" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">4. runtime (LAST stage)</text>
  <text x="930" y="174" text-anchor="middle" font-size="16" fill="#245077" font-weight="700">node:22-alpine · USER node</text>
  <text x="930" y="204" text-anchor="middle" font-size="16" fill="#404040">← dist/ (from build)</text>
  <text x="930" y="230" text-anchor="middle" font-size="16" fill="#404040">← node_modules (from prod-deps)</text>
  <text x="930" y="256" text-anchor="middle" font-size="16" fill="#404040">← package.json (ESM)</text>
  <text x="930" y="286" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">CMD ["node","dist/main.js"]</text>

  <!-- Arrows -->
  <path d="M288,80 L366,52" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-dag)"/>
  <path d="M288,116 L366,154" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-dag)"/>
  <line x1="670" y1="158" x2="756" y2="158" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-dag)"/>
  <text x="713" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">dist/</text>
  <line x1="288" y1="250" x2="756" y2="250" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-dag-g)"/>
  <text x="521" y="240" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">COPY --from=prod-deps node_modules</text>
</svg>`;

/* Slide 8: Layer cache hit/miss when editing a controller. */
const cacheSvg = () => `<svg viewBox="0 0 1110 294" width="1110" height="294" font-family="Arial">
  <rect x="12" y="4" width="1086" height="44" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="33" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Change 1 line in a controller → rebuild: which stages run?</text>

  <!-- Card 1: deps -->
  <rect x="12" y="64" width="256" height="222" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="140" y="96" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">1. deps</text>
  <rect x="62" y="108" width="156" height="32" rx="16" fill="#2f7d4f"/>
  <text x="140" y="130" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">CACHED ✓</text>
  <text x="140" y="170" text-anchor="middle" font-size="16" fill="#444">package*.json</text>
  <text x="140" y="194" text-anchor="middle" font-size="16" fill="#444">unchanged</text>
  <text x="140" y="236" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">skips 24 s npm ci</text>

  <!-- Card 2: prod-deps -->
  <rect x="288" y="64" width="256" height="222" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="416" y="96" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">3. prod-deps</text>
  <rect x="338" y="108" width="156" height="32" rx="16" fill="#2f7d4f"/>
  <text x="416" y="130" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">CACHED ✓</text>
  <text x="416" y="170" text-anchor="middle" font-size="16" fill="#444">package*.json</text>
  <text x="416" y="194" text-anchor="middle" font-size="16" fill="#444">unchanged</text>
  <text x="416" y="236" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">0 s — reused</text>

  <!-- Card 3: build -->
  <rect x="564" y="64" width="256" height="222" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="692" y="96" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2. build</text>
  <rect x="614" y="108" width="156" height="32" rx="16" fill="#e08a1e"/>
  <text x="692" y="130" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">RE-RUNS ↻</text>
  <text x="692" y="168" text-anchor="middle" font-size="16" fill="#1f6b40">configs &amp; prisma/ ✓</text>
  <text x="692" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">COPY src ./src ↻</text>
  <text x="692" y="224" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">generate &amp; build ↻</text>
  <text x="692" y="262" text-anchor="middle" font-size="16" fill="#555">from COPY src only</text>

  <!-- Card 4: runtime -->
  <rect x="840" y="64" width="258" height="222" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="969" y="96" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">4. runtime</text>
  <rect x="891" y="108" width="156" height="32" rx="16" fill="#e08a1e"/>
  <text x="969" y="130" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">PARTIAL ↻</text>
  <text x="969" y="168" text-anchor="middle" font-size="16" fill="#1f6b40">node_modules ✓</text>
  <text x="969" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">COPY dist/ ↻</text>
  <text x="969" y="224" text-anchor="middle" font-size="16" fill="#555">COPY package.json</text>
  <text x="969" y="262" text-anchor="middle" font-size="16" fill="#555">fast layer swap</text>
</svg>`;

/* Slide 11: Trap 3 devOptional explanation + size bar drop. */
const devOptSvg = () => `<svg viewBox="0 0 640 318" width="640" height="318" font-family="Arial">
  <defs>
    <marker id="m-opt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="8" y="8" width="296" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="156" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Your devDependencies</text>
  <text x="156" y="64" text-anchor="middle" font-size="16" fill="#555">prisma · typescript</text>

  <rect x="336" y="8" width="296" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="484" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Optional peerDeps</text>
  <text x="484" y="64" text-anchor="middle" font-size="16" fill="#555">@prisma/client · swagger</text>

  <path d="M156,80 L230,114" fill="none" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-opt)"/>
  <path d="M484,80 L410,114" fill="none" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-opt)"/>

  <rect x="44" y="118" width="552" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="320" y="147" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Lockfile marks: "devOptional": true</text>
  <text x="320" y="173" text-anchor="middle" font-size="16" fill="#555">dropped ONLY when both dev &amp; optional are omitted</text>

  <!-- Proportional node_modules bars -->
  <text x="8" y="220" font-size="16" font-weight="700" fill="#a52a1d">--omit=dev</text>
  <rect x="260" y="202" width="250" height="24" rx="5" fill="#c0392b"/>
  <text x="520" y="220" font-size="16" font-weight="700" fill="#a52a1d">464 MB</text>

  <text x="8" y="260" font-size="16" font-weight="700" fill="#b85a2b">--omit=dev --omit=peer</text>
  <rect x="260" y="242" width="246" height="24" rx="5" fill="#e08a1e"/>
  <text x="516" y="260" font-size="16" font-weight="700" fill="#b85a2b">456 MB</text>

  <text x="8" y="300" font-size="16" font-weight="700" fill="#1f6b40">--omit=dev --omit=optional</text>
  <rect x="260" y="282" width="104" height="24" rx="5" fill="#2f7d4f"/>
  <text x="374" y="300" font-size="16" font-weight="800" fill="#1f6b40">192 MB (-272 MB!)</text>
</svg>`;

/* Slide 12: Proportional horizontal bar chart for measured image sizes. */
const sizeBars = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <g font-size="18" font-weight="700">
    <text x="268" y="34" text-anchor="end" fill="#a52a1d">Naive (node:22)</text>
    <rect x="280" y="14" width="540" height="28" rx="6" fill="#c0392b"/>
    <text x="832" y="34" fill="#a52a1d">2.75 GB (715 MB pull)</text>

    <text x="268" y="80" text-anchor="end" fill="#b85a2b">4 stages (--omit=dev)</text>
    <rect x="280" y="60" width="165" height="28" rx="6" fill="#e08a1e"/>
    <text x="457" y="80" fill="#b85a2b">840 MB (464 MB node_modules)</text>

    <text x="268" y="126" text-anchor="end" fill="#1f6b40">4 stages (+ --omit=optional)</text>
    <rect x="280" y="106" width="95" height="28" rx="6" fill="#2f7d4f"/>
    <text x="387" y="126" fill="#1f6b40">484 MB (106 MB pull — 6.7× smaller!)</text>

    <text x="268" y="172" text-anchor="end" fill="#245077">node:22-alpine base</text>
    <rect x="280" y="152" width="47" height="28" rx="6" fill="#336791"/>
    <text x="339" y="172" fill="#245077">238 MB (62 MB pull)</text>
  </g>
  <text x="555" y="206" text-anchor="middle" font-size="17" fill="#666">Bars drawn to scale by docker images size (2.75 GB = 540 px).</text>
</svg>`;

/* Slide 14: CVE-2019-5736 attack path vs USER node defense. */
const cveSvg = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs>
    <marker id="m-cve-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="m-cve-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>

  <!-- Entry point -->
  <rect x="12" y="94" width="234" height="104" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
  <text x="129" y="126" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">RCE in your API</text>
  <text x="129" y="154" text-anchor="middle" font-size="16" fill="#555">bad package or eval</text>
  <text x="129" y="178" text-anchor="middle" font-size="16" fill="#555">gets app's user</text>

  <!-- Top path: USER root -->
  <path d="M246,126 L316,64" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#m-cve-r)"/>
  <rect x="322" y="16" width="230" height="86" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="437" y="50" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">uid=0 (root)</text>
  <text x="437" y="78" text-anchor="middle" font-size="17" fill="#555">default container user</text>

  <line x1="552" y1="59" x2="600" y2="59" stroke="#c0392b" stroke-width="3" marker-end="url(#m-cve-r)"/>
  <rect x="606" y="16" width="222" height="86" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="717" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">CVE-2019-5736</text>
  <text x="717" y="78" text-anchor="middle" font-size="17" fill="#555">overwrites host runc</text>

  <line x1="828" y1="59" x2="876" y2="59" stroke="#c0392b" stroke-width="3" marker-end="url(#m-cve-r)"/>
  <rect x="882" y="16" width="216" height="86" rx="12" fill="#c0392b"/>
  <text x="990" y="52" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">HOST ROOT</text>
  <text x="990" y="80" text-anchor="middle" font-size="17" fill="#fde2e0">full server takeover</text>

  <!-- Center badge -->
  <text x="717" y="152" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">runc · 11/02/2019 · CVSS 8.6</text>

  <!-- Bottom path: USER node -->
  <path d="M246,168 L316,230" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-cve-g)"/>
  <rect x="322" y="190" width="230" height="86" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="437" y="224" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">uid=1000 (node)</text>
  <text x="437" y="252" text-anchor="middle" font-size="17" fill="#555">USER node set</text>

  <line x1="552" y1="233" x2="600" y2="233" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-cve-g)"/>
  <rect x="606" y="190" width="222" height="86" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="717" y="224" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">BLOCKED</text>
  <text x="717" y="252" text-anchor="middle" font-size="16" fill="#555">no root precondition</text>

  <line x1="828" y1="233" x2="876" y2="233" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 5" marker-end="url(#m-cve-g)"/>
  <rect x="882" y="190" width="216" height="86" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="990" y="224" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Contained</text>
  <text x="990" y="252" text-anchor="middle" font-size="17" fill="#555">host stays protected</text>
</svg>`;

/* Slide 15: PID 1 & SIGTERM delivery across 3 CMD styles. */
const pid1Svg = () => `<svg viewBox="0 0 1110 326" width="1110" height="326" font-family="Arial">
  <defs>
    <marker id="m-pid-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/>
    </marker>
    <marker id="m-pid-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>

  <rect x="12" y="4" width="1086" height="40" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="30" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">docker stop → sends SIGTERM → waits 10 s → sends SIGKILL (ExitCode 137)</text>

  <!-- Col 1: Shell form -->
  <rect x="12" y="56" width="348" height="262" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="186" y="86" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">CMD npm run start:prod</text>
  <rect x="34" y="102" width="304" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="186" y="124" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">PID 1: /bin/sh -c (Debian)</text>
  <text x="186" y="146" text-anchor="middle" font-size="16" fill="#666">does NOT forward SIGTERM</text>
  <line x1="186" y1="154" x2="186" y2="188" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <text x="266" y="177" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">× blocked</text>
  <rect x="34" y="190" width="304" height="42" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="186" y="217" text-anchor="middle" font-size="16" fill="#555">npm → sh → node (never told)</text>
  <text x="186" y="266" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">10.4 s → SIGKILL</text>
  <text x="186" y="294" text-anchor="middle" font-size="16" fill="#555">ExitCode 137 · hooks never run</text>

  <!-- Col 2: Exec npm -->
  <rect x="381" y="56" width="348" height="262" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="86" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">CMD ["npm","run","start:prod"]</text>
  <rect x="403" y="102" width="304" height="52" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="124" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">PID 1: npm</text>
  <text x="555" y="146" text-anchor="middle" font-size="16" fill="#666">forwards SIGTERM, exits 1</text>
  <line x1="555" y1="154" x2="555" y2="186" stroke="#e08a1e" stroke-width="3" marker-end="url(#m-pid-o)"/>
  <text x="635" y="177" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">forwards</text>
  <rect x="403" y="190" width="304" height="42" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="555" y="217" text-anchor="middle" font-size="16" fill="#555">node dist/main.js</text>
  <text x="555" y="266" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">0.8 s → npm error</text>
  <text x="555" y="294" text-anchor="middle" font-size="16" fill="#555">ExitCode 1 · looks like a crash</text>

  <!-- Col 3: Exec node -->
  <rect x="750" y="56" width="348" height="262" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="924" y="86" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">CMD ["node","dist/main.js"]</text>
  <rect x="772" y="102" width="304" height="52" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="924" y="124" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">PID 1: node (NestJS)</text>
  <text x="924" y="146" text-anchor="middle" font-size="16" fill="#1f6b40">enableShutdownHooks()</text>
  <line x1="924" y1="154" x2="924" y2="186" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-pid-g)"/>
  <text x="1008" y="177" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">runs hooks</text>
  <rect x="772" y="190" width="304" height="42" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="924" y="217" text-anchor="middle" font-size="16" fill="#1f6b40">drains HTTP, DB &amp; Redis</text>
  <text x="924" y="266" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">0.2 s → clean exit ✓</text>
  <text x="924" y="294" text-anchor="middle" font-size="16" fill="#555">ExitCode 0 · graceful shutdown</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 11 — Production', bai: '11.1' }, [
  {
    cover: true,
    t: 'A production Dockerfile<br>for Nest + Prisma',
    sub: 'From 2.75 GB to 106 MB — multi-stage builds,<br>non-root, PID 1, and three real traps.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>Why a naive Dockerfile balloons to <b>2.75 GB</b> (715 MB pull) and fails on a fresh clone</li>
<li>A <b>4-stage + migrate</b> Dockerfile for Nest 12 ESM &amp; Prisma 7, tuned for cache reuse</li>
<li><b>Three real traps</b>: default target, ${c('DATABASE_URL')} in ${c('prisma generate')}, and ${c('devOptional')} peers</li>
<li>Hardening the container: ${c('USER node')}, fail-fast config, and <b>CVE-2019-5736</b></li>
<li><b>PID 1 &amp; SIGTERM</b>: 10.4 s SIGKILL vs 0.2 s clean shutdown with ${c('enableShutdownHooks()')}</li>
</ul>
${box('Scope &amp; real measurements', `Docker fundamentals live in the Docker course. This lesson packages <b>lab-booking</b> (Nest 12 ESM + Prisma 7 in ${c('src/generated')}) — every image size, build time, and stop time was measured on a real machine.`, 'lam')}`,
  },

  {
    t: 'Everyday analogy: ship the table, not the factory',
    body: `
${workshopSvg()}
<p style="font-size:22px;margin:0">A furniture workshop ships a <b>table</b>, not the saw, the glue, and the offcuts. A multi-stage Dockerfile builds in one box and copies only the finished product into a clean runtime box.</p>
${two(
  box('Left behind in build', `TypeScript compiler, Nest CLI, Prisma CLI, test tools, and raw ${c('src/')} files.`, 'lam'),
  box('Shipped to production', `Only compiled ${c('dist/')}, runtime ${c('node_modules')}, and ${c('package.json')} — <b>6.7× smaller pull</b>.`, 'xanh'),
)}`,
  },

  {
    t: 'Starting point: "works on my machine"',
    body: `
${two(
  cot(
    docker(`# Naive single-stage Dockerfile
FROM node:22
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build
EXPOSE 3000
CMD npm run start:prod`, { sm: true, hl: [4, 8] }),
    `<ul style="font-size:20px;gap:4px">
<li><b>2.75 GB</b> on disk · <b>715 MB</b> to pull</li>
<li>Installs all 546 packages &amp; runs as <b>root</b></li>
<li>Cold build measured: <b>1:51.70</b></li>
</ul>`,
  ),
  term(`#4 [1/5] FROM docker.io/library/node:22
#7 [4/5] RUN npm install
#7 20.96 added 546 packages, and audited 547 packages in 20s
#7 21.03 3 high severity vulnerabilities
...
#8 [5/5] RUN npm run build
 - JSONArgsRecommended: JSON arguments recommended for CMD
   to prevent unintended behavior related to OS signals (line 8)
docker build -f Dockerfile.ngay-tho -t nst-lb:ngay-tho .
0.24s user 0.13s system 0% cpu 1:51.70 total`, { sm: true, hl: [7, 8, 10], title: 'docker build --progress=plain' }),
  'r46',
)}
${box('Hidden breakage on a fresh clone', `It only built because ${c('src/generated')} happened to sit on disk. A fresh git clone does not have it (${c('.gitignore')} excludes it — lesson 11.3 shows CI failing here). Docker also warns about shell-form ${c('CMD')}.`, 'do2')}`,
  },

  {
    t: 'Four stages (+ migrate): the architecture',
    body: `
${stagesDag()}
${two(
  box('Why a fresh prod-deps stage?', `Installs production packages from scratch instead of pruning ${c('build')} — nothing compiled for the build step can leak into runtime.`, 'xanh'),
  box('Why copy package.json?', `This Nest 12 app uses ESM (${c('"type": "module"')}). Node reads ${c('package.json')} at runtime to resolve ES modules.`, 'lam'),
)}`,
  },

  {
    t: 'Dockerfile (1/2): deps, build & .dockerignore',
    body: `
${two(
  docker(`# syntax=docker/dockerfile:1
ARG NODE=22-alpine
FROM node:\${NODE} AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

FROM deps AS build
COPY prisma.config.ts tsconfig.json \\
     tsconfig.build.json nest-cli.json ./
COPY prisma ./prisma
COPY src ./src
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build \\
    npx prisma generate && npm run build`, { sm: true, hl: [6, 13, 14] }),
  ignore(`# .dockerignore
node_modules
dist
*.tsbuildinfo
coverage
.git
.env
.env.*
!.env.example
src/generated
Dockerfile*
compose*.yaml
.github
lb`, { sm: true, hl: [2, 7, 10] }),
  'r64',
)}
${box('Why both files work together', `<b>.dockerignore</b> keeps your machine's ${c('node_modules')} (glibc + devDeps), ${c('.env')}, and local ${c('src/generated')} out of the build context. Prisma 7 generates TypeScript inside ${c('src/')}, so ${c('nest build')} compiles it into ${c('dist/')} — nothing is generated at runtime.`, 'lam')}`,
  },

  {
    t: 'Dockerfile (2/2): prod-deps, migrate & runtime',
    body: `
${two(
  docker(`FROM node:\${NODE} AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \\
  npm ci --omit=dev --omit=optional

FROM deps AS migrate
COPY prisma.config.ts ./
COPY prisma ./prisma
USER node
CMD ["npx", "prisma", "migrate", "deploy"]`, { sm: true, hl: [5, 11] }),
  docker(`# Placed LAST: default build target
FROM node:\${NODE} AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=prod-deps --chown=node:node \\
  /app/node_modules ./node_modules
COPY --from=build --chown=node:node \\
  /app/dist ./dist
COPY --chown=node:node package.json ./
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]`, { sm: true, hl: [2, 10, 12] }),
)}
${two(
  box('Separate migrate target', `Has the Prisma CLI and serves no HTTP traffic. Run it <b>once</b> before new API containers start (lesson 11.5 wires it into Compose) so replicas never race.`, 'lam'),
  box('Hardened runtime stage', `Files owned by ${c('node:node')}, process runs as ${c('USER node')}, no compiler or TS source, and exec-form ${c('CMD')} makes Node PID 1.`, 'xanh'),
)}`,
  },

  {
    t: 'Layer cache: editing one line in a controller',
    body: `
${cacheSvg()}
${two(
  box('Measured build times', `<b>54 s</b> cold first build · <b>22 s</b> when only <span style="white-space:nowrap">${c('prod-deps')}</span> changed (all other stages hit cache).`, 'xanh'),
  box('BuildKit cache mount', `${c('--mount=type=cache,target=/root/.npm')} reuses npm cache across builds with zero image bloat.`, 'lam'),
)}`,
  },

  {
    t: 'Trap 1: the default target is the last stage',
    body: `
${term(`$ docker build -t nst-lb:1 .    # when migrate stood LAST in Dockerfile
$ docker images nst-lb
1          1.01GB               # built migrate (all devDeps + Prisma CLI)!`, { hl: [3], title: 'real trap 1 · wrong stage built' })}
${vsd(
  `${docker(`FROM node:22-alpine AS runtime
...
FROM deps AS migrate
CMD ["npx","prisma","migrate","deploy"]`, { sm: true, hl: [3] })}<p style="font-size:19px;margin:8px 0 0">${c('docker build .')} silently outputs the <b>1.01 GB</b> ${c('migrate')} image instead of ${c('runtime')}.</p>`,
  `${docker(`FROM deps AS migrate
...
FROM node:22-alpine AS runtime
CMD ["node", "dist/main.js"]`, { sm: true, hl: [3] })}<p style="font-size:19px;margin:8px 0 0">Keep ${c('runtime')} <b>last</b> for safe plain builds, and pass <span style="white-space:nowrap">${c('--target runtime')}</span> in CI &amp; Compose.</p>`,
  '✗ Wrong: migrate placed last',
  '✓ Right: runtime last (+ --target)',
)}
${box('Rule', `${c('docker build')} without ${c('--target')} always builds the <b>last stage</b>. Build the migration image explicitly with <span style="white-space:nowrap">${c('docker build --target migrate')}</span>.`, 'lam')}`,
  },

  {
    t: 'Trap 2: prisma generate wants DATABASE_URL',
    body: `
${term(`#15 [build 4/4] RUN npx prisma generate && npm run build
#15 1.336 Failed to load config file "/app" as a TypeScript/JavaScript module.
Error: PrismaConfigEnvError: Cannot resolve environment variable: DATABASE_URL.
#15 ERROR: process "/bin/sh -c npx prisma generate && npm run build"
did not complete successfully: exit code: 1`, { sm: true, hl: [2, 3], title: 'real trap 2 · build fails' })}
<p style="font-size:21px;margin:0">${c('prisma.config.ts')} reads ${c("env('DATABASE_URL')")}, which throws when missing — even for ${c('generate')}, which <b>never connects</b> to a database.</p>
${vsd(
  `${docker(`ARG DATABASE_URL
ENV DATABASE_URL=$DATABASE_URL
RUN npx prisma generate`, { sm: true, hl: [1, 2] })}<p style="font-size:19px;margin:8px 0 0">Stores a real secret in ${c('docker history')} and image layers — anyone who pulls the image can read it.</p>`,
  `${docker(`RUN DATABASE_URL=\\
postgresql://build:build@localhost:5432/build \\
    npx prisma generate && npm run build`, { sm: true, hl: [1, 2] })}<p style="font-size:19px;margin:8px 0 0">A dummy URL scoped <b>only to that single RUN</b> — no real secret in image env or ${c('docker history')}.</p>`,
  '✗ Wrong: ARG / ENV with real URL',
  '✓ Right: dummy URL in one RUN',
)}`,
  },

  {
    t: 'Trap 3: --omit=dev still ships Prisma CLI & TS',
    body: `
${two(
  cot(
    term(`464.2M  node_modules
+-- @nestjs/swagger@12.1.2
| \`-- typescript@6.0.3
\`-- @prisma/client@7.10.1
  +-- prisma@7.10.1
  | +-- @prisma/dev@0.24.17
  | | \`-- valibot -> typescript@6.0.3`, { sm: true, hl: [1, 3, 5], title: 'with --omit=dev alone' }),
    term(`192.0M  node_modules
ls: node_modules/prisma: No such file...
ls: node_modules/typescript: No such file...
ls: node_modules/effect: No such file...`, { sm: true, hl: [1], title: 'with --omit=dev --omit=optional' }),
  ),
  devOptSvg(),
  'r46',
)}
${box('Checked trade-off &amp; Prisma 7 on Alpine', `Only two pure optional packages are dropped: ${c('msgpackr-extract')} (BullMQ falls back to JS) and <span style="white-space:nowrap">${c('pg-cloudflare')}</span> (Workers only). Prisma 7 uses the ${c('pg')} adapter — no Rust engine, so the old glibc/musl Alpine crash is gone; ${c('argon2')} ships musl prebuilds.`, 'xanh')}`,
  },

  {
    t: 'Measured results: 2.75 GB down to 106 MB pull',
    body: `
${bang(
  ['Variant', 'docker images', 'Pulled (compressed)', 'node_modules'],
  [
    [`Naive: ${c('node:22')}, ${c('COPY . .')}, ${c('npm install')}`, '2.75 GB', '715 MB', 'all, incl. dev'],
    [`4 stages, ${c('npm ci --omit=dev')}`, '840 MB', '—', '464 MB'],
    [`4 stages, ${c('--omit=dev --omit=peer')}`, '830 MB', '—', '456 MB'],
    [`4 stages, ${c('--omit=dev --omit=optional')}`, '484 MB', '106 MB', '192 MB'],
    [`(base ${c('node:22-alpine')} alone)`, '238 MB', '62 MB', '—'],
  ],
  { crit: true, co: 19, hl: [3] },
)}
${sizeBars()}`,
  },

  {
    t: 'Non-root user & failing loudly on missing env',
    giua: true,
    body: `
${two(
  cot(
    term(`$ docker exec ... id
uid=1000(node) ...`, { sm: true, hl: [2], title: 'verify runtime user' }),
    box('Run as USER node', `The official Node image includes an unprivileged ${c('node')} user (uid 1000). Copy runtime files with ${c('--chown=node:node')} and switch before ${c('CMD')}.`, 'xanh'),
  ),
  cot(
    term(`$ docker run --rm nst-lb:prod   # no env vars
[Nest] 1  ERROR [ExceptionHandler] Error: Config validation error:
JWT_SECRET: Invalid input: expected string, received undefined
DATABASE_URL: Invalid input: expected string, received undefined
REDIS_URL: Invalid input: expected string, received undefined`, { sm: true, hl: [2, 3, 4, 5], title: 'fail fast on missing config' }),
    box('Fail loudly at boot (lessons 5.1 &amp; 5.2)', `Secrets never live in the image. Inject them at runtime; the config validation schema refuses to boot if any required variable is missing.`, 'lam'),
  ),
  'r46',
)}
${box('Why both matter together', `An image is pushed to registries and copied across runners. Keep secrets out of the image, validate env on startup, and strip root privileges inside the container.`, '')}`,
  },

  {
    t: 'Hacker corner: CVE-2019-5736 (runc)',
    body: `
${cveSvg()}
${two(
  box('Real container escape (NVD)', `<b>CVE-2019-5736</b> (runc, 11/02/2019, <b>CVSS 8.6</b>): a root process inside a container could overwrite the host's ${c('runc')} binary and become root on the host. NVD lists root execution inside the container as the precondition.`, 'do2'),
  box('Defense in depth — do both', `An RCE in your API gives the attacker whatever user your app runs as. ${c('USER node')} removes the root precondition; patched container runtimes remove the bug itself.`, 'xanh'),
)}`,
  },

  {
    t: 'SIGTERM & PID 1: why containers hang 10 seconds',
    body: `
${pid1Svg()}
${box('Linux PID 1 signal rule', `Linux does <b>not</b> apply default signal actions to PID 1. Without a SIGTERM handler (${c('enableShutdownHooks()')}), even raw ${c('node')} as PID 1 ignores SIGTERM for 10.2 s until SIGKILL (137) — unless ${c('docker run --init')} is used (0.2 s, ExitCode 143).`, 'lam')}`,
  },

  {
    t: 'Real docker stop measurements & the Alpine trap',
    body: `
${bang(
  ['How the process is started', 'Base image', 'stop', 'ExitCode'],
  [
    [`${c('CMD npm run start:prod')} (shell form)`, 'node:22 (Debian)', '10.4 s', '137 (SIGKILL)'],
    [`${c('sh -c "echo x && node dist/main.js"')}`, 'node:22 (Debian)', '10.5 s', '137'],
    [`${c('sh -c "echo khoi-dong && node dist/main.js"')}`, 'node:22-alpine', '0.2 s', '0 (busybox exec)'],
    [`${c('CMD ["npm","run","start:prod"]')}`, 'node:22-alpine', '0.8 s', '1 + npm error'],
    [`${c('CMD ["node","dist/main.js"]')} + ${c('enableShutdownHooks()')}`, 'node:22-alpine', '0.2 s', '0'],
    [`${c('node -e "setInterval(()=>{},1000)"')} (no handler)`, 'node:22-alpine', '10.2 s', '137'],
    [`same, with ${c('docker run --init')}`, 'node:22-alpine', '0.2 s', '143'],
  ],
  { crit: true, co: 17, hl: [4] },
)}
${two(
  term(`PID     COMMAND
665970  /bin/sh -c npm run start:prod
666312  npm run start:prod
666633  sh -c node dist/main.js
# node:22 Debian -> docker stop 10.4 s, ExitCode=137`, { sm: true, hl: [2, 5], title: 'do-stop.sh · real process tree' }),
  box('The Alpine busybox trap', `<span style="font-size:19px">On Alpine, busybox ${c('sh')} execs the last command — so row 3 <i>looks</i> fine (0.2 s). Switch to Debian and deploys suddenly hang 10.5 s! Always use exec form.</span>`, 'do2'),
  'r64',
)}`,
  },

  {
    t: 'Interviewers will ask & on the job',
    body: `
${icards([
  [iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>', '#336791'), 'Why multi-stage for Nest?', `Build needs CLI, TS, and Prisma generator; runtime needs only ${c('dist/')} + prod deps (<b>715 MB → 106 MB</b> pulled).`],
  [iconSvg('<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>', '#e08a1e'), 'Exec vs shell form CMD?', `Shell makes ${c('/bin/sh')} PID 1, blocking SIGTERM (10.4 s → SIGKILL). Exec makes Node PID 1 so shutdown hooks run.`],
  [iconSvg('<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>', '#c0392b'), 'Why not npm start in container?', `${c('npm')} forwards SIGTERM but exits 1, adds a process, and prints ${c('npm error')}. Run ${c('node dist/main.js')} directly.`],
  [iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>', '#2f7d4f'), 'Where do migrations run?', `Not in the API's ${c('CMD')} — a separate one-shot ${c('migrate')} job/target before new API containers start, preventing races.`],
], 2, { fs: 18 })}
${box('On the job — an easy first-week win', `In outsourcing projects, the Dockerfile is often copied from a past repo and weighs <b>1.5 GB</b>. Run ${c('docker history')} and ${c('du -sm node_modules/*')}, list the top 3 items with numbers, and open a merge request with before/after sizes and a passing smoke test.`, 'lam')}`,
  },

  {
    t: 'Lab (25 min): package your own project',
    body: `
${steps([
  `Copy the four-stage Dockerfile into your project and build twice. Edit one line in a controller and rebuild — <b>which stages re-run?</b>`,
  `Measure ${c('node_modules')} in the runtime image with ${c('--omit=dev')} alone, then with ${c('--omit=optional')} added. Inspect the difference with ${c('npm ls <name>')}.`,
  `Run the container <b>without</b> env vars, then <b>with</b> them. Run ${c('docker stop')} and record the elapsed time and ${c('ExitCode')}.`,
])}
${box('Expected results', `<ol style="font-size:19px;margin:4px 0 0;gap:5px">
<li><b>Cache:</b> ${c('deps')} &amp; ${c('prod-deps')} stay cached; ${c('build')} re-runs from ${c('COPY src')}; ${c('runtime')} re-runs only ${c('COPY --from=build')} (measured: 54 s cold → 22 s partial).</li>
<li><b>Size:</b> hundreds of MB drop from ${c('prisma')}, ${c('@prisma/studio-core')}, ${c('@prisma/engines')}, ${c('effect')}, ${c('typescript')}, <span style="white-space:nowrap">${c('@electric-sql/pglite')}</span> (TypeORM differs — always measure).</li>
<li><b>Boot &amp; stop:</b> missing env → exit 1 listing missing vars. With env → <b>0.2 s &amp; ExitCode 0</b> (exec form + ${c('enableShutdownHooks()')}), else ~10 s &amp; 137.</li>
</ol>`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why does ${c('npm ci --omit=dev')} still ship Prisma CLI &amp; TypeScript in ${c('node_modules')}, and which flag drops them?</li>
<li>Why does ${c('prisma generate')} fail without ${c('DATABASE_URL')}, and why must you never pass a real URL via ${c('ARG')} or ${c('ENV')}?</li>
<li>Why does ${c('CMD npm run start:prod')} take 10.4 s and return ExitCode 137 on ${c('node:22')} Debian?</li>
</ol>
${box('Answers', `<b>1)</b> They are both devDependencies and optional peers (${c('devOptional')}); add ${c('--omit=optional')} (464 MB → 192 MB). <b>2)</b> ${c('prisma.config.ts')} calls ${c('env()')}; ${c('ARG')}/${c('ENV')} persists credentials in image history — scope a dummy URL to that single ${c('RUN')}. <b>3)</b> Shell form makes ${c('/bin/sh')} PID 1, which ignores SIGTERM until SIGKILL (128+9=137); use ${c('CMD ["node","dist/main.js"]')} + ${c('enableShutdownHooks()')}.`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `
<ul style="font-size:20px;gap:5px">
<li><b>Measured (lab-booking):</b> naive 2.75 GB (715 MB pull) → 4 stages <b>484 MB (106 MB pull)</b>, ${c('node_modules')} 192 MB</li>
<li><b>Three Nest + Prisma traps:</b> keep ${c('runtime')} last · dummy ${c('DATABASE_URL')} in one ${c('RUN')} · ${c('--omit=dev --omit=optional')}</li>
<li><b>Security &amp; shutdown:</b> ${c('USER node')} (CVE-2019-5736) · fail fast on missing env · exec-form ${c('CMD')} + ${c('enableShutdownHooks()')} → <b>0.2 s, code 0</b></li>
</ul>
${bang(
  ['Key term', 'Meaning'],
  [
    ['Stage / target', `A ${c('FROM … AS name')} block; ${c('--target')} picks which to build (default: the last stage).`],
    ['devOptional', `Lockfile flag: devDep that is also an optional peer; dropped only with ${c('--omit=dev --omit=optional')}.`],
    ['Exec form', `${c('CMD ["node","dist/main.js"]')} — no shell wrapper; Node runs directly as PID 1.`],
    ['PID 1', `First process in the container; ignores signals with default action unless it installs a handler.`],
    ['Exit 137 / 143', `Killed by SIGKILL (128 + 9) / terminated by SIGTERM (128 + 15).`],
  ],
  { crit: true, co: 17 },
)}
${box('Next lesson', `<b>11.2 — Health checks &amp; readiness</b> · Related: Docker 6.1 (multi-stage), Docker 6.4 (non-root), Docker 1.3 (PID 1), NestJS 5.2 (secrets).`, 'lam')}`,
  },
]);
