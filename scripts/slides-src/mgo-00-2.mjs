/**
 * mgo-00-2 — MongoDB · Section 0 · Lesson 0.2 "Your lab: MongoDB 8.0 in Docker, mongosh and the CT Shop dataset"
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0.38 · mongosh 2.14.3 · CT Shop 200/60/2,000 · checksum 903).
 */
import { lamDeck, mongosh, yml, term, runMongo, bang, two, box, cards, icards, iconSvg, steps, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-00-2',
  code: 'MGO 0.2',
  title: 'Your lab: MongoDB 8.0 in Docker, mongosh & CT Shop',
  sub: 'compose.yaml · replica set rs0 · 127.0.0.1 · directConnection',
};

/* SVG 1 (Slide 3): Locked workshop (127.0.0.1) + disposable workbench (container) + sturdy cabinet (named volume). */
const workshopSvg = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="50" width="164" height="170" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="88" y="95" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Outside world</text>
  <text x="88" y="122" text-anchor="middle" font-size="16" fill="#666">Wi-Fi · LAN · web</text>
  <text x="88" y="168" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">✗ blocked</text>
  <text x="88" y="194" text-anchor="middle" font-size="16" fill="#a52a1d">no 0.0.0.0 port</text>

  <line x1="170" y1="135" x2="222" y2="135" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 5"/>
  <circle cx="196" cy="135" r="14" fill="#c0392b"/>
  <text x="196" y="141" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">✗</text>

  <rect x="224" y="14" width="264" height="242" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="356" y="45" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Your Machine (Host)</text>
  <rect x="240" y="68" width="232" height="92" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="356" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Compass · Node · Spring</text>
  <text x="356" y="130" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">127.0.0.1:47017</text>
  <text x="356" y="198" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Locked local door</text>
  <text x="356" y="224" text-anchor="middle" font-size="16" fill="#555">loopback address only</text>

  <line x1="488" y1="115" x2="570" y2="115" stroke="#336791" stroke-width="3.5" marker-end="url(#arB)"/>
  <text x="531" y="101" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">:27017</text>

  <rect x="574" y="14" width="232" height="242" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="690" y="45" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Container: mgo-lab</text>
  <rect x="592" y="68" width="196" height="92" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="690" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">mongod 8.0</text>
  <text x="690" y="130" text-anchor="middle" font-size="16" fill="#b85a2b" font-family="Menlo,monospace">--replSet rs0</text>
  <text x="690" y="198" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Workbench</text>
  <text x="690" y="224" text-anchor="middle" font-size="16" fill="#555">disposable · rebuildable</text>

  <line x1="806" y1="115" x2="912" y2="115" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <text x="861" y="101" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">/data/db</text>

  <rect x="916" y="34" width="188" height="202" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="1010" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Named Volume</text>
  <text x="1010" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">mgo_mgo-data</text>
  <text x="1010" y="148" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Sturdy cabinet</text>
  <text x="1010" y="176" text-anchor="middle" font-size="16" fill="#555">survives down</text>
  <text x="1010" y="200" text-anchor="middle" font-size="16" fill="#555">&amp; restarts</text>
</svg>`;

/* SVG 2 (Slide 5): Self-initializing healthcheck lifecycle. */
const healthSvg = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <defs><marker id="arH" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="12" width="242" height="108" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="127" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Container starts</text>
  <text x="127" y="70" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">mongod --replSet rs0</text>
  <text x="127" y="98" text-anchor="middle" font-size="16" fill="#555">status: starting</text>

  <line x1="248" y1="66" x2="288" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#arH)"/>

  <rect x="292" y="12" width="242" height="108" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="413" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2. Probe every 5s</text>
  <text x="413" y="70" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">rs.status().ok</text>
  <text x="413" y="98" text-anchor="middle" font-size="16" fill="#555">first boot → throws</text>

  <line x1="534" y1="66" x2="574" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#arH)"/>

  <rect x="578" y="12" width="242" height="108" rx="11" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="699" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Catch → init</text>
  <text x="699" y="70" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">rs.initiate({...})</text>
  <text x="699" y="98" text-anchor="middle" font-size="16" fill="#555">member: localhost:27017</text>

  <line x1="820" y1="66" x2="860" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#arH)"/>

  <rect x="864" y="12" width="240" height="108" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="984" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">4. Status: healthy</text>
  <text x="984" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">PRIMARY elected</text>
  <text x="984" y="98" text-anchor="middle" font-size="16" fill="#555">ready to accept writes</text>
</svg>`;

/* SVG 3 (Slide 9): CT Shop 3 collections & document shapes. */
const ctShopSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="arC" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="310" height="196" rx="12" fill="#fff" stroke="#336791" stroke-width="3"/>
  <rect x="8" y="8" width="310" height="44" rx="12" fill="#336791"/>
  <text x="163" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">customers · 200</text>
  <text x="26" y="82" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">_id: "KH0001"</text>
  <text x="26" y="110" font-size="16" fill="#333" font-family="Menlo,monospace">name, email, city</text>
  <text x="26" y="138" font-size="16" fill="#333" font-family="Menlo,monospace">createdAt: ISODate(...)</text>
  <text x="26" y="170" font-size="16" font-weight="700" fill="#b85a2b">phone? (~30% only)</text>
  <text x="26" y="192" font-size="16" fill="#666">other 70% omit the field</text>

  <rect x="400" y="8" width="310" height="196" rx="12" fill="#fff" stroke="#e08a1e" stroke-width="3"/>
  <rect x="400" y="8" width="310" height="44" rx="12" fill="#e08a1e"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">orders · 2,000</text>
  <text x="418" y="82" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">customerId: "KH0001"</text>
  <text x="418" y="110" font-size="16" fill="#333" font-family="Menlo,monospace">status: "PAID" (903)</text>
  <text x="418" y="142" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">items: [ { name, price,</text>
  <text x="418" y="166" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">  qty } ]</text>
  <text x="418" y="192" font-size="16" fill="#666">embedded at purchase time</text>

  <rect x="792" y="8" width="310" height="196" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="792" y="8" width="310" height="44" rx="12" fill="#2f7d4f"/>
  <text x="947" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">products · 60</text>
  <text x="810" y="82" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">price: Decimal128</text>
  <text x="810" y="114" font-size="16" font-weight="700" fill="#262626">5 categories, own fields:</text>
  <text x="810" y="142" font-size="16" fill="#333" font-family="Menlo,monospace">specs · author ·</text>
  <text x="810" y="168" font-size="16" fill="#333" font-family="Menlo,monospace">variants …</text>
  <text x="810" y="192" font-size="16" fill="#666">polymorphic schema</text>

  <line x1="400" y1="80" x2="322" y2="80" stroke="#336791" stroke-width="3" marker-end="url(#arC)"/>
  <text x="360" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">refs</text>

  <line x1="792" y1="146" x2="714" y2="146" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arP)"/>
  <text x="752" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">copy</text>
</svg>`;

/* SVG 4 (Slide 11): Where your command travels (Host path + docker exec path + external WiredTiger volume). */
const travelSvg = () => `<svg viewBox="0 0 1110 385" width="1110" height="385" font-family="Arial">
  <defs>
    <marker id="arT1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arT2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="arT3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="278" height="368" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="147" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Host Machine</text>

  <rect x="546" y="8" width="296" height="368" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="9 5"/>
  <text x="694" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Container: mgo-lab</text>

  <rect x="24" y="62" width="246" height="118" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="147" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Compass / Node / Spring</text>
  <text x="147" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">127.0.0.1:47017</text>
  <text x="147" y="152" text-anchor="middle" font-size="16" fill="#555">the only door into the lab</text>

  <rect x="24" y="232" width="246" height="118" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="147" y="264" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Host Terminal</text>
  <text x="147" y="294" text-anchor="middle" font-size="16" fill="#262626" font-family="Menlo,monospace">docker exec -it</text>
  <text x="147" y="318" text-anchor="middle" font-size="16" fill="#262626" font-family="Menlo,monospace">mgo-lab mongosh</text>

  <rect x="320" y="62" width="194" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="417" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Docker Port Map</text>
  <text x="417" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">127.0.0.1:47017</text>
  <text x="417" y="148" text-anchor="middle" font-size="16" fill="#555">→ container :27017</text>

  <rect x="570" y="62" width="248" height="122" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="694" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">mongod 8.0</text>
  <text x="694" y="118" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">:27017 (--bind_ip_all)</text>
  <text x="694" y="146" text-anchor="middle" font-size="16" fill="#555">member name:</text>
  <text x="694" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">localhost:27017</text>

  <rect x="570" y="238" width="248" height="112" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="694" y="270" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">mongosh (inside)</text>
  <text x="694" y="300" text-anchor="middle" font-size="16" fill="#333">talks straight to</text>
  <text x="694" y="326" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">localhost:27017</text>

  <rect x="906" y="42" width="196" height="316" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="1004" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">WiredTiger</text>
  <text x="1004" y="112" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Named Volume</text>
  <text x="1004" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">mgo_mgo-data</text>
  <text x="1004" y="186" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">/data/db</text>
  <line x1="926" y1="224" x2="1082" y2="224" stroke="#9fd0b2" stroke-width="2"/>
  <text x="1004" y="266" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ survives down</text>
  <text x="1004" y="298" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">✗ gone on down -v</text>

  <line x1="270" y1="120" x2="316" y2="120" stroke="#336791" stroke-width="3" marker-end="url(#arT1)"/>
  <line x1="514" y1="120" x2="566" y2="120" stroke="#e08a1e" stroke-width="3" marker-end="url(#arT2)"/>
  <line x1="270" y1="292" x2="566" y2="292" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#arT3)"/>
  <text x="417" y="276" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">bypasses port mapping</text>
  <line x1="694" y1="238" x2="694" y2="188" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arT3)"/>
  <line x1="818" y1="122" x2="902" y2="122" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arT3)"/>
</svg>`;

/* SVG 5 (Slide 12): Why ?replicaSet=rs0 fails from the host (ECONNREFUSED :27017). */
const trapSvg = () => `<svg viewBox="0 0 1110 240" width="1110" height="240" font-family="Arial">
  <defs>
    <marker id="arS1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arS2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="10" width="320" height="220" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="168" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Driver / Compass on Host</text>
  <text x="168" y="72" text-anchor="middle" font-size="16" fill="#555">starts with host port 47017</text>

  <rect x="26" y="142" width="284" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="168" y="172" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">3. Calls host localhost:27017</text>
  <text x="168" y="200" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">✗ ECONNREFUSED :27017</text>

  <rect x="782" y="10" width="320" height="220" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="942" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">mongod inside mgo-lab</text>
  <rect x="802" y="64" width="280" height="142" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="942" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Replica set: rs0</text>
  <text x="942" y="128" text-anchor="middle" font-size="16" fill="#555">Configured member host:</text>
  <text x="942" y="158" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">localhost:27017</text>
  <text x="942" y="188" text-anchor="middle" font-size="16" fill="#666">(only exists inside container)</text>

  <line x1="328" y1="84" x2="778" y2="84" stroke="#336791" stroke-width="3.5" marker-end="url(#arS1)"/>
  <text x="555" y="54" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">1. Connect 127.0.0.1:47017</text>
  <text x="555" y="76" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">?replicaSet=rs0</text>

  <line x1="782" y1="140" x2="332" y2="140" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arS2)"/>
  <text x="555" y="128" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">2. Replies: “member is localhost:27017”</text>
  <text x="555" y="166" text-anchor="middle" font-size="16" fill="#666">driver trusts the replica set config</text>
</svg>`;

/* SVG 6 (Slide 14): 0.0.0.0:47017 (2017 pattern) vs 127.0.0.1:47017 (safe local lab). */
const securitySvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arOK" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="538" height="196" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="277" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ ports: "47017:27017" (no address)</text>
  <rect x="24" y="66" width="140" height="72" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="94" y="98" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Anyone on</text>
  <text x="94" y="122" text-anchor="middle" font-size="16" fill="#555">LAN / internet</text>
  <line x1="164" y1="102" x2="208" y2="102" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arR)"/>
  <rect x="212" y="66" width="164" height="72" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="294" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">0.0.0.0:47017</text>
  <text x="294" y="122" text-anchor="middle" font-size="16" fill="#666" font-family="Menlo,monospace">[::]:47017</text>
  <line x1="376" y1="102" x2="424" y2="102" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arR)"/>
  <rect x="428" y="66" width="102" height="72" rx="9" fill="#c0392b"/>
  <text x="479" y="98" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">mongod</text>
  <text x="479" y="122" text-anchor="middle" font-size="16" fill="#fde2e0">no auth</text>
  <text x="277" y="184" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Open on every interface — the 2017 breach pattern</text>

  <rect x="564" y="8" width="538" height="196" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="833" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ ports: "127.0.0.1:47017:27017"</text>
  <rect x="580" y="58" width="132" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="646" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">LAN / web ✗</text>
  <rect x="580" y="112" width="132" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="646" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Your host ✓</text>
  <line x1="712" y1="134" x2="754" y2="134" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arOK)"/>
  <rect x="758" y="66" width="178" height="84" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="847" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">127.0.0.1:47017</text>
  <text x="847" y="130" text-anchor="middle" font-size="16" fill="#555">loopback only</text>
  <line x1="936" y1="108" x2="982" y2="108" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arOK)"/>
  <rect x="986" y="66" width="100" height="84" rx="9" fill="#2f7d4f"/>
  <text x="1036" y="104" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">mongod</text>
  <text x="1036" y="130" text-anchor="middle" font-size="16" fill="#d9f2e3">safe lab</text>
  <text x="833" y="184" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Verified by ss -ltn: only 127.0.0.1:47017 listens</text>
</svg>`;

/* SVG 7 (Slide 15): Container vs Named Volume across stop / down / down -v. */
const lifecycleSvg = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <rect x="6" y="8" width="352" height="140" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="182" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">docker compose -p mgo stop</text>
  <rect x="24" y="56" width="150" height="74" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="99" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Container</text>
  <text x="99" y="114" text-anchor="middle" font-size="16" fill="#555">stopped</text>
  <rect x="190" y="56" width="150" height="74" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="265" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">mgo_mgo-data</text>
  <text x="265" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">kept ✓</text>

  <rect x="379" y="8" width="352" height="140" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#245077" font-family="Menlo,monospace">docker compose -p mgo down</text>
  <rect x="397" y="56" width="150" height="74" rx="8" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="472" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#666">Container</text>
  <text x="472" y="114" text-anchor="middle" font-size="16" fill="#666">removed</text>
  <rect x="563" y="56" width="150" height="74" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="638" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">mgo_mgo-data</text>
  <text x="638" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">kept ✓</text>

  <rect x="752" y="8" width="352" height="140" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="928" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">docker compose -p mgo down -v</text>
  <rect x="770" y="56" width="150" height="74" rx="8" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="845" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#666">Container</text>
  <text x="845" y="114" text-anchor="middle" font-size="16" fill="#666">removed</text>
  <rect x="936" y="56" width="150" height="74" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="1011" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">mgo_mgo-data</text>
  <text x="1011" y="114" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">DELETED ✗</text>
</svg>`;

/* Clean 24x24 thin-stroke icons for icards. */
const icoBox = iconSvg('<path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5"/><path d="M12 13v9"/>', '#336791');
const icoCpu = iconSvg('<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>', '#2f7d4f');
const icoComp = iconSvg('<circle cx="12" cy="12" r="9"/><polygon points="16 8 14 14 8 16 10 10 16 8"/>', '#e08a1e');
const icoPort = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>', '#c0392b');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');
const icoWarn = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/>', '#b85a2b');
const icoPlug = iconSvg('<path d="M7 2v5M17 2v5M5 7h14v4a7 7 0 01-14 0V7zM12 18v4"/>', '#336791');
const icoNodes = iconSvg('<circle cx="12" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><path d="M10.5 7.5L6.5 16.5M13.5 7.5l4 9"/>', '#336791');
const icoRoute = iconSvg('<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h6a3 3 0 013 3v6"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Section 0 — Start here', bai: '0.2' }, [
  {
    cover: true,
    t: 'Your lab: MongoDB 8.0,<br>mongosh &amp; CT Shop',
    sub: 'One Docker Compose file, a one-member replica set,<br>and a deterministic dataset that matches every lesson.',
  },

  {
    t: 'What you will build — and what you need',
    body: `
<ul style="font-size:23px">
<li>Run <b>MongoDB 8.0</b> in Docker as a one-member replica set (<code class="i">rs0</code>) on <code class="i">127.0.0.1:47017</code></li>
<li>Load the reproducible <b>CT Shop</b> dataset so your query numbers match every lesson</li>
<li>Connect cleanly from inside (<code class="i">docker exec</code>) and from host apps (<code class="i">directConnection=true</code>)</li>
</ul>
${icards([
  [icoBox, 'Docker + Compose', 'Docker Desktop (Windows/macOS) or Docker Engine (Linux). Check: ' + c('docker compose version') + '.'],
  [icoCpu, '1 GB RAM · 2 GB disk', 'Nothing else to install — ' + c('mongosh') + ', ' + c('mongodump') + ' &amp; tools are inside the image.'],
  [icoComp, 'MongoDB Compass', 'Optional free GUI client to inspect and filter documents with the mouse.'],
], 3, { fs: 18 })}
${box('Why understand every line?', 'Setup takes <b>five minutes</b>. Understanding each flag is what stops you from repeating the <b>2017 public-MongoDB disaster</b>.', 'lam')}`,
  },

  {
    t: 'Everyday example: a locked workshop & a cabinet',
    body: `
${workshopSvg()}
<p style="font-size:22px;margin:0">Think of your Docker lab as a <b>workbench behind a locked door</b>: only you can walk in from your own machine, and your real files live in a <b>bolted storage cabinet</b> outside the workbench.</p>
${two(
  box('Locked door (127.0.0.1)', 'Binding to loopback means <b>only programs on your computer</b> can connect — never Wi-Fi or the internet.', 'xanh'),
  box('Separate cabinet (named volume)', 'Destroy or recreate the container anytime; your WiredTiger data stays safe in ' + c('mgo_mgo-data') + '.', 'lam'),
)}`,
  },

  {
    t: 'Step 1 (1/2): compose.yaml — image, rs0 & ports',
    body: `
${yml(`services:
  mongo:
    image: mongo:8.0
    container_name: mgo-lab
    command: ["mongod", "--replSet", "rs0", "--bind_ip_all"]
    ports:
      - "127.0.0.1:47017:27017"
    volumes:
      - mgo-data:/data/db
      - ./:/demo:ro`, { sm: true, hl: [3, 5, 7] })}
${cards([
  [c('image: mongo:8.0'), 'Pinned to <b>8.0</b> so outputs stay valid. Never use ' + c('latest') + ' for a DB — upgrades must be your choice.'],
  [c('container_name: mgo-lab'), 'A fixed container name so every lesson can simply run ' + c('docker exec mgo-lab …') + '.'],
  [c('--replSet rs0'), 'One-member replica set: unlocks <b>transactions (Ch 6)</b> &amp; <b>change streams (Ch 10)</b> from day one.'],
  [c('127.0.0.1:47017:27017'), 'Makes ' + c('--bind_ip_all') + ' safe: loopback only on host. Port <b>47017</b> avoids clashing with local 27017.'],
], 2)}`,
  },

  {
    t: 'Step 1 (2/2): volumes & self-initializing healthcheck',
    body: `
${yml(`    volumes:
      - mgo-data:/data/db
      - ./:/demo:ro
    healthcheck:
      test: ["CMD", "mongosh", "--quiet", "--eval",
        "try { rs.status().ok } catch (e) {
          rs.initiate({_id:'rs0', members:[{_id:0, host:'localhost:27017'}]}).ok }"]
      interval: 5s
      timeout: 10s
      retries: 20
volumes:
  mgo-data:`, { sm: true, hl: [2, 3, 6, 7] })}
${healthSvg()}
<p style="font-size:19px;margin:0"><b>Named volume</b> (<code class="i">mgo-data:/data/db</code>) survives <code class="i">down</code>; <code class="i">./:/demo:ro</code> mounts your lab folder read-only for seeder scripts.</p>`,
  },

  {
    t: 'Step 2 (1/2): start the lab & verify port binding',
    body: `
${term(`$ docker compose -p mgo up -d
 Network mgo_default Creating
 Network mgo_default Created
 Volume mgo_mgo-data Creating
 Volume mgo_mgo-data Created
 Container mgo-lab Creating
 Container mgo-lab Created
 Container mgo-lab Starting
 Container mgo-lab Started`, { sm: true, title: 'terminal · start Compose project (-p mgo)' })}
${term(`$ docker compose -p mgo ps --format 'table {{.Name}}\\t{{.Image}}\\t{{.Status}}\\t{{.Ports}}'
NAME      IMAGE       STATUS                   PORTS
mgo-lab   mongo:8.0   Up 6 seconds (healthy)   127.0.0.1:47017->27017/tcp
$ ss -ltn | grep 47017
LISTEN 0      4096                    127.0.0.1:47017      0.0.0.0:*`, { sm: true, hl: [3, 5], title: 'terminal · wait for healthy & confirm loopback' })}
${two(
  box('Compose project name', 'Flag ' + c('-p mgo') + ' names the Docker network and volume ' + c('mgo_default') + ' and ' + c('mgo_mgo-data') + '.', 'lam'),
  box('Loopback verified', c('127.0.0.1:47017') + ' in ' + c('ss -ltn') + ' confirms nothing listens on a public address.', 'xanh'),
)}`,
  },

  {
    t: 'Step 2 (2/2): check versions & db.hello()',
    body: `
${term(`$ docker exec mgo-lab mongod --version | head -1
db version v8.0.38
$ docker exec mgo-lab mongosh --version
2.14.3`, { sm: true, hl: [2, 4], title: 'terminal · server & shell versions' })}
${runMongo(`const h = db.hello();
({ setName: h.setName, isWritablePrimary: h.isWritablePrimary,
   maxBsonObjectSize: h.maxBsonObjectSize })`, `{
  setName: 'rs0',
  isWritablePrimary: true,
  maxBsonObjectSize: 16777216
}`, { sm: true, hlOut: [2, 3, 4], title: 'mongosh · db.hello() (first command every driver sends)' })}
${cards([
  [c("setName: 'rs0'"), 'Replica set is initialized and active.'],
  [c('isWritablePrimary: true'), 'This member is primary — ready to accept writes.'],
  [c('16,777,216') + ' bytes', 'The <b>16 MB</b> max BSON document limit (Ch 1).'],
], 3)}`,
  },

  {
    t: 'Step 3 (1/2): load & verify the CT Shop dataset',
    body: `
<p style="font-size:21px;margin:0">Save <code class="i">ctshop-seed.js</code> into <code class="i">mongodb-lab/</code> and run it inside the container — it drops and recreates <code class="i">ctshop</code> deterministically.</p>
${term(`$ docker exec mgo-lab mongosh --quiet /demo/ctshop-seed.js
ctshop: customers=200 products=60 orders=2000`, { sm: true, hl: [2], title: 'terminal · run fixed-seed dataset loader' })}
${two(
  term(`ctshop> db.getCollectionNames().sort()
[ 'customers', 'orders', 'products' ]
ctshop> db.orders.countDocuments({ status: 'PAID' })
903`, { sm: true, hl: [4], title: 'mongosh · collections & checksum' }),
  term(`{
  _id: 'KH0001',
  name: 'Hoàng Quốc An',
  email: 'kh1@example.com',
  city: 'Huế',
  createdAt: ISODate('2025-11-07T00:00:00.000Z'),
  phone: '0946155540'
}`, { sm: true, title: 'mongosh · db.customers.findOne()' }),
)}
${box('903 = your checksum', 'Fixed-seed random generator → identical data on every machine. If paid orders ≠ <b>903</b>, rerun ' + c('ctshop-seed.js') + ' anytime to reset.', 'xanh')}`,
  },

  {
    t: 'Step 3 (2/2): inside CT Shop — three document shapes',
    body: `
${ctShopSvg()}
${bang(
  ['Collection', 'Docs', 'Shape worth noticing'],
  [
    [c('customers'), '200', c('_id') + ' is a readable code (' + c('KH0001') + '); ~30% have ' + c('phone') + ', the rest omit the field completely'],
    [c('products'), '60', 'Five categories, each with its own fields (' + c('specs') + ', ' + c('author') + ', ' + c('variants') + '…); ' + c('price') + ' is ' + c('Decimal128')],
    [c('orders'), '2,000', 'Line items <b>embedded</b> with name &amp; price at purchase time; ' + c('customerId') + ' references a customer'],
  ],
  { crit: true, co: 19 },
)}`,
  },

  {
    t: 'Step 4: working in mongosh',
    body: `
<p style="font-size:21px;margin:0">Open a shell with <code class="i">docker exec -it mgo-lab mongosh</code> — the prompt shows replica set, role and current DB.</p>
${mongosh(`rs0 [direct: primary] test> show dbs            // list databases
rs0 [direct: primary] test> use ctshop          // switch (created on first write)
rs0 [direct: primary] ctshop> show collections
rs0 [direct: primary] ctshop> db.orders.findOne()
rs0 [direct: primary] ctshop> db.orders.find()  // prints 20, then type: it
rs0 [direct: primary] ctshop> db.orders.help()  // every method of a collection
rs0 [direct: primary] ctshop> .exit`, { sm: true })}
${runMongo(`db.getMongo().getDBNames()   // plain JS form used in scripts (replaces show dbs)`, `[ 'admin', 'config', 'ctshop', 'local' ]`, { sm: true, title: 'mongosh · plain JavaScript equivalent' })}
${box('Tip: mongosh is a real JavaScript runtime', 'Run ' + c("const ids = db.orders.find({ status: 'PENDING' }).map(o => o._id)") + ' and reuse ' + c('ids') + ' in the next line. Press <b>Tab</b> to autocomplete method names.', 'lam')}`,
  },

  {
    t: 'Architecture: where your command travels',
    body: `
${travelSvg()}
${box('Two doors, one server', 'Host apps enter through <b>127.0.0.1:47017 → 27017</b>. ' + c('docker exec') + ' runs <i>inside</i> ' + c('mgo-lab') + ' and talks straight to ' + c('localhost:27017') + ' with no port mapping.', 'lam')}`,
  },

  {
    t: 'Step 5 (1/2): the host connection trap',
    body: `
${trapSvg()}
${term(`$ docker run --rm --network host mongo:8.0 mongosh --quiet \\
  "mongodb://127.0.0.1:47017/?replicaSet=rs0&serverSelectionTimeoutMS=3000" --eval 'db.hello().me'
MongoNetworkError: connect ECONNREFUSED 127.0.0.1:27017, connect ECONNREFUSED ::1:27017`, { sm: true, hl: [3], title: 'terminal · real error when discovery hits container-only hostname' })}
${box('Why it failed', 'Port <b>27017</b> on your host is not the container. With ' + c('?replicaSet=rs0') + ', the driver fetches the member list (' + c('localhost:27017') + ') and tries to dial that on the host.', 'do2')}`,
  },

  {
    t: 'Step 5 (2/2): the fix — directConnection=true',
    body: `
${term(`$ docker run --rm --network host mongo:8.0 mongosh --quiet \\
  "mongodb://127.0.0.1:47017/ctshop?directConnection=true" \\
  --eval 'db.hello().me + " | " + db.orders.estimatedDocumentCount()'
localhost:27017 | 2000`, { sm: true, hl: [4], title: 'terminal · directConnection skips discovery' })}
${box('Connection string for Compass, Node.js & Spring in this course', '<code class="i" style="font-size:21px">mongodb://127.0.0.1:47017/ctshop?directConnection=true</code>', 'xanh')}
${vsd(
  `<p style="font-size:20px;margin:0">Using <b>directConnection=true</b> on a multi-node production cluster:</p>
   <p style="font-size:19px;margin:8px 0 0">The driver skips discovery and stays pinned to one server — it <b>cannot follow a failover</b> when a new primary is elected.</p>`,
  `<p style="font-size:20px;margin:0">Using <b>directConnection=true</b> on our 1-member Docker lab:</p>
   <p style="font-size:19px;margin:8px 0 0">Talks straight to <b>127.0.0.1:47017</b>. In <b>Chapter 7</b> (3-node cluster), we give members resolvable names and drop <code class="i">directConnection</code>.</p>`,
  '✗ Production cluster',
  '✓ One-member lab (now)',
)}`,
  },

  {
    t: 'Security: why 127.0.0.1: stops the 2017 mistake',
    body: `
${securitySvg()}
${vsd(
  `<ul style="font-size:20px;margin:4px 0 0">
     <li><code class="i">"47017:27017"</code> → binds <code class="i">0.0.0.0</code> &amp; <code class="i">[::]</code></li>
     <li><code class="i">image: mongo:latest</code> → surprise breaking upgrades</li>
     <li>No auth on a machine reachable over LAN or internet</li>
   </ul>`,
  `<ul style="font-size:20px;margin:4px 0 0">
     <li><code class="i">"127.0.0.1:47017:27017"</code> → loopback only</li>
     <li>Pinned <code class="i">mongo:8.0</code> + named volume <code class="i">mgo-data</code></li>
     <li>Turn on authentication as soon as anything else can reach it</li>
   </ul>`,
  '✗ Unsafe container habits',
  '✓ Safe local database setup',
)}`,
  },

  {
    t: 'Stopping, resetting & cleaning up',
    body: `
${lifecycleSvg()}
${bang(
  ['You want to…', 'Command'],
  [
    ['Stop for today, keep data', c('docker compose -p mgo stop') + ' (resume with ' + c('start') + ')'],
    ['Remove container, keep data', c('docker compose -p mgo down')],
    ['Reset the dataset only', c('docker exec mgo-lab mongosh --quiet /demo/ctshop-seed.js')],
    ['Remove everything, incl. data', c('docker compose -p mgo down -v')],
  ],
  { crit: true, co: 19, hl: [3] },
)}
${box('Memory hook', 'The <b>-v</b> flag stands for <b>volumes</b>: only add ' + c('-v') + ' when you intentionally want to wipe ' + c('mgo_mgo-data') + '.', 'do2')}`,
  },

  {
    t: 'When it does not work: four common errors',
    giua: true,
    body: `
${icards([
  [icoPort, 'Port 47017 already allocated', 'Check ' + c('ss -ltnp | grep 47017') + ' (Linux/macOS) or ' + c('netstat -ano | findstr 47017') + ' (Windows), or map ' + c('127.0.0.1:47117:27017') + '.'],
  [icoClock, 'Stuck “starting” or “unhealthy”', 'Read ' + c('docker logs mgo-lab --tail 30') + '. Usually an old volume has another replica set name — reset with ' + c('down -v') + '.'],
  [icoWarn, 'MongoServerError: not primary', 'Replica set has not finished ' + c('rs.initiate()') + ' yet. Wait for <b>(healthy)</b> — only a primary accepts writes.'],
  [icoPlug, 'ECONNREFUSED 127.0.0.1:27017', 'Either you targeted port 27017 instead of 47017, or your URI is missing ' + c('directConnection=true') + ' (Step 5).'],
], 2, { fs: 20 })}
${box('Always check two commands first', 'Run ' + c('docker compose -p mgo ps') + ' and ' + c('docker logs mgo-lab --tail 30') + ' before editing ' + c('compose.yaml') + '.', 'lam')}`,
  },

  {
    t: 'What an interviewer will ask',
    giua: true,
    body: `
${icards([
  [icoNodes, '“Why run a replica set even in development?”', 'Transactions and change streams require one. Developing on a standalone server hides bugs that only surface in production.'],
  [icoRoute, '“What does directConnection=true do?”', 'Connects to one exact host and skips replica set discovery — useful for 1-member labs or maintenance, wrong in production clusters because the driver cannot follow failovers.'],
  [icoShield, '“How do you make a local database container safe?”', 'Publish on ' + c('127.0.0.1') + ' only, pin the image version (' + c('mongo:8.0') + '), use a named volume, and turn on authentication as soon as anything else can reach it.'],
], 1, { fs: 20 })}
${box('Interview signal', 'Explaining the <b>why</b> behind each Compose line proves you operate databases intentionally — not by blindly pasting configs.', 'xanh')}`,
  },

  {
    t: 'Practice (30 minutes)',
    giua: true,
    body: `
${steps([
  'Build the lab from scratch, load ' + c('ctshop-seed.js') + ', and confirm <code class="i" style="white-space:nowrap">db.orders.countDocuments({ status: \'PAID\' })</code> returns <b>903</b>.',
  'Run ' + c('docker compose -p mgo down') + ' → ' + c('up -d') + '. Is data still there? Then run ' + c('down -v') + ' → ' + c('up -d') + ' and explain the difference.',
  'Connect with Compass (or any client) via ' + c('mongodb://127.0.0.1:47017/ctshop?directConnection=true') + ' and find order 7.',
  'Temporarily change ports to ' + c('"47017:27017"') + ', restart, run ' + c('ss -ltn | grep 47017') + ', see what changed, then revert to ' + c('127.0.0.1') + '.',
])}
${box('Solution highlights', '(2) ' + c('down') + ' preserves ' + c('mgo_mgo-data') + '; ' + c('down -v') + ' deletes it (DB boots empty → rerun seeder). (4) ' + c('ss') + ' shows ' + c('0.0.0.0:47017') + ' &amp; ' + c('[::]:47017') + ' — every interface open without auth, the exact 2017 pattern.', 'xanh')}`,
  },

  {
    t: 'Key terms at a glance',
    giua: true,
    body: `
${bang(
  ['Term', 'Meaning'],
  [
    [c('mongod'), 'The MongoDB server process'],
    [c('mongosh'), 'The MongoDB shell — a real JavaScript console'],
    ['Replica set (1 member)', 'Single-server replica set: no redundancy, but enables transactions &amp; change streams'],
    [c('rs.initiate()'), 'Creates the replica set configuration; run once'],
    ['Primary', 'The replica set member that accepts writes'],
    ['Named volume', 'Docker-managed storage (' + c('mgo_mgo-data') + ') that survives container removal'],
    [c('directConnection'), 'Connection string option: use this exact host, skip replica set discovery'],
    ['Healthcheck', 'Command Docker runs periodically to decide if the container is ready'],
  ],
  { crit: true, co: 20 },
)}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why start a single-machine lab with <code class="i">--replSet rs0</code> instead of standalone mode?</li>
<li>Why does <code class="i">?replicaSet=rs0</code> fail with <code class="i">ECONNREFUSED :27017</code> from the host — and how do we fix it in the lab vs production?</li>
<li>How do <code class="i">down</code> and <code class="i">down -v</code> differ, and which number confirms your CT Shop data matches the course?</li>
</ol>
${box('Answers', '1) Transactions (Ch 6) and change streams (Ch 10) require a replica set. 2) The driver discovers internal name ' + c('localhost:27017') + '; use ' + c('directConnection=true') + ' in the 1-node lab, resolvable member names (without ' + c('directConnection') + ') in production. 3) ' + c('down') + ' keeps ' + c('mgo_mgo-data') + ', <code class="i" style="white-space:nowrap">down -v</code> deletes it; <b>903</b> paid orders is your checksum.', 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>One <code class="i">compose.yaml</code>: <b>MongoDB 8.0</b>, one-member replica set <code class="i">rs0</code>, port <b>47017</b> on <code class="i">127.0.0.1</code> only, named volume</li>
<li><code class="i">ctshop-seed.js</code> recreates the exact <b>200 / 60 / 2,000</b> dataset on every machine — <b>903</b> paid orders is your checksum</li>
<li>Inside Docker: <code class="i">docker exec -it mgo-lab mongosh</code> · From host: <code class="i">mongodb://127.0.0.1:47017/ctshop?directConnection=true</code></li>
<li><code class="i">down</code> keeps data; <code class="i">down -v</code> deletes it</li>
</ul>
${box('Need Docker basics?', 'Review <b>Docker — Start here</b> (cuongthai.com/courses/docker) for volumes, port publishing and Compose from zero.', 'lam')}`,
  },
]);
