/**
 * nst-02-1 — NestJS · Chapter 2 · Lesson 2.1 "Inversion of control from zero: write a 60-line DI container"
 * Nguồn: ngu-canh/bai-web.html (2.1 — The cook does not go shopping). Output thật chạy trên Node.js v22.23.5.
 */
import { lamDeck, ts, term, runTs, bang, two, box, steps, icards, iconSvg, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-02-1',
  code: 'NEST 2.1',
  title: 'Inversion of control from zero',
  sub: 'Write a 60-line DI container',
};

/* SVG 1 — Bếp nhà hàng: nấu ở nhà tự đi chợ vs đầu bếp nhà hàng nhận nguyên liệu. */
const kitchen = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs>
    <marker id="mkR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mkO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="8" y="8" width="474" height="248" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="245" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Home cook (no IoC)</text>
  <rect x="26" y="66" width="124" height="82" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="88" y="106" text-anchor="middle" font-size="30">🧑‍🍳</text>
  <text x="88" y="135" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Decide</text>
  <line x1="152" y1="107" x2="178" y2="107" stroke="#c0392b" stroke-width="3" marker-end="url(#mkR)"/>
  <rect x="183" y="66" width="124" height="82" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="245" y="106" text-anchor="middle" font-size="30">🛒</text>
  <text x="245" y="135" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Buy fish</text>
  <line x1="309" y1="107" x2="335" y2="107" stroke="#c0392b" stroke-width="3" marker-end="url(#mkR)"/>
  <rect x="340" y="66" width="124" height="82" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="402" y="106" text-anchor="middle" font-size="30">🍳</text>
  <text x="402" y="135" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Cook</text>
  <text x="245" y="190" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Builds its own dependencies</text>
  <text x="245" y="222" text-anchor="middle" font-size="16" fill="#666">Locked to one market — hard to swap in tests</text>

  <rect x="506" y="8" width="596" height="248" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="804" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Restaurant kitchen (Inversion of Control)</text>
  <rect x="528" y="66" width="204" height="88" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="630" y="104" text-anchor="middle" font-size="30">📦</text>
  <text x="630" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Supply manager</text>
  <line x1="734" y1="110" x2="846" y2="110" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#mkO)"/>
  <text x="790" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">delivers</text>
  <text x="790" y="134" text-anchor="middle" font-size="16" fill="#555">200 g salmon</text>
  <rect x="854" y="66" width="226" height="88" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="967" y="104" text-anchor="middle" font-size="30">👨‍🍳</text>
  <text x="967" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Chef (your service)</text>
  <text x="804" y="190" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Declares what it needs — container delivers it</text>
  <text x="804" y="222" text-anchor="middle" font-size="16" fill="#555">Test day: hand over plastic fish → recipe stays unchanged</text>
</svg>`;

/* SVG 2 — Kiến trúc bên trong container 52 dòng: 2 bảng Map + động cơ get(). */
const containerArch = () => `<svg viewBox="0 0 1110 325" width="1110" height="325" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="12" width="332" height="300" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="174" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">dangKy (Registrations)</text>
  <text x="174" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">Map&lt;Token, Provider&gt;</text>
  <rect x="26" y="90" width="296" height="58" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="42" y="116" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#245077">useClass</text>
  <text x="42" y="138" font-size="16" fill="#555">read metadata &amp; new Class(...)</text>
  <rect x="26" y="162" width="296" height="58" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="42" y="188" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">useValue</text>
  <text x="42" y="210" font-size="16" fill="#555">ready object, config, or test fake</text>
  <rect x="26" y="234" width="296" height="58" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="42" y="260" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">useFactory</text>
  <text x="42" y="282" font-size="16" fill="#555">call fn(...inject) on demand</text>

  <line x1="342" y1="162" x2="398" y2="162" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <text x="370" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">recipe</text>

  <rect x="404" y="34" width="302" height="256" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="70" text-anchor="middle" font-size="21" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">get(token, duong)</text>
  <text x="428" y="110" font-size="18" fill="#333">1. Return cached if in daTao</text>
  <text x="428" y="144" font-size="18" fill="#333">2. Throw if token in duong</text>
  <text x="428" y="178" font-size="18" fill="#333">3. Look up recipe in dangKy</text>
  <text x="428" y="212" font-size="18" fill="#333">4. Resolve deps &amp; build</text>
  <rect x="426" y="234" width="258" height="38" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="555" y="259" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">duong = in-progress path</text>

  <line x1="708" y1="126" x2="764" y2="126" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <text x="736" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">save</text>
  <line x1="764" y1="202" x2="710" y2="202" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#arG)"/>
  <text x="736" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">hit</text>

  <rect x="770" y="12" width="332" height="300" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="936" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">daTao (Singleton cache)</text>
  <text x="936" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">Map&lt;Token, unknown&gt;</text>
  <rect x="788" y="96" width="296" height="52" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="936" y="128" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">Db → dbInstance</text>
  <rect x="788" y="164" width="296" height="52" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="936" y="196" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">Logger → sharedLog</text>
  <rect x="788" y="232" width="296" height="52" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="936" y="264" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">'GIO_MO_CUA' → '07:00–21:00'</text>
</svg>`;

/* SVG 3 — Gộp design:paramtypes và @Inject(token) thành danh sách token cuối cùng. */
const metaMerge = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs>
    <marker id="mmA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <text x="10" y="26" font-size="18" font-weight="800" fill="#404040">Example: RoomsService(repo: RoomsRepo, log: Logger, @Inject('GIO_MO_CUA') gio: string)</text>

  <text x="10" y="78" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#245077">design:paramtypes</text>
  <rect x="280" y="48" width="254" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="407" y="77" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#245077">[0] RoomsRepo</text>
  <rect x="556" y="48" width="254" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="683" y="77" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#245077">[1] Logger</text>
  <rect x="832" y="48" width="268" height="46" rx="8" fill="#f5f5f5" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="966" y="77" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#777">[2] String (ignored)</text>

  <text x="10" y="144" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">@Inject metadata</text>
  <rect x="280" y="114" width="254" height="44" rx="8" fill="#fafafa" stroke="#ccc" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="407" y="142" text-anchor="middle" font-size="16" fill="#888">undefined</text>
  <rect x="556" y="114" width="254" height="44" rx="8" fill="#fafafa" stroke="#ccc" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="683" y="142" text-anchor="middle" font-size="16" fill="#888">undefined</text>
  <rect x="832" y="114" width="268" height="44" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="966" y="142" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">[2] 'GIO_MO_CUA'</text>

  <line x1="407" y1="160" x2="407" y2="184" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mmA)"/>
  <line x1="683" y1="160" x2="683" y2="184" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mmA)"/>
  <line x1="966" y1="160" x2="966" y2="184" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mmA)"/>

  <text x="10" y="218" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">thamSo (resolved)</text>
  <rect x="280" y="188" width="254" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="407" y="218" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">get(RoomsRepo)</text>
  <rect x="556" y="188" width="254" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="683" y="218" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">get(Logger)</text>
  <rect x="832" y="188" width="268" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="966" y="218" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">get('GIO_MO_CUA')</text>
</svg>`;

/* SVG 4 — Đồ thị phụ thuộc dự án khoá học + thứ tự duyệt sâu DFS (lá trước). */
const depGraph = () => `<svg viewBox="0 0 1110 365" width="1110" height="365" font-family="Arial">
  <defs>
    <marker id="dgB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="dgG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="dgO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="14" y="100" width="228" height="58" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="128" y="136" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">BookingsService</text>

  <rect x="304" y="34" width="224" height="58" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="416" y="70" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">RoomsService</text>

  <rect x="304" y="172" width="224" height="68" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="416" y="202" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Logger</text>
  <text x="416" y="226" text-anchor="middle" font-size="16" fill="#1f6b40">1 singleton, 2 consumers</text>

  <rect x="592" y="14" width="214" height="54" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="699" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">RoomsRepo</text>

  <rect x="592" y="102" width="214" height="64" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="699" y="131" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">'GIO_MO_CUA'</text>
  <text x="699" y="154" text-anchor="middle" font-size="16" fill="#666">useFactory</text>

  <rect x="872" y="14" width="214" height="54" rx="12" fill="#eef4fa" stroke="#245077" stroke-width="3"/>
  <text x="979" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Db (leaf)</text>

  <line x1="244" y1="118" x2="299" y2="72" stroke="#336791" stroke-width="3" marker-end="url(#dgB)"/>
  <line x1="244" y1="142" x2="299" y2="196" stroke="#2f7d4f" stroke-width="3" marker-end="url(#dgG)"/>
  <line x1="416" y1="94" x2="416" y2="167" stroke="#2f7d4f" stroke-width="3" marker-end="url(#dgG)"/>
  <line x1="530" y1="54" x2="587" y2="42" stroke="#336791" stroke-width="3" marker-end="url(#dgB)"/>
  <line x1="530" y1="74" x2="587" y2="122" stroke="#e08a1e" stroke-width="3" marker-end="url(#dgO)"/>
  <line x1="808" y1="41" x2="867" y2="41" stroke="#336791" stroke-width="3" marker-end="url(#dgB)"/>

  <rect x="10" y="266" width="1090" height="90" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="28" y="294" font-size="17" font-weight="800" fill="#b85a2b">DFS creation order (leaves first):</text>
  <rect x="26" y="308" width="104" height="36" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="78" y="332" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">1. Db</text>
  <line x1="132" y1="326" x2="152" y2="326" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#dgO)"/>
  <rect x="156" y="308" width="152" height="36" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="232" y="332" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">2. RoomsRepo</text>
  <line x1="310" y1="326" x2="330" y2="326" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#dgO)"/>
  <rect x="334" y="308" width="124" height="36" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="396" y="332" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">3. Logger</text>
  <line x1="460" y1="326" x2="480" y2="326" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#dgO)"/>
  <rect x="484" y="308" width="174" height="36" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="571" y="332" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">4. GIO_MO_CUA</text>
  <line x1="660" y1="326" x2="680" y2="326" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#dgO)"/>
  <rect x="684" y="308" width="174" height="36" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="771" y="332" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">5. RoomsService</text>
  <line x1="860" y1="326" x2="880" y2="326" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#dgO)"/>
  <rect x="884" y="308" width="198" height="36" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="983" y="332" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">6. BookingsService</text>
</svg>`;

/* SVG 5 — Interface bị xoá lúc biên dịch thành Object trong metadata. */
const interfaceErase = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs>
    <marker id="ieA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ieR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="14" width="342" height="156" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="179" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">TypeScript source</text>
  <text x="179" y="84" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">interface Mailer { gui() }</text>
  <text x="179" y="114" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">constructor(m: Mailer)</text>
  <text x="179" y="148" text-anchor="middle" font-size="16" fill="#555">exists at compile time only</text>

  <line x1="352" y1="92" x2="404" y2="92" stroke="#b85a2b" stroke-width="3" marker-end="url(#ieA)"/>
  <text x="378" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">tsc</text>

  <rect x="410" y="14" width="322" height="156" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="571" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Emitted JS metadata</text>
  <text x="571" y="84" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">design:paramtypes</text>
  <text x="571" y="118" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#c0392b">[ Object ]</text>
  <text x="571" y="148" text-anchor="middle" font-size="16" fill="#b85a2b">Mailer is completely erased</text>

  <line x1="734" y1="92" x2="786" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#ieR)"/>
  <text x="760" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">get()</text>

  <rect x="792" y="14" width="310" height="156" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="947" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">DI Container</text>
  <text x="947" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">✗ Cannot look up "Object"</text>
  <text x="947" y="122" text-anchor="middle" font-size="16" fill="#555">Fix: @Inject('MAILER')</text>
  <text x="947" y="148" text-anchor="middle" font-size="16" fill="#555">or use a class / abstract class</text>
</svg>`;

/* SVG 6 — Đi làm thật: Express nối tay tự new/require vs Constructor DI. */
const onTheJob = () => `<svg viewBox="0 0 1110 230" width="1110" height="230" font-family="Arial">
  <defs>
    <marker id="ojR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ojO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ojG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="10" width="484" height="210" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="250" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Legacy Express (hidden coupling)</text>
  <rect x="26" y="68" width="112" height="54" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="82" y="101" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Route</text>
  <line x1="140" y1="95" x2="174" y2="95" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ojR)"/>
  <rect x="180" y="68" width="122" height="54" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="241" y="101" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Service</text>
  <line x1="304" y1="95" x2="338" y2="95" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ojR)"/>
  <rect x="344" y="68" width="132" height="54" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="410" y="101" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">new DB/Mail</text>
  <text x="250" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Direct require() &amp; new() chains</text>
  <text x="250" y="192" text-anchor="middle" font-size="16" fill="#666">Client asks for tests → hard to isolate</text>

  <line x1="502" y1="115" x2="594" y2="115" stroke="#b85a2b" stroke-width="4" marker-end="url(#ojO)"/>
  <text x="548" y="92" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">Spot every</text>
  <text x="548" y="144" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">new()</text>

  <rect x="604" y="10" width="498" height="210" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="853" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Constructor DI (Express or NestJS)</text>
  <rect x="622" y="68" width="130" height="54" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="687" y="101" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Real / Fake</text>
  <line x1="754" y1="95" x2="786" y2="95" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ojG)"/>
  <rect x="792" y="68" width="134" height="54" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="859" y="101" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Container</text>
  <line x1="928" y1="95" x2="960" y2="95" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ojG)"/>
  <rect x="964" y="68" width="122" height="54" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1025" y="101" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Service</text>
  <text x="853" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Swap real DB for a fake in 1 line</text>
  <text x="853" y="192" text-anchor="middle" font-size="16" fill="#555">Zero edits inside business logic</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 2 — Modules and the DI', bai: '2.1' }, [
  {
    cover: true,
    t: 'Inversion of control from zero:<br>write a 60-line DI container',
    sub: 'The cook does not go shopping — build singletons,<br>tokens, factories, and cycle detection in 52 lines.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
<ul>
<li><b>Inversion of control (IoC)</b> &amp; <b>dependency injection (DI)</b>: constructor parameters vs calling ${c('new')} inside</li>
<li>Build a real <b>52-line DI container</b>: ${c('useClass')}, ${c('useValue')}, ${c('useFactory')}, singletons, and cycle detection</li>
<li>Walk a <b>dependency graph depth-first</b> and swap dependencies with fakes for tests</li>
<li>See why TypeScript ${c('interface')} erases to ${c('Object')} — and why two cyclic classes crash in <b>ESM (TDZ)</b></li>
<li>Map our 52 lines directly to <b>NestJS’s real container</b> so every DI error reads like plain language</li>
</ul>
${box('From Chapter 1', `Chapter 1 ended with a 62-line mini Nest whose ${c('taoDoiTuong')} quietly created services. That one line is the heart of Nest — today we grow it into a real DI container.`, 'lam')}`,
  },

  {
    t: 'Everyday picture: a restaurant kitchen',
    body: `
${kitchen()}
<p style="font-size:22px;margin:0">A restaurant cook never leaves the stove to shop: they declare <em>“200 g of salmon”</em> and prepared ingredients arrive at the station. On test day you can hand them plastic fish — the recipe does not change.</p>
${two(
  box('Inversion of Control (IoC)', 'The object stops creating what it depends on and <b>declares</b> it instead.', 'lam'),
  box('The Container', 'The kitchen supply manager who knows how to obtain and <b>deliver</b> every dependency.', 'xanh'),
)}`,
  },

  {
    t: 'Experiment 1: new inside vs constructor parameter',
    body: `
${vsd(
  ts(`// OrderService "shops" for itself
class OrderService {
  private mail = new MailService();
  datHang(email: string) {
    this.mail.gui(email, 'Đơn #1 đã nhận');
    return 'ok';
  }
}`, { sm: true, hl: [3] }),
  ts(`// Receives MailService via constructor
class OrderServiceDI {
  constructor(private readonly mail:
    { gui(to: string, n: string): void }) {}
  datHang(email: string) {
    this.mail.gui(email, 'Đơn #1 đã nhận');
    return 'ok';
  }
}`, { sm: true, hl: [3, 4] }),
  '✗ Without DI — locked to real SMTP',
  '✓ With DI — swap in a fake for tests',
)}
${term(`— "test" bản không DI:
  [SMTP THẬT] gửi tới student@example.com: Đơn #1 đã nhận
— test bản có DI, đưa vào bản giả:
  kết quả: ok | thư giả đã ghi: [ 'student@example.com' ]`, { sm: true, hl: [2, 4] })}
<p style="font-size:21px;margin:0"><b>DI = pass dependencies in, don’t create them inside.</b> With 40 services, hand-wiring in ${c('main.ts')} becomes a 200-line file edited in strict order — that is why a <b>container</b> exists.</p>`,
  },

  {
    t: 'Six key terms before we write the container',
    giua: true,
    body: `
${icards([
  [iconSvg('<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>', '#336791'), 'Inversion of Control', 'The object stops creating its dependencies; something outside supplies them.'],
  [iconSvg('<path d="M12 2v14"/><path d="M5 9l7 7 7-7"/><path d="M5 20h14"/>', '#2f7d4f'), 'Dependency Injection', 'The common way to do IoC: pass dependencies through the constructor.'],
  [iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M9 10v10"/>', '#e08a1e'), 'Container / Injector', 'Knows how to build every registered item and caches the resulting instances.'],
  [iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/>', '#b85a2b'), 'Provider', 'A registration: a <b>token</b> paired with a recipe (class, value, or factory).'],
  [iconSvg('<circle cx="8" cy="15" r="4"/><path d="M10.85 12.15L19 4"/><path d="M18 5l2 2"/><path d="M15 8l2 2"/>', '#336791'), 'Token', 'The lookup key: a class, string, or symbol — <b>never an interface</b> (erased at runtime).'],
  [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 8v8"/><path d="M10 10l2-2"/>', '#2f7d4f'), 'Singleton', 'One instance per container, reused by every consumer. <b>Nest’s default scope.</b>'],
], 3, { fs: 19 })}
${box('Origin — Martin Fowler (2004)', 'Coined the term <b>“dependency injection”</b> in <em>Inversion of Control Containers and the Dependency Injection pattern</em>, contrasting constructor injection with service locator.', 'lam')}`,
  },

  {
    t: 'Inside a DI container: two maps and three recipes',
    body: `
${containerArch()}
${two(
  box('Two maps do the whole job', `${c('dangKy')} stores <b>how</b> to build each token; ${c('daTao')} stores the <b>singleton</b> once built so repeat lookups return the exact same object.`, 'lam'),
  box('Cycle safety in one array', `${c('duong')} (“path”) tracks tokens currently mid-construction. If a token asks for itself before finishing, we throw immediately.`, 'xanh'),
)}`,
  },

  {
    t: 'Experiment 2 (1/2): Tokens, providers & decorators',
    body: `
${ts(`export type Token = string | symbol | (abstract new (...a: any[]) => unknown);
type Provider = { useClass: new (...a: any[]) => unknown }
  | { useValue: unknown }
  | { useFactory: (...a: any[]) => unknown; inject?: Token[] };
export const Injectable = (): ClassDecorator => () => {};
export const Inject = (token: Token): ParameterDecorator => (target, _k, i) => {
  const ds: Record<number, Token> = Reflect.getMetadata('inject', target) ?? {};
  Reflect.defineMetadata('inject', { ...ds, [i]: token }, target);
};
export class Container {
  private dangKy = new Map<Token, Provider>();  // registrations
  private daTao = new Map<Token, unknown>();    // singleton cache
  register(token: Token, p?: Provider) {
    this.dangKy.set(token, p ?? { useClass: token as any }); return this; }`, { sm: true, hl: [5, 6, 11, 12] })}
${two(
  box('@Injectable() does nothing at runtime', `Its body is ${c('() => {}')}. Its only job is triggering TypeScript’s ${c('emitDecoratorMetadata')} to write ${c('design:paramtypes')}.`, 'lam'),
  box('@Inject(token) overrides one slot', `Stores ${c('{ [paramIndex]: token }')} on the class so strings, symbols, or interfaces can be resolved.`, 'xanh'),
)}`,
  },

  {
    t: 'Experiment 2 (2/2): The get() resolution pipeline',
    body: `
${flow([
  { t: '1. Cache?', s: 'daTao.has(t)', mau: '#2f7d4f' },
  { t: '2. Cycle?', s: 'duong.includes', mau: '#c0392b' },
  { t: '3. Recipe?', s: 'dangKy.get(t)', mau: '#336791' },
  { t: '4. Build', s: 'val / fn / class', mau: '#e08a1e' },
  { t: '5. Store', s: 'daTao.set(t)', mau: '#2f7d4f' },
], { h: 112, fs: 21 })}
${ts(`get<T>(token: Token, duong: Token[] = []): T {
  if (this.daTao.has(token)) return this.daTao.get(token) as T;
  if (duong.includes(token))
    throw new Error(\`Phụ thuộc vòng: \${[...duong, token].map(tenToken).join(' → ')}\`);
  const p = this.dangKy.get(token);
  if (!p) {
    const ai = duong.length ? tenToken(duong[duong.length - 1]) : '(gốc)';
    throw new Error(\`Không tạo được \${ai}: thiếu provider cho "\${tenToken(token)}"\`);
  }
  const sau = [...duong, token]; let obj: unknown;
  if ('useValue' in p) obj = p.useValue;
  else if ('useFactory' in p) obj = p.useFactory(...(p.inject ?? []).map((t) => this.get(t, sau)));
  else { /* useClass: design:paramtypes + @Inject → next slide */ }
  console.log(\`  tạo \${tenToken(token)}\`); this.daTao.set(token, obj); return obj as T; }`, { sm: true, hl: [2, 3, 6, 11, 12] })}`,
  },

  {
    t: 'How useClass wires constructor parameters',
    body: `
${ts(`const kieu: Token[] = Reflect.getMetadata('design:paramtypes', p.useClass) ?? [];
const ghiDe: Record<number, Token> = Reflect.getMetadata('inject', p.useClass) ?? {};
const thamSo = kieu.map((k, i) => ghiDe[i] ?? k);
if (thamSo.some((t) => t === Object))
  throw new Error(\`\${p.useClass.name}: tham số kiểu interface/any — cần @Inject(token)\`);
obj = new p.useClass(...thamSo.map((t) => this.get(t, sau)));`, { sm: true, hl: [3, 4, 6] })}
${metaMerge()}
<p style="font-size:20px;margin:0">Each parameter index takes its ${c('@Inject')} override first, falling back to TypeScript’s emitted type — then recursively calls ${c('this.get(t, sau)')} before calling ${c('new')}.</p>`,
  },

  {
    t: 'Dependency graph & depth-first creation order',
    body: `
${depGraph()}
${box('Depth-first, leaves first', `You only call ${c('c.get(BookingsService)')}. Nobody writes ${c('new Db()')} or ${c('new RoomsRepo()')} — the container walks the graph, builds leaves first, and reuses the single ${c('Logger')} instance in both places.`, 'xanh')}`,
  },

  {
    t: 'Proofs ①–④: Graph walk, factory token & singletons',
    body: `
${runTs(`const c = new Container()
  .register(Db).register(Logger).register(RoomsRepo).register(RoomsService).register(BookingsService)
  .register('GIO_MO_CUA', { useFactory: () => process.env.GIO ?? '07:00–21:00' });
const b = c.get<BookingsService>(BookingsService);
console.log('② dùng:', b.rooms.danhSach(), '| giờ:', b.rooms.gio);
console.log('③ xin lại RoomsService — không tạo mới:', c.get(RoomsService) === b.rooms);
console.log('④ Logger dùng chung một bản:', b.log === (b.rooms as any).log);`,
`① xin BookingsService — container tự đi hết đồ thị:
  tạo Db
  tạo RoomsRepo
  … (tạo Logger, tạo GIO_MO_CUA, tạo RoomsService, tạo BookingsService)
  [log] liệt kê phòng
② dùng: [ 'kết quả của SELECT * FROM rooms' ] | giờ: 07:00–21:00
③ xin lại RoomsService — không tạo mới: true
④ Logger dùng chung một bản: true`, { sm: true, hl: [3, 4], hlOut: [6, 7, 8] })}
${box('What ①–④ prove', `① Automatic DFS wiring · ② String token + ${c('useFactory')} carries env config · ③ &amp; ④ <b>Singleton</b> cache: asking again returns the same instance, and ${c('Logger')} is shared by two consumers.`, 'lam')}`,
  },

  {
    t: 'Proof ⑤: Swapping a dependency for tests (useValue)',
    body: `
${runTs(`const t = new Container()
  .register(RoomsRepo)
  .register(Db, { useValue: { truyVan: () => ['phòng giả'] } });
console.log('  ', t.get<RoomsRepo>(RoomsRepo).tatCa());`,
`⑤ thay Db bằng bản giả (đúng việc test sẽ làm):
  tạo Db
  tạo RoomsRepo
   [ 'phòng giả' ]`, { sm: true, hl: [3], hlOut: [4] })}
${flow([
  { t: 'Test Container', s: 'register(Db, { useValue })', mau: '#336791' },
  { t: 'Fake Db injected', s: "truyVan: () => ['phòng giả']", mau: '#e08a1e' },
  { t: 'RoomsRepo.tatCa()', s: 'untouched production code', mau: '#2f7d4f' },
], { h: 110, fs: 21 })}
${two(
  box('Zero edits to RoomsRepo', `Registering ${c('Db')} with ${c('useValue')} feeds a fake straight into ${c('RoomsRepo')} — no database server required.`, 'xanh'),
  box('In NestJS (Lesson 2.2)', `This is exactly what ${c('overrideProvider(Db).useValue(fake)')} does inside Nest’s testing module.`, 'lam'),
)}`,
  },

  {
    t: 'Proofs ⑥–⑧: Three startup errors caught cleanly',
    body: `
${term(`⑥ quên đăng ký Logger:
  tạo Db
  tạo RoomsRepo
  ✗ Không tạo được RoomsService: thiếu provider cho "Logger" (đã đăng ký chưa?)
⑦ vòng qua token chuỗi (A cần B, B cần A):
  ✗ Phụ thuộc vòng: A → B → A
⑧ tham số kiểu interface:
  ✗ Notify: tham số kiểu interface/any — cần @Inject(token)`, { sm: true, hl: [4, 6, 8] })}
${bang(['Proof', 'What went wrong', 'Same shape in NestJS'], [
  ['⑥ Missing provider', `${c('Logger')} was never registered`, `Nest can’t resolve dependencies of RoomsService (?)`],
  ['⑦ Circular dep', `${c('A → B → A')} caught via ${c('duong')} path`, `Circular dependency detected between providers`],
  ['⑧ Interface param', `${c('interface Mailer')} erased to ${c('Object')}`, `Unknown dependency — needs explicit ${c('@Inject')}`],
], { crit: true, co: 19 })}
<p style="font-size:20px;margin:0">All three fail <b>at startup</b> with the exact consumer name — never silently at the first user request in production.</p>`,
  },

  {
    t: 'Pitfall: why a TypeScript interface cannot be a token',
    body: `
${interfaceErase()}
${vsd(
  ts(`interface Mailer { gui(): void }
@Injectable()
class Notify {
  constructor(public m: Mailer) {}
}
// metadata → [Object] → FAILS`, { sm: true, hl: [4] }),
  ts(`interface Mailer { gui(): void }
@Injectable()
class Notify {
  constructor(
    @Inject('MAILER') public m: Mailer
  ) {}
}`, { sm: true, hl: [5] }),
  '✗ Bare interface type',
  '✓ Explicit token (or abstract class)',
)}
<p style="font-size:20px;margin:0">Rule: a DI token must exist as a <b>runtime value</b> — a class, an abstract class, a string, or a symbol.</p>`,
  },

  {
    t: 'Experiment 3: Two cyclic classes crash in ESM (TDZ)',
    body: `
${runTs(`import 'reflect-metadata';
const Injectable = (): ClassDecorator => () => {};
@Injectable() class A { constructor(public b: B) {} }
@Injectable() class B { constructor(public a: A) {} }
console.log(Reflect.getMetadata('design:paramtypes', A));`,
`file:///app/c2/di/dist/vong-tdz.js:20
    __metadata("design:paramtypes", [B])
                                     ^
ReferenceError: Cannot access 'B' before initialization
    at file:///app/c2/di/dist/vong-tdz.js:20:38
    …
Node.js v22.23.5`, { sm: true, hl: [3, 4], hlOut: [2, 4] })}
${two(
  box('No container even ran!', `${c('emitDecoratorMetadata')} evaluates ${c('[B]')} while defining ${c('A')} — when ${c('class B')} below is still in its <b>Temporal Dead Zone (TDZ)</b>.`, 'do2'),
  box('NestJS 12 defaults to ESM', `You will hit this exact crash if two services depend on each other. Lesson 2.3 shows the fix — and why <b>removing the cycle</b> is better.`, 'lam'),
)}`,
  },

  {
    t: 'Our 52 lines vs the real NestJS container',
    giua: true,
    body: `
${bang(['Feature', 'Our 52 lines', 'Real NestJS container'], [
  ['Provider visibility', 'Everyone sees every token', 'Scoped to its module + imported exports (2.3)'],
  ['Async factory', 'Synchronous only', `Awaits ${c('useFactory')} promises before dependants (2.2)`],
  ['Scopes', 'Singleton only', 'Singleton, request, and transient (2.4)'],
  ['Lifecycle hooks', 'None', `${c('onModuleInit')} … ${c('onApplicationShutdown')} (2.4)`],
  ['Configurable modules', 'None', `${c('forRoot')}, ${c('ConfigurableModuleBuilder')} (2.5)`],
], { crit: true, co: 20 })}
${box('The core idea is identical', `Read constructor parameter types via ${c('design:paramtypes')} → look up by token → build depth-first → cache singletons. Everything else in Chapter 2 layers cleanly on top of these 52 lines.`, 'xanh')}`,
  },

  {
    t: 'On the job: spotting hidden new() in legacy Express',
    body: `
${onTheJob()}
${two(
  box('Real outsourcing codebases', `Many Express projects carry a hand-wired ${c('container.js')}, or routes that ${c('require')} services that directly ${c('require')} the DB. When a client asks for tests, the lead’s first question is: <b>“Where are we calling new ourselves?”</b>`, 'lam'),
  box('The transferable skill', 'Spotting Experiment 1’s pattern in unfamiliar code is the real skill — before migrating to NestJS, or when jumping into Java’s Spring Boot container.', 'xanh'),
)}`,
  },

  {
    t: 'Practice (20 min): add useExisting and transient',
    body: `
${steps([
  `Add ${c('{ useExisting: Logger }')} — an <b>alias</b> token that returns the exact same instance as another token.`,
  `Add ${c('transient: true')} — every ${c('get()')} builds a <b>brand-new object</b> instead of returning a cached singleton.`,
])}
${ts(`import { Container, Injectable } from './container2.js';
@Injectable() class Logger { id = Math.random().toString(36).slice(2, 6); }
@Injectable() class Nhap { id = Math.random().toString(36).slice(2, 6); }
const c = new Container()
  .register(Logger).register('LOGGER_CU', { useExisting: Logger })
  .register(Nhap, { useClass: Nhap, transient: true });
console.log('alias cùng bản:', c.get(Logger) === c.get('LOGGER_CU'));
console.log('transient khác bản:', c.get<Nhap>(Nhap).id !== c.get<Nhap>(Nhap).id);`, { hl: [5, 6] })}
${box('Pass criteria', `Keep the container under <b>60 lines</b>, and both ${c('console.log')} checks above must print ${c('true')}.`, 'lam')}`,
  },

  {
    t: 'Practice solution: just four changed lines',
    body: `
${two(
  ts(`type Provider =
  | { useClass: new (...a: any[]) => unknown }
  | { useValue: unknown }
  | { useFactory: (...a: any[]) => unknown;
      inject?: Token[] }
  | { useExisting: Token };
type Dang = Provider & { transient?: boolean };
// in get():
if ('useExisting' in p)
  return this.get(p.useExisting, sau);
// ...build obj...
if (!p.transient) this.daTao.set(token, obj);`, { sm: true, hl: [6, 7, 9, 10, 12] }),
  term(`  tạo Logger
alias cùng bản: true
  tạo Nhap
  tạo Nhap
transient khác bản: true`, { sm: true, hl: [2, 3, 4, 5] }),
  'r64',
)}
${two(
  box('How alias works', `${c('useExisting')} simply delegates to ${c('this.get(p.useExisting, sau)')} — so it automatically shares the target’s cache and cycle path.`, 'xanh'),
  box('How transient works', `Skip writing to ${c('this.daTao')} when ${c('p.transient')} is true — notice ${c('tạo Nhap')} printed <b>twice</b>.`, 'lam'),
)}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
${steps([
  `Why does calling ${c('new MailService()')} inside ${c('OrderService')} hurt testing — and how does DI fix it?`,
  `Why does a constructor parameter typed as a TypeScript ${c('interface')} fail in the container, and how do you fix it?`,
  `Why do two classes referencing each other in ESM throw a ${c('ReferenceError')} before the container even starts?`,
])}
${box('Answers', `<b>1)</b> The class is locked to the real SMTP client; passing it via the constructor lets tests inject a fake. <b>2)</b> Interfaces are erased at compile time so metadata records ${c('Object')}; fix with ${c('@Inject(token)')} or a class/abstract class. <b>3)</b> ${c('emitDecoratorMetadata')} evaluates ${c('[B]')} while defining ${c('A')}, hitting ${c('B')}’s Temporal Dead Zone (TDZ).`, 'xanh')}`,
  },

  {
    t: 'Summary & what comes next',
    giua: true,
    body: `
<ul>
<li><b>DI = pass dependencies in.</b> A container automates wiring once the dependency graph grows.</li>
<li>Nest’s container reads ${c('design:paramtypes')}, resolves each token depth-first, and caches <b>singletons</b>.</li>
<li>Missing providers and cycles fail <b>at startup</b>, not on the first production request.</li>
<li>Interfaces become ${c('Object')} in metadata ⇒ use a class, abstract class, or ${c('@Inject(token)')}.</li>
<li>Two cyclic classes in ESM crash at load time (TDZ), before Nest even starts.</li>
</ul>
${flow([
  { t: '2.1 IoC & DI core', s: '52-line container', mau: '#2f7d4f' },
  { t: '2.2 Providers', s: 'async & override', mau: '#e08a1e' },
  { t: '2.3 Modules', s: 'visibility & cycles', mau: '#336791' },
  { t: '2.4–2.5 Lifecycle', s: 'scopes & forRoot', mau: '#b85a2b' },
], { h: 104, fs: 21 })}
${box('Next — Lesson 2.2 & related reading', `<b>2.2</b> Custom providers, async ${c('useFactory')} &amp; ${c('overrideProvider')} in Nest tests · Cross-links: <b>TS 14.4</b> (Decorators) · <b>Spring Boot 3.1</b> (IoC) · <b>Testing 3.1</b> (Stub, mock, spy, fake).`, 'lam')}`,
  },
]);
