/**
 * mgo-08-3 — MongoDB · Chapter 8 · Lesson 8.3 "Mongoose in production: transactions, discriminators, indexes".
 * Nguồn: ngu-canh/bai-web.html. Mọi mã và output chạy thật lấy từ bài web.
 */
import { lamDeck, js, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, layers, flow, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-08-3',
  code: 'MGO 8.3',
  title: 'Mongoose in production: transactions, discriminators, indexes',
  sub: 'Transactions · discriminators · autoIndex/syncIndexes · error mapping · optimisticConcurrency · bufferCommands · CVE-2024-53900',
};

const NODE_T = 'terminal · Node.js · Mongoose';

/* SVG 0: Ẩn dụ phòng công chứng — tập hồ sơ (session) vs trang rơi ngoài tủ. */
const notarySvg = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <path d="M24,48 L24,22 Q24,14 32,14 L236,14 Q244,14 250,22 L268,48 Z" fill="#e08a1e"/>
  <text x="142" y="37" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">SESSION FOLDER</text>
  <rect x="24" y="46" width="584" height="218" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>

  <rect x="50" y="66" width="250" height="134" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="175" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Page 1 · Create order</text>
  <text x="175" y="126" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">{ session }</text>
  <line x1="76" y1="150" x2="274" y2="150" stroke="#d8e2ec" stroke-width="4" stroke-linecap="round"/>
  <line x1="76" y1="168" x2="230" y2="168" stroke="#d8e2ec" stroke-width="4" stroke-linecap="round"/>

  <rect x="332" y="66" width="250" height="134" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="457" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Page 2 · Update stock</text>
  <text x="457" y="126" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">{ session }</text>
  <line x1="358" y1="150" x2="556" y2="150" stroke="#d8e2ec" stroke-width="4" stroke-linecap="round"/>
  <line x1="358" y1="168" x2="512" y2="168" stroke="#d8e2ec" stroke-width="4" stroke-linecap="round"/>

  <rect x="50" y="214" width="532" height="36" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="316" y="238" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Notary stamps ALL pages together — or discards ALL</text>

  <text x="649" y="160" text-anchor="middle" font-size="22" font-weight="800" fill="#888">vs</text>

  <rect x="690" y="18" width="396" height="246" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3.5"/>
  <text x="888" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">CABINET  (outside folder)</text>

  <rect x="714" y="64" width="348" height="114" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="734" y="76" width="308" height="90" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="888" y="104" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Stray page — NO session!</text>
  <text x="888" y="130" text-anchor="middle" font-size="16" fill="#262626" font-family="Menlo,monospace">Don.create([{ ... }])</text>
  <text x="888" y="154" text-anchor="middle" font-size="16" fill="#555">filed straight into DB</text>

  <rect x="714" y="192" width="348" height="58" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <rect x="853" y="202" width="70" height="7" rx="3.5" fill="#336791"/>
  <text x="888" y="236" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Survives even when cancelled!</text>
</svg>`;

/* SVG 1: Luồng session trong connection.transaction(cb) — trong vs ngoài tập hồ sơ. */
const txFlowSvg = () => `<svg viewBox="0 0 1110 345" width="1110" height="345" font-family="Arial">
  <defs>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="8" y="88" width="265" height="145" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="140" y="128" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">connection</text>
  <text x="140" y="154" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">.transaction(cb)</text>
  <text x="140" y="186" text-anchor="middle" font-size="16" fill="#555">opens session folder</text>
  <text x="140" y="210" text-anchor="middle" font-size="16" fill="#555">auto-retries conflicts</text>
  <path d="M205,233 C205,286 75,286 75,238" fill="none" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arB)"/>
  <text x="145" y="314" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">retries TransientTransactionError</text>

  <path d="M273,130 L334,82" stroke="#2f7d4f" stroke-width="3.2" marker-end="url(#arG)"/>
  <path d="M273,192 L334,250" stroke="#c0392b" stroke-width="3.2" marker-end="url(#arR)"/>

  <rect x="340" y="14" width="405" height="138" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="542" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">INSIDE THE FOLDER  ({ session })</text>
  <text x="542" y="76" text-anchor="middle" font-size="16" fill="#262626" font-family="Menlo,monospace">Don.create([{...}], { session })</text>
  <text x="542" y="102" text-anchor="middle" font-size="16" fill="#262626" font-family="Menlo,monospace">Kho.updateOne(..., { session })</text>
  <text x="542" y="132" text-anchor="middle" font-size="16" fill="#1f6b40">invisible until commit; undone on abort</text>

  <rect x="340" y="184" width="405" height="138" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="542" y="214" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">OUTSIDE THE FOLDER  (no session)</text>
  <text x="542" y="246" text-anchor="middle" font-size="16" fill="#262626" font-family="Menlo,monospace">Don.create([{...}])  // forgot!</text>
  <text x="542" y="276" text-anchor="middle" font-size="17" fill="#555">auto-committed immediately to DB</text>
  <text x="542" y="304" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">survives abort → orphan order D2</text>

  <line x1="745" y1="83" x2="804" y2="83" stroke="#2f7d4f" stroke-width="3.2" marker-end="url(#arG)"/>
  <line x1="745" y1="253" x2="804" y2="253" stroke="#c0392b" stroke-width="3.2" marker-end="url(#arR)"/>

  <rect x="810" y="14" width="292" height="138" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="956" y="52" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">cb returns → COMMIT</text>
  <text x="956" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">cb throws  → ABORT</text>
  <text x="956" y="118" text-anchor="middle" font-size="16" fill="#555">session calls move together</text>

  <rect x="810" y="184" width="292" height="138" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="956" y="226" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">DB keeps orphan D2</text>
  <text x="956" y="260" text-anchor="middle" font-size="17" fill="#555">no error thrown —</text>
  <text x="956" y="288" text-anchor="middle" font-size="17" fill="#555">user still sees “cancelled”</text>
</svg>`;

/* SVG 2: Discriminators — nhiều model con chia sẻ một collection. */
const discSvg = () => `<svg viewBox="0 0 1110 215" width="1110" height="215" font-family="Arial">
  <defs>
    <marker id="dAr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="45" width="230" height="125" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="123" y="80" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Base model: TT</text>
  <text x="123" y="110" text-anchor="middle" font-size="16" fill="#555">shared: don, soTien</text>
  <text x="123" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">sees ALL kinds (2)</text>

  <line x1="238" y1="88" x2="290" y2="56" stroke="#b85a2b" stroke-width="3" marker-end="url(#dAr)"/>
  <line x1="238" y1="128" x2="290" y2="160" stroke="#b85a2b" stroke-width="3" marker-end="url(#dAr)"/>

  <rect x="295" y="8" width="280" height="92" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="435" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">The  (kind: "the")</text>
  <text x="435" y="61" text-anchor="middle" font-size="16" fill="#555">adds: so4Cuoi</text>
  <text x="435" y="85" text-anchor="middle" font-size="16" fill="#7a3d12" font-family="Menlo,monospace">filter: { kind: "the" }</text>

  <rect x="295" y="115" width="280" height="92" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="435" y="143" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Vi  (kind: "vi")</text>
  <text x="435" y="168" text-anchor="middle" font-size="16" fill="#555">adds: nhaCungCap</text>
  <text x="435" y="192" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">filter: { kind: "vi" }</text>

  <line x1="575" y1="54" x2="629" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#dAr)"/>
  <line x1="575" y1="161" x2="629" y2="156" stroke="#b85a2b" stroke-width="3" marker-end="url(#dAr)"/>

  <rect x="635" y="8" width="467" height="199" rx="12" fill="#fff" stroke="#336791" stroke-width="3"/>
  <text x="868" y="35" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">One collection (polymorphic pattern)</text>
  <rect x="652" y="48" width="433" height="66" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="668" y="75" font-size="16" fill="#262626" font-family="Menlo,monospace">{ don: 1, soTien: 500000,</text>
  <text x="668" y="100" font-size="16" fill="#b85a2b" font-weight="700" font-family="Menlo,monospace">  kind: "the", so4Cuoi: "4242" }</text>
  <rect x="652" y="126" width="433" height="66" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="668" y="153" font-size="16" fill="#262626" font-family="Menlo,monospace">{ don: 2, soTien: 120000,</text>
  <text x="668" y="178" font-size="16" fill="#1f6b40" font-weight="700" font-family="Menlo,monospace">  kind: "vi", nhaCungCap: "momo" }</text>
</svg>`;

/* SVG 3: Hai thảm hoạ index ở production — autoIndex và syncIndexes. */
const indexDisasterSvg = () => `<svg viewBox="0 0 1110 215" width="1110" height="215" font-family="Arial">
  <defs>
    <marker id="iArO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="iArR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="6" width="540" height="203" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="276" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1. autoIndex: true  (default)</text>
  <rect x="26" y="52" width="96" height="30" rx="6" fill="#336791"/><text x="74" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Pod 1</text>
  <rect x="26" y="92" width="96" height="30" rx="6" fill="#336791"/><text x="74" y="113" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Pod 2</text>
  <rect x="26" y="132" width="96" height="30" rx="6" fill="#336791"/><text x="74" y="153" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Pod 3</text>
  <line x1="122" y1="67" x2="298" y2="96" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#iArO)"/>
  <line x1="122" y1="107" x2="298" y2="107" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#iArO)"/>
  <line x1="122" y1="147" x2="298" y2="118" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#iArO)"/>
  <text x="210" y="62" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">createIndex()</text>
  <rect x="306" y="54" width="220" height="106" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="416" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">200M-doc</text>
  <text x="416" y="112" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">prod collection</text>
  <text x="416" y="140" text-anchor="middle" font-size="16" fill="#555">competes w/ traffic</text>
  <text x="276" y="191" text-anchor="middle" font-size="16" fill="#555">Every new pod triggers an index build on startup</text>

  <rect x="564" y="6" width="540" height="203" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="834" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2. syncIndexes()  on deploy</text>
  <rect x="582" y="52" width="172" height="108" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="668" y="76" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">DB before</text>
  <text x="668" y="101" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">_id_</text>
  <text x="668" y="123" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">email_1</text>
  <text x="668" y="145" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">dba_city_sdt</text>
  <line x1="754" y1="106" x2="894" y2="106" stroke="#c0392b" stroke-width="3" marker-end="url(#iArR)"/>
  <text x="824" y="92" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">syncIndexes()</text>
  <rect x="902" y="52" width="186" height="108" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="995" y="76" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">DB after</text>
  <text x="995" y="101" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">_id_</text>
  <text x="995" y="123" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">email_1</text>
  <text x="995" y="145" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" text-decoration="line-through" font-family="Menlo,monospace">dba_city_sdt</text>
  <text x="834" y="191" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">DBA's emergency index dropped → slow query returns</text>
</svg>`;

/* SVG 5: Hai tab sửa cùng tài liệu — mặc định vs optimisticConcurrency. */
const optLockSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <rect x="6" y="6" width="1098" height="46" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="35" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">t0: Tab A &amp; Tab B both load { ten:"An", sdt:"0111", diaChi:"HN", __v: 0 }</text>

  <rect x="6" y="64" width="540" height="148" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="276" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">optimisticConcurrency: false  (default)</text>
  <text x="24" y="120" font-size="16" fill="#333">t1: Tab A saves sdt="0999" → $set { sdt } (__v stays 0)</text>
  <text x="24" y="146" font-size="16" fill="#333">t2: Tab B saves diaChi="Đà Nẵng" → succeeds</text>
  <rect x="22" y="162" width="508" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="276" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Same field edited? Later save silently overwrites!</text>

  <rect x="564" y="64" width="540" height="148" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="834" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">optimisticConcurrency: true</text>
  <text x="582" y="120" font-size="16" fill="#333">t1: Tab A saves sdt="0999" → checks __v:0, sets __v:1</text>
  <text x="582" y="146" font-size="16" font-weight="700" fill="#c0392b">t2: Tab B saves diaChi with stale __v:0 → BLOCKED</text>
  <rect x="580" y="162" width="508" height="36" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="834" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Throws VersionError → HTTP 409 → client reloads</text>
</svg>`;

/* SVG 6: bufferCommands: treo 10 giây vs hỏng nhanh 0 giây. */
const bufferSvg = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs>
    <marker id="bArR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="bArG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <text x="6" y="34" font-size="17" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">bufferCommands: true</text>
  <text x="6" y="58" font-size="16" fill="#666">(default)</text>
  <rect x="250" y="12" width="630" height="50" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="565" y="43" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Requests hang 10.0 s in buffer — backlog piles up</text>
  <line x1="880" y1="37" x2="914" y2="37" stroke="#c0392b" stroke-width="3" marker-end="url(#bArR)"/>
  <rect x="920" y="12" width="182" height="50" rx="8" fill="#c0392b"/>
  <text x="1011" y="43" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Timeout (10 s)</text>

  <text x="6" y="116" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">bufferCommands: false</text>
  <text x="6" y="140" font-size="16" fill="#1f6b40">(fail fast)</text>
  <rect x="250" y="94" width="28" height="50" rx="6" fill="#2f7d4f"/>
  <text x="290" y="125" font-size="17" font-weight="800" fill="#1f6b40">0.0 s</text>
  <line x1="342" y1="119" x2="386" y2="119" stroke="#2f7d4f" stroke-width="3" marker-end="url(#bArG)"/>
  <rect x="392" y="94" width="234" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="509" y="125" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Immediate HTTP 503</text>
  <line x1="626" y1="119" x2="668" y2="119" stroke="#2f7d4f" stroke-width="3" marker-end="url(#bArG)"/>
  <rect x="674" y="94" width="428" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="888" y="125" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Load balancer routes to healthy pod</text>

  <line x1="250" y1="160" x2="880" y2="160" stroke="#bfbfbf" stroke-width="2"/>
  <text x="250" y="180" text-anchor="middle" font-size="16" fill="#666">0 s</text>
  <text x="565" y="180" text-anchor="middle" font-size="16" fill="#666">5 s</text>
  <text x="880" y="180" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">10 s</text>
</svg>`;

/* SVG 7: Chuỗi tấn công CVE-2024-53900 ($where lọt qua populate match). */
const cveFlowSvg = () => `<svg viewBox="0 0 1110 170" width="1110" height="170" font-family="Arial">
  <defs>
    <marker id="cAr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="14" width="242" height="142" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="127" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">1. Attacker</text>
  <text x="127" y="80" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">GET /don?loc=</text>
  <text x="127" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">{"$where":"..."}</text>
  <text x="127" y="138" text-anchor="middle" font-size="16" fill="#666">raw query string</text>

  <line x1="248" y1="85" x2="286" y2="85" stroke="#c0392b" stroke-width="3" marker-end="url(#cAr)"/>

  <rect x="292" y="14" width="242" height="142" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="413" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2. Express API</text>
  <text x="413" y="80" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">JSON.parse(loc)</text>
  <text x="413" y="108" text-anchor="middle" font-size="16" fill="#555">passed straight into</text>
  <text x="413" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">populate({ match })</text>

  <line x1="534" y1="85" x2="572" y2="85" stroke="#c0392b" stroke-width="3" marker-end="url(#cAr)"/>

  <rect x="578" y="14" width="242" height="142" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="699" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Mongoose &lt; 8.8.3</text>
  <text x="699" y="82" text-anchor="middle" font-size="16" fill="#333">$where reaches DB</text>
  <text x="699" y="110" text-anchor="middle" font-size="16" fill="#555">(&lt; 8.9.5 for nested</text>
  <text x="699" y="134" text-anchor="middle" font-size="16" fill="#555">$where — CVE-2025)</text>

  <line x1="820" y1="85" x2="858" y2="85" stroke="#c0392b" stroke-width="3" marker-end="url(#cAr)"/>

  <rect x="864" y="14" width="240" height="142" rx="12" fill="#c0392b"/>
  <text x="984" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">4. Server impact</text>
  <text x="984" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#ffe5e2">DoS: sleep(300)</text>
  <text x="984" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#ffe5e2">Blind email leak</text>
  <text x="984" y="138" text-anchor="middle" font-size="16" fill="#ffd1cc">JS engine runs it</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 8 — From applications', bai: '8.3' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Mongoose in production:<br>transactions, discriminators,<br>indexes',
    sub: 'What breaks only under real load —<br>and a real CVE reproduced on the lab.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: icards([
      [iconSvg('<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>', '#336791'),
        'Transactions & session', 'Why a forgotten <code class="i">{ session }</code> leaves orphan writes — and <code class="i">transactionAsyncLocalStorage</code>.'],
      [iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="8.5" y="14" width="7" height="7" rx="1"/>', '#2f7d4f'),
        'Discriminators', 'Multiple document kinds in one collection, compound index order, and immutable type keys.'],
      [iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>', '#c0392b'),
        'autoIndex & syncIndexes', 'Why startup index builds stall traffic and <code class="i">syncIndexes()</code> silently drops DBA indexes.'],
      [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 8v4"/><path d="M12 16h.01"/>', '#e08a1e'),
        '400 & 409, not 500', 'Map <code class="i">11000</code>, <code class="i">ValidationError</code>, <code class="i">CastError</code>, <code class="i">VersionError</code> in one middleware.'],
      [iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791'),
        'Locking & buffering', 'Why <code class="i">__v</code> is not optimistic locking, and how to prevent the 10-second <code class="i">bufferCommands</code> hang.'],
      [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#c0392b'),
        'CVE-2024-53900', 'Reproducing <code class="i">$where</code> injection through <code class="i">populate match</code> — and three layers of defence.'],
    ], 3, { fs: 18 }) +
    box('Builds on earlier lessons', 'Lesson <b>6.2</b> covered transaction concepts, <code class="i">withTransaction</code>, and retries; Lesson <b>8.2</b> covered schema paths. Here we focus on what only surfaces when a Mongoose app runs for real.', 'lam'),
  },

  /* 3. Everyday picture: notary and the folder */
  {
    t: 'Everyday picture: a notary and the folder',
    body: `${notarySvg()}
<p style="font-size:23px;margin:0">In Mongoose, the folder is the <b>session</b>. Every operation belonging to the transaction must carry <code class="i" style="white-space:nowrap">{ session }</code> — forget it once, and that call becomes a stray page filed outside the folder.</p>
${two(
  box('Inside the folder = { session }', 'Operations carrying <code class="i" style="white-space:nowrap">{ session }</code> commit or roll back together as one atomic unit.', 'xanh'),
  box('Page in the cabinet = forgotten session', 'A call without <code class="i" style="white-space:nowrap">{ session }</code> auto-commits at once and survives abort → an <b>orphan document</b>.', 'do2'),
)}`,
  },

  /* 4. Transactions: how the session folder works */
  {
    t: 'Transactions: how the session folder works',
    body: `${txFlowSvg()}
${box('Mongoose quirk to remember', '<code class="i">Model.create([{ ma, sp, sl }], { session })</code> requires the <b>first argument to be an array</b> whenever you pass options like <code class="i">{ session }</code>.', 'lam')}`,
  },

  /* 5. The forgotten session — real lab run */
  {
    t: 'The forgotten session — real lab run',
    body: runMongo(`// From _demo/node/s08-mg-tx.mjs (stock = 3: D1×2, D2×2 fails, D3×1)
await mongoose.connection.transaction(async (session) => {
  await Don.create([{ ma, sp, sl }], { session });         // array required!
  const r = await Kho.updateOne({ _id: sp, ton: { $gte: sl } }, { $inc: { ton: -sl } }, { session });
  if (r.modifiedCount === 0) throw new Error(\`hết hàng \${sp}\`); // throws → abort
});`, `$ node node/s08-mg-tx.mjs
Đủ session: D1×2: đã đặt | D2×2: hủy (hết hàng SP017) | D3×1: đã đặt
   tồn kho 0 | đơn trong DB: D1, D3
QUÊN session ở Don.create: D1×2: đã đặt | D2×2: hủy (hết hàng SP017) | D3×1: đã đặt
   tồn kho 0 | đơn trong DB: D1, D2, D3
QUÊN session + transactionAsyncLocalStorage: D1×2: đã đặt | D2×2: hủy (hết hàng SP017) | D3×1: đã đặt
   tồn kho 0 | đơn trong DB: D1, D3`, { hl: [3, 5], hlOut: [5, 7], title: NODE_T }) +
    box('Silent corruption — and the Mongoose ≥ 8.4 fix', 'Without <code class="i">{ session }</code>, the user still sees “cancelled” while unpaid order <b>D2</b> stays in the DB — no error anywhere. Turning on <code class="i">mongoose.set(\'transactionAsyncLocalStorage\', true)</code> makes run 3 right again.', 'do2'),
  },

  /* 6. Transaction traps: AsyncLocalStorage & side effects */
  {
    t: 'Transaction traps: side effects & AsyncLocalStorage',
    body: vsd(
      js(`await mongoose.connection.transaction(async (s) => {
  await Don.create([order], { session: s });
  await sendEmail(order.email);  // ✘ runs 2–3×!
  await chargeCard(order.total); // ✘ double charge!
});`, { sm: true, hl: [3, 4] }) +
      `<p style="font-size:18px;margin:8px 0 0"><code class="i">connection.transaction()</code> retries on transient errors (Lesson 6.2 counted <b>~270 runs for 40 orders</b>).</p>`,
      js(`await mongoose.connection.transaction(async (s) => {
  await Don.create([order], { session: s });
  await Outbox.create([{ kind: 'mail', order }],
    { session: s });
});
await sendEmail(order.email);    // ✓ after commit`, { sm: true, hl: [3, 6] }) +
      `<p style="font-size:18px;margin:8px 0 0">Run external calls <b>after</b> commit resolves, or write an <b>outbox</b> document inside the transaction and send later.</p>`,
      '✗ Side effects inside the callback',
      '✓ After commit — or via an outbox'
    ) +
    two(
      box('Enable in every new project (≥ 8.4)', '<code class="i">mongoose.set(\'transactionAsyncLocalStorage\', true)</code> uses Node’s <code class="i">AsyncLocalStorage</code> to attach the session to every Mongoose op inside <code class="i">connection.transaction()</code>.', 'xanh'),
      box('What AsyncLocalStorage cannot cover', 'Raw driver calls (<code class="i">Model.collection.…</code>) and async work started outside the callback still run <b>outside</b> the transaction unless given <code class="i">{ session }</code>.', 'do2'),
    ),
  },

  /* 7. Discriminators */
  {
    t: 'Discriminators: several kinds, one collection',
    body: `${discSvg()}
${term(`$ node node/s08-mg-prod.mjs   # section 1
1. trong DB: [{"don":1,"soTien":500000,"kind":"the","so4Cuoi":"4242"},
              {"don":2,"soTien":120000,"kind":"vi","nhaCungCap":"momo"}]
   The.countDocuments() = 1 | TT.countDocuments() = 2 | The.find().getFilter() = {"kind":"the"}`, { sm: true, hl: [4], title: NODE_T })}
${two(
  box('Compound index order (Lesson 4.3)', 'Put <code class="i">kind</code> <b>first</b> in compound indexes used by per-kind queries so MongoDB slices directly to that discriminator.', 'lam'),
  box('Treat the discriminator key as data', 'The value (<code class="i">"the"</code>, <code class="i">"vi"</code>) lives in <b>every document</b> — you cannot rename it later without a database migration.', ''),
)}`,
  },

  /* 8. autoIndex & syncIndexes */
  {
    t: 'autoIndex & syncIndexes: a deploy drops an index',
    body: `${indexDisasterSvg()}
${term(`$ node node/s08-mg-prod.mjs   # section 2
2. autoIndex khi model khởi tạo: tạo index email trên 50.000 tài liệu mất 169 ms;
   index: _id_, dba_city_sdt, email_1
   diffIndexes() = {"toDrop":["dba_city_sdt"],"toCreate":[]}
   syncIndexes() xoá: ["dba_city_sdt"] ⇒ còn _id_, email_1`, { sm: true, hl: [4, 5], title: NODE_T })}
${box('Mongoose API docs warning', '<code class="i">Model.syncIndexes()</code> <i>“will drop any indexes that are not defined in the model’s schema except the _id index.”</i> Never put it blindly in your startup script.', 'do2')}`,
  },

  /* 9. Production index workflow */
  {
    t: 'Production index workflow',
    body: `${flow([
      { t: 'Schema = truth', s: 'declare all indexes', mau: '#336791' },
      { t: 'CI: diffIndexes()', s: 'catch unexpected drops', mau: '#e08a1e' },
      { t: 'Deploy migration', s: 'build indexes safely', mau: '#2f7d4f' },
      { t: 'autoIndex: false', s: 'fast pod startup', mau: '#b85a2b' },
    ], { h: 130, fs: 19 })}
${bang(['Strategy', 'What happens', 'Production risk', 'Use when'], [
  [c('autoIndex: true'), 'Creates schema indexes on model init', 'Every pod restart builds indexes against live traffic', 'Local dev / tests only'],
  [c('syncIndexes()'), 'Forces DB to match schema exactly', 'Drops DBA-created indexes missing from schema', 'Controlled cleanup only'],
  [c('autoIndex: false') + ' + migration', 'CI runs ' + c('diffIndexes()') + '; pipeline builds indexes', 'Zero surprise builds or silent index drops', '<b>Production standard</b>'],
], { crit: true, co: 19, hl: [2] })}
${box('Close the loop with DBAs', 'Every index a DBA adds to fix a production slowdown goes <b>straight back into the schema</b> so the schema stays the single source of truth (Lesson 3.4).', 'xanh')}`,
  },

  /* 10. Errors that mean something */
  {
    t: 'Errors that mean something: 400 and 409, not 500',
    body: js(`// Express 5 error middleware — map library errors once
app.use((err, req, res, next) => {
  if (err?.code === 11000)
    return res.status(409).json({ loi: 'da-ton-tai', truong: Object.keys(err.keyValue ?? {})[0] });
  if (err?.name === 'ValidationError')
    return res.status(400).json({ loi: 'du-lieu-sai', truong: Object.keys(err.errors) });
  if (err?.name === 'CastError') return res.status(400).json({ loi: 'sai-kieu', truong: err.path });
  if (err?.name === 'VersionError') return res.status(409).json({ loi: 'da-bi-sua' });
  console.error(err); res.status(500).json({ loi: 'loi-may-chu' }); // never leak err.message
});`, { sm: true, hl: [3, 4, 8, 9] }) +
    term(`$ node node/s08-mg-prod.mjs   # section 3
3. tạo email trùng ⇒ {"status":409,"body":{"loi":"đã tồn tại","truong":"email"}}`, { sm: true, hl: [2], title: NODE_T }) +
    two(
      box('Unique index decides races (8.2)', 'Two concurrent sign-ups with the same email hit code <code class="i">11000</code> → clean <b>409 Conflict</b> for the loser. Let the unique index decide, not a <code class="i">findOne</code> check.', 'xanh'),
      box('Never return raw err.message', 'Raw errors leak <b>collection names</b>, <b>index names</b>, and sometimes the duplicate value itself. Log internally; return safe status codes.', 'do2'),
    ),
  },

  /* 11. __v is not optimistic locking */
  {
    t: '__v is not optimistic locking',
    body: `${optLockSvg()}
${term(`$ node node/s08-mg-prod.mjs   # section 4
4. optimisticConcurrency:false ⇒ tab b lưu được, DB: {"ten":"An","sdt":"0999","diaChi":"Đà Nẵng","__v":0}
   optimisticConcurrency:true ⇒ tab b bị chặn: VersionError — No matching document found
     for id "<id>" version 0 modifiedPaths "diaChi"`, { sm: true, hl: [3, 4], title: NODE_T })}
${box('Why __v alone does not protect you', 'Mongoose <code class="i">save()</code> only <code class="i">$set</code>s modified paths (unlike Spring Data’s full document replace), and default <code class="i">__v</code> only increments on certain array changes. Turn on <code class="i">optimisticConcurrency: true</code> (Lesson 6.1) to stop silent overwrites.', 'lam')}`,
  },

  /* 12. bufferCommands */
  {
    t: 'bufferCommands: the ten-second hang',
    body: `${bufferSvg()}
${term(`$ node node/s08-mg-dem.mjs
bufferCommands:true ⇒ request chờ 10.0 s rồi: MongooseError — Operation \`xes.find()\`
  buffering timed out after 10000ms
bufferCommands:false ⇒ request chờ 0.0 s rồi: MongooseError — Cannot call \`xes.find()\`
  before initial connection is complete if \`bufferCommands = false\`. …`, { sm: true, hl: [2, 4], title: NODE_T })}
${two(
  box('Production startup recipe', '1) <code class="i">await mongoose.connect()</code> before <code class="i">listen()</code> · 2) <code class="i">bufferCommands: false</code> (or short <code class="i">bufferTimeoutMS</code>) · 3) <code class="i">/health</code> checks <code class="i">mongoose.connection.readyState</code>.', 'xanh'),
  box('Spot the hidden trap: xes!', 'Mongoose auto-pluralised model <code class="i">X</code> into collection <code class="i">xes</code>. Always pass the <b>explicit collection name</b> when defining a model.', ''),
)}`,
  },

  /* 13. Hacker corner: CVE-2024-53900 */
  {
    t: 'Hacker corner: CVE-2024-53900 — $where via populate',
    body: `${cveFlowSvg()}
${js(`// From _demo/cve-2024-53900/thu.mjs — filter orders by customer city
// GET /don?loc={"city":"Huế"}
const r = await Don.find({ _id: { $lte: 5 } })
  .populate({ path: 'customerId', match: JSON.parse(req.query.loc), select: 'name city' }) // ✘ raw!
  .lean();`, { sm: true, hl: [4] })}
${two(
  box('CVE-2024-53900 · CVSS 9.1 (Critical)', 'Published <b>2 Dec 2024</b>: Mongoose &lt; <b>8.8.3</b> allowed <code class="i">$where</code> inside <code class="i">populate()</code> <code class="i">match</code> → search injection &amp; server-side JS execution.', 'do2'),
  box('CVE-2025-23061 · Incomplete fix', 'Published <b>15 Jan 2025</b>: six weeks later, a <b>nested</b> <code class="i">$where</code> still slipped past the first patch — fully fixed in Mongoose <b>8.9.5</b>.', ''),
)}`,
  },

  /* 14. Lab reproduction: 8.8.2 vs 9.13.0 */
  {
    t: 'Lab reproduction: Mongoose 8.8.2 vs 9.13.0',
    body: term(`$ node cve-2024-53900/thu.mjs
8.8.2 loc={"city":"Huế"} ⇒ 1/5 đơn còn khách, 22 ms
8.8.2 loc={"$where":"sleep(300) || true"} ⇒ 5/5 đơn còn khách, 1507 ms
8.8.2 loc={"$where":"this.email.startsWith('kh8')"} ⇒ 1/5 đơn còn khách, 6 ms`, { sm: true, hl: [3, 4], title: 'terminal · Mongoose 8.8.2 (vulnerable)' }) +
    term(`$ node cve-2024-53900/thu.mjs node/node_modules/mongoose/index.js
9.13.0 loc={"city":"Huế"} ⇒ 1/5 đơn còn khách, 19 ms
9.13.0 loc={"$where":"sleep(300) || true"} ⇒ chặn: Cannot use $where filter with populate() match
9.13.0 loc={"$where":"this.email.startsWith('kh8')"} ⇒ chặn: Cannot use $where filter with populate() match`, { sm: true, hl: [3, 4], title: 'terminal · Mongoose 9.13.0 (patched)' }) +
    two(
      box('Attack 1 — Denial of Service (1507 ms)', '<code class="i">sleep(300)</code> ran across 5 customers = <b>1.5 s</b> for one tiny request. Parallel hits exhaust MongoDB’s JS engine and read tickets (Lesson 8.1).', 'do2'),
      box('Attack 2 — Blind injection (email leak)', '<code class="i">select: \'name city\'</code> hides <code class="i">email</code> — yet <code class="i">this.email.startsWith(\'kh8\')</code> extracts every customer’s email character-by-character via yes/no counts.', 'do2'),
    ),
  },

  /* 15. npm audit & three layers of defence */
  {
    t: 'npm audit & three layers of defence',
    body: `${layers([
      { t: '1 · Validate inputs', s: 'never pass raw req.query', mau: '#2f7d4f', ben: 'Build filters from whitelisted fields (9.3)' },
      { t: '2 · Patch & audit', s: 'Mongoose ≥ 8.9.5 / 9.x', mau: '#336791', ben: 'Keep ODM current; run npm audit in CI' },
      { t: '3 · Server hardening', s: 'mongod --noscripting', mau: '#e08a1e', ben: 'Disable server JS so $where fails (5.5)' },
    ], { bh: 62, gap: 22, fs: 20 })}
${term(`$ cd cve-2024-53900 && npm audit 2>&1 | grep -E '^(mongoose|Severity|Mongoose)|vulnerabilit'
mongoose  8.0.0-rc0 - 8.24.6
Severity: critical
Mongoose search injection vulnerability - https://github.com/advisories/GHSA-m7xq-9374-9rvx
Mongoose: Prototype pollution in mongoose update casting via __proto__-prefixed dotted path …
… (9 advisories total: sanitizeFilter bypasses, discriminator __t: 'constructor', …)
1 critical severity vulnerability
$ cd node && npm audit
found 0 vulnerabilities`, { sm: true, hl: [3, 7, 9], title: 'terminal · npm audit (8.8.2 vs 9.13.0)' })}`,
  },

  /* 16. At work: first week audit */
  {
    t: 'At work: first-week audit of a Mongoose project',
    body: `<div style="zoom:0.88">${steps([
      `${c('grep -rn "transaction(\\|startSession" src/')} — verify every op carries ${c('{ session }')} (or ${c('transactionAsyncLocalStorage')} is on).`,
      `${c('grep -rn "syncIndexes\\|autoIndex" src/')} — check if deploys can stall startup or drop DBA indexes.`,
      `Read the <b>error middleware</b> — confirm ${c('11000')}, ${c('ValidationError')}, ${c('CastError')}, ${c('VersionError')} map to 400/409 without leaking ${c('err.message')}.`,
      `Check ${c('bufferCommands')} & startup — ${c('await mongoose.connect()')} before ${c('listen()')}, and ${c('/health')} checks ${c('readyState')}.`,
      `Run ${c('npm ls mongoose')} and ${c('npm audit')} — catch outdated ODM versions and known CVEs early.`,
      `Search for ${c('req.query')} / ${c('req.body')} passed into ${c('find')}, ${c('match')}, or ${c('populate')} — flag unsanitised filter objects.`,
    ])}</div>` +
    box('Deliverable that earns trust fast', 'Write findings as a <b>short list ranked by severity</b>, each paired with a reproduction from this lesson. A one-hour audit catches most production Mongoose bugs on day one.', 'xanh'),
  },

  /* 17. Interview radar */
  {
    t: 'Interview radar: 5 production questions',
    body: bang(['Topic', 'Interviewer asks', 'Strong answer'], [
      ['Transactions', 'How to run one & #1 bug?', `${c('connection.transaction(async session => …)')} with ${c('{ session }')} on every call; forgetting it runs outside the tx. Enable ${c('transactionAsyncLocalStorage')}.`],
      ['Discriminators', 'What are they for?', 'Multiple doc types in one collection via a type key (' + c('kind') + '/' + c('__t') + '); base model sees all, child model auto-filters by kind.'],
      ['autoIndex', 'Keep it on in production?', 'Usually <b>off</b>; build indexes in controlled migrations. Warn that ' + c('syncIndexes()') + ' drops any DB index missing from the schema.'],
      ['__v key', 'What does __v do?', 'Increments only on certain array edits — <b>not</b> full optimistic locking. Enable ' + c('optimisticConcurrency: true') + ' for stale-write checks.'],
      ['ODM CVE', 'Seen a real ODM vuln?', '<b>CVE-2024-53900 / CVE-2025-23061</b>: ' + c('$where') + ' via ' + c('populate match') + ' (&lt; 8.9.5). Fix: upgrade, whitelist filter fields, ' + c('--noscripting') + '.'],
    ], { crit: true, co: 18 }) +
    box('Interview tip', 'Cite a <b>concrete failure mode</b> (orphan doc D2, dropped DBA index, 10 s hang, blind email leak) instead of reciting API docs.', 'lam'),
  },

  /* 18. Practice & solutions */
  {
    t: 'Practice: CI index gate & patching the API',
    body: two(
      cot(
        box('Exercise 1 — CI diffIndexes() gate', 'Exit with code <code class="i">1</code> if any model’s <code class="i">diffIndexes()</code> reports a non-empty <code class="i">toDrop</code> (run against staging).', 'lam'),
        js(`let bad = false;
for (const m of Object.values(mongoose.models)) {
  const d = await m.diffIndexes();
  if (d.toDrop.length) {
    console.log(m.modelName, d);
    bad = true;
  }
}
process.exit(bad ? 1 : 0);`, { sm: true, hl: [3, 4, 9] }),
      ),
      cot(
        box('Exercise 2 — Patch without upgrading', 'Accept only <code class="i">?city=Huế</code> from a whitelist and build <code class="i">match</code> yourself — value only, never an operator.', 'xanh'),
        js(`const THANH_PHO = [
  'Hà Nội', 'Huế', 'Đà Nẵng', 'TP.HCM'
];
const city = req.query.city;
if (typeof city !== 'string' ||
    !THANH_PHO.includes(city)) {
  return res.status(400).end();
}
// .populate({ path: 'customerId', match: { city } })`, { sm: true, hl: [5, 6, 9] }),
      ),
    ) +
    box('More in the 45-min lab', '<b>(3)</b> Add <code class="i">Email.create()</code> inside the tx callback and throw a fake <code class="i">TransientTransactionError</code> once — compare duplicates with vs without session. <b>(4)</b> Test <code class="i">bufferTimeoutMS: 500</code> behind a load balancer.', ''),
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why can a rolled-back transaction still leave an order in MongoDB — and what are the <b>two ways</b> to prevent it?</li>
<li>Why is putting <code class="i">Model.syncIndexes()</code> in a production startup script dangerous?</li>
<li>Why didn’t default <code class="i">__v</code> stop two tabs from silently overwriting each other’s edit to the same field?</li>
</ol>
${box('Answers', '<b>1)</b> A call missed <code class="i">{ session }</code> and auto-committed outside the transaction; pass <code class="i">{ session }</code> on every call and enable <code class="i">transactionAsyncLocalStorage</code> (≥ 8.4). <b>2)</b> It drops every DB index not declared in the schema (except <code class="i">_id</code>), deleting DBA emergency indexes. <b>3)</b> Default <code class="i">__v</code> only bumps on certain array edits — enable <code class="i">optimisticConcurrency: true</code> and map <code class="i">VersionError</code> to 409.', 'xanh')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary',
    giua: true,
    body: `<ul>
<li><b>Transactions</b>: every op needs <code class="i">{ session }</code>; turn on <code class="i">transactionAsyncLocalStorage</code>; keep side effects outside the callback</li>
<li><b>Discriminators</b>: polymorphic pattern in one collection; put <code class="i">kind</code> first in compound indexes</li>
<li><b>Indexes</b>: <code class="i">autoIndex: false</code> in prod, migrate via pipeline, check <code class="i">diffIndexes()</code> in CI; <code class="i">syncIndexes()</code> drops extra indexes</li>
<li><b>Errors</b>: map <code class="i">11000</code> / <code class="i">Validation</code> / <code class="i">Cast</code> / <code class="i">Version</code> to 409/400; never leak <code class="i">err.message</code></li>
<li><b>Locking &amp; buffering</b>: use <code class="i">optimisticConcurrency</code>; <code class="i">bufferCommands: false</code> avoids 10 s hangs</li>
<li><b>Security (CVE-2024-53900)</b>: never pass client objects into filters, upgrade Mongoose + <code class="i">npm audit</code>, disable server JS (<code class="i">--noscripting</code>)</li>
</ul>
${box('Done when', 'Your project’s transactions carry their session, indexes are owned by the schema and a migration, library errors map cleanly to 400/409, and <code class="i">npm audit</code> is clean.', 'lam')}`,
  },
]);
