/**
 * rds-03-2 — Redis · Chapter 3 · Lesson 3.2 "Counters that cannot go wrong".
 * Source: courses/redis · Chapter 3 — Strings · Lesson 3.2.
 * All redis-cli / Node.js snippets and outputs come verbatim from the source lesson.
 */
import { lamDeck, redisCli, js, runRedis, bang, two, cot, box, steps, cards, icards, iconSvg, flow, kw, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-03-2',
  code: 'RDS 3.2',
  title: 'Counters that cannot go wrong',
  sub: 'Atomic INCR · INCRBYFLOAT trap · time-window buckets · EXPIRE NX',
};

/* SVG 1 (Slide 3): Everyday analogy — two clerks overwriting one tally board vs one single-lane turnstile. */
const turnstileSvg = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="6" width="526" height="258" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Two clerks, one tally board</text>
  <rect x="28" y="58" width="128" height="90" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="92" y="88" text-anchor="middle" font-size="24">🧑‍💼</text>
  <text x="92" y="114" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Clerk A</text>
  <text x="92" y="136" text-anchor="middle" font-size="16" fill="#666">reads 100</text>
  <rect x="200" y="54" width="142" height="98" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="271" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Tally board</text>
  <text x="271" y="114" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">100 → 101</text>
  <text x="271" y="140" text-anchor="middle" font-size="16" fill="#a52a1d">overwrite!</text>
  <rect x="386" y="58" width="128" height="90" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="450" y="88" text-anchor="middle" font-size="24">👩‍💼</text>
  <text x="450" y="114" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Clerk B</text>
  <text x="450" y="136" text-anchor="middle" font-size="16" fill="#666">reads 100</text>
  <line x1="158" y1="103" x2="196" y2="103" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <line x1="384" y1="103" x2="346" y2="103" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <text x="271" y="198" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Both write 101 → 1 visitor vanishes</text>
  <text x="271" y="230" text-anchor="middle" font-size="17" fill="#555">The total looks plausible — and is quietly wrong</text>

  <rect x="576" y="6" width="526" height="258" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">One single-lane turnstile</text>
  <rect x="598" y="58" width="136" height="90" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="666" y="96" text-anchor="middle" font-size="26">🚶 🚶</text>
  <text x="666" y="130" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Single line</text>
  <rect x="774" y="54" width="142" height="98" rx="10" fill="#2f7d4f"/>
  <text x="845" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Turnstile</text>
  <text x="845" y="114" text-anchor="middle" font-size="17" fill="#e6f5ec">1 click per</text>
  <text x="845" y="138" text-anchor="middle" font-size="17" fill="#e6f5ec">person</text>
  <rect x="956" y="58" width="124" height="90" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="1018" y="96" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">101</text>
  <text x="1018" y="130" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">→ 102</text>
  <line x1="736" y1="103" x2="770" y2="103" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <line x1="918" y1="103" x2="952" y2="103" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <text x="839" y="198" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">One step at a time → 102 exact</text>
  <text x="839" y="230" text-anchor="middle" font-size="17" fill="#555">No locks needed when only one step runs at once</text>
</svg>`;

/* SVG 2 (Slide 4): Interleaved GET+SET race vs single-threaded INCR queue. */
const raceVsIncr = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
  <defs>
    <marker id="mRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="6" width="530" height="306" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="273" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Read-modify-write in app (GET + SET)</text>
  <rect x="28" y="54" width="160" height="36" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="108" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Process A</text>
  <rect x="218" y="54" width="110" height="36" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="273" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">views</text>
  <rect x="358" y="54" width="160" height="36" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="438" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Process B</text>

  <rect x="28" y="104" width="160" height="36" rx="6" fill="#fff" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="108" y="128" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">GET → 100</text>
  <circle cx="273" cy="122" r="20" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="273" y="128" text-anchor="middle" font-size="16" font-weight="800" fill="#333" font-family="Menlo,monospace">100</text>
  <rect x="358" y="104" width="160" height="36" rx="6" fill="#fff" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="438" y="128" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">GET → 100</text>

  <rect x="28" y="152" width="160" height="36" rx="6" fill="#fff" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="108" y="176" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">100 + 1 = 101</text>
  <rect x="358" y="152" width="160" height="36" rx="6" fill="#fff" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="438" y="176" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">100 + 1 = 101</text>

  <rect x="28" y="200" width="160" height="36" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="108" y="224" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">SET 101</text>
  <line x1="190" y1="218" x2="248" y2="218" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mRed)"/>
  <circle cx="273" cy="218" r="20" fill="#c0392b"/>
  <text x="273" y="224" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Menlo,monospace">101</text>
  <line x1="356" y1="218" x2="298" y2="218" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mRed)"/>
  <rect x="358" y="200" width="160" height="36" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="438" y="224" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">SET 101</text>

  <rect x="28" y="254" width="490" height="40" rx="8" fill="#c0392b"/>
  <text x="273" y="280" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">2 increments ran, final value = 101 → 1 update LOST</text>

  <rect x="572" y="6" width="530" height="306" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Redis INCR (one thread, indivisible)</text>
  <rect x="594" y="84" width="128" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="658" y="112" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Process A</text>
  <rect x="594" y="164" width="128" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="658" y="192" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Process B</text>

  <line x1="724" y1="106" x2="770" y2="124" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mGrn)"/>
  <line x1="724" y1="186" x2="770" y2="196" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mGrn)"/>

  <rect x="776" y="54" width="306" height="184" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="929" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Redis: 1 thread · 1 command</text>
  <rect x="794" y="96" width="270" height="58" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="929" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">1) A: INCR views</text>
  <text x="929" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">100 → 101</text>
  <rect x="794" y="166" width="270" height="58" rx="8" fill="#e6f5ec" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="929" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">2) B: INCR views</text>
  <text x="929" y="214" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">101 → 102</text>

  <rect x="594" y="254" width="488" height="40" rx="8" fill="#2f7d4f"/>
  <text x="838" y="280" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">2 increments ran, final value = 102 → ZERO lost</text>
</svg>`;

/* SVG 3 (Slide 8): Memory encoding & 64-bit signed integer bounds. */
const intEncodingSvg = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <rect x="8" y="8" width="338" height="226" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="177" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">0 … 9,999</text>
  <text x="177" y="68" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Shared integer pool</text>
  <rect x="30" y="84" width="294" height="72" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="177" y="114" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">robj → shared object</text>
  <text x="177" y="142" text-anchor="middle" font-size="16" fill="#555">0 bytes extra allocation</text>
  <text x="177" y="186" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Cheapest thing in Redis</text>
  <text x="177" y="212" text-anchor="middle" font-size="16" fill="#666">keeps int encoding</text>

  <rect x="366" y="8" width="376" height="226" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="554" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">10,000 … ±9.2 × 10¹⁸</text>
  <text x="554" y="68" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">64-bit signed integer</text>
  <rect x="388" y="84" width="332" height="72" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="554" y="114" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">8-byte int inside robj</text>
  <text x="554" y="142" text-anchor="middle" font-size="16" fill="#555">no string buffer allocated</text>
  <text x="554" y="186" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Huge headroom in practice</text>
  <text x="554" y="212" text-anchor="middle" font-size="16" fill="#666">keeps int encoding</text>

  <rect x="762" y="8" width="340" height="226" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="932" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Overflow or "abc"</text>
  <text x="932" y="68" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Fails loudly — never guesses</text>
  <rect x="784" y="84" width="296" height="72" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="932" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">ERR … would overflow</text>
  <text x="932" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">ERR … not an integer</text>
  <text x="932" y="186" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">No silent wrap-around</text>
  <text x="932" y="212" text-anchor="middle" font-size="16" fill="#666">no silent string coercion</text>
</svg>`;

/* SVG 4 (Slide 10): Why INCRBYFLOAT prints "0.3" while hiding binary error. */
const floatPipelineSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="12" width="318" height="156" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="167" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Stored as long double</text>
  <text x="167" y="86" text-anchor="middle" font-size="25" font-weight="800" fill="#262626" font-family="Menlo,monospace">0.1 + 0.2</text>
  <text x="167" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">0.30000000000000004…</text>
  <text x="167" y="150" text-anchor="middle" font-size="16" fill="#555">binary error is still there</text>

  <line x1="328" y1="90" x2="386" y2="90" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arO)"/>

  <rect x="392" y="12" width="324" height="156" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="554" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Redis formats output</text>
  <text x="554" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#262626">17 significant digits</text>
  <text x="554" y="116" text-anchor="middle" font-size="18" fill="#555">+ strip trailing zeros</text>
  <text x="554" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">error is hidden, not absent</text>

  <line x1="718" y1="90" x2="776" y2="90" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arO)"/>

  <rect x="782" y="12" width="320" height="156" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="942" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">3. What Redis prints</text>
  <text x="942" y="86" text-anchor="middle" font-size="28" font-weight="800" fill="#262626" font-family="Menlo,monospace">"0.3"</text>
  <text x="942" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">-0.30000000000000004 → "0"</text>
  <text x="942" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">fails bank reconciliation!</text>

  <text x="555" y="198" text-anchor="middle" font-size="17" fill="#555">Friendlier print than JavaScript’s 0.30000000000000004 — same floating-point math underneath.</text>
</svg>`;

/* SVG 5 (Slide 11): Time-window bucket keys + TTL + single MGET read. */
const timeBucketsSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="arT" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#777"/></marker>
  </defs>
  <text x="36" y="24" font-size="18" font-weight="700" fill="#404040">minute = floor(unix_timestamp / 60)  →  bucket goes straight into the key name</text>
  <line x1="36" y1="44" x2="1068" y2="44" stroke="#999" stroke-width="3.5" marker-end="url(#arT)"/>

  <circle cx="195" cy="44" r="7" fill="#336791"/>
  <rect x="36" y="64" width="318" height="128" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="195" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">views:m:29783362</text>
  <text x="195" y="138" text-anchor="middle" font-size="34" font-weight="800" fill="#262626" font-family="Menlo,monospace">"412"</text>
  <rect x="115" y="152" width="160" height="28" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="195" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">TTL 3600s</text>

  <circle cx="555" cy="44" r="7" fill="#336791"/>
  <rect x="396" y="64" width="318" height="128" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">views:m:29783363</text>
  <text x="555" y="138" text-anchor="middle" font-size="34" font-weight="800" fill="#262626" font-family="Menlo,monospace">"388"</text>
  <rect x="475" y="152" width="160" height="28" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="555" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">TTL 3600s</text>

  <circle cx="915" cy="44" r="7" fill="#2f7d4f"/>
  <rect x="756" y="64" width="318" height="128" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="915" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">views:m:29783364</text>
  <text x="915" y="138" text-anchor="middle" font-size="34" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">"1"</text>
  <rect x="795" y="152" width="240" height="28" rx="14" fill="#e6f5ec" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="915" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">current · INCR + EXPIRE</text>

  <path d="M36,202 L36,216 L1074,216 L1074,202" fill="none" stroke="#2f7d4f" stroke-width="3"/>
  <line x1="555" y1="216" x2="555" y2="230" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="215" y="230" width="680" height="36" rx="8" fill="#2f7d4f"/>
  <text x="555" y="254" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">One MGET fetches all buckets in 1 round trip (missing = nil → 0)</text>
</svg>`;

/* SVG 6 (Slide 15): Two ways "if (count === 1) EXPIRE" leaks immortal keys. */
const ttlPitfallSvg = () => `<svg viewBox="0 0 1110 256" width="1110" height="256" font-family="Arial">
  <defs>
    <marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="6" width="536" height="244" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="276" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Failure 1: Process crashes in the gap</text>
  <rect x="30" y="50" width="492" height="40" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="276" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">1. INCR key → returns 1 (no TTL yet)</text>
  <line x1="276" y1="90" x2="276" y2="108" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arD)"/>
  <rect x="30" y="112" width="492" height="40" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="276" y="138" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">2. Process dies before EXPIRE runs</text>
  <line x1="276" y1="152" x2="276" y2="170" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arD)"/>
  <rect x="30" y="174" width="492" height="60" rx="8" fill="#c0392b"/>
  <text x="276" y="199" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">3. Next INCR returns 2 — never 1 again!</text>
  <text x="276" y="223" text-anchor="middle" font-size="16" fill="#ffe6e3">Nothing retries EXPIRE → key lives forever</text>

  <rect x="566" y="6" width="536" height="244" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="834" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Failure 2: Second writer in the window</text>
  <rect x="588" y="50" width="492" height="40" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="834" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">1. Two writers hit the new counter concurrently</text>
  <line x1="834" y1="90" x2="834" y2="108" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arD)"/>
  <rect x="588" y="112" width="492" height="40" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="834" y="138" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">2. Creation window missed → EXPIRE skipped</text>
  <line x1="834" y1="152" x2="834" y2="170" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arD)"/>
  <rect x="588" y="174" width="492" height="60" rx="8" fill="#c0392b"/>
  <text x="834" y="199" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">3. Silent residue accumulates for months</text>
  <text x="834" y="223" text-anchor="middle" font-size="16" fill="#ffe6e3">INFO keyspace: keys vs expires drifts apart</text>
</svg>`;

/* SVG 7 (Slide 16): Proportional bar showing real INFO keyspace leak (14,417 expires vs 128,394 leaked). */
const keyspaceBarSvg = () => `<svg viewBox="0 0 1110 108" width="1110" height="108" font-family="Arial">
  <text x="6" y="42" font-size="19" font-weight="800" fill="#262626">INFO keyspace</text>
  <rect x="170" y="16" width="94" height="38" rx="6" fill="#2f7d4f"/>
  <rect x="260" y="16" width="842" height="38" rx="6" fill="#c0392b"/>
  <rect x="260" y="16" width="8" height="38" fill="#c0392b"/>
  <text x="682" y="41" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">128,394 keys with NO TTL (immortal counter leak)</text>
  <circle cx="180" cy="82" r="7" fill="#2f7d4f"/>
  <text x="196" y="88" font-size="18" font-weight="700" fill="#1f6b40">expires = 14,417 (have TTL)</text>
  <circle cx="516" cy="82" r="7" fill="#c0392b"/>
  <text x="532" y="88" font-size="18" font-weight="700" fill="#a52a1d">keys = 142,811 total → gap = 128,394 leaked keys</text>
</svg>`;

/* Thin-stroke icons for icards. */
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#2f7d4f');
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791');
const icoAlert = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b');
const icoClock = iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#e08a1e');
const icoEye = iconSvg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', '#336791');
const icoGrid = iconSvg('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>', '#2f7d4f');
const icoArchive = iconSvg('<polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 3 — Strings', bai: '3.2' }, [
  {
    cover: true,
    t: 'Counters that<br>cannot go wrong',
    sub: 'Atomic INCR, the INCRBYFLOAT trap, time-window buckets,<br>and counters that never leak memory.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
<p style="margin:0;font-size:23px">Counting is the operation most likely to be <b>quietly wrong</b> in a distributed system — and the one Redis makes trivially correct.</p>
${icards([
  [icoBolt, 'Atomic INCR', 'Why 50 parallel clients doing 10,000 increments get <b>exactly 10,000</b> without locks or transactions.'],
  [icoLayers, 'The whole family', `${c('INCR')}, ${c('DECR')}, ${c('INCRBY')}, ${c('HINCRBY')}, ${c('ZINCRBY')} — plus 64-bit bounds and ${c('int')} encoding.`],
  [icoAlert, 'The float trap', `Why ${c('INCRBYFLOAT')} prints ${c('"0.3"')} yet hides binary error — and how to store money safely.`],
  [icoClock, 'Time windows & TTLs', `Bucketed keys, ${c('MGET')}, hashes, ${c('EXPIRE … NX')}, and catching immortal-key leaks.`],
], 2, { fs: 20 })}
${box('Recall Lesson 1.1', 'Redis runs commands on <b>one thread, one command at a time</b>. A single command turns read–modify–write into one indivisible step — no locks, no retry loop, no lost update.', 'lam')}`,
  },

  {
    t: 'Everyday example: two clerks vs one turnstile',
    body: `
${turnstileSvg()}
<p style="font-size:23px;margin:0">When two workers read a shared number, add 1 in their own heads, and write it back, <b>one update overwrites the other</b>. A single-lane turnstile forces every increment through one indivisible click.</p>
${two(
  box('Why app-side counting fails', 'Under load, lost increments change every run — the number stays <b>plausible</b>, so nobody notices until an audit.', 'do2'),
  box('Why Redis INCR wins', 'Redis is that turnstile: one command executes completely before the next command starts.', 'xanh'),
)}`,
  },

  {
    t: 'Why read-modify-write silently drops updates',
    body: `
${raceVsIncr()}
${two(
  box('No locks or SELECT … FOR UPDATE', 'With application GET + SET you would need locks, transactions, or retry loops just to add 1 safely.', 'do2'),
  box('One command = atomic', `${kw('INCR', 'atomic integer increment')} — read, add 1, and write happen in a single uninterruptible step.`, 'xanh'),
)}`,
  },

  {
    t: 'The bug INCR does not have — proved on a real server',
    body: `
${vsd(
  js(`const n = Number(await redis.get('views')) || 0;
await redis.set('views', n + 1); // both → 101`, { sm: true }),
  js(`await redis.incr('views'); // 101, then 102
// one command, one thread, indivisible`, { sm: true }),
  '✗ Application GET + SET (lost update)',
  '✓ Atomic Redis INCR',
)}
${runRedis(`# Prove it: 50 parallel shells, 200 increments each
redis-cli SET views 0
for i in $(seq 1 50); do
  ( for j in $(seq 1 200); do echo "INCR views"; done | redis-cli --pipe >/dev/null ) &
done; wait
redis-cli GET views`, `OK
"10000"`, { hlOut: [2] })}
${box('Exactly 10,000, every single time', 'The GET + SET version loses hundreds of increments — a <b>different</b> number every run. The count stays plausible, just wrong.', 'xanh')}`,
  },

  {
    t: 'The whole counter family in action',
    body: `
${runRedis(`redis-cli SET n 100
redis-cli INCR n; redis-cli DECR n
redis-cli INCRBY n 25; redis-cli DECRBY n 10
redis-cli INCRBYFLOAT n 0.5
redis-cli HSET stats views 0 >/dev/null; redis-cli HINCRBY stats views 3
redis-cli ZADD board 0 alice >/dev/null; redis-cli ZINCRBY board 10 alice
redis-cli SET s "abc"; redis-cli INCR s`, `(integer) 101
(integer) 100
(integer) 125
(integer) 115
"115.5"
(integer) 3
"10"
(error) ERR value is not an integer or out of range`, { hl: [4, 5, 6, 7], hlOut: [5, 6, 7, 8] })}
${box('Same atomicity across types', `String (${c('INCR')}/${c('INCRBY')}), Hash (${c('HINCRBY')}), and Sorted Set (${c('ZINCRBY')}) all execute atomically in one step — and non-numeric strings fail loudly.`, 'lam')}`,
  },

  {
    t: 'Counter commands cheat sheet',
    giua: true,
    body: `
${bang(
  ['Command', 'Data type', 'Step', 'Typical use'],
  [
    [`${c('INCR')} / ${c('DECR')}`, 'String', '+1 / −1 (int64)', 'Page views, quota clicks, inventory'],
    [`${c('INCRBY')} / ${c('DECRBY')}`, 'String', '+k / −k (int64)', 'Batch counts, balances in minor units (cents)'],
    [`${c('INCRBYFLOAT')}`, 'String', '+f (long double)', 'Averages, rates, scores — <b>never money</b>'],
    [`${c('HINCRBY')}`, 'Hash field', '+k (int64)', 'Many related counters in one key (Ch 5)'],
    [`${c('ZINCRBY')}`, 'Sorted Set', '+f (double score)', 'Live leaderboards and rankings (Ch 4)'],
  ],
  { crit: true, co: 21, hl: [2] },
)}
${box('Missing key means zero', `${c('INCR')} on a key that does not exist <b>creates it at 1</b>. No initialization step and no “if not exists” check — counters are a one-liner.`, 'xanh')}`,
  },

  {
    t: 'Under the hood: int encoding, bounds & strict errors',
    body: `
${intEncodingSvg()}
${cards([
  ['Missing key → 1', `Calling ${c('INCR')} on an absent key initializes it to 0 and increments to <b>1</b> automatically.`],
  ['64-bit signed bounds', `Range is <b>±9.2 × 10<sup>18</sup></b>. Exceeding it returns ${c('increment or decrement would overflow')} — never silent wrap-around.`],
  ['Strict type check', `${c('INCR')} on ${c('"abc"')} errors immediately. Redis never coerces strings, surfacing bugs right away.`],
], 3)}`,
  },

  {
    t: 'Floats, and the trap inside INCRBYFLOAT',
    body: `
${runRedis(`redis-cli SET bal 0
redis-cli INCRBYFLOAT bal 0.1
redis-cli INCRBYFLOAT bal 0.2
redis-cli GET bal
redis-cli INCRBYFLOAT bal -0.30000000000000004
redis-cli GET bal`, `"0.1"
"0.3"
"0.3"
"0"
"0"`, { hl: [2, 3, 5], hlOut: [2, 4] })}
<ul style="font-size:23px">
<li>Redis prints ${c('"0.3"')} — friendlier than JavaScript’s ${c('0.30000000000000004')}</li>
<li>Subtracting <b class="do">-0.30000000000000004</b> yields <b class="do">"0"</b> — binary drift is still underneath</li>
</ul>
${box('Never use INCRBYFLOAT for money', `Fine for averages, rates, and scores where the 18th digit does not matter; <b>wrong</b> for anything reconciled against a bank statement.`, 'do2')}`,
  },

  {
    t: 'Why "0.3" hides the drift — and how to store money',
    body: `
${floatPipelineSvg()}
${vsd(
  `<p style="font-size:20px;margin:0">Store dollars with ${c('INCRBYFLOAT')}</p>
${redisCli(`INCRBYFLOAT bal 0.1
INCRBYFLOAT bal 0.2   # hidden long double drift`, { sm: true })}
<p style="font-size:18px;margin:6px 0 0">Formatted to 17 digits — drift hides until reconciliation fails.</p>`,
  `<p style="font-size:20px;margin:0">Store integer minor units with ${c('INCRBY')}</p>
${redisCli(`INCRBY bal_cents 10
INCRBY bal_cents 20   # exact integer: 30 cents`, { sm: true })}
<p style="font-size:18px;margin:6px 0 0">Exact 64-bit integer math; format dollars only for display.</p>`,
  '✗ Wrong for money',
  '✓ Right for money',
)}`,
  },

  {
    t: 'Counting per time window: put the bucket in the key',
    body: `
${timeBucketsSvg()}
${two(
  box('Zero read-time arithmetic', `Divide the Unix timestamp by window size: ${c('now / 60')} for minutes, ${c('now / 3600')} for hours, ${c('YYYY-MM-DD')} for days. Buckets never collide.`, 'lam'),
  box('One MGET for an entire hour', `Reading 60 minute buckets takes <b>one round trip</b> (Lesson 1.4). Missing buckets return ${c('nil')}, which cleanly means <b>0</b>.`, 'xanh'),
)}`,
  },

  {
    t: 'Time-window counters on a real server',
    body: `
${runRedis(`# One key per bucket, and the TTL does the cleanup
now=$(date +%s); minute=$(( now / 60 )); hour=$(( now / 3600 ))
redis-cli INCR "views:m:$minute"; redis-cli EXPIRE "views:m:$minute" 3600
redis-cli INCR "views:h:$hour";   redis-cli EXPIRE "views:h:$hour"   604800
redis-cli INCR "views:d:$(date +%F)"
# Reading a range of buckets is one MGET
redis-cli MGET "views:m:$((minute-2))" "views:m:$((minute-1))" "views:m:$minute"`, `(integer) 1
(integer) 1
(integer) 1
(integer) 1
(integer) 1
1) "412"
2) "388"
3) "1"`, { hl: [3, 4, 7], hlOut: [6, 7, 8] })}
${box('TTL cleans up old windows automatically', `Minute keys expire after <b>3,600s</b> (1 hour), hour keys after <b>604,800s</b> (7 days) — no manual delete loop required.`, 'xanh')}`,
  },

  {
    t: 'Four design choices for time-window counters',
    body: `
${flow([
  { t: '1. Bucket in key', s: 'views:m:29783364', mau: '#336791' },
  { t: '2. Set TTL', s: 'EXPIRE on write', mau: '#e08a1e' },
  { t: '3. MGET range', s: '1 round trip · nil = 0', mau: '#2f7d4f' },
  { t: '4. Or 1 hash/day', s: 'HINCRBY 1,440 fields', mau: '#b85a2b' },
], { h: 136, fs: 21 })}
${bang(
  ['Aspect', 'One String key per minute', 'One Hash per day (Ch 5)'],
  [
    ['Command', `${c('INCR views:m:<minute>')}`, `${c('HINCRBY views:2026-08-22 <min> 1')}`],
    ['Keys per day', '1,440 keys', '<b class="xanh">1 key</b> (1,440 fields inside)'],
    ['TTL management', '1,440 TTLs to set', '<b class="xanh">1 single TTL</b> — cannot be partially applied'],
    ['Read full day', `Many ${c('MGET')} keys`, `One ${c('HGETALL')} returns the whole day`],
  ],
  { crit: true, co: 20 },
)}
${box('Memory & simplicity win', '1,440 fields inside one daily Hash use far less overhead than 1,440 separate keys — with only one TTL to manage.', 'xanh')}`,
  },

  {
    t: 'Production pattern: pipelined INCR + EXPIRE … NX',
    body: `
<p style="margin:0;font-size:22px">Pipeline both commands in app code so updating a counter and ensuring its TTL take <b>one round trip</b>.</p>
${two(
  js(`// Pipelined so it costs one round trip
export async function bump(metric, ttl = 3600) {
  const bucket = Math.floor(Date.now() / 60000);
  const key = \`views:\${metric}:m:\${bucket}\`;
  const p = redis.multi();
  p.incr(key);
  p.expire(key, ttl, 'NX'); // 7.0+: set once
  const [count] = await p.exec();
  return count;
}`, { hl: [5, 6, 7] }),
  cot(
    steps([
      `<b>One round trip</b>: ${c('multi()')} pipelines ${c('INCR')} and ${c('EXPIRE')} together.`,
      `<b>${c('EXPIRE … NX')} (Redis 7.0+)</b>: sets the TTL <b>only if none exists</b>.`,
      `<b>Call on every write</b>: idempotent, tiny cost, and no key can ever be missed.`,
    ]),
  ),
  'r64',
)}
${box('Running older than Redis 7.0?', `Pipeline an unconditional ${c('EXPIRE')} alongside ${c('INCR')} — resetting the expiry window is almost always acceptable for an active counter.`, 'lam')}`,
  },

  {
    t: 'Pitfall: setting TTL only when INCR returns 1',
    body: `
${ttlPitfallSvg()}
${vsd(
  js(`const count = await redis.incr(key);
if (count === 1) {
  await redis.expire(key, 3600); // can be skipped!
}`, { sm: true }),
  js(`const p = redis.multi();
p.incr(key);
p.expire(key, 3600, 'NX'); // safe on every write`, { sm: true }),
  '✗ Broken under crashes & races',
  '✓ Idempotent with EXPIRE … NX',
)}`,
  },

  {
    t: 'In production: counters that live forever',
    body: `
${runRedis(`redis-cli --scan --pattern 'views:m:*' | wc -l
redis-cli INFO keyspace`, `128394
db0:keys=142811,expires=14417,avg_ttl=1841203`, { hlOut: [1, 2] })}
${keyspaceBarSvg()}
${icards([
  [icoEye, 'Watch the ratio', `Track ${c('keys')} vs ${c('expires')} in ${c('INFO keyspace')} (Lesson 2.2) to spot TTL leaks early.`],
  [icoGrid, 'Collapse into a hash', 'One key per day with one field per minute has <b>exactly one TTL</b>.'],
  [icoArchive, 'Aggregate old buckets', `A nightly job sums minute buckets into a day total and ${c('UNLINK')}s the minutes.`],
], 3, { fs: 18 })}`,
  },

  {
    t: 'Exercise: design two counters without bugs',
    giua: true,
    body: `
<p style="margin:0;font-size:24px">Your app tracks <b>per-minute page views</b> for ${c('/pricing')} and a user’s <b>wallet balance</b> (adding $0.30).</p>
${steps([
  `Fix the lost-update bug in ${c('GET')} → ${c('n + 1')} → ${c('SET')}.`,
  `Write the safe minute-bucket increment + TTL commands so no key ever leaks.`,
  `Explain why ${c('INCRBYFLOAT')} is wrong for the wallet, and write the safe command for +$0.30.`,
])}
${two(
  redisCli(`# 1 & 2. Atomic bucket + leak-free TTL
MULTI
INCR views:pricing:m:29783364
EXPIRE views:pricing:m:29783364 3600 NX
EXEC
INCRBY wallet:42:cents 30   # 3. +$0.30`),
  box('Why each answer works', `1) ${c('INCR')} is atomic on Redis’s single thread — zero lost updates.<br>2) Pipelined ${c('EXPIRE … NX')} on every write prevents crash/race TTL leaks.<br>3) ${c('INCRBYFLOAT')} hides ${c('long double')} error; store integer cents instead.`, 'xanh'),
)}
${box('Production follow-up', `Read the last hour of buckets in one round trip with ${c('MGET')}, or collapse 1,440 daily minutes into one Hash (${c('HINCRBY')}) with a single TTL.`, 'lam')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why do 50 parallel clients running 200 ${c('INCR')}s each always produce <b>10,000</b> with no locks?</li>
<li>Redis prints ${c('"0.3"')} after adding 0.1 and 0.2 with ${c('INCRBYFLOAT')} — why is it still wrong for money?</li>
<li>What breaks in ${c('if (count === 1) EXPIRE key 3600')}, and how do you spot the leak in production?</li>
</ol>
${box('Answers', `1) One thread runs one command at a time — read–modify–write is indivisible. 2) Binary ${c('long double')} hides drift behind 17-digit formatting — store integer cents with ${c('INCRBY')}. 3) A crash or race skips ${c('EXPIRE')} forever; use ${c('EXPIRE … NX')} on every write and watch ${c('keys')} vs ${c('expires')} in ${c('INFO keyspace')}.`, 'xanh')}`,
  },

  {
    t: 'Summary & practice',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>${c('INCR')} is atomic</b> (1 thread, 1 command): 10,000 in → <b>10,000</b></li>
<li>App <b>read-modify-write</b> loses updates silently — plausible, wrong</li>
<li><b>Full family</b>: ${c('INCRBY')}, ${c('HINCRBY')}, ${c('ZINCRBY')} — missing = 0, int64</li>
<li><b>${c('INCRBYFLOAT')}</b> for scores/rates; <b>money → integer cents</b></li>
<li><b>Bucket in key</b> + ${c('EXPIRE … NX')}; watch ${c('keys')} vs ${c('expires')}</li>
</ul>
${box('Practice & connected lesson', `Code Lab exercises: <b>cuongthai.com/code-lab</b> · Official docs: <b>redis.io/docs/latest/commands/incr/</b> · Rate limiters &amp; locks in <b>Node.js Lesson 12.4</b>.`, 'lam')}`,
  },
]);
