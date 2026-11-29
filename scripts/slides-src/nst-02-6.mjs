/**
 * nst-02-6 — NestJS · Chapter 2 · Lesson 2.6 "Nest vs Spring IoC: a translation table for Java developers".
 * Source: ngu-canh/bai-web.html. Real runs: Spring 7.0.9 (SoSanh.java) & NestJS Lesson 2.2 / cycle demo.
 */
import {
  lamDeck, java, ts, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-02-6',
  code: 'NEST 2.6',
  title: 'Nest vs Spring IoC: a translation table',
  sub: 'Same DI container, two dialects — Java Spring vs TypeScript NestJS',
};

/* SVG 1: Lineage & two dialects (Slide 3). */
const dialectSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="20" y="10" width="295" height="74" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="167" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Java / Spring IoC</text>
  <text x="167" y="68" text-anchor="middle" font-size="16" fill="#555">ApplicationContext · @Bean</text>
  <line x1="318" y1="47" x2="402" y2="47" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>
  <text x="360" y="37" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">inspired</text>
  <rect x="408" y="10" width="294" height="74" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Angular DI</text>
  <text x="555" y="68" text-anchor="middle" font-size="16" fill="#555">NgModule · @Injectable</text>
  <line x1="705" y1="47" x2="789" y2="47" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>
  <text x="747" y="37" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">borrowed</text>
  <rect x="795" y="10" width="295" height="74" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="942" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">NestJS DI</text>
  <text x="942" y="68" text-anchor="middle" font-size="16" fill="#555">@Module · providers</text>

  <g>
    <rect x="10" y="114" width="256" height="140" rx="12" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
    <rect x="10" y="114" width="256" height="34" rx="10" fill="#404040"/>
    <text x="138" y="137" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Container</text>
    <rect x="24" y="158" width="228" height="30" rx="6" fill="#eef4fa"/>
    <text x="138" y="179" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">ApplicationContext</text>
    <text x="138" y="206" text-anchor="middle" font-size="16" font-weight="800" fill="#888">↕</text>
    <rect x="24" y="214" width="228" height="30" rx="6" fill="#fff7ef"/>
    <text x="138" y="235" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">NestFactory.create</text>
  </g>
  <g>
    <rect x="288" y="114" width="256" height="140" rx="12" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
    <rect x="288" y="114" width="256" height="34" rx="10" fill="#404040"/>
    <text x="416" y="137" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Config unit</text>
    <rect x="302" y="158" width="228" height="30" rx="6" fill="#eef4fa"/>
    <text x="416" y="179" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">@Configuration</text>
    <text x="416" y="206" text-anchor="middle" font-size="16" font-weight="800" fill="#888">↕</text>
    <rect x="302" y="214" width="228" height="30" rx="6" fill="#fff7ef"/>
    <text x="416" y="235" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">@Module</text>
  </g>
  <g>
    <rect x="566" y="114" width="256" height="140" rx="12" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
    <rect x="566" y="114" width="256" height="34" rx="10" fill="#404040"/>
    <text x="694" y="137" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Factory</text>
    <rect x="580" y="158" width="228" height="30" rx="6" fill="#eef4fa"/>
    <text x="694" y="179" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">@Bean method</text>
    <text x="694" y="206" text-anchor="middle" font-size="16" font-weight="800" fill="#888">↕</text>
    <rect x="580" y="214" width="228" height="30" rx="6" fill="#fff7ef"/>
    <text x="694" y="235" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">useFactory</text>
  </g>
  <g>
    <rect x="844" y="114" width="256" height="140" rx="12" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
    <rect x="844" y="114" width="256" height="34" rx="10" fill="#404040"/>
    <text x="972" y="137" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Pick one</text>
    <rect x="858" y="158" width="228" height="30" rx="6" fill="#eef4fa"/>
    <text x="972" y="179" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">@Qualifier("id")</text>
    <text x="972" y="206" text-anchor="middle" font-size="16" font-weight="800" fill="#888">↕</text>
    <rect x="858" y="214" width="228" height="30" rx="6" fill="#fff7ef"/>
    <text x="972" y="235" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">@Inject(TOKEN)</text>
  </g>
</svg>`;

/* SVG 2: Circular dependency check (Slide 8). */
const cycleSvg = () => `<svg viewBox="0 0 430 160" width="430" height="160" font-family="Arial">
  <defs><marker id="arC" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="4" y="4" width="422" height="152" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <circle cx="95" cy="58" r="26" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <text x="95" y="66" text-anchor="middle" font-size="24" font-weight="800" fill="#a52a1d">A</text>
  <circle cx="335" cy="58" r="26" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <text x="335" y="66" text-anchor="middle" font-size="24" font-weight="800" fill="#a52a1d">B</text>
  <path d="M124,46 Q215,24 305,46" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#arC)"/>
  <text x="215" y="26" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">needs B</text>
  <path d="M305,70 Q215,92 124,70" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#arC)"/>
  <text x="215" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">needs A</text>
  <rect x="22" y="114" width="386" height="32" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="215" y="135" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">path: [ A → B → A! ]</text>
</svg>`;

/* SVG 3: Difference 1 — Classpath scanning vs explicit listing (Slide 11). */
const scanVsListSvg = () => `<svg viewBox="0 0 1110 274" width="1110" height="274" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="8" y="6" width="530" height="262" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="273" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Spring: automatic classpath scan</text>
  <rect x="28" y="54" width="210" height="158" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="133" y="79" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#245077">com.app.*</text>
  <rect x="42" y="92" width="182" height="30" rx="6" fill="#eef4fa" stroke="#336791"/>
  <text x="133" y="113" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">@Service Pay</text>
  <rect x="42" y="130" width="182" height="30" rx="6" fill="#eef4fa" stroke="#336791"/>
  <text x="133" y="151" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">@Service Order</text>
  <rect x="42" y="168" width="182" height="30" rx="6" fill="#eef4fa" stroke="#336791"/>
  <text x="133" y="189" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">@Repository Db</text>
  <line x1="242" y1="133" x2="306" y2="133" stroke="#336791" stroke-width="3.5" marker-end="url(#arB)"/>
  <text x="274" y="121" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">scan</text>
  <rect x="312" y="54" width="206" height="158" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="415" y="79" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">ApplicationContext</text>
  <rect x="326" y="92" width="178" height="30" rx="6" fill="#f1f9f4"/>
  <text x="415" y="113" text-anchor="middle" font-size="16" fill="#1f6b40">✓ Pay bean</text>
  <rect x="326" y="130" width="178" height="30" rx="6" fill="#f1f9f4"/>
  <text x="415" y="151" text-anchor="middle" font-size="16" fill="#1f6b40">✓ Order bean</text>
  <rect x="326" y="168" width="178" height="30" rx="6" fill="#f1f9f4"/>
  <text x="415" y="189" text-anchor="middle" font-size="16" fill="#1f6b40">✓ Db bean</text>
  <text x="273" y="246" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Finds all annotated classes — must filter to restrict</text>

  <rect x="572" y="6" width="530" height="262" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="837" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">NestJS: explicit module listing</text>
  <rect x="592" y="54" width="210" height="158" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="697" y="79" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">src/*.ts</text>
  <rect x="606" y="92" width="182" height="30" rx="6" fill="#fff7ef" stroke="#e08a1e"/>
  <text x="697" y="113" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">@Injectable Pay</text>
  <rect x="606" y="130" width="182" height="30" rx="6" fill="#fff7ef" stroke="#e08a1e"/>
  <text x="697" y="151" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">@Injectable Ord</text>
  <rect x="606" y="168" width="182" height="30" rx="6" fill="#f5f5f5" stroke="#999" stroke-dasharray="5 4"/>
  <text x="697" y="189" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#666">@Injectable Ext</text>
  <line x1="806" y1="133" x2="870" y2="133" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#arO)"/>
  <text x="838" y="121" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">list</text>
  <rect x="876" y="54" width="206" height="158" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="979" y="79" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">@Module providers</text>
  <rect x="890" y="92" width="178" height="30" rx="6" fill="#f1f9f4"/>
  <text x="979" y="113" text-anchor="middle" font-size="16" fill="#1f6b40">✓ Pay</text>
  <rect x="890" y="130" width="178" height="30" rx="6" fill="#f1f9f4"/>
  <text x="979" y="151" text-anchor="middle" font-size="16" fill="#1f6b40">✓ Ord</text>
  <rect x="890" y="168" width="178" height="30" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-dasharray="5 4"/>
  <text x="979" y="189" text-anchor="middle" font-size="16" fill="#a52a1d">✗ Ext (unseen)</text>
  <text x="837" y="246" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Only knows providers listed in providers: [...]</text>
</svg>`;

/* SVG 4: Difference 2 — Modules are visibility walls (Slide 12). */
const wallsSvg = () => `<svg viewBox="0 0 1110 282" width="1110" height="282" font-family="Arial">
  <defs>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="6" width="530" height="270" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="273" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Spring: one open ApplicationContext</text>
  <rect x="28" y="56" width="212" height="162" rx="10" fill="#fff" stroke="#336791" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="134" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">@Configuration Pay</text>
  <rect x="44" y="98" width="180" height="42" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="134" y="125" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">VnpayGateway</text>
  <rect x="44" y="156" width="180" height="42" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="134" y="183" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">FeeConfig</text>
  <rect x="308" y="56" width="210" height="162" rx="10" fill="#fff" stroke="#336791" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="413" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">@Configuration Order</text>
  <rect x="324" y="124" width="178" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="413" y="153" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">CheckoutSvc</text>
  <line x1="226" y1="119" x2="320" y2="140" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <line x1="226" y1="177" x2="320" y2="156" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <text x="273" y="254" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Every bean is visible across the whole context</text>

  <rect x="572" y="6" width="530" height="270" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="837" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">NestJS: modules are visibility walls</text>
  <rect x="592" y="56" width="218" height="162" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="4"/>
  <text x="701" y="82" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">PaymentsModule</text>
  <rect x="608" y="98" width="186" height="42" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="701" y="125" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">VnpayGateway</text>
  <rect x="608" y="156" width="186" height="42" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="701" y="183" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">SecretHelper</text>
  <rect x="802" y="102" width="16" height="34" rx="4" fill="#2f7d4f"/>
  <rect x="896" y="56" width="186" height="162" rx="10" fill="#fff" stroke="#336791" stroke-width="3"/>
  <text x="989" y="82" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">OrdersModule</text>
  <text x="989" y="104" text-anchor="middle" font-size="16" fill="#666">imports: [Pay]</text>
  <rect x="912" y="124" width="154" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="989" y="153" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">CheckoutSvc</text>
  <line x1="796" y1="119" x2="908" y2="140" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <text x="854" y="96" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">exports</text>
  <line x1="796" y1="177" x2="838" y2="177" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 4"/>
  <text x="854" y="184" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">✗</text>
  <text x="854" y="210" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">private</text>
  <text x="837" y="254" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Private by default — only exports cross the wall</text>
</svg>`;

/* SVG 5: Difference 3 — Java runtime interfaces vs TypeScript type erasure (Slide 13). */
const erasureSvg = () => `<svg viewBox="0 0 1110 276" width="1110" height="276" font-family="Arial">
  <defs>
    <marker id="arE1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arE2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="8" width="1094" height="120" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="58" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Java</text>
  <rect x="114" y="24" width="286" height="88" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="257" y="53" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Source (.java)</text>
  <text x="257" y="87" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#245077">interface PaymentGateway</text>
  <line x1="404" y1="68" x2="472" y2="68" stroke="#336791" stroke-width="3.5" marker-end="url(#arE1)"/>
  <text x="438" y="56" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">javac</text>
  <rect x="478" y="24" width="276" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="616" y="53" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Runtime (.class)</text>
  <text x="616" y="87" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">PaymentGateway.class ✓</text>
  <line x1="758" y1="68" x2="806" y2="68" stroke="#336791" stroke-width="3.5" marker-end="url(#arE1)"/>
  <rect x="812" y="24" width="274" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="949" y="53" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Spring DI lookup</text>
  <text x="949" y="87" text-anchor="middle" font-size="17" fill="#333">Key = interface type ✓</text>

  <rect x="8" y="148" width="1094" height="120" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="58" y="216" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">TS</text>
  <rect x="114" y="164" width="286" height="88" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="257" y="193" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Source (.ts)</text>
  <text x="257" y="227" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">interface PaymentGateway</text>
  <line x1="404" y1="208" x2="472" y2="208" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arE2)"/>
  <text x="438" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">tsc</text>
  <rect x="478" y="164" width="276" height="88" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="616" y="193" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Runtime (.js)</text>
  <text x="616" y="227" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">(erased — gone!) ✗</text>
  <line x1="758" y1="208" x2="806" y2="208" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arE2)"/>
  <rect x="812" y="164" width="274" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="949" y="193" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">NestJS solution</text>
  <text x="949" y="227" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">abstract class / TOKEN</text>
</svg>`;

/* SVG 6: Scopes — Spring Scoped Proxy vs NestJS Bubbling Chain (Slide 14). */
const scopeSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="arS1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arS2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="6" width="530" height="260" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="273" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Spring: scoped proxy shields singleton</text>
  <rect x="24" y="96" width="142" height="82" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="95" y="131" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Controller</text>
  <text x="95" y="159" text-anchor="middle" font-size="16" fill="#555">singleton</text>
  <line x1="168" y1="137" x2="206" y2="137" stroke="#336791" stroke-width="3" marker-end="url(#arS1)"/>
  <rect x="210" y="96" width="116" height="82" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="268" y="131" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Proxy</text>
  <text x="268" y="159" text-anchor="middle" font-size="16" fill="#555">delegates</text>
  <line x1="328" y1="120" x2="372" y2="96" stroke="#336791" stroke-width="3" marker-end="url(#arS1)"/>
  <line x1="328" y1="154" x2="372" y2="176" stroke="#336791" stroke-width="3" marker-end="url(#arS1)"/>
  <rect x="378" y="64" width="142" height="58" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="449" y="99" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Req #1 Bean</text>
  <rect x="378" y="148" width="142" height="58" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="449" y="183" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Req #2 Bean</text>
  <text x="273" y="244" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Controller stays singleton; proxy swaps target</text>

  <rect x="572" y="6" width="530" height="260" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="837" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">NestJS: request scope bubbles up</text>
  <text x="618" y="102" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">Req #1</text>
  <rect x="658" y="68" width="118" height="56" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="717" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Ctrl #1</text>
  <line x1="778" y1="96" x2="804" y2="96" stroke="#b85a2b" stroke-width="3" marker-end="url(#arS2)"/>
  <rect x="808" y="68" width="118" height="56" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="867" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Svc #1</text>
  <line x1="928" y1="96" x2="954" y2="96" stroke="#b85a2b" stroke-width="3" marker-end="url(#arS2)"/>
  <rect x="958" y="68" width="124" height="56" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1020" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Leaf #1</text>

  <text x="618" y="180" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">Req #2</text>
  <rect x="658" y="146" width="118" height="56" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="717" y="180" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Ctrl #2</text>
  <line x1="778" y1="174" x2="804" y2="174" stroke="#b85a2b" stroke-width="3" marker-end="url(#arS2)"/>
  <rect x="808" y="146" width="118" height="56" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="867" y="180" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Svc #2</text>
  <line x1="928" y1="174" x2="954" y2="174" stroke="#b85a2b" stroke-width="3" marker-end="url(#arS2)"/>
  <rect x="958" y="146" width="124" height="56" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1020" y="180" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Leaf #2</text>
  <text x="837" y="244" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Entire consumer chain is rebuilt per request</text>
</svg>`;

/* SVG 7: Polyglot production architecture (Slide 16). */
const polyglotSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="arP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arPG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="34" width="186" height="122" rx="12" fill="#f5f5f5" stroke="#777" stroke-width="2.5"/>
  <text x="103" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#333">Clients</text>
  <text x="103" y="116" text-anchor="middle" font-size="16" fill="#555">Web · Mobile</text>
  <line x1="198" y1="95" x2="254" y2="95" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arP)"/>
  <text x="226" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">HTTP</text>

  <rect x="260" y="16" width="300" height="158" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="410" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">NestJS BFF / Side Service</text>
  <text x="410" y="84" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">@Module · exports</text>
  <text x="410" y="114" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">@Inject(TOKEN)</text>
  <text x="410" y="150" text-anchor="middle" font-size="16" fill="#666">TypeScript · Node 22</text>

  <line x1="562" y1="95" x2="622" y2="95" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arP)"/>
  <text x="592" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">API</text>

  <rect x="628" y="16" width="300" height="158" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="778" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Spring Boot Core</text>
  <text x="778" y="84" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">ApplicationContext</text>
  <text x="778" y="114" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">@Service · @Qualifier</text>
  <text x="778" y="150" text-anchor="middle" font-size="16" fill="#666">Java · Spring</text>

  <line x1="930" y1="95" x2="974" y2="95" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arPG)"/>
  <text x="952" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">SQL</text>
  <rect x="980" y="34" width="120" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1040" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Core DB</text>
  <text x="1040" y="116" text-anchor="middle" font-size="16" fill="#555">PostgreSQL</text>
  <text x="555" y="202" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">One engineer who reads both containers bridges integration bugs fast.</text>
</svg>`;

/* Crisp 1-accent-color line icons for icards. */
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791', 42);
const icoBug = iconSvg('<rect x="8" y="6" width="8" height="14" rx="4"/><path d="M19 10h2M3 10h2M19 14h2M3 14h2M9 6l-2-3M15 6l2-3"/>', '#b85a2b', 42);
const icoBrief = iconSvg('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>', '#2f7d4f', 42);
const icoBox = iconSvg('<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>', '#336791', 42);
const icoTag = iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>', '#e08a1e', 42);
const icoCopy = iconSvg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', '#2f7d4f', 42);
const icoRadar = iconSvg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5"/><line x1="12" y1="12" x2="19" y2="5"/>', '#b85a2b', 42);

export const slides = lamDeck({ chuong: 'Chapter 2 — Modules and the DI', bai: '2.6' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Nest vs Spring IoC:<br>a translation table',
    sub: 'Same ideas, two dialects —<br>for developers working with both Spring Boot and NestJS.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
<ul>
<li>Run the exact <b>Lesson 2.2 checkout experiment</b> in plain <b>Spring 7.0.9</b> (no Boot)</li>
<li>Compare real startup outputs &amp; circular-dependency errors <b>side by side</b></li>
<li>A complete <b>14-row translation table</b> between NestJS and Spring IoC</li>
<li>The <b>three structural differences</b> that actually bite you in real projects</li>
<li>A 60-second <b>interview answer</b> for “What is dependency injection?”</li>
</ul>
${flow([
  { t: 'Spring 2.2 run', s: 'real output', mau: '#336791' },
  { t: 'Same errors', s: 'cycles &amp; missing', mau: '#c0392b' },
  { t: 'Translation table', s: '14 pairs', mau: '#e08a1e' },
  { t: '3 big diffs', s: 'scan · wall · types', mau: '#2f7d4f' },
  { t: 'Job &amp; interview', s: 'real fluency', mau: '#b85a2b' },
], { h: 120, fs: 18 })}
${box('Why learn both together?', 'Many students study Spring Boot and NestJS in the same year — and OJT interviews often ask both. Once you see they share <b>one container model</b>, you only learn DI once.', 'lam')}`,
  },

  /* 3 — Everyday example first */
  {
    t: 'Same ideas, two dialects',
    body: `${dialectSvg()}
<p style="font-size:22px;margin:0">Like British and American English (<i>lift</i> vs <i>elevator</i>), Spring and NestJS use different words for the <b>same IoC container</b>: Nest borrowed it from Angular, which borrowed it from the Java world.</p>
${two(
  box('Good news', 'Constructor injection, singletons by default, and fail-fast startup work the <b>exact same way</b> in both.', 'xanh'),
  box('The real traps', 'Only <b>three</b> differences break literal translation: scanning, module walls, and runtime types.', ''),
)}`,
  },

  /* 4 — Spring version of Lesson 2.2 (1/2) */
  {
    t: 'Lesson 2.2 in plain Spring (1/2): service & hooks',
    body: `${java(`interface PaymentGateway { String charge(long vnd); }
static class VnpayGateway implements PaymentGateway {
  public String charge(long vnd) { return "VNPAY đã trừ " + vnd + "đ"; } }
record CauHinh(long phiDichVu) {}

@Service static class CheckoutService {
  CheckoutService(PaymentGateway gw, @Qualifier("cauHinh") CauHinh cfg, Optional<String> km) {
    this.gw = gw; this.cfg = cfg; this.km = km; System.out.println("  tạo CheckoutService"); }
  String thanhToan(long vnd) {
    return gw.charge(vnd + cfg.phiDichVu()) + ", khuyến mãi: " + km.orElse("không có"); }
  @PostConstruct void init() { System.out.println("  @PostConstruct ≈ onModuleInit"); }
  @PreDestroy void huy() { System.out.println("  @PreDestroy ≈ onModuleDestroy"); }
}`, { sm: true, hl: [1, 7, 11, 12] })}
${two(
  box('Lines 1 &amp; 7', `${c('interface')} ≈ Nest ${c('abstract class')} (contract)<br>${c('@Qualifier')} ≈ ${c('@Inject(token)')}<br>${c('Optional<String>')} ≈ ${c('@Optional()')}`, 'lam'),
  box('Lines 11–12', `${c('@PostConstruct')} ≈ ${c('onModuleInit')} and ${c('@PreDestroy')} ≈ ${c('onModuleDestroy')} — same lifecycle moments.`, 'xanh'),
)}`,
  },

  /* 5 — Spring version of Lesson 2.2 (2/2) */
  {
    t: 'Lesson 2.2 in plain Spring (2/2): wiring & run',
    body: `${java(`@Configuration @ComponentScan(basePackageClasses = SoSanh.class, useDefaultFilters = false,
  includeFilters = @ComponentScan.Filter(type = FilterType.ASSIGNABLE_TYPE,
    classes = CheckoutService.class))
static class AppConfig {                                         // ≈ @Module
  @Bean PaymentGateway gateway() { return new VnpayGateway(); }  // ≈ useClass
  @Bean CauHinh cauHinh() { return new CauHinh(2000); }          // ≈ useValue + token
  @Bean @Scope("prototype") StringBuilder nhap() { return new StringBuilder(); } // ≈ TRANSIENT
}
var ctx = new AnnotationConfigApplicationContext(AppConfig.class);
System.out.println("  " + ctx.getBean(CheckoutService.class).thanhToan(150_000));
// checks singleton == true | prototype ("nhap") == false, then ctx.close();`, { sm: true, hl: [4, 5, 6, 7] })}
${term(`## Spring 7.0.9 — cùng thí nghiệm 2.2
  tạo CheckoutService
  @PostConstruct ≈ onModuleInit
  VNPAY đã trừ 152000đ, khuyến mãi: không có
  singleton: true | prototype: false
  @PreDestroy ≈ onModuleDestroy`, { sm: true, title: 'Spring 7.0.9 · SoSanh.java', hl: [4, 5] })}`,
  },

  /* 6 — Comparing outputs side by side */
  {
    t: 'Side by side: Spring 7.0.9 vs NestJS 2.2 output',
    body: `${two(
      cot(
        `<div class="tcap" style="font-size:18px">Spring 7.0.9 (plain IoC, no Boot)</div>`,
        term(`## Spring 7.0.9 — cùng thí nghiệm 2.2
  tạo CheckoutService
  @PostConstruct ≈ onModuleInit
  VNPAY đã trừ 152000đ, khuyến mãi: không có
  singleton: true | prototype: false
  @PreDestroy ≈ onModuleDestroy`, { sm: true, title: 'Spring 7.0.9', hl: [4, 5] }),
      ),
      cot(
        `<div class="tcap" style="font-size:18px;color:#b85a2b">NestJS (Lesson 2.2 checkout)</div>`,
        term(`  [factory] đã kết nối postgres://lab/booking sau 300 ms
{
  gw: 'VNPAY đã trừ 152.000₫',
  luc: '2026-11-24T08:00:00.000Z',
  db: 'rows(INSERT payment)',
  aliasCungMotBan: true,
  khuyenMai: 'không có (@Optional ⇒ undefined)'
}
gateway thực là: VnpayGateway`, { sm: true, title: 'NestJS · Lesson 2.2', hl: [3, 7] }),
      ),
    )}
${bang(['Behavior verified', 'Spring 7.0.9', 'NestJS 2.2'], [
  ['Polymorphic gateway + fee', '150,000 + 2,000 → VNPAY 152000đ', '150,000 + 2,000 → VNPAY 152.000₫'],
  ['Missing optional promo', `${c('Optional<String>')} → ${c('orElse("không có")')}`, `${c('@Optional()')} → ${c('undefined')}`],
  ['Default scope & transient', `${c('singleton: true')} · ${c('prototype: false')}`, `${c('aliasCungMotBan: true')} (singleton default)`],
], { crit: true, co: 18 })}`,
  },

  /* 7 — Fail fast in Spring: cycle & missing bean */
  {
    t: 'Startup failures in Spring: cycle & missing bean',
    body: `${java(`// circular dependency via constructor
@Service static class A { A(B b) {} }
@Service static class B { B(A a) {} }
@Configuration @Import({A.class, B.class}) static class VongConfig {}

// missing bean
@Service static class NotifyService { NotifyService(Runnable mailer) {} }`, { sm: true, hl: [2, 3, 7] })}
${term(`## VongConfig
  ✗ UnsatisfiedDependencyException
    gốc: BeanCurrentlyInCreationException: Error creating bean with name 'SoSanh$A':
         Requested bean is currently in creation: Is there an unresolvable circular
         reference or an asynchronous initialization dependency?
## NotifyService
  ✗ UnsatisfiedDependencyException
    gốc: NoSuchBeanDefinitionException: No qualifying bean of type 'java.lang.Runnable'
         available: expected at least 1 bean which qualifies as autowire candidate.`, { sm: true, title: 'Spring 7.0.9 · startup checks', hl: [3, 8] })}
${box('Fail fast at startup', 'Both containers build the full dependency graph when booting — a broken wire crashes immediately, never 3 hours later on a live user request.', 'lam')}`,
  },

  /* 8 — Same cycle in NestJS */
  {
    t: 'Same cycle, two error messages',
    body: `${ts(`import 'reflect-metadata';
import { Inject, Injectable, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
@Injectable() class A { constructor(@Inject('B') readonly b: unknown) {} }
@Injectable() class B { constructor(@Inject('A') readonly a: unknown) {} }
@Module({ providers: [{ provide: 'A', useClass: A }, { provide: 'B', useClass: B }] }) class M {}
await NestFactory.createApplicationContext(M, { logger: false, abortOnError: false })
  .then(() => console.log('chạy được'), (e) => console.log(e.constructor.name + ': ' + …));`, { sm: true, hl: [4, 5] })}
${two(
  term(`CircularDependencyException: A circular dependency has been detected
inside "A". Please, make sure that each side of a bidirectional
relationships are decorated with "forwardRef()". Note that circular
relationships between custom providers (e.g., factories) are not
supported since functions cannot be called more than once.`, { sm: true, title: 'NestJS · string tokens (avoids ESM metadata crash)', hl: [1, 3] }),
  cycleSvg(),
  'r64',
)}
${box('Both teams tell you the same thing', `Spring says ${c('currently in creation')} (Lesson 2.1 step ⑦) and Spring Boot prohibited cycles by default since <b>2.6 (Nov 2021)</b>. Nest allows them only via ${c('forwardRef()')}. Fix the design.`, 'do2')}`,
  },

  /* 9 — Translation table (1/2) */
  {
    t: 'The translation table (1/2): core wiring',
    body: `${bang(['Idea', 'NestJS', 'Spring', 'Note'], [
  ['container', c('NestFactory.create(AppModule)'), c('ApplicationContext'), 'both build graph at startup & fail fast'],
  ['config unit', c('@Module'), c('@Configuration'), 'Nest modules are also visibility walls'],
  ['managed class', `${c('@Injectable()')} + ${c('providers')}`, `${c('@Component')} / ${c('@Service')} / ${c('@Repository')}`, 'Spring scans classpath; Nest lists explicitly'],
  ['factory', `${c('useFactory')} + ${c('inject')}`, `a ${c('@Bean')} method`, '@Bean params injected like inject: […]'],
  ['ready value', c('useValue'), `${c('@Bean')} constant, ${c('@Value')}`, 'inject config values or constants'],
  ['pick among many', `token + ${c('@Inject(TOKEN)')}`, `${c('@Qualifier("ten")')}, ${c('@Primary')}`, 'Java keeps interfaces; TS erases them'],
  ['contract token', `<b>abstract class</b>`, `<b>interface</b>`, 'the single biggest translation difference'],
], { crit: true, co: 17, hl: [6] })}
${box('Key takeaway (1/2)', 'Every provider pattern from Lesson 2.2 has a direct Spring twin — only the <b>contract token</b> changes because of TypeScript type erasure.', 'lam')}`,
  },

  /* 10 — Translation table (2/2) */
  {
    t: 'The translation table (2/2): scopes, lifecycle & tests',
    body: `${bang(['Idea', 'NestJS', 'Spring', 'Note'], [
  ['optional dep', c('@Optional()'), `${c('Optional<T>')}, ${c('ObjectProvider')}`, 'graceful fallback when missing'],
  ['alias', c('useExisting'), `${c('@Bean(name={"a","b"})')}, ${c('@AliasFor')}`, 'two keys pointing to one instance'],
  ['scope', 'DEFAULT / REQUEST / TRANSIENT', 'singleton / request / prototype', 'Spring uses proxy; Nest rebuilds chain'],
  ['init / destroy', `${c('onModuleInit')} / ${c('onModuleDestroy')}`, `${c('@PostConstruct')} / ${c('@PreDestroy')}`, 'Nest hooks may be async & awaited'],
  ['config module', `${c('forRoot')} / ${c('forRootAsync')}`, `auto-config + ${c('@ConfigurationProperties')}`, 'Boot reacts to classpath; Nest is explicit'],
  ['test override', c('overrideProvider'), `${c('@MockitoBean')}, ${c('@TestConfiguration')}`, 'swap real dependency for a fake in tests'],
  ['cycle', `${c('forwardRef')} (discouraged)`, `banned since Boot 2.6; ${c('@Lazy')}`, 'both say: fix the design'],
], { crit: true, co: 17 })}
${box('Key takeaway (2/2)', 'Notice how Boot’s classpath auto-configuration contrasts with Nest’s explicit imports — Nest never activates a feature you did not import.', 'xanh')}`,
  },

  /* 11 — Difference 1: Scanning vs listing */
  {
    t: 'Difference 1: scanning versus listing',
    body: `${scanVsListSvg()}
<p style="font-size:21px;margin:0">In our Spring demo, we actually had to <b>restrict</b> scanning with <code class="i">useDefaultFilters = false</code> so Spring would not grab every nested class. Nest never scans — if it is not in <code class="i">providers</code>, it does not exist.</p>
${two(
  box('Typical Spring startup error', '<b>“Two qualifying beans, no @Qualifier”</b> — classpath scanning picked up multiple candidates.', 'lam'),
  box('Typical NestJS startup error', '<b>“Can’t resolve dependencies”</b> — provider was forgotten in <code class="i">providers</code> or missing from <code class="i">exports</code>.', ''),
)}`,
  },

  /* 12 — Difference 2: Modules are walls */
  {
    t: 'Difference 2: modules are visibility walls',
    body: `${wallsSvg()}
<p style="font-size:22px;margin:0">A Spring bean registered in one <code class="i">@Configuration</code> is visible to the <b>entire ApplicationContext</b>. A Nest provider is <b>private to its module</b> unless explicitly listed in <code class="i">exports</code> (Lesson 2.3).</p>
${box('Better mental model for Java developers', `Do not equate Nest ${c('@Module')} with Spring ${c('@Configuration')} alone — think of it as ${c('@Configuration')} <b>plus</b> Java’s ${c('module-info.java')} encapsulation wall.`, 'lam')}`,
  },

  /* 13 — Difference 3: Types at runtime */
  {
    t: 'Difference 3: interfaces disappear at runtime',
    body: `${erasureSvg()}
<p style="font-size:22px;margin:0">Java keeps interface types in bytecode (generics aside), so <code class="i">PaymentGateway</code> works directly as a lookup key. TypeScript erases interfaces during compilation, leaving nothing for Nest to inspect at runtime.</p>
${box('The #1 translation rule to memorize', `Translate Java’s <b>${c('interface')} + ${c('@Qualifier')}</b> into NestJS’s <b>${c('abstract class')}</b> (keeps a runtime constructor token) or <b>${c('@Inject(TOKEN)')}</b> with a string/symbol.`, 'xanh')}`,
  },

  /* 14 — Scopes & lifecycle compared */
  {
    t: 'Scopes & lifecycle: subtle runtime differences',
    body: `${scopeSvg()}
${two(
  box('Prototype vs Transient', `Spring ${c('@Scope("prototype")')} ≈ Nest ${c('Scope.TRANSIENT')}: a fresh instance per lookup (Spring printed <span style="white-space:nowrap">${c('prototype: false')}</span>).`, 'lam'),
  box('Async lifecycle hooks', `${c('@PostConstruct')} / ${c('@PreDestroy')} map to ${c('onModuleInit')} / ${c('onModuleDestroy')} — Nest hooks may be <b>async</b> and are awaited.`, 'xanh'),
)}`,
  },

  /* 15 — Common traps (vsd) */
  {
    t: 'Common traps when switching between Spring & Nest',
    body: `${vsd(
      `<ul style="font-size:20px;gap:10px">
<li>Using a TS ${c('interface')} as a Nest injection token — erased to ${c('Object')} at runtime</li>
<li>Adding ${c('@Injectable()')} and expecting Nest to auto-scan it like Spring’s ${c('@Service')}</li>
<li>Forgetting ${c('exports: [...]')} when sharing a provider across Nest modules</li>
<li>Slapping ${c('forwardRef()')} or ${c('@Lazy')} onto a cycle instead of fixing ownership</li>
</ul>`,
      `<ul style="font-size:20px;gap:10px">
<li>Use an ${c('abstract class')} or ${c('@Inject(TOKEN)')} as the Nest contract key</li>
<li>Always register providers explicitly inside their owning ${c('@Module({ providers })')}</li>
<li>Export only the public API of a module; keep internal helpers behind the wall</li>
<li>Extract shared logic into a third service to make the graph acyclic</li>
</ul>`,
      '✗ Literal translation trap',
      '✓ Idiomatic DI practice',
    )}
${box('Also watch out for Boot magic', `Spring Boot auto-configures features when a dependency is on the classpath. In NestJS, installing an npm package does nothing until you import ${c('FeatureModule.forRoot(...)')}.`, 'do2')}`,
  },

  /* 16 — On the job */
  {
    t: 'On the job: polyglot backends in production',
    body: `${polyglotSvg()}
${icards([
  [icoLayers, 'Real team topology', 'Many enterprise &amp; outsourcing projects pair core services in <b>Spring Boot</b> with a BFF or side service in <b>NestJS</b>.'],
  [icoBug, 'Integration debugging', 'The engineer who knows <code class="i">@Qualifier</code> here equals a token there is the one pulled in to trace cross-service bugs.'],
  [icoBrief, 'Keep the table handy', 'Save the translation table in your notes — switching repos becomes a syntax lookup instead of re-learning DI.'],
], 3, { fs: 18 })}`,
  },

  /* 17 — Interview drill */
  {
    t: 'Interview: “What is dependency injection?” (60s)',
    body: `${steps([
      `<b>Core definition (10s):</b> A class receives what it depends on — usually through its constructor — instead of creating it with ${c('new')}.`,
      `<b>Why it matters (15s):</b> Makes classes testable (tests pass fakes) and moves all wiring into one place: the <b>container</b>.`,
      `<b>Compare both (20s):</b> Spring’s ${c('ApplicationContext')} scans and builds beans at startup; Nest’s module tree lists ${c('providers')} &amp; ${c('exports')}. Both default to singletons, fail fast, and treat cycles as a design smell.`,
      `<b>The standout detail (15s):</b> TypeScript interfaces disappear at runtime, so Nest uses an ${c('abstract class')} or token where Java uses an ${c('interface')}.`,
    ])}
${box('Practice tip', 'Say all four beats aloud in under 60 seconds before your next OJT or backend interview. Naming the runtime type-erasure difference immediately shows hands-on depth.', 'xanh')}`,
  },

  /* 18 — Mini exercise + solution */
  {
    t: 'Exercise: translate a Spring setup to NestJS',
    body: `${two(
      cot(
        `<div class="tcap" style="font-size:18px">Given (Spring Java)</div>`,
        java(`interface Mailer { void send(String to); }
class SmtpMailer implements Mailer { /* ... */ }

@Service class OrderService {
  OrderService(Mailer m,
               Optional<String> promo) { /* ... */ }
}

@Configuration class AppConfig {
  @Bean Mailer mailer() {
    return new SmtpMailer();
  }
}`, { sm: true, hl: [1, 5, 6, 10] }),
      ),
      cot(
        `<div class="tcap" style="font-size:18px;color:#1f6b40">Answer (NestJS TypeScript)</div>`,
        ts(`abstract class Mailer {
  abstract send(to: string): void;
}
class SmtpMailer extends Mailer { /* ... */ }
@Injectable() class OrderService {
  constructor(private m: Mailer,
    @Optional() @Inject('PROMO') p?: string) {}
}
@Module({
  providers: [OrderService,
    { provide: Mailer, useClass: SmtpMailer }],
  exports: [OrderService],
}) class AppModule {}`, { sm: true, hl: [1, 7, 10, 11] }),
      ),
    )}
${box('Three checks', `1) ${c('interface')} → ${c('abstract class')} · 2) ${c('Optional<String>')} → ${c('@Optional() @Inject(\'PROMO\')')} · 3) ${c('@Service')} + ${c('@Bean')} → explicit ${c('providers: [...]')} (plus ${c('exports')} if used outside).`, 'xanh')}`,
  },

  /* 19 — Key terms */
  {
    t: 'Key terms to remember',
    giua: true,
    body: `${icards([
  [icoBox, 'bean', 'Spring’s word for a container-managed provider instance created and wired by <code class="i">ApplicationContext</code>.'],
  [icoTag, '@Qualifier', 'Picks one bean among several of the same type — the Java twin of a NestJS token + <code class="i">@Inject(TOKEN)</code>.'],
  [icoCopy, 'prototype', 'Spring’s equivalent of NestJS <code class="i">Scope.TRANSIENT</code>: a brand-new instance on every request for it.'],
  [icoRadar, 'component scanning', 'Spring automatically discovers annotated classes on the classpath; NestJS has no equivalent and requires explicit listing.'],
], 2, { fs: 20 })}
${box('Go deeper in the Spring Boot course', 'Cross-reference <b>Spring Boot 3.1</b> (IoC container &amp; beans), <b>3.3</b> (<code class="i">@Configuration</code> &amp; <code class="i">@Bean</code>), and <b>3.4</b> (Bean lifecycle &amp; scopes) on <b>cuongthai.com/courses/spring-boot</b>.', 'lam')}`,
  },

  /* 20 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why can Spring inject a Java ${c('interface')} directly, while NestJS needs an <span style="white-space:nowrap">${c('abstract class')}</span> or token?</li>
<li>Why do Spring startup errors often say “multiple candidates, no qualifier”, while NestJS errors say “not listed / not exported”?</li>
<li>Both frameworks reject ${c('A → B → A')} at startup. Name both exceptions and the real fix.</li>
</ol>
${box('Answers', `1) Java preserves interface types at runtime; TypeScript erases interfaces when compiling to JS. 2) Spring scans the classpath automatically (finding duplicates), whereas Nest only knows providers you explicitly list and export in ${c('@Module')}. 3) Spring: ${c('BeanCurrentlyInCreationException')} (banned by default since Boot 2.6); Nest: ${c('CircularDependencyException')}. Real fix: redesign the dependencies to remove the cycle.`, 'xanh')}`,
  },

  /* 21 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>Same container model:</b> constructor injection, singletons by default, fail fast at startup</li>
<li>${c('@Module')} ≈ ${c('@Configuration')} + a <b>visibility wall</b>; ${c('useFactory')} ≈ ${c('@Bean')}; token ≈ ${c('@Qualifier')}</li>
<li>Java <b>interface</b> ⇒ NestJS <b>abstract class</b> or <b>token</b> (type erasure!)</li>
<li>Both frameworks agree on circular dependencies: <b>redesign, do not patch</b></li>
</ul>
${box('Official references', 'Spring Framework Reference (IoC Container) · Spring Boot 2.6 Release Notes (Circular References)<br>NestJS Docs (Custom Providers)', 'lam')}`,
  },
]);
