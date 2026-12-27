/**
 * rds-03-5 — Redis · Chapter 3 · Lesson 3.5 "Rate limiting, four ways" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 3 · Lesson 3.5 — Rate limiting, four ways).
 * Output trong slide là output thật lấy nguyên văn từ bài web.
 */
import {
  lamDeck, redisCli, lua, js, ts, term, bang, two, cot, box, steps, cards, icards, iconSvg, vsd, c,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-03-5',
  code: 'RDS 3.5',
  title: 'Rate limiting, four ways',
  sub: 'fixed window · sliding approx · sliding log · token bucket',
};

/* SVG 1: Concert gatekeeper — 3 app instances sharing 1 central Redis counter. */
const gatekeeperSvg = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <defs><marker id="mg1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  <marker id="mg2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  <marker id="mg3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <g>
    <rect x="16" y="14" width="250" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="141" y="45" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">App instance 1</text>
    <text x="141" y="70" text-anchor="middle" font-size="16" fill="#555">Entrance gate A</text>
    <rect x="16" y="104" width="250" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="141" y="135" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">App instance 2</text>
    <text x="141" y="160" text-anchor="middle" font-size="16" fill="#555">Entrance gate B</text>
    <rect x="16" y="194" width="250" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="141" y="225" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">App instance 3</text>
    <text x="141" y="250" text-anchor="middle" font-size="16" fill="#555">Entrance gate C</text>
  </g>
  <line x1="268" y1="50" x2="404" y2="108" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg1)"/>
  <line x1="268" y1="140" x2="404" y2="140" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg1)"/>
  <line x1="268" y1="230" x2="404" y2="172" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg1)"/>
  <text x="334" y="128" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">INCR</text>
  <g>
    <rect x="410" y="34" width="316" height="212" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
    <text x="568" y="72" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Shared counter (Redis)</text>
    <text x="568" y="100" text-anchor="middle" font-size="17" fill="#555">one tally for every gate</text>
    <rect x="438" y="116" width="260" height="54" rx="9" fill="#fff" stroke="#336791" stroke-width="2.5"/>
    <text x="568" y="151" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">count: 100 / 100</text>
    <text x="568" y="204" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">TTL 60s → forgets on its own</text>
    <text x="568" y="230" text-anchor="middle" font-size="16" fill="#666">atomic · sub-millisecond</text>
  </g>
  <line x1="728" y1="104" x2="808" y2="82" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg2)"/>
  <line x1="728" y1="176" x2="808" y2="198" stroke="#c0392b" stroke-width="3" marker-end="url(#mg3)"/>
  <g>
    <rect x="814" y="34" width="280" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="954" y="70" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">count ≤ 100 → Allow</text>
    <text x="954" y="102" text-anchor="middle" font-size="17" fill="#555">200 OK · pass through</text>
    <rect x="814" y="156" width="280" height="90" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="954" y="192" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">count &gt; 100 → Block</text>
    <text x="954" y="224" text-anchor="middle" font-size="17" fill="#555">429 Too Many Requests</text>
  </g>
</svg>`;

/* SVG 2: Fixed-window boundary burst — 100 at 11:59:59 + 100 at 12:00:01 = 200 in 2s. */
const boundarySvg = () => {
  let bars = '';
  for (let i = 0; i < 12; i++) {
    bars += `<rect x="${470 + i * 7}" y="148" width="4" height="58" rx="1" fill="#c0392b" opacity=".82"/>`;
    bars += `<rect x="${560 + i * 7}" y="148" width="4" height="58" rx="1" fill="#c0392b" opacity=".82"/>`;
  }
  return `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <rect x="310" y="6" width="490" height="48" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="37" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b">200 requests in 2 seconds (2× limit!)</text>
  <path d="M468,72 L468,62 L642,62 L642,72 M555,54 L555,62" fill="none" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="65" y="76" width="490" height="134" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="88" y="106" font-size="19" font-weight="800" fill="#245077">Window 1 · 11:59:00 – 12:00:00</text>
  <text x="88" y="132" font-size="17" fill="#555">count = 100 ≤ 100 · allowed ✓</text>
  <rect x="555" y="76" width="490" height="134" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="665" y="106" font-size="19" font-weight="800" fill="#b85a2b">Window 2 · 12:00:00 – 12:01:00</text>
  <text x="665" y="132" font-size="17" fill="#555">count = 100 ≤ 100 · allowed ✓</text>
  ${bars}
  <line x1="555" y1="68" x2="555" y2="216" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <line x1="45" y1="210" x2="1065" y2="210" stroke="#404040" stroke-width="3"/>
  <g font-size="16" font-family="Menlo,monospace" fill="#555">
    <text x="65" y="238">11:59:00</text>
    <text x="498" y="238" text-anchor="end" fill="#c0392b" font-weight="700">11:59:59</text>
    <text x="555" y="238" text-anchor="middle" fill="#c0392b" font-weight="800">12:00:00</text>
    <text x="612" y="238" text-anchor="start" fill="#c0392b" font-weight="700">12:00:01</text>
    <text x="1045" y="238" text-anchor="end">12:01:00</text>
  </g>
  <text x="555" y="276" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Both windows stay under 100 — yet your backend absorbs twice the intended peak.</text>
</svg>`;
};

/* SVG 3: Sliding window approximated — weighting previous window by (1 - elapsed). */
const slidingApproxSvg = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <text x="275" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Previous window (11:59–12:00) · prev = 100</text>
  <text x="805" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Current window (12:00–12:01) · cur = 3</text>
  <rect x="40" y="38" width="470" height="86" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="78" y="40" width="432" height="82" rx="6" fill="#2f7d4f" opacity=".16"/>
  <text x="294" y="76" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">95% still inside sliding window</text>
  <text x="294" y="104" text-anchor="middle" font-size="17" fill="#1f6b40" font-family="Menlo,monospace">100 × (1 − 0.05) = 95</text>
  <rect x="510" y="38" width="560" height="86" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="510" y="40" width="90" height="82" fill="#e08a1e" opacity=".28"/>
  <text x="555" y="76" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">5%</text>
  <text x="555" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">cur=3</text>
  <text x="835" y="88" text-anchor="middle" font-size="18" fill="#777">rest of current window (not elapsed yet)</text>
  <rect x="78" y="34" width="522" height="94" rx="10" fill="none" stroke="#2f7d4f" stroke-width="3.5" stroke-dasharray="8 5"/>
  <line x1="600" y1="128" x2="600" y2="152" stroke="#c0392b" stroke-width="3"/>
  <text x="600" y="168" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">now = 12:00:03 (elapsed = 0.05)</text>
  <rect x="115" y="178" width="880" height="44" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="207" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">weighted = cur + prev × (1 − elapsed) = 3 + 100 × 0.95 = 98</text>
</svg>`;

/* SVG 4: Sliding window log — Sorted Set of timestamps trimmed by score. */
const slidingLogSvg = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <rect x="20" y="16" width="330" height="114" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="185" y="42" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Older than now − 60,000ms</text>
  <rect x="46" y="58" width="124" height="36" rx="7" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="108" y="82" text-anchor="middle" font-size="16" fill="#a52a1d" text-decoration="line-through" font-family="Menlo,monospace">…81200-x</text>
  <rect x="196" y="58" width="124" height="36" rx="7" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="258" y="82" text-anchor="middle" font-size="16" fill="#a52a1d" text-decoration="line-through" font-family="Menlo,monospace">…81940-y</text>
  <text x="185" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">ZREMRANGEBYSCORE trims</text>
  <rect x="372" y="16" width="718" height="114" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="731" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Active 60s window in ZSET · ZCARD = 2</text>
  <rect x="412" y="56" width="286" height="40" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="555" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">1787001841204-a1</text>
  <rect x="752" y="56" width="286" height="40" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="895" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">1787001842118-b2</text>
  <text x="731" y="118" text-anchor="middle" font-size="16" fill="#555">score = timestamp (ms) · unique suffix avoids same-ms collisions</text>
  <text x="555" y="160" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Every request is one Sorted Set member → exact count at any instant, zero boundary burst.</text>
</svg>`;

/* SVG 5: Token bucket — 3 states (burst, reject with retry_after, lazy refill). */
const tokenBucketSvg = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <defs><marker id="mtb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <g>
    <rect x="2" y="4" width="332" height="240" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="168" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1 · Burst after idle</text>
    <path d="M106,54 L106,136 Q106,148 118,148 L218,148 Q230,148 230,136 L230,54" fill="#fff" stroke="#2f7d4f" stroke-width="3.5"/>
    <rect x="110" y="62" width="116" height="82" rx="4" fill="#2f7d4f" opacity=".26"/>
    <text x="168" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">20 → 0</text>
    <text x="168" y="180" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">20 parallel calls → allowed</text>
    <text x="168" y="207" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">tokens_left=0 · retry=0ms</text>
    <text x="168" y="232" text-anchor="middle" font-size="16" fill="#555">cap = 20 · rate = 5 tokens/s</text>
  </g>
  <line x1="338" y1="124" x2="384" y2="124" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mtb)"/>
  <g>
    <rect x="389" y="4" width="332" height="240" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="555" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2 · 21st immediately</text>
    <path d="M493,54 L493,136 Q493,148 505,148 L605,148 Q617,148 617,136 L617,54" fill="#fff" stroke="#c0392b" stroke-width="3.5"/>
    <text x="555" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">0 / 20</text>
    <text x="555" y="180" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">tokens &lt; 1 → 429 DENIED</text>
    <text x="555" y="207" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">retry_after = 200ms</text>
    <text x="555" y="232" text-anchor="middle" font-size="16" fill="#555">1 token refills in 1000 / 5 ms</text>
  </g>
  <line x1="725" y1="124" x2="771" y2="124" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mtb)"/>
  <g>
    <rect x="776" y="4" width="332" height="240" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="942" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">3 · After 2s idle</text>
    <path d="M880,54 L880,136 Q880,148 892,148 L992,148 Q1004,148 1004,136 L1004,54" fill="#fff" stroke="#336791" stroke-width="3.5"/>
    <rect x="884" y="98" width="116" height="46" rx="4" fill="#336791" opacity=".28"/>
    <text x="942" y="129" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">10 / 20</text>
    <text x="942" y="180" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">refilled lazily → 10 allowed</text>
    <text x="942" y="207" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">+2s × 5/s = +10 tokens</text>
    <text x="942" y="232" text-anchor="middle" font-size="16" fill="#555">computed on request · no timer</text>
  </g>
</svg>`;

/* SVG 6: Check-then-increment race condition across two round trips. */
const raceSvg = () => `<svg viewBox="0 0 1110 214" width="1110" height="214" font-family="Arial">
  <defs><marker id="mrc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="6" y="16" width="164" height="48" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="88" y="47" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Request A</text>
  <rect x="6" y="84" width="164" height="48" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="88" y="114" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Redis (99 / 100)</text>
  <rect x="6" y="152" width="164" height="48" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="88" y="183" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Request B</text>
  <line x1="172" y1="40" x2="216" y2="40" stroke="#404040" stroke-width="2.5" marker-end="url(#mrc)"/>
  <line x1="172" y1="176" x2="216" y2="176" stroke="#404040" stroke-width="2.5" marker-end="url(#mrc)"/>
  <rect x="220" y="16" width="212" height="48" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="326" y="47" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">1. GET → 99</text>
  <rect x="220" y="152" width="212" height="48" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="326" y="183" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">1. GET → 99</text>
  <text x="326" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">same millisecond</text>
  <line x1="434" y1="40" x2="466" y2="40" stroke="#404040" stroke-width="2.5" marker-end="url(#mrc)"/>
  <line x1="434" y1="176" x2="466" y2="176" stroke="#404040" stroke-width="2.5" marker-end="url(#mrc)"/>
  <rect x="470" y="16" width="204" height="48" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="572" y="47" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">2. 99 &lt; 100 → OK</text>
  <rect x="470" y="152" width="204" height="48" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="572" y="183" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">2. 99 &lt; 100 → OK</text>
  <line x1="676" y1="40" x2="708" y2="40" stroke="#404040" stroke-width="2.5" marker-end="url(#mrc)"/>
  <line x1="676" y1="176" x2="708" y2="176" stroke="#404040" stroke-width="2.5" marker-end="url(#mrc)"/>
  <rect x="712" y="16" width="184" height="48" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="804" y="47" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">3. INCR → 100</text>
  <rect x="712" y="152" width="184" height="48" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="804" y="183" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">3. INCR → 101</text>
  <rect x="916" y="16" width="188" height="184" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="1010" y="60" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">RACE BUG</text>
  <text x="1010" y="96" text-anchor="middle" font-size="17" fill="#333">50 workers on</text>
  <text x="1010" y="122" text-anchor="middle" font-size="17" fill="#333">limit 100 let</text>
  <text x="1010" y="156" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">140 through!</text>
  <text x="1010" y="184" text-anchor="middle" font-size="16" fill="#666">fails under peak</text>
</svg>`;

/* SVG 7: X-Forwarded-For spoofing attack vs proxy overwrite + trust proxy. */
const proxySvg = () => `<svg viewBox="0 0 1110 246" width="1110" height="246" font-family="Arial">
  <defs><marker id="mpr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  <marker id="mpg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="2" y="4" width="534" height="238" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="269" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ Blindly trusting X-Forwarded-For</text>
  <rect x="14" y="60" width="152" height="104" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="90" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Attacker</text>
  <text x="90" y="116" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">XFF: 1.1.1.1</text>
  <text x="90" y="142" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">XFF: 2.2.2.2</text>
  <line x1="168" y1="112" x2="192" y2="112" stroke="#c0392b" stroke-width="3" marker-end="url(#mpr)"/>
  <rect x="196" y="60" width="132" height="104" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="262" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#333">App</text>
  <text x="262" y="124" text-anchor="middle" font-size="16" fill="#555">reads client</text>
  <text x="262" y="146" text-anchor="middle" font-size="16" fill="#555">supplied IP</text>
  <line x1="330" y1="112" x2="354" y2="112" stroke="#c0392b" stroke-width="3" marker-end="url(#mpr)"/>
  <rect x="358" y="60" width="164" height="104" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="440" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Redis</text>
  <text x="440" y="116" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">rl:1.1.1.1 = 1</text>
  <text x="440" y="142" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">rl:2.2.2.2 = 1</text>
  <text x="269" y="204" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Unlimited buckets → rate limit bypassed!</text>
  <text x="269" y="228" text-anchor="middle" font-size="16" fill="#666">attacker rotates fake header on every request</text>

  <rect x="574" y="4" width="534" height="238" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="841" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ Proxy overwrites + deliberate trust proxy</text>
  <rect x="588" y="60" width="128" height="104" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="652" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Client</text>
  <text x="652" y="118" text-anchor="middle" font-size="16" fill="#555">real TCP IP</text>
  <text x="652" y="144" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">203.0.113.9</text>
  <line x1="718" y1="112" x2="740" y2="112" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mpg)"/>
  <rect x="744" y="60" width="128" height="104" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="808" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Proxy</text>
  <text x="808" y="118" text-anchor="middle" font-size="16" fill="#555">overwrites</text>
  <text x="808" y="144" text-anchor="middle" font-size="16" fill="#555">right hop</text>
  <line x1="874" y1="112" x2="896" y2="112" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mpg)"/>
  <rect x="900" y="60" width="196" height="104" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="998" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">App + Redis</text>
  <text x="998" y="116" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">rl:203.0.113.9</text>
  <text x="998" y="144" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">101 → 429 BLOCK</text>
  <text x="841" y="204" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Pinned to one bucket — spoofing ignored</text>
  <text x="841" y="228" text-anchor="middle" font-size="16" fill="#666">configure trust proxy to exact hop count (Docker 10.5)</text>
</svg>`;

/* SVG 8: Quick algorithm decision strip for Slide 13. */
const pickerSvg = () => `<svg viewBox="0 0 1110 104" width="1110" height="104" font-family="Arial">
  <g>
    <rect x="2" y="2" width="264" height="100" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="134" y="30" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">Coarse quota?</text>
    <text x="134" y="60" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">→ Fixed window</text>
    <text x="134" y="87" text-anchor="middle" font-size="16" fill="#555">2× spike is acceptable</text>
  </g>
  <g>
    <rect x="282" y="2" width="264" height="100" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="414" y="30" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">General API? (Default)</text>
    <text x="414" y="60" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">→ Sliding approx</text>
    <text x="414" y="87" text-anchor="middle" font-size="16" fill="#555">O(1) RAM · &lt;0.003% err</text>
  </g>
  <g>
    <rect x="562" y="2" width="264" height="100" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="694" y="30" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Login / AI / Email?</text>
    <text x="694" y="60" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">→ Sliding log</text>
    <text x="694" y="87" text-anchor="middle" font-size="16" fill="#555">exact · low limit · Lua</text>
  </g>
  <g>
    <rect x="842" y="2" width="266" height="100" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="975" y="30" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Public bursty API?</text>
    <text x="975" y="60" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">→ Token bucket</text>
    <text x="975" y="87" text-anchor="middle" font-size="16" fill="#555">bursts + Retry-After</text>
  </g>
</svg>`;

/* Crisp stroke icons for icards. */
const icBolt = iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#e08a1e');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791');
const icNodes = iconSvg('<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M10.5 7.2L6.5 16.8M13.5 7.2l4 9.6M7.5 19h9"/>', '#2f7d4f');
const icSand = iconSvg('<path d="M6 2h12M6 22h12M7 2v5l5 5-5 5v5M17 2v5l-5 5 5 5v5"/>', '#b85a2b');
const icUser = iconSvg('<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/>', '#2f7d4f');
const icGlobe = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', '#c0392b');
const icKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l2 2M14 9l2 2"/>', '#336791');
const icRoute = iconSvg('<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M6 8.5v2c0 2 6 2 6 5M18 8.5v2c0 2-6 2-6 5"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 3 — Strings', bai: '3.5' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Rate limiting,<br>four ways',
    sub: 'Fixed window · Sliding approx · Sliding log · Token bucket —<br>plus atomicity, key design, and HTTP headers.',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: steps([
      '<b>Why Redis</b> is the natural home for rate limits across multiple app instances',
      '<b>Four algorithms</b> — fixed window, sliding approx, sliding log, token bucket — with real code &amp; output',
      `<b>Check-then-increment race</b> — why ${c('INCR')}-first or one <b>Lua script</b> fixes it`,
      `<b>Key design &amp; proxy security</b>: user ID, IP, API key, endpoint, and the ${c('X-Forwarded-For')} trap`,
      '<b>HTTP RateLimit headers</b> that turn a hammering client into a polite one',
    ]) + box('Core insight', 'The four algorithms trade <b>accuracy against cost</b> — choosing the right one (and the right key) is genuinely situational.', 'lam'),
  },

  /* 3 · Everyday example first */
  {
    t: 'Everyday example first: a shared gatekeeper',
    body: `${gatekeeperSvg()}
<p style="font-size:22px;margin:0">Imagine a venue with three doors and a limit of <b>100 entries per minute</b>. If each door counts on its own clipboard, one guest can walk through all three doors and triple the limit. Put <b>one shared counter board</b> in the middle (Redis) and every gate enforces the same truth.</p>
${two(
  box('In-memory counter fails', 'Three app servers each allowing 100/min actually allow <b>300/min</b> — and restart wipes the count.', 'do2'),
  box('Redis holds one truth', 'Every instance increments the same key, atomically, and <b>TTL</b> resets the board automatically.', 'xanh'),
)}`,
  },

  /* 4 · Why Redis for rate limiting */
  {
    t: 'Why rate limiting is the archetypal Redis problem',
    giua: true,
    body: icards([
      [icBolt, 'Atomic', `${c('INCR')} and Lua scripts run without interruption — concurrent requests never clobber the count.`],
      [icClock, 'Sub-millisecond fast', 'Runs on the hot path of every incoming request, so checking the limit must add almost zero latency.'],
      [icNodes, 'Shared across instances', 'Every replica of your API checks the exact same counter — the limit holds no matter which server answers.'],
      [icSand, 'Forgets old data itself', `Keys expire via ${c('EXPIRE')} / ${c('PEXPIRE')} — no cleanup cron jobs, no unbounded table growth.`],
    ], 2, { fs: 20 }) +
    box('The four-way trade-off', 'No single algorithm wins every case: <b>Fixed window</b> is cheapest · <b>Sliding approx</b> is the practical default · <b>Sliding log</b> is exact · <b>Token bucket</b> allows deliberate bursts.', 'lam'),
  },

  /* 5 · Algorithm 1: Fixed window code + CLI output */
  {
    t: '1 · Fixed window — two commands',
    body: js(`// Simplest possible: a counter per window, with a TTL
export async function fixedWindow(id, limit = 100, windowSec = 60) {
  const bucket = Math.floor(Date.now() / (windowSec * 1000));
  const key = \`rl:\${id}:\${bucket}\`;
  const p = redis.multi();
  p.incr(key);
  p.expire(key, windowSec, 'NX');
  const [count] = await p.exec();
  return { allowed: count <= limit, count, resetIn: windowSec };
}`, { sm: true, hl: [5, 6, 7] }) +
    two(
      cot(
        redisCli(`for i in $(seq 1 5); do redis-cli INCR "rl:ip1:29783364"; done
redis-cli TTL "rl:ip1:29783364"`, { sm: true }),
        term(`(integer) 1
(integer) 2
(integer) 3
(integer) 4
(integer) 5
(integer) 55`, { sm: true, hl: [6] }),
      ),
      box('How it works', `<ul style="margin:4px 0 0;font-size:19px">
<li><b>Key</b> encodes the time bucket (${c('Math.floor(now / 60s)')})</li>
<li><b>${c('MULTI')}</b> sends ${c('INCR')} + ${c('EXPIRE')} together</li>
<li><b>${c('NX')}</b> sets TTL only on the first hit — later requests never extend the window</li>
<li>Old buckets expire on their own</li>
</ul>`, 'lam'),
      'r64',
    ),
  },

  /* 6 · Fixed window flaw: boundary burst */
  {
    t: 'The fixed-window flaw: 2× burst at the boundary',
    body: `${boundarySvg()}
${two(
  box('When it is fine', 'A coarse <b>API quota</b> or analytics limit where an occasional 2× spike across a minute boundary will not hurt you.', 'xanh'),
  box('When it is NOT fine', 'A <b>login endpoint</b>, password reset, or an <b>expensive AI call</b> — 200 requests in two seconds doubles your peak load.', 'do2'),
)}`,
  },

  /* 7 · Algorithm 2: Sliding window approx — idea & real trace */
  {
    t: '2 · Sliding window (approx) — the practical default',
    body: `${slidingApproxSvg()}
${term(`t=11:59:59  prev=100 cur=1   elapsed=0.98  weighted=3    → allowed
t=12:00:01  prev=100 cur=1   elapsed=0.02  weighted=99   → allowed
t=12:00:02  prev=100 cur=2   elapsed=0.03  weighted=99   → allowed
t=12:00:03  prev=100 cur=3   elapsed=0.05  weighted=98   → DENIED at 101`, { sm: true, hl: [4], title: 'weighted sliding window trace (limit = 100)' })}
${box('Why most production limiters use this', 'Two counters and one multiplication kill the boundary burst. It assumes even spread in the previous window — <b>Cloudflare</b> measured <b>under 0.003% error</b> at scale.', 'xanh')}`,
  },

  /* 8 · Algorithm 2: Sliding window approx — JS code */
  {
    t: '2 · Sliding window (approx) — the code',
    body: js(`// Weight the previous window by how much of it is still in view
export async function slidingApprox(id, limit = 100, windowMs = 60_000) {
  const now = Date.now();
  const cur = Math.floor(now / windowMs);
  const elapsed = (now % windowMs) / windowMs;          // 0.0 … 1.0
  const p = redis.multi();
  p.incr(\`rl:\${id}:\${cur}\`);
  p.expire(\`rl:\${id}:\${cur}\`, Math.ceil(windowMs / 500), 'NX');
  p.get(\`rl:\${id}:\${cur - 1}\`);
  const [count, , prev] = await p.exec();
  const weighted = count + Number(prev || 0) * (1 - elapsed);
  return { allowed: weighted <= limit, weighted: Math.round(weighted) };
}`, { sm: true, hl: [7, 8, 9, 11] }) +
    two(
      box('Why expire at windowMs / 500?', `That is <b>2× the window in seconds</b> — the bucket must stay alive through the <i>next</i> window so ${c('cur - 1')} is still readable.`, 'lam'),
      box('Just one round trip', `${c('MULTI')} pipelines ${c('INCR')}, ${c('EXPIRE NX')}, and ${c('GET prev')} together — constant O(1) memory per client, no Lua needed.`, 'xanh'),
    ),
  },

  /* 9 · Algorithm 3: Sliding window log — Sorted Set + real CLI */
  {
    t: '3 · Sliding window log — exact timestamps',
    body: `${slidingLogSvg()}
${redisCli(`redis-cli ZADD rl:log:ip1 1787001841204 "1787001841204-a1"
redis-cli ZADD rl:log:ip1 1787001842118 "1787001842118-b2"
redis-cli ZREMRANGEBYSCORE rl:log:ip1 0 $(( $(date +%s%3N) - 60000 ))
redis-cli ZCARD rl:log:ip1
redis-cli EXPIRE rl:log:ip1 60`, { sm: true, hl: [3, 4] })}
${term(`(integer) 1
(integer) 1
(integer) 0
(integer) 2
(integer) 1`, { sm: true, hl: [4] })}`,
  },

  /* 10 · Algorithm 3: Sliding window log — Lua & trade-offs */
  {
    t: '3 · Sliding window log — atomic Lua &amp; its cost',
    body: lua(`-- One Lua script: trim, count and add in one atomic step (Chapter 7)
local now, window, limit = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
redis.call('ZREMRANGEBYSCORE', KEYS[1], 0, now - window)
local used = redis.call('ZCARD', KEYS[1])
if used < limit then
  redis.call('ZADD', KEYS[1], now, now .. '-' .. ARGV[4])
  redis.call('PEXPIRE', KEYS[1], window)
  return {1, limit - used - 1}
end
return {0, 0}`, { sm: true, hl: [3, 4, 6, 7] }) +
    cards([
      ['Exact — zero boundary burst', 'Every request is stored with its timestamp, so “how many in the last 60s” is exact at every millisecond.'],
      ['Cost: O(limit) memory / client', '1,000/min × 10,000 active clients = <b>10 million members</b> in RAM — why this is not the default.'],
      ['Two O(log N) operations', `${c('ZREMRANGEBYSCORE')} + ${c('ZADD')}: heavier than two counters, and includes a range delete.`],
      ['Use for expensive things only', 'Login attempts, password resets, AI generation, outbound email — and <b>must</b> run inside one Lua script.'],
    ], 2),
  },

  /* 11 · Algorithm 4: Token bucket — visual & 4 properties */
  {
    t: '4 · Token bucket — bursts on purpose',
    body: `${tokenBucketSvg()}
${cards([
  ['Two numbers per client', `One small Hash (${c('tokens')}, ${c('ts')}): <b>O(1) memory</b> regardless of the rate, unlike the sliding log.`],
  ['Refill is computed, not scheduled', `${c('tokens += elapsed × rate')}, capped at capacity. No background job, no timer — idle clients cost nothing.`],
  ['Bursts are a feature', 'An idle client may fire 20 parallel page-load calls, then settles smoothly to the sustained 5/s rate.'],
  ['Natural Retry-After in ms', `Computes exact milliseconds until the next token — turning a ${c('429')} into a polite backoff.`],
], 2)}`,
  },

  /* 12 · Algorithm 4: Token bucket — Lua script & real trace */
  {
    t: '4 · Token bucket — Lua script &amp; real trace',
    body: lua(`local rate, cap, now, cost = tonumber(ARGV[1]), tonumber(ARGV[2]),
                             tonumber(ARGV[3]), tonumber(ARGV[4])
local b = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(b[1]) or cap
local ts     = tonumber(b[2]) or now
tokens = math.min(cap, tokens + (now - ts) * rate / 1000)
if tokens < cost then
  return {0, math.floor(tokens), math.ceil((cost - tokens) * 1000 / rate)}
end
redis.call('HSET', KEYS[1], 'tokens', tokens - cost, 'ts', now)
redis.call('PEXPIRE', KEYS[1], math.ceil(cap * 1000 / rate) * 2)
return {1, math.floor(tokens - cost), 0}`, { sm: true, hl: [6, 7, 8, 10] }) +
    term(`burst of 20 after idle:  allowed=20  tokens_left=0   retry_after=0ms
21st immediately:        allowed=0   tokens_left=0   retry_after=200ms
after 2s idle:           allowed=10  tokens_left=0   (refilled at 5/s)`, { sm: true, hl: [2], title: 'token bucket trace · cap=20 · rate=5/s · cost=1' }) +
    box('Self-cleaning Hash', `${c('PEXPIRE')} is set to <b>2× the full-refill time</b> — once a bucket would be full anyway, Redis deletes it.`, 'lam'),
  },

  /* 13 · Comparison table */
  {
    t: 'Four algorithms side by side',
    giua: true,
    body: bang(
      ['Algorithm', 'Redis structure', 'Memory / client', 'Boundary burst?', 'Best for'],
      [
        ['Fixed window', '1 String + TTL (MULTI)', 'O(1) — 1 key', '<span class="do">Yes — up to 2×</span>', 'Rough quotas where a 2× spike is fine'],
        ['Sliding (approx)', '2 Strings (MULTI)', 'O(1) — 2 keys', '<span class="xanh">~None (&lt;0.003%)</span>', '<b>Practical default</b> for most APIs'],
        ['Sliding log', '1 Sorted Set (Lua)', '<span class="do">O(limit)</span>', '<span class="xanh">None (exact)</span>', 'Login, password reset, AI, email'],
        ['Token bucket', '1 Hash (Lua)', 'O(1) — 2 fields', 'Deliberate bursts', 'Public APIs needing bursts + Retry-After'],
      ],
      { crit: true, hl: [1], co: 19 },
    ) +
    two(
      box('Default choice', 'Start with <b>Sliding window (approx)</b>: two counters, one multiplication, &lt;0.003% error (Cloudflare).', 'xanh'),
      box('When to reach for Lua', 'Whenever you need <b>exact counts</b> (sliding log) or <b>controlled bursts + Retry-After</b> (token bucket).', 'lam'),
    ) +
    pickerSvg(),
  },

  /* 14 · Pitfall: check-then-increment race */
  {
    t: 'Pitfall: check-then-increment is a race',
    body: `${raceSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Two round trips: ${c('GET')} then ${c('INCR')}</b></p>
<p style="font-size:18px;margin:6px 0 0">Reads like plain English (“if under limit, allow and add 1”), yet races under the <b>exact load</b> it was built to stop. With 50 concurrent workers, a limit of 100 lets 140 requests through — 40% over budget.</p>`,
  `<p style="font-size:19px;margin:0"><b>Make ${c('INCR')} BE the check — or use Lua</b></p>
<p style="font-size:18px;margin:6px 0 0">Call ${c('INCR')} first, compare the returned number, reject if over (a slightly high count self-corrects at TTL). For sliding log or token bucket, put read-decide-write in <b>one Lua script</b> (Ch 7).</p>`,
  '✗ Wrong — check, then increment',
  '✓ Right — increment-first or Lua',
)}`,
  },

  /* 15 · Choosing the key */
  {
    t: 'Choosing the key matters more than the algorithm',
    body: icards([
      [icUser, 'By user ID', 'Fairest unit, available after auth. Pair with an IP limit on signup — or one person registers 10,000 accounts.'],
      [icGlobe, 'By IP address', 'Always available, but blunt: one office or mobile carrier NAT hides thousands behind one IP. Never the sole control.'],
      [icKey, 'By API key', 'The right unit for a public API. Tie it to a pricing tier so limits change without a deploy.'],
      [icRoute, 'By endpoint, too', `${c('rl:${userId}:${route}')}. One global 100/min bucket lets a cheap poll starve an expensive AI call. Separate costs.`],
    ], 2, { fs: 19 }) +
    box('Rule of thumb', 'Key by <b>who + what</b> (per user/API key <i>and</i> per endpoint), with <b>IP</b> as a blunt fallback for unauthenticated routes.', 'xanh'),
  },

  /* 16 · Production & security: X-Forwarded-For spoofing */
  {
    t: 'Security trap: trusting X-Forwarded-For blindly',
    body: `${proxySvg()}
${two(
  box('The attacker’s view', `${c('X-Forwarded-For')} is just an HTTP header — <b>client-supplied</b> unless your reverse proxy strips or overwrites it. Forging a random IP on every call gives unlimited buckets.`, 'do2'),
  box('How to defend in production', `Overwrite the header at your proxy edge, take the <b>correct hop</b>, and configure ${c('trust proxy')} deliberately (Docker course, Lesson 10.5).`, 'xanh'),
)}`,
  },

  /* 17 · HTTP RateLimit headers */
  {
    t: 'HTTP headers: making your limiter usable by clients',
    body: ts(`// The response headers that make a limiter usable by clients
res.set({
  'RateLimit-Limit':     String(limit),
  'RateLimit-Remaining': String(Math.max(0, limit - used)),
  'RateLimit-Reset':     String(resetSeconds),
});
if (!allowed) return res.status(429).set('Retry-After', String(retryAfter)).json({
  error: 'rate_limited', retryAfter,
});`, { sm: true, hl: [3, 4, 5, 7] }) +
    bang(
      ['Header', 'Meaning', 'Why clients care'],
      [
        [c('RateLimit-Limit'), 'Maximum requests allowed in the window', 'Shows the quota ceiling up front'],
        [c('RateLimit-Remaining'), 'Requests left right now', 'Client can throttle itself before hitting 0'],
        [c('RateLimit-Reset'), 'Seconds until the window resets', 'SDK knows when full capacity returns'],
        [c('Retry-After') + ' (on 429)', 'Wait time before retrying', 'Turns a hammering client into a polite one'],
      ],
      { crit: true, co: 17 },
    ) +
    box('IETF draft standard', 'Following the IETF RateLimit header draft lets standard clients and SDKs back off without custom code.', 'lam'),
  },

  /* 18 · Exercise + solution */
  {
    t: 'Exercise: pick the key &amp; algorithm',
    body: `<p style="margin:0;font-size:21px">Choose the <b>limiter key</b> and the <b>best algorithm</b> for each endpoint:</p>` +
    bang(
      ['#', 'Endpoint', 'Workload &amp; risk'],
      [
        ['1', c('GET /api/products'), 'Public API · page loads fire 20 parallel calls, sustained 5/s'],
        ['2', c('POST /auth/login'), 'Security-critical · max 5 tries/min, zero boundary burst allowed'],
        ['3', c('POST /auth/signup'), 'Unauthenticated · stop one bot registering 10,000 accounts'],
        ['4', c('GET /api/orders'), 'General authenticated API · 100 req/min across 50k active users'],
      ],
      { crit: true, co: 18 },
    ) +
    box('Answers', `<ol style="margin:4px 0 0;font-size:18px;gap:4px">
<li>${c('rl:${apiKey}:products')} · <b>Token bucket</b> — allows 20-call bursts and gives exact ${c('Retry-After')}</li>
<li>${c('rl:${email}:login')} (+ IP) · <b>Sliding window log</b> — exact, and limit 5 means only 5 members per key</li>
<li>${c('rl:${ip}:signup')} (trusted proxy) · <b>Sliding approx</b> or <b>log</b> — no user ID exists yet</li>
<li>${c('rl:${userId}:orders')} · <b>Sliding approx</b> — O(1) memory, &lt;0.003% error, one ${c('MULTI')} round trip</li>
</ol>`, 'xanh'),
  },

  /* 19 · Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>How does a <b>100/min</b> fixed window allow <b>200 requests</b> in 2 seconds — and how does sliding approx fix it?</li>
<li>Why does <b>check-then-increment</b> (${c('GET')} then ${c('INCR')}) race under load, and what are the two fixes?</li>
<li>Why key by <b>user + endpoint</b>, and what breaks if you blindly trust ${c('X-Forwarded-For')}?</li>
</ol>
${box('Answers', `1) 100 at 11:59:59 + 100 at 12:00:01 hit two buckets; sliding approx adds ${c('prev × (1 − elapsed)')}. 2) Concurrent calls all read 99 and pass; call ${c('INCR')} first, or put multi-step logic in one Lua script. 3) One global bucket lets cheap polls starve expensive calls; forged ${c('X-Forwarded-For')} gives attackers unlimited buckets.`, 'xanh')}`,
  },

  /* 20 · Summary & next */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li><b>Fixed window</b>: 2 commands, but allows <b>2×</b> burst at the boundary</li>
<li><b>Sliding approx</b>: 2 counters + 1 multiply (<b>&lt;0.003%</b> error) — the practical default</li>
<li><b>Sliding log</b> (exact, O(limit) RAM) &amp; <b>token bucket</b> (bursts + ${c('Retry-After')}) need <b>one Lua script</b></li>
<li>Never check-then-increment — make ${c('INCR')} be the check; key by <b>user + endpoint</b> + trusted proxy</li>
<li>Next: <b>Chapter 4 · Lesson 4.1 — Lists</b></li>
</ul>
${box('Practice &amp; related lessons', 'Code Lab: build all four limiters — <b>cuongthai.com/code-lab/redis</b> · Also see <b>Node.js 12.4</b> &amp; <b>API Design 12.4</b>.', 'lam')}`,
  },
]);
