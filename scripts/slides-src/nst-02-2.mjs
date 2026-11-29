/**
 * nst-02-2 — NestJS · Chapter 2 · Lesson 2.2 "Providers in depth: useClass, useValue, useFactory, useExisting, tokens and @Inject"
 * Source: ngu-canh/bai-web.html (Chapter 2 · Lesson 2.2 — Six ways to say "here is how to build it").
 */
import {
  lamDeck, ts, term, bang, two, cot, box, steps, icards, iconSvg, hub, vsd, c,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-02-2',
  code: 'NEST 2.2',
  title: 'Providers in depth: recipes, tokens & @Inject',
  sub: 'useClass · useValue · useFactory · useExisting · tokens · @Optional()',
};

/* SVG 1: Everyday metaphor — token as claim ticket, provider as recipe behind the counter. */
const tokenRackSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs>
    <marker id="nstM1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="nstM1g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <!-- Left: Consumer -->
  <rect x="6" y="34" width="250" height="182" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="131" y="72" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">CheckoutService</text>
  <text x="131" y="102" text-anchor="middle" font-size="17" fill="#555">asks for tokens:</text>
  <rect x="26" y="118" width="210" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="131" y="140" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#245077">PaymentGateway</text>
  <rect x="26" y="160" width="210" height="32" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="131" y="182" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#9a4a12">@Inject(CAU_HINH)</text>

  <!-- Arrow 1 -->
  <line x1="262" y1="125" x2="332" y2="125" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#nstM1)"/>
  <text x="296" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">lookup</text>

  <!-- Center: Nest DI Container Rack -->
  <rect x="338" y="8" width="444" height="234" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="560" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Nest DI Container (token → recipe)</text>

  <rect x="358" y="54" width="180" height="36" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="448" y="78" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#245077">PaymentGateway</text>
  <text x="556" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">→</text>
  <rect x="574" y="54" width="190" height="36" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="669" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">useClass: Vnpay</text>

  <rect x="358" y="100" width="180" height="36" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="448" y="124" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">'CAU_HINH'</text>
  <text x="556" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">→</text>
  <rect x="574" y="100" width="190" height="36" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="669" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">useValue: { … }</text>

  <rect x="358" y="146" width="180" height="36" rx="7" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="448" y="170" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#9a4a12">'DB'</text>
  <text x="556" y="170" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">→</text>
  <rect x="574" y="146" width="190" height="36" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="669" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">useFactory: async</text>

  <rect x="358" y="192" width="180" height="36" rx="7" fill="#f3f0ea" stroke="#7a3d12" stroke-width="2"/>
  <text x="448" y="216" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#7a3d12">'LOGGER_CU'</text>
  <text x="556" y="216" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">→</text>
  <rect x="574" y="192" width="190" height="36" rx="7" fill="#fff" stroke="#7a3d12" stroke-width="2"/>
  <text x="669" y="216" text-anchor="middle" font-size="16" font-weight="700" fill="#7a3d12">useExisting: Log</text>

  <!-- Arrow 2 -->
  <line x1="788" y1="125" x2="858" y2="125" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#nstM1g)"/>
  <text x="822" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">inject</text>

  <!-- Right: Ready instances -->
  <rect x="864" y="34" width="240" height="182" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="984" y="74" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Ready values</text>
  <text x="984" y="108" text-anchor="middle" font-size="17" fill="#404040">new VnpayGateway()</text>
  <text x="984" y="138" text-anchor="middle" font-size="17" fill="#404040">{ phiDichVu: 2000 }</text>
  <text x="984" y="168" text-anchor="middle" font-size="17" fill="#404040">awaited DB client</text>
  <text x="984" y="198" text-anchor="middle" font-size="17" fill="#404040">shared LoggerThat</text>
</svg>`;

/* SVG 3: Abstract class survives compilation and acts as both TS type and runtime DI token. */
const abstractTokenSvg = () => `<svg viewBox="0 0 1110 150" width="1110" height="150" font-family="Arial">
  <defs>
    <marker id="nstM3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="6" y="16" width="320" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="166" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Constructor param</text>
  <text x="166" y="84" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">gw: PaymentGateway</text>
  <text x="166" y="114" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">no @Inject() required</text>

  <line x1="330" y1="75" x2="394" y2="75" stroke="#b85a2b" stroke-width="3" marker-end="url(#nstM3)"/>

  <rect x="400" y="16" width="315" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="557" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Runtime JS metadata</text>
  <text x="557" y="84" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">[PaymentGateway]</text>
  <text x="557" y="114" text-anchor="middle" font-size="16" fill="#555">abstract class exists in JS</text>

  <line x1="719" y1="75" x2="783" y2="75" stroke="#b85a2b" stroke-width="3" marker-end="url(#nstM3)"/>

  <rect x="789" y="16" width="315" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="946" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. Resolved provider</text>
  <text x="946" y="84" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">new VnpayGateway()</text>
  <text x="946" y="114" text-anchor="middle" font-size="16" fill="#555">swappable per env / test</text>
</svg>`;

/* SVG 4: Async useFactory startup timeline — Nest awaits Promise before constructing dependents. */
const asyncTimelineSvg = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs>
    <marker id="nstM4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Timeline bar -->
  <line x1="40" y1="146" x2="1070" y2="146" stroke="#bfbfbf" stroke-width="4"/>
  <circle cx="120" cy="146" r="8" fill="#336791"/><text x="120" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">0 ms</text>
  <circle cx="444" cy="146" r="8" fill="#e08a1e"/><text x="444" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">await 300 ms</text>
  <circle cx="769" cy="146" r="8" fill="#2f7d4f"/><text x="769" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">300 ms</text>
  <circle cx="1012" cy="146" r="8" fill="#1f6b40"/><text x="1012" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">app ready</text>

  <!-- Boxes -->
  <rect x="10" y="12" width="220" height="106" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="120" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. CAU_HINH</text>
  <text x="120" y="76" text-anchor="middle" font-size="16" fill="#555">resolve inject[0]</text>
  <text x="120" y="100" text-anchor="middle" font-size="16" fill="#555">pass cfg to factory</text>

  <line x1="234" y1="65" x2="278" y2="65" stroke="#b85a2b" stroke-width="3" marker-end="url(#nstM4)"/>

  <rect x="284" y="12" width="320" height="106" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="444" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. await ketNoiDb(cfg)</text>
  <text x="444" y="76" text-anchor="middle" font-size="16" fill="#555">Nest PAUSES dependents</text>
  <text x="444" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">throws → startup aborts</text>

  <line x1="608" y1="65" x2="652" y2="65" stroke="#b85a2b" stroke-width="3" marker-end="url(#nstM4)"/>

  <rect x="658" y="12" width="222" height="106" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="769" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. DB resolved</text>
  <text x="769" y="76" text-anchor="middle" font-size="16" fill="#555">[factory] log prints</text>
  <text x="769" y="100" text-anchor="middle" font-size="16" fill="#555">returns { query }</text>

  <line x1="884" y1="65" x2="914" y2="65" stroke="#b85a2b" stroke-width="3" marker-end="url(#nstM4)"/>

  <rect x="920" y="12" width="184" height="106" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1012" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">4. Checkout</text>
  <text x="1012" y="76" text-anchor="middle" font-size="16" fill="#555">built with</text>
  <text x="1012" y="100" text-anchor="middle" font-size="16" fill="#555">live DB</text>
</svg>`;

/* SVG 5: useExisting (one shared instance) vs useClass (two distinct instances). */
const aliasVsClassSvg = () => `<svg viewBox="0 0 1110 235" width="1110" height="235" font-family="Arial">
  <defs>
    <marker id="nstM5g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="nstM5r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Left panel: useExisting -->
  <rect x="6" y="6" width="538" height="223" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="275" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ useExisting: one shared instance</text>

  <rect x="26" y="58" width="175" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="113" y="86" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">LoggerThat</text>

  <rect x="26" y="122" width="175" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="113" y="150" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">'LOGGER_CU'</text>

  <line x1="205" y1="80" x2="298" y2="104" stroke="#2f7d4f" stroke-width="3" marker-end="url(#nstM5g)"/>
  <line x1="205" y1="144" x2="298" y2="122" stroke="#2f7d4f" stroke-width="3" marker-end="url(#nstM5g)"/>

  <rect x="304" y="72" width="220" height="82" rx="12" fill="#2f7d4f"/>
  <text x="414" y="107" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">LoggerThat #1</text>
  <text x="414" y="135" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#d7f3e3">single instance</text>

  <text x="275" y="206" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">logCu === log  →  true</text>

  <!-- Right panel: useClass under second token -->
  <rect x="566" y="6" width="538" height="223" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ useClass under new token: TWO instances</text>

  <rect x="586" y="58" width="175" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="673" y="86" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">LoggerThat</text>

  <rect x="586" y="122" width="175" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="673" y="150" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">'LOGGER_CU'</text>

  <line x1="765" y1="80" x2="858" y2="80" stroke="#c0392b" stroke-width="3" marker-end="url(#nstM5r)"/>
  <line x1="765" y1="144" x2="858" y2="144" stroke="#c0392b" stroke-width="3" marker-end="url(#nstM5r)"/>

  <rect x="864" y="56" width="220" height="48" rx="10" fill="#c0392b"/>
  <text x="974" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">LoggerThat #1</text>

  <rect x="864" y="120" width="220" height="48" rx="10" fill="#e08a1e"/>
  <text x="974" y="150" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">LoggerThat #2</text>

  <text x="835" y="206" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#a52a1d">logCu === log  →  false</text>
</svg>`;

/* SVG 6: Diagnostic decision tree for "Nest can't resolve dependencies of X (?)". */
const diagnoseSvg = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <defs>
    <marker id="nstM6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Root -->
  <rect x="6" y="102" width="266" height="110" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="139" y="138" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Can't resolve X (?)</text>
  <text x="139" y="168" text-anchor="middle" font-size="16" fill="#555">Check paramtypes[i]:</text>
  <text x="139" y="194" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">design:paramtypes</text>

  <!-- Branches -->
  <path d="M276,136 L346,56" stroke="#b85a2b" stroke-width="3" marker-end="url(#nstM6)"/>
  <path d="M276,157 L346,157" stroke="#b85a2b" stroke-width="3" marker-end="url(#nstM6)"/>
  <path d="M276,178 L346,258" stroke="#b85a2b" stroke-width="3" marker-end="url(#nstM6)"/>

  <!-- Row 1: Object -->
  <rect x="352" y="14" width="215" height="82" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="459" y="48" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">Object</text>
  <text x="459" y="76" text-anchor="middle" font-size="16" fill="#555">interface / type alias</text>

  <line x1="571" y1="55" x2="626" y2="55" stroke="#b85a2b" stroke-width="3" marker-end="url(#nstM6)"/>
  <rect x="632" y="14" width="472" height="82" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="652" y="46" font-size="19" font-weight="800" fill="#1f6b40">Fix: abstract class or @Inject(TOKEN)</text>
  <text x="652" y="76" font-size="17" fill="#404040">Interfaces vanish in JS — use a runtime key</text>

  <!-- Row 2: Function -->
  <rect x="352" y="116" width="215" height="82" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="459" y="150" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#245077">Function</text>
  <text x="459" y="178" text-anchor="middle" font-size="16" fill="#555">import type { Cls }</text>

  <line x1="571" y1="157" x2="626" y2="157" stroke="#b85a2b" stroke-width="3" marker-end="url(#nstM6)"/>
  <rect x="632" y="116" width="472" height="82" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="652" y="148" font-size="19" font-weight="800" fill="#1f6b40">Fix: remove "type" from the import</text>
  <text x="652" y="178" font-size="17" fill="#404040">Set consistent-type-imports to keep metadata</text>

  <!-- Row 3: Missing token / typo -->
  <rect x="352" y="218" width="215" height="82" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="459" y="252" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#a52a1d">RealClass / str</text>
  <text x="459" y="280" text-anchor="middle" font-size="16" fill="#555">missing from module</text>

  <line x1="571" y1="259" x2="626" y2="259" stroke="#b85a2b" stroke-width="3" marker-end="url(#nstM6)"/>
  <rect x="632" y="218" width="472" height="82" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="652" y="250" font-size="19" font-weight="800" fill="#1f6b40">Fix: register or export the token</text>
  <text x="652" y="280" font-size="17" fill="#404040">Check providers[], imports[] and token names</text>
</svg>`;

/* SVG 7: On the job — production useFactory sources vs E2E overrideProvider guard. */
const onTheJobSvg = () => `<svg viewBox="0 0 1110 168" width="1110" height="168" font-family="Arial">
  <defs>
    <marker id="nstM7b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="nstM7g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="nstM7r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Left: Where you read useFactory at work -->
  <rect x="6" y="6" width="500" height="156" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="256" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Where you read useFactory at work</text>
  <rect x="24" y="48" width="464" height="30" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="256" y="68" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#245077">TypeOrmModule.forRootAsync({ useFactory })</text>
  <rect x="24" y="86" width="464" height="30" rx="6" fill="#fff" stroke="#b85a2b" stroke-width="1.8"/>
  <text x="256" y="106" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#9a4a12">JwtModule.registerAsync({ useFactory })</text>
  <rect x="24" y="124" width="464" height="30" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="256" y="144" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#9a4a12">Custom Redis / Mail (async factory + inject)</text>

  <!-- Connecting arrow -->
  <line x1="512" y1="84" x2="588" y2="84" stroke="#b85a2b" stroke-width="3" marker-end="url(#nstM7b)"/>
  <text x="550" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">in E2E</text>

  <!-- Right: E2E overrideProvider guard -->
  <rect x="594" y="6" width="510" height="156" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="849" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">E2E Guard: overrideProvider(TOKEN)</text>

  <rect x="612" y="54" width="178" height="88" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="701" y="92" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#245077">PaymentGateway</text>
  <text x="701" y="118" text-anchor="middle" font-size="16" fill="#555">token in module</text>

  <line x1="794" y1="80" x2="862" y2="70" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6,4" marker-end="url(#nstM7r)"/>
  <rect x="868" y="48" width="218" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="977" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">✗ Payment Sandbox</text>

  <line x1="794" y1="112" x2="862" y2="122" stroke="#2f7d4f" stroke-width="3" marker-end="url(#nstM7g)"/>
  <rect x="868" y="102" width="218" height="44" rx="8" fill="#2f7d4f"/>
  <text x="977" y="130" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">✓ Safe Local Fake</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 2 — Modules and the DI', bai: '2.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Providers in depth:<br>recipes, tokens &amp; @Inject',
    sub: 'useClass · useValue · useFactory · useExisting · @Optional()<br>Six ways to tell NestJS how to build a dependency.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
<p style="margin:0;font-size:23px">Writing ${c('providers: [RoomsService]')} is just shorthand. Today we open the full provider toolbox:</p>
${icards([
  [iconSvg('<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>', '#336791'),
    'Four custom recipes',
    '<b>useClass</b>, <b>useValue</b>, <b>useFactory</b> (sync &amp; async), and <b>useExisting</b> — plus <b>@Optional()</b>.'],
  [iconSvg('<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/>', '#e08a1e'),
    'Tokens &amp; @Inject',
    'Classes, <b>abstract classes</b>, string constants, and Symbols — and why TypeScript interfaces fail.'],
  [iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b'),
    'Two real DI errors',
    'Decode <code class="i">(?)</code> from interfaces or <code class="i" style="white-space:nowrap">import type</code> in seconds.'],
  [iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f'),
    'Testing payoff',
    'Swap a real payment gateway for a fake with <code class="i">overrideProvider()</code> — zero edits to your service.'],
], 2, { fs: 20 })}
${box('Coming from Spring Boot?', 'Nest’s <code class="i">useFactory</code> + <code class="i">inject</code> matches a Spring <code class="i">@Bean</code> method in <code class="i">@Configuration</code>; <code class="i">useClass</code> maps an abstract contract to a concrete implementation.', 'lam')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example: token is key, provider is recipe',
    body: `
${tokenRackSvg()}
<p style="margin:0;font-size:22px">Think of Nest’s DI container as a <b>label → recipe</b> table. A consumer asks for a <b>token</b>; Nest looks up the matching recipe, builds the value once, and injects it.</p>
${two(
  box('Shorthand (what you wrote before)', `${c('providers: [RoomsService]')}<br>Nest expands this into the full provider object automatically behind the scenes.`, ''),
  box('Full custom provider', `${c('{ provide: RoomsService, useClass: RoomsService }')}<br>Splitting <b>token</b> from <b>recipe</b> unlocks all six patterns.`, 'xanh'),
)}`,
  },

  /* 4. Hub overview of the 6 ways */
  {
    t: 'Six ways to say “here is how to build it”',
    body: `
${hub(['Custom', 'Provider'], [
  { t: '① useClass', s: 'abstract class → real impl', mau: '#336791' },
  { t: '② useValue', s: 'config, constant, or fake', mau: '#2f7d4f' },
  { t: '③ Symbol token', s: 'collision-proof unique key', mau: '#b85a2b' },
  { t: '④ useFactory', s: 'computed from deps (async)', mau: '#e08a1e' },
  { t: '⑤ useExisting', s: 'alias to the same instance', mau: '#336791' },
  { t: '⑥ @Optional()', s: 'undefined if not registered', mau: '#7a3d12' },
], { w: 1110, h: 405, bw: 295, bh: 78, fs: 20 })}
${box('One module, every combination', 'Next we walk through one real checkout module (<code class="i">CheckoutService</code>) that uses all six side by side, and inspect its live output.', 'lam')}`,
  },

  /* 5. Injection tokens comparison table */
  {
    t: 'Injection tokens: what can sit in provide?',
    body: `
${bang(['Token kind', 'Exists at runtime?', 'Needs @Inject?', 'When to use'], [
  ['Concrete class', 'Yes (JS function)', 'No', 'Standard services like <code class="i">LoggerThat</code>'],
  ['Abstract class', 'Yes (JS function)', 'No', 'Contracts with several implementations (payment, mail, storage)'],
  ['String constant', 'Yes (string)', 'Yes', 'Config objects, plain values (<code class="i">CAU_HINH = \'CAU_HINH\'</code>)'],
  ['Symbol', 'Yes (unique)', 'Yes', 'Same as string, but impossible to collide across libraries'],
  ['TS interface', '<span class="do">No — erased!</span>', 'Cannot use', 'Compile-time type only — breaks runtime DI with <code class="i">(?)</code>'],
], { co: 19, crit: true, hl: [4] })}
${two(
  box('Why abstract class works', 'An <code class="i">abstract class</code> compiles to a real JavaScript function, so TypeScript writes it into <code class="i">design:paramtypes</code> — type safety <b>and</b> runtime token in one.', 'xanh'),
  box('Rule for string tokens', 'Always export a constant (<code class="i">CAU_HINH</code>) instead of repeating raw strings. A typo becomes a <b>compile error</b>, not a runtime crash.', ''),
)}`,
  },

  /* 6. Recipe 1: useClass + abstract class */
  {
    t: 'Recipe ①: useClass with an abstract class token',
    body: `
${ts(`// ① abstract class as token: no @Inject needed, full type safety
export abstract class PaymentGateway { abstract charge(vnd: number): string; }
@Injectable()
export class VnpayGateway extends PaymentGateway {
  charge(vnd: number) { return \`VNPAY đã trừ \${vnd.toLocaleString('vi-VN')}₫\`; }
}
// Registered in @Module({ providers: [...] }):
{ provide: PaymentGateway, useClass: VnpayGateway }`, { sm: true, hl: [2, 8] })}
${abstractTokenSvg()}
${box('Why this shines', '<code class="i">CheckoutService</code> depends only on <code class="i">PaymentGateway</code>. Switch VNPAY to Stripe or a mock in one module line — zero edits to <code class="i">CheckoutService</code>.', 'xanh')}`,
  },

  /* 7. Recipes 2 & 3: useValue + string & symbol tokens */
  {
    t: 'Recipes ② & ③: useValue with string & Symbol tokens',
    body: `
${two(
  ts(`// ② string constant  ③ unique symbol
export const CAU_HINH = 'CAU_HINH';
export const DONG_HO  = Symbol('DONG_HO');

// Inside CheckoutService constructor:
@Inject(CAU_HINH)
private readonly cfg: { phiDichVu: number },
@Inject(DONG_HO)
private readonly now: () => Date,`, { sm: true, hl: [2, 3, 6, 8] }),
  ts(`// Inside @Module({ providers: [...] })
{ provide: CAU_HINH,
  useValue: {
    phiDichVu: 2_000,
    dbUrl: 'postgres://lab/booking',
  } },

{ provide: DONG_HO,
  useValue: () => new Date('2026-11-24T08:00:00Z') },`, { sm: true, hl: [3, 9] }),
)}
${vsd(
  `<p style="margin:0;font-size:19px"><b>Raw string literals everywhere:</b><br>${c("@Inject('CAU_HINH')")} vs ${c("'CAU_HIHN'")}<br>Compiles cleanly — fails only when Nest boots.</p>`,
  `<p style="margin:0;font-size:19px"><b>Exported constant or Symbol:</b><br>${c('CAU_HINH')} catches typos at compile time; ${c("Symbol('DONG_HO')")} never collides with another library — great for a fixed test clock.</p>`,
  '✗ Fragile token',
  '✓ Safe non-class tokens',
)}`,
  },

  /* 8. Recipe 4: async useFactory + inject */
  {
    t: 'Recipe ④: async useFactory + inject',
    body: `
${ts(`export const DB = 'DB';
export async function ketNoiDb(cfg: { dbUrl: string }) {
  await new Promise((r) => setTimeout(r, 300));
  console.log(\`  [factory] đã kết nối \${cfg.dbUrl} sau 300 ms\`);
  return { query: (s: string) => \`rows(\${s})\` };
}
// Module registration:
{ provide: DB, useFactory: ketNoiDb, inject: [CAU_HINH] }`, { sm: true, hl: [2, 8] })}
${asyncTimelineSvg()}
${box('Async provider contract', 'Nest resolves <code class="i">inject: [CAU_HINH]</code> first, passes it to <code class="i">ketNoiDb</code>, and <b>awaits the Promise</b> before creating any service that needs <code class="i">DB</code>.', 'lam')}`,
  },

  /* 9. Recipes 5 & 6: useExisting & @Optional */
  {
    t: 'Recipes ⑤ & ⑥: useExisting alias & @Optional()',
    body: `
${aliasVsClassSvg()}
${two(
  ts(`// ⑤ alias: reuses existing LoggerThat
LoggerThat,
{ provide: 'LOGGER_CU', useExisting: LoggerThat },

// ⑥ optional: undefined if not provided
@Optional() @Inject('KHUYEN_MAI')
private readonly km?: { giam: number }`, { sm: true, hl: [3, 6] }),
  box('Do not abuse @Optional()', 'If <code class="i">\'KHUYEN_MAI\'</code> is absent, Nest injects <code class="i">undefined</code> instead of throwing. Great for optional promos — <b>never</b> slap <code class="i">@Optional()</code> on a database to silence errors: a missing DB must crash at startup.', 'do2'),
)}`,
  },

  /* 10. All six in CheckoutService */
  {
    t: 'All six recipes in one service: CheckoutService',
    body: `
${ts(`@Injectable() export class CheckoutService {
  constructor(
    private readonly gw: PaymentGateway,                           // ① abstract class
    @Inject(CAU_HINH) private readonly cfg: { phiDichVu: number }, // ② string token
    @Inject(DONG_HO) private readonly now: () => Date,             // ③ symbol token
    @Inject(DB) private readonly db: { query(s: string): string }, // ④ async factory
    @Inject('LOGGER_CU') private readonly logCu: LoggerThat,       // ⑤ alias
    private readonly log: LoggerThat,
    @Optional() @Inject('KHUYEN_MAI') private readonly km?: { giam: number }, // ⑥
  ) {}
  thanhToan(vnd: number) {
    const tong = vnd + this.cfg.phiDichVu - (this.km?.giam ?? 0);
    return { gw: this.gw.charge(tong), luc: this.now().toISOString(), /* + db, logCu===log, km */ };
  } }`, { sm: true, hl: [3, 4, 5, 6, 7, 9] })}
${box('Spot the pattern', 'Only ① <code class="i">PaymentGateway</code> and <code class="i">LoggerThat</code> omit <code class="i">@Inject</code> — both are classes at runtime. Non-class tokens <span style="white-space:nowrap">(②–⑥)</span> must be passed to <code class="i">@Inject(token)</code>.', 'lam')}`,
  },

  /* 11. Module registration + real output */
  {
    t: 'The module & real output side by side',
    body: `
${two(
  cot(
    ts(`@Module({ providers: [
  { provide: PaymentGateway, useClass: VnpayGateway },
  { provide: CAU_HINH, useValue: {
    phiDichVu: 2_000,
    dbUrl: 'postgres://lab/booking' } },
  { provide: DONG_HO,
    useValue: () => new Date('2026-11-24T08:00:00Z') },
  { provide: DB, useFactory: ketNoiDb,
    inject: [CAU_HINH] },
  LoggerThat,
  { provide: 'LOGGER_CU', useExisting: LoggerThat },
  CheckoutService,
] }) class AppModule {}`, { sm: true, hl: [2, 3, 8, 11] }),
    box('Boot & call', `${c('app.get(CheckoutService).thanhToan(150_000)')}<br>${c('app.get(PaymentGateway).constructor.name')}`, 'lam'),
  ),
  cot(
    term(`  [factory] đã kết nối postgres://lab/booking sau 300 ms
{
  gw: 'VNPAY đã trừ 152.000₫',
  luc: '2026-11-24T08:00:00.000Z',
  db: 'rows(INSERT payment)',
  aliasCungMotBan: true,
  khuyenMai: 'không có (@Optional ⇒ undefined)'
}
gateway thực là: VnpayGateway`, { sm: true, hl: [1, 3, 6, 9] }),
    box('Read the live output', '1) <b>[factory]</b> printed first — awaited 300 ms.<br>2) <b>152.000₫</b> = 150k + 2k fee.<br>3) <b>aliasCungMotBan: true</b> — same logger.<br>4) Runtime class is <b>VnpayGateway</b>.', 'xanh'),
  ),
)}`,
  },

  /* 12. Comparison table of all six recipes */
  {
    t: 'Six recipes compared: when to reach for each',
    body: `
${bang(['#', 'Recipe', 'Use it for', 'Seen in the output'], [
  ['①', '<code class="i">useClass</code> + abstract class', 'Contract with multiple implementations (payment, mail)', 'Asked for <code class="i">PaymentGateway</code>, got <code class="i">VnpayGateway</code> (no <code class="i">@Inject</code>)'],
  ['②', '<code class="i">useValue</code> + string', 'Config objects, constants, ready-made fakes', '<code class="i">phiDichVu</code> 2,000 added to the total'],
  ['③', 'Symbol token', 'Same as ②, immune to string collisions', 'Fixed clock — tests get deterministic time'],
  ['④', '<code class="i">useFactory</code> + <code class="i">inject</code>', 'Value computed from other providers (sync/async)', 'Factory printed first — Nest awaited Promise before service'],
  ['⑤', '<code class="i">useExisting</code>', 'Alias while renaming; two tokens, one instance', '<code class="i">aliasCungMotBan: true</code> — no second logger'],
  ['⑥', '<code class="i">@Optional()</code>', 'Feature that degrades cleanly if absent', 'No <code class="i">\'KHUYEN_MAI\'</code> ⇒ <code class="i">undefined</code>, no startup crash'],
], { co: 18, crit: true })}
${box('Rule of thumb', 'Put string tokens in exported constants (<code class="i">export const CAU_HINH = \'CAU_HINH\'</code>). Never scatter <code class="i">@Optional()</code> to hide missing infrastructure.', 'lam')}`,
  },

  /* 13. Resolve error #1: interface as parameter type */
  {
    t: 'Resolve error #1: typing a parameter as an interface',
    body: `
${ts(`interface Mailer { gui(to: string): void }
@Injectable()
class NotifyService { constructor(private readonly mailer: Mailer) {} }
@Module({ providers: [NotifyService] }) class M {}
await NestFactory.createApplicationContext(M, { logger: false, abortOnError: false });`, { sm: true, hl: [1, 3] })}
${term(`Nest can't resolve dependencies of the NotifyService (?).
Please make sure that the argument at index [0] is available in the current module.
Potential solutions:
- The dependency at index [0] appears to be undefined at runtime
- This commonly occurs when using 'import type' instead of 'import' for injectable classes
…`, { sm: true, hl: [1, 2] })}
${two(
  box('Why (?) with no class name?', 'TS erases <code class="i">interface Mailer</code> → metadata emits <code class="i">Object</code>. The <code class="i">import type</code> hint is generic!', 'do2'),
  box('The real fix', 'Switch <code class="i">Mailer</code> to an <code class="i">abstract class</code>, or keep the interface and add <code class="i">@Inject(MAILER)</code>.', 'xanh'),
)}`,
  },

  /* 14. Resolve error #2: import type */
  {
    t: 'Resolve error #2: import type erases your class token',
    body: `
${ts(`import type { RoomsService } from './kieu.js';   // ← just one word: "type"
import { RoomsService as RS } from './kieu.js';

@Injectable() class BookingsService { constructor(private readonly rooms: RoomsService) {} }
console.log('design:paramtypes =', Reflect.getMetadata('design:paramtypes', BookingsService));
@Module({ providers: [BookingsService, RS] }) class M {}`, { sm: true, hl: [1, 5] })}
${term(`design:paramtypes = [ [Function: Function] ]
Nest can't resolve dependencies of the BookingsService (?).
Please make sure that the argument Function at index [0] is available in the M module.`, { sm: true, hl: [1, 3] })}
${vsd(
  `<p style="margin:0;font-size:19px"><b>Type-only import:</b> ${c('import type { RoomsService }')}<br>Erased at compile time → TypeScript writes generic ${c('Function')}. The provider <i>is</i> registered under its real class, which nobody asked for.</p>`,
  `<p style="margin:0;font-size:19px"><b>Value import:</b> ${c('import { RoomsService }')}<br>Remove the word ${c('type')}. If ESLint re-adds it, configure ${c('consistent-type-imports')} to ignore decorator metadata.</p>`,
  '✗ Editor quick-fix / lint trap',
  '✓ Keep class imports as values',
)}`,
  },

  /* 15. Diagnostic decision tree for (?) */
  {
    t: 'Diagnosing (?) in 10 seconds',
    body: `
${diagnoseSvg()}
${box('Key diagnostic command', 'Whenever Nest prints <code class="i">(?)</code> at index <code class="i">[i]</code>, inspect <code class="i">Reflect.getMetadata(\'design:paramtypes\', YourClass)</code> — <code class="i">Object</code> means interface; <code class="i">Function</code> means <code class="i">import type</code>.', 'lam')}`,
  },

  /* 16. Testing payoff: overrideProvider */
  {
    t: 'Testing payoff: swap real for fake with overrideProvider',
    body: `
${ts(`const charge = vi.fn((vnd: number) => \`GIẢ \${vnd}\`);
const mod = await Test.createTestingModule({ providers: [
  CheckoutService, LoggerThat,
  { provide: PaymentGateway, useClass: VnpayGateway },
  { provide: CAU_HINH, useValue: { phiDichVu: 2_000 } },
  { provide: DONG_HO, useValue: () => new Date(0) },
  { provide: 'DB', useValue: { query: () => 'rows' } },
  { provide: 'LOGGER_CU', useExisting: LoggerThat },
] }).overrideProvider(PaymentGateway).useValue({ charge }).compile();
const kq = mod.get(CheckoutService).thanhToan(100_000);
expect(charge).toHaveBeenCalledWith(102_000); expect(kq.gw).toBe('GIẢ 102000');`, { sm: true, hl: [1, 9, 11] })}
${term(` ✓ src/b22/checkout.spec.ts > CheckoutService > thay gateway thật bằng bản giả… 61ms
 Test Files  1 passed (1)
      Tests  1 passed (1)`, { sm: true, hl: [1] })}
${box('Same token, different recipe', '<code class="i">overrideProvider(token)</code> swaps the recipe <b>before</b> compilation. <code class="i">CheckoutService</code> is untouched — and the test proves it charges 100k + 2k fee.', 'xanh')}`,
  },

  /* 17. On the job */
  {
    t: 'On the job: useFactory & avoiding sandbox leaks',
    body: `
${onTheJobSvg()}
${two(
  box('When e2e hits the real payment sandbox', 'At work you read <code class="i">useFactory</code> far more than you write it. If an e2e test suddenly calls the <b>real payment sandbox</b>, ask one question first: <b>which token was not overridden?</b>', 'do2'),
  box('Good habit on a new repo', 'Document every custom injection token in <code class="i">README.md</code> and flag which ones tests must replace with <code class="i">overrideProvider()</code> — before anyone accidentally charges a sandbox card.', 'xanh'),
)}
${box('Key vocabulary you will hear in code reviews', '<b>custom provider</b> = <code class="i">{ provide, use… }</code> · <b>injection token</b> = <code class="i">provide</code> key · <code class="i">@Inject(token)</code> = explicit key · <b>async provider</b> = Promise factory · <b>overrideProvider</b> = test-time swap.', 'lam')}`,
  },

  /* 18. Practice: three quick experiments */
  {
    t: 'Practice: predict the output of three edits',
    body: `
<p style="margin:0;font-size:22px">Predict what changes in the real run before reading the terminal output on the right:</p>
${two(
  steps([
    `Change ④ so ${c('ketNoiDb')} throws when ${c('dbUrl')} is missing. Does ${c('CheckoutService')} get built?`,
    `Register ${c("'KHUYEN_MAI'")} via ${c('useValue')}: <code class="i" style="white-space:nowrap">{ giam: 10_000 }</code>. Which lines change?`,
    `Replace ${c('useExisting')} with <code class="i" style="white-space:nowrap">useClass: LoggerThat</code>. Predict ${c('aliasCungMotBan')}.`,
  ]),
  term(`## bt1
✗ thiếu dbUrl
## bt2
  gw: 'VNPAY đã trừ 142.000₫',
  aliasCungMotBan: true,
  khuyenMai: { giam: 10000 }
## bt3
  gw: 'VNPAY đã trừ 152.000₫',
  aliasCungMotBan: false,`, { sm: true, hl: [2, 4, 6, 9] }),
)}
${box('Why each happens', '<b>1)</b> <code class="i">createApplicationContext</code> rejects — nothing depending on <code class="i">DB</code> is built (no half-started app). <b>2)</b> 150k + 2k − 10k = <b>142.000₫</b>, and <code class="i">khuyenMai</code> prints the object. <b>3)</b> <code class="i">false</code>: <code class="i">useClass</code> under a new token is a <b>second</b> recipe ⇒ a second instance; only <code class="i">useExisting</code> aliases the first.', 'xanh')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why can an ${c('abstract class')} work as a token without ${c('@Inject')}, while a TypeScript ${c('interface')} fails with ${c('(?)')}?</li>
<li>What happens to ${c('CheckoutService')} if an async ${c('useFactory')} takes 300 ms — or rejects with an error?</li>
<li>What is the difference between <code class="i" style="white-space:nowrap">{ provide: 'A', useExisting: B }</code> and <code class="i" style="white-space:nowrap">{ provide: 'A', useClass: B }</code>?</li>
</ol>
${box('Answers', '<b>1)</b> An abstract class compiles to a real JS function, so it appears in <code class="i">design:paramtypes</code>; an interface is erased to <code class="i">Object</code>. <b>2)</b> Nest awaits the Promise before creating dependents; if it rejects, startup aborts cleanly. <b>3)</b> <code class="i">useExisting</code> points to B’s existing instance (<code class="i">===</code>); <code class="i">useClass</code> builds a separate second instance.', 'xanh')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>Four recipes: <b>useClass</b>, <b>useValue</b>, <b>useFactory</b> (+ ${c('inject')}, may be async), and <b>useExisting</b> — plus <b>@Optional()</b></li>
<li><b>Abstract class</b> = contract + runtime token in one; interfaces and values need ${c('@Inject(TOKEN)')}</li>
<li>${c('(?)')} at an index means erased metadata: ${c('Object')} (interface) or ${c('Function')} (<code class="i" style="white-space:nowrap">import type</code>)</li>
<li>Keep module definitions intact in tests — swap recipes cleanly with ${c('overrideProvider()')}</li>
<li>Next: <b>Lesson 2.3 — Modules</b>: ${c('imports')}, ${c('exports')}, encapsulation, and ${c('@Global()')}</li>
</ul>
${box('Official NestJS references', '<b>docs.nestjs.com/fundamentals/custom-providers</b> · <b>async-providers</b> · <b>testing</b>', 'lam')}`,
  },
]);
