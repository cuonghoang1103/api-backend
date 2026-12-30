/**
 * rds-04-4 — Redis · Chapter 4 · Lesson 4.4 "Sorted sets in practice: five patterns" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 4 · Lesson 4.4). Mọi lệnh và output đều lấy nguyên từ bài web.
 */
import {
  lamDeck, redisCli, js, term, runRedis, bang, two, box, cards, icards, iconSvg, hub, flow, vsd, c,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-04-4',
  code: 'RDS 4.4',
  title: 'Sorted sets in practice: five patterns',
  sub: 'leaderboards · delayed jobs · sliding windows · secondary indexes · autocomplete',
};

/* SVG 1: SQL full index scan vs Redis skip list span tower (Slide 5). */
const rankVsSql = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="470" height="280" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="245" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">SQL: COUNT(*) WHERE score &gt; ?</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#333">
    <rect x="65" y="62" width="380" height="32" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
    <text y="83"><tspan x="80">row 1</tspan><tspan x="184">score = 50000</tspan><tspan x="380">(+1)</tspan></text>
    <rect x="65" y="102" width="380" height="32" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
    <text y="123"><tspan x="80">row 2</tspan><tspan x="184">score = 49999</tspan><tspan x="380">(+1)</tspan></text>
    <rect x="65" y="142" width="380" height="32" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
    <text y="163"><tspan x="80">…</tspan><tspan x="184">…</tspan><tspan x="380">(+1)</tspan></text>
    <rect x="65" y="182" width="380" height="32" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
    <text y="203" font-weight="700"><tspan x="80">row 21847</tspan><tspan x="184">score = 39091</tspan><tspan x="344" fill="#a52a1d">← found</tspan></text>
  </g>
  <line x1="38" y1="68" x2="38" y2="206" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arR)"/>
  <text x="245" y="246" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Full index scan or window function</text>
  <text x="245" y="272" text-anchor="middle" font-size="17" fill="#666">O(N) — gets slower as the table grows</text>

  <rect x="510" y="8" width="590" height="280" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="805" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Redis: ZREVRANK (skip list spans)</text>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <text x="526" y="77" fill="#555">L2</text>
    <rect x="560" y="56" width="96" height="30" rx="6" fill="#336791"/>
    <text x="608" y="76" text-anchor="middle" fill="#fff">head</text>
    <line x1="656" y1="71" x2="766" y2="71" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
    <text x="705" y="59" text-anchor="middle" font-size="16" fill="#1f6b40">+20,000</text>
    <rect x="774" y="56" width="104" height="30" rx="6" fill="#2f7d4f"/>
    <text x="826" y="76" text-anchor="middle" fill="#fff">node A</text>

    <text x="526" y="139" fill="#555">L1</text>
    <line x1="826" y1="86" x2="826" y2="112" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
    <rect x="774" y="118" width="104" height="30" rx="6" fill="#2f7d4f"/>
    <text x="826" y="138" text-anchor="middle" fill="#fff">node A</text>
    <line x1="878" y1="133" x2="988" y2="133" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
    <text x="926" y="120" text-anchor="middle" font-size="16" fill="#1f6b40">+1,800</text>
    <rect x="996" y="118" width="90" height="30" rx="6" fill="#2f7d4f"/>
    <text x="1041" y="138" text-anchor="middle" fill="#fff">node B</text>

    <text x="526" y="201" fill="#555">L0</text>
    <line x1="1041" y1="148" x2="1041" y2="173" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
    <rect x="560" y="178" width="288" height="34" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
    <text x="704" y="200" text-anchor="middle" fill="#1f6b40">sum spans = 21,847</text>
    <rect x="876" y="178" width="210" height="34" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.2"/>
    <text x="981" y="200" text-anchor="middle" fill="#7a3d12">player:42 (+47)</text>
  </g>
  <text x="805" y="246" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">100K players ≈ 17 steps (3 ms)</text>
  <text x="805" y="272" text-anchor="middle" font-size="17" fill="#555">10M players ≈ 23 steps — O(log N)</text>
</svg>`;

/* SVG 2: Leaderboard 0-based rank slice & neighbours (Slide 6). */
const rankSlice = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="12" y="42" width="108" height="54" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="66" y="65" text-anchor="middle" fill="#245077">rank 0</text>
    <text x="66" y="87" text-anchor="middle" font-family="Arial" font-size="16" font-weight="400" fill="#555">1st place</text>

    <rect x="130" y="42" width="108" height="54" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="184" y="65" text-anchor="middle" fill="#245077">rank 1</text>
    <text x="184" y="87" text-anchor="middle" font-family="Arial" font-size="16" font-weight="400" fill="#555">2nd place</text>

    <text x="266" y="75" text-anchor="middle" font-size="22" fill="#888">…</text>

    <rect x="294" y="42" width="108" height="54" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="348" y="65" text-anchor="middle" fill="#245077">rank 9</text>
    <text x="348" y="87" text-anchor="middle" font-family="Arial" font-size="16" font-weight="400" fill="#555">10th</text>

    <text x="444" y="75" text-anchor="middle" font-size="22" fill="#888">· · ·</text>

    <rect x="486" y="42" width="112" height="54" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="542" y="75" text-anchor="middle" fill="#1f6b40">myRank-2</text>

    <rect x="608" y="42" width="112" height="54" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="664" y="75" text-anchor="middle" fill="#1f6b40">myRank-1</text>

    <rect x="730" y="38" width="118" height="62" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
    <text x="789" y="75" text-anchor="middle" fill="#b85a2b">myRank</text>

    <rect x="858" y="42" width="112" height="54" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="914" y="75" text-anchor="middle" fill="#1f6b40">myRank+1</text>

    <rect x="980" y="42" width="118" height="54" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="1039" y="75" text-anchor="middle" fill="#1f6b40">myRank+2</text>
  </g>
  <line x1="14" y1="24" x2="400" y2="24" stroke="#336791" stroke-width="2.5"/>
  <text x="207" y="18" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Top 10 · zRange(0, 9, REV)</text>
  <line x1="488" y1="24" x2="1096" y2="24" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="792" y="18" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Players around me · zRange(start, start + 4, REV)</text>
  <text x="555" y="136" text-anchor="middle" font-size="18" fill="#404040">Ranks are 0-based: add 1 before showing to a human — and null means “not ranked”, never “last”.</text>
</svg>`;

/* SVG 3: Three workers race on ZREM; exactly one gets 1 (Slide 9). */
const zremRace = () => `<svg viewBox="0 0 430 330" width="430" height="330" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arGr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="25" y="6" width="380" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="215" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">jobs:scheduled (due now)</text>
  <text x="215" y="56" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#555">"email:1042" read by 3 workers</text>

  <line x1="120" y1="70" x2="75" y2="112" stroke="#336791" stroke-width="2.5" marker-end="url(#arB)"/>
  <line x1="215" y1="70" x2="215" y2="112" stroke="#336791" stroke-width="2.5" marker-end="url(#arB)"/>
  <line x1="310" y1="70" x2="355" y2="112" stroke="#336791" stroke-width="2.5" marker-end="url(#arB)"/>

  <rect x="12" y="118" width="126" height="92" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="75" y="146" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Worker 1</text>
  <text x="75" y="172" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#1f6b40">ZREM → 1</text>
  <text x="75" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ wins claim</text>

  <rect x="152" y="118" width="126" height="92" rx="10" fill="#f6f6f6" stroke="#aaa" stroke-width="2"/>
  <text x="215" y="146" text-anchor="middle" font-size="18" font-weight="800" fill="#555">Worker 2</text>
  <text x="215" y="172" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#666">ZREM → 0</text>
  <text x="215" y="196" text-anchor="middle" font-size="16" fill="#777">skip</text>

  <rect x="292" y="118" width="126" height="92" rx="10" fill="#f6f6f6" stroke="#aaa" stroke-width="2"/>
  <text x="355" y="146" text-anchor="middle" font-size="18" font-weight="800" fill="#555">Worker 3</text>
  <text x="355" y="172" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#666">ZREM → 0</text>
  <text x="355" y="196" text-anchor="middle" font-size="16" fill="#777">skip</text>

  <line x1="75" y1="210" x2="75" y2="254" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arGr)"/>
  <rect x="12" y="260" width="406" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="215" y="286" text-anchor="middle" font-family="Menlo,monospace" font-size="17" font-weight="700" fill="#b85a2b">RPUSH queue:jobs "email:1042"</text>
  <text x="215" y="308" text-anchor="middle" font-size="16" fill="#555">No lock · no leader election · no coordination</text>
</svg>`;

/* SVG 4: Harmless read-to-claim gap vs fatal claim-to-push crash gap (Slide 10). */
const crashGap = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <defs>
    <marker id="arK" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="14" y="48" width="230" height="84" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="129" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1 · ZRANGE</text>
  <text x="129" y="110" text-anchor="middle" font-size="17" fill="#555">read due job ID</text>

  <line x1="246" y1="90" x2="432" y2="90" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arK)"/>
  <rect x="262" y="14" width="154" height="30" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="339" y="35" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">harmless gap</text>
  <text x="339" y="120" text-anchor="middle" font-size="16" fill="#1f6b40">job still in set;</text>
  <text x="339" y="142" text-anchor="middle" font-size="16" fill="#1f6b40">another worker wins</text>

  <rect x="440" y="48" width="230" height="84" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2 · ZREM → 1</text>
  <text x="555" y="110" text-anchor="middle" font-size="17" fill="#555">removed from set</text>

  <line x1="672" y1="90" x2="858" y2="90" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="8 6" marker-end="url(#arD)"/>
  <rect x="684" y="14" width="166" height="30" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>
  <text x="767" y="35" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">💥 process dies!</text>
  <text x="767" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">GONE from both!</text>
  <text x="767" y="142" text-anchor="middle" font-size="16" fill="#a52a1d">e.g. a lost invoice</text>

  <rect x="866" y="48" width="230" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="981" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">3 · RPUSH</text>
  <text x="981" y="110" text-anchor="middle" font-size="17" fill="#a52a1d">never executes</text>

  <text x="555" y="182" text-anchor="middle" font-size="17" fill="#555">Fix: a server-side Lua script that runs ZREM and pushes only when it returned 1.</text>
</svg>`;

/* SVG 5: Sliding 60-second window ruler (Slide 11). */
const slidingWin = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <rect x="16" y="44" width="350" height="96" rx="10" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="191" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Swept by ZREMRANGEBYSCORE</text>

  <rect x="378" y="44" width="522" height="96" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="639" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Active 60-second window · counted by ZCARD</text>

  <line x1="30" y1="94" x2="900" y2="94" stroke="#404040" stroke-width="3"/>
  <line x1="378" y1="40" x2="378" y2="152" stroke="#c0392b" stroke-width="3"/>
  <text x="378" y="176" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#a52a1d">NOW - 60000</text>
  <line x1="900" y1="40" x2="900" y2="152" stroke="#2f7d4f" stroke-width="3"/>
  <text x="900" y="176" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#1f6b40">NOW</text>

  <g opacity=".45">
    <circle cx="105" cy="94" r="11" fill="#c0392b"/><text x="105" y="128" text-anchor="middle" font-size="16" fill="#a52a1d">expired</text>
    <circle cx="245" cy="94" r="11" fill="#c0392b"/><text x="245" y="128" text-anchor="middle" font-size="16" fill="#a52a1d">expired</text>
  </g>
  <circle cx="470" cy="94" r="12" fill="#2f7d4f"/>
  <text x="470" y="128" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#1f6b40">t1-c4</text>
  <circle cx="655" cy="94" r="12" fill="#2f7d4f"/>
  <text x="655" y="128" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#1f6b40">t2-k9</text>
  <circle cx="834" cy="94" r="12" fill="#e08a1e"/>
  <text x="834" y="128" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#b85a2b">$NOW-a1</text>

  <rect x="928" y="44" width="166" height="96" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="1011" y="82" text-anchor="middle" font-family="Menlo,monospace" font-size="17" font-weight="800" fill="#b85a2b">EXPIRE 120</text>
  <text x="1011" y="108" text-anchor="middle" font-size="16" fill="#555">2× window</text>
  <text x="1011" y="128" text-anchor="middle" font-size="16" fill="#555">cleans key</text>
</svg>`;

/* SVG 6: Secondary index 2-step lookup: Redis IDs -> Postgres PK fetch + drift warning (Slide 14). */
const secIdxArch = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arG2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="14" y="72" width="176" height="120" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="102" y="124" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Your App</text>
  <text x="102" y="156" text-anchor="middle" font-size="17" fill="#555">read &amp; write</text>

  <line x1="192" y1="102" x2="348" y2="66" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arO)"/>
  <text x="256" y="52" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">1 · range IDs</text>

  <rect x="356" y="14" width="356" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="534" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Redis Sorted Set (idx:price)</text>
  <text x="534" y="76" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#333">ZRANGE … BYSCORE LIMIT 0 20</text>
  <text x="534" y="102" text-anchor="middle" font-size="16" fill="#555">returns 20 IDs in O(log N + 20)</text>

  <line x1="192" y1="162" x2="348" y2="196" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG2)"/>
  <text x="256" y="224" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">2 · fetch by PK</text>

  <rect x="356" y="144" width="356" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="534" y="178" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">PostgreSQL (Source of Truth)</text>
  <text x="534" y="206" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#333">SELECT … WHERE id IN (20 IDs)</text>
  <text x="534" y="232" text-anchor="middle" font-size="16" fill="#555">fast primary-key fetch, no sort/offset</text>

  <rect x="742" y="14" width="354" height="236" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="919" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Two copies = drift risk</text>
  <text x="766" y="90" font-size="18" fill="#333">• Update Redis in the <tspan font-weight="700">same</tspan></text>
  <text x="782" y="114" font-size="18" fill="#333">code path as the DB write</text>
  <text x="766" y="152" font-size="18" fill="#333">• Keep a <tspan font-weight="700">rebuild script</tspan> for</text>
  <text x="782" y="176" font-size="18" fill="#333">when copies drift (Ch 6)</text>
  <text x="766" y="214" font-size="18" fill="#a52a1d" font-weight="700">• Never treat Redis as truth</text>
</svg>`;

/* SVG 7: ZRANGEBYLEX contiguous slice vs broken slice when score=1 sneaks in (Slide 16). */
const lexBroken = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <text x="16" y="54" font-size="18" font-weight="800" fill="#1f6b40">All score = 0 ✓</text>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="176" y="24" width="212" height="46" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="282" y="53" text-anchor="middle" fill="#1f6b40">(0, ha giang)</text>
    <rect x="404" y="24" width="212" height="46" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="510" y="53" text-anchor="middle" fill="#1f6b40">(0, hai phong)</text>
    <rect x="632" y="24" width="184" height="46" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="724" y="53" text-anchor="middle" fill="#1f6b40">(0, hanoi)</text>
    <rect x="832" y="24" width="262" height="46" rx="8" fill="#f6f6f6" stroke="#bbb" stroke-width="2"/>
    <text x="963" y="53" text-anchor="middle" fill="#666">(0, ho chi minh)</text>
  </g>
  <line x1="176" y1="14" x2="816" y2="14" stroke="#2f7d4f" stroke-width="3"/>
  <text x="496" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">contiguous slice for “[ha” .. “[ha\\xff” → 3 matches</text>

  <text x="16" y="146" font-size="18" font-weight="800" fill="#a52a1d">One score = 1 ✗</text>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="176" y="116" width="212" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="282" y="145" text-anchor="middle" fill="#245077">(0, ha giang)</text>
    <rect x="404" y="116" width="184" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="496" y="145" text-anchor="middle" fill="#245077">(0, hanoi)</text>
    <rect x="604" y="116" width="256" height="46" rx="8" fill="#f6f6f6" stroke="#bbb" stroke-width="2"/>
    <text x="732" y="145" text-anchor="middle" fill="#666">(0, ho chi minh)</text>
    <rect x="876" y="116" width="218" height="46" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
    <text x="985" y="145" text-anchor="middle" fill="#a52a1d">(1, hai phong)</text>
  </g>
  <text x="635" y="184" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Skip list orders by (score, member) → “hai phong” moves to the end — NO error, NO warning!</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 4 — Lists', bai: '4.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Sorted sets in practice:<br>five patterns',
    sub: 'Leaderboards · delayed jobs · sliding windows ·<br>secondary indexes · autocomplete',
  },

  /* 2. Learning goals */
  {
    t: 'What you will build in this lesson',
    to: true,
    giua: true,
    body: `
<ul>
  <li><b>Leaderboard</b> — answer “what rank am I?” in O(log N)</li>
  <li><b>Delayed jobs</b> — poll due work and claim with ${c('ZREM')}</li>
  <li><b>Sliding window</b> — rate limits and “last hour” counts + TTL</li>
  <li><b>Secondary index</b> — range IDs in Redis, fetch rows in Postgres</li>
  <li><b>Autocomplete</b> — prefix search with ${c('ZRANGEBYLEX')}</li>
</ul>
${box('The whole design in one sentence', 'Lesson 4.3 was the commands; this lesson is production. All five patterns are the same two decisions: <b>what goes in the score</b> and <b>what goes in the member</b>.', 'lam')}`,
  },

  /* 3. Everyday example / overview hub */
  {
    t: 'One structure, five production jobs',
    body: `
${hub(['Sorted', 'Set'], [
  { t: '1 · Leaderboard', s: 'score: points · member: player', mau: '#336791' },
  { t: '2 · Delayed jobs', s: 'score: runAtMs · member: jobId', mau: '#e08a1e' },
  { t: '3 · Sliding window', s: 'score: nowMs · member: now-id', mau: '#2f7d4f' },
  { t: '4 · Secondary index', s: 'score: price/ms · member: id', mau: '#b85a2b' },
  { t: '5 · Autocomplete', s: 'score: 0 · member: norm text', mau: '#336791' },
], { w: 1110, h: 422, bw: 310, bh: 78, fs: 20 })}
<p style="font-size:22px;margin:0;text-align:center">Change what you put in <b>score</b> and <b>member</b>, and the exact same skip list solves five very different problems.</p>`,
  },

  /* 4. Pattern 1: Leaderboard CLI + real output */
  {
    t: 'Pattern 1 — Leaderboard: “what rank am I?”',
    body: `
${runRedis(`redis-cli DEL lb >/dev/null
python3 -c "import random; random.seed(7)
for i in range(100000): print(f'ZADD lb {random.randint(0,50000)} player:{i}')
" | redis-cli --pipe >/dev/null
redis-cli ZCARD lb
redis-cli ZRANGE lb 0 4 REV WITHSCORES        # top 5
redis-cli ZREVRANK lb player:42 WITHSCORE     # my rank, 0-based
time redis-cli ZREVRANK lb player:99999 >/dev/null`, `(integer) 100000
1) "player:63127"
2) "50000"
3) "player:9021"
4) "49999"
5) "player:71640"
6) "49999"
1) (integer) 21847
2) "39091"
real	0m0.003s`, { sm: true, hl: [6, 7, 8], hlOut: [8, 10] })}
<p style="font-size:21px;margin:0"><b>100,000 players loaded:</b> ${c('ZREVRANK')} finds a player’s exact rank in <b>3 milliseconds</b> — O(log N).</p>`,
  },

  /* 5. Why ZREVRANK beats SQL */
  {
    t: 'Why ZREVRANK beats SQL for rank queries',
    body: `
${rankVsSql()}
${two(
  box('What SQL struggles with', 'Finding one player’s rank requires counting every higher row or running a window function over the whole table.', 'do2'),
  box('Why Redis stays fast', 'Every skip list node stores a <b>span count</b>; walking down the tower simply sums spans — 10M players take ~23 steps.', 'xanh'),
)}`,
  },

  /* 6. Leaderboard screen in JS + neighbours slice */
  {
    t: 'Leaderboard screen: top 10, my rank & neighbours',
    body: `
${js(`// The three queries a leaderboard screen actually needs
const [top, myRank, myScore] = await redis
  .multi()
  .zRange('lb', 0, 9, { REV: true, BY: 'RANK' })
  .zRevRank('lb', \`player:\${id}\`)
  .zScore('lb', \`player:\${id}\`)
  .exec();

// "Players around me" — the neighbours slice
const start = Math.max(0, myRank - 2);
const around = await redis.zRange('lb', start, start + 4, { REV: true });`, { sm: true, hl: [4, 5, 11] })}
${rankSlice()}`,
  },

  /* 7. Five leaderboard production details */
  {
    t: 'Leaderboard in production: five details that bite',
    giua: true,
    body: `
${bang(['Detail', 'What happens in real traffic', 'Production rule'], [
  ['0-based ranks', `${c('ZREVRANK')} returns 0 for 1st place; ${c('null')} ≠ “last”`, 'Add 1 before displaying; treat null as “not ranked”'],
  ['Tiebreaking', 'Equal scores sort alphabetically by member name (4.3)', `Encode time: ${c('score*10^10 + (10^10 - ts)')} (≤ 2^53)`],
  ['Trimming', 'Cron trims cause latency spikes on large boards', `Trim on write: ${c('ZREMRANGEBYRANK lb 0 -1001')} (≤ 1/call)`],
  ['Periods', 'Weekly, monthly, and all-time boards collide', `Separate keys (${c('lb:2026-08')}, ${c('lb:2026-W34')}) + TTL; scheduled ${c('ZUNIONSTORE')}`],
  ['Deep pages', `Unlike ${c('LRANGE')} (4.1), deep rank slices stay fast`, `${c('ZRANGE lb 50000 50019 REV')} is O(log N + 20)`],
], { crit: true, co: 19 })}
${two(
  box('Tiebreaker precision budget (2^53)', 'Pack points and inverted timestamp into one score so ties rank by arrival time inside 2^53.', 'lam'),
  box('Page 2,500 costs the same as page 1', 'Skip list spans jump to offset 50,000 in O(log N) — never run <b>ZUNIONSTORE</b> on a request.', 'xanh'),
)}`,
  },

  /* 8. Pattern 2: Delayed-job scheduler CLI + lifecycle flow */
  {
    t: 'Pattern 2 — Delayed-job scheduler: score = run time',
    body: `
${two(
  redisCli(`# score = unix ms when the job should run
redis-cli ZADD jobs:scheduled \\
  1755950000000 "email:1042" \\
  1755960000000 "report:88"
# a worker asks: what is due now?
redis-cli ZRANGE jobs:scheduled \\
  "-inf" 1755955000000 BYSCORE LIMIT 0 10`, { sm: true, hl: [2, 6] }),
  term(`(integer) 2
1) "email:1042"`, { sm: true, hl: [2] }),
  'r73',
)}
${flow([
  { t: '1 · Schedule', s: 'ZADD runAtMs jobId', mau: '#336791' },
  { t: '2 · Poll due', s: 'ZRANGE -inf now BYSCORE', mau: '#e08a1e' },
  { t: '3 · Claim', s: 'ZREM returns 1 to one', mau: '#2f7d4f' },
  { t: '4 · Enqueue', s: 'RPUSH queue:jobs id', mau: '#b85a2b' },
], { w: 1110, h: 128, fs: 21 })}
${two(
  box('Idempotent updates', `Rescheduling is just ${c('ZADD')} on the same member; cancelling is ${c('ZREM')} — both O(log N).`, 'lam'),
  box('Keep concerns separate', 'Sorted set answers <b>when</b>; a list or stream answers <b>who runs it and what if it fails</b>.', 'xanh'),
)}`,
  },

  /* 9. The 9-line worker loop + ZREM atomic claim diagram */
  {
    t: 'The 9-line worker & atomic ZREM claim',
    body: `
${two(
  js(`// The worker loop, in full
setInterval(async () => {
  const due = await redis.zRange(
    'jobs:scheduled', '-inf', Date.now(),
    { BY: 'SCORE', LIMIT: { offset: 0, count: 50 } });
  for (const jobId of due) {
    // ZREM is the claim: one worker gets 1
    if (await redis.zRem('jobs:scheduled', jobId) === 1) {
      await redis.rPush('queue:jobs', jobId);
    }
  }
}, 1000);`, { sm: true, hl: [8, 9] }),
  zremRace(),
  'r64',
)}
${box('Why polling once a second scales', `${c('ZRANGE … BYSCORE LIMIT 0 50')} is <b>O(log N + 50)</b> regardless of how many million jobs are scheduled for next year — the skip list jumps straight to ${c('now')}.`, 'lam')}`,
  },

  /* 10. Scheduler trap: crash gap between ZREM and RPUSH */
  {
    t: 'Scheduler trap: the crash gap after ZREM',
    body: `
${crashGap()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Two separate commands:</b></p>
<p style="font-size:19px;margin:6px 0 0">${c('ZREM jobs:scheduled jobId')}<br><i>(worker crashes here)</i><br>${c('RPUSH queue:jobs jobId')}</p>
<p style="font-size:19px;margin:6px 0 0">The job vanishes from both keys — nobody will ever run it.</p>`,
  `<p style="font-size:20px;margin:0"><b>One atomic handoff (Chapter 7):</b></p>
<p style="font-size:19px;margin:6px 0 0">• Run a <b>Lua script</b>: ${c('ZREM')}, then ${c('RPUSH')} <b>only if it returned 1</b>.</p>
<p style="font-size:19px;margin:6px 0 0">• ${c('MULTI')} is <b>not enough</b>: it cannot branch on the ${c('ZREM')} reply, so every worker pushes the same job.</p>`,
  '✗ Separate claim & push',
  '✓ Atomic handoff',
)}`,
  },

  /* 11. Pattern 3: Sliding windows CLI + timeline SVG */
  {
    t: 'Pattern 3 — Sliding windows: rate limits & counts',
    body: `
${two(
  redisCli(`# One key per subject; score AND member are timestamp
NOW=$(date +%s%3N)
redis-cli ZADD rl:user:1042 $NOW "$NOW-a1"
redis-cli ZREMRANGEBYSCORE rl:user:1042 \\
  "-inf" "($((NOW-60000))"
redis-cli ZCARD rl:user:1042
redis-cli EXPIRE rl:user:1042 120`, { sm: true, hl: [3, 4, 7] }),
  term(`(integer) 1
(integer) 0
(integer) 1
(integer) 1`, { sm: true }),
  'r73',
)}
${slidingWin()}
${box('Same shape, different questions', `Drop the limit check and this answers <b>“events in the last hour”</b> or <b>“who was online in the last 5 minutes”</b> (${c('ZRANGEBYSCORE')} instead of ${c('ZCARD')}) — a self-cleaning presence list.`, 'lam')}`,
  },

  /* 12. Sliding window pitfalls & memory math */
  {
    t: 'Sliding window pitfalls & memory cost',
    body: `
${vsd(
  `<ul style="font-size:19px;margin:0">
  <li><b>Member = bare timestamp</b>: two requests in the same ms collide and overwrite silently</li>
  <li><b>Count before sweep</b>: ${c('ZCARD')} includes requests that already aged out</li>
  <li><b>No TTL</b>: sweeping removes members, never the key — idle users leak keys forever</li>
</ul>`,
  `<ul style="font-size:19px;margin:0">
  <li><b>Unique member</b>: append a random suffix or request ID (${c('$NOW-a1')}) — never read back</li>
  <li><b>Sweep → count</b>: ${c('ZREMRANGEBYSCORE')} then ${c('ZCARD')} in one pipeline or ${c('MULTI')}</li>
  <li><b>Set TTL</b>: ${c('EXPIRE')} to <b>2× the window</b> so inactive keys disappear cleanly</li>
</ul>`,
  '✗ Three silent bugs',
  '✓ Production-safe sliding window',
)}
${bang(['Workload (100 req/min/user)', 'Memory (~70 B / member)', 'Verdict'], [
  ['Single request', '≈ 70 bytes', '1 sorted-set member per request'],
  ['1-minute window', '≈ 7 KB per active user', '<span class="xanh">Fine — sorted set works great</span>'],
  ['24-hour window', '≈ 10 MB per active user', '<span class="do">Too heavy — use fixed-window counter (3.5) or bitmap</span>'],
], { crit: true, co: 19 })}`,
  },

  /* 13. Pattern 4: Secondary index CLI + real output */
  {
    t: 'Pattern 4 — A secondary index your DB lacks',
    giua: true,
    body: `
${two(
  redisCli(`# score = price in cents; member = product id
redis-cli ZADD idx:price 129900 sku:1001 89900 sku:1002 \\
  249900 sku:1003 89900 sku:1004
# 800k..1.5M VND, cheapest first, page 1
redis-cli ZRANGE idx:price 80000 150000 BYSCORE LIMIT 0 20
redis-cli ZCOUNT idx:price 80000 150000     # O(log N)
# newest-first feed: score = created_at ms
redis-cli ZADD idx:new 1755949000000 post:9001 \\
  1755949600000 post:9002
redis-cli ZRANGE idx:new "+inf" "-inf" BYSCORE REV LIMIT 0 20`, { sm: true, hl: [5, 6, 10] }),
  term(`(integer) 4
1) "sku:1002"
2) "sku:1004"
3) "sku:1001"
(integer) 3
(integer) 2
1) "post:9002"
2) "post:9001"`, { sm: true, hl: [2, 3, 4, 5, 7, 8] }),
  'r64',
)}
${two(
  box('Price range + count', `${c('ZRANGE … BYSCORE LIMIT 0 20')} returns the page IDs in O(log N + 20); ${c('ZCOUNT')} gives the total match count in O(log N).`, 'xanh'),
  box('Newest-first feed', `Use ${c('created_at')} ms as score; query ${c('"+inf"')} ${c('"-inf"')} with ${c('BYSCORE REV')} — newest posts always come out first.`, 'lam'),
)}
<p style="font-size:20px;margin:0">Notice that the sorted set stores <b>only IDs and one sortable number</b> — the full product or post stays in Postgres.</p>`,
  },

  /* 14. Secondary index architecture: Redis + Postgres */
  {
    t: 'Secondary index architecture: Redis + Postgres',
    body: `
${secIdxArch()}
${two(
  box('What you just removed', 'The expensive database work: sorting large result sets, deep offset scans, and filtered row counts.', 'xanh'),
  box('What you now own', 'Two copies of one fact. Update the sorted set in the <b>same write path</b> and build a <b>rebuild script</b> (Ch 6) — they will drift.', 'do2'),
)}`,
  },

  /* 15. Pattern 5: Autocomplete CLI + real output */
  {
    t: 'Pattern 5 — Autocomplete with ZRANGEBYLEX',
    body: `
${two(
  redisCli(`# EVERY member scores 0 — makes lex order meaningful
redis-cli ZADD ac 0 "hanoi" 0 "hai phong" \\
  0 "ha giang" 0 "ho chi minh" 0 "hue"
# prefix "ha"
redis-cli ZRANGE ac "[ha" "[ha\\xff" BYLEX
redis-cli ZRANGE ac "[h" "[h\\xff" BYLEX LIMIT 0 3
redis-cli ZLEXCOUNT ac "[ha" "[ha\\xff"`, { sm: true, hl: [2, 5, 7] }),
  term(`(integer) 5
1) "ha giang"
2) "hai phong"
3) "hanoi"
1) "ha giang"
2) "hai phong"
3) "hanoi"
(integer) 3`, { sm: true, hl: [2, 3, 4, 8] }),
  'r64',
)}
${cards([
  ['Score = 0 everywhere', 'Tied scores sort byte-by-byte alphabetically — a sorted dictionary.'],
  ['Upper bound \\xff', `${c('"[ha"')} to ${c('"[ha\\xff"')} captures every “ha…” string (${c('\\xff')} is the highest byte).`],
  ['ZLEXCOUNT', 'Counts prefix matches in O(log N) without fetching the members.'],
], 3)}
${box('Same structure, zero extra indexes', 'Because every member shares score <b>0</b>, the skip list stays in exact lexicographical order at all times.', 'lam')}`,
  },

  /* 16. Autocomplete trap: non-zero score & diacritics */
  {
    t: 'Autocomplete trap: stray scores & diacritics',
    body: `
${lexBroken()}
${vsd(
  `<ul style="font-size:19px;margin:0">
  <li><b>One stray score (1 instead of 0)</b> quietly breaks every prefix — plausible-looking wrong answers, no error</li>
  <li><b>Byte-wise compare</b> puts ${c('"Hanoi"')} far from ${c('"hanoi"')}</li>
  <li><b>Vietnamese diacritics</b> sort after every ASCII letter</li>
</ul>`,
  `<ul style="font-size:19px;margin:0">
  <li><b>Enforce score 0</b> on every ${c('ZADD')} into the autocomplete key</li>
  <li><b>Normalise</b>: lowercase + strip diacritics in the searchable prefix</li>
  <li><b>Stash display label</b>: ${c('0 "hanoi:Hà Nội"')}</li>
</ul>`,
  '✗ Silent corruption & byte surprises',
  '✓ Normalised, score-0 autocomplete',
)}`,
  },

  /* 17. All five patterns side by side + bounding rule */
  {
    t: 'All five patterns — and how to bound every key',
    giua: true,
    body: `
${bang(['Pattern', 'Score', 'Member', 'Key commands', 'Bound / hygiene'], [
  ['Leaderboard', 'points (+ tiebreak)', c('player:<id>'), `${c('ZREVRANK')}, ${c('ZRANGE REV')}`, `${c('ZREMRANGEBYRANK')} on write; TTL`],
  ['Delayed jobs', 'runAtMs', c('<jobId>'), `${c('ZRANGE BYSCORE')}, ${c('ZREM')}`, `${c('ZREM')} on claim; Lua push`],
  ['Sliding window', 'nowMs', c('$NOW-<rand>'), `${c('ZREMRANGEBYSCORE')}, ${c('ZCARD')}`, `Sweep on write + ${c('EXPIRE')} (2×)`],
  ['Secondary index', 'price / created_at', c('<entityId>'), `${c('ZRANGE BYSCORE')}, ${c('ZCOUNT')}`, 'Same write path + rebuild (Ch 6)'],
  ['Autocomplete', '0 (all identical)', c('norm:Display'), `${c('ZRANGE BYLEX')}, ${c('ZLEXCOUNT')}`, 'Enforce score 0; normalise text'],
], { crit: true, co: 18 })}
${icards([
  [iconSvg('<path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M2 14h4"/><path d="M10 8h4"/><path d="M18 16h4"/>', '#336791'),
    'Score + member', 'All five patterns come down to the exact same two design decisions.'],
  [iconSvg('<path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/>', '#2f7d4f'),
    'ZREM = free claim', 'Returning 1 to one worker gives an atomic claim with no lock or leader.'],
  [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#c0392b'),
    'Bound every key', 'Trim boards, sweep + EXPIRE windows, and keep an index rebuild script.'],
], 3, { fs: 18 })}
${box('One rule across all five', 'Every sorted set needs a bound — <b>an unbounded sorted set is just a slower memory leak.</b>', 'do2')}`,
  },

  /* 18. Mini-exercise */
  {
    t: 'Exercise: design score, member & bound',
    giua: true,
    body: `
<p style="margin:0;font-size:22px">For each feature below, choose what goes in the <b>score</b>, the <b>member</b>, and how to <b>bound</b> the key:</p>
${icards([
  [iconSvg('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>', '#e08a1e'),
    '1 · Top-500 board', 'Keep top 500 players, show neighbours, and break ties by who reached the score first.'],
  [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#2f7d4f'),
    '2 · OTP rate limit', 'Allow at most 5 SMS OTPs per phone number in any rolling 10-minute window.'],
  [iconSvg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', '#336791'),
    '3 · City search', 'Prefix search Vietnamese cities like “Đà Nẵng” and “Đà Lạt”, case-insensitive.'],
], 3, { fs: 18 })}
${box('Solution', `
<div><b>1)</b> Score = ${c('pts*10^10 + (10^10 - ts)')}, member = ${c('player:<id>')};<br>trim on write via ${c('ZREMRANGEBYRANK lb 0 -501')}.</div>
<div style="margin-top:5px"><b>2)</b> Key = ${c('rl:otp:<phone>')}, score = ${c('nowMs')}, member = ${c('nowMs-reqId')};<br>sweep ${c('nowMs-600000')}, check ${c('ZCARD <= 5')}, then ${c('EXPIRE 1200')}.</div>
<div style="margin-top:5px"><b>3)</b> Score = ${c('0')} for all, member = ${c('da nang:Đà Nẵng')} / ${c('da lat:Đà Lạt')}; query ${c('"[da" "[da\\xff" BYLEX')}.</div>`, 'xanh')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Why is ${c('ZREVRANK')} O(log N) while SQL ${c('COUNT(*) WHERE score > ?')} slows down?</li>
  <li>Why is ${c('ZREM')} a free distributed claim — and what breaks if a worker crashes right after?</li>
  <li>What happens if one autocomplete entry has score <b>1</b> instead of <b>0</b>?</li>
</ol>
${box('Answers', `
<div><b>1)</b> Skip list nodes store <b>span counts</b>; walking down the tower sums them in O(log N) instead of scanning every higher row in O(N).</div>
<div style="margin-top:6px"><b>2)</b> ${c('ZREM')} is atomic so only one worker gets ${c('1')}; crashing before ${c('RPUSH')} drops the job forever — do both in one Lua script, pushing only on ${c('1')}.</div>
<div style="margin-top:6px"><b>3)</b> The skip list sorts by ${c('(score, member)')}, so ${c('ZRANGEBYLEX')} silently returns plausible-looking wrong matches with no error or warning.</div>`, 'xanh')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary & next steps',
    to: true,
    giua: true,
    body: `
<ul>
  <li>All five patterns come down to <b>score</b> and <b>member</b></li>
  <li><b>Leaderboard</b>: ${c('ZREVRANK')} in O(log N), cheap deep pages, trim on write</li>
  <li><b>Scheduler</b>: ${c('ZREM')} → 1 is a free claim; make claim + push atomic</li>
  <li><b>Autocomplete</b>: keep score 0 strictly; normalise case &amp; diacritics</li>
  <li><b>Bound every key</b>: trim, sweep + ${c('EXPIRE')}, or rebuild from DB</li>
</ul>
${icards([
  [iconSvg('<path d="M9 3h6"/><path d="M10 3v5.5L5.5 17A2 2 0 0 0 7.2 20h9.6a2 2 0 0 0 1.7-3L14 8.5V3"/>', '#2f7d4f'),
    'Practice: build all five', 'Graded exercises on Code Lab — <b>cuongthai.com/code-lab/redis</b>'],
  [iconSvg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', '#336791'),
    'Connected · Node.js 13.4', '<b>Scheduling: delays, priority &amp; cron</b> — these patterns inside a queue library.'],
], 2, { fs: 19 })}`,
  },
]);
