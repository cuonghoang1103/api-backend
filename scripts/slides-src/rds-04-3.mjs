/**
 * rds-04-3 — Redis · Chapter 4 · Lesson 4.3 "Sorted sets: the structure that does everything" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Redis 8 · Chapter 4 · Lesson 4.3). Mọi lệnh và output đều chép nguyên từ bài web.
 */
import { lamDeck, redisCli, term, runRedis, bang, two, cot, box, steps, cards, icards, iconSvg, hub, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-04-3',
  code: 'RDS 4.3',
  title: 'Sorted sets: the structure that does everything',
  sub: 'Hash table + skip list · ZADD flags · unified ZRANGE · 2^53 double edge · trimming & combining',
};

/* Icon nét mảnh 1 màu cho icards. */
const icoStack = iconSvg('<path d="M12 3L3 8l9 5 9-5-9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 18l9 5 9-5"/>', '#336791');
const icoFlag = iconSvg('<path d="M4 21V4"/><path d="M4 5h12l-2 4 2 4H4"/>', '#e08a1e');
const icoSlice = iconSvg('<path d="M3 6h18"/><path d="M6 12h12"/><path d="M10 18h4"/>', '#2f7d4f');
const icoWarn = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 9v5"/><circle cx="12" cy="17" r=".8" fill="#c0392b"/>', '#c0392b');
const icoRank = iconSvg('<path d="M4 19h16"/><path d="M6 19v-7h3v7"/><path d="M10.5 19V7h3v12"/><path d="M15 19v-9h3v9"/>', '#336791');
const icoScore = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#2f7d4f');
const icoLex = iconSvg('<path d="M4 18l4-12 4 12"/><path d="M5.5 14h5"/><path d="M15 8h5l-5 10h5"/>', '#e08a1e');
const icoRev = iconSvg('<path d="M7 7h11l-3-3"/><path d="M17 17H6l3 3"/>', '#b85a2b');

/* Slide 3: Bảng xếp hạng trực tiếp — ví dụ đời thường trước định nghĩa. */
const scoreboardSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="sbA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="6" width="552" height="252" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="28" y="36" font-size="19" font-weight="800" fill="#b85a2b">Live Tournament Scoreboard (always sorted)</text>
  <rect x="24" y="50" width="38" height="34" rx="7" fill="#e08a1e"/><text x="43" y="73" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#1</text>
  <text x="76" y="73" font-size="19" font-weight="700" fill="#262626" font-family="Menlo,monospace">erin</text>
  <rect x="155" y="54" width="305" height="26" rx="6" fill="#2f7d4f" opacity=".82"/>
  <text x="472" y="73" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">1890</text>
  <rect x="24" y="96" width="38" height="34" rx="7" fill="#336791"/><text x="43" y="119" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#2</text>
  <text x="76" y="119" font-size="19" font-weight="700" fill="#262626" font-family="Menlo,monospace">dave</text>
  <rect x="155" y="100" width="265" height="26" rx="6" fill="#336791" opacity=".82"/>
  <text x="432" y="119" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">1720</text>
  <rect x="24" y="142" width="38" height="34" rx="7" fill="#336791"/><text x="43" y="165" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#3</text>
  <text x="76" y="165" font-size="19" font-weight="700" fill="#262626" font-family="Menlo,monospace">bob</text>
  <rect x="155" y="146" width="265" height="26" rx="6" fill="#336791" opacity=".55"/>
  <text x="432" y="165" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">1720</text>
  <rect x="24" y="188" width="38" height="34" rx="7" fill="#888"/><text x="43" y="211" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#4</text>
  <text x="76" y="211" font-size="19" font-weight="700" fill="#262626" font-family="Menlo,monospace">alice</text>
  <rect x="155" y="192" width="215" height="26" rx="6" fill="#e08a1e" opacity=".72"/>
  <text x="382" y="211" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">1500</text>
  <text x="28" y="245" font-size="16" fill="#666">Unique players · score updates move a player to the right slot</text>
  <line x1="566" y1="132" x2="622" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sbA)"/>
  <text x="594" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">ask</text>
  <rect x="630" y="6" width="472" height="252" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="652" y="36" font-size="19" font-weight="800" fill="#245077">Four questions, one command each</text>
  <rect x="650" y="52" width="432" height="40" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="664" y="78" font-size="17" fill="#262626">Who are the top 10?</text>
  <text x="1068" y="78" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">O(log N+K)</text>
  <rect x="650" y="100" width="432" height="40" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="664" y="126" font-size="17" fill="#262626">How many between 1500–1750?</text>
  <text x="1068" y="126" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">O(log N)</text>
  <rect x="650" y="148" width="432" height="40" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="664" y="174" font-size="17" fill="#262626">What rank is Dave?</text>
  <text x="1068" y="174" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">O(log N)</text>
  <rect x="650" y="196" width="432" height="40" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="664" y="222" font-size="17" fill="#262626">Everything older than 1 hour?</text>
  <text x="1068" y="222" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">O(log N+K)</text>
</svg>`;

/* Slide 5: Hai cấu trúc giả vờ là một — Hash table + Skip list. */
const dualStructSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="dsG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="dsB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="6" y="6" width="338" height="284" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="175" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Hash Table · O(1)</text>
  <text x="175" y="56" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">member → score</text>
  <g font-family="Menlo,monospace" font-size="17">
    <rect x="26" y="70" width="142" height="36" rx="7" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="97" y="94" text-anchor="middle" fill="#262626">"carol"</text>
    <line x1="168" y1="88" x2="212" y2="88" stroke="#336791" stroke-width="2.5" marker-end="url(#dsB)"/>
    <rect x="216" y="70" width="106" height="36" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.8"/><text x="269" y="94" text-anchor="middle" font-weight="700" fill="#b85a2b">1310</text>
    <rect x="26" y="114" width="142" height="36" rx="7" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="97" y="138" text-anchor="middle" fill="#262626">"alice"</text>
    <line x1="168" y1="132" x2="212" y2="132" stroke="#336791" stroke-width="2.5" marker-end="url(#dsB)"/>
    <rect x="216" y="114" width="106" height="36" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.8"/><text x="269" y="138" text-anchor="middle" font-weight="700" fill="#b85a2b">1500</text>
    <rect x="26" y="158" width="142" height="36" rx="7" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="97" y="182" text-anchor="middle" fill="#262626">"bob"</text>
    <line x1="168" y1="176" x2="212" y2="176" stroke="#336791" stroke-width="2.5" marker-end="url(#dsB)"/>
    <rect x="216" y="158" width="106" height="36" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.8"/><text x="269" y="182" text-anchor="middle" font-weight="700" fill="#b85a2b">1720</text>
    <rect x="26" y="202" width="142" height="36" rx="7" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="97" y="226" text-anchor="middle" fill="#262626">"dave"</text>
    <line x1="168" y1="220" x2="212" y2="220" stroke="#336791" stroke-width="2.5" marker-end="url(#dsB)"/>
    <rect x="216" y="202" width="106" height="36" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.8"/><text x="269" y="226" text-anchor="middle" font-weight="700" fill="#b85a2b">1720</text>
  </g>
  <text x="175" y="270" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">ZSCORE never touches skip list</text>

  <text x="377" y="144" text-anchor="middle" font-size="28" font-weight="800" fill="#b85a2b">+</text>
  <text x="377" y="170" text-anchor="middle" font-size="16" fill="#666">same</text>
  <text x="377" y="190" text-anchor="middle" font-size="16" fill="#666">entries</text>

  <rect x="410" y="6" width="694" height="284" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="757" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Skip List · O(log N) · ordered by (score, member)</text>
  <g font-family="Menlo,monospace" font-size="16">
    <text x="424" y="88" font-weight="700" fill="#555">L2</text>
    <text x="424" y="142" font-weight="700" fill="#555">L1</text>
    <text x="424" y="196" font-weight="700" fill="#555">L0</text>
    <rect x="458" y="66" width="66" height="34" rx="6" fill="#2f7d4f"/><text x="491" y="88" text-anchor="middle" font-weight="700" fill="#fff">HEAD</text>
    <rect x="458" y="120" width="66" height="34" rx="6" fill="#2f7d4f"/><text x="491" y="142" text-anchor="middle" font-weight="700" fill="#fff">HEAD</text>
    <rect x="458" y="174" width="66" height="34" rx="6" fill="#2f7d4f"/><text x="491" y="196" text-anchor="middle" font-weight="700" fill="#fff">HEAD</text>
    <rect x="556" y="174" width="96" height="34" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="604" y="196" text-anchor="middle" fill="#262626">carol</text>
    <rect x="684" y="120" width="96" height="34" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="732" y="142" text-anchor="middle" fill="#262626">alice</text>
    <rect x="684" y="174" width="96" height="34" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="732" y="196" text-anchor="middle" fill="#262626">alice</text>
    <rect x="812" y="66" width="96" height="34" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/><text x="860" y="88" text-anchor="middle" font-weight="700" fill="#262626">bob</text>
    <rect x="812" y="120" width="96" height="34" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/><text x="860" y="142" text-anchor="middle" font-weight="700" fill="#262626">bob</text>
    <rect x="812" y="174" width="96" height="34" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/><text x="860" y="196" text-anchor="middle" font-weight="700" fill="#262626">bob</text>
    <rect x="940" y="174" width="96" height="34" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/><text x="988" y="196" text-anchor="middle" font-weight="700" fill="#262626">dave</text>
    <line x1="524" y1="83" x2="808" y2="83" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#dsG)"/>
    <line x1="908" y1="83" x2="1058" y2="83" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#dsG)"/>
    <line x1="524" y1="137" x2="680" y2="137" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#dsG)"/>
    <line x1="780" y1="137" x2="808" y2="137" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#dsG)"/>
    <line x1="908" y1="137" x2="1058" y2="137" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#dsG)"/>
    <line x1="524" y1="191" x2="552" y2="191" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#dsG)"/>
    <line x1="652" y1="191" x2="680" y2="191" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#dsG)"/>
    <line x1="780" y1="191" x2="808" y2="191" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#dsG)"/>
    <line x1="908" y1="191" x2="936" y2="191" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#dsG)"/>
    <line x1="1036" y1="191" x2="1058" y2="191" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#dsG)"/>
    <text x="1080" y="88" text-anchor="middle" fill="#888">nil</text>
    <text x="1080" y="142" text-anchor="middle" fill="#888">nil</text>
    <text x="1080" y="196" text-anchor="middle" fill="#888">nil</text>
    <text x="604" y="234" text-anchor="middle" font-weight="700" fill="#1f6b40">1310</text>
    <text x="732" y="234" text-anchor="middle" font-weight="700" fill="#1f6b40">1500</text>
    <text x="860" y="234" text-anchor="middle" font-weight="700" fill="#b85a2b">1720</text>
    <text x="988" y="234" text-anchor="middle" font-weight="700" fill="#b85a2b">1720</text>
  </g>
  <text x="757" y="270" text-anchor="middle" font-size="16" fill="#404040">Each level skips ~half the nodes · ties break by member ("bob" &lt; "dave")</text>
</svg>`;

/* Slide 6: Mã hoá listpack → skiplist một chiều. */
const listpackSvg = () => `<svg viewBox="0 0 1110 168" width="1110" height="168" font-family="Arial">
  <defs><marker id="lpA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="6" width="514" height="156" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="263" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">listpack · one flat byte buffer</text>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="22" y="48" width="60" height="42" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/><text x="52" y="75" text-anchor="middle" fill="#262626">carol</text>
    <rect x="82" y="48" width="60" height="42" fill="#fbe9dc" stroke="#e08a1e" stroke-width="1.8"/><text x="112" y="75" text-anchor="middle" fill="#b85a2b">1310</text>
    <rect x="142" y="48" width="60" height="42" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/><text x="172" y="75" text-anchor="middle" fill="#262626">alice</text>
    <rect x="202" y="48" width="60" height="42" fill="#fbe9dc" stroke="#e08a1e" stroke-width="1.8"/><text x="232" y="75" text-anchor="middle" fill="#b85a2b">1500</text>
    <rect x="262" y="48" width="60" height="42" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/><text x="292" y="75" text-anchor="middle" fill="#262626">bob</text>
    <rect x="322" y="48" width="60" height="42" fill="#fbe9dc" stroke="#e08a1e" stroke-width="1.8"/><text x="352" y="75" text-anchor="middle" fill="#b85a2b">1720</text>
    <rect x="382" y="48" width="60" height="42" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/><text x="412" y="75" text-anchor="middle" fill="#262626">dave</text>
    <rect x="442" y="48" width="60" height="42" fill="#fbe9dc" stroke="#e08a1e" stroke-width="1.8"/><text x="472" y="75" text-anchor="middle" fill="#b85a2b">1720</text>
  </g>
  <text x="263" y="122" text-anchor="middle" font-size="16" fill="#404040">≤ 128 entries AND every member ≤ 64 bytes</text>
  <text x="263" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Linear scan O(N) — tiny N, huge RAM savings</text>

  <line x1="528" y1="62" x2="674" y2="62" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#lpA)"/>
  <text x="601" y="48" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">exceeds limit</text>
  <text x="601" y="86" text-anchor="middle" font-size="16" fill="#555">auto upgrade</text>
  <line x1="676" y1="122" x2="530" y2="122" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 5"/>
  <text x="603" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">✗ never reverts</text>

  <rect x="684" y="6" width="420" height="156" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="894" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">skiplist + hash table</text>
  <rect x="702" y="50" width="184" height="40" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="794" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Hash Table · O(1)</text>
  <rect x="898" y="50" width="188" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="992" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Skip List · O(log N)</text>
  <text x="894" y="122" text-anchor="middle" font-size="16" fill="#404040">One-way conversion (just like Sets)</text>
  <text x="894" y="146" text-anchor="middle" font-size="16" fill="#555">More pointer overhead · scales to millions</text>
</svg>`;

/* Slide 10: Cuộc đua điểm cao vs ZADD GT đơn luồng. */
const raceSvg = () => `<svg viewBox="0 0 1110 230" width="1110" height="230" font-family="Arial">
  <rect x="6" y="6" width="538" height="218" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ Naive read-modify-write (two app servers)</text>
  <g font-size="16">
    <rect x="24" y="50" width="236" height="42" rx="7" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
    <text x="142" y="76" text-anchor="middle" fill="#262626">t1 · App A: ZSCORE → 1500</text>
    <rect x="280" y="50" width="246" height="42" rx="7" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
    <text x="403" y="76" text-anchor="middle" fill="#262626">t1 · App B: ZSCORE → 1500</text>
    <rect x="24" y="102" width="502" height="42" rx="7" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
    <text x="275" y="128" text-anchor="middle" fill="#262626">t2 · App A sees 1800 &gt; 1500 → writes <tspan font-weight="800" fill="#1f6b40">1800</tspan></text>
    <rect x="24" y="154" width="502" height="52" rx="7" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
    <text x="275" y="177" text-anchor="middle" font-weight="800" fill="#a52a1d">t3 · App B sees 1600 &gt; 1500 → writes 1600 LAST</text>
    <text x="275" y="198" text-anchor="middle" font-size="16" fill="#a52a1d">Lower score wins — high score 1800 is silently lost!</text>
  </g>

  <rect x="566" y="6" width="538" height="218" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ ZADD GT CH inside single-threaded Redis</text>
  <g font-size="16">
    <rect x="584" y="52" width="502" height="46" rx="7" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
    <text x="835" y="81" text-anchor="middle" fill="#262626" font-family="Menlo,monospace">t1 · ZADD board GT CH 1800 alice → <tspan font-weight="800" fill="#1f6b40">1 (1800)</tspan></text>
    <rect x="584" y="108" width="502" height="46" rx="7" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
    <text x="835" y="137" text-anchor="middle" fill="#262626" font-family="Menlo,monospace">t2 · ZADD board GT CH 1600 alice → <tspan font-weight="800" fill="#b85a2b">0 (refused)</tspan></text>
    <rect x="584" y="164" width="502" height="44" rx="7" fill="#e1f4e8" stroke="#2f7d4f" stroke-width="2"/>
    <text x="835" y="192" text-anchor="middle" font-weight="800" fill="#1f6b40">Final score = 1800 · cannot interleave · no Lua/WATCH</text>
  </g>
</svg>`;

/* Slide 14: Ranh giới độ chính xác 2^53 của IEEE-754 double. */
const doubleEdgeSvg = () => `<svg viewBox="0 0 1110 180" width="1110" height="180" font-family="Arial">
  <text x="16" y="26" font-size="18" font-weight="800" fill="#404040">IEEE-754 double (53-bit significand) — where integers stop being exact</text>
  <rect x="16" y="42" width="644" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="338" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Exact integers: 0 … 2^53 (9,007,199,254,740,992)</text>
  <rect x="668" y="42" width="426" height="48" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="881" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">&gt; 2^53: silently rounded!</text>
  <line x1="664" y1="34" x2="664" y2="104" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <rect x="16" y="106" width="310" height="64" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="171" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">✓ Millisecond timestamps</text>
  <text x="171" y="156" text-anchor="middle" font-size="16" fill="#555">Safe until the year 287,396</text>
  <rect x="342" y="106" width="318" height="64" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="501" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ Money as integer cents</text>
  <text x="501" y="156" text-anchor="middle" font-size="16" fill="#555">Avoids binary float drift</text>
  <rect x="668" y="106" width="426" height="64" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>
  <text x="881" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">✗ 64-bit snowflake IDs &amp; ns timestamps</text>
  <text x="881" y="156" text-anchor="middle" font-size="16" fill="#555">Put large IDs in the member, not the score</text>
</svg>`;

/* Slide 16: Cắt bảng xếp hạng & quét cửa sổ trượt. */
const trimSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <rect x="6" y="6" width="538" height="186" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="275" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Leaderboard trim: ZREMRANGEBYRANK k 0 -101</text>
  <rect x="26" y="54" width="234" height="48" rx="7" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="143" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">0 … -101 (dropped)</text>
  <rect x="268" y="54" width="256" height="48" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="396" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">top 100 (-100 … -1)</text>
  <text x="275" y="136" text-anchor="middle" font-size="17" fill="#333">Ranks are ascending — deletes all except the last 100</text>
  <text x="275" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Sorted-set equivalent of LTRIM · bounded memory</text>

  <rect x="566" y="6" width="538" height="186" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="835" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Sliding window: ZREMRANGEBYSCORE k -inf cutoff</text>
  <rect x="586" y="54" width="224" height="48" rx="7" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="698" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">≤ cutoff (swept)</text>
  <rect x="818" y="54" width="266" height="48" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="951" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">active window (kept)</text>
  <text x="835" y="136" text-anchor="middle" font-size="17" fill="#333">Score = timestamp · runs in O(log N + removed)</text>
  <text x="835" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Exact sliding-window rate limiter (Lesson 3.5)</text>
</svg>`;

/* Slide 17: Phép gộp WEIGHTS + AGGREGATE. */
const unionSvg = () => `<svg viewBox="0 0 1110 116" width="1110" height="116" font-family="Arial">
  <defs><marker id="unA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="10" width="210" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="111" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">s1 · weight × 1</text>
  <text x="111" y="78" text-anchor="middle" font-size="18" fill="#262626" font-family="Menlo,monospace">a:1  b:2</text>

  <text x="236" y="66" text-anchor="middle" font-size="26" font-weight="800" fill="#b85a2b">+</text>

  <rect x="256" y="10" width="234" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="373" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">s2 · weight × 0.5</text>
  <text x="373" y="78" text-anchor="middle" font-size="18" fill="#262626" font-family="Menlo,monospace">b:10  c:20</text>

  <line x1="496" y1="58" x2="572" y2="58" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#unA)"/>
  <text x="534" y="44" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">SUM</text>

  <rect x="580" y="10" width="524" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="842" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">out (blends recency &amp; popularity in Redis)</text>
  <text x="842" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">a: 1×1=1 · b: 2×1+10×0.5=7 · c: 20×0.5=10</text>
  <text x="842" y="94" text-anchor="middle" font-size="16" fill="#555">AGGREGATE: SUM (default) · MIN · MAX (best single day)</text>
</svg>`;

/* Slide 18: Thực tế BullMQ delayed jobs (Node.js bài 13.4). */
const bullmqSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs><marker id="bmA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="10" width="236" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="124" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">App / Producer</text>
  <text x="124" y="72" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">ZADD delayed runAt id</text>

  <line x1="246" y1="52" x2="306" y2="52" stroke="#b85a2b" stroke-width="3" marker-end="url(#bmA)"/>

  <rect x="312" y="10" width="466" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="545" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">BullMQ delayed zset (score = run_at ms)</text>
  <g font-family="Menlo,monospace" font-size="16">
    <rect x="330" y="48" width="136" height="34" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="1.6"/><text x="398" y="70" text-anchor="middle" fill="#262626">j1 · +100ms</text>
    <rect x="477" y="48" width="136" height="34" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="1.6"/><text x="545" y="70" text-anchor="middle" fill="#262626">j2 · +500ms</text>
    <rect x="624" y="48" width="136" height="34" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="1.6"/><text x="692" y="70" text-anchor="middle" fill="#262626">j3 · +2000ms</text>
  </g>

  <line x1="782" y1="52" x2="842" y2="52" stroke="#b85a2b" stroke-width="3" marker-end="url(#bmA)"/>

  <rect x="848" y="10" width="256" height="84" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="976" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Node.js Worker</text>
  <text x="976" y="72" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">score ≤ now → run</text>

  <rect x="6" y="118" width="1098" height="106" rx="12" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="26" y="146" font-size="18" font-weight="800" fill="#404040">Measured delay (20 jobs due 100–2,000 ms · Node.js Lesson 13.4):</text>
  <rect x="26" y="160" width="150" height="44" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="101" y="188" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">due (0 ms)</text>
  <rect x="184" y="160" width="222" height="44" rx="7" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="295" y="188" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">+47.9 ms avg late</text>
  <rect x="414" y="160" width="386" height="44" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="607" y="188" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">+911 ms worst (busy worker)</text>
  <text x="822" y="180" font-size="17" font-weight="800" fill="#245077">Guarantee: “not before”</text>
  <text x="822" y="202" font-size="16" fill="#555">Never “exactly at”</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 4 — Lists', bai: '4.3' }, [
  {
    cover: true,
    t: 'Sorted sets: the structure<br>that does everything',
    sub: 'Hash table + skip list · ZADD flags · unified ZRANGE ·<br>the 2<sup>53</sup> double edge · trimming &amp; combining.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: icards([
      [icoStack, 'Dual internals', `Hash table (${c('O(1)')} score) + skip list (<code class="i" style="white-space:nowrap">O(log N)</code> ranks &amp; ranges) — or flat ${c('listpack')} under 128 entries.`],
      [icoFlag, 'ZADD flags', `${c('NX/XX')}, ${c('GT/LT')}, ${c('CH')}, ${c('INCR')} — atomic, race-free high-score updates inside Redis without ${c('WATCH')} or Lua.`],
      [icoSlice, 'Unified ZRANGE', `One Redis 6.2+ command to slice by rank, ${c('BYSCORE')}, or ${c('BYLEX')} — plus ${c('REV')}, ${c('LIMIT')}, and exclusive bounds.`],
      [icoWarn, 'Hard edges &amp; ops', `The IEEE-754 ${c('2^53')} double limit, popping &amp; trimming for bounded RAM, and ${c('ZUNIONSTORE WEIGHTS')}.`],
    ], 2, { fs: 21 }) +
    box('Why it matters', `Adding one floating-point score to each Set member turns simple membership into ordered indexing — powering leaderboards, sliding-window rate limiters, and delayed queues in <b>O(log N)</b>.`, 'lam'),
  },

  {
    t: 'Everyday example first: a live tournament scoreboard',
    body: `${scoreboardSvg()}
<p style="font-size:22px;margin:0">A <b>sorted set (zset)</b> is a Set where every unique string <b>member</b> carries a floating-point <b>score</b>, and members stay ordered by score at all times.</p>
${two(
  box('Plain Set (SADD)', `Can only answer <i>“is this member in there?”</i> — no ordering, no top-K, no score windows.`, ''),
  box('Sorted Set (ZADD)', `Answers top-10, score counts, member rank, and <i>“older than 1 hour”</i> — each in <b>O(log N)</b>, one command.`, 'xanh'),
)}`,
  },

  {
    t: 'One structure, six production jobs',
    body: hub(['Sorted Set', '(zset)'], [
      { t: 'Top-K leaderboard', s: 'ZRANGE k 0 9 REV', mau: '#e08a1e' },
      { t: 'Rank &amp; score lookup', s: 'ZSCORE O(1) · ZRANK', mau: '#336791' },
      { t: 'Time-window query', s: 'score = timestamp ms', mau: '#2f7d4f' },
      { t: 'Rate limiter', s: 'ZREMRANGEBYSCORE', mau: '#c0392b' },
      { t: 'Delayed job queue', s: 'score = run_at (BullMQ)', mau: '#b85a2b' },
      { t: 'Lexicographic index', s: 'equal scores + BYLEX', mau: '#336791' },
    ], { h: 375, bw: 295, bh: 74, fs: 20 }) +
    box('One mental model', `Whenever you need <b>uniqueness + ordering by a number</b> (points, timestamp, priority), a sorted set replaces hand-rolled indexes.`, 'xanh'),
  },

  {
    t: 'Two structures pretending to be one',
    body: `${dualStructSvg()}
${two(
  box('Hash table: member → score', `${c('ZSCORE')} and ${c('ZADD')} on an existing member are <b>O(1)</b> — a single hash lookup without touching the skip list.`, 'lam'),
  box('Skip list: ordered by (score, member)', `Probabilistic tower of linked lists: find, insert, delete, and range-count in <b>O(log N)</b>. Ties break on member bytes.`, 'xanh'),
)}`,
  },

  {
    t: 'Small sets stay flat: listpack encoding',
    body: `${listpackSvg()}
${bang(['Property', 'listpack', 'skiplist + hash table'], [
  ['Threshold', `${c('…-listpack-entries')} (128) &amp; ${c('…-value')} (64 B)`, 'Above either limit'],
  ['Lookup cost', 'O(N) linear scan — tiny N, cache-friendly', 'O(1) score · O(log N) rank &amp; range'],
  ['Memory', 'One flat allocation — huge RAM savings', 'Pointer &amp; hash-bucket overhead'],
  ['Conversion', 'Auto-upgrades past threshold', '<b>One-way</b> — deleting never reverts'],
], { crit: true, co: 18 })}
${box('Same story as Sets', `Config keys ${c('zset-max-listpack-entries')} (128) and ${c('zset-max-listpack-value')} (64 B) control the one-way upgrade.`, 'lam')}`,
  },

  {
    t: 'First run: ZADD, encoding & the tie-break rule',
    body: two(
      cot(
        redisCli(`redis-cli DEL board >/dev/null
redis-cli ZADD board 1500 alice 1720 bob \\
  1310 carol 1720 dave
redis-cli OBJECT ENCODING board
redis-cli ZSCORE board bob
redis-cli ZCARD board
redis-cli ZRANGE board 0 -1 WITHSCORES`, { sm: true, hl: [2, 3, 4, 7] }),
        box('Why “listpack”?', `Only 4 short entries (under 128 entries and 64 bytes), so Redis keeps ${c('board')} in a flat ${c('listpack')}.`, 'lam'),
      ),
      term(`(integer) 4
"listpack"
"1720"
(integer) 4
1) "carol"
2) "1310"
3) "alice"
4) "1500"
5) "bob"
6) "1720"
7) "dave"
8) "1720"`, { sm: true, hl: [2, 9, 11] }),
      'r64',
    ) +
    box('Tie-break rule: score first, member second — always', `Both ${c('bob')} and ${c('dave')} scored <b>1720</b>; ${c('bob')} comes first because ${c('"bob" < "dave"')} as a byte string. In a leaderboard with many ties, ties sort alphabetically (<i>“rigged toward names starting with A”</i>) — encode a tiebreaker into the score if insertion order matters.`, ''),
  },

  {
    t: 'ZADD is six commands wearing one name',
    body: runRedis(`redis-cli ZADD board NX 9999 alice        # NX: only if absent -> no change
redis-cli ZSCORE board alice
redis-cli ZADD board XX GT CH 1600 alice  # XX: present; GT: only if greater
redis-cli ZADD board XX GT CH 1400 alice  # 1400 < 1600 -> refused
redis-cli ZADD board INCR 50 alice        # behaves like ZINCRBY, returns new score
redis-cli ZINCRBY board -100 alice`, `(integer) 0
"1500"
(integer) 1
(integer) 0
"1650"
"1550"`, { hl: [3, 4], hlOut: [3, 4] }) +
    two(
      box('Many pairs in one call', `${c('ZADD k 1 a 2 b 3 c')} is one atomic write and one round trip. Every flag applies to all pairs in the call.`, 'lam'),
      box('Why CH returned 1, then 0', `Without ${c('CH')}, updating an existing member returns ${c('0')} — you cannot tell a real update apart from a no-op.`, 'xanh'),
    ),
  },

  {
    t: 'The ZADD flag matrix',
    body: bang(['Flag', 'Behavior', 'Practical use'], [
      [`${c('NX')} / ${c('XX')}`, 'Only add new / only update existing (mutually exclusive)', `${c('NX')} sets a starting score without clobbering an existing player`],
      [`${c('GT')} / ${c('LT')}<br><span class="nho" style="white-space:nowrap">Redis 6.2+</span>`, 'Update only if new score is greater / less than current', `${c('GT')} is the whole “high score” logic — no read, no compare, no race`],
      [c('CH'), 'Return count of added <b>or changed</b> members', 'Tell a real score update apart from a refused no-op'],
      [c('INCR'), 'Add to score (like ZINCRBY); returns new score string', `With ${c('NX')}: increment or start; with ${c('GT')}/${c('LT')}: can return ${c('nil')} if refused`],
      ['Multi-pair', `${c('ZADD k 1 a 2 b 3 c')} — flags apply to every pair`, 'Batch multiple members in one atomic round trip'],
    ], { crit: true, co: 19 }) +
    box('Remember', `${c('NX')} and ${c('XX')} cannot be combined. ${c('GT')} and ${c('LT')} do not prevent inserting new members unless you also pass ${c('XX')}.`, 'lam'),
  },

  {
    t: 'Pitfall: the high-score race condition',
    body: `${raceSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>App-side check:</b> ${c('ZSCORE')} → compare in code → ${c('ZADD')}.</p><p style="font-size:19px;margin:6px 0 0">Two servers finishing at once both read <b>1500</b>, both decide theirs is higher, and the <b>lower</b> score wins because it wrote last.</p>`,
  `<p style="font-size:19px;margin:0"><b>Server-side flag:</b> ${c('ZADD board GT CH 1800 alice')}.</p><p style="font-size:19px;margin:6px 0 0">Moves the comparison inside single-threaded Redis (Lesson 1.1). No ${c('WATCH')}, no Lua, no retry loop (Chapter 7). One flag.</p>`,
  '✗ Wrong — read, compare, write',
  '✓ Right — atomic GT CH',
)}`,
  },

  {
    t: 'ZRANGE: one command, four ways to slice',
    body: icards([
      [icoRank, 'By rank (default)', `${c('ZRANGE k 0 9')} — 0-based, negatives from end, <b>inclusive both sides</b> (${c('0 9')} = 10 items). <code class="i" style="white-space:nowrap">O(log N + count)</code>.`],
      [icoScore, 'BYSCORE', `${c('ZRANGE k 1500 1750 BYSCORE')} — value window (${c('-inf')}, ${c('+inf')}, leading ${c('(')} = exclusive). Workhorse for time windows.`],
      [icoLex, 'BYLEX', `${c('ZRANGE k "[a" "[c" BYLEX')} — only meaningful when <b>all members share one score</b>. Bounds: ${c('[')}, ${c('(')}, ${c('-')}, ${c('+')}.`],
      [icoRev, 'REV &amp; LIMIT (6.2+)', `Folds ${c('ZREVRANGE')}, ${c('ZRANGEBYSCORE')}, ${c('ZREVRANGEBYSCORE')}, ${c('ZRANGEBYLEX')}. ${c('LIMIT')} needs ${c('BYSCORE')}/${c('BYLEX')}; ${c('REV')} takes <b>high first</b>.`],
    ], 2, { fs: 18 }) +
    box('Pre-2022 tutorials still show the old commands', `The old family is deprecated, <b>not removed</b> (and will not be). Use unified ${c('ZRANGE')} in new code — one command with flags is easier to build dynamically — without rewriting working code.`, ''),
  },

  {
    t: 'ZRANGE in action: rank & score windows',
    body: two(
      cot(
        redisCli(`redis-cli DEL board >/dev/null
redis-cli ZADD board 1310 carol 1500 alice \\
  1720 bob 1720 dave 1890 erin >/dev/null
redis-cli ZRANGE board 0 2                    # lowest 3
redis-cli ZRANGE board 0 2 REV                # 6.2+: top 3
redis-cli ZRANGE board 1500 1750 BYSCORE      # score window
redis-cli ZRANGE board "(1500" "+inf" BYSCORE # ( exclusive
redis-cli ZRANGE board "+inf" 1500 BYSCORE REV LIMIT 0 2`, { sm: true, hl: [5, 7, 8] }),
        box('Watch REV endpoints!', `With ${c('REV')}, pass the <b>higher bound first</b>: ${c('"+inf" 1500')}. Leading ${c('(')} excludes ${c('1500')}, so ${c('alice')} is skipped.`, ''),
      ),
      term(`1) "carol"
2) "alice"
3) "bob"
1) "erin"
2) "dave"
3) "bob"
1) "alice"
2) "bob"
3) "dave"
1) "bob"
2) "dave"
3) "erin"
1) "erin"
2) "dave"`, { sm: true, hl: [5, 6, 13, 14] }),
      'r64',
    ) +
    box('Ties flip under REV', `Ascending order put ${c('bob')} before ${c('dave')} (${c('"bob" < "dave"')}); ${c('REV')} returns ${c('dave')} before ${c('bob')}.`, 'lam'),
  },

  {
    t: 'Counting, rank lookup & old-to-new mapping',
    body: runRedis(`redis-cli ZCOUNT board 1500 1750
redis-cli ZRANK board dave
redis-cli ZREVRANK board dave WITHSCORE          # Redis 7.2+`, `(integer) 3
(integer) 3
1) (integer) 1
2) "1720"`, { hl: [3], hlOut: [3, 4] }) +
    bang(['Legacy command (still works)', 'Unified Redis 6.2+ ZRANGE form'], [
      [c('ZREVRANGE k 0 9'), c('ZRANGE k 0 9 REV')],
      [c('ZRANGEBYSCORE k min max'), c('ZRANGE k min max BYSCORE')],
      [c('ZREVRANGEBYSCORE k max min'), c('ZRANGE k max min BYSCORE REV')],
      [c('ZRANGEBYLEX k [a [c'), c('ZRANGE k [a [c BYLEX')],
    ], { crit: true, co: 19, cap: 'Same server work — one command with flags' }),
  },

  {
    t: 'The score is a double — and that has a hard edge',
    body: two(
      cot(
        redisCli(`redis-cli ZADD ids 9007199254740993 a   # 2^53 + 1
redis-cli ZSCORE ids a
redis-cli ZADD prices 19.99 book
redis-cli ZINCRBY prices 0.01 book
redis-cli ZADD ranks inf top -inf bottom
redis-cli ZRANGE ranks 0 -1 WITHSCORES`, { sm: true, hl: [1, 2] }),
        box('Silent rounding!', `${c('2^53 + 1')} came back as ${c('2^53')} (${c('…992')}). No error, no warning — two distinct IDs can collapse onto one score.`, 'do2'),
      ),
      term(`(integer) 1
"9007199254740992"
(integer) 1
"20"
(integer) 2
1) "bottom"
2) "-inf"
3) "top"
4) "inf"`, { sm: true, hl: [2, 4] }),
      'r64',
    ) + doubleEdgeSvg(),
  },

  {
    t: 'Double pitfalls & special scores',
    body: vsd(
      `<ul style="font-size:19px;margin:0;gap:5px"><li>64-bit snowflake ID or ns timestamp as score → <b>silently rounds</b> past 2<sup>53</sup></li><li>Currency in float with repeated ${c('ZINCRBY')} → <b>drifts</b> (0.1 is not exact)</li><li>String-comparing returned scores (${c('"20"')} vs ${c('"20.0"')})</li></ul>`,
      `<ul style="font-size:19px;margin:0;gap:5px"><li>Put large 64-bit IDs in the <b>member</b>, smaller value in the score</li><li>Use <b>millisecond</b> timestamps (safe until year 287,396)</li><li>Store money as <b>integer cents</b>; parse scores as numbers</li></ul>`,
      '✗ Pitfalls',
      '✓ Safe patterns',
    ) +
    cards([
      ['inf &amp; -inf are real scores', `Pin a member to the top (${c('inf')}) or bottom (${c('-inf')}) of a board; both are valid range endpoints.`],
      ['nan is an error', `Any op producing NaN (e.g. ${c('ZINCRBY inf')} on ${c('-inf')}) returns an error instead of corrupting the set.`],
      ['No trailing zeros', `Redis returns ${c('"20"')}, not ${c('"20.0"')}. Always parse scores numerically — never string-compare.`],
      ['17 significant digits', `Enough wire precision to round-trip any double cleanly — within what a double can hold.`],
    ], 2),
  },

  {
    t: 'Popping & trimming: keeping sets bounded',
    body: two(
      redisCli(`redis-cli ZPOPMIN board              # lowest, removed
redis-cli ZPOPMAX board 2            # two highest
redis-cli BZPOPMIN delayed 5         # blocking, like BLPOP
redis-cli ZREMRANGEBYSCORE events \\
  "-inf" 1755900000                  # drop older
redis-cli ZREMRANGEBYRANK board \\
  0 -101                             # keep top 100`, { sm: true, hl: [1, 2] }),
      term(`1) "carol"
2) "1310"
1) "erin"
2) "1890"
3) "dave"
4) "1720"
(nil)
(integer) 0
(integer) 0`, { sm: true, hl: [1, 2, 3, 4, 5, 6] }),
      'r64',
    ) + trimSvg(),
  },

  {
    t: 'Combining sets: ZUNIONSTORE & WEIGHTS',
    body: two(
      redisCli(`redis-cli ZADD s1 1 a 2 b >/dev/null
redis-cli ZADD s2 10 b 20 c >/dev/null
redis-cli ZUNIONSTORE out 2 s1 s2 \\
  WEIGHTS 1 0.5 AGGREGATE SUM
redis-cli ZRANGE out 0 -1 WITHSCORES
redis-cli ZINTERCARD 2 s1 s2`, { sm: true, hl: [3, 4] }),
      term(`(integer) 3
1) "a"
2) "1"
3) "b"
4) "7"
5) "c"
6) "10"
(integer) 1`, { sm: true, hl: [4, 5] }),
      'r64',
    ) + unionSvg() +
    box('The …STORE cost', `${c('ZUNIONSTORE')} is <b>O(N log N)</b> over all input members and materialises a new key with <b>no TTL</b>. On big inputs it blocks Redis — run it on a <b>replica</b> or on a <b>schedule</b>, never on a request path.`, 'do2'),
  },

  {
    t: 'In production: delayed jobs in BullMQ (Node.js)',
    giua: true,
    body: `${bullmqSvg()}
${two(
  box('Why a sorted set fits', `BullMQ keeps every delayed job in a zset scored by its <b>run time</b> (epoch ms). Checking which jobs are due is one ${c('BYSCORE')} range query.`, 'lam'),
  box('Real measurement (Node.js 13.4)', `20 jobs due 100–2,000 ms ran late by <b>47.9 ms</b> avg — <b>911 ms</b> worst with a busy worker. Design for <b>“not before”</b>, never “exactly at”.`, ''),
)}`,
  },

  {
    t: 'Practice: high score, unified ZRANGE & trim',
    to: true,
    giua: true,
    body: steps([
      `Update ${c('alice')} on ${c('board')} to <b>1850</b> only if higher — and know if it changed.`,
      `Rewrite ${c('ZREVRANGEBYSCORE board 1800 1200 LIMIT 0 5')} using unified ${c('ZRANGE')}.`,
      `Trim ${c('board')} so only the <b>top 100</b> players remain in memory.`,
    ]) +
    box('Solution', redisCli(`redis-cli ZADD board GT CH 1850 alice
redis-cli ZRANGE board 1800 1200 BYSCORE REV LIMIT 0 5
redis-cli ZREMRANGEBYRANK board 0 -101`) +
    `<ul style="font-size:19px;line-height:1.35;margin:6px 0 0;gap:2px">
<li style="margin:0"><b>1)</b> ${c('GT')} compares atomically inside Redis; ${c('CH')} returns ${c('1')} when changed.</li>
<li style="margin:0"><b>2)</b> With ${c('REV')}, pass the high bound (${c('1800')}) first — swapping returns empty.</li>
<li style="margin:0"><b>3)</b> Ranks ascend from 0, so ${c('0 -101')} drops everyone below the top 100.</li>
</ul>`, 'xanh') +
    box('Common traps', `<p style="font-size:19px;margin:0">No ${c('CH')} → update returns ${c('0')} · Swapped ${c('REV')} bounds → silent empty · ${c('0 99')} → drops bottom 100.</p>`, 'do2'),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why is ${c('ZSCORE')} <b>O(1)</b> while ${c('ZRANK')} is <b>O(log N)</b> — and how do ties break?</li>
<li>Why does ${c('ZADD board GT CH')} beat reading ${c('ZSCORE')}, comparing in app code, and writing back?</li>
<li>Why are ms timestamps safe as scores while 64-bit snowflake IDs and float money are traps?</li>
</ol>
${box('Answers', `1) <b>Hash table</b> gives O(1) lookup; <b>skip list</b> gives O(log N) order; ties break by <b>member bytes</b>, not insertion order. 2) Two app servers can overwrite a higher score with a lower one; ${c('GT')} compares inside single-threaded Redis and ${c('CH')} counts changes. 3) Scores are IEEE-754 doubles (exact to <b>2<sup>53</sup></b>): ms lasts until year 287,396, 64-bit IDs silently round, and float ${c('ZINCRBY')} drifts (use integer cents).`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li><b>Hash table + skip list</b> (or ${c('listpack')}): O(1) score, O(log N) range</li>
<li><b>Ties break on member bytes</b>, never insertion order</li>
<li><b>${c('ZADD GT CH')}</b>: atomic high-score updates, no race, no Lua</li>
<li><b>Unified ${c('ZRANGE')}</b> (${c('BYSCORE')} · ${c('BYLEX')} · ${c('REV')} · ${c('LIMIT')}) since 6.2</li>
<li><b>Score = double (2<sup>53</sup>)</b>: ms timestamps &amp; cents; watch ${c('…STORE')} cost</li>
</ul>
${box('Practice &amp; Docs', `Graded exercises (race-free ${c('GT')}, unified ${c('ZRANGE')}, top-100 trim) on <b>cuongthai.com/code-lab</b> · Official docs: <b>redis.io/docs/latest/develop/data-types/sorted-sets</b>`, 'lam')}`,
  },
]);
