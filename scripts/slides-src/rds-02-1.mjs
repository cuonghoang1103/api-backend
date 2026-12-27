/**
 * rds-02-1 — Redis · Chapter 2 · Lesson 2.1 "Designing key names" (slide EN, kiểu FU, 29/11/2026).
 * Nguồn: content/courses/redis/s02-keys-ttl.mjs › designing-key-names (ngu-canh/bai-web.html).
 * Mọi lệnh redis-cli, JS và output đều lấy từ bài web nguồn (chạy thật trên Redis).
 */
import { lamDeck, redisCli, term, runRedis, js, bang, two, cot, box, steps, icards, iconSvg, hub, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-02-1',
  code: 'RDS 2.1',
  title: 'Designing key names',
  sub: 'Colon convention · namespaces · memory cost · WRONGTYPE · Cluster hash tags',
};

/* SVG 1: SQL walled rooms vs Redis open flat warehouse floor. */
const warehouseSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <g>
    <rect x="10" y="8" width="490" height="256" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="255" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">SQL: separate labeled rooms</text>
    <rect x="30" y="58" width="138" height="148" rx="9" fill="#fff" stroke="#336791" stroke-width="2.5"/>
    <rect x="30" y="58" width="138" height="36" rx="9" fill="#336791"/>
    <text x="99" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#fff" font-family="Menlo,monospace">users</text>
    <text x="99" y="126" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">id | name</text>
    <text x="99" y="156" text-anchor="middle" font-size="16" fill="#666" font-family="Menlo,monospace">1042 | Cường</text>
    <rect x="186" y="58" width="138" height="148" rx="9" fill="#fff" stroke="#336791" stroke-width="2.5"/>
    <rect x="186" y="58" width="138" height="36" rx="9" fill="#336791"/>
    <text x="255" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#fff" font-family="Menlo,monospace">sessions</text>
    <text x="255" y="126" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">uid | cnt</text>
    <text x="255" y="156" text-anchor="middle" font-size="16" fill="#666" font-family="Menlo,monospace">1042 | 3</text>
    <rect x="342" y="58" width="138" height="148" rx="9" fill="#fff" stroke="#336791" stroke-width="2.5"/>
    <rect x="342" y="58" width="138" height="36" rx="9" fill="#336791"/>
    <text x="411" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#fff" font-family="Menlo,monospace">posts</text>
    <text x="411" y="126" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">id | likes</text>
    <text x="411" y="156" text-anchor="middle" font-size="16" fill="#666" font-family="Menlo,monospace">77 | 284</text>
    <text x="255" y="242" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Tables &amp; columns define the schema</text>
  </g>
  <text x="555" y="144" text-anchor="middle" font-size="24" font-weight="800" fill="#8a8a8a">vs</text>
  <g>
    <rect x="610" y="8" width="490" height="256" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="855" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Redis: one giant open floor</text>
    <rect x="630" y="62" width="218" height="62" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="739" y="99" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">user:1042:profile</text>
    <rect x="862" y="62" width="218" height="62" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="971" y="99" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">user:1042:sessions</text>
    <rect x="630" y="140" width="218" height="62" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="739" y="177" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">post:77:likes:count</text>
    <rect x="862" y="140" width="218" height="62" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="971" y="177" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">cache:v2:feed:home</text>
    <text x="855" y="242" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">One flat dict — the label IS the schema</text>
  </g>
</svg>`;

/* SVG 2: Anatomy of colon-separated key names. */
const keyAnatomySvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="kaA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <text x="115" y="32" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">entity</text>
  <text x="295" y="32" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">id</text>
  <text x="495" y="32" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">field (most specific)</text>
  <rect x="40" y="44" width="150" height="54" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="79" text-anchor="middle" font-size="24" font-weight="800" fill="#245077" font-family="Menlo,monospace">user</text>
  <text x="205" y="80" text-anchor="middle" font-size="30" font-weight="800" fill="#666">:</text>
  <rect x="220" y="44" width="150" height="54" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="295" y="79" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">1042</text>
  <text x="385" y="80" text-anchor="middle" font-size="30" font-weight="800" fill="#666">:</text>
  <rect x="400" y="44" width="190" height="54" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="495" y="79" text-anchor="middle" font-size="24" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">profile</text>
  <line x1="604" y1="71" x2="664" y2="71" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#kaA)"/>
  <rect x="676" y="32" width="414" height="78" rx="12" fill="#f6f6f6" stroke="#8a8a8a" stroke-width="2.5"/>
  <text x="883" y="65" text-anchor="middle" font-size="21" font-weight="800" fill="#262626" font-family="Menlo,monospace">"user:1042:profile"</text>
  <text x="883" y="94" text-anchor="middle" font-size="17" fill="#555">To Redis: one flat 19-byte string</text>

  <line x1="40" y1="132" x2="1090" y2="132" stroke="#e5e5e5" stroke-width="2" stroke-dasharray="6 5"/>

  <rect x="40" y="156" width="142" height="54" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="111" y="191" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">cache</text>
  <text x="196" y="192" text-anchor="middle" font-size="28" font-weight="800" fill="#666">:</text>
  <rect x="210" y="156" width="90" height="54" rx="9" fill="#f4eef8" stroke="#7b4b94" stroke-width="2.5"/>
  <text x="255" y="191" text-anchor="middle" font-size="22" font-weight="800" fill="#6a3a82" font-family="Menlo,monospace">v2</text>
  <text x="314" y="192" text-anchor="middle" font-size="28" font-weight="800" fill="#666">:</text>
  <rect x="328" y="156" width="128" height="54" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="392" y="191" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">feed</text>
  <text x="470" y="192" text-anchor="middle" font-size="28" font-weight="800" fill="#666">:</text>
  <rect x="484" y="156" width="128" height="54" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="548" y="191" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">home</text>
  <text x="626" y="192" text-anchor="middle" font-size="28" font-weight="800" fill="#666">:</text>
  <rect x="640" y="156" width="90" height="54" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="685" y="191" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">p1</text>

  <text x="111" y="238" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">namespace</text>
  <text x="255" y="238" text-anchor="middle" font-size="16" font-weight="700" fill="#6a3a82">version</text>
  <text x="392" y="238" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">feature</text>
  <text x="548" y="238" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">scope</text>
  <text x="685" y="238" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">page</text>

  <line x1="762" y1="183" x2="1072" y2="183" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#kaA)"/>
  <text x="918" y="170" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">broadest → most specific</text>
  <text x="918" y="212" text-anchor="middle" font-size="17" fill="#555">prefixes match SCAN patterns</text>
</svg>`;

/* SVG 3: Per-key RAM anatomy (~83 B fixed overhead) + proportional 100k bars. */
const memoryAnatomySvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <text x="16" y="24" font-size="19" font-weight="800" fill="#404040">What every single Redis key carries in RAM:</text>
  <rect x="16" y="38" width="215" height="50" rx="6" fill="#336791"/>
  <text x="123" y="70" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">dict entry</text>
  <rect x="235" y="38" width="190" height="50" rx="6" fill="#245077"/>
  <text x="330" y="70" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">robj</text>
  <rect x="429" y="38" width="195" height="50" rx="6" fill="#e08a1e"/>
  <text x="526" y="70" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">SDS header</text>
  <rect x="628" y="38" width="232" height="50" rx="6" fill="#b85a2b"/>
  <text x="744" y="70" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">allocator padding</text>
  <rect x="868" y="38" width="226" height="50" rx="6" fill="#2f7d4f"/>
  <text x="981" y="70" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">+ key name bytes</text>
  <path d="M18,96 L18,106 L858,106 L858,96" fill="none" stroke="#c0392b" stroke-width="2.5"/>
  <text x="438" y="128" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">~83 bytes fixed overhead per key — regardless of value</text>

  <text x="16" y="164" font-size="19" font-weight="800" fill="#404040">Measured total RAM for 100,000 keys (to scale):</text>
  <text x="16" y="198" font-size="18" font-weight="700" fill="#666">Empty Redis</text>
  <rect x="210" y="178" width="47" height="28" rx="5" fill="#9a9a9a"/>
  <text x="270" y="199" font-size="17" fill="#555">1.07 MB (baseline: 1,073,664 B)</text>

  <text x="16" y="234" font-size="18" font-weight="700" fill="#245077">100k short (u:i)</text>
  <rect x="210" y="214" width="414" height="28" rx="5" fill="#336791"/>
  <text x="636" y="235" font-size="17" fill="#245077" font-weight="700">9.42 MB (+8.3 MB overhead)</text>

  <text x="16" y="270" font-size="18" font-weight="700" fill="#b85a2b">100k long names</text>
  <rect x="210" y="250" width="625" height="28" rx="5" fill="#e08a1e"/>
  <text x="847" y="271" font-size="17" fill="#b85a2b" font-weight="700">14.20 MB (+4.8 MB extra)</text>
</svg>`;

/* SVG 4: Zero-downtime cache version cutover v2 -> v3. */
const versionCutoverSvg = () => `<svg viewBox="0 0 1110 222" width="1110" height="222" font-family="Arial">
  <defs><marker id="vcA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <g>
    <rect x="10" y="12" width="320" height="198" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="170" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1 · Running v2</text>
    <rect x="34" y="66" width="272" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
    <text x="170" y="95" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">cache:v2:feed:42:p1</text>
    <text x="170" y="144" text-anchor="middle" font-size="18" fill="#444">Old JSON shape served</text>
    <text x="170" y="172" text-anchor="middle" font-size="17" fill="#666">all reads &amp; writes use v2</text>
  </g>
  <line x1="334" y1="111" x2="390" y2="111" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#vcA)"/>
  <text x="362" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">bump</text>
  <g>
    <rect x="395" y="12" width="320" height="198" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="555" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2 · Deploy v3 constant</text>
    <rect x="419" y="62" width="272" height="38" rx="8" fill="#f3f3f3" stroke="#aaa" stroke-width="1.5" stroke-dasharray="5 4"/>
    <text x="555" y="87" text-anchor="middle" font-size="16" fill="#777" font-family="Menlo,monospace">cache:v2:… (ignored)</text>
    <rect x="419" y="110" width="272" height="42" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="555" y="137" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">cache:v3:feed:42:p1</text>
    <text x="555" y="186" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">No mixed-format reads</text>
  </g>
  <line x1="719" y1="111" x2="775" y2="111" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#vcA)"/>
  <text x="747" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">TTL</text>
  <g>
    <rect x="780" y="12" width="320" height="198" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="940" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3 · Old keys expire</text>
    <rect x="804" y="66" width="272" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
    <text x="940" y="95" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">cache:v3:feed:42:p1</text>
    <text x="940" y="144" text-anchor="middle" font-size="18" fill="#444">v2 expires on its own</text>
    <text x="940" y="172" text-anchor="middle" font-size="17" fill="#666">zero migration script</text>
  </g>
</svg>`;

/* SVG 5: Unbounded user input attack -> OOM or hot-key eviction. */
const unboundedAttackSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs><marker id="uaA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="10" y="24" width="300" height="164" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="160" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Crawler / Fuzzer / Search</text>
  <text x="160" y="90" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">cache:search:{query}</text>
  <text x="160" y="120" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">cache:url:{full-url}</text>
  <text x="160" y="150" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">ratelimit:ua:{ua}</text>
  <text x="160" y="176" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">every distinct input = new key</text>

  <line x1="312" y1="106" x2="368" y2="106" stroke="#c0392b" stroke-width="3.5" marker-end="url(#uaA)"/>

  <rect x="372" y="48" width="234" height="116" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="489" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">RAM fills up</text>
  <text x="489" y="114" text-anchor="middle" font-size="17" fill="#555">one-off keys live</text>
  <text x="489" y="140" text-anchor="middle" font-size="17" fill="#555">never read again</text>

  <path d="M608,90 L674,56" stroke="#c0392b" stroke-width="3.5" marker-end="url(#uaA)"/>
  <path d="M608,122 L674,156" stroke="#c0392b" stroke-width="3.5" marker-end="url(#uaA)"/>

  <rect x="680" y="10" width="420" height="86" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="890" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">maxmemory-policy noeviction</text>
  <text x="890" y="74" text-anchor="middle" font-size="18" fill="#444">Redis starts <tspan font-weight="700" fill="#a52a1d">refusing all writes</tspan></text>

  <rect x="680" y="114" width="420" height="86" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="890" y="146" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">With an eviction policy</text>
  <text x="890" y="178" text-anchor="middle" font-size="18" fill="#444">Redis evicts the real keys you needed</text>
</svg>`;

/* SVG 6: WRONGTYPE collision vs distinct shape-visible keys. */
const wrongTypeSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="wtR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="wtG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="520" height="202" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="270" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Shared key → silent collision</text>
  <rect x="28" y="54" width="176" height="54" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="116" y="79" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Feature A</text>
  <text x="116" y="99" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">SET (string)</text>
  <rect x="28" y="132" width="176" height="54" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="116" y="157" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Feature B</text>
  <text x="116" y="177" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">HSET (hash)</text>
  <path d="M206,81 L282,110" stroke="#c0392b" stroke-width="3" marker-end="url(#wtR)"/>
  <path d="M206,159 L282,130" stroke="#c0392b" stroke-width="3" marker-end="url(#wtR)"/>
  <rect x="288" y="86" width="222" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <text x="399" y="116" text-anchor="middle" font-size="20" font-weight="800" fill="#262626" font-family="Menlo,monospace">user:1042</text>
  <text x="399" y="143" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">WRONGTYPE!</text>

  <rect x="580" y="8" width="520" height="202" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="840" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Shape visible in the name → zero clash</text>
  <rect x="598" y="54" width="176" height="54" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="686" y="79" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Feature A</text>
  <text x="686" y="99" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">SET (string)</text>
  <rect x="598" y="132" width="176" height="54" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="686" y="157" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Feature B</text>
  <text x="686" y="177" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">HSET (hash)</text>
  <line x1="776" y1="81" x2="846" y2="81" stroke="#2f7d4f" stroke-width="3" marker-end="url(#wtG)"/>
  <line x1="776" y1="159" x2="846" y2="159" stroke="#2f7d4f" stroke-width="3" marker-end="url(#wtG)"/>
  <rect x="852" y="54" width="228" height="54" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="966" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">user:1042:json</text>
  <rect x="852" y="132" width="228" height="54" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="966" y="166" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">user:1042:h</text>
</svg>`;

/* SVG 7: Redis Cluster hash tags {1042} for co-locating keys on the same node. */
const clusterHashTagSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="chR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="chG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="10" width="520" height="252" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="270" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Without { } — whole key is hashed</text>
  <rect x="28" y="66" width="234" height="50" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="145" y="97" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">user:1042:profile</text>
  <line x1="264" y1="91" x2="344" y2="91" stroke="#c0392b" stroke-width="3" marker-end="url(#chR)"/>
  <rect x="350" y="66" width="160" height="50" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="430" y="98" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Node A</text>

  <rect x="28" y="144" width="234" height="50" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="145" y="175" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">user:1042:sessions</text>
  <line x1="264" y1="169" x2="344" y2="169" stroke="#c0392b" stroke-width="3" marker-end="url(#chR)"/>
  <rect x="350" y="144" width="160" height="50" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="430" y="176" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Node B</text>
  <text x="270" y="236" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Different slots → multi-key ops cannot run</text>

  <rect x="580" y="10" width="520" height="252" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="840" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">With {1042} — only {1042} is hashed</text>
  <rect x="598" y="66" width="256" height="50" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="726" y="97" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">user:<tspan fill="#c0392b" font-weight="800">{1042}</tspan>:profile</text>
  <rect x="598" y="144" width="256" height="50" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="726" y="175" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">user:<tspan fill="#c0392b" font-weight="800">{1042}</tspan>:sessions</text>

  <path d="M856,91 L920,122" stroke="#2f7d4f" stroke-width="3" marker-end="url(#chG)"/>
  <path d="M856,169 L920,138" stroke="#2f7d4f" stroke-width="3" marker-end="url(#chG)"/>
  <rect x="926" y="94" width="156" height="72" rx="10" fill="#2f7d4f"/>
  <text x="1004" y="126" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Same Node</text>
  <text x="1004" y="152" text-anchor="middle" font-size="16" fill="#d9f2e3">same slot</text>
  <text x="840" y="236" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Co-located → multi-key ops work (Chapter 11)</text>
</svg>`;

/* Thin-stroke icons for icards. */
const icoTrash = iconSvg('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>', '#2f7d4f', 42);
const icoTag = iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>', '#336791', 42);
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/>', '#c0392b', 42);

export const slides = lamDeck({ chuong: 'Chapter 2 — Keys, TTL and expiration', bai: '2.1' }, [
  {
    cover: true,
    t: 'Designing key names',
    sub: 'In Redis, the key name <i>is</i> the schema —<br>get it right before you have a million keys.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<p style="margin:0">Five habits that keep a Redis keyspace readable, lean and safe:</p>
${steps([
  'The <b>colon convention</b> — structure for humans and <code class="i">SCAN</code> patterns',
  'What a key <b>actually costs in RAM</b> (~83 bytes fixed overhead per key)',
  '<b>Three production rules</b>: disposable prefixes, versioned shapes, bounded input',
  'How <b><code class="i">WRONGTYPE</code> collisions</b> happen — and how naming eliminates them',
  '<b>Key length</b> trade-offs, hashing long IDs, and <b>Cluster hash tags</b> (<code class="i">{…}</code>)',
])}
${box('Why this matters', 'Redis has no tables, no schema and no migrations. There is no <code class="i">ALTER TABLE</code> for a keyspace — naming is the one Redis decision that is genuinely expensive to change later.', 'lam')}`,
  },

  {
    t: 'Everyday example: one open warehouse, no rooms',
    body: `
${warehouseSvg()}
<p style="font-size:23px;margin:0">SQL puts data into separate rooms (tables) with labeled drawers (columns). Redis is <b>one flat dictionary</b> — without a clear label format on every box, nobody knows what a value means or what is safe to delete.</p>
${two(
  box('Expensive to rename later', 'Once services read and write a pattern across millions of keys, renaming it requires dual reads and careful rollouts.', 'do2'),
  box('Cheap to design up front', 'Writing a short pattern table in your README takes <b>ten minutes</b> and protects every feature that follows.', 'xanh'),
)}`,
  },

  {
    t: 'Anatomy of a Redis key: the colon convention',
    body: `
${keyAnatomySvg()}
${two(
  box('Colons mean nothing to Redis', 'Redis does <b>not</b> build folders or trees. <code class="i">user:1042:profile</code> is one 19-byte string — colons are purely for humans and glob patterns.', 'lam'),
  box('Lower case, no spaces', 'Spaces and newlines are legal in Redis, but miserable in a shell, a log line and a <code class="i">SCAN</code> pattern. Keep key names boring.', ''),
)}`,
  },

  {
    t: 'The convention in action: MSET and SCAN',
    body: `
${runRedis(`redis-cli MSET \\
  'user:1042:profile'      '{"name":"Cường"}' \\
  'user:1042:sessions'     '3' \\
  'post:77:likes:count'    '284' \\
  'cache:v2:feed:home:p1'  '[…]' \\
  'ratelimit:ip:1.2.3.4:60' '9'
redis-cli --scan --pattern 'user:1042:*'`, `OK
user:1042:profile
user:1042:sessions`, { hl: [7], hlOut: [2, 3] })}
${two(
  box('Most specific last', 'Write <code class="i">user:1042:sessions</code>, not <code class="i">sessions:user:1042</code>. Put what you will enumerate at the front so <code class="i">SCAN --pattern</code> matches by prefix.', 'xanh'),
  box('Write it down once', 'A short key-pattern table in your README prevents two features from silently picking the same key — the root of almost every <code class="i">WRONGTYPE</code>.', 'lam'),
)}`,
  },

  {
    t: 'One namespace per concern',
    body: `
${hub(['One Flat', 'Keyspace'], [
  { t: 'cache:', s: 'disposable · safe to flush', mau: '#2f7d4f' },
  { t: 'session:', s: 'user logins · do not flush', mau: '#c0392b' },
  { t: 'ratelimit:', s: 'per-IP counters · short TTL', mau: '#e08a1e' },
  { t: 'queue:', s: 'background jobs · durable', mau: '#336791' },
  { t: 'lock:', s: 'short leases · critical state', mau: '#7b4b94' },
], { h: 400, bw: 280, bh: 74, fs: 20 })}
${box('Two operational answers for free', 'Separating namespaces answers <b>“what can I safely flush?”</b> and lets you set a clear <b>TTL policy</b> per prefix.', 'xanh')}`,
  },

  {
    t: 'Five naming habits at a glance',
    body: `
${bang(
  ['Habit', 'Good', 'Avoid', 'Why it matters'],
  [
    ['Flat colons', c('user:1042:profile'), 'Thinking colons create folders', 'One flat dictionary — structure is for humans & globs'],
    ['Specific last', c('user:1042:sessions'), c('sessions:user:1042'), 'Prefix order lets SCAN enumerate one entity cleanly'],
    ['Namespaces', `${c('cache:')}, ${c('session:')}`, 'Mixing cache & session keys', 'Makes flush safety and TTL policy explicit'],
    ['Boring chars', c('post:77:likes:count'), c('Post 77\\nLikes'), 'Lower case, no spaces — clean in shell, logs & SCAN'],
    ['README table', 'Document patterns once', 'Inventing keys ad-hoc per PR', '10 minutes prevents silent key collisions & WRONGTYPE'],
  ],
  { crit: true, co: 19 },
)}
${box('Remember', 'There is no schema validator in Redis. Your team’s written convention <b>is</b> the schema.', 'lam')}`,
  },

  {
    t: 'What a key actually costs: 100,000 short vs long names',
    body: `
${redisCli(`redis-cli FLUSHDB
redis-cli INFO memory | grep used_memory:
for i in $(seq 1 100000); do echo "SET u:$i 1"; done | redis-cli --pipe >/dev/null
redis-cli INFO memory | grep used_memory:
redis-cli MEMORY USAGE u:1
# Same 100,000 values, long descriptive key names
redis-cli FLUSHDB >/dev/null
for i in $(seq 1 100000); do echo "SET application:cache:user:profile:data:$i 1"; done \\
  | redis-cli --pipe >/dev/null
redis-cli INFO memory | grep used_memory:
redis-cli MEMORY USAGE application:cache:user:profile:data:1`, { sm: true })}
<div class="hai" style="align-items:stretch">${term(`used_memory:1073664
used_memory:9418432
(integer) 56`, { sm: true, hl: [2, 3], title: '1) 100k short keys (u:i)' })}${term(`used_memory:14204288
(integer) 96`, { sm: true, hl: [1, 2], title: '2) 100k long descriptive keys' })}</div>
${box('Real measurement', '100,000 short <code class="i">u:i</code> keys took <b>+8.3 MB</b> (56 B/key). Long descriptive names added only <b>+4.8 MB</b> more (96 B/key) — real, but rarely the bottleneck.', 'lam')}`,
  },

  {
    t: 'Inside the ~83-byte per-key overhead',
    body: `
${memoryAnatomySvg()}
${two(
  box('Fixed overhead dominates', '100,000 tiny keys cost <b>8.3 MB</b> regardless of their values: every key carries a dict entry, a <code class="i">robj</code>, an SDS header and allocator padding.', ''),
  box('Fix for millions of tiny keys', 'The fix is <b>not</b> shorter cryptic names — it is <b>fewer keys</b>, by grouping related fields into <b>Hashes</b> (Chapter 5).', 'xanh'),
)}`,
  },

  {
    t: 'Three rules that survive contact with production',
    body: `
${icards([
  [icoTrash, '1 · The prefix says what may be deleted', `${c('cache:')} is disposable, ${c('session:')} is not. At 3 a.m., knowing “everything under ${c('cache:')} can go” beats any clever scheme.`],
  [icoTag, '2 · Version anything whose shape can change', `${c('cache:v2:feed:home')} → bump to ${c('v3')}: old keys expire on their own, new keys write fresh — zero migration or mixed reads.`],
  [icoShield, '3 · Never put unbounded user input in a key', `${c('search:${query}')} is a memory leak. Hash the input, cap the length, and always set a TTL — or an attacker fills RAM for free.`],
], 1, { fs: 20 })}
${box('Why these three?', 'Good key names do not just look neat in dev — they make <b>incident recovery</b>, <b>format changes</b> and <b>abuse defense</b> routine.', 'lam')}`,
  },

  {
    t: 'Rules 1 & 2 in code: disposability & versioning',
    body: `
${versionCutoverSvg()}
${two(
  js(`// Versioned-prefix pattern: format changes are free
const CACHE_VERSION = 'v3'; // bump when shape changes
const feedKey = (userId, page) =>
  \`cache:\${CACHE_VERSION}:feed:\${userId}:p\${page}\`;`, { sm: true, hl: [2] }),
  cot(
    box('Migration becomes 1 constant', 'No backfill script, no dual-read bugs. Rollback is just reverting <code class="i">CACHE_VERSION</code>.', 'xanh'),
    box('Rule 1 at 3 a.m.', 'The <code class="i">cache:</code> prefix tells ops every key under it is disposable.', 'lam'),
  ),
  'r64',
)}`,
  },

  {
    t: 'Rule 3 & Pitfall: unbounded user input in a key',
    body: `
${unboundedAttackSvg()}
${two(
  js(`// Bounded keys from unbounded input
import { createHash } from 'crypto';
const searchKey = (q) =>
  \`cache:v1:search:\${createHash('sha256')
    .update(q).digest('hex').slice(0, 16)}\`;`, { sm: true, hl: [4, 5] }),
  box('Two mandatory habits', '<ul style="margin:4px 0 0;font-size:19px"><li><b>Hash input</b> to fixed length (16 hex chars) so no key can be huge</li><li><b>Set a TTL</b> on <i>every</i> user-input key — no exceptions</li><li>Cannot name a TTL? Then do not key it on user input at all</li></ul>', 'xanh'),
  'r64',
)}`,
  },

  {
    t: 'How WRONGTYPE actually happens',
    body: `
${runRedis(`redis-cli SET user:1042 "a string"
redis-cli HSET user:1042 name "Cường"
redis-cli TYPE user:1042
redis-cli DEL user:1042 >/dev/null
redis-cli HSET user:1042 name "Cường"
redis-cli TYPE user:1042`, `OK
(error) WRONGTYPE Operation against a key holding the wrong kind of value
string
(integer) 1
hash`, { hl: [2], hlOut: [2] })}
${two(
  box('Two features, one key', 'One feature stored a JSON string at <code class="i">user:1042</code>; another wanted a hash at <code class="i">user:1042</code>. Neither looks wrong in isolation.', 'do2'),
  box('Only visible together', 'Both pass unit tests alone — the <code class="i">WRONGTYPE</code> error appears only when both run against the same Redis.', 'lam'),
)}`,
  },

  {
    t: 'Preventing WRONGTYPE: fix the name, not the code',
    body: `
${wrongTypeSvg()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Defensive code around a shared key</b></p>
<p style="font-size:19px;margin:6px 0 0">Calling <code class="i">TYPE</code> or <code class="i">DEL</code> before every write adds extra round trips, complicates every caller, and silently wipes the other feature’s data.</p>`,
  `<p style="font-size:20px;margin:0"><b>Make the shape visible in the name</b></p>
<p style="font-size:19px;margin:6px 0 0">Use <code class="i">user:1042:json</code> and <code class="i">user:1042:h</code> — or better, distinct namespaces per feature — and record them in README.</p>`,
  '✗ Wrong: defensive code',
  '✓ Right: naming convention',
)}`,
  },

  {
    t: 'Key length: spotting oversized keys in a live keyspace',
    body: `
${runRedis(`redis-cli SET "$(head -c 300 /dev/urandom | base64 | tr -d '\\n')" v
redis-cli DBSIZE
redis-cli --scan | awk '{print length($0)}' | sort -rn | head -3
redis-cli MEMORY USAGE "$(redis-cli --scan \\
  | awk '{print length($0), $0}' | sort -rn | head -1 | cut -d' ' -f2-)"`, `OK
100001
400
44
44
(integer) 464`, { hlOut: [3, 6] })}
${two(
  box('512 MB limit ≠ good idea', 'A key can technically be <b>512 MB</b> (same as a value). That is never useful and always a bug — a <b>400-byte</b> key already takes <b>464 bytes</b>.', 'do2'),
  box('Long keys cost twice', 'Once in <b>RAM</b> per key, and once on the <b>wire</b> per command: a 200 B key sent 1M times/day wastes <b>200 MB/day</b> of network.', ''),
)}`,
  },

  {
    t: 'Key length trade-offs: where it stops mattering',
    body: `
${bang(
  ['Style', 'Example', 'Trade-off', 'Verdict'],
  [
    ['Over-shortened', c('u:1042:p'), 'Saves 12 B; costs every future reader 10 s of confusion', 'Avoid unless millions of keys + measurement'],
    ['Readable & flat', c('user:1042:profile'), 'Clear owner, easy SCAN, modest bytes', '<b>Default choice</b>'],
    ['Long raw URL/ID', `${c('cache:url:https://…')} (300 chars)`, 'Double cost (RAM + wire), ugly logs', 'Hash to <b>16 hex chars</b> (sha256)'],
    ['Unbounded input', c('cache:search:{query}'), 'Unbounded key count → OOM / evicts hot keys', 'Hash + cap + <b>mandatory TTL</b>'],
  ],
  { crit: true, hl: [1], co: 19 },
)}
${box('Do not over-optimise early', 'Readable names win until you have <b>millions of keys</b> and a <b>measurement</b> proving key length matters. A 16-char hash of a 300-char URL keeps practical uniqueness and readable logs.', 'xanh')}`,
  },

  {
    t: 'Redis Cluster preview: mind the hash tag {…}',
    body: `
${clusterHashTagSvg()}
${box('How Cluster routes keys (Chapter 11)', 'In Redis Cluster, the slot is computed from the whole key — or from the substring inside <code class="i">{}</code> if present. Wrap the shared id (<code class="i">user:{1042}:profile</code>, <code class="i">user:{1042}:sessions</code>) so related keys land on the same node for multi-key operations.', 'lam')}`,
  },

  {
    t: 'Exercise: design a six-feature keyspace',
    body: `
${two(
  cot(
    `<p style="margin:0;font-size:21px"><b>Name keys for 6 features</b> (disposable? versioned? hashed + TTL?):</p>`,
    `<ol style="font-size:21px;gap:8px">
<li>Profile hash for user 42</li>
<li>Login session for user 42</li>
<li>Cached home feed, page 1</li>
<li>Search cache for raw query <i>q</i></li>
<li>Rate limit for IP 1.2.3.4 (60s)</li>
<li>Lock for order 901</li>
</ol>`,
  ),
  bang(
    ['#', 'Suggested key', 'Rules applied'],
    [
      ['1', c('user:42:profile'), 'entity:id:field (hash)'],
      ['2', c('session:42'), 'non-disposable prefix'],
      ['3', c('cache:v1:feed:home:p1'), 'disposable + versioned'],
      ['4', c('cache:v1:search:<h16>'), 'sha256(q)[:16] + TTL'],
      ['5', c('ratelimit:ip:1.2.3.4:60'), 'own prefix + 60s TTL'],
      ['6', c('lock:order:901'), 'own prefix + lease TTL'],
    ],
    { crit: true, co: 19 },
  ),
  'r46',
)}
${box('Cluster check', 'If user 42 needs multi-key ops across profile and sessions in Redis Cluster, wrap the id: <code class="i" style="white-space:nowrap">user:{42}:profile</code> and <code class="i" style="white-space:nowrap">user:{42}:sessions</code>.', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Do colons create folders in Redis, and why is <code class="i">user:1042:sessions</code> better than <code class="i">sessions:user:1042</code>?</li>
<li>You have millions of tiny keys and tight RAM. Why is shortening key names rarely the real fix — and what is?</li>
<li>Why is <code class="i">cache:search:{query}</code> dangerous in production, and what two habits prevent it?</li>
</ol>
${box('Answers', '1) No — flat dictionary; putting the entity first lets <code class="i">SCAN user:1042:*</code> match cleanly. 2) Fixed overhead is ~83 B/key — the fix is <b>fewer keys</b> via Hashes (Ch 5). 3) Distinct inputs fill RAM (refusing writes or evicting hot keys); always <b>hash + set a TTL</b>.', 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>Key name = schema</b> — no <code class="i">ALTER TABLE</code>; write patterns down early</li>
<li><b>Colon convention</b>: flat string, specific last, one prefix per concern</li>
<li><b>~83 B overhead/key</b>: fix millions of tiny keys with Hashes, not cryptic names</li>
<li><b>Version shapes</b> (<code class="i">v2</code> → <code class="i">v3</code>); prevent <code class="i">WRONGTYPE</code> by naming</li>
<li><b>User-input keys</b>: always <b>hash + cap + TTL</b>; <code class="i">{id}</code> tags for Cluster</li>
</ul>
${box('Practice & Next', 'Keyspace lab on <b>cuongthai.com/code-lab</b> · Connected: <b>Node.js 12.3</b> · Next in Ch 2: <b>TTL and expiration</b>.', 'lam')}`,
  },
]);
