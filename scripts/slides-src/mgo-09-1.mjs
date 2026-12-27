/**
 * mgo-09-1 — MongoDB · Chapter 9 · Lesson 9.1 "Real incidents: the 2017 ransom wave and CVE-2025-14847" (slide EN).
 * Source: ngu-canh/bai-web.html. Every command & output is taken verbatim from the real MongoDB 8.0.38 lab runs.
 */
import { lamDeck, sql, yml, js, term, bang, two, cot, box, steps, icards, iconSvg, layers, flow, kw, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-09-1',
  code: 'MGO 9.1',
  title: 'Real incidents: the 2017 ransom wave and CVE-2025-14847',
  sub: 'bindIp · Docker port publishing · MongoBleed · automated security self-check',
};

/* Everyday picture: a house with three defenses (2017 vs 2025 vs safe). */
const houseSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>

  <!-- Panel 1: 2017 -->
  <rect x="0" y="4" width="350" height="270" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="175" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">2017: Main Road, Unlocked</text>
  <polygon points="105,90 175,52 245,90" fill="#e3a59c" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="120" y="90" width="110" height="72" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="158" y="116" width="34" height="46" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="4 3"/>
  <line x1="62" y1="140" x2="150" y2="140" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arR)"/>
  <text x="58" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">open</text>
  <rect x="20" y="174" width="310" height="30" rx="6" fill="#c0392b"/>
  <text x="175" y="195" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Main road: bindIp = * / public -p</text>
  <text x="175" y="230" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">auth: disabled (no lock)</text>
  <text x="175" y="256" text-anchor="middle" font-size="16" fill="#555">3 normal commands wipe the server</text>

  <!-- Panel 2: 2025 -->
  <rect x="380" y="4" width="350" height="270" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2025: Locked, Cracked Wall</text>
  <polygon points="485,90 555,52 625,90" fill="#f3cfa8" stroke="#b85a2b" stroke-width="2.5"/>
  <rect x="500" y="90" width="110" height="72" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/>
  <rect x="538" y="116" width="34" height="46" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="555" cy="140" r="6" fill="#2f7d4f"/>
  <path d="M610,102 L594,116 L606,127 L590,144" fill="none" stroke="#c0392b" stroke-width="3.5" stroke-linecap="round"/>
  <line x1="688" y1="126" x2="618" y2="126" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arR)"/>
  <text x="665" y="110" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">CVE</text>
  <rect x="400" y="174" width="310" height="30" rx="6" fill="#b85a2b"/>
  <text x="555" y="195" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Main road: bindIp = * / public -p</text>
  <text x="555" y="230" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">auth: enabled, wall cracked</text>
  <text x="555" y="256" text-anchor="middle" font-size="16" fill="#555">Heap memory leaked before login</text>

  <!-- Panel 3: Safe -->
  <rect x="760" y="4" width="350" height="270" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="935" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Safe: Private Lane + Locked</text>
  <polygon points="885,90 955,52 1025,90" fill="#b9e2c9" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="900" y="90" width="110" height="72" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="938" y="116" width="34" height="46" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="955" cy="140" r="6" fill="#2f7d4f"/>
  <line x1="852" y1="82" x2="852" y2="164" stroke="#2f7d4f" stroke-width="5" stroke-linecap="round"/>
  <line x1="786" y1="126" x2="840" y2="126" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 4"/>
  <path d="M806,102 L820,116 M820,102 L806,116" stroke="#c0392b" stroke-width="3.5" stroke-linecap="round"/>
  <rect x="780" y="174" width="310" height="30" rx="6" fill="#2f7d4f"/>
  <text x="935" y="195" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Private lane: 127.0.0.1 / private net</text>
  <text x="935" y="230" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">auth: on + patched version</text>
  <text x="935" y="256" text-anchor="middle" font-size="16" fill="#555">Protects against 2017 &amp; 2025</text>
</svg>`;

/* Packet path diagram: why Docker bypasses ufw / firewalld. */
const fwBypassSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="fwR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="fwG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#888"/>
    </marker>
  </defs>

  <rect x="6" y="42" width="184" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="98" y="86" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Internet</text>
  <text x="98" y="116" text-anchor="middle" font-size="17" fill="#555">TCP :27017</text>

  <line x1="190" y1="95" x2="250" y2="95" stroke="#c0392b" stroke-width="3.5" marker-end="url(#fwR)"/>

  <rect x="256" y="34" width="298" height="122" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="405" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Docker NAT Rules</text>
  <text x="405" y="104" text-anchor="middle" font-size="17" fill="#404040">PREROUTING / DNAT runs</text>
  <text x="405" y="130" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">BEFORE ufw rules!</text>

  <line x1="554" y1="95" x2="646" y2="95" stroke="#c0392b" stroke-width="4" marker-end="url(#fwR)"/>
  <text x="600" y="80" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">FORWARD</text>

  <rect x="652" y="42" width="222" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="763" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">mongod container</text>
  <text x="763" y="112" text-anchor="middle" font-size="17" fill="#555">bindIp: * (:27017)</text>
  <text x="763" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">EXPOSED!</text>

  <line x1="405" y1="156" x2="405" y2="196" stroke="#888" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#fwG)"/>
  <text x="435" y="182" font-size="16" font-weight="700" fill="#888">never reached</text>

  <rect x="256" y="202" width="298" height="68" rx="10" fill="#f5f5f5" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="405" y="230" text-anchor="middle" font-size="18" font-weight="700" fill="#666">ufw deny 27017</text>
  <text x="405" y="254" text-anchor="middle" font-size="16" fill="#888">bypassed by -p 27017:27017</text>

  <rect x="900" y="34" width="204" height="236" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1002" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">firewalld?</text>
  <text x="1002" y="112" text-anchor="middle" font-size="17" fill="#404040">Docker creates a</text>
  <text x="1002" y="140" text-anchor="middle" font-size="18" font-weight="800" fill="#336791" font-family="Menlo,monospace">docker</text>
  <text x="1002" y="168" text-anchor="middle" font-size="17" fill="#404040">zone with target</text>
  <rect x="942" y="184" width="120" height="36" rx="8" fill="#c0392b"/>
  <text x="1002" y="208" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">ACCEPT</text>
  <text x="1002" y="250" text-anchor="middle" font-size="16" fill="#555">Same surprise!</text>
</svg>`;

/* CVE-2025-14847 (MongoBleed): mismatched zlib length -> uninitialized heap leak. */
const mongoBleedSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="mbR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>

  <!-- Client -->
  <rect x="6" y="16" width="276" height="216" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="144" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Unauthenticated Client</text>
  <text x="144" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">BEFORE login!</text>
  <rect x="22" y="88" width="244" height="128" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="144" y="116" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">zlib compressed header</text>
  <text x="144" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Claims: 10 pages</text>
  <text x="144" y="176" text-anchor="middle" font-size="16" fill="#555">Actual body: 1 page</text>
  <text x="144" y="202" text-anchor="middle" font-size="16" fill="#777">(mismatched length)</text>

  <line x1="282" y1="124" x2="338" y2="124" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mbR)"/>

  <!-- Server heap -->
  <rect x="344" y="12" width="422" height="224" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">mongod Server Heap Buffer</text>
  <text x="555" y="70" text-anchor="middle" font-size="16" fill="#555">Server trusts the length &amp; allocates 10 pages</text>

  <rect x="366" y="88" width="76" height="62" rx="6" fill="#2f7d4f"/>
  <text x="404" y="116" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">1 pg</text>
  <text x="404" y="138" text-anchor="middle" font-size="16" fill="#e6f5ec">reply</text>

  <rect x="448" y="88" width="296" height="62" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="596" y="116" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">9 pages: UNINITIALIZED HEAP</text>
  <text x="596" y="140" text-anchor="middle" font-size="16" fill="#a52a1d">never filled in for this reply!</text>

  <text x="555" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">May contain leftovers of other connections:</text>
  <text x="555" y="210" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">queries  ·  documents  ·  credentials</text>

  <line x1="766" y1="124" x2="822" y2="124" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mbR)"/>

  <!-- Leak -->
  <rect x="828" y="16" width="276" height="216" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="966" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Server Reply</text>
  <text x="966" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Returns all 10 pages</text>
  <text x="966" y="122" text-anchor="middle" font-size="17" fill="#404040">• Password check never ran</text>
  <text x="966" y="152" text-anchor="middle" font-size="17" fill="#404040">• Network, low complexity</text>
  <text x="966" y="182" text-anchor="middle" font-size="17" fill="#404040">• High confidentiality loss</text>
  <text x="966" y="212" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">CVSS 3.1: 7.5 · 4.0: 8.7</text>

  <text x="555" y="266" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Envelope analogy: claim "10 pages" with 1 page inside — clerk pads 9 stray notes from others.</text>
</svg>`;

/* 10-day timeline from CVE-2025-14847 disclosure to CISA KEV active exploitation. */
const cveTimelineSvg = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <line x1="160" y1="54" x2="950" y2="54" stroke="#c0392b" stroke-width="5"/>
  <circle cx="210" cy="54" r="13" fill="#fff" stroke="#336791" stroke-width="5"/>
  <text x="210" y="28" text-anchor="middle" font-size="20" font-weight="800" fill="#336791">19 Dec 2025</text>
  <text x="210" y="92" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">CVE-2025-14847 published</text>
  <text x="210" y="116" text-anchor="middle" font-size="16" fill="#555">NVD + Jira SERVER-115508</text>

  <rect x="425" y="34" width="260" height="40" rx="20" fill="#c0392b"/>
  <text x="555" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">10 days (over holidays)</text>

  <circle cx="900" cy="54" r="13" fill="#fff" stroke="#c0392b" stroke-width="5"/>
  <text x="900" y="28" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">29 Dec 2025</text>
  <text x="900" y="92" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Added to CISA KEV catalog</text>
  <text x="900" y="116" text-anchor="middle" font-size="16" fill="#c0392b">"exploitation: active, automatable: yes"</text>
</svg>`;

/* Thin-stroke single-accent SVG icons for icards. */
const icoGlobe = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', '#336791');
const icoTrash = iconSvg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', '#c0392b');
const icoCoin  = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M9 9h4.5a2 2 0 0 1 0 4H9m0-4v6m0-2h5a2 2 0 0 1 0 4H9"/>', '#b85a2b');
const icoShield = iconSvg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/>', '#2f7d4f');
const icoBell  = iconSvg('<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10 20a2 2 0 0 0 4 0"/>', '#336791');
const icoTag   = iconSvg('<path d="M20 12l-8 8-9-9V3h8l9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>', '#e08a1e');
const icoCheck = iconSvg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>', '#b85a2b');
const icoLock  = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#c0392b');
const icoWall  = iconSvg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M3 15h18M9 5v5M15 10v5M9 15v4"/>', '#b85a2b');
const icoList  = iconSvg('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', '#336791');
const icoGear  = iconSvg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 9 — Security', bai: '9.1' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Real incidents: the 2017<br>ransom wave &amp; CVE-2025-14847',
    sub: 'Answer two questions with commands, not hope:<br>who can reach my database, and what version is it running?',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>Check <b>bindIp</b> and Docker <b>-p</b> with real commands, not guesswork</li>
<li>Why <b>ufw</b> and <b>firewalld</b> do not stop a public Docker port</li>
<li>Two real incidents: <b>2017 ransom wave</b> vs <b>CVE-2025-14847</b></li>
<li>Verify versions, drop <b>zlib</b> meanwhile, and harden <code class="i">mongod</code></li>
<li>Automate audits (<code class="i">tu-kiem.js</code>) and handle a staging wipe</li>
</ul>
${box('The core question', 'Most MongoDB disasters need no clever exploit. Answer with commands, not hope: <b>who can reach my database, and what version is it running?</b> (Lesson 0.9 replayed 2017 on port 47018.)', 'lam')}`,
  },

  /* 3. Everyday picture (SVG #1) */
  {
    t: 'Everyday picture: a house with three defenses',
    body: `
${houseSvg()}
<p style="font-size:22px;margin:0">Your data is a house. <b>bindIp</b> picks which street the front door faces, <b>authentication</b> is the lock on that door, and a pre-auth bug like <b>CVE-2025-14847</b> is a crack in the wall next to the door.</p>
${two(
  box('Why the street comes first', 'A lock does not help if strangers can walk right up to a cracked wall. Keeping the door off the main road protects you from <b>both</b> 2017 and 2025.', 'xanh'),
  box('Two failure modes', '<b>2017</b>: door on main road, unlocked. <b>2025</b>: door on main road, locked — but wall cracked.', 'do2'),
)}`,
  },

  /* 4. Defense in depth layers (SVG #2) */
  {
    t: 'Defense in depth: four layers around your data',
    body: `
${layers([
  { t: '1. Host & Docker network', s: '-p 127.0.0.1:… or private net', mau: '#2f7d4f', ben: 'Blocks scans & pre-auth bugs' },
  { t: '2. mongod listener', s: 'bindIp & compressors', mau: '#336791', ben: 'Controls interface & zlib surface' },
  { t: '3. Patched binary', s: 'db.version() >= fixed release', mau: '#b85a2b', ben: 'Closes CVE-2025-14847 before login' },
  { t: '4. Authentication', s: 'security.authorization: enabled', mau: '#e08a1e', ben: 'Blocks listDatabases & drop (9.2)' },
], { bh: 68, gap: 26, fs: 21, mui: ['packet reaches host', 'zlib header parsed (pre-auth)', 'connection enters login'] })}
${box('Never trust a single layer', 'When Layer 4 (auth) failed in 2017 or Layer 3 (binary) failed in 2025, servers with <b>Layer 1 closed</b> stayed untouched.', 'xanh')}`,
  },

  /* 5. Layer 1: bindIp */
  {
    t: 'Layer 1: where mongod listens (bindIp)',
    body: `
${term(`$ ss -ltn | grep -E 'State|:4701[0-9]'
State  Recv-Q Send-Q              Local Address:Port  Peer Address:Port
LISTEN 0      4096                    127.0.0.1:47017      0.0.0.0:*`, { sm: true, title: 'host terminal — listening sockets', hl: [3] })}
${term(`ctshop> db.adminCommand({ getCmdLineOpts: 1 }).parsed.net
{ bindIp: '*' }
$ docker exec mgo-mac-dinh mongosh --quiet --eval \\
  'db.adminCommand({ getCmdLineOpts: 1 }).argv'
[ 'mongod', '--bind_ip_all' ]`, { sm: true, title: 'inside container — official mongo image', hl: [2, 5] })}
${two(
  box('Inside the official Docker image', 'The official <code class="i">mongo</code> image runs <code class="i" style="white-space:nowrap">mongod --bind_ip_all</code> with zero flags — so protection moves completely to <b>what Docker publishes</b>.', ''),
  box('Outside Docker (VM / bare metal)', '<code class="i">mongod</code> has defaulted to <code class="i">localhost</code> since <b>3.6</b>. The 2017 victims mostly ran older versions or widened <code class="i">bindIp</code> themselves.', 'lam'),
)}`,
  },

  /* 6. Layer 2: Docker port publishing */
  {
    t: 'Layer 2: what Docker publishes (-p)',
    body: `
${term(`$ docker inspect mgo-lab --format '{{json .HostConfig.PortBindings}}'
{"27017/tcp":[{"HostIp":"127.0.0.1","HostPort":"47017"}]}

$ docker inspect mgo-mo-cong --format "{{json .HostConfig.PortBindings}}"
{"27017/tcp":[{"HostIp":"","HostPort":"47022"}]}`, { sm: true, title: 'docker inspect — PortBindings (mgo-mo-cong created, never started)', hl: [2, 5] })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Short form:</b> ${c('-p 47022:27017')}</p>
<p style="font-size:19px;margin:6px 0 0">${c('HostIp: ""')} means <b>every interface</b>: Wi-Fi, LAN, and any public IP on the machine.</p>`,
  `<p style="font-size:20px;margin:0"><b>Loopback only:</b> ${c('-p 127.0.0.1:47017:27017')}</p>
<p style="font-size:19px;margin:6px 0 0">Or better in production: put app &amp; DB on a <b>private Docker network</b> and publish <b>no port</b> at all.</p>`,
  '✗ Exposes every interface', '✓ Localhost or private network',
)}
${box('Verify, never assume', 'Always check with <code class="i">ss -ltn</code> and <code class="i">docker inspect</code> — the short <code class="i">-p</code> syntax copied from tutorials is the #1 way dev/staging databases end up public.', 'lam')}`,
  },

  /* 7. Firewall trap (SVG #3) */
  {
    t: 'Trap: "but I have ufw / firewalld!"',
    body: `
${fwBypassSvg()}
${two(
  box('What Docker Docs warn', 'Docker and <b>ufw</b> use firewall rules in ways that make them <b>incompatible</b>: published-port traffic is diverted <i>before</i> it reaches ufw. On <b>firewalld</b>, Docker adds a <code class="i">docker</code> zone with target <code class="i">ACCEPT</code>.', 'do2'),
  box('The reliable fix', '<code class="i" style="white-space:nowrap">ufw deny 27017</code> on an Ubuntu VPS does <b>not</b> stop <code class="i" style="white-space:nowrap">-p 27017:27017</code>. Never publish a DB port publicly — bind to <code class="i">127.0.0.1</code> or use a private Docker network.', 'xanh'),
)}`,
  },

  /* 8. Incident 1: 2017 ransom wave (SVG #4) */
  {
    t: 'Incident 1: the 2017 ransom wave in four steps',
    body: `
${flow([
  { t: '1 · Scan', s: 'Shodan / masscan :27017', mau: '#336791' },
  { t: '2 · Look', s: 'listDatabases, find', mau: '#e08a1e' },
  { t: '3 · Wipe', s: 'dropDatabase + note', mau: '#c0392b' },
  { t: '4 · Extort', s: '"send 0.2 BTC"', mau: '#b85a2b' },
], { h: 138, fs: 21 })}
${icards([
  [icoGlobe, '&gt; 52,000 exposed', 'Counted on Shodan by KrebsOnSecurity. No exploit: the handshake itself announces MongoDB + version.'],
  [icoTrash, '≥ 29,000 wiped', 'Attackers often ran <b>dropDatabase</b> without copying data first — competing gangs overwrote each other’s notes.'],
  [icoCoin, '0 recovered by paying', 'Victims who sent 0.2 BTC got nothing back. <b>No published port</b> stops Step 1; <b>auth</b> stops Step 2.'],
], 3, { fs: 18 })}
${box('Root cause: configuration, not a bug', 'Three ordinary commands were enough because authorization was disabled and port 27017 was reachable from the internet. Lesson 0.9 replayed all four steps locally.', 'lam')}`,
  },

  /* 9. Incident 2: CVE-2025-14847 MongoBleed (SVG #5) */
  {
    t: 'Incident 2: CVE-2025-14847 ("MongoBleed")',
    body: `
${mongoBleedSvg()}
${two(
  box('Why the lock is not enough', 'NVD: <i>“Mismatched length fields in Zlib compressed protocol headers may allow a read of uninitialized heap memory by an <b>unauthenticated</b> client.”</i> The password check never runs.', 'do2'),
  box('Key facts', 'Disclosed <b>19 Dec 2025</b> · MongoDB Jira <b style="white-space:nowrap">SERVER-115508</b> · CVSS 3.1: <b>7.5 High</b> · CVSS 4.0: <b>8.7</b>. This course focuses on detection and defense, not exploitation.', 'lam'),
)}`,
  },

  /* 10. Timeline & fixed versions (SVG #6 + table) */
  {
    t: 'CVE-2025-14847: timeline & fixed versions',
    body: `
${cveTimelineSvg()}
${bang(['Branch', 'Fixed in', 'Support status', 'Required action'], [
  ['8.2 · 8.0', '<b>8.2.3</b> · <b>8.0.17</b>', 'Supported', 'Upgrade (course lab runs <b>8.0.38</b> ✓)'],
  ['7.0 · 6.0', '<b>7.0.28</b> · <b>6.0.27</b>', 'Supported', 'Upgrade immediately'],
  ['5.0 · 4.4', '<b>5.0.32</b> · <b>4.4.30</b>', 'Supported', 'Upgrade immediately'],
  ['4.2 · 4.0 · 3.6', '<span class="do">No fix</span>', 'End-of-life (EOL)', 'Upgrade to a supported branch'],
], { co: 19, crit: true, hl: [3] })}
${box('What is CISA KEV?', 'The US <b>Known Exploited Vulnerabilities</b> catalog lists flaws confirmed exploited in the wild — a clear <b style="white-space:nowrap">“patch now”</b> signal for engineering teams.', 'lam')}`,
  },

  /* 11. Side-by-side comparison */
  {
    t: '2017 ransom wave vs CVE-2025-14847',
    giua: true,
    body: `
${bang(['Dimension', '2017 Ransom Wave', 'CVE-2025-14847 ("MongoBleed")'], [
  ['Root cause', 'Misconfiguration (no auth + open port)', 'Software bug (zlib header length mismatch)'],
  ['Auth required?', 'None — authorization was disabled', 'None — <b>pre-authentication</b>'],
  ['Impact', 'Data wiped + ransom note (≥ 29,000 servers)', 'Uninitialized heap memory leaked'],
  ['Password stops it?', '<span class="xanh">Yes</span> — blocks Step 2 (list/drop)', '<span class="do">No</span> — bug triggers before login'],
  ['Private network stops it?', '<span class="xanh">Yes</span> — Step 1 finds nothing', '<span class="xanh">Yes</span> — untrusted clients cannot reach port'],
], { co: 20, crit: true, hl: [4] })}
${box('The shared lesson', 'Strong passwords are required, never sufficient. <b>Keeping port 27017 off the public internet</b> protects you against both today’s misconfigurations and tomorrow’s pre-auth bugs.', 'xanh')}`,
  },

  /* 12. Checking version & interim zlib mitigation */
  {
    t: 'Check your version & drop zlib as interim mitigation',
    body: `
${term(`ctshop> db.version()
8.0.38
ctshop> db.runCommand({ hello: 1, compression: ['zlib', 'snappy', 'zstd'] }).compression
[ 'zlib', 'snappy', 'zstd' ]`, { sm: true, title: 'mgo-lab — patched (8.0.38), default compressors include zlib', hl: [2, 4] })}
${term(`$ docker exec mgo-nen mongosh --quiet --eval '
  print("chi xin zlib  =>", JSON.stringify(
    db.runCommand({ hello: 1, compression: ["zlib"] }).compression ?? "khong nen"));
  print("zlib hoac zstd =>", JSON.stringify(
    db.runCommand({ hello: 1, compression: ["zlib", "zstd"] }).compression))'
chi xin zlib  => "khong nen"
zlib hoac zstd => ["zstd"]`, { sm: true, title: 'mgo-nen — started with --networkMessageCompressors snappy,zstd', hl: [6, 7] })}
${two(
  box('Interim mitigation (vendor guidance)', 'Removing <code class="i">zlib</code> with <code class="i" style="white-space:nowrap">--networkMessageCompressors snappy,zstd</code> protects servers that cannot upgrade immediately.', ''),
  box('Permanent fix', '<b>Upgrade</b> to a patched release — and keep port 27017 off public networks to blunt the <i>next</i> pre-auth bug.', 'xanh'),
)}`,
  },

  /* 13. Automated self-check script */
  {
    t: 'Automate the check: _demo/tu-kiem.js',
    body: `
<p style="font-size:21px;margin:0">${c('_demo/tu-kiem.js')} is read-only (${c('getCmdLineOpts')}, ${c('db.version()')}), needs only the ${c('clusterMonitor')} role, and checks <b>six controls</b>:</p>
${term(`$ docker exec mgo-lab mongosh --quiet /demo/tu-kiem.js
LỖI  bindIp                     *  ⇒ nghe mọi giao diện, chỉ an toàn nếu tầng ngoài chặn
LỖI  security.authorization     disabled
OK   CVE-2025-14847             bản 8.0.38, vá từ 8.0.17
LỖI  net.compression            snappy,zstd,zlib (mặc định)
LỖI  javascriptEnabled          true (mặc định)
LỖI  net.tls.mode               disabled`, { sm: true, title: 'mgo-lab — 5/6 fail (sandbox reachable only on 127.0.0.1)', hl: [4] })}
${term(`$ docker exec mgo-cu mongosh --quiet /demo/tu-kiem.js | grep CVE
LỖI  CVE-2025-14847             bản 8.0.16, vá từ 8.0.17`, { sm: true, title: 'mgo-cu — old mongo:8.0.16 image caught immediately', hl: [2] })}
${box('Why automate?', 'With 50 servers, this is the difference between <i>“I think we’re patched”</i> and a verified list you can attach to a ticket.', 'lam')}`,
  },

  /* 14. Hardening mgo-cung */
  {
    t: 'Hardening with flags: mgo-cung passes 5 of 6',
    body: `
${sql(`# mgo-cung: same mongo:8.0 image, four hardening flags (user setup in Lesson 9.2)
docker run -d --name mgo-cung --network none mongo:8.0 \\
  mongod --auth --bind_ip 127.0.0.1 \\
    --networkMessageCompressors snappy,zstd --noscripting`, { lang: 'bash', sm: true, hl: [3, 4] })}
${term(`$ docker exec mgo-cung mongosh --quiet -u giamsat -p 'Giam-Sat-2026-dai' \\
  --authenticationDatabase admin /demo/tu-kiem.js
OK   bindIp                     127.0.0.1
OK   security.authorization     enabled
OK   CVE-2025-14847             bản 8.0.38, vá từ 8.0.17
OK   net.compression            snappy,zstd
OK   javascriptEnabled          false
LỖI  net.tls.mode               disabled`, { sm: true, title: 'mgo-cung — 5/6 OK (TLS is covered in Lesson 9.4)', hl: [3, 4, 5, 6, 7] })}
${box('One flag, one OK line', 'Notice how each startup flag flips exactly one check from <b>LỖI</b> to <b>OK</b> — making config reviews fast and repeatable.', 'xanh')}`,
  },

  /* 15. /etc/mongod.conf on VM / bare metal */
  {
    t: 'Same hardening in /etc/mongod.conf (VM / bare metal)',
    body: `
${two(
  cot(
    yml(`# /etc/mongod.conf (VM / bare metal)
net:
  port: 27017
  bindIp: 127.0.0.1,10.0.1.15
  compression:
    compressors: snappy,zstd
security:
  authorization: enabled
  javascriptEnabled: false`, { sm: true, hl: [4, 6, 8, 9] }),
    box('Verify after editing', 'Restart <code class="i">mongod</code>, then confirm with <code class="i" style="white-space:nowrap">ss -ltn</code> and <code class="i" style="white-space:nowrap">tu-kiem.js</code>.', 'lam'),
  ),
  cot(
    box('bindIp', 'Localhost + private IP of the app subnet only — never a public IP.', 'lam'),
    box('compressors: snappy,zstd', 'Drops <code class="i">zlib</code> as interim mitigation while upgrading.', ''),
    box('javascriptEnabled: false', 'Disables server-side JS (<code class="i">$where</code>, <code class="i">$function</code>, <code class="i">$accumulator</code> — Ch 5.5, 8.3).', 'xanh'),
  ),
)}
${box('MongoDB Security Checklist (official docs)', 'Access control · TLS · limit network exposure · encrypt at rest · audit · dedicated OS user · keep up to date.', 'lam')}`,
  },

  /* 16. Attacker's view */
  {
    t: 'Attacker’s view: why "patch next sprint" is too slow',
    giua: true,
    body: `
${box('Internet-wide scanning takes minutes', 'Scanning the entire IPv4 internet for port 27017 takes <b>minutes</b>. The moment a CVE is public, attackers test <b>everyone</b> — not just big companies. CVE-2025-14847 moved from disclosure (19 Dec) to active exploitation (29 Dec) in <b>10 days</b> over the holidays.', 'do2')}
${icards([
  [icoShield, '1. Never publish 27017', 'Forces any pre-auth bug to require a foothold inside your private network first.'],
  [icoBell, '2. Watch security alerts', 'Subscribe to MongoDB security advisories and NVD for every major branch you run.'],
  [icoTag, '3. Pin &amp; update image tags', 'A pinned <code class="i">mongo:8.0.16</code> stays vulnerable forever — bump tags deliberately.'],
  [icoCheck, '4. Audit every environment', 'Run <code class="i">tu-kiem.js</code> on prod, staging, and “temporary” demo servers alike.'],
], 2, { fs: 20 })}`,
  },

  /* 17. On the job: READ_ME incident */
  {
    t: 'On the job: "dev DB is empty + a READ_ME collection"',
    giua: true,
    body: `
<p style="font-size:21px;margin:0">Common on outsourcing staging VPS boxes started with ${c('docker run -p 27017:27017 mongo')} — calm 5-step response:</p>
${steps([
  '<b>Do not pay</b> — in 2017 victims who paid got nothing back (gangs overwrote each other’s notes)',
  '<b>Take the port off the network first</b> (<code class="i">docker rm -f</code> or rebind <code class="i">127.0.0.1</code>) <i>before</i> investigating',
  '<b>Save the mongod log</b> — connection lines show the attacker’s IP and driver name',
  '<b>Restore &amp; rotate</b> — restore from last backup (Ch 10) and rotate any shared credentials',
  '<b>Write a short postmortem</b> — cause (“published port, no auth”) and fix (“private net, auth, CI self-check”)',
])}
${box('Personal data inside? Tell your lead immediately', 'Personal-data laws (in Vietnam and your client’s country) can require notifying authorities and affected people within a short deadline — the clock starts when you find it.', 'do2')}`,
  },

  /* 18. Interview questions */
  {
    t: 'What an interviewer will ask',
    body: `
${icards([
  [icoLock, 'Strong password + open 27017 = safe?', '<b>No.</b> CVE-2025-14847 is pre-auth (password check never runs), plus brute force &amp; reuse. Defense in depth: <b>network → auth → patching</b>.'],
  [icoWall, '-p 27017:27017 + ufw deny 27017?', '<b>Still open.</b> Docker’s NAT rules run before ufw. Bind <code class="i">127.0.0.1</code> or do not publish; verify with <code class="i">ss -ltn</code> and an external probe.'],
  [icoList, 'How to verify every server is patched?', 'Read fixed versions per branch from NVD/vendor, script <code class="i">db.version()</code> across all envs, compare, attach the list to the ticket. Pin &amp; bump tags.'],
  [icoGear, 'Root cause of the 2017 wave?', '<b>Configuration, not a bug:</b> authorization disabled and port 27017 reachable from the internet. Three ordinary commands were enough.'],
], 2, { fs: 20 })}
${box('How to structure any security answer', 'Walk through the layers in order: <b>(1) network exposure</b> (<code class="i">bindIp</code> / Docker <code class="i">-p</code>), <b>(2) authentication &amp; RBAC</b>, and <b>(3) patching + automated verification</b>.', 'lam')}`,
  },

  /* 19. Practice */
  {
    t: 'Practice (30 minutes)',
    body: `
${steps([
  'Run <code class="i">tu-kiem.js</code> on <code class="i">mgo-lab</code> and <code class="i">mgo-cung</code>. Remove <code class="i">--noscripting</code> from <code class="i">mgo-cung</code> — predict which line flips before running.',
  'Run <code class="i">docker ps --format \'{{.Names}} {{.Ports}}\'</code>. For each <code class="i">0.0.0.0</code> / <code class="i">[::]</code> entry: rebind <code class="i">127.0.0.1</code>, move to private net, or keep (why?).',
  'Write <code class="i">daVa(version)</code> from the NVD CVE-2025-14847 table and test <code class="i">8.0.16</code>, <code class="i">8.0.17</code>, <code class="i">7.0.27</code>, <code class="i">4.2.25</code>.',
])}
${two(
  js(`const VA = {
  '8.2': '8.2.3',  '8.0': '8.0.17',
  '7.0': '7.0.28', '6.0': '6.0.27',
  '5.0': '5.0.32', '4.4': '4.4.30',
};
// 8.0.16 → false · 8.0.17 → true
// 7.0.27 → false · 4.2.25 → false`, { sm: true }),
  box('Suggested answers', `<ul style="font-size:18px;margin:4px 0 0;gap:5px">
<li><b>1)</b> Only <code class="i">javascriptEnabled</code> flips to LỖI; everything else stays OK.</li>
<li><b>2)</b> Never publish DB / Redis / admin UIs — reach them over a Docker network by service name. Keep only the web app behind a reverse proxy.</li>
<li><b>3)</b> Split <code class="i">major.minor</code>; unknown branch (e.g. 4.2) ⇒ <code class="i">false</code>.</li>
</ul>`, 'xanh'),
)}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>You run <code class="i">docker run -p 27017:27017 mongo</code> on Ubuntu with <code class="i">ufw deny 27017</code>. Can the internet reach MongoDB — and why?</li>
<li>Why did strong passwords fail to stop <b>CVE-2025-14847</b>, and what interim setting mitigated it before upgrading?</li>
<li>Which commands prove — instead of guessing — who can reach your port and what version is running?</li>
</ol>
${box('Answers', `<div style="font-size:21px;line-height:1.38">1) <b>Yes</b>: official image runs <code class="i">--bind_ip_all</code>, short <code class="i">-p</code> binds <code class="i">HostIp: ""</code> (every interface), and Docker’s NAT rules bypass ufw.<br>2) <b>Pre-authentication</b> zlib header length bug; interim fix: <code class="i" style="white-space:nowrap">--networkMessageCompressors snappy,zstd</code> (drop zlib).<br>3) <code class="i" style="white-space:nowrap">ss -ltn</code>, <code class="i" style="white-space:nowrap">docker inspect … PortBindings</code>, and <code class="i">db.version()</code> (automated by <code class="i" style="white-space:nowrap">tu-kiem.js</code>).</div>`, 'xanh')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary & key terms',
    body: `
${flow([
  { t: '1 · Check ports', s: 'ss -ltn · docker inspect', mau: '#2f7d4f' },
  { t: '2 · Check version', s: 'db.version() vs NVD', mau: '#336791' },
  { t: '3 · Harden', s: 'bindIp · auth · no zlib', mau: '#e08a1e' },
  { t: '4 · Automate', s: 'tu-kiem.js on all envs', mau: '#b85a2b' },
], { h: 112, fs: 21 })}
<p style="margin:0;font-size:19px;display:flex;flex-wrap:wrap;gap:8px">${kw('bindIp', 'interfaces mongod listens on')} ${kw('Published port (-p)', 'host→container forward')} ${kw('Pre-auth bug', 'reachable before login')} ${kw('CISA KEV', 'exploited in the wild')} ${kw('CVE-2025-14847', 'zlib heap leak')} ${kw('networkMessageCompressors', 'drop zlib')}</p>
<ul style="font-size:21px;gap:5px">
<li>Answer with commands, not memory: <code class="i">ss -ltn</code>, <code class="i">docker inspect</code>, <code class="i">db.version()</code></li>
<li>Official Docker image binds <code class="i">*</code> internally — always write <code class="i">127.0.0.1:</code> in <code class="i">-p</code> or publish nothing; Docker bypasses ufw/firewalld</li>
<li><b>2017</b> = config (no auth + public port) · <b>2025 (CVE-2025-14847)</b> = pre-auth zlib bug (upgrade, drop zlib meanwhile, keep port private)</li>
</ul>
${box('Next lesson', '<b>9.2 — Authentication &amp; RBAC</b>: create admin and least-privilege users, enable <code class="i">security.authorization</code>, and verify every role.', 'lam')}`,
  },
]);
