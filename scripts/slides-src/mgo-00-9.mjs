/**
 * mgo-00-9 — MongoDB · Section 0 · Lesson 0.9 "Start here (2/2): What you need first, what you can do after, and a real disaster".
 * Source: ngu-canh/bai-web.html (MongoDB course on cuongthai.com).
 * All commands, outputs (MongoDB 8.0 / mongosh), disaster figures, CVE-2025-14847, and study paths are taken directly from the source lesson.
 */
import { lamDeck, term, bang, two, box, steps, icards, iconSvg, hub, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-00-9',
  code: 'MGO 0.9',
  title: 'Start here (2/2): prerequisites, outcomes & a real disaster',
  sub: 'What you need first, what you gain, and the January 2017 ransom wave',
};

/* Clean stroke icons (24x24, 1 accent color) for icards. */
const icoCheck = (m = '#336791') => iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', m);
const icoTarget = (m = '#2f7d4f') => iconSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', m);
const icoShield = (m = '#c0392b') => iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/>', m);
const icoMap = (m = '#e08a1e') => iconSvg('<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>', m);
const icoCode = (m = '#336791') => iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', m);
const icoServer = (m = '#2f7d4f') => iconSvg('<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><line x1="6" y1="6.5" x2="6.01" y2="6.5"/><line x1="6" y1="17.5" x2="6.01" y2="17.5"/>', m);
const icoBrief = (m = '#b85a2b') => iconSvg('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>', m);
const icoBolt = (m = '#e08a1e') => iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', m);
const icoChart = (m = '#b85a2b') => iconSvg('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>', m);
const icoLayers = (m = '#336791') => iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', m);
const icoLock = (m = '#336791') => iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', m);
const icoKey = (m = '#e08a1e') => iconSvg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="M21 2l-9.6 9.6"/><path d="M15.5 7.5l3 3L22 7l-3-3"/>', m);
const icoPatch = (m = '#c0392b') => iconSvg('<path d="M21 12a9 9 0 1 1-3-6.7"/><polyline points="21 3 21 9 15 9"/>', m);
const icoBackup = (m = '#2f7d4f') => iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', m);
const icoMic = (m = '#336791') => iconSvg('<rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/>', m);
const icoTag = (m = '#e08a1e') => iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>', m);
const icoPulse = (m = '#2f7d4f') => iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', m);
const icoFile = (m = '#336791') => iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', m);
const icoTicket = (m = '#b85a2b') => iconSvg('<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><line x1="13" y1="5" x2="13" y2="19"/>', m);
const icoClock = (m = '#336791') => iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>', m);
const icoSpark = (m = '#2f7d4f') => iconSvg('<polygon points="12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9 12 2"/>', m);

/* Slide 3 SVG: everyday analogy — unlocked safe on a street vs locked safe in a private room. */
const svgSafeAnalogy = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="mgoA1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mgoA2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: open safe on public street -->
  <rect x="8" y="8" width="536" height="252" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="276" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Open safe on a public sidewalk</text>
  <rect x="30" y="72" width="166" height="104" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="113" y="114" text-anchor="middle" font-size="19" font-weight="700" fill="#333">Any passerby</text>
  <text x="113" y="142" text-anchor="middle" font-size="16" fill="#666">entire internet</text>
  <line x1="202" y1="124" x2="264" y2="124" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mgoA1)"/>
  <text x="233" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">walks in</text>
  <!-- Safe body open -->
  <rect x="274" y="66" width="136" height="116" rx="10" fill="#fff" stroke="#555" stroke-width="3"/>
  <rect x="286" y="80" width="112" height="88" rx="4" fill="#f6f6f6" stroke="#bbb" stroke-width="1.5"/>
  <!-- Sticky note inside -->
  <rect x="314" y="96" width="56" height="52" rx="3" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <line x1="324" y1="114" x2="360" y2="114" stroke="#b85a2b" stroke-width="2.5"/>
  <line x1="324" y1="126" x2="354" y2="126" stroke="#b85a2b" stroke-width="2.5"/>
  <line x1="324" y1="138" x2="348" y2="138" stroke="#b85a2b" stroke-width="2.5"/>
  <!-- Open door swung right -->
  <polygon points="410,66 446,80 446,168 410,182" fill="#e6ecf2" stroke="#555" stroke-width="2.5"/>
  <text x="492" y="116" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">No lock</text>
  <text x="492" y="142" text-anchor="middle" font-size="16" fill="#666">data wiped</text>
  <text x="276" y="232" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">= public port (0.0.0.0) + authentication OFF</text>

  <!-- Right: locked safe in private room -->
  <rect x="566" y="8" width="536" height="252" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Locked safe inside a private room</text>
  <rect x="586" y="72" width="160" height="104" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="666" y="114" text-anchor="middle" font-size="19" font-weight="700" fill="#333">Private host</text>
  <text x="666" y="142" text-anchor="middle" font-size="16" fill="#666">127.0.0.1 / VPC</text>
  <line x1="750" y1="124" x2="812" y2="124" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mgoA2)"/>
  <text x="781" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">with key</text>
  <!-- Closed locked safe -->
  <rect x="822" y="66" width="124" height="116" rx="10" fill="#eef4fa" stroke="#2f7d4f" stroke-width="3"/>
  <circle cx="884" cy="124" r="24" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <circle cx="884" cy="124" r="7" fill="#2f7d4f"/>
  <line x1="884" y1="100" x2="884" y2="148" stroke="#2f7d4f" stroke-width="2.5"/>
  <line x1="860" y1="124" x2="908" y2="124" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1024" y="116" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Auth ON</text>
  <text x="1024" y="142" text-anchor="middle" font-size="16" fill="#666">least privilege</text>
  <text x="834" y="232" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">= loopback bind + strong credentials</text>
</svg>`;

/* Slide 7 SVG: January 2017 ransom wave numbers & timeline. */
const svgDisaster2017 = () => `<svg viewBox="0 0 1110 276" width="1110" height="276" font-family="Arial">
  <defs>
    <marker id="mgoA3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Timeline header strip -->
  <rect x="14" y="8" width="1082" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <circle cx="46" cy="37" r="9" fill="#336791"/>
  <text x="64" y="43" font-size="18" font-weight="700" fill="#245077">Mar 2016: Verizon ~1.5M leaked (open DB)</text>
  <line x1="500" y1="37" x2="564" y2="37" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgoA3)"/>
  <circle cx="586" cy="37" r="9" fill="#c0392b"/>
  <text x="606" y="43" font-size="18" font-weight="800" fill="#a52a1d">Jan 2017: Automated ransom wave hits worldwide</text>

  <!-- 3 KPI cards -->
  <rect x="14" y="88" width="322" height="178" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="175" y="156" text-anchor="middle" font-size="48" font-weight="800" fill="#336791">52,000+</text>
  <text x="175" y="198" text-anchor="middle" font-size="21" font-weight="700" fill="#262626">open MongoDB servers</text>
  <text x="175" y="232" text-anchor="middle" font-size="17" fill="#555">listed by a Shodan search</text>

  <line x1="342" y1="177" x2="386" y2="177" stroke="#b85a2b" stroke-width="4" marker-end="url(#mgoA3)"/>

  <rect x="394" y="88" width="322" height="178" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="156" text-anchor="middle" font-size="48" font-weight="800" fill="#c0392b">29,000+</text>
  <text x="555" y="198" text-anchor="middle" font-size="21" font-weight="700" fill="#262626">databases erased</text>
  <text x="555" y="232" text-anchor="middle" font-size="17" fill="#555">tracked by Merrigan &amp; Gevers</text>

  <line x1="722" y1="177" x2="766" y2="177" stroke="#b85a2b" stroke-width="4" marker-end="url(#mgoA3)"/>

  <rect x="774" y="88" width="322" height="178" rx="14" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="935" y="156" text-anchor="middle" font-size="48" font-weight="800" fill="#b85a2b">0% back</text>
  <text x="935" y="198" text-anchor="middle" font-size="21" font-weight="700" fill="#262626">even if victims paid</text>
  <text x="935" y="232" text-anchor="middle" font-size="17" fill="#555">competing notes overwrote notes</text>
</svg>`;

/* Slide 8 SVG: Docker port publishing bypasses ufw vs safe 127.0.0.1 bind. */
const svgDockerUfw = () => `<svg viewBox="0 0 1110 304" width="1110" height="304" font-family="Arial">
  <defs>
    <marker id="mgoA4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mgoA5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Lane 1: Danger -->
  <rect x="8" y="8" width="1094" height="136" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="26" y="38" font-size="19" font-weight="800" fill="#a52a1d">✗ DANGER: docker run -p 27017:27017  (publishes on EVERY host interface)</text>

  <rect x="26" y="54" width="176" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="114" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Internet</text>
  <text x="114" y="110" text-anchor="middle" font-size="16" fill="#666">public IP :27017</text>

  <line x1="204" y1="90" x2="254" y2="90" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mgoA4)"/>

  <rect x="262" y="54" width="212" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="368" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Docker NAT rules</text>
  <text x="368" y="110" text-anchor="middle" font-size="16" fill="#555">applied FIRST on Linux</text>

  <line x1="476" y1="90" x2="526" y2="90" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mgoA4)"/>

  <rect x="534" y="54" width="224" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="646" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#333">MongoDB :27017</text>
  <text x="646" y="110" text-anchor="middle" font-size="16" fill="#a52a1d">wide open to anyone</text>

  <rect x="786" y="54" width="298" height="72" rx="10" fill="#fff" stroke="#888" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="935" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">ufw firewall: BYPASSED</text>
  <text x="935" y="110" text-anchor="middle" font-size="16" fill="#555">traffic diverted before ufw</text>

  <!-- Lane 2: Safe -->
  <rect x="8" y="160" width="1094" height="136" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="190" font-size="19" font-weight="800" fill="#1f6b40">✓ SAFE: docker run -p 127.0.0.1:47017:27017  (loopback interface only)</text>

  <rect x="26" y="206" width="176" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="114" y="236" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Your laptop</text>
  <text x="114" y="262" text-anchor="middle" font-size="16" fill="#555">local app / shell</text>

  <line x1="204" y1="242" x2="254" y2="242" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mgoA5)"/>

  <rect x="262" y="206" width="212" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="368" y="236" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">127.0.0.1:47017</text>
  <text x="368" y="262" text-anchor="middle" font-size="16" fill="#555">host loopback only</text>

  <line x1="476" y1="242" x2="526" y2="242" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mgoA5)"/>

  <rect x="534" y="206" width="224" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="646" y="236" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">MongoDB :27017</text>
  <text x="646" y="262" text-anchor="middle" font-size="16" fill="#555">+ authentication ON</text>

  <rect x="786" y="206" width="298" height="72" rx="10" fill="#fff" stroke="#888" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="935" y="236" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Internet: BLOCKED</text>
  <text x="935" y="262" text-anchor="middle" font-size="16" fill="#555">cannot reach 127.0.0.1</text>
</svg>`;

/* Slide 9 SVG: 4-step attacker playbook vs 4 green defences. */
const svgAttackVsDefence = () => {
  const cols = [
    { a1: '1 · Scan', a2: 'Shodan / masscan', a3: 'lists open :27017', a4: 'takes minutes',
      d1: 'Bind private', d2: '127.0.0.1 or VPC', d3: 'never expose :27017', d4: 'to the internet' },
    { a1: '2 · Connect', a2: 'no username', a3: 'no password', a4: 'direct shell access',
      d1: 'Auth ON', d2: 'strong credentials', d3: 'stops attacker with:', d4: 'requires authentication' },
    { a1: '3 · List & copy', a2: 'listDatabases', a3: 'dump valuable', a4: 'collections',
      d1: 'Least privilege', d2: '1 user per app', d3: 'leaked password cannot', d4: 'list other databases' },
    { a1: '4 · Drop & note', a2: 'dropDatabase()', a3: '+ 1 document with', a4: 'bitcoin address',
      d1: 'Tested backups', d2: 'restore & move on', d3: 'never pay ransom:', d4: 'notes overwrite notes' },
  ];
  const bw = 250, gap = 34;
  let s = `<svg viewBox="0 0 1110 410" width="1110" height="410" font-family="Arial">` +
    `<defs><marker id="mgoA6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>` +
    `<marker id="mgoA7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>`;
  cols.forEach((col, i) => {
    const x = 4 + i * (bw + gap), cx = x + bw / 2;
    /* Red attacker box */
    s += `<rect x="${x}" y="10" width="${bw}" height="154" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>`;
    s += `<rect x="${x}" y="10" width="${bw}" height="40" rx="12" fill="#c0392b"/>`;
    s += `<text x="${cx}" y="37" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">${col.a1}</text>`;
    s += `<text x="${cx}" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">${col.a2}</text>`;
    s += `<text x="${cx}" y="110" text-anchor="middle" font-size="16" fill="#555">${col.a3}</text>`;
    s += `<text x="${cx}" y="138" text-anchor="middle" font-size="16" fill="#a52a1d">${col.a4}</text>`;
    if (i < 3) {
      s += `<line x1="${x + bw + 2}" y1="88" x2="${x + bw + gap - 4}" y2="88" stroke="#c0392b" stroke-width="3" marker-end="url(#mgoA6)"/>`;
    }
    /* Upward defence arrow */
    s += `<line x1="${cx}" y1="234" x2="${cx}" y2="172" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mgoA7)"/>`;
    s += `<rect x="${cx - 56}" y="191" width="112" height="26" rx="13" fill="#2f7d4f"/>`;
    s += `<text x="${cx}" y="209" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">DEFENCE</text>`;
    /* Green defence box */
    s += `<rect x="${x}" y="238" width="${bw}" height="162" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>`;
    s += `<text x="${cx}" y="274" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">${col.d1}</text>`;
    s += `<text x="${cx}" y="306" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">${col.d2}</text>`;
    s += `<text x="${cx}" y="338" text-anchor="middle" font-size="16" fill="#555">${col.d3}</text>`;
    s += `<text x="${cx}" y="366" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">${col.d4}</text>`;
  });
  return s + '</svg>';
};

/* Slide 12 SVG: CVE-2025-14847 patch timeline strip. */
const svgPatchStrip = () => `<svg viewBox="0 0 1110 80" width="1110" height="80" font-family="Arial">
  <defs><marker id="mgoA10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="4" width="338" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="173" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">MongoDB &lt; 8.0.17 (unpatched)</text>
  <text x="173" y="60" text-anchor="middle" font-size="16" fill="#555">CVE-2025-14847: zlib heap leak</text>
  <line x1="346" y1="40" x2="380" y2="40" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mgoA10)"/>
  <rect x="386" y="4" width="338" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">MongoDB 8.0.17 (Dec 2025)</text>
  <text x="555" y="60" text-anchor="middle" font-size="16" fill="#555">vulnerability patched</text>
  <line x1="728" y1="40" x2="762" y2="40" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mgoA10)"/>
  <rect x="768" y="4" width="338" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="937" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">MongoDB 8.0.38 (our lab)</text>
  <text x="937" y="60" text-anchor="middle" font-size="16" fill="#555">patched + 127.0.0.1 + auth ON</text>
</svg>`;

/* Slide 13 SVG: How a "test server" becomes a real customer data breach. */
const svgStagingTrap = () => `<svg viewBox="0 0 1110 88" width="1110" height="88" font-family="Arial">
  <defs><marker id="mgoA11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="4" y="6" width="322" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="165" y="37" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Production database</text>
  <text x="165" y="63" text-anchor="middle" font-size="16" fill="#555">real customer records</text>
  <text x="357" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">copy</text>
  <line x1="330" y1="48" x2="388" y2="48" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mgoA11)"/>
  <rect x="394" y="6" width="322" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="37" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Staging / demo VPS</text>
  <text x="555" y="63" text-anchor="middle" font-size="16" fill="#555">port 27017 open, no auth</text>
  <text x="747" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">scan</text>
  <line x1="720" y1="48" x2="778" y2="48" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mgoA11)"/>
  <rect x="784" y="6" width="322" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="945" y="37" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Real data breach!</text>
  <text x="945" y="63" text-anchor="middle" font-size="16" fill="#555">bots do not care it is "test"</text>
</svg>`;

/* Slide 14 SVG: How this course connects to others (Before -> Alongside -> After). */
const svgCourseMap = () => {
  const card = (x, y, w, h, title, sub, m) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fff" stroke="${m}" stroke-width="2"/>` +
    `<text x="${x + w / 2}" y="${y + 32}" text-anchor="middle" font-size="17" font-weight="800" fill="${m}">${title}</text>` +
    `<text x="${x + w / 2}" y="${y + 58}" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
  return `<svg viewBox="0 0 1110 356" width="1110" height="356" font-family="Arial">
    <defs><marker id="mgoA8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
    <!-- Before -->
    <rect x="6" y="8" width="320" height="340" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="166" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">BEFORE (if needed)</text>
    ${card(24, 66, 284, 78, 'Docker (Ch 1–3)', 'containers in every lab', '#336791')}
    ${card(24, 166, 284, 78, 'Linux &amp; Bash (Sec 0–1)', 'terminal &amp; reading errors', '#336791')}
    <text x="166" y="302" text-anchor="middle" font-size="16" fill="#555">Foundations so commands</text>
    <text x="166" y="324" text-anchor="middle" font-size="16" fill="#555">never block your focus</text>

    <line x1="330" y1="178" x2="376" y2="178" stroke="#b85a2b" stroke-width="4" marker-end="url(#mgoA8)"/>

    <!-- Alongside -->
    <rect x="384" y="8" width="342" height="340" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="555" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">ALONGSIDE MONGODB</text>
    ${card(402, 62, 306, 78, 'PostgreSQL 17.3 &amp; 17.4', 'docs vs JSONB; which DB?', '#b85a2b')}
    ${card(402, 156, 306, 78, 'Spring Boot 20.1', 'Java view (used again Ch 8)', '#b85a2b')}
    ${card(402, 250, 306, 78, 'SDN302 (Ch 3 &amp; 8)', 'PE traps; here we go deeper', '#b85a2b')}

    <line x1="730" y1="178" x2="776" y2="178" stroke="#b85a2b" stroke-width="4" marker-end="url(#mgoA8)"/>

    <!-- After -->
    <rect x="784" y="8" width="320" height="340" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="944" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">AFTER THIS COURSE</text>
    ${card(802, 62, 284, 78, 'Node.js · Spring Ch 20', 'full APIs around MongoDB', '#2f7d4f')}
    ${card(802, 156, 284, 78, 'Redis', 'caching in front of Mongo', '#2f7d4f')}
    ${card(802, 250, 284, 78, 'System Design · Security', 'mixed DBs &amp; attack surface', '#2f7d4f')}
  </svg>`;
};

/* Slide 15 SVG: 60-90 minute session rhythm bar. */
const svgSessionBar = () => `<svg viewBox="0 0 1110 170" width="1110" height="170" font-family="Arial">
  <text x="14" y="28" font-size="20" font-weight="800" fill="#262626">One sustainable session = 60–90 minutes (stop after practice, come back tomorrow)</text>
  <!-- Seg 1: 20 min read -->
  <rect x="14" y="48" width="268" height="84" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="148" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">20 min · Read</text>
  <text x="148" y="112" text-anchor="middle" font-size="16" fill="#555">lesson &amp; mental model</text>
  <!-- Seg 2: 30 min retype -->
  <rect x="294" y="48" width="406" height="84" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="497" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">30 min · Retype every command</text>
  <text x="497" y="112" text-anchor="middle" font-size="16" fill="#555">never copy-paste — typos teach you</text>
  <!-- Seg 3: 20 min practice -->
  <rect x="712" y="48" width="256" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="840" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">20 min · Practice</text>
  <text x="840" y="112" text-anchor="middle" font-size="16" fill="#555">solve without peeking</text>
  <!-- Seg 4: Stop -->
  <rect x="980" y="48" width="116" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1038" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">STOP</text>
  <text x="1038" y="112" text-anchor="middle" font-size="16" fill="#555">rest</text>
  <!-- Footer note -->
  <text x="555" y="160" text-anchor="middle" font-size="17" fill="#555">Consistency beats cramming: short daily reps build muscle memory without burnout.</text>
</svg>`;

/* Slide 16 SVG: Course project milestones across chapters (all fonts >= 16px). */
const svgMilestones = () => {
  const items = [
    { t: 'Ch 1', s1: 'collections &', s2: 'validator', m: '#336791' },
    { t: 'Ch 4', s1: 'indexes +', s2: 'explain() proof', m: '#e08a1e' },
    { t: 'Ch 6', s1: 'safe under', s2: 'concurrency', m: '#b85a2b' },
    { t: 'Ch 7', s1: '3-node RS +', s2: 'failover drill', m: '#2f7d4f' },
    { t: 'Ch 10 + Final', s1: 'restore, load,', s2: '10-pt AI rubric', m: '#336791' },
  ];
  const bw = 194, gap = 33;
  let s = `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">` +
    `<defs><marker id="mgoA9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  items.forEach((it, i) => {
    const x = 4 + i * (bw + gap), cx = x + bw / 2;
    s += `<rect x="${x}" y="10" width="${bw}" height="112" rx="12" fill="${it.m}14" stroke="${it.m}" stroke-width="2.5"/>`;
    s += `<text x="${cx}" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="${it.m}">${it.t}</text>`;
    s += `<text x="${cx}" y="78" text-anchor="middle" font-size="16" fill="#404040">${it.s1}</text>`;
    s += `<text x="${cx}" y="102" text-anchor="middle" font-size="16" fill="#404040">${it.s2}</text>`;
    if (i < items.length - 1) {
      s += `<line x1="${x + bw + 2}" y1="66" x2="${x + bw + gap - 4}" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgoA9)"/>`;
    }
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Section 0 — Start here', bai: '0.9' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'What you need first,<br>what you can do after,<br>&amp; a real disaster',
    sub: 'Start here (2/2): prerequisites, outcomes, study paths —<br>and why Lab 1 binds MongoDB to 127.0.0.1.',
  },

  /* 2. Learning goals */
  {
    t: 'What this lesson answers',
    giua: true,
    body: `${icards([
      [icoCheck('#336791'), '1. What you need first', 'A 10-minute self-check on terminal, Docker, and JavaScript/JSON — plus where to catch up.'],
      [icoTarget('#2f7d4f'), '2. What you will do after', 'Seven production MongoDB skills, where teams use it at work, and your first internship tickets.'],
      [icoShield('#c0392b'), '3. A real 2017 disaster', '52,000+ open servers, 29,000+ erased — replayed safely on your machine to prove why Lab 1 locks it down.'],
      [icoMap('#e08a1e'), '4. Roadmap &amp; course project', 'How this links to other courses, two study paths, and picking your real capstone topic today.'],
    ], 2, { fs: 20 })}
    ${box('Building on Lesson 1', 'Lesson 1 answered <b>what MongoDB is</b>. This lesson gives you the prerequisites, the security reflexes, and the study rhythm before you run your first lab.', 'lam')}`,
  },

  /* 3. Everyday analogy first */
  {
    t: 'Everyday analogy: an unlocked safe on a busy street',
    body: `${svgSafeAnalogy()}
    <p style="font-size:23px;margin:0">A database with no password on a public IP needs <b>zero hacking skill</b> — anyone walking past can open it, copy every folder, wipe the shelf, and leave a note.</p>
    ${two(
      box('Why teach this before queries?', 'Every lab starts with <span style="white-space:nowrap">' + c('-p 127.0.0.1:47017:27017') + '</span> — a concrete historical lesson, not superstition.', 'lam'),
      box('Same rule for copies', 'Putting a "test" copy of real customer files in an unlocked safe on the street is still a breach.', 'do2'),
    )}`,
  },

  /* 4. Prerequisites + 10-minute self-check */
  {
    t: 'What you need first (10-minute self-check)',
    body: `${bang(
      ['You need', 'Why', '10-minute self-check', 'If not yet'],
      [
        ['Terminal &amp; basic commands', 'Every lab runs commands', `You can ${c('cd')}, list files, run a command &amp; read its error`, 'Linux &amp; Bash, <span style="white-space:nowrap">Sec 0–1</span>'],
        ['Docker basics', 'MongoDB runs in containers; Ch 7 uses Compose', `You know what ${c('docker run -p 127.0.0.1:8080:80')} means`, 'Docker course, <span style="white-space:nowrap">Ch 1–3</span>'],
        ['Reading JS &amp; JSON', `${c('mongosh')} is a JS console; docs look like JSON`, `Read ${c('{ items: [{ qty: 2 }] }')} &amp; an arrow function`, 'Any JS basics (1–2 evenings)'],
        ['SQL (optional)', 'Many lessons compare with PostgreSQL', `${c('SELECT … JOIN … GROUP BY')} makes sense`, 'Not required — explained'],
        ['Node.js or Spring Boot', 'Using MongoDB from an app (Ch 8 only)', 'You have built one REST endpoint', 'Node.js or Spring Boot course'],
      ],
      { crit: true, co: 18 },
    )}
    ${box('How to use this table', 'Be honest with the self-check: if terminal or Docker basics are missing, pause and do those short lessons first so labs feel smooth.', 'xanh')}`,
  },

  /* 5. What you will be able to do at the end (hub SVG) */
  {
    t: 'What you will be able to do at the end',
    body: `${hub(['MongoDB', 'Skills'], [
      { t: 'Decide &amp; defend', s: 'Mongo vs Postgres by data', mau: '#336791' },
      { t: 'Schema design', s: 'embed, ref, bucket, subset', mau: '#e08a1e' },
      { t: 'Tune slow queries', s: 'explain() &amp; ESR indexes', mau: '#2f7d4f' },
      { t: 'In-DB reports', s: 'aggregation pipelines', mau: '#b85a2b' },
      { t: 'Keep data safe', s: 'ACID, 3-node RS, backups', mau: '#336791' },
      { t: 'Close classic holes', s: 'no open port, auth, NoSQLi', mau: '#c0392b' },
      { t: 'Use from app code', s: 'Node, Mongoose, Spring Data', mau: '#2f7d4f' },
    ], { w: 1110, h: 448, bw: 276, bh: 78, fs: 20 })}
    <p class="nho" style="margin:0;text-align:center">Plus: spot an <b>unbounded array</b> before production, avoid pulling 100,000 docs into Node, prevent N+1 queries, and verify backups by restoring.</p>`,
  },

  /* 6. Where it is used at work & first internship tickets */
  {
    t: 'Where MongoDB is used — and your first tickets',
    giua: true,
    body: `<p style="margin:0;font-size:19px;font-weight:800;color:#245077;letter-spacing:.4px">ROLES THAT USE MONGODB DAILY</p>
    ${icards([
      [icoCode('#336791'), 'Node.js backend', 'Express or NestJS services — the classic <b>MERN / MEAN</b> stacks are built around MongoDB.'],
      [icoServer('#2f7d4f'), 'Java / Spring', 'Backend teams connecting Java services with <b>Spring Data MongoDB</b>.'],
      [icoBrief('#b85a2b'), 'Full-stack &amp; outsourcing', 'Projects where the client’s production system already runs MongoDB.'],
    ], 3, { fs: 19 })}
    <p style="margin:8px 0 0;font-size:19px;font-weight:800;color:#b85a2b;letter-spacing:.4px">THE FIRST THREE INTERNSHIP TICKETS YOU WILL SEE</p>
    ${icards([
      [icoBolt('#e08a1e'), '“This API is slow”', 'Read ' + c('explain()') + ', design an ESR compound index, prove the speedup in ms (<b>Chapter 4</b>).'],
      [icoChart('#b85a2b'), '“This report is wrong”', 'Fix grouping/filtering with an aggregation pipeline in the DB (<b>Chapter 5</b>).'],
      [icoLayers('#336791'), '“Add a field safely”', 'Evolve document shapes without breaking older records (<b>Chapters 1 &amp; 3</b>).'],
    ], 3, { fs: 19 })}`,
  },

  /* 7. Real disaster: January 2017 ransom wave */
  {
    t: 'A real disaster: the MongoDB ransom wave (Jan 2017)',
    body: `${svgDisaster2017()}
    ${two(
      box('What companies saw', 'Teams opened MongoDB and found their data gone — replaced by a single database with one note: <i>“send bitcoin to get your data back.”</i>', 'do2'),
      box('Why payers got nothing', 'Multiple criminal groups competed: each erased the previous group’s ransom note and left its own. Paying never brought the data back.', ''),
    )}
    <p class="nho" style="margin:0">Source: KrebsOnSecurity (January 2017; Verizon Enterprise Solutions leak reported March 2016).</p>`,
  },

  /* 8. Why it happened + Docker & ufw trap */
  {
    t: 'Why it happened — and the Docker + ufw trap',
    body: `${svgDockerUfw()}
    ${two(
      box('Then vs now in mongod', 'Older MongoDB listened on every interface with no auth. Since <b>3.6</b>, ' + c('mongod') + ' binds to ' + c('localhost') + ' by default.', 'lam'),
      box('Why Docker reopens the hole', c('-p 27017:27017') + ' binds every host interface — and on Linux Docker’s rules run <b>before ufw</b>, so “I turned on the firewall” fails.', 'do2'),
    )}`,
  },

  /* 9. Attacker's 4-step playbook vs 4 defences */
  {
    t: 'The 4-step attack — and where each defence stops it',
    body: `${svgAttackVsDefence()}
    <p style="margin:0;font-size:21px;text-align:center;color:#404040"><b>Defence in depth:</b> stop scanners at the network boundary, block login with auth, limit damage with least privilege, recover with tested backups.</p>`,
  },

  /* 10. Live replay 1/2: 3 commands wipe an open DB */
  {
    t: 'Safe local replay (1/2): 3 commands wipe an open DB',
    body: `<p style="margin:0;font-size:20px">Victim MongoDB with <b>no password</b>, safely bound only to ${c('127.0.0.1:47018')}, holding two records in ${c('shop')}:</p>
    ${term(`$ docker run --rm --network host mongo:8.0 mongosh --quiet \\
  "mongodb://127.0.0.1:47018" \\
  --eval 'db.adminCommand({ listDatabases: 1 }).databases.map(d => d.name)'
[ 'admin', 'config', 'local', 'shop' ]
$ docker run --rm --network host mongo:8.0 mongosh --quiet \\
  "mongodb://127.0.0.1:47018/shop" \\
  --eval 'db.khach.find({}, {_id: 0}).toArray()'
[ { ten: 'A', sdt: '0901' }, { ten: 'B', sdt: '0902' } ]
$ docker run --rm --network host mongo:8.0 mongosh --quiet \\
  "mongodb://127.0.0.1:47018" --eval 'db.getSiblingDB("shop").dropDatabase();
  db.getSiblingDB("READ_ME").note.insertOne({
    msg: "Du lieu cua ban da bi sao chep. Gui 0.2 BTC de lay lai." });
  db.adminCommand({ listDatabases: 1 }).databases.map(d => d.name)'
[ 'READ_ME', 'admin', 'config', 'local' ]`, { sm: true, hl: [4, 8, 14], title: 'terminal · safe local replay · 127.0.0.1:47018 (no auth)' })}
    ${box('That is the whole "attack"', '<b>Three commands, zero exploits, no password.</b> That is all the 2017 scripts ran across 29,000+ exposed servers.', 'do2')}`,
  },

  /* 11. Live replay 2/2: auth stops it cold + Wrong vs Right */
  {
    t: 'Safe local replay (2/2): authentication stops it cold',
    body: `<p style="margin:0;font-size:20px">Same image (${c('mongo:8.0')}) on ${c('127.0.0.1:47019')}, started with ${c('MONGO_INITDB_ROOT_USERNAME')} (turns authentication ON):</p>
    ${term(`$ docker run --rm --network host mongo:8.0 mongosh --quiet \\
  "mongodb://127.0.0.1:47019" \\
  --eval 'db.adminCommand({ listDatabases: 1 })' 2>&1 | head -3
MongoServerError: Command listDatabases requires authentication

$ docker run --rm --network host mongo:8.0 mongosh --quiet \\
  "mongodb://quantri:MatKhauDai-2026@127.0.0.1:47019/?authSource=admin" \\
  --eval 'db.adminCommand({ listDatabases: 1 }).databases.map(d => d.name)'
[ 'admin', 'config', 'local' ]`, { sm: true, hl: [4, 9], title: 'terminal · MongoDB 8.0 with auth ON · 127.0.0.1:47019' })}
    ${vsd(
      `<p style="font-size:19px;margin:0">${c('docker run -p 27017:27017 mongo:8.0')}<br>No bind IP + no root user → public on <b>0.0.0.0</b>, anyone can drop data.</p>`,
      `<p style="font-size:19px;margin:0">${c('-p 127.0.0.1:47017:27017')} + ${c('MONGO_INITDB_ROOT_USERNAME')}<br>Loopback only + authentication enforced on every command.</p>`,
      '✗ Open to the internet',
      '✓ Safe pattern from Lab 1',
    )}`,
  },

  /* 12. Four security rules + CVE-2025-14847 */
  {
    t: 'Four security rules from Lab 1 — and CVE-2025-14847',
    giua: true,
    body: `${icards([
      [icoLock('#336791'), '1. Bind only 127.0.0.1', 'Use <span style="white-space:nowrap">' + c('-p 127.0.0.1:47017:27017') + '</span>. Never run <span style="white-space:nowrap">' + c('-p 27017:27017') + '</span> on a server.'],
      [icoKey('#e08a1e'), '2. Auth ON + least privilege', 'Strong password if reachable beyond your laptop; one least-privilege user per app (Ch 9).'],
      [icoPatch('#c0392b'), '3. Keep the server patched', 'An open port plus an old version is an invitation. Our lab image is <b>8.0.38</b>.'],
      [icoBackup('#2f7d4f'), '4. Back up &amp; test restores', '2017 victims with tested backups simply restored and moved on (Ch 10).'],
    ], 2, { fs: 19 })}
    ${svgPatchStrip()}
    ${box('Recent proof — CVE-2025-14847 (December 2025)', 'Allowed an <b>unauthenticated</b> client to read uninitialised server heap memory via zlib-compressed messages. Fixed in <b>MongoDB 8.0.17</b> — our lab image runs <b>8.0.38</b>.', 'do2')}`,
  },

  /* 13. Trap: "it is only a test server" */
  {
    t: 'Trap: “It is only a test server”',
    giua: true,
    body: `${svgStagingTrap()}
    ${vsd(
      `<ul style="font-size:20px;margin:0;padding-left:24px"><li>Copied real customer records to a staging or demo VPS to debug quickly</li><li>Left port ${c('27017')} open with no password “just for a few days”</li><li>Assumed attackers ignore non-production machines</li></ul>`,
      `<ul style="font-size:20px;margin:0;padding-left:24px"><li>Give <b>any copy of real data</b> the exact same protection as production (private bind, auth, patches)</li><li>Or populate staging and demo servers with <b>fake synthetic data</b></li><li>Clean up temporary containers immediately</li></ul>`,
      '✗ “It is just staging / demo”',
      '✓ Protect real data everywhere',
    )}
    ${box('What happened in 2017', 'Many 2017 victims were <b>staging or demo machines</b> holding copies of real customer data. Automated scanners do not ask which server is “important”.', 'do2')}`,
  },

  /* 14. How this course connects to others */
  {
    t: 'How this course connects to the other courses',
    body: `${svgCourseMap()}
    ${box('Read alongside Lesson 0.1', '<b>PostgreSQL 17.3</b> models the exact same orders in MongoDB vs JSONB and measures both; <b>Spring Boot 20.1</b> covers the Java side you will revisit in Chapter 8.', 'lam')}`,
  },

  /* 15. Two study paths & sustainable rhythm */
  {
    t: 'Two study paths — and a rhythm that lasts',
    body: `${two(
      box('Minimum path · ~3 weeks (1 h / day)', '<b>Section 0 → Chapters 1–5 → Lessons 9.1–9.3</b><br>Enough to use MongoDB properly in a student project or internship.', 'lam'),
      box('Full path · ~8–10 weeks', '<b>Section 0 → Chapters 1–10 + Final Project</b><br>Clusters &amp; replica sets, Node/Spring integration, ops, and a CV-ready project.', 'xanh'),
    )}
    ${svgSessionBar()}
    ${box('Keep an error notebook', 'Log <b>every error message you hit and how you fixed it</b>. By Chapter 6 that notebook becomes your single most valuable study document.', '')}`,
  },

  /* 16. Course project — choose your topic now */
  {
    t: 'The course project — choose your topic today',
    body: `${svgMilestones()}
    <p style="margin:0;font-size:20px">Build one real app’s data layer chapter by chapter, then defend before an <b>AI committee (10-point rubric)</b>:</p>
    ${icards([
      [icoTag('#e08a1e'), 'Fashion shop', 'Products with size &amp; colour variants.'],
      [icoPulse('#2f7d4f'), 'Sensor monitoring', 'Time-series readings &amp; alerts.'],
      [icoFile('#336791'), 'Multi-type blog / CMS', 'Mixed article, video &amp; gallery docs.'],
      [icoTicket('#b85a2b'), 'Event ticketing', 'Seat selection under concurrency.'],
      [icoClock('#336791'), 'Learning activity log', 'Student events &amp; progress history.'],
      [icoSpark('#2f7d4f'), 'Propose your own', 'AI checks scope (not too small or big).'],
    ], 3, { fs: 18 })}`,
  },

  /* 17. Key terms */
  {
    t: 'Key terms to remember',
    giua: true,
    body: `${bang(
      ['Term', 'Meaning'],
      [
        ['Authentication', 'Proving who you are (username + password, certificate) before the server lets you run commands.'],
        [c('bindIp'), `Which network addresses ${c('mongod')} listens on; default ${c('localhost')} since MongoDB 3.6.`],
        ['Port publishing', `Docker’s ${c('-p host:container')}; without a host address it listens on <b>all</b> host interfaces.`],
        ['Shodan', 'A search engine that scans the internet for open services — an attacker’s first step.'],
        ['Ransom note', 'A message left after data is copied or deleted, demanding payment.'],
        ['CVE', 'A public identifier for a known vulnerability, e.g. <b>CVE-2025-14847</b>.'],
      ],
      { crit: true, co: 20 },
    )}
    ${two(
      box('Controls you configure (Lab 1+)', `<b>Authentication</b> + ${c('bindIp')} + safe <b>port publishing</b> (${c('127.0.0.1')}) keep your database off the public internet.`, 'xanh'),
      box('Threats &amp; tracking', '<b>Shodan</b> finds exposed ports in minutes; attackers leave a <b>ransom note</b>; a <b>CVE</b> tracks flaws that patching closes.', 'do2'),
    )}`,
  },

  /* 18. Interview corner */
  {
    t: 'What an interviewer will ask',
    giua: true,
    body: `${icards([
      [icoMic('#336791'), '“How do you secure a MongoDB server?”', 'Do not expose it (private interface, firewall, VPC), turn auth ON, one least-privilege user per app, TLS, patched version, tested backups. Cite <b>Jan 2017</b> as the reason.'],
      [icoShield('#c0392b'), '“MongoDB runs in Docker on a VPS. Is it safe if ufw blocks 27017?”', '<b>Not necessarily:</b> Docker-published ports bypass ' + c('ufw') + ' rules on Linux. Always publish on ' + c('127.0.0.1') + ' or a private network only.'],
      [icoBackup('#2f7d4f'), '“A ransom note appeared in your database. What do you do?”', '<b>Do not pay</b> (notes overwrite each other; data is usually gone). Cut network access, preserve logs, restore from backup, rotate all credentials, write a postmortem.'],
    ], 1, { fs: 20 })}`,
  },

  /* 19. Practice (20 minutes) */
  {
    t: 'Practice (20 minutes): lock in your plan',
    to: true,
    giua: true,
    body: `${steps([
      'Do the <b>10-minute self-check</b> honestly. For every “not yet”, open the linked course and schedule its first lesson.',
      'Choose the <b>minimum</b> (~3 weeks) or <b>full</b> (~8–10 weeks) path and write your weekly schedule (days + time).',
      'Write from memory the <b>four security rules</b> from Lab 1 — then compare against the slide.',
      'Pick and register your <b>course project topic</b> (one of the five domains or propose your own).',
    ])}
    ${box('Done when', 'You have a written schedule, a registered <b>project topic</b>, and can recite why <span style="white-space:nowrap">' + c('-p 27017:27017') + '</span> on a server is dangerous.', 'xanh')}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
      <li>Why can ${c('docker run -p 27017:27017')} expose MongoDB even when Linux ${c('ufw')} blocks port 27017?</li>
      <li>In January 2017, why did victims who paid bitcoin still fail to recover their data?</li>
      <li>What happens when an unauthenticated client runs ${c('listDatabases')} against a container started with ${c('MONGO_INITDB_ROOT_USERNAME')}?</li>
    </ol>
    ${box('Answers', '1) Omitting a host IP binds every interface (0.0.0.0), and Docker’s firewall rules run before ufw. 2) Competing groups overwrote each other’s ransom notes after wiping the data. 3) The server rejects it with <b>MongoServerError: Command listDatabases requires authentication</b>.', 'xanh')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary &amp; next step',
    giua: true,
    body: `${icards([
      [icoCheck('#336791'), 'Prerequisites', 'Terminal, Docker basics, and readable <b>JS/JSON</b> (SQL helps, optional).'],
      [icoTarget('#2f7d4f'), 'After this course', 'Design, tune, secure, replicate, back up — plus <b>Node.js &amp; Spring</b>.'],
      [icoShield('#c0392b'), 'Jan 2017 lesson', '<b>52,000+</b> open, <b>29,000+</b> wiped, 0% back — open port + no auth.'],
      [icoLock('#336791'), 'Stop it cold', '<b>3 commands</b> wipe an open DB; <b>auth + 127.0.0.1</b> &amp; patching (<b>CVE-2025-14847</b>).'],
      [icoClock('#e08a1e'), 'Study rhythm', 'Study <b>60–90 min</b>/session, retype every command, keep an <b>error notebook</b>.'],
      [icoSpark('#2f7d4f'), 'Course project', 'Pick your topic today — build &amp; defend its data layer chapter by chapter.'],
    ], 3, { fs: 19 })}
    ${two(
      box('Sources', 'KrebsOnSecurity (01/2017) · MongoDB IP Binding Docs · NVD CVE-2025-14847 · Docker &amp; ufw Docs.', 'lam'),
      box('Next step → Lab 1', 'Register your <b>course project topic</b> below, then start Lab 1 with <span style="white-space:nowrap">' + c('-p 127.0.0.1:47017:27017') + '</span> + auth ON.', 'xanh'),
    )}`,
  },
]);
