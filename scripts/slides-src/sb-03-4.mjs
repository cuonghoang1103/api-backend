/**
 * sb-03-4 — Spring Boot · Chapter 3 · Lesson 3.4 "Bean lifecycle and scopes" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Spring Boot 4.1.2, Tomcat 11.0.27, Java 21; profile-leak.mjs trên Node.js 22.22.2).
 */
import { lamDeck, java, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c, cap } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-03-4',
  code: 'SB 3.4',
  title: 'Bean lifecycle and scopes',
  sub: '14 lifecycle steps · BeanPostProcessor · singleton · prototype · request proxy',
};

/* 1. Ví dụ đời thường: quầy lễ tân phòng khám (bảng chung vs sổ riêng). */
const clinicSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left: Shared clipboard -->
  <rect x="10" y="10" width="530" height="275" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Shared clipboard = singleton field</text>
  <rect x="26" y="68" width="144" height="86" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="98" y="102" text-anchor="middle" font-size="17" font-weight="800" fill="#333">Desk A (sv6)</text>
  <text x="98" y="132" text-anchor="middle" font-size="16" fill="#555">writes "sv6"</text>
  <rect x="380" y="68" width="144" height="86" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="452" y="102" text-anchor="middle" font-size="17" font-weight="800" fill="#333">Desk B (sv10)</text>
  <text x="452" y="132" text-anchor="middle" font-size="16" fill="#555">writes "sv10"</text>
  <!-- Clipboard in center -->
  <rect x="242" y="56" width="66" height="16" rx="5" fill="#b85a2b"/>
  <rect x="200" y="66" width="150" height="114" rx="10" fill="#fff7ef" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">CLIPBOARD</text>
  <text x="275" y="126" text-anchor="middle" font-size="17" fill="#999" font-family="Menlo,monospace" text-decoration="line-through">sv6</text>
  <text x="275" y="158" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">sv10</text>
  <line x1="172" y1="111" x2="196" y2="111" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <line x1="378" y1="111" x2="354" y2="111" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <text x="275" y="224" text-anchor="middle" font-size="18" fill="#404040">Desk A walks back with file → reads "sv10"</text>
  <text x="275" y="254" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Wrong patient record handed out!</text>

  <!-- Right: Own notepad -->
  <rect x="570" y="10" width="530" height="275" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Own notepad = local var / @RequestScope</text>
  <rect x="598" y="66" width="222" height="116" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="709" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Desk A (sv6)</text>
  <rect x="618" y="110" width="182" height="56" rx="8" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="709" y="144" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">pad: "sv6"</text>
  <rect x="850" y="66" width="222" height="116" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="961" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Desk B (sv10)</text>
  <rect x="870" y="110" width="182" height="56" rx="8" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="961" y="144" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">pad: "sv10"</text>
  <text x="835" y="224" text-anchor="middle" font-size="18" fill="#404040">Each thread keeps its own stack / request</text>
  <text x="835" y="254" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Zero overwrites — even under 200 threads</text>
</svg>`;

/* 2. Toàn bộ vòng đời bean (bước 0–14). */
const lifecycleSvg = () => `<svg viewBox="0 0 1110 354" width="1110" height="354" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arRd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <text x="12" y="22" font-size="16" font-weight="800" fill="#336791">PHASE 1 · STARTUP, WIRING &amp; PROXYING (STEPS 0–8)</text>

  <!-- Row 1 -->
  <rect x="10" y="34" width="225" height="116" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="122" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">0–2 · Create &amp; wire</text>
  <text x="122" y="96" text-anchor="middle" font-size="16" fill="#444">0. deps (PhoneBook)</text>
  <text x="122" y="124" text-anchor="middle" font-size="16" fill="#444">1. constructor · 2. DI</text>
  <line x1="237" y1="92" x2="257" y2="92" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="260" y="34" width="175" height="116" rx="12" fill="#f4f6f8" stroke="#5a6c7d" stroke-width="2.5"/>
  <text x="347" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#3b4a59">3 · Aware</text>
  <text x="347" y="96" text-anchor="middle" font-size="16" fill="#444">BeanNameAware</text>
  <text x="347" y="124" text-anchor="middle" font-size="16" fill="#444">ContextAware…</text>
  <line x1="437" y1="92" x2="457" y2="92" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="460" y="34" width="335" height="116" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="627" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">4–7 · BPP before + Init</text>
  <text x="627" y="96" text-anchor="middle" font-size="16" fill="#444">4. BPP before · 5. @PostConstruct</text>
  <text x="627" y="124" text-anchor="middle" font-size="16" fill="#444">6. InitializingBean · 7. initMethod</text>
  <line x1="797" y1="92" x2="817" y2="92" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="820" y="34" width="280" height="116" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="960" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">8 · BPP after ★</text>
  <text x="960" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Proxies created here!</text>
  <text x="960" y="124" text-anchor="middle" font-size="16" fill="#444">@Transactional, @Async</text>

  <!-- Connector row 1 to row 2 (routed clear of Phase 2 header) -->
  <path d="M960,152 L960,176 L147,176 L147,219" fill="none" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arB)"/>

  <text x="172" y="210" font-size="16" font-weight="800" fill="#2f7d4f">PHASE 2 · RUNNING &amp; GRACEFUL SHUTDOWN (STEPS 9–14)</text>
  <text x="760" y="210" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">ctx.close() / SIGTERM</text>

  <!-- Row 2 -->
  <rect x="10" y="224" width="275" height="122" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="147" y="256" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">9 · SmartLifecycle.start()</text>
  <text x="147" y="288" text-anchor="middle" font-size="16" fill="#444">after ALL singletons exist</text>
  <text x="147" y="318" text-anchor="middle" font-size="16" fill="#444">web server, consumers</text>
  <line x1="287" y1="285" x2="312" y2="285" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="315" y="224" width="235" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="432" y="256" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">10 · AppReadyEvent</text>
  <text x="432" y="288" text-anchor="middle" font-size="16" fill="#444">app is fully up</text>
  <text x="432" y="318" text-anchor="middle" font-size="16" fill="#444">safe for cache warm-up</text>
  <line x1="552" y1="285" x2="577" y2="285" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="580" y="224" width="150" height="122" rx="22" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="655" y="262" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">In use</text>
  <text x="655" y="294" text-anchor="middle" font-size="16" fill="#444">hours / days</text>
  <text x="655" y="320" text-anchor="middle" font-size="16" fill="#444">serving traffic</text>
  <line x1="732" y1="285" x2="786" y2="285" stroke="#c0392b" stroke-width="3" marker-end="url(#arRd)"/>

  <rect x="790" y="224" width="310" height="122" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="945" y="256" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">11–14 · Reverse shutdown</text>
  <text x="945" y="288" text-anchor="middle" font-size="16" fill="#444">11. stop() · 12. @PreDestroy</text>
  <text x="945" y="318" text-anchor="middle" font-size="16" fill="#444">13. destroy · 14. destroyMethod</text>
</svg>`;

/* 3. BeanPostProcessor bọc init và trả về proxy. */
const bppProxySvg = () => `<svg viewBox="0 0 1110 178" width="1110" height="178" font-family="Arial">
  <defs>
    <marker id="arP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="18" width="190" height="94" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="105" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Raw bean</text>
  <text x="105" y="86" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">SmsGateway</text>
  <line x1="202" y1="65" x2="228" y2="65" stroke="#b85a2b" stroke-width="3" marker-end="url(#arP)"/>

  <rect x="232" y="18" width="206" height="94" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="335" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">4. BPP before</text>
  <text x="335" y="86" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">beforeInit(bean)</text>
  <line x1="440" y1="65" x2="466" y2="65" stroke="#b85a2b" stroke-width="3" marker-end="url(#arP)"/>

  <rect x="470" y="18" width="186" height="94" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="563" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">5–7. Init</text>
  <text x="563" y="86" text-anchor="middle" font-size="16" fill="#444">@PostConstruct…</text>
  <line x1="658" y1="65" x2="684" y2="65" stroke="#b85a2b" stroke-width="3" marker-end="url(#arP)"/>

  <rect x="688" y="18" width="188" height="94" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="782" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">8. BPP after</text>
  <text x="782" y="86" text-anchor="middle" font-size="16" fill="#444">may swap object</text>
  <line x1="878" y1="65" x2="904" y2="65" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>

  <rect x="908" y="10" width="192" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="1004" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Proxy ★</text>
  <text x="1004" y="74" text-anchor="middle" font-size="16" fill="#333">@Transactional</text>
  <text x="1004" y="100" text-anchor="middle" font-size="16" fill="#333">@Async, @Cacheable</text>

  <rect x="10" y="134" width="1090" height="36" rx="8" fill="#eef4fa"/>
  <text x="555" y="158" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">From step 8 onward, every other bean receives the PROXY — not your raw object (Lesson 3.5).</text>
</svg>`;

/* 4. Minh hoạ 3 scope chính (singleton / prototype / request). */
const scopesMiniSvg = () => `<svg viewBox="0 0 1110 134" width="1110" height="134" font-family="Arial">
  <defs>
    <marker id="arS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#666"/></marker>
  </defs>
  <!-- singleton -->
  <rect x="0" y="6" width="350" height="122" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="175" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">singleton (1 shared)</text>
  <text x="42" y="64" font-size="16" fill="#555">T1</text><text x="42" y="88" font-size="16" fill="#555">T2</text><text x="42" y="110" font-size="16" fill="#555">T3</text>
  <line x1="72" y1="58" x2="155" y2="76" stroke="#666" stroke-width="2" marker-end="url(#arS)"/>
  <line x1="72" y1="82" x2="155" y2="82" stroke="#666" stroke-width="2" marker-end="url(#arS)"/>
  <line x1="72" y1="104" x2="155" y2="88" stroke="#666" stroke-width="2" marker-end="url(#arS)"/>
  <rect x="162" y="50" width="166" height="58" rx="9" fill="#336791"/>
  <text x="245" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">1 bean instance</text>

  <!-- prototype -->
  <rect x="380" y="6" width="350" height="122" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">prototype (new per ask)</text>
  <rect x="404" y="48" width="88" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="448" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">#1</text>
  <rect x="511" y="48" width="88" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="555" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">#2</text>
  <rect x="618" y="48" width="88" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="662" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">#3</text>
  <text x="555" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">forgotten by Spring (no @PreDestroy)</text>

  <!-- request -->
  <rect x="760" y="6" width="350" height="122" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="935" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">request (1 per HTTP req)</text>
  <rect x="784" y="48" width="138" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="853" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Req 1 → #1</text>
  <rect x="948" y="48" width="138" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1017" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Req 2 → #2</text>
  <text x="935" y="116" text-anchor="middle" font-size="16" fill="#444">isolated per request via scoped proxy</text>
</svg>`;

/* 5. Bẫy prototype trong singleton vs ObjectProvider. */
const protoTrapSvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="arBad" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arOk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: direct injection -->
  <rect x="10" y="10" width="530" height="290" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Direct injection: CartHolder(Cart)</text>
  <rect x="32" y="68" width="218" height="96" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="141" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">CartHolder</text>
  <text x="141" y="128" text-anchor="middle" font-size="16" fill="#555">singleton</text>
  <text x="141" y="152" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">final Cart cart</text>
  <line x1="252" y1="116" x2="342" y2="116" stroke="#c0392b" stroke-width="3" marker-end="url(#arBad)"/>
  <text x="296" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">once</text>
  <rect x="348" y="76" width="168" height="80" rx="10" fill="#fff7ef" stroke="#c0392b" stroke-width="2.5"/>
  <text x="432" y="112" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Cart #1</text>
  <text x="432" y="140" text-anchor="middle" font-size="16" fill="#555">reused forever</text>
  <rect x="32" y="186" width="484" height="50" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="274" y="217" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">injected().id() → 1  |  injected().id() → 1</text>
  <text x="275" y="274" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Container was asked only ONCE at startup</text>

  <!-- Right: ObjectProvider -->
  <rect x="570" y="10" width="530" height="290" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ ObjectProvider&lt;Cart&gt;: ask each time</text>
  <rect x="592" y="68" width="236" height="96" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="710" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">CartHolder</text>
  <text x="710" y="128" text-anchor="middle" font-size="16" fill="#555">singleton</text>
  <text x="710" y="152" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">ObjectProvider&lt;Cart&gt;</text>
  <line x1="830" y1="98" x2="916" y2="86" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arOk)"/>
  <line x1="830" y1="134" x2="916" y2="146" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arOk)"/>
  <text x="872" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">call 1</text>
  <text x="872" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">call 2</text>
  <rect x="922" y="62" width="154" height="48" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="999" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Cart #2</text>
  <rect x="922" y="122" width="154" height="48" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="999" y="152" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Cart #3</text>
  <rect x="592" y="186" width="484" height="50" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="834" y="217" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">fresh().id() → 2     |  fresh().id() → 3</text>
  <text x="835" y="274" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">getObject() asks container on EVERY call</text>
</svg>`;

/* 6. Scoped proxy (CGLIB) phân giải RequestInfo theo từng request. */
const scopedProxySvg = () => `<svg viewBox="0 0 1110 335" width="1110" height="335" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arGr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Controller -->
  <rect x="10" y="76" width="275" height="150" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="147" y="112" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">ScopeController</text>
  <text x="147" y="138" text-anchor="middle" font-size="16" fill="#555">singleton · hash 1714049382</text>
  <rect x="28" y="158" width="239" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="147" y="187" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">final RequestInfo info</text>

  <line x1="287" y1="151" x2="354" y2="151" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arO)"/>
  <text x="320" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">holds</text>

  <!-- Scoped proxy -->
  <rect x="358" y="56" width="322" height="190" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="519" y="92" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Scoped Proxy (stateless)</text>
  <rect x="376" y="108" width="286" height="36" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="519" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">RequestInfo$$SpringCGLIB$$0</text>
  <text x="519" y="174" text-anchor="middle" font-size="16" fill="#555">Created once at startup.</text>
  <text x="519" y="200" text-anchor="middle" font-size="16" fill="#555">Every call looks up the instance</text>
  <text x="519" y="224" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">bound to the current HTTP request</text>

  <!-- Fan-out to 3 HTTP requests -->
  <line x1="682" y1="110" x2="804" y2="52" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arGr)"/>
  <line x1="682" y1="151" x2="804" y2="151" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arGr)"/>
  <line x1="682" y1="192" x2="804" y2="250" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arGr)"/>
  <text x="736" y="66" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Req 1</text>
  <text x="744" y="141" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Req 2</text>
  <text x="736" y="246" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Req 3</text>

  <rect x="810" y="12" width="290" height="80" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="955" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">RequestInfo (id = 1)</text>
  <text x="955" y="72" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">info.id() 2× → 1, 1</text>

  <rect x="810" y="111" width="290" height="80" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="955" y="143" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">RequestInfo (id = 2)</text>
  <text x="955" y="171" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">info.id() 2× → 2, 2</text>

  <rect x="810" y="210" width="290" height="80" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="955" y="242" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">RequestInfo (id = 3)</text>
  <text x="955" y="270" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">info.id() 2× → 3, 3</text>

  <text x="555" y="322" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Each instance lives only for its HTTP request — the shared proxy holds zero per-user state.</text>
</svg>`;

/* 7. Dòng thời gian race condition 50ms giữa 2 luồng Tomcat. */
const raceSvg = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <defs>
    <marker id="arRc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Lane labels -->
  <text x="10" y="44" font-size="18" font-weight="800" fill="#245077">Thread 1 (sv6)</text>
  <text x="10" y="118" font-size="18" font-weight="800" fill="#a52a1d">Thread 2 (sv10)</text>

  <!-- Thread 1 bar -->
  <rect x="180" y="14" width="255" height="46" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="307" y="43" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">currentStudent = "sv6"</text>
  <line x1="438" y1="37" x2="758" y2="37" stroke="#888" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="598" y="24" text-anchor="middle" font-size="16" fill="#555">Thread.sleep(50) — DB load…</text>
  <rect x="762" y="14" width="338" height="46" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="931" y="43" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">reads "sv10" → WRONG PROFILE!</text>

  <!-- Thread 2 overwrite -->
  <rect x="468" y="88" width="262" height="46" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="599" y="117" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">currentStudent = "sv10"</text>
  <line x1="599" y1="86" x2="599" y2="46" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 3" marker-end="url(#arRc)"/>
  <text x="748" y="117" font-size="16" font-weight="700" fill="#a52a1d">← overwrites the SAME singleton field!</text>

  <!-- Time axis -->
  <line x1="180" y1="150" x2="1095" y2="150" stroke="#bfbfbf" stroke-width="2"/>
  <text x="307" y="169" text-anchor="middle" font-size="16" fill="#666">t = 0 ms</text>
  <text x="599" y="169" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">t ≈ 20 ms (collision)</text>
  <text x="931" y="169" text-anchor="middle" font-size="16" fill="#666">t = 50 ms</text>
</svg>`;

/* 8. Sự cố thật Steam Giáng sinh 2015. */
const steamSvg = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs>
    <marker id="arSt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="14" width="230" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="125" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">1. DoS attack</text>
  <text x="125" y="76" text-anchor="middle" font-size="16" fill="#444">Christmas Day 2015</text>
  <text x="125" y="102" text-anchor="middle" font-size="16" fill="#444">heavy traffic spike</text>
  <line x1="242" y1="67" x2="270" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#arSt)"/>

  <rect x="275" y="14" width="245" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="397" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2. Bad cache config</text>
  <text x="397" y="76" text-anchor="middle" font-size="16" fill="#444">deployed mid-incident</text>
  <text x="397" y="102" text-anchor="middle" font-size="16" fill="#444">caches logged-in pages</text>
  <line x1="522" y1="67" x2="550" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#arSt)"/>

  <rect x="555" y="14" width="250" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="680" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">3. Shared cache slot</text>
  <text x="680" y="76" text-anchor="middle" font-size="16" fill="#444">per-user HTML stored</text>
  <text x="680" y="102" text-anchor="middle" font-size="16" fill="#444">where everyone reads</text>
  <line x1="807" y1="67" x2="835" y2="67" stroke="#c0392b" stroke-width="3" marker-end="url(#arSt)"/>

  <rect x="840" y="14" width="260" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3.5"/>
  <text x="970" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">4. ~34,000 exposed</text>
  <text x="970" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">11:50–13:20 PST (≈ 90 min)</text>
  <text x="970" y="102" text-anchor="middle" font-size="16" fill="#444">strangers’ account pages</text>

  <rect x="10" y="136" width="1090" height="40" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="555" y="162" text-anchor="middle" font-size="17" fill="#404040"><tspan font-weight="800" fill="#a52a1d">Exposed:</tspan> billing &amp; email addresses, partial card digits   ·   <tspan font-weight="800" fill="#1f6b40">Safe:</tspan> full card numbers &amp; passwords</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 3 — Spring core', bai: '3.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Bean lifecycle<br>and scopes',
    sub: 'From constructor to @PreDestroy — and why mutable state<br>in a singleton leaks 182 of 200 user profiles.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
${flow([
  { t: '1. Lifecycle (0–14)', s: 'create, init, proxy, stop', mau: '#336791' },
  { t: '2. Scopes & proxies', s: 'singleton, prototype, request', mau: '#e08a1e' },
  { t: '3. Thread safety', s: '182/200 leak & Steam 2015', mau: '#c0392b' },
], { h: 108, fs: 21 })}
<ul style="font-size:22px">
  <li>The exact <b>14-step bean lifecycle</b>: where dependencies, ${c('@PostConstruct')}, proxies and ${c('@PreDestroy')} run</li>
  <li>Why exceptions in ${c('@PostConstruct')} abort boot — and why ${c('kill -9')} skips cleanup</li>
  <li>The <b>5 Spring scopes</b> and how to fix the <b>prototype-in-singleton</b> trap (${c('ObjectProvider')})</li>
  <li>How ${c('@RequestScope')} works inside a singleton controller through a <b>CGLIB scoped proxy</b></li>
  <li>Why <b>state in a singleton</b> leaks user data — measured at <b>182 / 200</b> + the Steam 2015 incident</li>
</ul>
${box('Rule to remember throughout this lesson', 'Singleton beans hold <b>only final dependencies &amp; configuration</b> — never per-request or per-user data.', 'xanh')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: a clinic reception desk',
    body: `
${clinicSvg()}
<p style="font-size:22px;margin:0">A Spring singleton bean is set up once at startup and serves hundreds of concurrent requests — like a clinic reception desk shared by many receptionists.</p>
${two(
  box('Why the bug sneaks into production', 'Manual tests use <b>one tester, one request at a time</b> — the clipboard is never overwritten until real traffic arrives.', 'do2'),
  box('Code review red flag', `In Spring teams, a <b>non-final field</b> inside a ${c('@Service')} or ${c('@RestController')} is treated as an immediate red flag.`, 'lam')
)}`,
  },

  /* 4. Full lifecycle overview SVG */
  {
    t: 'The full bean lifecycle (steps 0–14)',
    body: `
${lifecycleSvg()}
${box('Key milestones to remember', 'With <b>constructor injection</b>, steps 1 and 2 happen together. From <b>step 8</b> on, other beans receive the <b>proxy</b> — not your raw object. Shutdown (11–14) runs in <b>reverse order</b>.', 'lam')}`,
  },

  /* 5. Tracing every callback in code */
  {
    t: 'Tracing every callback in code: SmsGateway',
    body: `
${java(`class SmsGateway implements BeanNameAware, InitializingBean, DisposableBean, SmartLifecycle {
  SmsGateway()                              { out.println(" 1. constructor"); }
  @Autowired void setPhoneBook(PhoneBook p) { out.println(" 2. @Autowired setter (deps injected)"); }
  public void setBeanName(String name)      { out.println(" 3. BeanNameAware.setBeanName(\\"" + name + "\\")"); }
  @PostConstruct void postConstruct()       { out.println(" 5. @PostConstruct"); }
  public void afterPropertiesSet()          { out.println(" 6. InitializingBean.afterPropertiesSet()"); }
  void openPool()                           { out.println(" 7. @Bean(initMethod = \\"openPool\\")"); }
  public void start()                       { out.println(" 9. SmartLifecycle.start() (after ALL singletons)"); }
  @EventListener(ApplicationReadyEvent.class) void ready() { out.println("10. ApplicationReadyEvent"); }
  public void stop()                        { out.println("11. SmartLifecycle.stop()"); }
  @PreDestroy void preDestroy()             { out.println("12. @PreDestroy"); }
  public void destroy()                     { out.println("13. DisposableBean.destroy()"); }
  void closePool()                          { out.println("14. @Bean(destroyMethod = \\"closePool\\")"); }
}`, { sm: true, hl: [5, 7, 8, 11] })}
${two(
  box('Where do steps 0, 4 & 8 come from?', `${c('PhoneBook')} (${c('@Component')}) is built first (<b>step 0</b>). A ${c('BeanPostProcessor')} logs <b>step 4</b> (before init) and <b>step 8</b> (after init).`, 'lam'),
  box('Why static @Bean for BeanPostProcessor?', `${c('static BeanPostProcessor tracer()')} lets Spring create the processor <b>before</b> normal beans, so it can inspect every bean.`, 'xanh')
)}`,
  },

  /* 6. Real lifecycle output */
  {
    t: 'Real output: LifeApp from birth to ctx.close()',
    body: `
${two(
  term(`$ java … LifeApp
 0. (dependency PhoneBook created first)
 1. constructor
 2. @Autowired setter (dependencies injected)
 3. BeanNameAware.setBeanName("smsGateway")
 4. BeanPostProcessor BEFORE init (smsGateway)
 5. @PostConstruct
 6. InitializingBean.afterPropertiesSet()
 7. @Bean(initMethod = "openPool")
 8. BeanPostProcessor AFTER init  <- proxies are made here
 9. SmartLifecycle.start()  (after ALL singletons exist)
10. ApplicationReadyEvent: app is ready`, { sm: true, hl: [2, 10], title: 'LifeApp · startup (steps 0–10)' }),
  cot(
    term(`---- ctx.close()
11. SmartLifecycle.stop()
12. @PreDestroy
13. DisposableBean.destroy()
14. @Bean(destroyMethod = "closePool")`, { sm: true, hl: [3, 5], title: 'LifeApp · shutdown (steps 11–14)' }),
    box('Read the order carefully', '<ul style="font-size:18px;margin:4px 0 0;padding-left:20px"><li><b>0:</b> dependencies exist before the bean</li><li><b>8:</b> proxies wrap the bean <i>after</i> init</li><li><b>11–14:</b> stop running work, then close pools &amp; flush buffers</li></ul>', 'xanh')
  ),
  'r64'
)}
${box('Steps 9 vs 10: SmartLifecycle.start() vs ApplicationReadyEvent', '<b>Step 9</b> runs after <b>all</b> singletons exist — ideal for starting things that run (message consumers, schedulers, embedded web server). <b>Step 10</b> fires when the app is fully up — ideal for cache warm-up.', 'lam')}`,
  },

  /* 7. BeanPostProcessor & init callback choices */
  {
    t: 'Inside init: BeanPostProcessor & choosing a hook',
    body: `
${bppProxySvg()}
${bang(
  ['Init order & hook', 'Matching destroy hook', 'When to use it'],
  [
    [`<b>5.</b> ${c('@PostConstruct')}`, `<b>12.</b> ${c('@PreDestroy')}`, '<span class="xanh">Default choice</span> in your own classes (Jakarta standard)'],
    [`<b>6.</b> ${c('InitializingBean')}`, `<b>13.</b> ${c('DisposableBean')}`, '<span class="do">Avoid</span> — couples your class directly to Spring interfaces'],
    [`<b>7.</b> ${c('@Bean(initMethod)')}`, `<b>14.</b> ${c('@Bean(destroyMethod)')}`, '<b>3rd-party library classes</b> you cannot annotate'],
  ],
  { crit: true, co: 20, hl: [0] }
)}
${box('Why BeanPostProcessor matters', `Both ${c('BeanPostProcessor')} hooks run on <b>every bean</b> in the container. Because the “after” hook may return a <b>different object</b>, Spring substitutes a proxy without modifying your class.`, 'xanh')}`,
  },

  /* 8. Startup & shutdown traps */
  {
    t: 'Startup & shutdown traps: when callbacks fail or skip',
    body: `
${vsd(
  `<p style="font-size:19px;margin:0"><b>Slow remote call in ${c('@PostConstruct')}</b></p>
<p style="font-size:18px;margin:6px 0 0">An exception in ${c('@PostConstruct')} <b>aborts startup</b>. Good for “config file missing”, bad for calling a remote API that is sometimes slow.</p>`,
  `<p style="font-size:19px;margin:0"><b>Use ${c('ApplicationReadyEvent')} + timeout</b></p>
<p style="font-size:18px;margin:6px 0 0">Fires at step 10 once the app is up. Warm up caches or call external services without delaying or crashing boot.</p>`,
  '✗ Wrong: fragile startup',
  '✓ Right: resilient warm-up'
)}
${bang(
  ['How the app / bean ends', 'Destroy callbacks?', 'Real-world examples'],
  [
    ['Graceful shutdown (SIGTERM)', '<span class="xanh">✓ Runs (steps 11–14)</span>', `${c('ctx.close()')}, Ctrl+C, ${c('docker stop')}`],
    ['Sudden kill (SIGKILL / crash)', '<span class="do">✗ Never runs</span>', `${c('kill -9')}, OOM kill (exit 137, Lesson 2.6)`],
    ['Prototype-scoped bean', '<span class="do">✗ Never runs</span>', `Spring creates &amp; forgets it (${c('Cart')} next)`],
  ],
  { crit: true, co: 19, cap: 'Destroy callbacks require a graceful shutdown' }
)}
<p style="font-size:20px;margin:0"><b>Takeaway:</b> never rely on ${c('@PreDestroy')} alone to save critical data — processes die abruptly in production.</p>`,
  },

  /* 9. Bean scopes overview */
  {
    t: 'Bean scopes: how many instances exist?',
    body: `
${bang(
  ['Scope', 'Instances', 'Lifecycle & typical use'],
  [
    [`${c('singleton')} <i>(default)</i>`, '1 per container', 'Shared by every thread · <b>95% of beans</b>: services, repos, controllers'],
    [c('prototype'), 'New per injection / getBean', 'Created &amp; initialised, then forgotten — <b>no destroy callbacks</b>'],
    [c('request'), '1 per HTTP request', `Web apps only · injected via a scoped proxy (${c('@RequestScope')})`],
    [c('session'), '1 per HTTP session', 'Rare in stateless token-based REST APIs'],
    [`${c('application')} / ${c('websocket')}`, '1 per ServletContext / WS', 'Shared across web context or one WebSocket session'],
  ],
  { crit: true, co: 19, hl: [0] }
)}
${scopesMiniSvg()}`,
  },

  /* 10. Prototype-in-singleton trap: code + output */
  {
    t: 'The prototype-in-singleton trap',
    body: `
${two(
  java(`@Component @Scope("prototype")
class Cart {
  private static final AtomicInteger SEQ
      = new AtomicInteger();
  private final int id = SEQ.incrementAndGet();
  int id() { return id; }
  @PreDestroy void bye() { // NEVER printed!
    System.out.println("Cart " + id + " bye");
  }
}`, { sm: true, hl: [1, 7] }),
  java(`@Component // default: singleton
class CartHolder {
  private final Cart cart;               // ONCE
  private final ObjectProvider<Cart> carts;
  CartHolder(Cart c, ObjectProvider<Cart> p) {
    this.cart = c; this.carts = p;
  }
  Cart injected() { return cart; }
  Cart fresh()    { return carts.getObject(); }
}`, { sm: true, hl: [3, 4, 9] })
)}
${term(`---- using the beans
prototype injected into singleton: 1, 1
prototype via ObjectProvider:      2, 3
---- ctx.close()
11. SmartLifecycle.stop()`, { sm: true, hl: [2, 3], title: 'LifeApp · real output (Spring Boot 4.1.2)' })}
${box('Two surprises in this output', `1) ${c('injected()')} returned <b>1, 1</b> — not two carts. 2) ${c('Cart')}’s ${c('@PreDestroy')} never appeared at ${c('ctx.close()')}.`, 'do2')}`,
  },

  /* 11. Why Cart stayed at id 1 + how to fix */
  {
    t: 'Why Cart stayed at id 1 — and how to fix it',
    body: `
${protoTrapSvg()}
${box('Three ways to pull a prototype into a singleton', `1) <b>${c('ObjectProvider<T>.getObject()')}</b> — explicit, clean, recommended · 2) a <b>${c('@Lookup')}</b> method · 3) a <b>scoped proxy</b> (how ${c('@RequestScope')} works next).`, 'lam')}`,
  },

  /* 12. Request scope through a proxy: code + curl */
  {
    t: 'Request scope through a proxy',
    body: `
${two(
  cot(
    java(`@Component
@RequestScope // proxyMode = TARGET_CLASS
class RequestInfo {
  private static final AtomicInteger SEQ
      = new AtomicInteger();
  private final int id = SEQ.incrementAndGet();
  int id() { return id; }
}`, { sm: true, hl: [2] }),
    cap('One new RequestInfo per HTTP request')
  ),
  java(`@RestController
class ScopeController {
  private final RequestInfo info; // proxy!
  ScopeController(RequestInfo info) {
    this.info = info;
  }
  @GetMapping("/scope")
  String scope() {
    return "controller=" + identityHashCode(this)
      + " injected=" + info.getClass().getSimpleName()
      + " requestInfo.id=" + info.id() + "," + info.id();
  }
}`, { sm: true, hl: [3, 10, 11] })
)}
${term(`$ for i in 1 2 3; do curl -s localhost:8080/scope; done
controller=1714049382 injected=RequestInfo$$SpringCGLIB$$0 requestInfo.id=1,1
controller=1714049382 injected=RequestInfo$$SpringCGLIB$$0 requestInfo.id=2,2
controller=1714049382 injected=RequestInfo$$SpringCGLIB$$0 requestInfo.id=3,3`, { sm: true, hl: [2, 3, 4], title: 'ScopeApp · Tomcat 11.0.27 · curl' })}
<p style="font-size:20px;margin:0"><b>Same</b> controller hash (${c('1714049382')}), <b>same</b> CGLIB proxy — yet each request gets its own ${c('RequestInfo')} (<b>1,1</b> → <b>2,2</b> → <b>3,3</b>).</p>`,
  },

  /* 13. How scoped proxy works SVG */
  {
    t: 'How the scoped proxy resolves each request',
    body: `
${scopedProxySvg()}
${box('What @RequestScope sets for you', `${c('@RequestScope')} already sets ${c('proxyMode = TARGET_CLASS')}, so Spring generates a CGLIB subclass at startup — before any HTTP request exists.`, 'lam')}`,
  },

  /* 14. State in a singleton: wrong vs right */
  {
    t: 'State in a singleton: the most expensive beginner bug',
    body: `
${vsd(
  java(`@RestController
class ProfileController {
  private String currentStudent; // BUG!

  @GetMapping("/me/buggy")
  String buggy(@RequestHeader("X-Student")
      String student) throws InterruptedException {
    currentStudent = student;
    Thread.sleep(50); // load profile from DB…
    return student + " -> profile of "
         + currentStudent + "\\n";
  }
}`, { sm: true, hl: [3, 8] }),
  java(`@RestController
class ProfileController {
  // stateless: no mutable fields!

  @GetMapping("/me/fixed")
  String fixed(@RequestHeader("X-Student")
      String student) throws InterruptedException {
    String current = student; // thread stack!
    Thread.sleep(50); // load profile from DB…
    return student + " -> profile of "
         + current + "\\n";
  }
}`, { sm: true, hl: [8] }),
  '✗ Wrong: mutable field in a singleton',
  '✓ Right: local variable on thread stack'
)}
${box('Why Tomcat breaks the buggy version', `Tomcat handles requests on up to <b>200 threads</b>, all sharing the <b>one</b> ${c('ProfileController')} object. Local variables live on each thread’s own stack — never shared.`, 'do2')}`,
  },

  /* 15. Measured under load: 182/200 + Node.js 19/20 */
  {
    t: 'Measured under load: 182 / 200 leaked profiles',
    body: `
${raceSvg()}
${two(
  term(`$ ./leak.sh buggy  # 200 reqs, 50 at a time
wrong profile: 182 / 200
sv6 -> profile of sv10
sv7 -> profile of sv10
sv5 -> profile of sv10
$ ./leak.sh fixed  # 200 reqs, 50 at a time
wrong profile: 0 / 200`, { sm: true, hl: [2, 7], title: 'Spring Boot 4.1.2 · 20 students' }),
  cot(
    term(`$ node profile-leak.mjs
buggy: wrong profile 19/20 [ 'sv0 -> profile of sv19', … ]
fixed: wrong profile 0/20 []`, { sm: true, hl: [2, 3], title: 'Node.js 22.22.2 · single thread!' }),
    box('Not just Java — Node.js too', `Two more Spring runs leaked <b>192</b> &amp; <b>188 / 200</b> (fixed: <b>0</b> in all 3). In Node.js, every ${c('await')} lets other requests overwrite a module-level variable.`, 'lam')
  )
)}`,
  },

  /* 16. Real incident: Steam 25 Dec 2015 */
  {
    t: 'Real incident — Steam, 25 December 2015',
    body: `
${steamSvg()}
${two(
  box('Same bug class as our 182 / 200 leak', '<p style="margin:0">It was not a Spring bean — it was a <b>shared cache</b> holding pages built for logged-in users. Any time per-user data sits in shared storage, concurrent traffic leaks it across accounts.</p><p style="margin:8px 0 0;font-size:17px;color:#666">Sources: Valve (30/12/2015); Engadget</p>', 'do2'),
  box('How to prevent it at work', `<ul style="font-size:19px;margin:4px 0 0;padding-left:22px"><li>Keep singletons stateless (${c('final')} fields only)</li><li>Never store “current user” outside the request</li><li>Caching (Ch 13): put user in cache key &amp; send ${c('Cache-Control: private, no-store')}</li><li>Add a <b>concurrent test</b> (like ${c('leak.sh')}) to code review for per-user endpoints</li></ul>`, 'xanh')
)}`,
  },

  /* 17. Practice (20 min) + solution */
  {
    t: 'Practice (20 min): fix the leak with @RequestScope',
    body: `
${box('Task', `<span style="font-size:19px">Inject ${c('@RequestScope')} ${c('CurrentStudent')} into ${c('/me/scoped')}, run ${c('./leak.sh')} 3×, and explain why it stays safe.</span>`, 'lam')}
${two(
  java(`@RestController
class ScopedProfileController {
  private final CurrentStudent current; // proxy
  ScopedProfileController(CurrentStudent c) {
    this.current = c; }
  @GetMapping("/me/scoped")
  String scoped(@RequestHeader("X-Student") String s)
      throws InterruptedException {
    current.set(s); Thread.sleep(50);
    return s + " -> profile of " + current.get();
  }
}`, { sm: true, hl: [3, 9] }),
  cot(
    java(`@Component @RequestScope
class CurrentStudent {
  private String name;
  void set(String name) { this.name = name; }
  String get() { return name; }
}`, { sm: true, hl: [1] }),
    term(`$ ./leak.sh scoped   # 3 runs
wrong profile: 0 / 200
wrong profile: 0 / 200
wrong profile: 0 / 200`, { sm: true, hl: [2, 3, 4], title: 'Verified · 0 leaks in all 3 runs' })
  )
)}
${box('Why it works', `<span style="font-size:19px">The field holds a <b>stateless proxy</b>, not a ${c('CurrentStudent')}. Each call resolves the instance in the current request’s attributes — isolated per thread.</span>`, 'xanh')}`,
  },

  /* 18. Check yourself — interview questions */
  {
    t: 'Check yourself — interview questions',
    giua: true,
    body: `
${steps([
  '<b>“Describe the Spring bean lifecycle.”</b>',
  '<b>“What is the default scope, and is a singleton bean thread-safe?”</b>',
  '<b>“You inject a prototype bean into a singleton. What happens?”</b>',
  `<b>“Is ${c('@PreDestroy')} called for prototypes? What about ${c('kill -9')}?”</b>`,
])}
${box('Answers', `<ol style="font-size:20px;line-height:1.42;margin:6px 0 0;padding-left:24px;gap:8px">
  <li>Construct → inject → Aware → BPP before → ${c('@PostConstruct')} / ${c('afterPropertiesSet')} / ${c('initMethod')} → BPP after (<b>proxy</b>) → ${c('SmartLifecycle.start')} → ready → reverse destroy on close.</li>
  <li><b>Singleton.</b> Thread-safe <b>only</b> if stateless or immutable/synchronised — Spring does not make it safe for you.</li>
  <li>You get <b>one instance forever</b>. Use ${c('ObjectProvider')}, ${c('@Lookup')}, or a scoped proxy to get a fresh one per use.</li>
  <li><b>No and no</b> — the container stops tracking prototypes after init, and ${c('kill -9')} skips graceful shutdown.</li>
</ol>`, 'xanh')}`,
  },

  /* 19. Key terms */
  {
    t: 'Key terms at a glance',
    body: `
${icards([
  [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791'), '@PostConstruct / @PreDestroy', 'Jakarta annotations for setup after injection and cleanup before graceful destruction.'],
  [iconSvg('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 6V4m8 2V4M9 12h6"/>', '#e08a1e'), 'BeanPostProcessor', 'Hook around every bean’s init; its after hook may return a proxy instead of the raw object.'],
  [iconSvg('<polygon points="6,4 20,12 6,20"/>', '#2f7d4f'), 'SmartLifecycle', 'Ordered start/stop for running components (consumers, web server) after all singletons exist.'],
  [iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#336791'), 'Scope', 'Defines how many instances of a bean exist and how long each instance lives.'],
  [iconSvg('<path d="M4 12h6m4 0h6M10 8l4 4-4 4"/>', '#e08a1e'), 'Scoped proxy', 'Stateless stand-in injected into a longer-lived bean; resolves the shorter-lived instance per call.'],
  [iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f'), 'Stateless bean', 'Holds only final dependencies &amp; config; safe to share across all request threads.'],
], 3, { fs: 18 })}
${box('Code review checklist', `Spot a <b>non-final field</b> in a ${c('@Service')} or ${c('@RestController')}? Ask: <i>“What happens when 50 users hit this endpoint at the same millisecond?”</i>`, 'do2')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary & next lesson',
    giua: true,
    body: `
<ul style="font-size:25px;gap:10px">
  <li><b>Order:</b> construct → inject → Aware → BPP before → init → <b>BPP after (proxy)</b> → start → ready → … → destroy</li>
  <li>${c('@PostConstruct')} for required setup; ${c('ApplicationReadyEvent')} for slow warm-up; destroy needs graceful shutdown</li>
  <li><b>Prototype in singleton</b> = one instance forever — ask via ${c('ObjectProvider<T>')}</li>
  <li><b>Never keep per-request state in a singleton:</b> 182/200 leaks measured; Steam 2015 is the same bug class</li>
  <li><b>Next — Lesson 3.5:</b> Proxies &amp; AOP — what Spring builds at step 8 (${c('@Transactional')}, ${c('@Async')}, ${c('@Cacheable')})</li>
</ul>
${box('Go deeper', 'Spring Framework Reference: <b>Customizing the Nature of a Bean</b> &amp; <b>Bean Scopes</b><br><code class="i">docs.spring.io/spring-framework/reference/core/beans/</code>', 'lam')}`,
  },
]);
