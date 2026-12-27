/**
 * rds-06-2 — Redis · Chapter 6 · Lesson 6.2 "Invalidation: five strategies, ranked" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 6 · Lesson 6.2). Mọi lệnh và output đều lấy nguyên từ bài web.
 */
import { lamDeck, redisCli, ts, term, runRedis, bang, two, box, steps, cards, icards, iconSvg, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-06-2',
  code: 'RDS 6.2',
  title: 'Invalidation: five strategies, ranked',
  sub: 'TTL · delete on write · versioned keys · tags · namespace generation',
};

/* SVG 0 — Lộ trình bài học (5 chặng). */
const lessonMapSvg = () => {
  const cols = [
    ['The Problem', '1 write → N views', '#336791'],
    ['5 Strategies', 'TTL to Gen bump', '#2f7d4f'],
    ['Races &amp; Traps', 'UNLINK &amp; ordering', '#c0392b'],
    ['Hard Cases', 'Lists &amp; RESP3', '#e08a1e'],
    ['Practice', 'Bugs &amp; self-check', '#7b3f9e'],
  ];
  let s = `<svg viewBox="0 0 1110 104" width="1110" height="104" font-family="Arial">` +
    `<defs><marker id="lmA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  cols.forEach(([t, sub, m], i) => {
    const x = 8 + i * 225;
    s += `<rect x="${x}" y="8" width="194" height="88" rx="10" fill="${m}" fill-opacity=".10" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + 97}" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + 97}" y="74" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
    if (i < cols.length - 1) {
      s += `<line x1="${x + 196}" y1="52" x2="${x + 221}" y2="52" stroke="#b85a2b" stroke-width="3" marker-end="url(#lmA)"/>`;
    }
  });
  return s + '</svg>';
};

/* SVG 1 — Ví dụ đời thường: đổi 1 giá trong cửa hàng nhưng còn nhiều bản sao khác. */
const shopPriceSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="48" width="290" height="176" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="155" y="86" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Database (truth)</text>
  <text x="155" y="122" text-anchor="middle" font-size="19" font-family="Menlo,monospace" fill="#333">product:4201</text>
  <text x="155" y="164" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b">129,900 → <tspan fill="#1f6b40">99,900</tspan></text>
  <text x="155" y="200" text-anchor="middle" font-size="17" fill="#555">1 write in the database</text>

  <path d="M302,102 L396,38" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <path d="M302,126 L396,104" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <path d="M302,148 L396,170" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <path d="M302,172 L396,236" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>

  <rect x="405" y="10" width="695" height="54" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="425" y="44" font-size="19" fill="#262626"><tspan font-weight="700">Shelf sticker</tspan> · <tspan font-family="Menlo,monospace" font-size="17">product:4201</tspan></text>
  <text x="1080" y="44" text-anchor="end" font-size="18" font-weight="800" fill="#1f6b40">Easy to delete ✓</text>

  <rect x="405" y="76" width="695" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="425" y="110" font-size="19" fill="#262626"><tspan font-weight="700">Printed menu</tspan> · <tspan font-family="Menlo,monospace" font-size="17">category:5:page:1</tspan></text>
  <text x="1080" y="110" text-anchor="end" font-size="18" font-weight="800" fill="#c0392b">Still 129,900 ✗</text>

  <rect x="405" y="142" width="695" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="425" y="176" font-size="19" fill="#262626"><tspan font-weight="700">Window poster</tspan> · <tspan font-family="Menlo,monospace" font-size="17">page:home</tspan></text>
  <text x="1080" y="176" text-anchor="end" font-size="18" font-weight="800" fill="#c0392b">Still 129,900 ✗</text>

  <rect x="405" y="208" width="695" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="425" y="242" font-size="19" fill="#262626"><tspan font-weight="700">Search &amp; count</tspan> · <tspan font-family="Menlo,monospace" font-size="17">search:redis</tspan></text>
  <text x="1080" y="242" text-anchor="end" font-size="18" font-weight="800" fill="#c0392b">Still 129,900 ✗</text>
</svg>`;

/* SVG 2 — Thang xếp hạng 5 chiến lược từ đơn giản nhất tới rộng nhất. */
const ladderSvg = () => {
  const rows = [
    ['1', 'TTL only', 'Let keys expire; zero invalidation code', 'Try first · backstop', '#2f7d4f'],
    ['2', 'Delete on write', 'Write DB, then UNLINK one entity key', '1 key · immediate', '#336791'],
    ['3', 'Versioned keys', 'INCR version counter; old key orphaned', 'Whole group · O(1)', '#e08a1e'],
    ['4', 'Tags (surrogate)', 'Set tracks dependents; 1× UNLINK all', 'Irregular graph', '#b85a2b'],
    ['5', 'Namespace gen', 'INCR cache:gen orphans entire cache', 'Full cache · safe', '#7b3f9e'],
  ];
  let s = `<svg viewBox="0 0 1110 356" width="1110" height="356" font-family="Arial">`;
  rows.forEach(([n, name, desc, tag, m], i) => {
    const y = 6 + i * 70;
    s += `<rect x="8" y="${y}" width="56" height="58" rx="10" fill="${m}"/>`;
    s += `<text x="36" y="${y + 39}" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">${n}</text>`;
    s += `<rect x="76" y="${y}" width="290" height="58" rx="10" fill="${m}" fill-opacity=".11" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="94" y="${y + 37}" font-size="21" font-weight="800" fill="${m}">${name}</text>`;
    s += `<rect x="378" y="${y}" width="474" height="58" rx="10" fill="#fff" stroke="#d5d5d5" stroke-width="2"/>`;
    s += `<text x="396" y="${y + 36}" font-size="19" fill="#333">${desc}</text>`;
    s += `<rect x="864" y="${y}" width="238" height="58" rx="10" fill="${m}" fill-opacity=".08" stroke="${m}" stroke-width="2" stroke-dasharray="5 4"/>`;
    s += `<text x="983" y="${y + 36}" text-anchor="middle" font-size="18" font-weight="700" fill="${m}">${tag}</text>`;
  });
  return s + '</svg>';
};

/* SVG 3 — Hết hạn đồng loạt vs có jitter. */
const jitterSvg = () => `<svg viewBox="0 0 1110 258" width="1110" height="258" font-family="Arial">
  <rect x="8" y="6" width="536" height="246" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="276" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b">Without jitter: EX 300</text>
  <line x1="60" y1="208" x2="516" y2="208" stroke="#555" stroke-width="2.5"/>
  <line x1="60" y1="58" x2="60" y2="208" stroke="#555" stroke-width="2.5"/>
  <text x="36" y="135" text-anchor="middle" font-size="16" fill="#555" transform="rotate(-90 36 135)">DB load</text>
  <path d="M64,198 L252,198 L266,72 L280,198 L508,198" fill="none" stroke="#c0392b" stroke-width="4.5" stroke-linejoin="round"/>
  <text x="292" y="96" font-size="18" font-weight="800" fill="#c0392b">1,000 keys expire</text>
  <text x="292" y="120" font-size="18" font-weight="800" fill="#c0392b">in the same second!</text>
  <text x="292" y="146" font-size="16" fill="#666">stampede hits DB (Lesson 6.3)</text>
  <text x="72" y="232" font-size="16" fill="#555">0s</text>
  <text x="266" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">300s</text>
  <text x="464" y="232" text-anchor="middle" font-size="16" fill="#555">360s</text>

  <rect x="566" y="6" width="536" height="246" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">With jitter: EX (300 + random(0,60))</text>
  <line x1="618" y1="208" x2="1074" y2="208" stroke="#555" stroke-width="2.5"/>
  <line x1="618" y1="58" x2="618" y2="208" stroke="#555" stroke-width="2.5"/>
  <text x="594" y="135" text-anchor="middle" font-size="16" fill="#555" transform="rotate(-90 594 135)">DB load</text>
  <path d="M622,198 L774,198 C815,198 830,158 900,158 C970,158 990,198 1042,198 L1068,198" fill="#2f7d4f" fill-opacity=".18" stroke="#2f7d4f" stroke-width="4"/>
  <text x="900" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">reloads spread across 60s</text>
  <text x="900" y="128" text-anchor="middle" font-size="17" fill="#555">flat DB load · costs nothing</text>
  <text x="630" y="232" font-size="16" fill="#555">0s</text>
  <text x="790" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">300s</text>
  <text x="1026" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">360s</text>
</svg>`;

/* SVG 4 — Cuộc đua thứ tự: Delete-then-write (SAI) vs Write-then-delete (TỐT HƠN). */
const orderRaceSvg = () => {
  const row = (x, y, t, who, txt, mWho, mBox, fillBox = '#fff') =>
    `<rect x="${x}" y="${y}" width="44" height="48" rx="8" fill="#404040"/>` +
    `<text x="${x + 22}" y="${y + 31}" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${t}</text>` +
    `<rect x="${x + 52}" y="${y}" width="92" height="48" rx="8" fill="${mWho}"/>` +
    `<text x="${x + 98}" y="${y + 31}" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">${who}</text>` +
    `<rect x="${x + 152}" y="${y}" width="350" height="48" rx="8" fill="${fillBox}" stroke="${mBox}" stroke-width="2"/>` +
    `<text x="${x + 166}" y="${y + 31}" font-size="17" font-weight="${fillBox === '#fff' ? '400' : '700'}" fill="${fillBox === '#fff' ? '#262626' : mBox}">${txt}</text>`;

  return `<svg viewBox="0 0 1110 322" width="1110" height="322" font-family="Arial">
    <rect x="8" y="4" width="536" height="314" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="276" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b">✗ Delete-then-write (WRONG)</text>
    ${row(24, 52, 't1', 'Writer', 'UNLINK product:4201', '#336791', '#336791')}
    ${row(24, 114, 't2', 'Reader', 'MISS → reads OLD row from DB', '#e08a1e', '#e08a1e')}
    ${row(24, 176, 't3', 'Writer', 'Commits NEW price to DB', '#336791', '#336791')}
    ${row(24, 238, 't4', 'Reader', 'Writes OLD value back into Redis!', '#c0392b', '#c0392b', '#fde2e0')}

    <rect x="566" y="4" width="536" height="314" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="834" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Write-then-delete (BETTER)</text>
    ${row(582, 52, 't1', 'Writer', 'Commits NEW price to DB', '#336791', '#336791')}
    ${row(582, 114, 't2', 'Writer', 'UNLINK product:4201', '#336791', '#336791')}
    ${row(582, 176, 't3', 'Reader', 'MISS → loads NEW price from DB', '#2f7d4f', '#2f7d4f', '#e5f5ec')}
    <rect x="582" y="238" width="502" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="600" y="266" font-size="17" font-weight="800" fill="#9a4a12">Process dies or UNLINK fails between t1 &amp; t2?</text>
    <text x="600" y="292" font-size="16" fill="#404040">Old value stays until expiry → keep Strategy 1’s TTL!</text>
  </svg>`;
};

/* SVG 5 — Khoá có phiên bản: INCR đổi con trỏ từ v7 sang v8. */
const versionSvg = () => `<svg viewBox="0 0 1110 162" width="1110" height="162" font-family="Arial">
  <defs>
    <marker id="vG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="vD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#999"/></marker>
  </defs>
  <rect x="10" y="26" width="290" height="110" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="155" y="66" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#245077">product:4201:v</text>
  <text x="155" y="108" text-anchor="middle" font-size="22" font-weight="800" fill="#999">7  <tspan fill="#e08a1e">→</tspan>  <tspan fill="#1f6b40">8</tspan>  <tspan font-size="17" fill="#555">(INCR)</tspan></text>

  <path d="M302,64 L448,40" fill="none" stroke="#999" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#vD)"/>
  <text x="372" y="42" text-anchor="middle" font-size="16" fill="#888">old</text>
  <path d="M302,102 L448,124" fill="none" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#vG)"/>
  <text x="372" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">now</text>

  <rect x="458" y="8" width="642" height="64" rx="10" fill="#f7f7f7" stroke="#aaa" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="478" y="47" font-size="19" font-family="Menlo,monospace" fill="#888">product:4201:v7</text>
  <text x="1082" y="47" text-anchor="end" font-size="17" fill="#888">orphaned · unreachable · expires via EX 3600</text>

  <rect x="458" y="90" width="642" height="64" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="478" y="129" font-size="19" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">product:4201:v8</text>
  <text x="1082" y="129" text-anchor="end" font-size="17" font-weight="700" fill="#1f6b40">new target · miss → loads fresh DB row</text>
</svg>`;

/* SVG 5b — Luồng đọc 2 bước & vô hiệu hoá cả nhóm bằng 1 lệnh INCR. */
const versionTradeoffSvg = () => `<svg viewBox="0 0 1110 94" width="1110" height="94" font-family="Arial">
  <defs>
    <marker id="vtB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="vtO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="8" y="4" width="536" height="86" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="24" y="28" font-size="16" font-weight="800" fill="#245077">READ PATH (2 ROUND TRIPS OR 1 MULTI)</text>
  <rect x="24" y="38" width="164" height="40" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="106" y="64" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">GET :4201:v</text>
  <line x1="190" y1="58" x2="226" y2="58" stroke="#336791" stroke-width="2.5" marker-end="url(#vtB)"/>
  <rect x="232" y="38" width="58" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="261" y="64" text-anchor="middle" font-size="16" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">"8"</text>
  <line x1="292" y1="58" x2="328" y2="58" stroke="#336791" stroke-width="2.5" marker-end="url(#vtB)"/>
  <rect x="334" y="38" width="194" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="431" y="64" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">GET :4201:v8</text>

  <rect x="566" y="4" width="536" height="86" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="582" y="28" font-size="16" font-weight="800" fill="#9a4a12">WHOLE-GROUP DROP (1 ATOMIC INCR)</text>
  <rect x="582" y="38" width="210" height="40" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="687" y="64" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">INCR tenant:88:v</text>
  <line x1="794" y1="58" x2="834" y2="58" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#vtO)"/>
  <rect x="840" y="38" width="246" height="40" rx="8" fill="#f7f7f7" stroke="#999" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="963" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#555">all v3:* orphaned (TTL)</text>
</svg>`;

/* SVG 6 — Đồ thị phụ thuộc bằng tag (surrogate key). */
const tagGraphSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="tB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="tR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="60" width="225" height="92" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="122" y="98" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">product:4201</text>
  <text x="122" y="128" text-anchor="middle" font-size="17" fill="#555">changes in DB</text>

  <line x1="238" y1="106" x2="314" y2="106" stroke="#336791" stroke-width="3" marker-end="url(#tB)"/>
  <text x="276" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">read</text>

  <rect x="322" y="38" width="318" height="136" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="481" y="76" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#245077">tag:product:4201</text>
  <text x="481" y="108" text-anchor="middle" font-size="17" fill="#555">Redis Set (surrogate key)</text>
  <text x="481" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">EXPIRE 900s &gt; page 600s</text>

  <path d="M642,84 L742,38" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#tR)"/>
  <path d="M642,106 L742,106" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#tR)"/>
  <path d="M642,128 L742,174" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#tR)"/>
  <text x="688" y="200" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">1× UNLINK</text>

  <rect x="752" y="10" width="348" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="770" y="44" font-size="18" font-family="Menlo,monospace" fill="#262626">page:home</text>
  <text x="1082" y="44" text-anchor="end" font-size="17" font-weight="800" fill="#c0392b">UNLINK ✗</text>

  <rect x="752" y="79" width="348" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="770" y="113" font-size="18" font-family="Menlo,monospace" fill="#262626">page:category:5</text>
  <text x="1082" y="113" text-anchor="end" font-size="17" font-weight="800" fill="#c0392b">UNLINK ✗</text>

  <rect x="752" y="148" width="348" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="770" y="182" font-size="18" font-family="Menlo,monospace" fill="#262626">page:search:redis</text>
  <text x="1082" y="182" text-anchor="end" font-size="17" font-weight="800" fill="#c0392b">UNLINK ✗</text>
</svg>`;

/* SVG 7 — Một máy chủ Redis dùng chung: FLUSHDB/KEYS đụng cả 4, INCR cache:gen chỉ đổi 1. */
const sharedRedisSvg = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <rect x="10" y="6" width="1090" height="214" rx="14" fill="#f8fafd" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">One shared Redis instance</text>

  <rect x="32" y="56" width="246" height="100" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="155" y="96" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">cache:12:*</text>
  <text x="155" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">→ cache:13:* (INCR)</text>

  <rect x="298" y="56" width="246" height="100" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="421" y="96" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#245077">session:*</text>
  <text x="421" y="132" text-anchor="middle" font-size="17" fill="#555">logged-in users</text>

  <rect x="564" y="56" width="246" height="100" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="687" y="96" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#245077">ratelimit:*</text>
  <text x="687" y="132" text-anchor="middle" font-size="17" fill="#555">API quotas</text>

  <rect x="830" y="56" width="246" height="100" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="953" y="96" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#245077">queue:jobs</text>
  <text x="953" y="132" text-anchor="middle" font-size="17" fill="#555">background work</text>

  <text x="34" y="198" font-size="18" font-weight="800" fill="#1f6b40">✓ INCR cache:gen touches ONLY box 1 in O(1)</text>
  <text x="1076" y="198" text-anchor="end" font-size="18" font-weight="800" fill="#c0392b">✗ FLUSHDB wipes ALL 4 · ✗ KEYS blocks ALL 4</text>
</svg>`;

/* SVG 7b — Dải quyết định nhanh 5 giây: chọn chiến lược nào trước. */
const decisionStripSvg = () => {
  const cols = [
    ['Stale OK?', '→ #1 TTL only', '#2f7d4f'],
    ['1 entity key?', '→ #2 UNLINK', '#336791'],
    ['Coarse group?', '→ #3 Version', '#e08a1e'],
    ['Irregular graph?', '→ #4 Tags', '#b85a2b'],
    ['Reset all?', '→ #5 Gen bump', '#7b3f9e'],
  ];
  let s = `<svg viewBox="0 0 1110 94" width="1110" height="94" font-family="Arial">` +
    `<defs><marker id="dsA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#888"/></marker></defs>`;
  cols.forEach(([q, a, m], i) => {
    const x = 8 + i * 225;
    s += `<rect x="${x}" y="6" width="194" height="82" rx="10" fill="${m}" fill-opacity=".09" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + 97}" y="38" text-anchor="middle" font-size="16" fill="#555">${q}</text>`;
    s += `<text x="${x + 97}" y="70" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${a}</text>`;
    if (i < cols.length - 1) {
      s += `<text x="${x + 209}" y="38" text-anchor="middle" font-size="16" fill="#888">no</text>`;
      s += `<line x1="${x + 196}" y1="52" x2="${x + 221}" y2="52" stroke="#888" stroke-width="2.5" marker-end="url(#dsA)"/>`;
    }
  });
  return s + '</svg>';
};

/* SVG 8 — Bộ đệm suy ra & danh sách: xoá 1 thực thể nhưng 5 bản suy ra vẫn cũ. */
const derivedSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs><marker id="dR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="10" y="24" width="278" height="132" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="149" y="64" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">product:4201</text>
  <text x="149" y="96" text-anchor="middle" font-size="17" fill="#555">1 entity · 1 key</text>
  <text x="149" y="132" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">UNLINK ✓ (fresh)</text>

  <line x1="292" y1="90" x2="394" y2="90" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 5" marker-end="url(#dR)"/>
  <text x="343" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">still stale</text>

  <rect x="404" y="14" width="234" height="56" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="521" y="49" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">category:5:page:1</text>

  <rect x="650" y="14" width="250" height="56" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="775" y="49" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">search:redis:page:1</text>

  <rect x="912" y="14" width="188" height="56" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1006" y="49" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">page:home</text>

  <rect x="404" y="84" width="234" height="56" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="521" y="119" text-anchor="middle" font-size="18" fill="#262626">sitemap</text>

  <rect x="650" y="84" width="250" height="56" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="775" y="119" text-anchor="middle" font-size="18" fill="#262626">aggregate count</text>

  <rect x="912" y="84" width="188" height="56" rx="10" fill="#c0392b"/>
  <text x="1006" y="119" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">ALL STALE ✗</text>

  <text x="555" y="184" text-anchor="middle" font-size="19" font-weight="700" fill="#c0392b">Users read old prices on listings as “the site is broken”, not “the cache is stale”.</text>
</svg>`;

/* SVG 9 — RESP3 Client-side caching (CLIENT TRACKING ON). */
const clientCacheSvg = () => `<svg viewBox="0 0 1110 140" width="1110" height="140" font-family="Arial">
  <defs>
    <marker id="cR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="cB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="cO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="10" y="8" width="310" height="124" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="165" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">App process (Client A)</text>
  <text x="165" y="74" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">local copy: product:4201</text>
  <text x="165" y="108" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">0 ms local lookup</text>

  <line x1="496" y1="48" x2="326" y2="48" stroke="#c0392b" stroke-width="3" marker-end="url(#cR)"/>
  <text x="411" y="36" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">PUSH invalidate</text>
  <line x1="324" y1="96" x2="494" y2="96" stroke="#336791" stroke-width="3" marker-end="url(#cB)"/>
  <text x="411" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">3 ms RTT → 0 ms</text>

  <rect x="500" y="8" width="280" height="124" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="640" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Redis 6+ (RESP3)</text>
  <text x="640" y="74" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">CLIENT TRACKING ON</text>
  <text x="640" y="108" text-anchor="middle" font-size="16" fill="#555">tracks keys Client A read</text>

  <line x1="856" y1="70" x2="786" y2="70" stroke="#e08a1e" stroke-width="3" marker-end="url(#cO)"/>
  <text x="821" y="58" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">SET</text>

  <rect x="860" y="8" width="240" height="124" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="980" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Client B (writer)</text>
  <text x="980" y="74" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SET product:4201</text>
  <text x="980" y="108" text-anchor="middle" font-size="17" fill="#555">price → 99900</text>
</svg>`;

/* Icon nét mảnh 24×24 cho icards. */
const icoCheck = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>', '#2f7d4f', 40);
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791', 40);
const icoUser  = iconSvg('<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/>', '#c0392b', 40);
const icoTimer = iconSvg('<path d="M10 2h4M12 14l3-3"/><circle cx="12" cy="14" r="7"/>', '#2f7d4f', 40);
const icoLimit = iconSvg('<path d="M4 18h16M7 14v4M12 10v8M17 6v12"/>', '#c0392b', 40);
const icoLayer = iconSvg('<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>', '#336791', 40);

export const slides = lamDeck({ chuong: 'Chapter 6 — Caching properly', bai: '6.2' }, [
  {
    cover: true,
    t: 'Invalidation:<br>five strategies, ranked',
    sub: 'TTL · delete on write · versioned keys · tags · namespace generation<br>— plus derived caches and RESP3 client tracking.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${lessonMapSvg()}
${steps([
      'Why <b>cache invalidation</b> is hard: knowing <i>which</i> keys a write touched — not deleting one key',
      '<b>Five strategies, ranked</b> — from zero-code TTL up to safe O(1) full-cache resets',
      'Subtle bugs: <b>delete vs update</b>, <b>UNLINK vs DEL</b>, and the <b>delete-then-write</b> race',
      '<b>Derived &amp; list caches</b> — the hardest production pitfall, and three honest answers',
      '<b>Bonus</b>: Redis 6+ <b>RESP3 client-side caching</b> (<code class="i">CLIENT TRACKING ON</code>)',
    ])}
${box('Phil Karlton’s line is literally true', 'Deleting one key is trivial. Knowing <b>every cached view</b> invalidated by one database write gets harder every time you add a derived cache.', 'lam')}`,
  },

  {
    t: 'Everyday example first: one price change, four copies',
    body: `${shopPriceSvg()}
<p style="font-size:22px;margin:0">When a shop lowers a product’s price, replacing the <b>shelf sticker</b> is easy — but the old price is still printed on the <b>menu</b>, the <b>window poster</b>, and the <b>search board</b>.</p>
${two(
      box('Easy part', 'Deleting <b>one entity key</b> (<code class="i">product:4201</code>) takes one command.', 'xanh'),
      box('Hard part', 'Knowing <b>which other keys</b> were derived from that entity — and keeping them honest.', 'do2'),
    )}`,
  },

  {
    t: 'The five strategies, ranked by simplicity',
    body: `${ladderSvg()}
${box('How to use this ranking', 'Start at <b>#1 (TTL only)</b>. Climb to #2–#5 only when a real product requirement forces you — and <b>always keep #1 (TTL)</b> underneath as your safety net.', 'xanh')}`,
  },

  {
    t: '1 · TTL only — the one you should try first',
    body: `${runRedis(`redis-cli SET product:4201 '{"price":129900}' EX 300
redis-cli TTL product:4201
# The database changes. Nothing tells Redis. In <=300s the key expires
# and the next read reloads it. That is the entire strategy.`, `OK
(integer) 300`)}
${icards([
      [icoCheck, 'Correct by construction', 'No invalidation code means <b>no invalidation bug</b>. Every key is at most TTL seconds wrong, then right.'],
      [icoClock, 'TTL is a business call', 'Ask support how stale a price can be: <b>60 s</b> is invisible; <b>1 hour</b> brings support tickets.'],
      [icoUser, 'Fails on self-visible writes', 'A user edits their profile, reloads, sees the old bio for 5 min, and edits again. Needs <b>Strategy 2</b>.'],
    ], 3, { fs: 18 })}`,
  },

  {
    t: 'TTL traps: always add jitter, and watch short TTLs',
    body: `${jitterSvg()}
${two(
      box('Always add jitter', '<code class="i">EX 300</code> on 1,000 keys written in one second means 1,000 keys expiring together. <code class="i" style="white-space:nowrap">EX (300 + random(0,60))</code> costs nothing and prevents stampedes (Lesson 6.3).', 'xanh'),
      box('Short TTL is NOT a stampede fix', 'A <b>10-second TTL</b> on a hot key hits the database <b>6 times/minute per key</b>, forever. Short TTLs reduce staleness — they make the herd more frequent, not smaller.', 'do2'),
    )}`,
  },

  {
    t: '2 · Delete on write: delete, not update — use UNLINK',
    body: `${ts(`// In the same transaction boundary as the DB write
await db.product.update({ where: { id }, data });
await redis.unlink(\`product:\${id}\`);        // UNLINK, not DEL`, { hl: [3] })}
${vsd(
      `<ul style="font-size:19px;margin:0"><li><b>Updating the cache on write</b> creates a race: two concurrent writers interleave so the <b>older value lands last</b> and sits for the full TTL.</li><li><b>DEL</b> frees memory synchronously — deleting a <b>200 MB</b> key blocks Redis for hundreds of ms.</li></ul>`,
      `<ul style="font-size:19px;margin:0"><li><b>Deleting</b> is <b>idempotent</b> and <b>self-correcting</b>: whoever reads next reloads the current truth from DB.</li><li><b>UNLINK</b> removes the key name instantly and frees memory on a background thread (Lesson 2.3).</li></ul>`,
      '✗ Update on write / DEL',
      '✓ Delete on write / UNLINK',
    )}
${box('Make UNLINK your default habit', 'For a small string <code class="i">DEL</code> and <code class="i">UNLINK</code> behave identically — always writing <code class="i">UNLINK</code> means you never have to guess when a key grows large.', 'lam')}`,
  },

  {
    t: '2 · Delete on write: the ordering race',
    body: `${orderRaceSvg()}
${box('Neither ordering is airtight', '<b>Write-then-delete</b> is far safer than delete-then-write, yet a crash or failed <code class="i">UNLINK</code> between the two still leaves stale data. That is why Strategy 1’s <b>TTL must always stay as a backstop</b> (full race in Lesson 6.4).', 'lam')}`,
  },

  {
    t: '3 · Versioned keys — invalidate without deleting',
    body: `${runRedis(`redis-cli SET product:4201:v 7
redis-cli SET "product:4201:v7" '{"price":129900}' EX 3600
# On write: bump the version. The old key is orphaned and expires on its own.
redis-cli INCR product:4201:v
redis-cli GET product:4201:v
redis-cli EXISTS "product:4201:v7"      # still there, but nobody will ask for it`, `OK
OK
(integer) 8
"8"
(integer) 1`, { hl: [4, 6], hlOut: [3, 5] })}
${versionSvg()}`,
  },

  {
    t: '3 · Versioned keys: how it works and the trade-off',
    body: `${steps([
      '<b>Reads get the version first</b>: <code class="i">GET product:4201:v</code> → <code class="i">GET product:4201:v8</code> (2 round trips, or one <code class="i">MULTI</code>). Version key is tiny and permanent; data keys carry the TTL.',
      '<b>Invalidation is one INCR</b>: atomic, safe from any number of concurrent writers — no delete race, old key is unreachable the instant the counter moves.',
      '<b>Cheap whole-group invalidation</b>: one version key per category, tenant, or locale — <code class="i">INCR tenant:88:v</code> drops every cached item for that tenant without knowing one key name.',
      '<b>The cost — orphans until expiry</b>: <code class="i">v7</code> stays in memory holding its TTL; you trade RAM for correctness.',
    ])}
${versionTradeoffSvg()}
${box('Never omit TTL on data keys', 'Keep data TTL short enough that orphaned versions do not pile up in RAM — and <b>never</b> use versioned keys on keys with no TTL at all.', 'do2')}`,
  },

  {
    t: '4 · Tags — when one write invalidates many keys',
    body: `${runRedis(`# Every cached page records which entities it depends on
redis-cli SET page:home '<html>…</html>' EX 600
redis-cli SADD tag:product:4201 page:home page:category:5 page:search:redis
redis-cli EXPIRE tag:product:4201 900        # longer than the page TTL
# Product 4201 changes → drop everything that mentioned it
redis-cli SMEMBERS tag:product:4201
redis-cli UNLINK $(redis-cli SMEMBERS tag:product:4201 | tr '\\n' ' ')
redis-cli UNLINK tag:product:4201`, `1) "page:home"
2) "page:category:5"
3) "page:search:redis"
(integer) 3
(integer) 1`, { hl: [3, 4, 7], hlOut: [4] })}
${box('What CDNs call surrogate keys', 'Each cached page declares its dependencies in a Redis Set. On a write, drop every dependent key in <b>one <code class="i">UNLINK</code> command</b> with N arguments — atomic and far faster than N separate calls (Lesson 1.4).', 'lam')}`,
  },

  {
    t: '4 · Tags: dependency graph and three strict rules',
    body: `${tagGraphSvg()}
${icards([
      [icoTimer, 'Tag outlives members', 'Give the tag a <b>longer TTL</b> (900s) than its pages (600s). If the tag expires first, those pages can never be invalidated.'],
      [icoLimit, 'Bound every tag set', '10,000 pages tagging one hot product means <code class="i">SMEMBERS</code> is <b>O(N)</b> (Lesson 4.2). Cap set size or accept the cost knowingly.'],
      [icoLayer, 'Prefer versions if coarse', 'For a whole tenant or category, Strategy 3 uses one <code class="i">INCR</code> with zero bookkeeping. Use tags only for <b>irregular graphs</b>.'],
    ], 3, { fs: 18 })}`,
  },

  {
    t: '5 · Namespace generation — safe nuclear option',
    body: `${runRedis(`redis-cli SET cache:gen 12
# every key: cache:12:product:4201 — bumping gen orphans the entire cache
redis-cli INCR cache:gen
# NEVER do this instead:
#   redis-cli FLUSHDB      ← wipes sessions, rate limits, queues, everything
#   redis-cli KEYS "cache:*" | xargs redis-cli DEL   ← KEYS blocks the server
redis-cli SCAN 0 MATCH "cache:11:*" COUNT 500    # sweep old gen lazily, if you must`, `OK
(integer) 13
1) "3072"
2) 1) "cache:11:product:9"
   2) "cache:11:product:41"`, { hl: [3, 7], hlOut: [2] })}
${box('Safe “clear the cache” after a serialization deploy', 'One <b>O(1)</b> <code class="i">INCR cache:gen</code> orphans the entire cache with no scan and no blocking — without touching sessions, rate limits, or job queues. Old keys expire via TTL or get swept lazily with <code class="i">SCAN</code> in quiet hours.', 'xanh')}`,
  },

  {
    t: 'The 2 AM incident: FLUSHDB &amp; KEYS vs cache:gen',
    body: `${sharedRedisSvg()}
${vsd(
      `<ul style="font-size:20px;margin:0;gap:10px"><li><code class="i">FLUSHDB</code> wipes the whole instance — <b>logs out every user</b>, resets rate limits, and deletes queued jobs.</li><li><code class="i">KEYS "cache:*"</code> freezes single-threaded Redis while walking millions of keys (Lesson 2.3).</li></ul>`,
      `<ul style="font-size:20px;margin:0;gap:10px"><li><code class="i">INCR cache:gen</code> cuts over in <b>O(1)</b> — zero scan, zero blocking, zero collateral damage.</li><li>Old generation (<code class="i">cache:11:*</code>) ages out on its own TTL, or sweeps gently with <code class="i">SCAN ... COUNT 500</code>.</li></ul>`,
      '✗ What people run at 2 AM',
      '✓ Safe namespace generation',
    )}`,
  },

  {
    t: 'All five strategies, ranked side by side',
    body: `${bang(
      ['Strategy', 'Mechanism', 'Consistency / Race', 'Best for', 'Watch out'],
      [
        ['1 · TTL only', `${c('EX 300')} + jitter`, 'Stale ≤ TTL · <b>0 bugs</b>', 'Default &amp; backstop', 'Self-visible writes; no jitter'],
        ['2 · Delete on write', `DB → ${c('UNLINK')}`, 'Small crash window', 'Single entities, profiles', 'Never update; never delete-first'],
        ['3 · Versioned keys', `${c('INCR')} version`, 'Atomic · <b>no delete race</b>', 'Coarse groups (tenant)', 'Orphan RAM; always set TTL'],
        ['4 · Tags', `Set + 1× ${c('UNLINK')}`, 'Exact dependency drop', 'Irregular page graphs', 'Tag TTL &gt; page; O(N) SMEMBERS'],
        ['5 · Namespace gen', `${c('INCR cache:gen')}`, 'Instant O(1) cutover', 'Format / deploy resets', 'Old gen needs TTL or SCAN'],
      ],
      { crit: true, co: 18 },
    )}
${decisionStripSvg()}
${box('Golden rule', 'Climb only as high as your consistency requirement demands — and keep <b>#1 TTL</b> active underneath every higher strategy.', 'xanh')}`,
  },

  {
    t: 'The genuinely hard case: derived and list caches',
    body: `${derivedSvg()}
${cards([
      ['1 · Short TTL (30–60 s)', 'Least clever and works: keep <b>30–60 s TTL</b> on listings and search pages, longer TTL on individual entities.'],
      ['2 · Tags (Strategy 4)', 'Expresses the exact dependency graph between pages and products — you pay the <b>bookkeeping cost</b>.'],
      ['3 · Per-collection gen', 'Bump <code class="i" style="white-space:nowrap">category:5:gen</code> with <code class="i">INCR</code> on any write in that category — coarse, <b>1 command</b>, no per-key tracking.'],
    ], 3)}
<p style="font-size:20px;margin:2px 0 0;color:#b0281a;font-weight:700">✗ What never works: maintaining a dependency graph by hand — a graph kept in people’s heads is already wrong.</p>`,
  },

  {
    t: 'Bonus: let Redis push invalidations (RESP3 tracking)',
    body: `${two(
      redisCli(`# RESP3 client-side caching: server pushes invalidations
redis-cli -3 CLIENT TRACKING ON
redis-cli -3 GET product:4201     # client owns local copy
# …another client writes:
redis-cli SET product:4201 '{"price":99900}'
# first client gets an invalidation push for that key
redis-cli CLIENT TRACKINGINFO`, { sm: true, hl: [2, 5] }),
      term(`OK
"{\\"price\\":129900}"
OK
 1) "flags"
 2) 1) "on"
 3) "redirect"
 4) (integer) 0
 5) "prefixes"
 6) (empty array)`, { sm: true, hl: [5] }),
      'r73',
    )}
${clientCacheSvg()}
${box('When to reach for it', '<span style="font-size:19px">Added in <b>Redis 6</b>: turns a 3 ms RTT into a 0 ms local hit on hot keys. Needs <b>RESP3</b>, client support (<b>node-redis</b>, <b>Lettuce</b>, <b>redis-py</b>), and careful app-RAM limits.</span>', 'lam')}`,
  },

  {
    t: 'Exercise: spot the invalidation bugs',
    body: `${two(
      ts(`// 1) Product update handler
await redis.del(\`product:\${id}\`);
await db.product.update({
  where: { id }, data
});

// 2) After a deploy changes JSON shape:
// redis-cli FLUSHDB`, { sm: true, hl: [2, 8] }),
      `<ol style="font-size:21px;margin:0;gap:10px">
<li>Find <b>two bugs</b> in the product update handler on the left.</li>
<li>Why is <code class="i">FLUSHDB</code> dangerous after a deploy — and what O(1) command replaces it?</li>
<li>A tag set has <code class="i">EXPIRE 300</code> while its cached pages have <code class="i">EX 600</code>. What breaks?</li>
</ol>`,
      'r46',
    )}
${box('Solution', '<p style="margin:0;font-size:20px"><b>1)</b> Wrong order (<b>delete-then-write</b> lets a concurrent reader re-cache the old row) and uses blocking <code class="i">DEL</code> instead of <code class="i">UNLINK</code>. Fix: <code class="i">db.product.update</code> first, then <code class="i">redis.unlink</code> (with a TTL backstop).</p><p style="margin:6px 0 0;font-size:20px"><b>2)</b> <code class="i">FLUSHDB</code> wipes sessions, rate limits, and queues on the same Redis. Use namespace generation: <code class="i">INCR cache:gen</code>.</p><p style="margin:6px 0 0;font-size:20px"><b>3)</b> After 300 s the tag vanishes while pages live to 600 s — writes can no longer invalidate those pages. Always give the tag a <b>longer TTL</b> than its members.</p>', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why <b>delete</b> (<code class="i">UNLINK</code>) a key on write instead of <b>updating</b> it?</li>
<li>When do <b>versioned keys</b> beat <b>tags</b> — and when do you need tags?</li>
<li>Deleting <code class="i">product:4201</code> leaves <code class="i">category:5:page:1</code> stale. Name the <b>three honest fixes</b>.</li>
</ol>
${box('Answers', '<p style="margin:0;font-size:22px"><b>1)</b> Concurrent updates can race so the older value lands last; delete is idempotent and self-correcting, and <code class="i">UNLINK</code> frees large keys off the main thread.</p><p style="margin:8px 0 0;font-size:22px"><b>2)</b> Versioned keys win for coarse groups (tenant, category, locale) with one atomic <code class="i">INCR</code>; tags fit genuinely irregular page dependency graphs.</p><p style="margin:8px 0 0;font-size:22px"><b>3)</b> Short TTL (30–60 s) on listings, tags (Strategy 4), or a per-collection counter (<code class="i" style="white-space:nowrap">INCR category:5:gen</code>) — never a hand-maintained graph.</p>', 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li><b>Try TTL alone first</b> — zero code means zero invalidation bugs; add <b>jitter</b> and keep TTL as a backstop</li>
<li><b>Delete, do not update</b> · prefer <code class="i">UNLINK</code> over <code class="i">DEL</code> · <b>write DB before deleting</b></li>
<li><b>Versioned keys</b> &amp; <b>namespace generations</b> drop groups in one O(1) <code class="i">INCR</code>; <b>tags</b> cover irregular graphs</li>
<li><b>Derived &amp; list caches</b> are the real trap — never maintain a dependency graph by hand</li>
</ul>
${box('Practice & next', '<span style="font-size:21px">Code Lab: <b>Invalidate five ways</b> (cuongthai.com/code-lab/redis) · Related: <b>Node.js 12.2</b> · Next: <b>6.3 Stampede</b> &amp; <b>6.4 Write–delete race</b>.</span>', 'lam')}`,
  },
]);
