/**
 * nst-02-7 — NestJS · Chapter 2 · Lesson 2.7 "Lab: Swap a payment provider without touching the service".
 * Source: ngu-canh/bai-web.html (EN/VI). Code & terminal outputs taken directly from the verified lesson run.
 */
import { lamDeck, ts, sql, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-02-7',
  code: 'NEST 2.7',
  title: 'Lab: Swap a payment provider without touching the service',
  sub: 'One service, three payment gateways · useFactory · overrideProvider',
};

/* SVG 1: Everyday analogy — one wall socket, three interchangeable plugs. */
const socketSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="arr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Left: wall socket -->
  <rect x="15" y="38" width="335" height="220" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="182" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">OrdersService</text>
  <text x="182" y="102" text-anchor="middle" font-size="17" fill="#666">the wall socket</text>
  <rect x="122" y="120" width="120" height="78" rx="12" fill="#fff" stroke="#404040" stroke-width="3"/>
  <rect x="150" y="144" width="14" height="30" rx="4" fill="#404040"/>
  <rect x="200" y="144" width="14" height="30" rx="4" fill="#404040"/>
  <text x="182" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">knows ONLY PaymentGateway</text>
  <!-- Middle: config switch -->
  <rect x="415" y="88" width="215" height="120" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="522" y="126" text-anchor="middle" font-size="16" font-weight="800" fill="#245077" font-family="Menlo,monospace">PAYMENT_PROVIDER</text>
  <text x="522" y="156" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">config switch</text>
  <text x="522" y="184" text-anchor="middle" font-size="16" fill="#555">picks 1 plug at startup</text>
  <line x1="412" y1="148" x2="355" y2="148" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arr1)"/>
  <!-- Right: three plugs -->
  <line x1="690" y1="54" x2="634" y2="130" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4"/>
  <line x1="690" y1="148" x2="634" y2="148" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="6 4"/>
  <line x1="690" y1="242" x2="634" y2="166" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4"/>
  <g>
    <rect x="695" y="42" width="18" height="8" rx="2" fill="#336791"/><rect x="695" y="58" width="18" height="8" rx="2" fill="#336791"/>
    <rect x="713" y="14" width="382" height="80" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="735" y="48" font-size="20" font-weight="800" fill="#245077">VnpayGateway</text>
    <text x="735" y="76" font-size="17" fill="#555">production · real VNPAY charges</text>
  </g>
  <g>
    <rect x="695" y="136" width="18" height="8" rx="2" fill="#e08a1e"/><rect x="695" y="152" width="18" height="8" rx="2" fill="#e08a1e"/>
    <rect x="713" y="108" width="382" height="80" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="735" y="142" font-size="20" font-weight="800" fill="#b85a2b">MomoGateway</text>
    <text x="735" y="170" font-size="17" fill="#555">pilot · refuses above 50,000,000 ₫</text>
  </g>
  <g>
    <rect x="695" y="230" width="18" height="8" rx="2" fill="#2f7d4f"/><rect x="695" y="246" width="18" height="8" rx="2" fill="#2f7d4f"/>
    <rect x="713" y="202" width="382" height="80" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="735" y="236" font-size="20" font-weight="800" fill="#1f6b40">FakeGateway</text>
    <text x="735" y="264" font-size="17" fill="#555">tests · records every call, charges 0 ₫</text>
  </g>
</svg>`;

/* SVG 2: Module wall & Dependency Injection wiring. */
const archSvg = () => `<svg viewBox="0 0 1110 375" width="1110" height="375" font-family="Arial">
  <defs>
    <marker id="arr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="arr2g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <!-- OrdersModule -->
  <rect x="10" y="12" width="310" height="352" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="165" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">OrdersModule</text>
  <rect x="28" y="64" width="274" height="74" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="165" y="96" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">OrdersController</text>
  <text x="165" y="122" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">POST /orders</text>
  <line x1="165" y1="138" x2="165" y2="180" stroke="#b85a2b" stroke-width="3" marker-end="url(#arr2)"/>
  <text x="178" y="165" font-size="16" font-weight="700" fill="#b85a2b">calls</text>
  <rect x="28" y="185" width="274" height="114" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="165" y="218" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">OrdersService</text>
  <text x="165" y="248" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">constructor(gw:</text>
  <text x="165" y="272" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">PaymentGateway)</text>
  <text x="165" y="346" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">imports: [PaymentModule]</text>
  <!-- Exported contract bridge -->
  <rect x="378" y="192" width="206" height="100" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="481" y="226" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">PaymentGateway</text>
  <text x="481" y="252" text-anchor="middle" font-size="16" fill="#555">abstract class</text>
  <text x="481" y="278" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">ONLY export</text>
  <line x1="302" y1="242" x2="372" y2="242" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arr2g)"/>
  <text x="349" y="228" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">uses</text>
  <line x1="658" y1="242" x2="590" y2="242" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arr2g)"/>
  <text x="612" y="228" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">binds</text>
  <!-- PaymentModule -->
  <rect x="640" y="12" width="460" height="352" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="3"/>
  <text x="870" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">PaymentModule</text>
  <rect x="658" y="182" width="184" height="118" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="750" y="212" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">useFactory</text>
  <text x="750" y="240" text-anchor="middle" font-size="18" font-weight="800" fill="#404040" font-family="Menlo,monospace">chonGateway</text>
  <text x="750" y="266" text-anchor="middle" font-size="16" fill="#555">picks 1 or</text>
  <text x="750" y="288" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">throws Error</text>
  <!-- Private providers -->
  <line x1="880" y1="88" x2="844" y2="210" stroke="#336791" stroke-width="2" stroke-dasharray="5 4"/>
  <line x1="880" y1="156" x2="844" y2="228" stroke="#336791" stroke-width="2" stroke-dasharray="5 4"/>
  <line x1="880" y1="224" x2="844" y2="246" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 4"/>
  <line x1="880" y1="292" x2="844" y2="266" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="5 4"/>
  <rect x="880" y="62" width="204" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="982" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">PAYMENT_PROVIDER</text>
  <rect x="880" y="130" width="204" height="52" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="982" y="162" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">VnpayGateway</text>
  <rect x="880" y="198" width="204" height="52" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="982" y="230" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">MomoGateway</text>
  <rect x="880" y="266" width="204" height="52" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="982" y="298" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">FakeGateway</text>
  <text x="870" y="348" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">private providers — NOT exported</text>
</svg>`;

/* SVG 3: Startup DI resolution flow (known vs unknown). */
const startupSvg = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <defs>
    <marker id="arr3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="arr3g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="arr3r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="10" y="72" width="235" height="130" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="127" y="108" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">process.env</text>
  <text x="127" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">PAYMENT_PROVIDER</text>
  <text x="127" y="176" text-anchor="middle" font-size="16" fill="#555">config provider token</text>
  <line x1="245" y1="137" x2="292" y2="137" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arr3)"/>
  <rect x="298" y="42" width="248" height="190" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="422" y="80" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">chonGateway()</text>
  <text x="422" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">injects 4 providers:</text>
  <text x="422" y="144" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">PAYMENT_PROVIDER</text>
  <text x="422" y="172" text-anchor="middle" font-size="16" fill="#555">Vnpay · Momo · Fake</text>
  <text x="422" y="208" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">looks up bang[ten]</text>
  <!-- Branch known -->
  <path d="M546,105 L616,72" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arr3g)"/>
  <rect x="622" y="14" width="478" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="646" y="48" font-size="19" font-weight="800" fill="#1f6b40">✓ Known: vnpay | momo | fake</text>
  <text x="646" y="78" font-size="16" fill="#333" font-family="Menlo,monospace">Logger: "dùng cổng vnpay"</text>
  <text x="646" y="108" font-size="17" fill="#555">Binds chosen gateway → app listens on :3000</text>
  <!-- Branch unknown -->
  <path d="M546,168 L616,202" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arr3r)"/>
  <rect x="622" y="148" width="478" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="646" y="182" font-size="19" font-weight="800" fill="#a52a1d">✗ Unknown: paypal | undefined</text>
  <text x="646" y="212" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">throw new Error('... không hợp lệ')</text>
  <text x="646" y="242" font-size="17" font-weight="700" fill="#a52a1d">Nest aborts bootstrap → exit 1 (fail-fast)</text>
</svg>`;

/* SVG 4: Knight Capital incident (1 August 2012). */
const knightSvg = () => {
  const srv = [1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 26 + col * 86, y = 62 + row * 78, stale = n === 8;
    return `<rect x="${x}" y="${y}" width="74" height="62" rx="8" fill="${stale ? '#fdf0ee' : '#f1f9f4'}" stroke="${stale ? '#c0392b' : '#2f7d4f'}" stroke-width="${stale ? 3 : 2}"/>` +
      `<text x="${x + 37}" y="${y + 26}" text-anchor="middle" font-size="18" font-weight="800" fill="${stale ? '#c0392b' : '#1f6b40'}">S${n}</text>` +
      `<text x="${x + 37}" y="${y + 49}" text-anchor="middle" font-size="16" font-weight="700" fill="${stale ? '#c0392b' : '#555'}">${stale ? 'STALE' : 'new'}</text>`;
  }).join('');
  return `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
    <defs><marker id="arr4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
    <rect x="10" y="10" width="370" height="245" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
    <text x="195" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#404040">8 Trading Servers (Deploy)</text>
    ${srv}
    <text x="195" y="236" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">1 of 8 servers missed the deploy</text>
    <line x1="382" y1="132" x2="438" y2="132" stroke="#c0392b" stroke-width="4" marker-end="url(#arr4)"/>
    <rect x="444" y="24" width="300" height="216" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
    <text x="594" y="60" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Reused Config Flag</text>
    <text x="594" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Switched on “Power Peg”</text>
    <text x="594" y="126" text-anchor="middle" font-size="16" fill="#666">code path dead since 2003</text>
    <line x1="474" y1="146" x2="714" y2="146" stroke="#e3a59c" stroke-width="2"/>
    <text x="594" y="180" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">&gt; 4,000,000 orders</text>
    <text x="594" y="210" text-anchor="middle" font-size="16" fill="#555">sent for 212 customer orders</text>
    <line x1="746" y1="132" x2="800" y2="132" stroke="#c0392b" stroke-width="4" marker-end="url(#arr4)"/>
    <rect x="806" y="24" width="294" height="216" rx="14" fill="#c0392b"/>
    <text x="953" y="64" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">IN 45 MINUTES</text>
    <text x="953" y="118" text-anchor="middle" font-size="30" font-weight="800" fill="#fff3c4">−$460M+</text>
    <text x="953" y="156" text-anchor="middle" font-size="17" fill="#fff">Taken over months later</text>
    <text x="953" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#fde2e0">SEC fine: $12M</text>
    <text x="953" y="218" text-anchor="middle" font-size="16" fill="#fde2e0">Release 2013-222</text>
  </svg>`;
};

/* SVG 5: Startup safety gates inside chonGateway. */
const guardSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="arr5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arr5r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arr5g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="34" width="200" height="92" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="110" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">chonGateway()</text>
  <text x="110" y="102" text-anchor="middle" font-size="16" fill="#555">checks env at boot</text>
  <line x1="210" y1="80" x2="262" y2="80" stroke="#b85a2b" stroke-width="3" marker-end="url(#arr5)"/>
  <!-- Gate 1 -->
  <rect x="268" y="16" width="290" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="413" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Gate 1 · Prod safety</text>
  <text x="413" y="78" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">ten === 'fake' &amp;&amp;</text>
  <text x="413" y="106" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">NODE_ENV === 'production'</text>
  <line x1="413" y1="130" x2="413" y2="162" stroke="#c0392b" stroke-width="3" marker-end="url(#arr5r)"/>
  <text x="425" y="152" font-size="16" font-weight="700" fill="#c0392b">YES</text>
  <rect x="303" y="166" width="220" height="42" rx="8" fill="#c0392b"/>
  <text x="413" y="193" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">throw → exit 1</text>
  <!-- Arrow to Gate 2 -->
  <line x1="558" y1="80" x2="616" y2="80" stroke="#b85a2b" stroke-width="3" marker-end="url(#arr5)"/>
  <text x="587" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#555">NO</text>
  <!-- Gate 2 -->
  <rect x="622" y="16" width="226" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="735" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Gate 2 · Allow-list</text>
  <text x="735" y="78" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">ten in bang ?</text>
  <text x="735" y="108" text-anchor="middle" font-size="16" fill="#555">vnpay | momo | fake</text>
  <line x1="735" y1="130" x2="735" y2="162" stroke="#c0392b" stroke-width="3" marker-end="url(#arr5r)"/>
  <text x="747" y="152" font-size="16" font-weight="700" fill="#c0392b">NO</text>
  <rect x="625" y="166" width="220" height="42" rx="8" fill="#c0392b"/>
  <text x="735" y="193" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">throw → exit 1</text>
  <!-- Arrow to OK -->
  <line x1="848" y1="80" x2="904" y2="80" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arr5g)"/>
  <text x="876" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">YES</text>
  <rect x="910" y="34" width="190" height="92" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="1005" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Return gw</text>
  <text x="1005" y="102" text-anchor="middle" font-size="17" fill="#1f6b40">App starts ✓</text>
</svg>`;

/* SVG 6: Request scope bubbling cost vs Singleton (Interview Q4). */
const scopeSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="arr6g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arr6r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Singleton -->
  <rect x="10" y="10" width="525" height="190" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="272" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Default (Singleton) · 3,000 requests</text>
  <rect x="28" y="68" width="130" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="93" y="100" text-anchor="middle" font-size="17" font-weight="800" fill="#333">3,000</text>
  <text x="93" y="124" text-anchor="middle" font-size="16" fill="#555">requests</text>
  <line x1="158" y1="104" x2="196" y2="104" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arr6g)"/>
  <rect x="202" y="68" width="144" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="274" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1 Controller</text>
  <text x="274" y="124" text-anchor="middle" font-size="16" fill="#555">reused</text>
  <line x1="346" y1="104" x2="384" y2="104" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arr6g)"/>
  <rect x="390" y="68" width="126" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="453" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1 Service</text>
  <text x="453" y="124" text-anchor="middle" font-size="16" fill="#555">reused</text>
  <text x="272" y="176" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">Zero per-request DI rebuild — fast &amp; lean</text>
  <!-- Request scope -->
  <rect x="575" y="10" width="525" height="190" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="837" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Request Scope · 3,000 requests</text>
  <rect x="593" y="68" width="126" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="656" y="100" text-anchor="middle" font-size="17" font-weight="800" fill="#333">3,000</text>
  <text x="656" y="124" text-anchor="middle" font-size="16" fill="#555">requests</text>
  <line x1="719" y1="104" x2="755" y2="104" stroke="#c0392b" stroke-width="3" marker-end="url(#arr6r)"/>
  <rect x="761" y="68" width="152" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="837" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">3,003 Ctrls</text>
  <text x="837" y="124" text-anchor="middle" font-size="16" fill="#a52a1d">bubbles up!</text>
  <line x1="913" y1="104" x2="947" y2="104" stroke="#c0392b" stroke-width="3" marker-end="url(#arr6r)"/>
  <rect x="953" y="68" width="130" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1018" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">3,003 Svcs</text>
  <text x="1018" y="124" text-anchor="middle" font-size="16" fill="#a52a1d">new per req</text>
  <text x="837" y="176" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">Lesson 2.4 measurement: chain recreated every request</text>
</svg>`;

const icContract = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#336791');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#e08a1e');
const icRoute = iconSvg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 10l3 2-3 2"/><line x1="12" y1="14" x2="18" y2="14"/>', '#2f7d4f');
const icTest = iconSvg('<path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><line x1="7" y1="15" x2="17" y2="15"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 2 — Modules and the DI', bai: '2.7' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Lab: Swap a payment<br>provider without touching<br>the service',
    sub: 'One service, three payment gateways —<br>abstract contracts, factory providers &amp; safe config switching.',
  },

  /* 2. The brief (90 min) */
  {
    t: 'The lab brief: four requirements (90 min)',
    body: `<p style="font-size:21px;margin:0">Client wants <b>VNPAY</b> in production, <b>MoMo</b> for a pilot, and <b>no real charges</b> in tests (lessons 2.2–2.4).</p>
${icards([
  [icContract, '1 · Contract & 3 gateways', `${c('PaymentGateway')} abstract class (${c('ten')}, ${c('charge')}). Implementations: <b>Vnpay</b>, <b>Momo</b> (refuses &gt; 50M ₫), <b>Fake</b> (records calls).`],
  [icShield, '2 · Module boundary', `${c('PaymentModule')} exports <b>only</b> ${c('PaymentGateway')}. Choice depends on ${c('PAYMENT_PROVIDER')}; unknown value stops startup.`],
  [icRoute, '3 · Orders HTTP API', `${c('POST /orders {"vnd": n}')} ⇒ <b>201</b> with gateway name &amp; tx code; <b>400</b> when ${c('vnd')} is not a positive integer.`],
  [icTest, '4 · Five green tests', `Factory picks right class, rejects unknown name; unit test checks fake amount; e2e proves 201 &amp; 400 — zero real calls.`],
], 2, { fs: 19 })}
${box('Passes when', `The <b>same build</b> behaves differently for ${c('PAYMENT_PROVIDER=vnpay')} / ${c('momo')}, refuses ${c('paypal')} with <b>exit 1</b>, and all <b>5 tests pass</b>.`, 'xanh')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: one socket, three plugs',
    body: `${socketSvg()}
<p style="font-size:22px;margin:0">A wall socket does not care whether you plug in a lamp, a fan, or a charger — it only defines the <b>shape of the prongs</b>. Here, ${c('PaymentGateway')} is the prong shape.</p>
${two(
  box('Tech lead’s rule', `${c('OrdersService')} must <b>never know</b> whether it talks to VNPAY, MoMo, or Fake.`, 'lam'),
  box('Config, not code', 'Switching providers is an <b>environment variable change</b> — zero edits to business logic.', 'xanh'),
)}`,
  },

  /* 4. Architecture */
  {
    t: 'Architecture: the module wall & DI wiring',
    body: `${archSvg()}
${box('Encapsulation in action', `${c('PaymentModule')} keeps all three concrete gateways and ${c('PAYMENT_PROVIDER')} <b>private</b>. Only the abstract ${c('PaymentGateway')} crosses the wall into ${c('OrdersModule')}.`, 'xanh')}`,
  },

  /* 5. Step 1: Contract + 3 gateways */
  {
    t: 'Step 1: Contract & three gateways (payment.ts)',
    body: `${ts(`export abstract class PaymentGateway {
  abstract readonly ten: string;
  abstract charge(orderId: string, vnd: number): Promise<{ ok: boolean; maGd: string }>;
}`, { sm: true, hl: [1, 3] })}
${ts(`@Injectable() export class VnpayGateway extends PaymentGateway {
  readonly ten = 'vnpay';
  async charge(orderId: string, vnd: number) { return { ok: true, maGd: \`VNP-\${orderId}-\${vnd}\` }; }
}
@Injectable() export class MomoGateway extends PaymentGateway {
  readonly ten = 'momo';
  async charge(orderId: string, vnd: number) { return { ok: vnd <= 50_000_000, maGd: \`MOMO-\${orderId}\` }; }
}
@Injectable() export class FakeGateway extends PaymentGateway {
  readonly ten = 'fake'; readonly daGoi: Array<[string, number]> = [];
  async charge(orderId: string, vnd: number) {
    this.daGoi.push([orderId, vnd]); return { ok: true, maGd: 'FAKE' };
  }
}`, { sm: true, hl: [7, 10] })}
${box('', `<b>Why abstract class, not interface?</b> TypeScript interfaces vanish after compilation; an ${c('abstract class')} stays as a runtime JS value and serves as the DI token.`, 'lam')}`,
  },

  /* 6. Step 2: Factory & PaymentModule */
  {
    t: 'Step 2: Factory & PaymentModule (payment.ts)',
    body: `${ts(`export const PAYMENT_PROVIDER = 'PAYMENT_PROVIDER'; // config token

export function chonGateway(ten: string | undefined,
  vnpay: VnpayGateway, momo: MomoGateway, fake: FakeGateway) {
  const bang: Record<string, PaymentGateway> = { vnpay, momo, fake };
  const gw = ten && bang[ten];
  if (!gw) throw new Error(\`PAYMENT_PROVIDER="\${ten}" không hợp lệ (vnpay | momo | fake)\`);
  new Logger('PaymentModule').log(\`dùng cổng \${gw.ten}\`);
  return gw;
}`, { sm: true, hl: [1, 7] })}
${ts(`@Module({
  providers: [
    VnpayGateway, MomoGateway, FakeGateway,
    { provide: PAYMENT_PROVIDER, useFactory: () => process.env.PAYMENT_PROVIDER },
    { provide: PaymentGateway, useFactory: chonGateway,
      inject: [PAYMENT_PROVIDER, VnpayGateway, MomoGateway, FakeGateway] },
  ],
  exports: [PaymentGateway], // only the contract leaves PaymentModule
}) export class PaymentModule {}`, { sm: true, hl: [4, 5, 8] })}
<p style="font-size:19px;margin:0;color:#555">Notice all 3 concrete classes remain standard Nest providers — each can later inject its own HTTP client or API keys.</p>`,
  },

  /* 7. How Nest resolves PaymentGateway at startup */
  {
    t: 'How Nest resolves PaymentGateway at startup',
    body: `${startupSvg()}
${two(
  box('Why config is a provider', `Wrapping ${c('process.env.PAYMENT_PROVIDER')} in a token lets tests call ${c("overrideProvider(PAYMENT_PROVIDER).useValue('momo')")} instead of mutating ${c('process.env')}.`, 'lam'),
  box('Honest trade-off', 'All 3 gateways are constructed even though only 1 is returned. If a constructor is expensive (opens connections), instantiate inside the factory instead.', ''),
)}`,
  },

  /* 8. Step 3: OrdersModule & main.ts */
  {
    t: 'Step 3: OrdersModule & main.ts — blind to the gateway',
    body: `${ts(`@Injectable() export class OrdersService {
  private n = 0;
  constructor(private readonly gw: PaymentGateway) {} // knows neither vnpay nor momo
  async tao(vnd: number) {
    if (!Number.isInteger(vnd) || vnd <= 0) throw new BadRequestException('vnd phải là số nguyên dương');
    const id = \`DH\${++this.n}\`;
    const kq = await this.gw.charge(id, vnd);
    return { id, vnd, congThanhToan: this.gw.ten, ...kq };
  }
}
@Controller('orders') export class OrdersController {
  constructor(private readonly orders: OrdersService) {}
  @Post() @HttpCode(201) tao(@Body() b: { vnd: number }) { return this.orders.tao(b?.vnd); }
}`, { sm: true, hl: [3, 5, 7] })}
${ts(`@Module({ imports: [PaymentModule], controllers: [OrdersController], providers: [OrdersService] })
export class OrdersModule {}
const app = await NestFactory.create(OrdersModule, { logger: ['log', 'error'] }); // main.ts
await app.listen(3000);`, { sm: true, hl: [1] })}
<p style="font-size:20px;margin:0"><span class="xanh">✓ Zero coupling:</span> ${c('orders.ts')} imports only ${c('PaymentGateway')} and ${c('PaymentModule')} — never ${c('VnpayGateway')} or ${c('MomoGateway')}.</p>`,
  },

  /* 9. Same build, three behaviors (real output) */
  {
    t: 'Same build, three behaviors (real run)',
    body: `${term(`$ POST /orders {"vnd":60000000}   (same build: node dist/lab27/main.js)
## PAYMENT_PROVIDER=vnpay
dùng cổng vnpay
{"id":"DH1","vnd":60000000,"congThanhToan":"vnpay","ok":true,"maGd":"VNP-DH1-60000000"}
## PAYMENT_PROVIDER=momo
dùng cổng momo
{"id":"DH1","vnd":60000000,"congThanhToan":"momo","ok":false,"maGd":"MOMO-DH1"}
## PAYMENT_PROVIDER=paypal
ERROR [ExceptionHandler] Error: PAYMENT_PROVIDER="paypal" không hợp lệ (vnpay | momo | fake)
exit 1`, { sm: true, hl: [4, 7, 9, 10] })}
${bang(
  ['PAYMENT_PROVIDER', 'At startup', 'POST 60,000,000 ₫', 'Why'],
  [
    [c('vnpay'), 'Logs dùng cổng vnpay', `<span class="xanh">ok: true</span> (${c('VNP-DH1-60000000')})`, 'No 50M ₫ cap'],
    [c('momo'), 'Logs dùng cổng momo', `<span class="do">ok: false</span> (${c('MOMO-DH1')})`, 'MoMo refuses &gt; 50M ₫'],
    [c('paypal'), '<span class="do">Refuses to boot (exit 1)</span>', 'Never listens', 'Unknown config fails fast'],
  ],
  { crit: true, co: 19 },
)}`,
  },

  /* 10. Tests (1/2): Factory tests */
  {
    t: 'Testing without real charges (1/2): Factory tests',
    body: `${ts(`describe('PaymentModule chọn cổng theo cấu hình', () => {
  for (const [ten, Lop] of [['vnpay', VnpayGateway], ['momo', MomoGateway]] as const) {
    it(\`PAYMENT_PROVIDER=\${ten} ⇒ \${Lop.name}\`, async () => {
      const m = await Test.createTestingModule({ imports: [PaymentModule] })
        .overrideProvider(PAYMENT_PROVIDER).useValue(ten).compile();
      expect(m.get(PaymentGateway)).toBeInstanceOf(Lop);
    });
  }
  it('tên lạ ⇒ từ chối khởi động', async () => {
    await expect(Test.createTestingModule({ imports: [PaymentModule] })
      .overrideProvider(PAYMENT_PROVIDER).useValue('paypal').compile()
    ).rejects.toThrow(/không hợp lệ/);
  });
});`, { sm: true, hl: [5, 11, 12] })}
${two(
  box('Clean test isolation', `Overriding ${c('PAYMENT_PROVIDER')} keeps tests pure — no mutating ${c('process.env')} across parallel test cases.`, 'lam'),
  box('What these 3 tests prove', `1) ${c('vnpay')} and ${c('momo')} resolve to the exact classes.<br>2) Unknown ${c('paypal')} rejects ${c('compile()')} before boot.`, 'xanh'),
)}`,
  },

  /* 11. Tests (2/2): Unit + e2e + real Vitest output */
  {
    t: 'Testing without real charges (2/2): Unit, e2e & output',
    body: `${two(
      ts(`// Unit: assert exact charge recorded
const fake = new FakeGateway();
const m = await Test.createTestingModule({
  imports: [OrdersModule],
}).overrideProvider(PaymentGateway)
  .useValue(fake).compile();
const kq = await m.get(OrdersService).tao(120_000);
expect(kq).toMatchObject({ id:'DH1', ok:true });
expect(fake.daGoi).toEqual([['DH1', 120_000]]);`, { sm: true, hl: [5, 6, 9] }),
      ts(`// e2e: HTTP 201 valid, 400 negative vnd
const m = await Test.createTestingModule({
  imports: [OrdersModule],
}).overrideProvider(PaymentGateway)
  .useClass(FakeGateway).compile();
const app = m.createNestApplication({logger:false});
await app.init();
await request(app.getHttpServer()).post('/orders')
  .send({ vnd: 99_000 }).expect(201); // -5 ⇒ 400`, { sm: true, hl: [4, 5, 9] }),
    )}
${term(` ✓ src/lab27/orders.spec.ts > PaymentModule … > PAYMENT_PROVIDER=vnpay ⇒ VnpayGateway 47ms
 ✓ src/lab27/orders.spec.ts > PaymentModule … > PAYMENT_PROVIDER=momo ⇒ MomoGateway 2ms
 ✓ src/lab27/orders.spec.ts > PaymentModule … > tên lạ ⇒ từ chối khởi động 3ms
 ✓ src/lab27/orders.spec.ts > OrdersService với cổng giả > gọi charge đúng số tiền … 3ms
 ✓ src/lab27/orders.spec.ts > e2e POST /orders > 201 khi hợp lệ, 400 khi vnd âm 40ms
 Test Files  1 passed (1)  |  Tests  5 passed (5)  |  Duration  560ms`, { sm: true, hl: [6], title: 'vitest · real run' })}
<p style="font-size:19px;margin:0">Use ${c('useValue(fake)')} when you need to inspect ${c('fake.daGoi')}; ${c('useClass(FakeGateway)')} when Nest creates the instance (e2e).</p>`,
  },

  /* 12. Design decisions & trade-offs */
  {
    t: 'Design decisions & trade-offs',
    body: `${bang(
      ['Decision', 'What we chose', 'Why it works', 'Trade-off / watch out'],
      [
        ['Contract', c('abstract class PaymentGateway'), 'Exists at runtime → works directly as DI token', 'Slightly heavier than TS interface'],
        ['Config value', `Provider ${c('PAYMENT_PROVIDER')}`, 'Tests override cleanly; no global env mutation', 'One extra token constant to export'],
        ['Selection', `${c('useFactory')} + ${c('inject')}`, 'Gateways stay real providers (own deps/secrets)', 'All 3 constructors run at startup'],
        ['Module wall', `Export ${c('PaymentGateway')} only`, `${c('OrdersService')} cannot import concrete SDKs`, 'All callers must share one contract'],
      ],
      { crit: true, co: 19 },
    )}
${box('When a gateway constructor is expensive', `Because all three gateways appear in ${c('inject')}, Nest builds all three even though one is selected. If a constructor opens sockets or loads heavy certs, construct the chosen gateway <b>inside the factory</b> instead.`, '')}`,
  },

  /* 13. Common traps */
  {
    t: 'Common traps to avoid',
    body: `<p style="font-size:21px;margin:0">Three DI mistakes that break encapsulation, startup resolution, or test isolation:</p>
${vsd(
      cot(
        ts(`// 1. Branching inside OrdersService
if (process.env.PAYMENT_PROVIDER === 'momo')
  return this.momo.charge(id, vnd);`, { sm: true }),
        ts(`// 2. Interface token + mutating env
constructor(private gw: IPaymentGateway) {}
// → Nest can't resolve dependencies (?)
process.env.PAYMENT_PROVIDER = 'momo';`, { sm: true }),
        ts(`// 3. Leaking internals & silent fallback
exports: [VnpayGateway, MomoGateway],
return bang[ten] ?? vnpay; // hides typos!`, { sm: true }),
      ),
      cot(
        ts(`// 1. Depend only on abstract contract
constructor(private gw: PaymentGateway) {}
return this.gw.charge(id, vnd);`, { sm: true }),
        ts(`// 2. Abstract class + overrideProvider
export abstract class PaymentGateway { ... }
.overrideProvider(PAYMENT_PROVIDER)
  .useValue('momo') // no env mutation`, { sm: true }),
        ts(`// 3. Export contract only + fail fast
exports: [PaymentGateway],
if (!gw) throw new Error('không hợp lệ');`, { sm: true }),
      ),
      '✗ Coupled & fragile',
      '✓ Decoupled & testable',
    )}
${box('Litmus test', `If adding a new payment gateway forces you to edit ${c('orders.ts')}, the abstraction boundary has leaked.`, 'lam')}`,
  },

  /* 14. Real incident — Knight Capital */
  {
    t: 'Real incident: Knight Capital (1 August 2012)',
    body: `${knightSvg()}
${two(
  box('Lesson 1 · Reject unknown values', `A configuration value that selects an implementation must <b>refuse what it does not recognise</b> — our ${c('paypal')} ⇒ <b>exit 1</b>.`, 'do2'),
  box('Lesson 2 · Ban dangerous paths in prod', 'Test, fake, or retired code paths must be <b>impossible to activate in production</b> — even by an old flag (Exercise 2).', 'xanh'),
)}`,
  },

  /* 15. Extra exercise 1: Add ZaloPay */
  {
    t: 'Extra exercise 1: Add ZaloPay (0 lines in orders.ts)',
    body: `<p style="font-size:20px;margin:0"><b>Task:</b> Add ${c('ZalopayGateway')} (${c("ten = 'zalopay'")}, ${c('ZLP-${orderId}')}). <b>Constraint:</b> ${c('orders.ts')} stays untouched.</p>
${sql(`+@Injectable() export class ZalopayGateway extends PaymentGateway {
+  readonly ten = 'zalopay';
+  async charge(orderId: string, vnd: number) { return { ok: true, maGd: \`ZLP-\${orderId}\` }; }
+}
-export function chonGateway(ten, vnpay, momo, fake) {
+export function chonGateway(ten, vnpay, momo, fake, zalopay) {
+  const bang: Record<string, PaymentGateway> = { vnpay, momo, fake, zalopay };
   ...
-    VnpayGateway, MomoGateway, FakeGateway,
+    VnpayGateway, MomoGateway, FakeGateway, ZalopayGateway, // + in inject[]
--- orders.ts: không đổi dòng nào (0 lines changed)`, { lang: 'diff', sm: true })}
${term(`{"id":"DH1","vnd":250000,"congThanhToan":"zalopay","ok":true,"maGd":"ZLP-DH1"}`, { sm: true, title: 'PAYMENT_PROVIDER=zalopay · POST /orders {"vnd":250000}' })}
${box('Open / Closed Principle proved', `Open for extension (add ${c('ZalopayGateway')} inside ${c('PaymentModule')}), closed for modification (${c('orders.ts')} untouched).`, 'xanh')}`,
  },

  /* 16. Extra exercise 2: Block fake in production */
  {
    t: 'Extra exercise 2: Block fake in production',
    body: `${guardSvg()}
${two(
  ts(`if (ten === 'fake' && process.env.NODE_ENV === 'production')
  throw new Error('cổng giả bị cấm ở production');
const gw = ten && bang[ten];`, { sm: true, hl: [1, 2] }),
  term(`Error: cổng giả bị cấm ở production
exit 1`, { sm: true, hl: [1, 2], title: 'NODE_ENV=production PAYMENT_PROVIDER=fake' }),
  'r64',
)}
${box('Fail-fast guard', `Put the production guard <b>before</b> the lookup table so a stale flag or misconfigured deploy can never turn on ${c('FakeGateway')} in production.`, 'xanh')}`,
  },

  /* 17. Interview prep (1/2) */
  {
    t: 'Interview prep: Chapter 2 questions (1/2)',
    body: `${bang(
      ['Interview question', 'Accurate, senior-level answer'],
      [
        [`What does ${c('@Injectable()')} actually do?`, `Class decorator telling TypeScript to emit ${c('design:paramtypes')} for the constructor; Nest reads it to know what to inject. <b>Registration</b> happens in a module’s ${c('providers')}, not via the decorator.`],
        [`${c("Nest can't resolve dependencies of X (?, Y)")} — what do you check?`, `<b>? (no name):</b> an ${c('interface')} or ${c('import type')} (erased at runtime) ⇒ use a token or ${c('abstract class')}. <b>Class name:</b> is it in ${c('providers')}, in ${c('exports')}, and is that module imported?`],
        [`Why not mark everything ${c('@Global()')}?`, `It destroys the module wall: any module can depend on anything, nobody can see what a module needs, and refactors break distant code. Keep it for <b>config, logger, database</b>.`],
      ],
      { crit: true, co: 19 },
    )}
${box('Interview tip', `Naming the real mechanism (${c('design:paramtypes')}, module ${c('exports')}) immediately shows you understand how Nest DI works under the hood.`, 'lam')}`,
  },

  /* 18. Interview prep (2/2) */
  {
    t: 'Interview prep: Chapter 2 questions (2/2)',
    body: `${scopeSvg()}
${two(
  box('Q4 · Request scope — when & cost?', 'Use only when a provider truly needs the request object. Scope <b>bubbles up</b> to the controller, rebuilding the entire chain per request (<b>3,003</b> controllers for 3,000 requests in lesson 2.4). Prefer method <b>parameters</b> or <b>AsyncLocalStorage</b>.', ''),
  box('Q5 · How to test a payment service?', `Depend on abstract ${c('PaymentGateway')}; build with ${c('Test.createTestingModule')} + ${c('overrideProvider(PaymentGateway).useValue(fake)')}, then assert on what the fake recorded. Real gateway calls belong in separate sandbox contract tests.`, 'lam'),
)}`,
  },

  /* 19. On the job */
  {
    t: 'On the job: shipping a payment-gateway PR',
    body: `<p style="font-size:22px;margin:0">A clean DI boundary makes code review fast — reviewers verify the diff and test evidence in minutes.</p>
${two(
      cot(
        box('Real e-commerce ticket', '“Add MoMo, keep VNPAY as default, switch per environment by configuration.”<br><br>This lab is almost word-for-word that real production ticket.', 'lam'),
        box('Related tracks on CuongThai.com', `• <b>Online Payments 12.2</b> — webhooks, idempotency &amp; reconciliation across gateways.<br>• <b>Testing Lab 3</b> — honest test doubles (${c('FakeGateway')} records calls).`, ''),
      ),
      cot(
        '<p style="font-size:21px;font-weight:800;color:#b85a2b;margin:0">Attach to your Pull Request:</p>',
        steps([
          `<b>Zero diff in ${c('OrdersService')}</b> — reviewer sees business logic stayed completely decoupled.`,
          `<b>Check-script output</b> — proves ${c('vnpay')}, ${c('momo')}, and ${c('paypal')} (${c('exit 1')}) on the same build.`,
          `<b>5 green tests</b> — factory choice, unknown rejection, unit fake check, and e2e 201/400.`,
          `<b>Prod guard output</b> — proves ${c('fake')} cannot boot when ${c('NODE_ENV=production')}.`,
        ]),
      ),
      'r46',
    )}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why did we make ${c('PaymentGateway')} an ${c('abstract class')} instead of a TypeScript ${c('interface')}?</li>
<li>Why is ${c('PAYMENT_PROVIDER')} registered as a provider instead of reading ${c('process.env')} inside ${c('chonGateway')}?</li>
<li>What two startup-safety rules come directly from the 2012 Knight Capital incident?</li>
</ol>
${box('Answers', `1) TypeScript interfaces are erased at runtime; an ${c('abstract class')} remains a JS class and works as a DI token. 2) Tests can use ${c('overrideProvider(PAYMENT_PROVIDER).useValue(...)')} without mutating global ${c('process.env')}. 3) Reject unknown config values at startup (${c('exit 1')}), and block test/fake implementations in production.`, 'xanh')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary',
    body: `${flow([
      { t: 'Abstract Contract', s: 'PaymentGateway', mau: '#336791' },
      { t: 'Concrete Providers', s: 'Vnpay · Momo · Fake', mau: '#e08a1e' },
      { t: 'Config + Factory', s: 'useFactory + inject', mau: '#b85a2b' },
      { t: 'Startup Guard', s: 'fail-fast · exit 1', mau: '#2f7d4f' },
    ], { h: 130, fs: 21 })}
<ul style="font-size:23px">
<li><b>Contract</b> (${c('abstract class')}) + <b>implementations as providers</b> + <b>one factory</b> = swap gateways via configuration without touching ${c('OrdersService')}.</li>
<li><b>Config values are providers too</b>, so tests override the token cleanly instead of mutating ${c('process.env')}.</li>
<li><b>Fail fast at startup:</b> unknown names (${c('paypal')}) or dangerous prod settings (${c('fake')} + ${c('production')}) abort with <b>exit 1</b>.</li>
<li><b>Five tests green</b> in 560ms — zero real gateway calls.</li>
</ul>
${box('References & next', 'NestJS Docs: <b>Custom providers (useFactory)</b> · SEC Release <b>2013-222</b> (Knight Capital) · Practice more on <b>cuongthai.com/courses/nestjs</b>.', 'lam')}`,
  },
]);
