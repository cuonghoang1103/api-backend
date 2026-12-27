/**
 * mgo-09-2 — MongoDB · Chapter 9 · Lesson 9.2 "Authentication, users, roles & least privilege" (slide EN).
 * Source: ngu-canh/bai-web.html (MongoDB 8.0 real outputs, --auth, localhost exception, built-in & custom roles,
 * views, readWrite trap, authSource & SCRAM-SHA-256, URI encoding, keyFile/x.509, attacker's view & on the job).
 */
import { lamDeck, js, term, bang, two, box, steps, icards, iconSvg, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-09-2',
  code: 'MGO 9.2',
  title: 'Authentication, users, roles & least privilege',
  sub: '--auth · localhost exception · built-in & custom roles · SCRAM · keyFile',
};

/* SVG 1 (Slide 3): Everyday analogy — office building with key cards. */
const officeKeycardsSvg = () => `<svg viewBox="0 0 1110 276" width="1110" height="276" font-family="Arial">
  <defs><marker id="mk1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="10" width="256" height="256" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="46" y="24" width="180" height="30" rx="6" fill="#336791"/>
  <text x="136" y="45" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">FRONT DESK</text>
  <rect x="96" y="68" width="80" height="52" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <circle cx="120" cy="92" r="10" fill="#336791" opacity=".25" stroke="#336791" stroke-width="2"/>
  <line x1="138" y1="86" x2="164" y2="86" stroke="#336791" stroke-width="3"/>
  <line x1="138" y1="98" x2="158" y2="98" stroke="#336791" stroke-width="2.5"/>
  <text x="136" y="152" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Show key card</text>
  <text x="136" y="184" text-anchor="middle" font-size="19" font-weight="700" fill="#336791">= Authentication</text>
  <text x="136" y="214" text-anchor="middle" font-size="17" fill="#555">“Who are you?”</text>
  <text x="136" y="242" text-anchor="middle" font-size="16" fill="#666">Identity checked at lobby</text>

  <line x1="268" y1="138" x2="306" y2="138" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mk1)"/>

  <rect x="312" y="10" width="466" height="256" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="405" y="24" width="280" height="30" rx="6" fill="#e08a1e"/>
  <text x="545" y="45" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">DOORS = AUTHORIZATION</text>

  <rect x="332" y="70" width="426" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="350" y="96" font-size="19" font-weight="800" fill="#1f6b40">Janitor’s card</text>
  <text x="350" y="120" font-size="17" fill="#404040">✓ Every floor   ·   ✗ Not the vault safe</text>

  <rect x="332" y="144" width="426" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="350" y="170" font-size="19" font-weight="800" fill="#245077">Accountant’s card</text>
  <text x="350" y="194" font-size="17" fill="#404040">✓ Finance office   ·   ✗ Nothing else</text>

  <text x="545" y="242" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Each card = a role: opens only its doors</text>

  <rect x="804" y="10" width="298" height="256" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <rect x="843" y="24" width="220" height="30" rx="6" fill="#c0392b"/>
  <text x="953" y="45" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">DAY ONE · NO CARDS</text>
  <rect x="913" y="68" width="80" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="927" y="80" width="52" height="10" rx="2" fill="#c0392b" opacity=".25"/>
  <rect x="933" y="96" width="40" height="16" rx="3" fill="#c0392b"/>
  <text x="953" y="150" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1st Master Card</text>
  <text x="953" y="178" text-anchor="middle" font-size="17" fill="#404040">Only someone physically inside</text>
  <text x="953" y="201" text-anchor="middle" font-size="17" fill="#404040">prints 1 card — then it locks</text>
  <text x="953" y="242" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">= localhost exception</text>
</svg>`;

/* SVG 2 (Slide 4): Two-gate security pipeline (AuthN -> AuthZ -> Data). */
const twoGatesSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs><marker id="mk2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="48" width="192" height="164" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="104" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Client</text>
  <text x="104" y="130" text-anchor="middle" font-size="17" fill="#404040">app · mongosh</text>
  <text x="104" y="158" text-anchor="middle" font-size="16" fill="#555">user + password</text>
  <text x="104" y="184" text-anchor="middle" font-size="16" fill="#555">or x.509 cert</text>

  <line x1="204" y1="130" x2="256" y2="130" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mk2)"/>

  <rect x="262" y="26" width="268" height="206" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="311" y="10" width="170" height="30" rx="6" fill="#336791"/>
  <text x="396" y="31" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">GATE 1 · AuthN</text>
  <text x="396" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Authentication</text>
  <text x="396" y="108" text-anchor="middle" font-size="19" font-weight="700" fill="#336791">“Who are you?”</text>
  <text x="396" y="144" text-anchor="middle" font-size="17" fill="#404040">SCRAM-SHA-256</text>
  <text x="396" y="170" text-anchor="middle" font-size="17" fill="#404040">keyFile / x.509</text>
  <text x="396" y="212" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">✗ Authentication failed</text>

  <line x1="534" y1="130" x2="586" y2="130" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mk2)"/>

  <rect x="592" y="26" width="268" height="206" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="641" y="10" width="170" height="30" rx="6" fill="#2f7d4f"/>
  <text x="726" y="31" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">GATE 2 · AuthZ</text>
  <text x="726" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Authorization</text>
  <text x="726" y="108" text-anchor="middle" font-size="19" font-weight="700" fill="#2f7d4f">“What may you do?”</text>
  <text x="726" y="144" text-anchor="middle" font-size="17" fill="#404040">Roles → Privileges</text>
  <text x="726" y="170" text-anchor="middle" font-size="17" fill="#404040">Resource + Actions</text>
  <text x="726" y="212" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">✗ not authorized on db</text>

  <line x1="864" y1="130" x2="916" y2="130" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mk2)"/>

  <rect x="922" y="48" width="180" height="164" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="1012" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">ctshop db</text>
  <text x="1012" y="132" text-anchor="middle" font-size="17" fill="#404040">orders</text>
  <text x="1012" y="158" text-anchor="middle" font-size="17" fill="#404040">customers</text>
  <text x="1012" y="184" text-anchor="middle" font-size="17" fill="#404040">views</text>

  <text x="555" y="262" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Every command must pass BOTH gates — proving identity alone grants zero access.</text>
</svg>`;

/* SVG 3 (Slide 5): Localhost exception lifecycle & Docker port pitfall. */
const localhostSvg = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="mk3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mk3R" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mk3G" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="8" y="10" width="340" height="270" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="178" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">1. FROM HOST (PUBLISHED PORT)</text>
  <rect x="30" y="58" width="296" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="178" y="87" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">127.0.0.1:47023/admin</text>
  <line x1="178" y1="106" x2="178" y2="142" stroke="#c0392b" stroke-width="3" marker-end="url(#mk3R)"/>
  <text x="190" y="130" font-size="16" fill="#555">Docker bridge</text>
  <rect x="30" y="148" width="296" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="178" y="177" text-anchor="middle" font-size="17" fill="#333">arrives as 172.17.0.1</text>
  <text x="178" y="232" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">✗ REFUSED</text>
  <text x="178" y="260" text-anchor="middle" font-size="16" fill="#555">Not localhost → auth required</text>

  <line x1="352" y1="145" x2="378" y2="145" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mk3)"/>

  <rect x="385" y="10" width="340" height="270" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="555" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">2. INSIDE CONTAINER (0 USERS)</text>
  <rect x="407" y="58" width="296" height="46" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="87" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">docker exec mgo-auth</text>
  <line x1="555" y1="106" x2="555" y2="142" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mk3G)"/>
  <text x="567" y="130" font-size="16" fill="#1f6b40" font-weight="700">real localhost</text>
  <rect x="407" y="148" width="296" height="46" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="177" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">createUser("quantri", root)</text>
  <text x="555" y="232" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ ALLOWED ONCE</text>
  <text x="555" y="260" text-anchor="middle" font-size="16" fill="#555">Only 1st user OR role (no getUsers)</text>

  <line x1="729" y1="145" x2="755" y2="145" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mk3)"/>

  <rect x="762" y="10" width="340" height="270" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="932" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">3. EXCEPTION CLOSES NOW</text>
  <rect x="784" y="58" width="296" height="46" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="932" y="87" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">1st user now exists</text>
  <line x1="932" y1="106" x2="932" y2="142" stroke="#b85a2b" stroke-width="3" marker-end="url(#mk3)"/>
  <rect x="784" y="148" width="296" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="932" y="177" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">createUser("thu2", …)</text>
  <text x="932" y="232" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">✗ REFUSED</text>
  <text x="932" y="260" text-anchor="middle" font-size="16" fill="#555">Must log in as quantri from now on</text>
</svg>`;

/* SVG 4 (Slide 10): Field-level hiding using a view + custom role. */
const viewRoleSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="mkG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mkB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mkO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>

  <rect x="8" y="42" width="248" height="214" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="132" y="76" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">User: cskh</text>
  <text x="132" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">Role: chamSocKhach</text>
  <line x1="28" y1="118" x2="236" y2="118" stroke="#c9dbec" stroke-width="2"/>
  <text x="28" y="148" font-size="16" font-weight="700" fill="#1f6b40">✓ khachCongKhai: find</text>
  <text x="28" y="178" font-size="16" font-weight="700" fill="#1f6b40">✓ orders: find, update</text>
  <text x="28" y="208" font-size="16" font-weight="700" fill="#c0392b">✗ customers (blocked)</text>
  <text x="28" y="236" font-size="16" font-weight="700" fill="#c0392b">✗ orders: delete</text>

  <rect x="348" y="12" width="328" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="512" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">View: khachCongKhai</text>
  <text x="512" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">$project: { name: 1, city: 1 }</text>
  <text x="512" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">Read-only · safe fields only</text>

  <rect x="768" y="12" width="334" height="126" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="935" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Collection: customers</text>
  <rect x="786" y="54" width="298" height="32" rx="6" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="935" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">_id, name, city  (visible)</text>
  <rect x="786" y="94" width="298" height="32" rx="6" fill="#fde2e0" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="935" y="116" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">email, phone  (HIDDEN)</text>

  <rect x="348" y="182" width="754" height="104" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="372" y="216" font-size="20" font-weight="800" fill="#b85a2b">Collection: orders</text>
  <rect x="372" y="232" width="334" height="38" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="539" y="257" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ find · updateOne (add note)</text>
  <rect x="726" y="232" width="354" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="903" y="257" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">✗ deleteOne (not authorized)</text>

  <line x1="258" y1="86" x2="342" y2="70" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mkG)"/>
  <text x="298" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">find ✓</text>

  <line x1="678" y1="68" x2="762" y2="68" stroke="#336791" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mkB)"/>
  <text x="720" y="56" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">reads</text>

  <path d="M258,154 L732,154 L732,110 L760,110" fill="none" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5"/>
  <line x1="760" y1="99" x2="760" y2="121" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>
  <rect x="372" y="139" width="320" height="28" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="532" y="159" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">✗ direct find on customers refused</text>

  <line x1="258" y1="226" x2="342" y2="234" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#mkO)"/>
  <text x="298" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">R / U</text>
</svg>`;

/* SVG 5 (Slide 12): readWrite trap vs custom API role ungDungCtShop. */
const readWriteTrapSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs><marker id="mk4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>

  <rect x="8" y="8" width="516" height="194" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="266" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Built-in: readWrite (too broad!)</text>
  <rect x="28" y="60" width="110" height="36" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="83" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">find</text>
  <rect x="148" y="60" width="110" height="36" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="203" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">insert</text>
  <rect x="268" y="60" width="110" height="36" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="323" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">update</text>
  <rect x="388" y="60" width="116" height="36" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="446" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">remove</text>

  <rect x="28" y="110" width="226" height="38" rx="8" fill="#c0392b"/>
  <text x="141" y="135" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">⚠ dropCollection !</text>
  <rect x="268" y="110" width="236" height="38" rx="8" fill="#c0392b"/>
  <text x="386" y="135" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">⚠ createIndex / rename !</text>
  <text x="266" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Leaked .env or injection → attacker drops orders</text>

  <line x1="530" y1="105" x2="578" y2="105" stroke="#2f7d4f" stroke-width="4" marker-end="url(#mk4)"/>

  <rect x="586" y="8" width="516" height="194" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="844" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Custom: ungDungCtShop (least privilege)</text>
  <rect x="606" y="60" width="110" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="661" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">find</text>
  <rect x="726" y="60" width="110" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="781" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">insert</text>
  <rect x="846" y="60" width="110" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="901" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">update</text>
  <rect x="966" y="60" width="116" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1024" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">remove</text>

  <rect x="606" y="110" width="476" height="38" rx="8" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="844" y="135" text-anchor="middle" font-size="17" font-weight="700" fill="#666">✗ drop &amp; createIndex → separate migration account</text>
  <text x="844" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">collection: "" = every collection in ctshop only</text>
</svg>`;

/* SVG 6 (Slide 15): SCRAM-SHA-256 handshake & TLS boundary. */
const scramSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="mkS1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mkS2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="mkS3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="20" y="10" width="240" height="46" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="140" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Client (driver / app)</text>

  <rect x="570" y="10" width="210" height="46" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="675" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">MongoDB Server</text>

  <line x1="140" y1="58" x2="140" y2="266" stroke="#336791" stroke-width="3" stroke-dasharray="6 5"/>
  <line x1="675" y1="58" x2="675" y2="266" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 5"/>

  <line x1="144" y1="96" x2="668" y2="96" stroke="#336791" stroke-width="3" marker-end="url(#mkS1)"/>
  <text x="408" y="86" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">1. username + client nonce (NO password sent)</text>

  <line x1="671" y1="148" x2="147" y2="148" stroke="#e08a1e" stroke-width="3" marker-end="url(#mkS2)"/>
  <text x="408" y="138" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">2. challenge: salt + iterations + server nonce</text>

  <line x1="144" y1="200" x2="668" y2="200" stroke="#336791" stroke-width="3" marker-end="url(#mkS1)"/>
  <text x="408" y="190" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">3. client proof (HMAC from salted password hash)</text>

  <line x1="671" y1="250" x2="147" y2="250" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mkS3)"/>
  <text x="408" y="240" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">4. verify storedKey + server proof (mutual auth ✓)</text>

  <rect x="812" y="14" width="290" height="250" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="957" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Server stores ONLY</text>
  <text x="832" y="84" font-size="17" fill="#333">• salt + iteration count</text>
  <text x="832" y="114" font-size="17" fill="#333">• derived storedKey</text>
  <text x="832" y="144" font-size="17" fill="#333">• derived serverKey</text>
  <line x1="832" y1="164" x2="1082" y2="164" stroke="#e3c9ae" stroke-width="2"/>
  <text x="832" y="194" font-size="17" font-weight="800" fill="#c0392b">✗ Never raw password</text>
  <text x="832" y="224" font-size="17" font-weight="800" fill="#c0392b">✗ Still needs TLS (9.4)</text>
  <text x="850" y="248" font-size="16" fill="#555">to encrypt data on wire</text>
</svg>`;

/* SVG 7 (Slide 17): Replica set internal auth blocking rogue mongod. */
const clusterAuthSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="mkC1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="8" y="6" width="690" height="200" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="26" y="34" font-size="18" font-weight="800" fill="#1f6b40">Replica Set — members authenticate each other</text>

  <rect x="28" y="58" width="184" height="122" rx="12" fill="#fff" stroke="#336791" stroke-width="3"/>
  <text x="120" y="92" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Primary</text>
  <text x="120" y="120" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">mongod-1</text>
  <text x="120" y="158" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ keyFile / x.509</text>

  <rect x="304" y="46" width="204" height="66" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="406" y="74" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Secondary 1</text>
  <text x="406" y="99" text-anchor="middle" font-size="16" fill="#555">✓ matching key/cert</text>

  <rect x="304" y="124" width="204" height="66" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="406" y="152" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Secondary 2</text>
  <text x="406" y="177" text-anchor="middle" font-size="16" fill="#555">✓ matching key/cert</text>

  <line x1="214" y1="100" x2="298" y2="82" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mkC1)"/>
  <line x1="214" y1="140" x2="298" y2="158" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mkC1)"/>
  <text x="256" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">oplog</text>

  <rect x="526" y="70" width="154" height="96" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="603" y="104" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Mutual</text>
  <text x="603" y="128" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Check</text>
  <text x="603" y="152" text-anchor="middle" font-size="16" fill="#555">trusted only</text>

  <line x1="766" y1="110" x2="704" y2="110" stroke="#c0392b" stroke-width="4" stroke-dasharray="6 4"/>
  <circle cx="735" cy="110" r="18" fill="#c0392b"/>
  <text x="735" y="117" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">✗</text>

  <rect x="772" y="28" width="330" height="162" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="937" y="64" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Rogue mongod</text>
  <text x="937" y="96" text-anchor="middle" font-size="17" fill="#333">claims “I am a secondary”</text>
  <text x="937" y="122" text-anchor="middle" font-size="17" fill="#333">tries to copy the entire oplog</text>
  <text x="937" y="166" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">✗ REJECTED (no valid key/cert)</text>
</svg>`;

/* Thin-stroke 24x24 icons for icards. */
const icoAlert = iconSvg('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>', '#b85a2b');
const icoUserPlus = iconSvg('<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="17" y1="11" x2="23" y2="11"/>', '#336791');
const icoCheck = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f');
const icoLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#336791');
const icoKey = iconSvg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.8 12.2 8.7-8.7"/><path d="M16 7l2 2"/><path d="M18.5 4.5l2 2"/>', '#b85a2b');
const icoEyeOff = iconSvg('<path d="M17.9 17.9A10.1 10.1 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.1-5.9"/><path d="M9.9 4.2A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2"/><line x1="1" y1="1" x2="23" y2="23"/>', '#2f7d4f');
const icoSliders = iconSvg('<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>', '#c0392b');
const icoServer = iconSvg('<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><line x1="6" y1="6.5" x2="6.01" y2="6.5"/><line x1="6" y1="17.5" x2="6.01" y2="17.5"/>', '#336791');
const icoLog = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 9 — Security', bai: '9.2' }, [
  {
    cover: true,
    t: 'Authentication, users, roles<br>&amp; least privilege',
    sub: '--auth · localhost exception · custom roles · SCRAM · keyFile<br>Locking down MongoDB 8.0 from the very first user.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
<ul>
<li>Bootstrap the <b>first admin user</b> with ${c('--auth')} and the <b>localhost exception</b></li>
<li>Create <b>one account per application</b> using built-in and <b>custom roles</b></li>
<li>Hide sensitive fields with a <b>view</b>, and avoid the hidden trap inside ${c('readWrite')}</li>
<li>Debug ${c('authSource')}, <b>SCRAM-SHA-256</b>, server logs, and special characters in passwords</li>
<li>Authenticate replica set members to each other with ${c('keyFile')} or ${c('x.509')}</li>
</ul>
${box('Default is wide open', `MongoDB ships with both authentication and authorization <b>OFF</b>. The lab instance from Lesson 0.2 accepts anyone who reaches ${c('127.0.0.1:47017')}.`, 'do2')}`,
  },

  {
    t: 'Everyday example: an office building with key cards',
    body: `
${officeKeycardsSvg()}
<p style="font-size:22px;margin:0">The front desk checks <b>who you are</b> (authentication); your card opens only <b>allowed doors</b> (authorization). On day one with no cards yet, only someone physically inside may print the first master card.</p>
${two(
  box('Least privilege', 'Give every app and team the <b>smallest set of doors</b> it needs — never hand out the master key.', 'xanh'),
  box('One-shot printer', 'Once that very first card exists, the printer locks and only works for authenticated card holders.', 'lam'),
)}`,
  },

  {
    t: 'Authentication vs Authorization — the two gates',
    giua: true,
    body: `
${twoGatesSvg()}
${two(
  box('How to turn it on', `Start ${c('mongod')} with ${c('--auth')} or set ${c('security.authorization: enabled')} in ${c('mongod.conf')}.`, 'lam'),
  box('Role & privilege model', `A <b>role</b> is a set of privileges. One <b>privilege</b> = ${c('resource (db, collection)')} + ${c('actions')}. Roles can inherit other roles.`, 'xanh'),
)}`,
  },

  {
    t: 'Localhost exception — bootstrapping the first admin',
    body: `
${localhostSvg()}
${two(
  box('Make the 1st user an admin', `Grant ${c('root')} or ${c('userAdminAnyDatabase')} in ${c('admin')}, then log in as it for every command afterward — the exception closes immediately.`, 'xanh'),
  box('Docker port gotcha', `Connecting via a published host port arrives from Docker’s gateway IP — <b>not</b> localhost. Always use ${c('docker exec')} inside the container.`, 'lam'),
)}`,
  },

  {
    t: 'Localhost exception in action',
    body: `
${term(`$ docker run --rm --network host mongo:8.0 mongosh --quiet "mongodb://127.0.0.1:47023/admin" \\
    --eval 'db.createUser({ user: "quantri", pwd: "x", roles: ["root"] })'
MongoServerError: Command createUser requires authentication

$ docker exec mgo-auth mongosh --quiet admin --eval 'db.getUsers().users.length'
MongoServerError: not authorized on admin to execute command { usersInfo: 1, …, $db: "admin" }

$ docker exec mgo-auth mongosh --quiet admin \\
    --eval 'db.createUser({ user: "quantri", pwd: "Quan-Tri-2026-rat-dai", roles: ["root"] }).ok'
1

$ docker exec mgo-auth mongosh --quiet admin --eval 'db.createUser({ user: "thu2", pwd: "y", roles: [] })'
MongoServerError: Command createUser requires authentication`, { sm: true, title: 'terminal · MongoDB 8.0 with --auth', hl: [3, 6, 10, 13] })}
${two(
  box('Only create 1st user or role', `Even inside the container, ${c('db.getUsers()')} is refused — only creating the first user or role succeeds (${c('1')}).`, 'xanh'),
  box('Closes immediately', `The second ${c('createUser')} without logging in fails with ${c('requires authentication')}.`, 'do2'),
)}`,
  },

  {
    t: 'One account per application',
    body: `
${bang(['Account', 'Role (db)', 'Connection URI (lab passwords — never reuse)'], [
  [c('quantri'), `${c('root')} in ${c('admin')}`, c('mongodb://quantri:…@localhost:27017/ctshop?authSource=admin')],
  [c('ctshopApi'), `${c('readWrite')} on ${c('ctshop')}`, `${c('mongodb://ctshopApi:…@localhost:27017/ctshop')} (default authSource)`],
  [c('baoCao'), `${c('read')} on ${c('ctshop')}`, c('mongodb://baoCao:…@localhost:27017/ctshop')],
], { co: 18, crit: true })}
${term(`quantri> db.createUser({ user: 'ctshopApi', pwd: 'Api-Ct-Shop-2026-dai',
           roles: [{ role: 'readWrite', db: 'ctshop' }] }).ok
1
quantri> db.createUser({ user: 'baoCao', pwd: 'Bao-Cao-2026-dai',
           roles: [{ role: 'read', db: 'ctshop' }] }).ok
1
baocao> db.runCommand({ connectionStatus: 1 }).authInfo
{
  authenticatedUsers: [ { user: 'baoCao', db: 'ctshop' } ],
  authenticatedUserRoles: [ { role: 'read', db: 'ctshop' } ]
}`, { sm: true, title: 'mongosh · create per-app users & inspect connectionStatus', hl: [3, 6, 9, 10] })}`,
  },

  {
    t: 'Proving isolation: ctshopApi vs baoCao',
    body: `
${term(`ctshopapi> db.orders.insertOne({ _id: 2, customerId: 2, total: 99000 }).acknowledged
true
ctshopapi> db.dropDatabase()
MongoServerError: not authorized on ctshop to execute command { dropDatabase: 1, …, $db: "ctshop" }
ctshopapi> db.getSiblingDB('admin').getUsers()
MongoServerError: not authorized on admin to execute command { usersInfo: 1, …, $db: "admin" }
ctshopapi> db.getSiblingDB('khac').x.insertOne({})
MongoServerError: not authorized on khac to execute command { insert: "x", …, $db: "khac" }`, { sm: true, title: 'ctshopApi (readWrite on ctshop)', hl: [2, 4, 6, 8] })}
${term(`baocao> db.orders.countDocuments()
2
baocao> db.orders.deleteMany({})
MongoServerError: not authorized on ctshop to execute command { delete: "orders", …, $db: "ctshop" }`, { sm: true, title: 'baoCao (read on ctshop)', hl: [2, 4] })}
${box('Read the error message', `MongoDB names the exact db and command (${c('not authorized on ctshop … { dropDatabase: 1 }')}). Run ${c('connectionStatus')} first whenever an authorization error surprises you.`, 'lam')}`,
  },

  {
    t: 'Built-in roles at a glance',
    body: `
${bang(['Built-in role', 'Allows', 'Use it for'], [
  [c('read'), 'find, aggregate, listCollections …', 'Reports, BI tools, read-only dashboards'],
  [c('readWrite'), 'read + insert, update, remove, <b>createIndex, dropCollection</b> …', 'Convenient — often <b>more</b> than an API needs'],
  [`${c('dbAdmin')} / ${c('dbOwner')}`, 'Schema, indexes, stats / everything on one database', 'Migration jobs — <b>not</b> the running app'],
  [`${c('clusterMonitor')} · ${c('backup')} · ${c('restore')}`, 'Read metrics · mongodump · mongorestore', 'Monitoring agent (9.1) &amp; backup job (Ch 10)'],
  [`${c('root')} · ${c('userAdminAnyDatabase')}`, 'Everything · manage all users', 'Humans in emergencies — <b>never</b> in an app URI'],
], { co: 19, crit: true, hl: [1, 4] })}
${box('Rule of thumb', 'Separate accounts for <b>apps</b>, <b>migrations</b>, <b>backups</b>, <b>monitoring</b>, and <b>humans</b>. Give each the narrowest role that still gets the job done.', 'xanh')}`,
  },

  {
    t: 'Hiding fields: a view + a custom role',
    body: `
${viewRoleSvg()}
${box('Collection-level privileges only', `MongoDB cannot restrict access per field in a role. Expose a read-only <b>view</b> projecting safe fields (${c('name, city')}) and grant ${c('find')} only on the view. For cryptographic field protection, use client-side field encryption (Lesson 9.4).`, 'lam')}`,
  },

  {
    t: 'View + custom role in action',
    body: `
${term(`quantri> db.createView('khachCongKhai', 'customers', [{ $project: { name: 1, city: 1 } }]).ok
1
quantri> db.createRole({ role: 'chamSocKhach', privileges: [
...   { resource: { db: 'ctshop', collection: 'khachCongKhai' }, actions: ['find'] },
...   { resource: { db: 'ctshop', collection: 'orders' }, actions: ['find', 'update'] }
... ], roles: [] }).ok
1
quantri> db.createUser({ user: 'cskh', pwd: 'Cham-Soc-2026-dai', roles: ['chamSocKhach'] }).ok
1`, { sm: true, title: 'quantri — create view, custom role & user cskh', hl: [2, 7, 9] })}
${term(`cskh> db.khachCongKhai.find().toArray()
[ { _id: 1, name: 'An', city: 'Huế' }, { _id: 2, name: 'Bình', city: 'Đà Nẵng' } ]
cskh> db.customers.find().toArray()
MongoServerError: not authorized on ctshop to execute command { find: "customers", … }
cskh> db.orders.updateOne({ _id: 1 }, { $set: { note: 'goi lai' } }).modifiedCount
1
cskh> db.orders.deleteOne({ _id: 1 })
MongoServerError: not authorized on ctshop to execute command { delete: "orders", … }`, { sm: true, title: 'cskh — verified boundaries', hl: [2, 4, 6, 8] })}`,
  },

  {
    t: 'The readWrite trap — and a custom API role',
    body: `
${readWriteTrapSvg()}
${two(
  term(`ctshopapi> db.tam.drop()
true
ctshopapi> db.tam.createIndex({ x: 1 })
x_1`, { sm: true, title: 'With readWrite — dangerous', hl: [2, 4] }),
  term(`ctshopapi> db.orders.find({},{_id:1}).toArray().length
2
ctshopapi> db.orders.drop()
MongoServerError: not authorized on ctshop
  to execute command { drop: "orders", … }`, { sm: true, title: 'With ungDungCtShop — safe', hl: [2, 4, 5] }),
)}
${box('Separate schema changes from runtime traffic', `An API needs only <b>find, insert, update, remove</b>. Indexes &amp; collections belong to a migration account run during deploys (Lesson 8.3 turned ${c('autoIndex')} off for the same reason).`, 'lam')}`,
  },

  {
    t: 'Custom API role & the root-in-.env trap',
    body: `
${term(`quantri> db.createRole({ role: 'ungDungCtShop', privileges: [
...   { resource: { db: 'ctshop', collection: '' }, actions: ['find', 'insert', 'update', 'remove'] }
... ], roles: [] }).ok
1
quantri> db.updateUser('ctshopApi', { roles: ['ungDungCtShop'] })
{ ok: 1 }`, { sm: true, title: 'quantri — create custom API role (collection: "" = all collections in ctshop)', hl: [2, 4, 6] })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>${c('root')} pasted into every app’s ${c('.env')}</b></p>
<p style="font-size:19px;margin:8px 0 0">One user from ${c('MONGO_INITDB_ROOT_USERNAME')} shared by every service. Any bug, leaked log, or injection lets an attacker <b>drop every database</b> and create new admin users.</p>`,
  `<p style="font-size:20px;margin:0"><b>One least-privilege account per app &amp; env</b></p>
<p style="font-size:19px;margin:8px 0 0">Different passwords for <b>dev, staging, prod</b>; custom CRUD role (${c('ungDungCtShop')}) for the API; separate migration account for deploys.</p>`,
  '✗ Wrong — the #1 shortcut',
  '✓ Right — production standard',
)}
${box('What collection: "" means', `An empty collection string grants the four actions on <b>every collection inside ${c('ctshop')}</b> — while still blocking all other databases.`, 'lam')}`,
  },

  {
    t: 'authSource, wrong passwords & server logs',
    body: `
${term(`$ mongosh "mongodb://ctshopApi:Api-Ct-Shop-2026-dai@127.0.0.1:47023/ctshop?authSource=admin" …
MongoServerError: Authentication failed.
$ mongosh "mongodb://ctshopApi:sai@127.0.0.1:47023/ctshop" --eval 1
MongoServerError: Authentication failed.`, { sm: true, title: 'Client sees the EXACT same error for wrong authSource and wrong password', hl: [2, 4] })}
${term(`{"t":"2026-11-24T04:12:05.254+00:00","user":"ctshopApi","db":"admin","client":"172.17.0.1:50676",
 "error":"UserNotFound: Could not find user \\"ctshopApi\\" for db \\"admin\\""}
{"t":"2026-11-24T04:12:05.770+00:00","user":"ctshopApi","db":"ctshop","client":"172.17.0.1:50700",
 "error":"AuthenticationFailed: SCRAM authentication failed, storedKey mismatch"}`, { sm: true, title: 'docker logs mgo-auth | grep "Failed to authenticate" | jq', hl: [2, 4] })}
${two(
  box('Intentional ambiguity', 'Returning the exact same message stops attackers from probing which usernames exist — never trust the client error alone.', 'lam'),
  box('Debug in the server log first', `A user lives in the db where it was created (${c('authSource')}). Check the log (${c('UserNotFound')} vs ${c('storedKey mismatch')}) before rotating passwords.`, 'xanh'),
)}`,
  },

  {
    t: 'How SCRAM-SHA-256 works (and what it does not do)',
    giua: true,
    body: `
${scramSvg()}
${two(
  box('What SCRAM-SHA-256 protects', 'Salted challenge-response: the password <b>never travels on the wire</b>, and both client and server prove identity.', 'xanh'),
  box('What it does NOT protect', 'After login succeeds, queries and customer documents travel in plain text unless you enable <b>TLS</b> (Lesson 9.4).', 'do2'),
)}`,
  },

  {
    t: 'Passwords with special characters in URIs',
    body: `
${term(`$ mongosh "mongodb://worker:Ab@c:d/2026@127.0.0.1:47023/ctshop" --eval 'db.orders.countDocuments()'
MongoRuntimeError: Unable to parse c:d with URL
$ node -e 'console.log(encodeURIComponent("Ab@c:d/2026"))'
Ab%40c%3Ad%2F2026
$ mongosh "mongodb://worker:Ab%40c%3Ad%2F2026@127.0.0.1:47023/ctshop" --eval 'db.orders.countDocuments()'
2`, { sm: true, title: 'Strong passwords contain @ : / — URI delimiters break parsing', hl: [2, 4, 6] })}
${js(`// Node.js — load credentials from env / secret manager, NEVER hardcode or commit to git
import { MongoClient } from 'mongodb';
const u = encodeURIComponent(process.env.MONGO_USER);      // encode @ : / ? # [ ] %
const p = encodeURIComponent(process.env.MONGO_PASSWORD);
const uri = \`mongodb://\${u}:\${p}@db.noi-bo:27017/ctshop?authSource=ctshop\`;
const client = new MongoClient(uri, { appName: 'ctshop-api' });`, { sm: true, hl: [3, 4] })}
${box('Other languages & options', `Use ${c('URLEncoder')} in Java, or pass username and password as separate driver options instead of embedding them in the URI.`, 'lam')}`,
  },

  {
    t: 'Between servers: keyFile and x.509',
    body: `
${clusterAuthSvg()}
${bang(['Mechanism', 'How it works', 'When to use'], [
  [c('keyFile'), `Same random secret file on every member (permissions ${c('400')}); starting with ${c('--keyFile')} also enables authorization`, 'Simple internal replica sets'],
  [c('x.509'), 'Unique TLS certificate per cluster member (ties directly into TLS from Lesson 9.4)', '<b>Production standard</b>'],
], { co: 18, crit: true })}
${box('Chapter 7 warning', 'Local Docker Compose files in Chapter 7 omit both because they sit on a private Docker network with no published ports — <b>never copy them to a real server as-is</b>.', 'do2')}`,
  },

  {
    t: 'Attacker’s view & on the job',
    body: `
${icards([
  [icoAlert, 'Attacker’s view — how URIs leak', `${c('.env')} pushed to public GitHub, URIs logged at startup, secrets baked into Docker images. Bots scan GitHub for ${c('mongodb+srv://')} continuously.`],
  [icoShield, 'Blast radius & defenses', `${c('root')} = whole cluster; custom API role = data exposed, no drops/new users (+ private network blocks remote login). Use secret managers, ${c('git-secrets')}, rotate fast, one user per app.`],
  [icoUserPlus, 'On the job — new service onboarding', `Create user in the service’s own db, minimal custom role, password via ${c('openssl rand -base64 24')} in secret manager, separate prod ticket.`],
  [icoCheck, 'Document & prove in audits', `Add a README line describing the role. When a client’s security team audits, run ${c('db.getUsers({ showPrivileges: true })')} as proof.`],
], 2, { fs: 18 })}
${box('Defense in depth', 'A stolen connection string alone should never be game over: combine <b>least-privilege roles</b> + <b>private networking</b> + <b>secrets outside git</b> + <b>per-app revocation</b>.', 'xanh')}`,
  },

  {
    t: 'Exercise: delivery app & password URI',
    body: `
${steps([
  `Create user ${c('giaoHang')} for the delivery app: it may read ${c('orders')} where ${c("status: 'SHIPPED'")} with <b>only</b> ${c('_id, address, phone, items')}, and may update ${c('status')}. Which objects do you need?`,
  `Password policy generates ${c('P@ss:w0rd/#1')}. Write the URI for user ${c('app')} on ${c('db.noi-bo:27017/ctshop')}.`,
])}
${box('Suggested answers', `<p style="margin:0 0 8px"><b>1)</b> View ${c('donGiao')} on ${c('orders')}: ${c("[{ $match: { status: 'SHIPPED' } }, { $project: { address: 1, phone: 1, items: 1 } }]")} + custom role granting ${c('find')} on ${c('donGiao')} and ${c('update')} on ${c('orders')}. <i>Views are read-only, so the app itself must filter ${c("status: 'SHIPPED'")} and restrict updates to ${c('status')} — MongoDB roles cannot restrict updates per field.</i></p>
<p style="margin:0"><b>2)</b> ${c("encodeURIComponent('P@ss:w0rd/#1')")} → ${c('P%40ss%3Aw0rd%2F%231')} ⇒ ${c('mongodb://app:P%40ss%3Aw0rd%2F%231@db.noi-bo:27017/ctshop')}</p>`, 'xanh')}
${box('Full 40-min lab', `In the web lesson, also spin up your own ${c('--auth')} container and prove with 5 commands what ${c('ctshopApi')} and ${c('baoCao')} can and cannot do.`, 'lam')}`,
  },

  {
    t: 'Check yourself',
    giua: true,
    body: `
<ol>
<li>What is the <b>localhost exception</b> — when does it close, and why does connecting through a Docker-published port fail?</li>
<li>Why is ${c('readWrite')} risky for a backend API — and how do you stop a team from seeing customer phone numbers?</li>
<li>After a deploy, the app fails with ${c('Authentication failed.')}. What are your debugging steps?</li>
</ol>
${box('Answers', `<b>1)</b> With auth on and 0 users, a real localhost connection may create only the first user or role; it closes the moment one exists. A Docker port arrives via the bridge gateway IP, not localhost.<br>
<b>2)</b> ${c('readWrite')} allows ${c('dropCollection')} &amp; ${c('createIndex')} — use a custom CRUD role (${c('find/insert/update/remove')}). Hide fields via a <b>view</b> + ${c('find')} on the view (or client-side encryption, 9.4).<br>
<b>3)</b> Check ${c('authSource')} matches the user’s db, verify URI percent-encoding and environment secrets, and read the <b>server log</b> (${c('UserNotFound')} vs ${c('storedKey mismatch')}).`, 'xanh')}`,
  },

  {
    t: 'Summary',
    body: `
${icards([
  [icoLock, 'Enable --auth first', `Create the 1st admin from inside the machine via the localhost exception, then log in for everything else.`],
  [icoKey, 'Least privilege per app', `One account per app &amp; env (different dev/staging/prod passwords); never ${c('root')} in an app.`],
  [icoSliders, 'Replace readWrite', `${c('readWrite')} can drop collections &amp; build indexes — use a custom role: ${c('find/insert/update/remove')}.`],
  [icoEyeOff, 'Hide fields with views', `Privileges are per collection; expose a projecting view and grant ${c('find')} on the view only.`],
  [icoLog, 'authSource & encoding', `Match ${c('authSource')} to the user’s db, percent-encode special chars, and read server logs on auth errors.`],
  [icoServer, 'Cluster member auth', `Authenticate replica set &amp; shard members to each other using ${c('keyFile')} or ${c('x.509')}.`],
], 3, { fs: 17 })}
${box('Next lessons', '<b>9.3 — NoSQL injection</b> (why least privilege matters when queries go wrong) · <b>9.4 — TLS &amp; encryption</b> (protecting traffic on the wire and sensitive fields beyond views).', 'lam')}`,
  },
]);
