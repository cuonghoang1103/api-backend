/**
 * rds-10-3 — Redis · Chapter 10 · Lesson 10.3 "ACLs: users, categories and key patterns" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (mọi lệnh và output đều lấy nguyên từ bài web chạy thật).
 */
import { lamDeck, redisCli, term, runRedis, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-10-3',
  code: 'RDS 10.3',
  title: 'ACLs: users, categories and key patterns',
  sub: 'Named users · command categories · key & channel globs · selectors · ACL LOG',
};

/* Icon SVG nét mảnh 24×24 dùng trong icards */
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icUser   = iconSvg('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', '#336791');
const icKey    = iconSvg('<circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6"/><path d="M15.5 7.5l3 3L22 7l-3-3"/>', '#e08a1e');
const icLog    = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#b85a2b');
const icGlobe  = iconSvg('<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>', '#336791');
const icChart  = iconSvg('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>', '#2f7d4f');
const icPulse  = iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', '#e08a1e');
const icAlert  = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b');
const icClock  = iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#336791');

/* SVG 1: Một chìa khoá vạn năng vs thẻ từ phân quyền theo vai trò. */
const svgMasterVsCards = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <!-- Left: One master key -->
  <rect x="6" y="6" width="528" height="284" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="270" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Before Redis 6: one master key</text>
  <rect x="28" y="96" width="160" height="106" rx="12" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <circle cx="94" cy="126" r="11" fill="none" stroke="#c0392b" stroke-width="3"/>
  <line x1="105" y1="126" x2="132" y2="126" stroke="#c0392b" stroke-width="3"/>
  <line x1="122" y1="126" x2="122" y2="135" stroke="#c0392b" stroke-width="3"/>
  <line x1="130" y1="126" x2="130" y2="135" stroke="#c0392b" stroke-width="3"/>
  <text x="108" y="166" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">requirepass</text>
  <text x="108" y="189" text-anchor="middle" font-size="16" fill="#666">shared by all</text>
  <line x1="190" y1="134" x2="296" y2="85" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>
  <line x1="190" y1="149" x2="296" y2="149" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>
  <line x1="190" y1="164" x2="296" y2="213" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>
  <rect x="302" y="56" width="210" height="54" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="407" y="89" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Cache &amp; Sessions</text>
  <rect x="302" y="122" width="210" height="54" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="407" y="155" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Other Services’ Keys</text>
  <rect x="302" y="188" width="210" height="54" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="407" y="221" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">FLUSHALL · CONFIG</text>
  <text x="270" y="274" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">One leaked password opens every door</text>

  <!-- Right: Scoped keycards -->
  <rect x="556" y="6" width="548" height="284" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="830" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Redis ACLs: scoped keycards</text>

  <rect x="578" y="56" width="176" height="54" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="666" y="79" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">webapp</text>
  <text x="666" y="100" text-anchor="middle" font-size="16" fill="#555">read / write</text>
  <line x1="756" y1="83" x2="854" y2="83" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <rect x="860" y="56" width="224" height="54" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="972" y="89" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">~cache:* ~sess:*</text>

  <rect x="578" y="122" width="176" height="54" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="666" y="145" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">reports</text>
  <text x="666" y="166" text-anchor="middle" font-size="16" fill="#555">read-only</text>
  <line x1="756" y1="149" x2="854" y2="149" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <rect x="860" y="122" width="224" height="54" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="972" y="155" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">%R~metrics:*</text>

  <rect x="578" y="188" width="176" height="54" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="666" y="211" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">ops-admin</text>
  <text x="666" y="232" text-anchor="middle" font-size="16" fill="#555">maintenance</text>
  <line x1="756" y1="215" x2="854" y2="215" stroke="#e08a1e" stroke-width="3" marker-end="url(#arO)"/>
  <rect x="860" y="188" width="224" height="54" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="972" y="221" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">+@admin  +config</text>

  <text x="830" y="274" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Each service unlocks only what it needs</text>
</svg>`;

/* SVG 2: Bán kính thiệt hại — không ACL vs có ACL giới hạn phạm vi. */
const svgBlastRadius = () => `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
  <defs>
    <marker id="brR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="brG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Top: Unscoped default -->
  <rect x="6" y="6" width="1098" height="138" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="24" y="32" width="234" height="86" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="141" y="64" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Entry point</text>
  <text x="141" y="92" text-anchor="middle" font-size="16" fill="#555">leaked URL / SSRF / bug</text>
  <line x1="260" y1="75" x2="320" y2="75" stroke="#c0392b" stroke-width="3" marker-end="url(#brR)"/>
  <rect x="326" y="32" width="236" height="86" rx="10" fill="#c0392b"/>
  <text x="444" y="65" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">user default</text>
  <text x="444" y="95" text-anchor="middle" font-size="18" fill="#fde2e0" font-family="Menlo,monospace">+@all  ~*  &amp;*</text>
  <line x1="564" y1="75" x2="624" y2="75" stroke="#c0392b" stroke-width="3" marker-end="url(#brR)"/>
  <rect x="630" y="18" width="222" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="741" y="40" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">FLUSHALL</text>
  <text x="741" y="61" text-anchor="middle" font-size="16" fill="#555">wipes every DB</text>
  <rect x="866" y="18" width="222" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="977" y="40" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">CONFIG SET</text>
  <text x="977" y="61" text-anchor="middle" font-size="16" fill="#555">changes server config</text>
  <rect x="630" y="80" width="222" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="741" y="102" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">REPLICAOF</text>
  <text x="741" y="123" text-anchor="middle" font-size="16" fill="#555">hijacks replication</text>
  <rect x="866" y="80" width="222" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="977" y="102" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">All ~* keys</text>
  <text x="977" y="123" text-anchor="middle" font-size="16" fill="#555">every other service</text>

  <!-- Bottom: Scoped ACL -->
  <rect x="6" y="160" width="1098" height="138" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="24" y="186" width="234" height="86" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="141" y="218" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Same breach</text>
  <text x="141" y="246" text-anchor="middle" font-size="16" fill="#555">webapp secret leaked</text>
  <line x1="260" y1="229" x2="320" y2="229" stroke="#2f7d4f" stroke-width="3" marker-end="url(#brG)"/>
  <rect x="326" y="186" width="236" height="86" rx="10" fill="#2f7d4f"/>
  <text x="444" y="218" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">user webapp</text>
  <text x="444" y="248" text-anchor="middle" font-size="16" fill="#dcf2e5" font-family="Menlo,monospace">~cache:* -@dangerous</text>
  <line x1="564" y1="229" x2="624" y2="229" stroke="#2f7d4f" stroke-width="3" marker-end="url(#brG)"/>
  <rect x="630" y="182" width="222" height="96" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="741" y="211" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ Contained</text>
  <text x="741" y="239" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">~cache:*  ~sess:*</text>
  <text x="741" y="263" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">&amp;events:* only</text>
  <rect x="866" y="182" width="222" height="96" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="977" y="211" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ NOPERM</text>
  <text x="977" y="239" text-anchor="middle" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">FLUSHALL / CONFIG</text>
  <text x="977" y="263" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">other:* keys</text>
</svg>`;

/* SVG 3: Giải phẫu một dòng luật ACL SETUSER. */
const svgRuleAnatomy = () => {
  const cardsData = [
    { cx: 90,  tx: 220, yM: 96, m: '#336791', h: 'User name',  l1: 'creates or',       l2: 'updates user' },
    { cx: 276, tx: 303, yM: 86, m: '#2f7d4f', h: 'Kill switch', l1: 'on = enabled',     l2: 'off = disabled' },
    { cx: 462, tx: 398, yM: 96, m: '#e08a1e', h: 'Password',   l1: '&gt; add  &lt; drop', l2: '# SHA-256 hash' },
    { cx: 648, tx: 524, yM: 86, m: '#7c4dff', h: 'Key glob',   l1: '~ read+write',     l2: '%R~ / %W~ (7.0)' },
    { cx: 834, tx: 655, yM: 96, m: '#00838f', h: 'Pub/Sub',    l1: '&amp; channel glob', l2: 'none by default' },
    { cx: 1020,tx: 907, yM: 86, m: '#b85a2b', h: 'Commands',   l1: '+ allow  - deny',  l2: 'left to right' },
  ];
  let s = `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">`;
  s += `<rect x="6" y="8" width="1098" height="64" rx="10" fill="#1e1e1e"/>`;
  const pills = [
    [20,  144, '#3a3a3a', 'ACL SETUSER'],
    [174,  92, '#336791', 'webapp'],
    [276,  54, '#2f7d4f', 'on'],
    [340, 116, '#e08a1e', '&gt;s3cr3t…'],
    [466, 116, '#7c4dff', '~cache:*'],
    [592, 126, '#00838f', '&amp;events:*'],
    [728, 360, '#b85a2b', '+@read +@write -@dangerous'],
  ];
  for (const [x, w, fill, txt] of pills) {
    s += `<rect x="${x}" y="18" width="${w}" height="44" rx="7" fill="${fill}"/>`;
    s += `<text x="${x + w / 2}" y="46" text-anchor="middle" font-size="18" font-weight="700" fill="#fff" font-family="Menlo,monospace">${txt}</text>`;
  }
  for (const d of cardsData) {
    s += `<path d="M${d.tx},72 L${d.tx},${d.yM} L${d.cx},${d.yM} L${d.cx},118" fill="none" stroke="${d.m}" stroke-width="2.5"/>`;
    s += `<circle cx="${d.cx}" cy="118" r="4" fill="${d.m}"/>`;
    s += `<rect x="${d.cx - 87}" y="122" width="174" height="120" rx="10" fill="${d.m}12" stroke="${d.m}" stroke-width="2.5"/>`;
    s += `<text x="${d.cx}" y="152" text-anchor="middle" font-size="19" font-weight="800" fill="${d.m}">${d.h}</text>`;
    s += `<text x="${d.cx}" y="186" text-anchor="middle" font-size="16" fill="#333">${d.l1}</text>`;
    s += `<text x="${d.cx}" y="212" text-anchor="middle" font-size="16" fill="#555">${d.l2}</text>`;
  }
  return s + '</svg>';
};

/* SVG 4: 4 cơ chế giới hạn khoá & kênh trong Redis 7.0. */
const svgKeyDirection = () => {
  const cols = [
    { x: 4,   m: '#336791', tok: '~pattern',   sub: 'Read + Write (%RW~)', ex: '~cache:*  ~*:temp', n1: 'Full glob on key name',  n2: '(not just a prefix)' },
    { x: 284, m: '#2f7d4f', tok: '%R~pattern', sub: 'Read-only (Redis 7)', ex: '%R~metrics:*',      n1: 'Dashboards read safely', n2: 'SET / DEL → NOPERM' },
    { x: 564, m: '#e08a1e', tok: '%W~pattern', sub: 'Write-only (Redis 7)',ex: '%W~audit:*',        n1: 'Append to audit logs',   n2: 'cannot read them back' },
    { x: 844, m: '#7c4dff', tok: '&amp;pattern',sub: 'Pub/Sub channels',   ex: '&amp;events:*',     n1: 'Separate from keys (8.1)',n2: 'Redis 7: none by default' },
  ];
  let s = `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">`;
  for (const d of cols) {
    s += `<rect x="${d.x}" y="6" width="262" height="200" rx="12" fill="#fff" stroke="${d.m}" stroke-width="2.5"/>`;
    s += `<rect x="${d.x}" y="6" width="262" height="44" rx="10" fill="${d.m}"/>`;
    s += `<rect x="${d.x}" y="34" width="262" height="16" fill="${d.m}"/>`;
    s += `<text x="${d.x + 131}" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">${d.tok}</text>`;
    s += `<text x="${d.x + 131}" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="${d.m}">${d.sub}</text>`;
    s += `<rect x="${d.x + 18}" y="90" width="226" height="36" rx="8" fill="${d.m}14"/>`;
    s += `<text x="${d.x + 131}" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">${d.ex}</text>`;
    s += `<text x="${d.x + 131}" y="156" text-anchor="middle" font-size="16" fill="#333">${d.n1}</text>`;
    s += `<text x="${d.x + 131}" y="180" text-anchor="middle" font-size="16" fill="#666">${d.n2}</text>`;
  }
  return s + '</svg>';
};

/* SVG 5: Cổng OR của Selector trong Redis 7.0. */
const svgSelector = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs>
    <marker id="selO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="selG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="selR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="48" width="220" height="88" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="116" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Incoming command</text>
  <text x="116" y="112" text-anchor="middle" font-size="16" fill="#555">user: worker</text>

  <path d="M228,80 L282,48" stroke="#b85a2b" stroke-width="3" marker-end="url(#selO)"/>
  <path d="M228,104 L282,138" stroke="#b85a2b" stroke-width="3" marker-end="url(#selO)"/>

  <rect x="288" y="10" width="430" height="74" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="503" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Root permissions</text>
  <text x="503" y="66" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">~jobs:*   +@read +@write</text>

  <rect x="288" y="100" width="430" height="74" rx="10" fill="#f3eefc" stroke="#7c4dff" stroke-width="2.5"/>
  <text x="503" y="128" text-anchor="middle" font-size="18" font-weight="800" fill="#5e35b1">Selector (independent set)</text>
  <text x="503" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">%R~config:*   +get +mget</text>

  <path d="M720,48 L772,82" stroke="#b85a2b" stroke-width="3" marker-end="url(#selO)"/>
  <path d="M720,138 L772,104" stroke="#b85a2b" stroke-width="3" marker-end="url(#selO)"/>

  <rect x="776" y="64" width="76" height="56" rx="28" fill="#e08a1e"/>
  <text x="814" y="100" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">OR</text>

  <path d="M854,82 L904,48" stroke="#2f7d4f" stroke-width="3" marker-end="url(#selG)"/>
  <path d="M854,104 L904,138" stroke="#c0392b" stroke-width="3" marker-end="url(#selR)"/>

  <rect x="910" y="12" width="194" height="70" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1007" y="43" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ ALLOW</text>
  <text x="1007" y="67" text-anchor="middle" font-size="16" fill="#555">either set allows</text>

  <rect x="910" y="102" width="194" height="70" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1007" y="133" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ NOPERM</text>
  <text x="1007" y="157" text-anchor="middle" font-size="16" fill="#555">neither allows</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 10 — Running Redis', bai: '10.3' }, [
  {
    cover: true,
    t: 'ACLs: users, categories<br>and key patterns',
    sub: 'Named users, command categories, key &amp; channel globs,<br>selectors, and rolling out safely with ACL LOG.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `<p style="font-size:22px;margin:0">Replace one shared password with named, least-privilege accounts — restricted to specific commands, key patterns, and Pub/Sub channels.</p>` +
    icards([
      [icShield, 'Why default is dangerous', `Why ${c('default')} (${c('+@all ~* &*')}) and ${c('requirepass')} leave a full blast radius.`],
      [icUser,   'Build scoped users', `Create named accounts with ${c('ACL SETUSER')}, left-to-right rules, password rotation, and ${c('on')}/${c('off')}.`],
      [icKey,    'Categories, globs & selectors', `Combine ${c('+@read')}, ${c('-@dangerous')}, ${c('~')}/${c('%R~')}/${c('%W~')}, ${c('&channels')}, and Redis 7.0 selectors.`],
      [icLog,    'Persist, audit & retire default', `Save rules via ${c('aclfile')}/${c('CONFIG REWRITE')}, debug denials with ${c('ACL LOG')}, and disable ${c('default')}.`],
    ], 2, { fs: 20 }) +
    box('Redis 6 → Redis 7.0', `Before Redis 6, one password gave you everything. Redis 6 introduced <b>ACLs</b> (Access Control Lists); Redis 7.0 added directional key rules (${c('%R~')}, ${c('%W~')}) and <b>selectors</b> (${c('(...)')}) for multi-scope users.`, 'lam'),
  },

  {
    t: 'Everyday example first: one master key vs keycards',
    body: `${svgMasterVsCards()}
<p style="font-size:22px;margin:0">Think of a Redis ACL user as a <b>building keycard</b>: instead of giving every service the master key, you issue a named card that unlocks only its own commands, key prefixes, and Pub/Sub channels.</p>
${two(
  box('What ACLs express', '“The reporting service can read the cache and <b>nothing else</b>” — impossible with a single shared password.', 'xanh'),
  box('Blast radius control', 'A leaked credential can only harm the exact subset of keys that service actually needed.', ''),
)}`,
  },

  {
    t: 'The default user — and why it is the problem',
    giua: true,
    body: two(
      cot(
        redisCli(`redis-cli ACL WHOAMI
redis-cli ACL LIST
redis-cli ACL GETUSER default | head -12`, { sm: true }),
        box('Read line 1 as a sentence', `The user ${c('default')} is enabled (${c('on')}), needs no password (${c('nopass')}), and may run <b>every command</b> (${c('+@all')}) on <b>every key</b> (${c('~*')}) and <b>every channel</b> (${c('&*')}).`, 'do2'),
        box('requirepass is not enough', `Setting ${c('requirepass')} only adds a password to ${c('default')} — its permissions stay ${c('+@all ~* &*')}.`, 'lam'),
      ),
      term(`"default"
1) "user default on nopass sanitize-payload ~* &* +@all"
1) "flags"
2) 1) "on"
   2) "allkeys"
   3) "allchannels"
   4) "nopass"
3) "passwords"
4) (empty array)
5) "commands"
6) "+@all"
7) "keys"
8) "~*"
9) "channels"
10) "&*"`, { sm: true, hl: [2, 11, 13, 15] }),
      'r46',
    ),
  },

  {
    t: 'Blast radius: attacker’s view vs ACL defense',
    body: `${svgBlastRadius()}
${two(
  box('What one leak buys without ACLs', `A leaked connection string, an <b>SSRF</b> that reaches Redis, or a bug in one service hands an attacker ${c('FLUSHALL')}, ${c('CONFIG SET')}, ${c('REPLICAOF')}, and every other service’s keys.`, 'do2'),
  box('Why ACLs exist', 'Contain a compromised credential so it can only reach the subset of data and commands that service genuinely uses.', 'xanh'),
)}`,
  },

  {
    t: 'Anatomy of an ACL rule line',
    body: `${svgRuleAnatomy()}
${two(
  box('Users start with nothing', `A new user begins ${c('off')}, ${c('nopass')}, ${c('-@all')}, with <b>no keys</b> and <b>no channels</b> — it cannot connect or run anything until you add capabilities on purpose.`, 'xanh'),
  box('Rules apply left to right', `Each token modifies the permission set built so far, so a later rule overrides an earlier one. Order is never cosmetic.`, 'lam'),
)}
<p style="font-size:20px;margin:0;color:#555">Notice how clean deny-by-default is: every permission in ${c('ACL GETUSER')} exists because you explicitly granted it.</p>`,
  },

  {
    t: 'Building a user in action: ACL SETUSER webapp',
    body: `${runRedis(`redis-cli ACL SETUSER webapp on '>s3cr3t-from-genpass' \\
  '~cache:*' '~sess:*' '&events:*' \\
  +@read +@write +@keyspace -@dangerous
redis-cli ACL GETUSER webapp | paste - - | head -6
redis-cli -u redis://webapp:s3cr3t-from-genpass@127.0.0.1:6379 GET cache:x
redis-cli -u redis://webapp:s3cr3t-from-genpass@127.0.0.1:6379 GET other:x
redis-cli -u redis://webapp:s3cr3t-from-genpass@127.0.0.1:6379 FLUSHALL
redis-cli -u redis://webapp:s3cr3t-from-genpass@127.0.0.1:6379 CONFIG GET maxmemory`,
`OK
flags	on
passwords	1) "d1e4ab…"
commands	-@all +@read +@write +@keyspace -@dangerous
keys	~cache:* ~sess:*
channels	&events:*
(nil)
(error) NOPERM No permissions to access a key
(error) NOPERM User webapp has no permissions to run the 'flushall' command
(error) NOPERM User webapp has no permissions to run the 'config|get' command`, { hlOut: [8, 9, 10] })}
<p style="font-size:19px;margin:0">Passwords hash to SHA-256 (${c('d1e4ab…')}). ${c('cache:x')} works; ${c('other:x')}, ${c('FLUSHALL')}, and ${c('CONFIG GET')} hit <b class="do">NOPERM</b>.</p>`,
  },

  {
    t: 'Rule order, password rotation & the kill switch',
    body: `${vsd(
      `<p style="font-size:19px;margin:0">${c('-@dangerous +@all')}</p><p style="font-size:18px;margin:5px 0 0">Evaluated left to right: ${c('+@all')} runs <b>last</b> and grants every dangerous command right back.</p>`,
      `<p style="font-size:19px;margin:0">${c('+@all -@dangerous')} <span class="nho">(or ${c('+@read +@write -@dangerous')})</span></p><p style="font-size:18px;margin:5px 0 0">Subtracted <b>after</b> granting — dangerous commands stay removed.</p>`,
      '✗ Order trap',
      '✓ Safe left-to-right order',
    )}
${flow([
  { t: '1. Add &gt;new-pw',  s: 'or #sha256 hash',      mau: '#336791' },
  { t: '2. Deploy apps',     s: 'both passwords valid', mau: '#e08a1e' },
  { t: '3. Drop &lt;old-pw', s: 'zero downtime',        mau: '#2f7d4f' },
], { h: 126, fs: 22 })}
${two(
  box('Zero-downtime rotation', `A user can hold <b>multiple passwords</b>: ${c('>pw')} adds, ${c('<pw')} removes, and ${c('#hash')} sets a pre-hashed SHA-256 without sending plaintext.`, 'lam'),
  box('off does NOT drop live sockets', `${c('ACL SETUSER webapp off')} disables new logins immediately without deleting rules, but existing connections stay open — pair with ${c('CLIENT KILL USER webapp')} (Lesson 10.5).`, 'do2'),
)}`,
  },

  {
    t: 'Command categories: inspecting ACL CAT',
    body: `${runRedis(`redis-cli ACL CAT | tr '\\n' ' '
redis-cli ACL CAT dangerous | tr '\\n' ' ' | head -c 300
redis-cli ACL CAT admin | tr '\\n' ' '`,
`keyspace read write set sortedset list hash string bitmap hyperloglog geo stream pubsub admin
fast slow blocking dangerous connection transaction scripting
flushdb flushall shutdown replicaof monitor debug config acl client cluster failover swapdb restore
migrate sort keys sync psync bgsave bgrewriteaof info latency slowlog module lastsave save
flushdb flushall shutdown replicaof monitor debug config acl client cluster failover swapdb slaveof`, { hlOut: [3, 4] })}
${bang(['Category / form', 'What it covers', 'How to use it'], [
  [c('@dangerous'), `${c('FLUSHALL')}, ${c('CONFIG')}, ${c('REPLICAOF')}, ${c('DEBUG')}, ${c('KEYS')}, ${c('MONITOR')}`, `Subtract (${c('-@dangerous')}) for apps`],
  [`${c('@read')} · ${c('@write')}`, `All types: ${c('GET')}, ${c('HGET')}, ${c('SMEMBERS')}, ${c('ZRANGE')}, ${c('XREAD')}`, `Reports = ${c('+@read -@dangerous')}`],
  [`${c('@slow')} · ${c('@blocking')}`, `O(N) cmds (6.5) &amp; ${c('BLPOP')} friends (1.1)`, `Subtract (${c('-@slow -@blocking')})`],
  ['Single / subcmd', `${c('+get +set +hgetall')} · ${c('+config|get')}`, `Allow ${c('config|get')}, block ${c('set')}`],
], { co: 18, crit: true })}`,
  },

  {
    t: 'The shorthand trap & real service profiles',
    body: `${vsd(
      `<p style="font-size:18px;margin:0">${c('ACL SETUSER app ~cache:* -@dangerous allkeys allcommands')}</p><p style="font-size:18px;margin:6px 0 0">${c('allkeys')} (${c('~*')}), ${c('allchannels')} (${c('&*')}), and ${c('allcommands')} (${c('+@all')}) silently <b>undo</b> earlier restrictions on the same line.</p>`,
      `<p style="font-size:18px;margin:0">${c('ACL SETUSER app ~cache:* +@read +@write -@dangerous')}</p><p style="font-size:18px;margin:6px 0 0">Explicit grants and subtractions — no hidden wildcard overrides later in the rule.</p>`,
      '✗ Shorthands undo earlier rules',
      '✓ Explicit, predictable rules',
    )}
${icards([
  [icGlobe, 'Web app', `${c('+@read +@write +@keyspace -@dangerous')} on ${c('~cache:* ~sess:*')}.`],
  [icChart, 'Reporting / analytics', `${c('+@read -@dangerous -@slow -@blocking')} — reads data without stalling Redis.`],
  [icPulse, 'Monitoring agent', `${c('-@all +ping +info +config|get')} — inspects health, cannot touch keys or ${c('config|set')}.`],
], 3, { fs: 19 })}
${box('Rule of thumb', `Check ${c('ACL GETUSER <name>')} after every change — Redis prints the normalized rule so you spot accidental wildcards right away.`, 'xanh')}`,
  },

  {
    t: 'Key patterns & directional access (Redis 7.0)',
    body: `${svgKeyDirection()}
${runRedis(`# Read-only on one prefix, read-write on another (Redis 7.0 syntax)
redis-cli ACL SETUSER reports on '>pw' \\
  '%R~metrics:*' '~report:*' +@read +@write -@dangerous
redis-cli -u redis://reports:pw@127.0.0.1 SET 'metrics:x' 1
redis-cli -u redis://reports:pw@127.0.0.1 GET 'metrics:x'`,
`OK
(error) NOPERM No permissions to access a key
(nil)`, { hlOut: [2] })}`,
  },

  {
    t: 'Selectors: independent permission sets (Redis 7.0)',
    body: `${svgSelector()}
${two(
  cot(
    redisCli(`# Second, independent rule set on same user
redis-cli ACL SETUSER worker on '>pw' \\
  '~jobs:*' +@read +@write \\
  '(%R~config:* +get +mget)'
redis-cli ACL GETUSER worker | tail -6`, { sm: true, hl: [4] }),
    box('Why selectors matter', `A single flat rule set cannot express “read-write ${c('jobs:*')}, plus only ${c('GET')}/${c('MGET')} on ${c('config:*')}”. Also use ${c('resetchannels')} to clear Pub/Sub rules.`, 'lam'),
  ),
  term(`OK
selectors
1) 1) "commands"
   2) "-@all +get +mget"
   3) "keys"
   4) "%R~config:*"
   5) "channels"
   6) ""`, { sm: true, hl: [4, 6] }),
)}`,
  },

  {
    t: 'Persisting ACLs: aclfile vs redis.conf',
    body: `${runRedis(`# Option A: aclfile — separate file, reloadable without a restart
redis-cli CONFIG GET aclfile
redis-cli ACL SAVE
redis-cli ACL LOAD
cat /etc/redis/users.acl
# Option B: users in redis.conf → redis-cli CONFIG REWRITE`,
`1) "aclfile"
2) "/etc/redis/users.acl"
OK
OK
user default on nopass sanitize-payload ~* &* +@all
user webapp on #a3f1… ~cache:* ~sess:* resetchannels &events:* -@all +@read +@write +@keyspace -@dangerous`, { hlOut: [2, 6] })}
${bang(['Storage option', 'Commands', 'When to use it'], [
  [c('aclfile'), `${c('ACL SAVE')} · ${c('ACL LOAD')}`, `Separate file (${c('/etc/redis/users.acl')}); reload live <b>without a restart</b>`],
  [c('redis.conf'), c('CONFIG REWRITE'), 'Users stored inline in main config; simpler for single-file setups'],
], { co: 18, crit: true })}`,
  },

  {
    t: 'ACL LOG: seeing who got denied — and why',
    body: `${runRedis(`redis-cli ACL LOG 2 | paste - -
redis-cli ACL LOG RESET`,
`count	1
reason	command
context	toplevel
object	flushall
username	webapp
age-seconds	12.043
client-info	id=42 addr=10.0.1.7:51204 name=api-worker cmd=flushall
OK`, { hlOut: [2, 4, 5, 7] })}
${icards([
  [icLog,   'Exact forensic detail', `Records ${c('username')}, denied ${c('object')} (command or key), client IP (${c('addr')}), and connection ${c('name')}.`],
  [icClock, 'Ring buffer (128 default)', `Sized by ${c('acl-log-max-len')} (128) — scrape it into monitoring or raise the cap for history.`],
  [icAlert, 'Production tripwire', 'A denial appearing weeks later from a scoped service is the exact intrusion or bug signal you want.'],
], 3, { fs: 18 })}`,
  },

  {
    t: 'Safe rollout workflow: deploy, observe, tighten',
    body: `${flow([
  { t: '1. Scope users',    s: 'least-privilege rules', mau: '#336791' },
  { t: '2. Deploy apps',    s: 'run real traffic',      mau: '#e08a1e' },
  { t: '3. Read ACL LOG',   s: 'fix missed perms',      mau: '#2f7d4f' },
  { t: '4. Retire default', s: 'disable or neuter',     mau: '#b85a2b' },
], { h: 132, fs: 21 })}
${steps([
  `Create named users with least-privilege rules, then persist via ${c('ACL SAVE')}.`,
  `Point each service’s URL to its named user (${c('redis://user:pass@host:6379')}).`,
  `Run real traffic and read ${c('ACL LOG')} to fix any missed command or key prefix.`,
  `Retire ${c('default')} <b>last</b>, then verify anonymous connections are refused.`,
])}
${box('Why ACL LOG makes ACLs deployable', 'Rolling out least-privilege rules stops being guesswork: every denial tells you who asked, what they ran, and from which IP.', 'xanh')}`,
  },

  {
    t: 'Critical pitfall: leaving default alive',
    giua: true,
    body: `${vsd(
      `<p style="font-size:19px;margin:0">${c('user default on nopass ~* &* +@all')}</p><p style="font-size:19px;margin:8px 0 0">If ${c('default')} stays untouched, any client can skip authentication and get <b>everything</b> — your carefully scoped ${c('webapp')} user becomes optional.</p>`,
      `<p style="font-size:19px;margin:0"><b>1. Disable it:</b> turn ${c('default')} ${c('off')} after migrating every client — unauthenticated connections can do nothing at all.</p><p style="font-size:19px;margin:8px 0 0"><b>2. Or neuter it:</b> require a strong password and allow only ${c('+ping +info')} so health checks work with zero data access.</p>`,
      '✗ Wrong — default left wide open',
      '✓ Right — two safe endings',
    )}
${redisCli(`# Option 1: disable default completely (after migrating all clients)
redis-cli ACL SETUSER default off
# Option 2: neuter default for health checks and monitoring only
redis-cli ACL SETUSER default on '><strong-password>' -@all +ping +info`, { sm: true, hl: [2, 4] })}
${two(
  box('Do it last, then verify', `Retire ${c('default')} only after migrating every client, then verify from a client that anonymous access is refused.`, 'xanh'),
  box('requirepass = default’s password', `${c('requirepass')} and ${c('default')}’s ACL password are the <b>same thing</b>. Mixing ${c('redis.conf')} and ${c('ACL SETUSER')} causes confusion — pick one mechanism everywhere.`, 'do2'),
)}`,
  },

  {
    t: 'Practice: scope three services',
    body: `${bang(['Service', 'Required access', 'Restrictions'], [
  [c('webapp'),  `Read/write ${c('~cache:*')}, ${c('~sess:*')}; Pub/Sub ${c('&events:*')}`, `No ${c('@dangerous')} commands`],
  [c('worker'),  `Read/write ${c('~jobs:*')} + read-only ${c('GET')}/${c('MGET')} on ${c('config:*')}`, `Use a Redis 7.0 selector ${c('(...)')}`],
  [c('reports'), `Read-only ${c('%R~metrics:*')}, read/write ${c('~report:*')}`, `No ${c('@dangerous')}, ${c('@slow')}, or ${c('@blocking')}`],
], { co: 19, crit: true })}
${redisCli(`ACL SETUSER webapp  on '>pw1' '~cache:*' '~sess:*' '&events:*' +@read +@write +@keyspace -@dangerous
ACL SETUSER worker  on '>pw2' '~jobs:*' +@read +@write -@dangerous '(%R~config:* +get +mget)'
ACL SETUSER reports on '>pw3' '%R~metrics:*' '~report:*' +@read +@write -@dangerous -@slow -@blocking
ACL SETUSER default off`, { sm: true, hl: [2, 4] })}
${box('Finish the rollout', `Run ${c('ACL SAVE')} to persist to ${c('aclfile')}, exercise all three services, and check ${c('ACL LOG')} to confirm zero legitimate commands are denied (then ${c('ACL LOG RESET')}).`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why is setting ${c('requirepass')} alone not enough on a shared Redis server?</li>
<li>What is the difference between ${c('+@all -@dangerous')} and ${c('-@dangerous +@all')}?</li>
<li>When do you need a <b>selector</b> ${c('(...)')}, and how does ${c('ACL LOG')} help deploy it safely?</li>
</ol>
${box('Answers', `1) ${c('requirepass')} only adds a password to ${c('default')}, which keeps ${c('+@all ~* &*')} — one leaked credential still exposes ${c('FLUSHALL')}, ${c('CONFIG')}, and every service’s keys. 2) Rules apply left to right, so putting ${c('+@all')} second grants every dangerous command right back. 3) A selector adds an independent OR-matched permission set (e.g. ${c('(%R~config:* +get +mget)')}) that flat rules cannot express; ${c('ACL LOG')} records each denial with user, object, and client IP so you refine rules without guessing.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>${c('default')} has total access (${c('on nopass ~* &* +@all')}); ${c('requirepass')} only adds a password — create scoped users and <b>retire ${c('default')}</b></li>
<li>Rules apply <b>left to right from nothing</b>: ${c('+@read +@write -@dangerous')} + ${c('~prefix:*')} fits almost every app</li>
<li>Use ${c('%R~')}/${c('%W~')}, ${c('&channels')}, and <b>selectors ${c('(...)')}</b> when a flat rule set is not enough</li>
<li>${c('ACL LOG')} makes rollout safe — deploy, inspect denials, refine rules, and persist with ${c('ACL\u00A0SAVE')}</li>
</ul>
${box('Practice &amp; connected reading', `Code Lab: <b>Practice: scope three services</b> (<b>cuongthai.com/code-lab</b>) · Docs: <b>redis.io/docs</b> (Redis ACL &amp; ACL SETUSER) · Connected: <b>PRJ301 CS.4 — Security (2)</b> (app-side auth, JWT &amp; sessions).`, 'lam')}`,
  },
]);
